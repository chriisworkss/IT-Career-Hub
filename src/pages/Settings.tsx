import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useOffline } from "../app/offline";
import { z } from "zod";
import { defaults, usePrefs, type Preferences, type Theme } from "../app/prefs";
import {
  categories,
  exportBackup,
  restoreBackup,
  clearCategories,
  backupSchema,
  type Backup,
  type Category,
} from "../database/db";
import { courses } from "../content";
import { Heading, Modal, download, message } from "../components/ui";

const interests = [
  "IT Support Specialist",
  "Help Desk Technician",
  "Network Administrator",
  "Network Engineer",
  "Systems Administrator",
  "Cybersecurity Analyst",
  "Software Developer",
  "Web Developer",
  "Database Administrator",
  "Cloud Engineer",
  "General IT Professional",
];
const learning: Category[] = [
  "lessons",
  "exams",
  "attempts",
  "questionBookmarks",
  "cards",
  "cardBookmarks",
  "reviews",
  "labs",
  "study",
  "clocks",
  "paths",
  "goals",
];
const label = (category: string) =>
  category
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (value) => value.toUpperCase());
const int = (min: number, max: number) => z.number().int().min(min).max(max);
const settingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]),
  compact: z.boolean(),
  fontSize: int(14, 22),
  reducedMotion: z.boolean(),
  dailyMinutes: int(5, 720),
  weeklyMinutes: int(0, 10080).default(0),
  focus: int(1, 180),
  shortBreak: int(1, 60),
  longBreak: int(1, 120),
  interest: z.string().max(200),
  level: z.string().max(100),
  certification: z.string().max(200),
  subjects: z.array(z.string().max(100)).max(100),
  interviewGoal: z.string().max(200),
  reminders: z.boolean(),
  examMinutes: int(0, 240),
  reviewLimit: int(1, 500),
  searchJobs: z.boolean(),
});
const packageSchema = backupSchema.and(
  z.object({ preferences: settingsSchema.optional() }),
);
const numbers: [keyof Preferences, string, number, number][] = [
  ["fontSize", "Text size", 14, 22],
  ["dailyMinutes", "Daily study goal (minutes)", 5, 720],
  ["focus", "Pomodoro focus (minutes)", 1, 180],
  ["shortBreak", "Short break (minutes)", 1, 60],
  ["longBreak", "Long break (minutes)", 1, 120],
  ["examMinutes", "Default exam timer (0 for untimed)", 0, 240],
  ["reviewLimit", "Cards per review session", 1, 500],
];
function NumberPreference({
  name,
  value,
  min,
  max,
  save,
}: {
  name: string;
  value: number;
  min: number;
  max: number;
  save: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string>();
  return (
    <label>
      {name}
      <input
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (draft !== undefined && draft.trim()) {
            const parsed = Number(draft);
            if (Number.isFinite(parsed))
              save(Math.min(max, Math.max(min, Math.round(parsed))));
          }
          setDraft(undefined);
        }}
      />
    </label>
  );
}
export default function Settings() {
  const prefs = usePrefs();
  const { hash } = useLocation();
  const [status, setStatus] = useState(""),
    [selection, setSelection] = useState<Category[]>(categories),
    [includePreferences, setIncludePreferences] = useState(true),
    [backup, setBackup] = useState<Backup & { preferences?: Preferences }>(),
    [confirm, setConfirm] = useState<
      "merge" | "replace" | "progress" | "all"
    >(),
    [usage, setUsage] = useState(""),
    [lastBackup, setLastBackup] = useState(() =>
      Number(localStorage.getItem("hub-last-backup") ?? 0),
    ),
    [cacheStatus, setCacheStatus] = useState("");
  const { ready, update, applyUpdate, canInstall, install } = useOffline();
  useEffect(() => {
    if (hash)
      requestAnimationFrame(() =>
        document.getElementById(hash.slice(1))?.scrollIntoView(),
      );
  }, [hash]);
  useEffect(() => {
    void navigator.storage?.estimate().then(
      ({ usage, quota }) =>
        setUsage(
          usage === undefined
            ? "Storage usage unavailable."
            : (usage / 1048576).toFixed(2) +
                " MiB used" +
                (quota === undefined
                  ? ""
                  : ", " +
                    (quota / 1048576).toFixed(0) +
                    " MiB estimated quota") +
                ".",
        ),
      () => setUsage("Storage usage unavailable."),
    );
    void navigator.serviceWorker?.getRegistration().then(
      (registration) =>
        setCacheStatus(
          registration?.active
            ? "Service worker active."
            : "Service worker has not activated yet.",
        ),
      () => setCacheStatus("Service worker unavailable."),
    );
  }, [ready]);
  const exportData = async () => {
    try {
      const value = await exportBackup(selection);
      download(
        "it-career-hub-" + new Date().toISOString().slice(0, 10) + ".json",
        JSON.stringify(
          {
            ...value,
            ...(includePreferences
              ? { preferences: settingsSchema.parse(prefs) }
              : {}),
          },
          null,
          2,
        ),
      );
      const now = Date.now();
      localStorage.setItem("hub-last-backup", String(now));
      setLastBackup(now);
      setStatus("Backup exported.");
    } catch (error) {
      setStatus(message(error));
    }
  };
  const importData = async (file: File) => {
    setBackup(undefined);
    try {
      if (file.size > 20 * 1024 * 1024)
        throw new Error("Choose a backup smaller than 20 MiB.");
      const raw: unknown = JSON.parse(await file.text());
      if (
        typeof raw === "object" &&
        raw &&
        "version" in raw &&
        raw.version !== 1
      )
        throw new Error(
          "This backup version is incompatible with this release.",
        );
      setBackup(packageSchema.parse(raw));
      setStatus("Backup validated. Review its contents before restoring.");
    } catch (error) {
      setStatus(message(error));
    }
  };
  const apply = async () => {
    try {
      if ((confirm === "merge" || confirm === "replace") && backup) {
        await restoreBackup(backup, confirm);
        if (backup.preferences) prefs.set(backup.preferences);
        setBackup(undefined);
        setStatus("Backup restored.");
      }
      if (confirm === "progress") {
        await clearCategories(learning);
        setStatus("Study progress reset.");
      }
      if (confirm === "all") {
        await clearCategories(categories);
        prefs.set(defaults);
        for (const key of [
          "hub-last-backup",
          "career-hub-search-v1",
          "hub-weekly-goal",
        ])
          localStorage.removeItem(key);
        setLastBackup(0);
        setStatus("Local workspace data reset.");
      }
    } catch (error) {
      setStatus(message(error));
    } finally {
      setConfirm(undefined);
    }
  };
  return (
    <>
      <Heading
        title="Settings"
        description="Customize your study workspace and manage local data."
      />
      <section className="panel" id="profile">
        <h2>Study profile</h2>
        <p>
          These optional preferences help tailor recommendations. No account is
          required.
        </p>
        <div className="form-grid">
          <label>
            Experience level
            <select
              value={prefs.level}
              onChange={(event) => prefs.set({ level: event.target.value })}
            >
              <option value="">Choose level</option>
              <option>New to IT</option>
              <option>IT student</option>
              <option>Fresh graduate</option>
              <option>Entry-level professional</option>
            </select>
          </label>
          <label>
            Career interest
            <select
              value={prefs.interest}
              onChange={(event) => prefs.set({ interest: event.target.value })}
            >
              <option value="">Choose role</option>
              {interests.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Certification goal
            <input
              maxLength={200}
              value={prefs.certification}
              onChange={(event) =>
                prefs.set({ certification: event.target.value })
              }
            />
          </label>
          <label>
            Interview goal
            <input
              maxLength={200}
              value={prefs.interviewGoal}
              onChange={(event) =>
                prefs.set({ interviewGoal: event.target.value })
              }
            />
          </label>
        </div>
        <fieldset>
          <legend>Preferred subjects</legend>
          <div className="form-grid">
            {courses.map((course) => (
              <label className="choice" key={course.id}>
                <input
                  type="checkbox"
                  checked={prefs.subjects.includes(course.id)}
                  onChange={(event) =>
                    prefs.set({
                      subjects: event.target.checked
                        ? [...prefs.subjects, course.id]
                        : prefs.subjects.filter((item) => item !== course.id),
                    })
                  }
                />
                {course.short}
              </label>
            ))}
          </div>
        </fieldset>
      </section>
      <section className="panel">
        <h2>Appearance and practice</h2>
        <div className="form-grid">
          <label>
            Theme
            <select
              value={prefs.theme}
              onChange={(event) =>
                prefs.set({ theme: event.target.value as Theme })
              }
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          {numbers.map(([key, name, min, max]) => (
            <NumberPreference
              key={key}
              name={name}
              min={min}
              max={max}
              value={Number(prefs[key])}
              save={(value) => prefs.set({ [key]: value })}
            />
          ))}
        </div>
        {(
          [
            ["reducedMotion", "Reduce motion"],
            ["compact", "Use compact desktop sidebar"],
            ["reminders", "Show study and backup reminders"],
            ["searchJobs", "Include job applications in local search"],
          ] as const
        ).map(([key, name]) => (
          <label className="choice" key={key}>
            <input
              type="checkbox"
              checked={prefs[key]}
              onChange={(event) => prefs.set({ [key]: event.target.checked })}
            />
            {name}
          </label>
        ))}
      </section>
      <section className="panel">
        <h2>Offline storage</h2>
        <p>
          {ready
            ? "Offline assets have finished downloading."
            : cacheStatus || "Checking offline assets…"}{" "}
          Courses, question banks, bundled fonts, and tool assets are included
          in the application cache. Source websites require internet access.
        </p>
        <p>{usage}</p>
        <div className="actions">
          {canInstall && (
            <button
              onClick={() =>
                void install().then(
                  (outcome) =>
                    setStatus(
                      outcome === "accepted"
                        ? "Installation accepted."
                        : "Installation skipped.",
                    ),
                  (error) => setStatus(message(error)),
                )
              }
            >
              Install app
            </button>
          )}
          {update && (
            <button className="secondary" onClick={() => void applyUpdate()}>
              Apply update
            </button>
          )}
          <button
            className="secondary"
            onClick={() =>
              void (async () => {
                try {
                  const registration =
                    await navigator.serviceWorker?.getRegistration();
                  if (!registration)
                    throw new Error(
                      "The service worker is not registered in this session.",
                    );
                  await registration.update();
                  setStatus("Update check complete.");
                } catch (error) {
                  setStatus(message(error));
                }
              })()
            }
          >
            Check for updates
          </button>
        </div>
        {!canInstall && (
          <p>Use your browser’s install menu if it offers the option.</p>
        )}
      </section>
      <section className="panel">
        <h2>Backup and restore</h2>
        <p>
          Backup files can contain private career information, notes, and audio
          recordings. Store them securely.
        </p>
        {prefs.reminders &&
          (!lastBackup || Date.now() - lastBackup > 14 * 86400000) && (
            <p className="callout">Keep a recent backup of this workspace.</p>
          )}
        <details>
          <summary>
            Select data to export ({selection.length} record categories)
          </summary>
          <div className="form-grid">
            {categories.map((category) => (
              <label className="choice" key={category}>
                <input
                  type="checkbox"
                  checked={selection.includes(category)}
                  onChange={(event) =>
                    setSelection(
                      event.target.checked
                        ? [...selection, category]
                        : selection.filter((item) => item !== category),
                    )
                  }
                />
                {label(category)}
              </label>
            ))}
            <label className="choice">
              <input
                type="checkbox"
                checked={includePreferences}
                onChange={(event) =>
                  setIncludePreferences(event.target.checked)
                }
              />
              Study profile and preferences
            </label>
          </div>
        </details>
        <button
          disabled={!selection.length && !includePreferences}
          onClick={() => void exportData()}
        >
          Export backup
        </button>
        <label>
          Import backup JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void importData(file);
            }}
          />
        </label>
        {backup && (
          <div className="callout">
            <strong>
              {backup.rows.length} records from{" "}
              {new Date(backup.createdAt).toLocaleString()}
            </strong>
            <ul>
              {backup.categories.map((category) => (
                <li key={category}>
                  {label(category)} ·{" "}
                  {
                    backup.rows.filter((row) => row.category === category)
                      .length
                  }
                </li>
              ))}
              {backup.preferences && <li>Study profile and preferences</li>}
            </ul>
            <div className="actions">
              <button onClick={() => setConfirm("merge")}>Merge backup</button>
              <button
                className="secondary"
                onClick={() => setConfirm("replace")}
              >
                Replace selected categories
              </button>
              <button
                className="secondary"
                onClick={() => setBackup(undefined)}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </section>
      <section className="panel" id="privacy">
        <h2>Privacy and application information</h2>
        <p>
          IT Career Hub 0.1.0 stores notes, learning activity, career records,
          and any explicitly saved audio inside this browser. Clearing site data
          can erase them. Backups can transfer records manually between
          browsers. Data does not synchronize automatically.
        </p>
        <p>
          Audio capture requires permission and is optional. Unsaved recordings
          stay in memory. External references open the publisher’s site when
          followed.
        </p>
        <div className="actions">
          <button className="secondary" onClick={() => setConfirm("progress")}>
            Reset study progress
          </button>
          <button className="danger" onClick={() => setConfirm("all")}>
            Reset all application data
          </button>
        </div>
      </section>
      {status && (
        <p className="notice" role="status">
          {status}
        </p>
      )}
      {confirm && (
        <Modal
          open
          onOpenChange={(open) => {
            if (!open) setConfirm(undefined);
          }}
          title="Confirm local data change"
          description={
            confirm === "merge"
              ? "Newer backup records can overwrite matching entries."
              : confirm === "replace"
                ? "Existing records in the backup’s selected categories will be removed before import."
                : confirm === "progress"
                  ? "This will remove study progress, attempts, review history, and goals from this browser."
                  : "This will remove all personal records and preferences saved by this application."
          }
        >
          <div className="actions">
            <button
              className={confirm === "merge" ? "" : "danger"}
              onClick={() => void apply()}
            >
              Confirm{" "}
              {confirm === "all" || confirm === "progress" ? "reset" : confirm}
            </button>
            <button className="secondary" onClick={() => setConfirm(undefined)}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

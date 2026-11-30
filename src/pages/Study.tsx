import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Markdown from "../components/Markdown";
import { Empty, Heading, download, message } from "../components/ui";
import { courses, lessonIndex } from "../content";
import { db, repo, type Data, type Entry } from "../database/db";
import { useRow, useRows } from "../database/hooks";
import { finishStudy } from "../database/sessions";
import { usePrefs } from "../app/prefs";
import { localDay, streaks } from "../algorithms/study";

const blank: Data<"notes"> = {
  title: "",
  body: "",
  folder: "",
  tags: [],
  pinned: false,
  lesson: "",
  subject: "",
};
function NoteEditor({
  entry,
  close,
}: {
  entry: Entry<"notes">;
  close: () => void;
}) {
  const [draft, setDraft] = useState(entry.data),
    [preview, setPreview] = useState(false),
    [status, setStatus] = useState(""),
    [confirm, setConfirm] = useState(false);
  const set = (values: Partial<Data<"notes">>) => {
    setDraft((previous) => ({ ...previous, ...values }));
    void repo("notes")
      .update(entry.id, (prior) => ({ ...(prior ?? entry.data), ...values }))
      .then(
        () => setStatus("Saved on this device."),
        (error) => setStatus(message(error)),
      );
  };
  const save = () =>
    void repo("notes")
      .put(entry.id, draft)
      .then(
        () => setStatus("Saved on this device."),
        (error) => setStatus(message(error)),
      );
  return (
    <section className="panel">
      <div className="section-head">
        <h2>Edit note</h2>
        <button className="secondary" onClick={() => setPreview(!preview)}>
          {preview ? "Edit Markdown" : "Preview Markdown"}
        </button>
      </div>
      <label>
        Title
        <input
          value={draft.title}
          maxLength={250}
          onChange={(event) => set({ title: event.target.value })}
        />
      </label>
      <div className="form-grid">
        <label>
          Folder
          <input
            value={draft.folder}
            maxLength={150}
            onChange={(event) => set({ folder: event.target.value })}
          />
        </label>
        <label>
          Tags, separated by commas
          <input
            value={draft.tags.join(",")}
            maxLength={500}
            onChange={(event) => set({ tags: event.target.value.split(",") })}
          />
        </label>
        <label>
          Subject
          <select
            value={draft.subject}
            onChange={(event) =>
              set({ subject: event.target.value, lesson: "" })
            }
          >
            <option value="">Choose subject</option>
            {courses.map((course) => (
              <option value={course.id} key={course.id}>
                {course.short}
              </option>
            ))}
          </select>
        </label>
        <label>
          Linked lesson
          <select
            value={draft.lesson}
            onChange={(event) => set({ lesson: event.target.value })}
          >
            <option value="">Choose lesson</option>
            {lessonIndex
              .filter(
                ({ course }) => !draft.subject || course.id === draft.subject,
              )
              .map(({ lesson }) => (
                <option value={lesson.id} key={lesson.id}>
                  {lesson.title}
                </option>
              ))}
          </select>
        </label>
      </div>
      <label className="choice">
        <input
          type="checkbox"
          checked={draft.pinned}
          onChange={(event) => set({ pinned: event.target.checked })}
        />
        Pin note
      </label>
      {preview ? (
        <div className="markdown-preview">
          <Markdown privateText value={draft.body} />
        </div>
      ) : (
        <label>
          Note body
          <textarea
            className="monospace"
            rows={10}
            maxLength={100000}
            value={draft.body}
            onChange={(event) => set({ body: event.target.value })}
          />
        </label>
      )}
      <div className="actions">
        <button onClick={save}>Save note</button>
        <button
          className="secondary"
          onClick={() =>
            download(
              "study-note.md",
              "# " + (draft.title || "Untitled note") + "\n\n" + draft.body,
              "text/markdown",
            )
          }
        >
          Download Markdown
        </button>
        {!confirm ? (
          <button className="secondary" onClick={() => setConfirm(true)}>
            Delete note
          </button>
        ) : (
          <>
            <button
              className="danger"
              onClick={() =>
                void repo("notes")
                  .remove(entry.id)
                  .then(close, (error) => setStatus(message(error)))
              }
            >
              Confirm delete
            </button>
            <button className="secondary" onClick={() => setConfirm(false)}>
              Cancel
            </button>
          </>
        )}
      </div>
      <p role="status">
        {status || "Last edited " + new Date(entry.updated).toLocaleString()}
      </p>
    </section>
  );
}
function Notebook() {
  const [query, setQuery] = useSearchParams(),
    [search, setSearch] = useState(""),
    [folder, setFolder] = useState(""),
    [status, setStatus] = useState("");
  const notes = useRows("notes");
  const selected = notes.find(({ id }) => id === query.get("id"));
  const filters = notes
    .filter(
      ({ data }) =>
        (!folder || data.folder === folder) &&
        [data.title, data.body, data.folder, ...data.tags]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase().trim()),
    )
    .sort(
      (a, b) =>
        Number(b.data.pinned) - Number(a.data.pinned) || b.updated - a.updated,
    );
  const create = () => {
    const id = crypto.randomUUID();
    void repo("notes")
      .put(id, blank)
      .then(
        () => setQuery({ id }),
        (error) => setStatus(message(error)),
      );
  };
  return (
    <>
      <Heading
        title="Study notebook"
        description="Keep practical observations, references, and lesson notes on this device."
      >
        <button onClick={create}>New note</button>
      </Heading>
      <div className="reader-grid">
        <aside className="panel reader-nav">
          <label>
            Search notes
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label>
            Folder
            <select
              value={folder}
              onChange={(event) => setFolder(event.target.value)}
            >
              <option value="">All folders</option>
              {Array.from(
                new Set(notes.map(({ data }) => data.folder).filter(Boolean)),
              ).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          {filters.map(({ id, data }) => (
            <button
              className={selected?.id === id ? "" : "secondary"}
              key={id}
              onClick={() => setQuery({ id })}
            >
              {data.pinned ? "Pinned · " : ""}
              {data.title || "Untitled note"}
            </button>
          ))}
          {!filters.length && <p>No notes match.</p>}
          {!!notes.length && (
            <button
              className="secondary"
              onClick={() =>
                download("study-notes.json", JSON.stringify(notes, null, 2))
              }
            >
              Export all notes
            </button>
          )}
        </aside>
        {selected ? (
          <NoteEditor
            key={selected.id}
            entry={selected}
            close={() => setQuery({})}
          />
        ) : (
          <Empty
            title="Start a note"
            detail="Create a note here or save one from a lesson."
          />
        )}
      </div>
      {status && <p role="alert">{status}</p>}
    </>
  );
}
type Mode = Data<"clocks">["mode"];
function Planner() {
  const prefs = usePrefs();
  const goals = useRows("goals"),
    study = useRows("study"),
    clock = useRow("clocks", "active");
  const [label, setLabel] = useState(""),
    [date, setDate] = useState(""),
    [subject, setSubject] = useState("networking"),
    [mode, setMode] = useState<Mode>("Focus"),
    [status, setStatus] = useState(""),
    [now, setNow] = useState(Date.now()),
    [weekly, setWeekly] = useState(
      () => prefs.weeklyMinutes || prefs.dailyMinutes * 7,
    ),
    [manual, setManual] = useState(15);
  const durations = {
    Focus: prefs.focus,
    "Short break": prefs.shortBreak,
    "Long break": prefs.longBreak,
  };
  const end = async () => {
    try {
      if (await finishStudy()) setStatus("Timer finished.");
    } catch (error) {
      setStatus(message(error));
    }
  };
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 300);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (clock && now >= clock.data.deadline) void end();
  }, [clock, now]);
  const start = async () => {
    const started = Date.now();
    try {
      await db.transaction("rw", db.records, async () => {
        if (await repo("clocks").get("active"))
          throw new Error("A study timer is already running.");
        await repo("clocks").put("active", {
          started,
          deadline: started + durations[mode] * 60000,
          subject,
          mode,
        });
      });
      setStatus("");
    } catch (error) {
      setStatus(message(error));
    }
  };
  const remaining = clock
    ? Math.ceil(Math.max(0, clock.data.deadline - now) / 1000)
    : 0;
  const today = localDay(now),
    weekMinutes = Math.round(
      study
        .filter(({ data }) => localDay(data.ended) >= today - 6)
        .reduce((sum, { data }) => sum + data.minutes, 0),
    );
  const streak = streaks(study.map(({ data }) => data.ended));
  return (
    <>
      <Heading
        title="Study planner"
        description="Set milestones and record focused study time."
      />
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Pomodoro and study timer</h2>
          <div className="form-grid">
            <label>
              Subject
              <select
                value={subject}
                disabled={!!clock}
                onChange={(event) => setSubject(event.target.value)}
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.short}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Session type
              <select
                value={mode}
                disabled={!!clock}
                onChange={(event) => setMode(event.target.value as Mode)}
              >
                {Object.entries(durations).map(([value, minutes]) => (
                  <option key={value} value={value}>
                    {value} · {minutes} min
                  </option>
                ))}
              </select>
            </label>
          </div>
          {clock ? (
            <>
              <p className="timer" role="timer">
                {clock.data.mode} · {Math.floor(remaining / 60)}:
                {String(remaining % 60).padStart(2, "0")}
              </p>
              <button onClick={() => void end()}>End session</button>
            </>
          ) : (
            <button onClick={() => void start()}>Start timer</button>
          )}
          <p>
            The timer uses a saved deadline and can recover after a refresh. It
            cannot alert you while the app is closed.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const ended = Date.now();
              void repo("study")
                .put(crypto.randomUUID(), {
                  subject,
                  started: ended - manual * 60000,
                  ended,
                  minutes: manual,
                })
                .then(
                  () => setStatus("Study time logged."),
                  (error) => setStatus(message(error)),
                );
            }}
          >
            <label>
              Log study minutes
              <input
                required
                type="number"
                min={1}
                max={720}
                value={manual}
                onChange={(event) => setManual(Number(event.target.value))}
              />
            </label>
            <button className="secondary">Log time</button>
          </form>
        </section>
        <section className="panel">
          <h2>Study goals</h2>
          <p>Daily minutes target · {prefs.dailyMinutes}</p>
          <label>
            Rolling seven-day target in minutes
            <input
              type="number"
              min={1}
              max={10080}
              value={weekly}
              onChange={(event) => setWeekly(Number(event.target.value))}
              onBlur={() => {
                const value = Math.min(10080, Math.max(1, Math.round(weekly)));
                setWeekly(value);
                prefs.set({ weeklyMinutes: value });
              }}
            />
          </label>
          <p>
            {weekMinutes} / {weekly} minutes · {streak.current}-day timed study
            streak
          </p>
          <progress
            aria-label="Weekly study goal"
            value={Math.min(weekMinutes, weekly)}
            max={Math.max(1, weekly)}
          />
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void repo("goals")
                .put(crypto.randomUUID(), {
                  label: label.trim(),
                  date,
                  subject,
                  done: false,
                })
                .then(
                  () => {
                    setLabel("");
                    setDate("");
                    setStatus("Goal added.");
                  },
                  (error) => setStatus(message(error)),
                );
            }}
          >
            <label>
              Milestone
              <input
                required
                value={label}
                maxLength={200}
                onChange={(event) => setLabel(event.target.value)}
              />
            </label>
            <label>
              Scheduled date
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </label>
            <button disabled={!label.trim()}>Add milestone</button>
          </form>
        </section>
      </div>
      {status && (
        <p role="status" className="notice">
          {status}
        </p>
      )}
      <section className="panel">
        <h2>Milestone schedule</h2>
        {!goals.length && (
          <p>Schedule a goal to see it in your notification center.</p>
        )}
        {[...goals]
          .sort((a, b) =>
            (a.data.date || "9999").localeCompare(b.data.date || "9999"),
          )
          .map(({ id, data }) => (
            <div className="actions" key={id}>
              <label className="choice">
                <input
                  type="checkbox"
                  checked={data.done}
                  onChange={(event) =>
                    void repo("goals")
                      .put(id, { ...data, done: event.target.checked })
                      .catch((error) => setStatus(message(error)))
                  }
                />
                {data.label} · {data.date || "Unscheduled"} ·{" "}
                {courses.find((course) => course.id === data.subject)?.short ??
                  "All subjects"}
              </label>
              <button
                className="secondary"
                aria-label={"Delete " + data.label}
                onClick={() =>
                  void repo("goals")
                    .remove(id)
                    .catch((error) => setStatus(message(error)))
                }
              >
                Delete
              </button>
            </div>
          ))}
      </section>
      <section className="panel">
        <h2>Study session history</h2>
        {study.length ? (
          <ul>
            {study.slice(0, 15).map(({ id, data }) => (
              <li key={id}>
                {new Date(data.ended).toLocaleString()} ·{" "}
                {courses.find((course) => course.id === data.subject)?.short ??
                  data.subject}{" "}
                · {data.minutes.toFixed(1)} min
              </li>
            ))}
          </ul>
        ) : (
          <p>Start a focus session or log minutes manually.</p>
        )}
      </section>
    </>
  );
}
export default function Study() {
  return useLocation().pathname === "/notes" ? <Notebook /> : <Planner />;
}

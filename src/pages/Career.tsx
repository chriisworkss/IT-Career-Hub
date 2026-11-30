import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { paths, courses } from "../content";
import {
  exportBackup,
  repo,
  statuses,
  type Data,
  type Entry,
} from "../database/db";
import { useRow, useRows } from "../database/hooks";
import { download, Heading, message, Modal } from "../components/ui";
import { filterJobs, toCsv } from "../algorithms/career";

const work = ["Remote", "Hybrid", "On-site"];
const emptyJob: Data<"jobs"> = {
  company: "",
  title: "",
  location: "",
  posting: "",
  applied: "",
  arrangement: "",
  salary: "",
  contact: "",
  status: "Interested",
  interview: "",
  notes: "",
  followup: "",
};
type JobField = Exclude<keyof Data<"jobs">, "followedUp">;
const jobLabels: Record<JobField, string> = {
  company: "Company",
  title: "Job title",
  location: "Location",
  posting: "Job posting URL",
  applied: "Application date",
  arrangement: "Work arrangement",
  salary: "Salary range",
  contact: "Contact person",
  status: "Status",
  interview: "Interview schedule",
  notes: "Notes",
  followup: "Follow-up date",
};
function JobEditor({
  entry,
  close,
}: {
  entry?: Entry<"jobs">;
  close: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<Data<"jobs">>({ defaultValues: entry?.data ?? emptyJob });
  const [error, setError] = useState(""),
    [confirm, setConfirm] = useState(false);
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
      title={entry ? "Edit application" : "New application"}
      description="Application details are saved in this browser."
    >
      <form
        onSubmit={handleSubmit(async (data) => {
          try {
            await repo("jobs").update(
              entry?.id ?? crypto.randomUUID(),
              (prior) => ({
                ...data,
                company: data.company.trim(),
                title: data.title.trim(),
                posting: data.posting.trim(),
                followedUp:
                  prior?.followedUp === data.followup
                    ? prior.followedUp
                    : undefined,
              }),
            );
            close();
          } catch (error) {
            setError(message(error));
          }
        })}
      >
        <div className="form-grid">
          {(Object.keys(jobLabels) as JobField[]).map((key) => (
            <label key={key}>
              {jobLabels[key]}
              {key === "status" ? (
                <select {...register(key)}>
                  {statuses.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              ) : key === "arrangement" ? (
                <select {...register(key)}>
                  <option value="">Choose arrangement</option>
                  {work.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              ) : key === "notes" ? (
                <textarea maxLength={100000} {...register(key)} />
              ) : (
                <input
                  required={key === "company" || key === "title"}
                  type={
                    key === "applied" || key === "followup"
                      ? "date"
                      : key === "interview"
                        ? "datetime-local"
                        : key === "posting"
                          ? "url"
                          : "text"
                  }
                  maxLength={500}
                  {...register(key)}
                />
              )}
            </label>
          ))}
        </div>
        <div className="actions">
          <button disabled={isSubmitting}>Save application</button>
          {entry &&
            (!confirm ? (
              <button
                type="button"
                className="secondary"
                onClick={() => setConfirm(true)}
              >
                Delete application
              </button>
            ) : (
              <button
                type="button"
                className="danger"
                onClick={() =>
                  void repo("jobs")
                    .remove(entry.id)
                    .then(close, (error) => setError(message(error)))
                }
              >
                Confirm delete
              </button>
            ))}
          <button className="secondary" type="button" onClick={close}>
            Cancel
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
function Jobs() {
  const [query, setQuery] = useSearchParams();
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState(""),
    [sort, setSort] = useState("recent"),
    [arrangement, setArrangement] = useState(""),
    [view, setView] = useState("Table"),
    [creating, setCreating] = useState(false);
  const [feedback, setFeedback] = useState("");
  const jobs = useRows("jobs"),
    visible = filterJobs(jobs, search, status, sort, arrangement),
    selected = jobs.find(({ id }) => id === query.get("id"));
  const saveCsv = () => {
    const keys = Object.keys(jobLabels) as JobField[];
    download(
      "applications.csv",
      toCsv([
        keys.map((key) => jobLabels[key]),
        ...visible.map(({ data }) => keys.map((key) => data[key])),
      ]),
      "text/csv",
    );
  };
  return (
    <>
      <Heading
        title="Job applications"
        description="Track applications, interview appointments, and follow-ups that you enter."
      >
        <button onClick={() => setCreating(true)}>New application</button>
      </Heading>
      <section className="panel">
        <div className="form-grid">
          <label>
            Search applications
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label>
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="">All statuses</option>
              {statuses.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Work arrangement
            <select
              value={arrangement}
              onChange={(event) => setArrangement(event.target.value)}
            >
              <option value="">Any</option>
              {work.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="recent">Recently edited</option>
              <option value="company">Company</option>
              <option value="followup">Follow-up date</option>
              <option value="applied">Application date</option>
            </select>
          </label>
        </div>
        <p>
          {jobs.length} total · {jobs.filter(({ data }) => data.applied).length}{" "}
          with application date ·{" "}
          {
            jobs.filter(
              ({ data }) =>
                data.status === "Offer received" || data.status === "Accepted",
            ).length
          }{" "}
          offers
        </p>
        <div className="actions">
          <button
            className="secondary"
            onClick={() => setView(view === "Table" ? "Board" : "Table")}
          >
            Switch to {view === "Table" ? "board" : "table"} view
          </button>
          <button
            className="secondary"
            onClick={saveCsv}
            disabled={!visible.length}
          >
            Export filtered CSV
          </button>
          <button
            className="secondary"
            onClick={() =>
              void exportBackup(["jobs"]).then(
                (data) =>
                  download("applications.json", JSON.stringify(data, null, 2)),
                (error) => setFeedback(message(error)),
              )
            }
            disabled={!jobs.length}
          >
            Export applications JSON
          </button>
        </div>
      </section>
      {!visible.length ? (
        <section className="panel">
          <h2>No matching applications</h2>
          <p>Add an application or adjust the filters.</p>
        </section>
      ) : view === "Board" ? (
        <div className="job-board">
          {statuses
            .filter((item) => visible.some(({ data }) => data.status === item))
            .map((item) => (
              <section className="panel" key={item}>
                <h2>{item}</h2>
                {visible
                  .filter(({ data }) => data.status === item)
                  .map(({ id, data }) => (
                    <button
                      className="secondary"
                      key={id}
                      onClick={() => setQuery({ id })}
                    >
                      {data.title} · {data.company}
                    </button>
                  ))}
              </section>
            ))}
        </div>
      ) : (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Company and role</th>
                <th>Status</th>
                <th>Arrangement</th>
                <th>Follow-up</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ id, data }) => (
                <tr key={id}>
                  <td>
                    <button
                      className="secondary"
                      onClick={() => setQuery({ id })}
                    >
                      {data.company} · {data.title}
                    </button>
                  </td>
                  <td>{data.status}</td>
                  <td>{data.arrangement || "—"}</td>
                  <td>{data.followup || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="dashboard-grid">
        {(["interview", "followup"] as const).map((field) => (
          <section className="panel" key={field}>
            <h2>
              {field === "interview"
                ? "Upcoming interviews"
                : "Follow-up checklist"}
            </h2>
            {jobs
              .filter(
                ({ data }) =>
                  data[field] &&
                  (field === "followup" ||
                    new Date(data[field]).getTime() >= Date.now()),
              )
              .sort((a, b) => a.data[field].localeCompare(b.data[field]))
              .map(({ id, data }) => (
                <div className="actions" key={id}>
                  {field === "followup" && (
                    <label className="choice">
                      <input
                        type="checkbox"
                        aria-label={"Mark follow-up done for " + data.company}
                        checked={data.followedUp === data.followup}
                        onChange={(event) => {
                          const followedUp = event.target.checked
                            ? data.followup
                            : undefined;
                          void repo("jobs")
                            .update(id, (prior) => ({
                              ...(prior ?? data),
                              followedUp,
                            }))
                            .catch((error) => setFeedback(message(error)));
                        }}
                      />
                      Done
                    </label>
                  )}
                  <button
                    className="secondary"
                    onClick={() => setQuery({ id })}
                  >
                    {data[field].replace("T", " ")} · {data.company}
                  </button>
                </div>
              ))}
            {!jobs.some(
              ({ data }) =>
                data[field] &&
                (field === "followup" ||
                  new Date(data[field]).getTime() >= Date.now()),
            ) && <p>No scheduled entries.</p>}
          </section>
        ))}
      </div>
      {feedback && (
        <p role="status" className="notice">
          {feedback}
        </p>
      )}
      {(creating || selected) && (
        <JobEditor
          key={selected?.id ?? "new"}
          entry={selected}
          close={() => {
            setCreating(false);
            setQuery({});
          }}
        />
      )}
    </>
  );
}
const emptyResume: Data<"resumes"> = {
  name: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  education: "",
  skills: "",
  certifications: "",
  projects: "",
  experience: "",
  achievements: "",
};
const resumeFields = Object.keys(emptyResume) as (keyof Data<"resumes">)[];
const labels: Record<keyof Data<"resumes">, string> = {
  name: "Full name",
  email: "Email",
  phone: "Phone",
  location: "Location",
  summary: "Professional summary",
  education: "Education",
  skills: "Technical skills",
  certifications: "Certifications",
  projects: "Projects",
  experience: "Experience",
  achievements: "Achievements",
};
const starterChecklist = [
  "GitHub profile",
  "Professional README",
  "Portfolio website",
  "Project descriptions",
  "Project screenshots",
  "Source code quality",
  "Deployment links",
  "Contact information",
  "Resume link",
  "Technical documentation",
];
const messages = [
  {
    title: "Job application email",
    value:
      "Hello [name],\n\nI am applying for [role]. In [project or lab], I used [relevant skill] to [verified result]. My résumé is attached, and I would welcome the opportunity to discuss this experience.\n\nThank you,\n[your name]",
  },
  {
    title: "Interview follow-up",
    value:
      "Hello [name],\n\nThank you for discussing [role] with me on [date]. I appreciated learning about [specific topic]. I am still interested and can provide [relevant work sample] if helpful.\n\nBest,\n[your name]",
  },
  {
    title: "Recruiter response",
    value:
      "Hello [name],\n\nThank you for reaching out about [role]. I am interested in learning more about [responsibilities or schedule]. I am available [two options and timezone].\n\nBest,\n[your name]",
  },
  {
    title: "Interview confirmation",
    value:
      "Hello [name],\n\nI confirm [date, time, timezone] for the [role] interview. Please let me know if there are materials or a platform I should prepare.\n\nThank you,\n[your name]",
  },
  {
    title: "Professional introduction",
    value:
      "Hello, I’m [name]. I’ve been practicing [skill] through [real project]. I’m interested in [role or problem space] and would like to learn more about [specific topic].",
  },
  {
    title: "Resignation letter",
    value:
      "Hello [manager],\n\nI am resigning from my position as [title], with my proposed last working day on [date]. I will document open tasks and coordinate handover.\n\nThank you,\n[your name]",
  },
  {
    title: "Help desk update",
    value:
      "Hello [name],\n\nI confirmed [observed symptom]. I am checking [next diagnostic step]. My next update will be [time and timezone]. If the impact changes, please reply with the new symptom and when it started.",
  },
  {
    title: "Technical escalation",
    value:
      "Issue: [observable failure]\nImpact: [affected users, business process, urgency]\nEvidence: [timestamp and tests]\nActions: [what changed and what was verified]\nRequest: [new owner and next action]\nNext update: [time and timezone]",
  },
];
function MessageTemplate({ value }: { value: string }) {
  const [draft, setDraft] = useState(value),
    [status, setStatus] = useState("");
  return (
    <>
      <label>
        Editable message
        <textarea
          rows={7}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>
      <button
        className="secondary"
        onClick={() =>
          void navigator.clipboard.writeText(draft).then(
            () => setStatus("Message copied."),
            () => setStatus("Clipboard access unavailable."),
          )
        }
      >
        Copy draft
      </button>
      {status && <p role="status">{status}</p>}
    </>
  );
}
function CareerCenter() {
  const saved = useRow("resumes", "main"),
    checklist = useRows("checklists"),
    marks = useRows("lessons");
  const [draft, setDraft] = useState<Partial<Data<"resumes">>>({}),
    [status, setStatus] = useState(""),
    [item, setItem] = useState(""),
    [tab, setTab] = useState("Roadmaps");
  const resume = { ...emptyResume, ...saved?.data, ...draft };
  const rolePaths = [
    [
      "IT Support Specialist",
      "support",
      "Document a Windows and DNS incident.",
      "CompTIA A+ objectives",
    ],
    [
      "Help Desk Technician",
      "support",
      "Create a triage and escalation guide.",
      "CompTIA A+ objectives",
    ],
    [
      "Network Engineer",
      "network",
      "Design and verify VLANs and a routed link.",
      "Cisco CCNA",
    ],
    [
      "Network Administrator",
      "network",
      "Make an address plan and network inventory.",
      "Cisco CCNA",
    ],
    [
      "Systems Administrator",
      "sysadmin",
      "Document services, permissions, and recovery checks.",
      "Linux or Windows administration training",
    ],
    [
      "Cybersecurity Analyst",
      "security",
      "Write a defensive incident triage playbook.",
      "CompTIA Security+ objectives",
    ],
    [
      "Web Developer",
      "web",
      "Build and verify an accessible static application.",
      "A reproducible portfolio project",
    ],
    [
      "Software Developer",
      "web",
      "Build a small tool with boundary tests and a README.",
      "Programming and testing coursework",
    ],
    [
      "Cloud Engineer",
      "cloud",
      "Deploy a versioned static artifact with a rollback plan.",
      "Entry-level cloud fundamentals",
    ],
  ];
  const portfolio = [
    ...starterChecklist.map((label, index) => ({
      id: "default-" + index,
      data: {
        label,
        checked:
          checklist.find((entry) => entry.id === "default-" + index)?.data
            .checked ?? false,
      },
    })),
    ...checklist.filter(({ id }) => !id.startsWith("default-")),
  ];
  return (
    <>
      <Heading
        title="Career center"
        description="Build a portfolio, prepare a résumé, and practice professional communication."
      />
      <nav className="actions" aria-label="Career center views">
        {["Roadmaps", "Résumé", "Portfolio checklist", "Messages"].map(
          (value) => (
            <button
              className={tab === value ? "" : "secondary"}
              key={value}
              aria-pressed={tab === value}
              onClick={() => setTab(value)}
            >
              {value}
            </button>
          ),
        )}
      </nav>
      {tab === "Roadmaps" && (
        <div className="card-grid">
          {rolePaths.map(([title, id, project, certification]) => {
            const path = paths.find((item) => item.id === id)!;
            const lessons = courses
              .filter((course) => path.courses.includes(course.id))
              .flatMap((course) => course.lessons);
            const count = lessons.filter((lesson) =>
              marks.some(
                (mark) => mark.id === lesson.id && mark.data.completed,
              ),
            ).length;
            return (
              <article className="panel" key={title}>
                <h2>{title}</h2>
                <p>{path.summary}</p>
                <p>
                  <strong>Project.</strong> {project}
                </p>
                <p>
                  <strong>Study credential or evidence.</strong> {certification}
                </p>
                <progress
                  value={count}
                  max={lessons.length}
                  aria-label={title + " learning progress"}
                />
                <p>
                  {count}/{lessons.length} lessons completed
                </p>
                <div className="actions">
                  <Link to={"/paths/" + id}>Learning sequence</Link>
                  <Link to="/interviews">Interview topics</Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {tab === "Résumé" && (
        <div className="dashboard-grid">
          <form
            className="panel no-print"
            onSubmit={(event) => {
              event.preventDefault();
              void repo("resumes")
                .put("main", resume)
                .then(
                  () => setStatus("Résumé saved on this device."),
                  (error) => setStatus(message(error)),
                );
            }}
          >
            <h2>Résumé details</h2>
            {resumeFields.map((key) => (
              <label key={key}>
                {labels[key]}
                {["name", "email", "phone", "location"].includes(key) ? (
                  <input
                    type={key === "email" ? "email" : "text"}
                    maxLength={300}
                    value={resume[key]}
                    onChange={(event) =>
                      setDraft({ ...draft, [key]: event.target.value })
                    }
                  />
                ) : (
                  <textarea
                    maxLength={100000}
                    value={resume[key]}
                    onChange={(event) =>
                      setDraft({ ...draft, [key]: event.target.value })
                    }
                  />
                )}
              </label>
            ))}
            <div className="actions">
              <button>Save résumé</button>
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  download("resume.json", JSON.stringify(resume, null, 2))
                }
              >
                Export résumé JSON
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  document.body.classList.add("printing-resume");
                  window.print();
                  document.body.classList.remove("printing-resume");
                }}
              >
                Print or save PDF
              </button>
            </div>
          </form>
          <article className="panel resume-preview">
            <h2>{resume.name || "Résumé preview"}</h2>
            <p>
              {[resume.email, resume.phone, resume.location]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {resumeFields
              .filter(
                (key) =>
                  !["name", "email", "phone", "location"].includes(key) &&
                  resume[key],
              )
              .map((key) => (
                <section key={key}>
                  <h3>{labels[key]}</h3>
                  <p>{resume[key]}</p>
                </section>
              ))}
          </article>
        </div>
      )}
      {tab === "Portfolio checklist" && (
        <section className="panel">
          <h2>Prepare portfolio evidence</h2>
          {portfolio.map(({ id, data }) => (
            <div className="actions" key={id}>
              <label className="choice">
                <input
                  type="checkbox"
                  checked={data.checked}
                  onChange={(event) =>
                    void repo("checklists")
                      .put(id, { ...data, checked: event.target.checked })
                      .catch((error) => setStatus(message(error)))
                  }
                />
                {data.label}
              </label>
              {!id.startsWith("default-") && (
                <button
                  className="secondary"
                  onClick={() =>
                    void repo("checklists")
                      .remove(id)
                      .catch((error) => setStatus(message(error)))
                  }
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void repo("checklists")
                .put(crypto.randomUUID(), {
                  label: item.trim(),
                  checked: false,
                })
                .then(
                  () => setItem(""),
                  (error) => setStatus(message(error)),
                );
            }}
          >
            <label>
              Custom checklist item
              <input
                required
                value={item}
                onChange={(event) => setItem(event.target.value)}
                maxLength={200}
              />
            </label>
            <button disabled={!item.trim()}>Add item</button>
          </form>
        </section>
      )}
      {tab === "Messages" && (
        <section className="panel">
          <h2>Professional communication examples</h2>
          {messages.map(({ title, value }) => (
            <details key={title}>
              <summary>{title}</summary>
              <MessageTemplate value={value} />
            </details>
          ))}
        </section>
      )}
      {status && (
        <p role="status" className="notice">
          {status}
        </p>
      )}
    </>
  );
}
export default function Career() {
  return useLocation().pathname === "/jobs" ? <Jobs /> : <CareerCenter />;
}

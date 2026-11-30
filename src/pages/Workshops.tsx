import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { Clock, FlaskConical } from "lucide-react";
import { interviews, labs, scenarios, type Lab } from "../content/workshops";
import { courses } from "../content";
import { repo } from "../database/db";
import { useRow, useRows } from "../database/hooks";
import { Empty, Heading, message } from "../components/ui";

const rubric = [
  "Explained a clear sequence",
  "Used a concrete example or verification",
  "Distinguished evidence from assumptions",
  "Kept the answer relevant and concise",
];

function InterviewCenter() {
  const [query, setQuery] = useSearchParams();
  const history = useRows("interviews");
  const [category, setCategory] = useState(""),
    [questionId, setQuestion] = useState(query.get("id") ?? interviews[0].id),
    [show, setShow] = useState(false),
    [response, setResponse] = useState(""),
    [notes, setNotes] = useState(""),
    [checked, setChecked] = useState<string[]>([]),
    [prepare, setPrepare] = useState(30),
    [duration, setDuration] = useState(90),
    [deadline, setDeadline] = useState(0),
    [phase, setPhase] = useState<"Preparation" | "Response" | "">(""),
    [now, setNow] = useState(Date.now()),
    [status, setStatus] = useState("");
  const [clip, setClip] = useState<Blob>(),
    [clipUrl, setClipUrl] = useState(""),
    [recording, setRecording] = useState(false);
  const capture = useRef<MediaRecorder | undefined>(undefined),
    stream = useRef<MediaStream | undefined>(undefined);
  const item =
    interviews.find((item) => item.id === questionId) ?? interviews[0];
  const pool = interviews.filter(
    (item) => !category || item.category === category,
  );
  useEffect(() => {
    const id = query.get("id");
    if (id) {
      setQuestion(id);
      setShow(false);
    }
  }, [query]);
  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [deadline]);
  useEffect(() => {
    if (!deadline || now < deadline) return;
    if (phase === "Preparation") {
      setPhase("Response");
      setDeadline(deadline + duration * 1000);
    } else {
      setPhase("");
      setDeadline(0);
      if (capture.current?.state === "recording") capture.current.stop();
      setStatus("Response timer finished. Review and save when ready.");
    }
  }, [deadline, now, phase, duration]);
  useEffect(() => {
    if (!clip) {
      setClipUrl("");
      return;
    }
    const url = URL.createObjectURL(clip);
    setClipUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [clip]);
  useEffect(
    () => () => {
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );
  const reset = (id: string) => {
    setQuery({});
    setQuestion(id);
    setResponse("");
    setNotes("");
    setChecked([]);
    setShow(false);
    setStatus("");
    setDeadline(0);
    setPhase("");
    setClip(undefined);
  };
  const startRecording = async () => {
    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      )
        throw new Error("This browser cannot record audio here.");
      const audio = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = audio;
      const recorder = new MediaRecorder(audio, { audioBitsPerSecond: 24000 }),
        chunks: Blob[] = [];
      let bytes = 0;
      recorder.ondataavailable = (event) => {
        if (event.data.size) {
          chunks.push(event.data);
          bytes += event.data.size;
        }
        if (bytes > 700_000 && recorder.state === "recording") recorder.stop();
      };
      recorder.onstop = () => {
        audio.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const blob = new Blob(chunks, { type: recorder.mimeType });
        if (blob.size > 750_000) {
          setStatus(
            "The recording exceeded the local size limit. Try a shorter response.",
          );
          return;
        }
        setClip(blob);
      };
      capture.current = recorder;
      recorder.start(1000);
      setRecording(true);
      setStatus("");
    } catch (error) {
      stream.current?.getTracks().forEach((track) => track.stop());
      setStatus(message(error));
    }
  };
  async function save(includeAudio: boolean) {
    try {
      let encoded: string | undefined;
      if (includeAudio && clip) {
        const bytes = new Uint8Array(await clip.arrayBuffer());
        let binary = "";
        for (let index = 0; index < bytes.length; index += 8192)
          binary += String.fromCharCode(...bytes.subarray(index, index + 8192));
        encoded = btoa(binary);
      }
      await repo("interviews").put(crypto.randomUUID(), {
        question: item.id,
        response,
        notes,
        rubric: checked,
        finished: Date.now(),
        audio: encoded,
        mime: includeAudio ? clip?.type : undefined,
      });
      setStatus("Practice response saved on this device.");
    } catch (error) {
      setStatus(message(error));
    }
  }
  return (
    <>
      <Heading
        title="Interview preparation"
        description="Practice entry-level answers. Use examples from work you have actually done."
      />
      <section className="panel">
        <div className="form-grid">
          <label>
            Interview category
            <select
              value={category}
              disabled={recording}
              onChange={(event) => {
                const value = event.target.value;
                setCategory(value);
                reset(
                  interviews.find((item) => !value || item.category === value)!
                    .id,
                );
              }}
            >
              <option value="">All categories</option>
              {Array.from(new Set(interviews.map((item) => item.category))).map(
                (value) => (
                  <option key={value}>{value}</option>
                ),
              )}
            </select>
          </label>
          <label>
            Question
            <select
              value={item.id}
              disabled={recording}
              onChange={(event) => reset(event.target.value)}
            >
              {(pool.some((entry) => entry.id === item.id)
                ? pool
                : [item, ...pool]
              ).map((entry) => (
                <option value={entry.id} key={entry.id}>
                  {entry.prompt}
                </option>
              ))}
            </select>
          </label>
          <label>
            Preparation seconds
            <input
              type="number"
              min="0"
              max="600"
              value={prepare}
              onChange={(event) =>
                setPrepare(
                  Math.max(0, Math.min(600, Number(event.target.value))),
                )
              }
            />
          </label>
          <label>
            Response seconds
            <input
              type="number"
              min="1"
              max="600"
              value={duration}
              onChange={(event) =>
                setDuration(
                  Math.max(1, Math.min(600, Number(event.target.value))),
                )
              }
            />
          </label>
        </div>
        <div className="actions">
          <button
            disabled={recording}
            onClick={() => {
              const next = pool.filter((entry) => entry.id !== item.id);
              reset(
                (next.length
                  ? next[Math.floor(Math.random() * next.length)]
                  : item
                ).id,
              );
            }}
          >
            Random question
          </button>
          <button
            className="secondary"
            onClick={() => {
              const start = Date.now();
              setNow(start);
              setPhase(prepare ? "Preparation" : "Response");
              setDeadline(start + (prepare || duration) * 1000);
            }}
          >
            Start mock timer
          </button>
        </div>
        {deadline > 0 && (
          <p role="timer">
            {phase} · {Math.max(0, Math.ceil((deadline - now) / 1000))} seconds
          </p>
        )}
      </section>
      <section className="panel article">
        <small>
          {item.category} · {item.difficulty}
        </small>
        <h2>{item.prompt}</h2>
        <p>Interviewer focus: {item.signal}</p>
        <label>
          Practice response
          <textarea
            rows={5}
            value={response}
            maxLength={100000}
            onChange={(event) => setResponse(event.target.value)}
          />
        </label>
        <div className="actions">
          <button
            className="secondary"
            aria-expanded={show}
            onClick={() => setShow(!show)}
          >
            {show ? "Hide sample answer" : "Reveal sample answer"}
          </button>
          <button
            className="secondary"
            onClick={() =>
              recording ? capture.current?.stop() : void startRecording()
            }
          >
            {recording ? "Stop recording" : "Record audio locally"}
          </button>
          {clip && !recording && (
            <button className="secondary" onClick={() => setClip(undefined)}>
              Discard recording
            </button>
          )}
        </div>
        {clipUrl && <audio controls src={clipUrl} />}
        {show && (
          <div className="callout">
            <p>{item.answer}</p>
            <p>
              <strong>Why this approach works.</strong> It addresses{" "}
              {item.signal.charAt(0).toLowerCase() + item.signal.slice(1)}
            </p>
            <p>
              <strong>Keywords.</strong> {item.keywords.join(", ")}
            </p>
            <p>
              <strong>Common mistake.</strong> {item.mistake}
            </p>
            <p>
              <strong>Follow-up.</strong> {item.followup}
            </p>
          </div>
        )}
        <fieldset>
          <legend>Self-assessment and improvement checklist</legend>
          {rubric.map((value) => (
            <label className="choice" key={value}>
              <input
                type="checkbox"
                checked={checked.includes(value)}
                onChange={(event) =>
                  setChecked(
                    event.target.checked
                      ? [...checked, value]
                      : checked.filter((check) => check !== value),
                  )
                }
              />
              {value}
            </label>
          ))}
        </fieldset>
        <label>
          Feedback notes
          <textarea
            value={notes}
            maxLength={100000}
            onChange={(event) => setNotes(event.target.value)}
          />
        </label>
        <div className="actions">
          <button
            disabled={
              recording ||
              (!response.trim() && !notes.trim() && !checked.length)
            }
            onClick={() => void save(false)}
          >
            Save text and rubric
          </button>
          {clip && !recording && (
            <button className="secondary" onClick={() => void save(true)}>
              Save including audio
            </button>
          )}
        </div>
        {status && <p role="status">{status}</p>}
      </section>
      <section className="panel">
        <h2>Practice history</h2>
        {!history.length && (
          <p>Saved responses and self-assessment appear here.</p>
        )}
        {history.map(({ id, data }) => (
          <details key={id}>
            <summary>
              {interviews.find((item) => item.id === data.question)?.prompt ??
                "Interview response"}{" "}
              · {new Date(data.finished).toLocaleDateString()}
            </summary>
            <p>{data.response}</p>
            <p>{data.notes}</p>
            <p>
              {data.rubric.length}/{rubric.length} rubric items checked
            </p>
            {data.audio && (
              <>
                <audio
                  controls
                  src={
                    "data:" +
                    (data.mime?.startsWith("audio/")
                      ? data.mime
                      : "audio/webm") +
                    ";base64," +
                    data.audio
                  }
                />
                <button
                  className="secondary"
                  onClick={() =>
                    void repo("interviews")
                      .put(id, { ...data, audio: undefined, mime: undefined })
                      .catch((error) => setStatus(message(error)))
                  }
                >
                  Delete saved audio
                </button>
              </>
            )}
            <button
              className="secondary"
              onClick={() =>
                void repo("interviews")
                  .remove(id)
                  .catch((error) => setStatus(message(error)))
              }
            >
              Delete response
            </button>
          </details>
        ))}
      </section>
    </>
  );
}
function LabReader({ lab }: { lab: Lab }) {
  const saved = useRow("labs", lab.id);
  const checked = saved?.data.checked ?? [];
  const [status, setStatus] = useState("");
  const update = (key: string, on: boolean) =>
    void repo("labs")
      .update(lab.id, (prior) => ({
        checked: on
          ? [...new Set([...(prior?.checked ?? []), key])]
          : (prior?.checked ?? []).filter((item) => item !== key),
        finished: on ? prior?.finished : undefined,
      }))
      .catch((error) => setStatus(message(error)));
  return (
    <>
      <Heading
        title={lab.title}
        description={lab.difficulty + " · " + lab.minutes + " min"}
      >
        <Link className="button secondary" to="/labs">
          All labs
        </Link>
      </Heading>
      <article className="panel article">
        <h2>Scenario</h2>
        <p>{lab.scenario}</p>
        <p>
          <strong>Objective.</strong> {lab.objective}
        </p>
        <p>
          <strong>Before you start.</strong> {lab.prerequisite}
        </p>
        <p>
          <strong>Equipment.</strong> {lab.equipment}
        </p>
        <h2>Instructions</h2>
        <ol>
          {lab.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {lab.id === "vlan-trunk" && (
          <figure>
            <pre>
              Client A ─ access VLAN 20 ─ Switch A<br /> ║ 802.1Q trunk
              <br />
              Client B ─ access VLAN 20 ─ Switch B
            </pre>
            <figcaption>
              Two access switches carry VLAN 20 over an inter-switch trunk.
            </figcaption>
          </figure>
        )}
        <h2>Verify the result</h2>
        <p>{lab.expected}</p>
        <details>
          <summary>Troubleshooting hint</summary>
          <p>{lab.hint}</p>
        </details>
        <fieldset>
          <legend>Completion checklist</legend>
          {lab.checks.map((value, index) => (
            <label className="choice" key={value}>
              <input
                type="checkbox"
                checked={checked.includes(String(index))}
                onChange={(event) =>
                  update(String(index), event.target.checked)
                }
              />
              {value}
            </label>
          ))}
        </fieldset>
        <h2>Debrief</h2>
        <p>{lab.takeaway}</p>
        <button
          disabled={
            !!saved?.data.finished ||
            !lab.checks.every((_, index) => checked.includes(String(index)))
          }
          onClick={() =>
            void repo("labs")
              .update(lab.id, (prior) => ({
                checked: prior?.checked ?? [],
                finished: Date.now(),
              }))
              .then(
                () => setStatus("Lab completed."),
                (error) => setStatus(message(error)),
              )
          }
        >
          {saved?.data.finished ? "Completed" : "Mark lab complete"}
        </button>
        {status && <p role="status">{status}</p>}
      </article>
    </>
  );
}
function Simulator() {
  const [index, setIndex] = useState(0),
    [actions, setActions] = useState<string[]>([]),
    [answer, setAnswer] = useState(""),
    [graded, setGraded] = useState(false);
  const scenario = scenarios[index];
  const score =
    (answer === scenario.answer ? 60 : 0) +
    (actions.includes(scenario.evidence) ? 30 : 0) +
    (actions.length >= 2 ? 10 : 0);
  return (
    <>
      <Heading
        title="Troubleshooting simulator"
        description="Investigate deterministic sample incidents using simulated diagnostics."
      />
      <section className="panel article">
        <label>
          Scenario
          <select
            value={index}
            onChange={(event) => {
              setIndex(Number(event.target.value));
              setActions([]);
              setAnswer("");
              setGraded(false);
            }}
          >
            {scenarios.map((item, index) => (
              <option key={item.id} value={index}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <h2>Reported symptom</h2>
        <p>{scenario.symptom}</p>
        <div className="actions">
          {scenario.actions.map(([label]) => (
            <button
              className="secondary"
              key={label}
              disabled={actions.includes(label) || graded}
              onClick={() => setActions([...actions, label])}
            >
              {label}
            </button>
          ))}
        </div>
        {!!actions.length && (
          <>
            <h2>Investigation history</h2>
            <ol>
              {actions.map((label) => (
                <li key={label}>
                  <strong>{label}</strong>
                  <pre>
                    {scenario.actions.find(([item]) => item === label)?.[1]}
                  </pre>
                </li>
              ))}
            </ol>
          </>
        )}
        <label>
          Diagnosis
          <select
            value={answer}
            disabled={graded}
            onChange={(event) => setAnswer(event.target.value)}
          >
            <option value="">Choose probable cause</option>
            {scenario.choices.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <button disabled={!answer || graded} onClick={() => setGraded(true)}>
          Submit diagnosis
        </button>
        {graded && (
          <div className="callout" role="status">
            <strong>
              {score}/100 · {scenario.answer}
            </strong>
            <p>{scenario.resolution}</p>
            <p>
              60 points for the diagnosis, 30 for the decisive test, and 10 for
              at least two distinct observations.
            </p>
            <button
              className="secondary"
              onClick={() => {
                setActions([]);
                setAnswer("");
                setGraded(false);
              }}
            >
              Reset scenario
            </button>
          </div>
        )}
      </section>
    </>
  );
}
export default function Workshops() {
  const { pathname } = useLocation();
  const { lab } = useParams();
  const records = useRows("labs");
  const found = labs.find((item) => item.id === lab);
  if (pathname === "/interviews") return <InterviewCenter />;
  if (lab === "simulator") return <Simulator />;
  if (found) return <LabReader lab={found} />;
  if (lab)
    return (
      <Empty
        title="Lab unavailable"
        detail="Choose an exercise from the lab center."
        to="/labs"
        action="All labs"
      />
    );
  return (
    <>
      <Heading
        title="Practical labs"
        description="Practice technical workflows with evidence, checkpoints, and expected results."
      >
        <Link className="button" to="/labs/simulator">
          Open troubleshooting simulator
        </Link>
      </Heading>
      <div className="card-grid">
        {labs.map((item) => (
          <Link
            className="panel link-panel"
            key={item.id}
            to={"/labs/" + item.id}
          >
            <span className="glyph teal">
              <FlaskConical size={21} />
            </span>
            <small>
              {courses.find((course) => course.id === item.subject)?.short}
            </small>
            <h2>{item.title}</h2>
            <p>{item.objective}</p>
            <small>
              <Clock size={14} />
              {item.minutes} min ·{" "}
              {records.some(({ id, data }) => id === item.id && data.finished)
                ? "Completed"
                : item.difficulty}
            </small>
          </Link>
        ))}
      </div>
    </>
  );
}

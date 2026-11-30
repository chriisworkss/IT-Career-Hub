import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  courses,
  examPresets,
  lessonIndex,
  lessonLink,
  questions,
} from "../content";
import {
  grade,
  isCorrect,
  shuffle,
  type Answer,
  type Question,
} from "../algorithms/exams";
import { remainingTime } from "../algorithms/study";
import { db, repo, type Data } from "../database/db";
import { useRow, useRows } from "../database/hooks";
import { usePrefs } from "../app/prefs";
import { finishExam } from "../database/sessions";
import { Empty, Heading, message } from "../components/ui";

function AnswerField({
  question,
  answer,
  onChange,
  choices,
}: {
  question: Question;
  answer: Answer | undefined;
  onChange: (answer: Answer) => void;
  choices: string[];
}) {
  if (question.kind === "matching")
    return (
      <fieldset>
        <legend>Match the roles</legend>
        {question.pairs?.map((pair) => (
          <label key={pair}>
            {pair}
            <select
              value={
                typeof answer === "object" && !Array.isArray(answer)
                  ? (answer[pair] ?? "")
                  : ""
              }
              onChange={(event) =>
                onChange({
                  ...(typeof answer === "object" && !Array.isArray(answer)
                    ? answer
                    : {}),
                  [pair]: event.target.value,
                })
              }
            >
              <option value="">Choose a role</option>
              {choices.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        ))}
      </fieldset>
    );
  if (!choices.length)
    return (
      <label>
        Answer
        <input
          value={typeof answer === "string" ? answer : ""}
          inputMode={question.kind === "numeric" ? "decimal" : "text"}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  const selected = Array.isArray(answer) ? answer : [answer];
  return (
    <fieldset>
      <legend>
        {question.kind === "multiple"
          ? "Select all that apply"
          : "Choose one answer"}
      </legend>
      {choices.map((choice) => (
        <label key={choice} className="choice">
          <input
            type={question.kind === "multiple" ? "checkbox" : "radio"}
            name={question.id}
            checked={selected.includes(choice)}
            onChange={(event) => {
              if (question.kind === "multiple")
                onChange(
                  event.target.checked
                    ? [
                        ...selected.filter(
                          (item): item is string => typeof item === "string",
                        ),
                        choice,
                      ]
                    : selected.filter(
                        (item): item is string =>
                          typeof item === "string" && item !== choice,
                      ),
                );
              else onChange(choice);
            }}
          />
          {choice}
        </label>
      ))}
    </fieldset>
  );
}

export default function Practice() {
  const navigate = useNavigate(),
    { view } = useParams();
  const attempts = useRows("attempts"),
    bookmarks = useRows("questionBookmarks"),
    active = useRow("exams", "active");
  const defaultMinutes = usePrefs((state) => state.examMinutes);
  const [preset, setPreset] = useState(0),
    [subject, setSubject] = useState(""),
    [topic, setTopic] = useState(""),
    [difficulty, setDifficulty] = useState(""),
    [count, setCount] = useState(10),
    [minutes, setMinutes] = useState(defaultMinutes),
    [pass, setPass] = useState(70),
    [filter, setFilter] = useState(""),
    [status, setStatus] = useState(""),
    [now, setNow] = useState(Date.now());
  const session = active?.data;
  const config = examPresets[preset];
  const byId = (ids: string[]) =>
    ids.flatMap((id) => {
      const question = questions.find((item) => item.id === id);
      return question ? [question] : [];
    });
  const latest = attempts[0];
  const retry = latest
    ? byId(latest.data.ids).filter(
        (question) => !isCorrect(question, latest.data.answers[question.id]),
      )
    : [];
  const topicStats = new Map<string, { correct: number; total: number }>();
  for (const { data } of attempts)
    for (const question of byId(data.ids)) {
      const key = question.subject + ":" + question.topic;
      const prior = topicStats.get(key) ?? { correct: 0, total: 0 };
      prior.total++;
      if (isCorrect(question, data.answers[question.id])) prior.correct++;
      topicStats.set(key, prior);
    }
  const weakTopics = new Set(
    [...topicStats]
      .filter(([, value]) => value.correct < value.total)
      .map(([key]) => key),
  );
  const rollup = questions.filter(
    (question) =>
      (!subject || question.subject === subject) &&
      (!topic || question.topic === topic) &&
      (!difficulty || question.difficulty === difficulty) &&
      (!filter ||
        (filter === "saved"
          ? bookmarks.some(({ id }) => id === question.id)
          : weakTopics.has(question.subject + ":" + question.topic))),
  );
  const selectedAttempt = attempts.find(({ id }) => id === view);
  const expires = session
    ? remainingTime(session.deadline, session.paused, now)
    : null;
  const submit = useCallback(
    async (onlyExpired = false) => {
      try {
        const id = await finishExam(onlyExpired);
        if (id) navigate("/exams/" + id);
      } catch (error) {
        setStatus(message(error));
      }
    },
    [navigate],
  );
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 400);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (view === "active" && expires === 0 && session?.paused === null)
      void submit(true);
  }, [view, expires, session?.paused, submit]);
  async function start(pool: Question[], name: string) {
    if (!pool.length) {
      setStatus("No questions match the selected filters.");
      return;
    }
    const started = Date.now();
    const selection = shuffle(pool).slice(0, count);
    const value: Data<"exams"> = {
      name,
      ids: selection.map((item) => item.id),
      answers: {},
      flags: [],
      order: Object.fromEntries(
        selection.map((item) => [item.id, shuffle(item.choices ?? [])]),
      ),
      index: 0,
      started,
      deadline: minutes ? started + minutes * 60000 : null,
      paused: null,
      canPause: !config.mock,
      pass,
    };
    try {
      await db.transaction("rw", db.records, async () => {
        if (await repo("exams").get("active"))
          throw new Error(
            "Resume or submit the active session before starting another.",
          );
        await repo("exams").put("active", value);
      });
      navigate("/exams/active");
    } catch (error) {
      setStatus(message(error));
    }
  }
  const change = (update: (prior: Data<"exams">) => Data<"exams">) =>
    void db
      .transaction("rw", db.records, async () => {
        const prior = (await repo("exams").get("active"))?.data;
        if (
          prior &&
          remainingTime(prior.deadline, prior.paused, Date.now()) !== 0
        )
          await repo("exams").put("active", update(prior));
      })
      .catch((error) => setStatus(message(error)));
  if (selectedAttempt) {
    const data = selectedAttempt.data;
    const list = byId(data.ids),
      score = grade(list, data.answers);
    return (
      <>
        <Heading title="Examination results" description={data.name} />
        <section className="panel">
          <h2>
            {score.percent}% ·{" "}
            {score.percent >= data.pass
              ? "Practice threshold met"
              : "Below practice threshold"}
          </h2>
          <p>
            {score.correct} / {score.total} correct · Target {data.pass}%
          </p>
          {Object.entries(score.topics).map(([key, value]) => (
            <p key={key}>
              {key} · {value.correct}/{value.total}
            </p>
          ))}
          <Link className="button secondary" to="/exams">
            Back to practice
          </Link>
        </section>
        <section className="stack">
          {list.map((question) => {
            const found = lessonIndex.find(
              ({ lesson }) => lesson.id === question.lesson,
            );
            return (
              <article className="panel" key={question.id}>
                <h2>{question.prompt}</h2>
                <p>
                  <strong>
                    {isCorrect(question, data.answers[question.id])
                      ? "Correct"
                      : "Incorrect or unanswered"}
                  </strong>
                </p>
                <p>
                  Your answer ·{" "}
                  {data.answers[question.id] === undefined
                    ? "Unanswered"
                    : JSON.stringify(data.answers[question.id])}
                </p>
                <p>
                  Expected ·{" "}
                  {typeof question.answer === "string"
                    ? question.answer
                    : JSON.stringify(question.answer)}
                </p>
                <p>{question.explanation}</p>
                {found && (
                  <Link to={lessonLink(found.course, found.lesson)}>
                    Review related lesson
                  </Link>
                )}
              </article>
            );
          })}
        </section>
      </>
    );
  }
  if (view === "active" && session) {
    const question = questions.find(
      (item) => item.id === session.ids[session.index],
    );
    if (!question)
      return (
        <Empty
          title="This question is unavailable"
          detail="The content may have changed since the session began."
          to="/exams"
          action="Back to practice"
        />
      );
    const saved = bookmarks.some(({ id }) => id === question.id);
    return (
      <>
        <Heading
          title={session.name}
          description={
            "Question " + (session.index + 1) + " of " + session.ids.length
          }
        />
        <article className="panel article">
          <div className="section-head">
            <strong>
              {expires === null
                ? "Untimed"
                : Math.floor(Math.ceil(expires / 1000) / 60) +
                  ":" +
                  String(Math.ceil(expires / 1000) % 60).padStart(2, "0")}
            </strong>
            {session.canPause && expires !== null && (
              <button
                className="secondary"
                onClick={() =>
                  change((prior) =>
                    prior.paused === null
                      ? {
                          ...prior,
                          paused: remainingTime(
                            prior.deadline,
                            null,
                            Date.now(),
                          ),
                          deadline: null,
                        }
                      : {
                          ...prior,
                          deadline: Date.now() + prior.paused,
                          paused: null,
                        },
                  )
                }
              >
                {session.paused === null ? "Pause" : "Resume"}
              </button>
            )}
          </div>
          {session.paused !== null ? (
            <p role="status">Session paused.</p>
          ) : (
            <>
              <h2>{question.prompt}</h2>
              <AnswerField
                question={question}
                choices={session.order[question.id] ?? question.choices ?? []}
                answer={session.answers[question.id]}
                onChange={(answer) =>
                  change((prior) => ({
                    ...prior,
                    answers: { ...prior.answers, [question.id]: answer },
                  }))
                }
              />
              <div className="actions">
                <button
                  className="secondary"
                  aria-pressed={session.flags.includes(question.id)}
                  onClick={() =>
                    change((prior) => ({
                      ...prior,
                      flags: prior.flags.includes(question.id)
                        ? prior.flags.filter((id) => id !== question.id)
                        : [...prior.flags, question.id],
                    }))
                  }
                >
                  {session.flags.includes(question.id)
                    ? "Remove flag"
                    : "Flag question"}
                </button>
                <button
                  className="secondary"
                  aria-pressed={saved}
                  onClick={() =>
                    void (
                      saved
                        ? repo("questionBookmarks").remove(question.id)
                        : repo("questionBookmarks").put(question.id, {
                            question: question.id,
                          })
                    ).catch((error) => setStatus(message(error)))
                  }
                >
                  {saved ? "Remove bookmark" : "Bookmark question"}
                </button>
              </div>
              <div
                aria-label="Question navigation"
                className="actions question-nav"
              >
                {session.ids.map((id, index) => (
                  <button
                    key={id}
                    className={index === session.index ? "" : "secondary"}
                    aria-label={
                      "Question " +
                      (index + 1) +
                      (session.flags.includes(id) ? ", flagged" : "")
                    }
                    aria-current={index === session.index ? "step" : undefined}
                    onClick={() => change((prior) => ({ ...prior, index }))}
                  >
                    {index + 1}
                    {session.flags.includes(id) ? " ⚑" : ""}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="actions">
            <button onClick={() => void submit()}>Submit examination</button>
            <Link className="button secondary" to="/exams">
              Leave and resume later
            </Link>
          </div>
          {status && <p role="alert">{status}</p>}
        </article>
      </>
    );
  }
  return (
    <>
      <Heading
        title="Practice exams"
        description="Independent practice material with original questions and detailed explanations."
      />
      {session && (
        <div className="notice">
          <strong>Exam in progress</strong>
          <Link to="/exams/active">Resume {session.name}</Link>
        </div>
      )}
      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault();
          void start(rollup, config.title);
        }}
      >
        <h2>Configure a session</h2>
        <div className="form-grid">
          <label>
            Mode
            <select
              value={preset}
              onChange={(event) => {
                const index = Number(event.target.value);
                setPreset(index);
                setSubject(examPresets[index].subject ?? "");
                setTopic(examPresets[index].topic ?? "");
              }}
            >
              {examPresets.map((item, index) => (
                <option value={index} key={item.title}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <select
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                setTopic("");
              }}
            >
              <option value="">All subjects</option>
              {courses.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.short}
                </option>
              ))}
            </select>
          </label>
          <label>
            Topic
            <select
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
            >
              <option value="">All topics</option>
              {[
                ...new Set(
                  questions
                    .filter((item) => !subject || item.subject === subject)
                    .map((item) => item.topic),
                ),
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Difficulty
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option value="">All difficulties</option>
              {["Foundation", "Intermediate", "Advanced"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Question pool
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="">All matching</option>
              <option value="saved">Bookmarked questions</option>
              <option value="weak">Weak topics</option>
            </select>
          </label>
          <label>
            Question count
            <input
              type="number"
              min="1"
              max="100"
              required
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
            />
          </label>
          <label>
            Minutes (0 for untimed)
            <input
              type="number"
              min="0"
              max="240"
              required
              value={minutes}
              onChange={(event) => setMinutes(Number(event.target.value))}
            />
          </label>
          <label>
            Pass threshold (%)
            <input
              type="number"
              min="1"
              max="100"
              required
              value={pass}
              onChange={(event) => setPass(Number(event.target.value))}
            />
          </label>
        </div>
        <p>
          {rollup.length} matching questions ·{" "}
          {config.mock
            ? "Timer cannot be paused in this mode"
            : "Timer can be paused"}
        </p>
        <button disabled={!rollup.length || !!session}>Start session</button>
        {status && <p role="alert">{status}</p>}
      </form>
      <section className="panel">
        <h2>Examination history</h2>
        {!attempts.length ? (
          <p>Completed sessions will appear here.</p>
        ) : (
          <div className="stack">
            {attempts.map(({ id, data }) => (
              <Link key={id} className="lesson-quick" to={"/exams/" + id}>
                {data.name} · {grade(byId(data.ids), data.answers).percent}% ·{" "}
                {new Date(data.finished).toLocaleDateString()}
              </Link>
            ))}
          </div>
        )}
        {!!retry.length && (
          <button
            className="secondary"
            disabled={!!session}
            onClick={() => void start(retry, "Retry incorrect questions")}
          >
            Retry latest incorrect questions
          </button>
        )}
      </section>
    </>
  );
}

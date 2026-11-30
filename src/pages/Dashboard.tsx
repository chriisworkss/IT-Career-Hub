import {
  BookOpen,
  CheckCircle2,
  Clock,
  ClipboardCheck,
  Flame,
  FlaskConical,
  Layers,
  Network,
  Terminal,
  Target,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  cards,
  courses,
  examPresets,
  lessonIndex,
  lessonLink,
  questions,
} from "../content";
import { localDay, streaks } from "../algorithms/study";
import { grade } from "../algorithms/exams";
import { useRows } from "../database/hooks";
import { usePrefs } from "../app/prefs";

const quick = [
  {
    title: "Practice exam",
    detail: "Test your understanding",
    path: "/exams",
    Icon: ClipboardCheck,
    tone: "blue",
  },
  {
    title: "Flashcards",
    detail: "Review at your own pace",
    path: "/flashcards",
    Icon: Layers,
    tone: "violet",
  },
  {
    title: "Practical labs",
    detail: "Work through real scenarios",
    path: "/labs",
    Icon: FlaskConical,
    tone: "teal",
  },
  {
    title: "IT toolkit",
    detail: "Calculate, convert, and explore",
    path: "/tools",
    Icon: Terminal,
    tone: "amber",
  },
];
export default function Dashboard() {
  const marks = useRows("lessons"),
    attempts = useRows("attempts"),
    reviews = useRows("cards"),
    reviewEvents = useRows("reviews"),
    custom = useRows("customCards"),
    sessions = useRows("study"),
    labs = useRows("labs"),
    goals = useRows("goals");
  const prefs = usePrefs();
  const now = Date.now(),
    today = localDay(now);
  const complete = marks.filter(
    ({ id, data }) =>
      data.completed && lessonIndex.some(({ lesson }) => lesson.id === id),
  );
  const streak = streaks([
    ...complete.map(({ data }) => data.completed!),
    ...sessions.map(({ data }) => data.ended),
    ...reviewEvents.map(({ data }) => data.at),
    ...labs.flatMap(({ data }) => (data.finished ? [data.finished] : [])),
    ...attempts.map(({ data }) => data.finished),
  ]);
  const totalMinutes = Math.round(
    sessions.reduce((sum, { data }) => sum + data.minutes, 0),
  );
  const week = Array.from({ length: 7 }, (_, index) => today - 6 + index).map(
    (day) => ({
      label: new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        timeZone: "UTC",
      }).format(new Date(day * 86400000)),
      minutes: Math.round(
        sessions
          .filter(({ data }) => localDay(data.ended) === day)
          .reduce((sum, { data }) => sum + data.minutes, 0),
      ),
    }),
  );
  const results = attempts.map(({ data }) =>
    grade(
      questions.filter((question) => data.ids.includes(question.id)),
      data.answers,
    ),
  );
  const scores = results.map((result) => result.percent);
  const topics = new Map<string, { correct: number; total: number }>();
  for (const result of results)
    for (const [topic, counts] of Object.entries(result.topics)) {
      const prior = topics.get(topic) ?? { correct: 0, total: 0 };
      topics.set(topic, {
        correct: prior.correct + counts.correct,
        total: prior.total + counts.total,
      });
    }
  const weak = [...topics]
    .filter(([, value]) => value.correct < value.total)
    .sort(([, a], [, b]) => a.correct / a.total - b.correct / b.total)[0];
  const average = scores.length
    ? Math.round(
        scores.reduce((sum, score) => sum + score, 0) / scores.length,
      ) + "%"
    : "—";
  const due = [...cards, ...custom].filter(
    (card) => (reviews.find(({ id }) => id === card.id)?.data.due ?? 0) <= now,
  ).length;
  const done = new Set(complete.map(({ id }) => id));
  const viewed = marks.find(({ id }) => !done.has(id));
  const roleSubject = /support|help desk/i.test(prefs.interest)
    ? "it-support"
    : /network/i.test(prefs.interest)
      ? "networking"
      : /security/i.test(prefs.interest)
        ? "security"
        : /systems/i.test(prefs.interest)
          ? "linux"
          : /web/i.test(prefs.interest)
            ? "web"
            : /software/i.test(prefs.interest)
              ? "programming"
              : /database/i.test(prefs.interest)
                ? "databases"
                : /cloud/i.test(prefs.interest)
                  ? "cloud"
                  : "";
  const preferred = [
    ...prefs.subjects,
    ...(/ccna/i.test(prefs.certification) ? ["ccna"] : []),
    roleSubject,
  ];
  const next =
    lessonIndex.find(({ lesson }) => lesson.id === viewed?.id) ??
    lessonIndex.find(
      ({ course, lesson }) =>
        preferred.includes(course.id) && !done.has(lesson.id),
    ) ??
    lessonIndex.find(({ lesson }) => !done.has(lesson.id));
  const isNew = !marks.length && !prefs.level;
  const metrics = [
    {
      label: "Study time",
      value: totalMinutes + " min",
      detail: "Logged study sessions",
      Icon: Clock,
      tone: "blue",
    },
    {
      label: "Lessons completed",
      value: complete.length + " / " + lessonIndex.length,
      detail: "Across " + courses.length + " courses",
      Icon: CheckCircle2,
      tone: "teal",
    },
    {
      label: "Average exam score",
      value: average,
      detail: attempts.length + " attempts",
      Icon: Target,
      tone: "violet",
    },
    {
      label: "Study streak",
      value: streak.current + " days",
      detail: "Best " + streak.longest + " days",
      Icon: Flame,
      tone: "amber",
    },
  ];
  return (
    <>
      <motion.section
        initial={prefs.reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22 }}
        className="hero"
      >
        <div className="hero-content">
          <span className="hero-kicker">
            <Network size={17} /> Learn. Practice. Succeed.
          </span>
          <h1>
            {isNew ? "Build a career in IT." : "Keep building your IT skills."}
          </h1>
          <p>
            Learn the fundamentals, practice with real scenarios, and prepare
            for your next role in technology.
          </p>
          <div className="actions">
            <Link
              className="button hero-primary"
              to={next ? lessonLink(next.course, next.lesson) : "/courses"}
            >
              <BookOpen size={17} />
              {viewed ? "Resume lesson" : "Start learning"}
            </Link>
            <Link
              className="button hero-secondary"
              to={isNew ? "/settings#profile" : "/paths"}
            >
              {isNew ? "Set study preferences" : "Explore learning paths"}
            </Link>
          </div>
        </div>
        <img className="hero-illustration" alt="" src="/images/study-map.svg" />
      </motion.section>
      <section className="metric-grid" aria-label="Study overview">
        {metrics.map(({ label, value, detail, Icon, tone }) => (
          <div className="panel metric" key={label}>
            <span className={"glyph " + tone}>
              <Icon size={20} />
            </span>
            <div>
              <p>{label}</p>
              <strong>{value}</strong>
              <small>{detail}</small>
            </div>
          </div>
        ))}
      </section>
      <section className="dashboard-grid">
        <article className="panel">
          <div className="section-head">
            <div>
              <h2>Study activity</h2>
              <p>Time logged over the past seven days</p>
            </div>
            <Link to="/statistics">View statistics</Link>
          </div>
          <div
            className="mini-chart"
            role="img"
            aria-label={week
              .map((day) => day.label + ": " + day.minutes + " minutes")
              .join(", ")}
          >
            {week.map((day, index) => (
              <div key={index}>
                <div className="bar-track">
                  <div
                    style={{
                      height:
                        Math.max(
                          2,
                          (100 * day.minutes) /
                            Math.max(
                              prefs.dailyMinutes,
                              ...week.map((item) => item.minutes),
                            ),
                        ) + "%",
                    }}
                  />
                </div>
                <span>{day.label}</span>
              </div>
            ))}
          </div>
          <div className="goal">
            <span>Daily goal</span>
            <strong>
              {week[6].minutes} / {prefs.dailyMinutes} min
            </strong>
          </div>
          <progress
            aria-label="Daily study goal"
            value={Math.min(week[6].minutes, prefs.dailyMinutes)}
            max={prefs.dailyMinutes}
          />
        </article>
        <article className="panel">
          <div className="section-head">
            <div>
              <h2>{viewed ? "Continue learning" : "Recommended next"}</h2>
              <p>Pick up a lesson or review a skill</p>
            </div>
          </div>
          {next && (
            <Link
              className="lesson-quick"
              to={lessonLink(next.course, next.lesson)}
            >
              <span className={"glyph " + next.course.color}>
                <BookOpen size={20} />
              </span>
              <span>
                <small>
                  {next.course.short} · {next.lesson.minutes} min
                </small>
                <strong>{next.lesson.title}</strong>
              </span>
            </Link>
          )}
          <Link className="lesson-quick" to="/flashcards">
            <span className="glyph violet">
              <Layers size={20} />
            </span>
            <span>
              <small>Review queue</small>
              <strong>{due} flashcards due</strong>
            </span>
          </Link>
          <Link className="lesson-quick" to="/labs">
            <span className="glyph teal">
              <FlaskConical size={20} />
            </span>
            <span>
              <small>Hands-on training</small>
              <strong>
                {labs.filter(({ data }) => data.finished).length} labs completed
              </strong>
            </span>
          </Link>
          {goals.find(({ data }) => !data.done) && (
            <Link className="lesson-quick" to="/planner">
              <span className="glyph amber">
                <Target size={20} />
              </span>
              <span>
                <small>Study goal</small>
                <strong>
                  {goals.find(({ data }) => !data.done)?.data.label}
                </strong>
              </span>
            </Link>
          )}
        </article>
      </section>
      <section>
        <div className="section-head">
          <div>
            <h2>Quick access</h2>
            <p>Practice, review, or work through a technical problem</p>
          </div>
        </div>
        <div className="quick-grid">
          {quick.map(({ title, detail, path, Icon, tone }) => (
            <Link className="panel quick-card" key={path} to={path}>
              <span className={"glyph " + tone}>
                <Icon size={20} />
              </span>
              <strong>{title}</strong>
              <small>{detail}</small>
            </Link>
          ))}
        </div>
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Recent lessons</h2>
          {marks.length ? (
            <ul>
              {marks.slice(0, 5).map(({ id }) => {
                const item = lessonIndex.find(({ lesson }) => lesson.id === id);
                return (
                  item && (
                    <li key={id}>
                      <Link to={lessonLink(item.course, item.lesson)}>
                        {item.lesson.title}
                      </Link>
                    </li>
                  )
                );
              })}
            </ul>
          ) : (
            <p>Open a lesson to start your reading history.</p>
          )}
          <Link to="/courses?bookmarks=1">Saved lessons</Link>
        </section>
        <section className="panel">
          <h2>Practice progress</h2>
          <p>
            {Math.round((complete.length / lessonIndex.length) * 100)}% of
            lessons complete · {examPresets.length} exam configurations
          </p>
          {weak ? (
            <p>
              Next practice topic · {weak[0]} ({weak[1].correct}/{weak[1].total}{" "}
              correct)
            </p>
          ) : (
            <p>Practice results reveal topics to review.</p>
          )}
          {scores.length > 0 && (
            <p>
              Recent scores ·{" "}
              {scores
                .slice(0, 5)
                .map((score) => score + "%")
                .join(", ")}
            </p>
          )}
          <Link to="/statistics">View mastery and exam history</Link>
        </section>
      </div>
    </>
  );
}

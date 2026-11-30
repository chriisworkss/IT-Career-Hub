import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Clock,
  Copy,
  Maximize,
  Network,
} from "lucide-react";
import { blueprint, courses, lessonIndex, lessonLink, paths } from "../content";
import { editionDate, type Course, type Lesson } from "../content/catalog";
import { useRow, useRows } from "../database/hooks";
import { repo } from "../database/db";
import { Empty, Heading, message } from "../components/ui";
import Markdown from "../components/Markdown";
import { usePrefs } from "../app/prefs";

function Diagram({ diagram }: { diagram: NonNullable<Lesson["diagram"]> }) {
  const [href, setHref] = useState("");
  useEffect(() => {
    let active = true;
    let url = "";
    void import("mermaid")
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
        const { svg } = await mermaid.render(
          "diagram-" + crypto.randomUUID(),
          diagram.value,
        );
        if (active) {
          url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
          setHref(url);
        }
      })
      .catch(() => {
        if (active) setHref("");
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [diagram]);
  return (
    <figure>
      {href && <img src={href} alt="" />}
      <figcaption>{diagram.alt}</figcaption>
    </figure>
  );
}

function Reader({ course, lesson }: { course: Course; lesson: Lesson }) {
  const record = useRow("lessons", lesson.id);
  const note = useRow("notes", "lesson-" + lesson.id);
  const [draft, setDraft] = useState<string>(),
    [choice, setChoice] = useState(""),
    [checked, setChecked] = useState(false),
    [focus, setFocus] = useState(false),
    [progress, setProgress] = useState(0),
    [status, setStatus] = useState("");
  const prefs = usePrefs();
  const article = useRef<HTMLElement>(null);
  const ix = course.lessons.indexOf(lesson);
  const update = (change: { bookmarked?: boolean; completed?: number }) =>
    repo("lessons").update(lesson.id, (prior) => ({
      lesson: lesson.id,
      subject: course.id,
      bookmarked: false,
      ...prior,
      viewed: Date.now(),
      ...change,
    }));
  useEffect(() => {
    void repo("lessons")
      .update(lesson.id, (prior) => ({
        lesson: lesson.id,
        subject: course.id,
        bookmarked: false,
        ...prior,
        viewed: Date.now(),
      }))
      .catch((error) => setStatus(message(error)));
  }, [lesson.id, course.id]);
  useEffect(() => {
    const measure = () => {
      if (article.current) {
        const { top, height } = article.current.getBoundingClientRect();
        setProgress(
          Math.max(
            0,
            Math.min(100, Math.round(((innerHeight - top) * 100) / height)),
          ),
        );
      }
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return (
    <div className={"reader-grid" + (focus ? " reader-focus" : "")}>
      {!focus && (
        <aside className="panel reader-nav">
          <Link to={"/courses/" + course.id}>{course.short}</Link>
          <nav aria-label="Course lessons">
            {course.lessons.map((item) => (
              <Link
                aria-current={item.id === lesson.id ? "page" : undefined}
                key={item.id}
                to={lessonLink(course, item)}
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </aside>
      )}
      <article className="panel article" ref={article}>
        <Heading
          title={lesson.title}
          description={lesson.topic + " · " + lesson.minutes + " min read"}
        />
        <div className="actions">
          <button
            className="secondary"
            aria-pressed={!!record?.data.bookmarked}
            onClick={() =>
              void update({ bookmarked: !record?.data.bookmarked }).catch(
                (error) => setStatus(message(error)),
              )
            }
          >
            <Bookmark size={16} />
            {record?.data.bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
          <button
            className="secondary"
            aria-pressed={focus}
            onClick={() => setFocus(!focus)}
          >
            <Maximize size={16} />
            {focus ? "Exit focus mode" : "Focus mode"}
          </button>
          <button
            className="secondary"
            aria-label="Increase text size"
            disabled={prefs.fontSize >= 22}
            onClick={() => prefs.set({ fontSize: prefs.fontSize + 1 })}
          >
            A+
          </button>
          <button
            className="secondary"
            aria-label="Decrease text size"
            disabled={prefs.fontSize <= 14}
            onClick={() => prefs.set({ fontSize: prefs.fontSize - 1 })}
          >
            A−
          </button>
        </div>
        <progress aria-label="Reading progress" max={100} value={progress} />
        <nav className="toc" aria-label="On this page">
          <a href="#concept">Concept</a>
          <a href="#example">Worked example</a>
          <a href="#check">Knowledge check</a>
          <a href="#notes">Your notes</a>
        </nav>
        <h2 id="concept">Concept</h2>
        <Markdown value={lesson.explanation} />
        <h2 id="example">Worked example</h2>
        <Markdown value={lesson.example} />
        {lesson.code && (
          <div className="code-wrap">
            <div>
              <span>{lesson.code.language}</span>
              <button
                className="secondary"
                onClick={() =>
                  void navigator.clipboard.writeText(lesson.code!.value).then(
                    () => setStatus("Code copied."),
                    () => setStatus("Clipboard access unavailable."),
                  )
                }
              >
                <Copy size={15} />
                Copy code
              </button>
            </div>
            <pre>
              <code>
                {lesson.code.value
                  .split(
                    /\b(const|function|return|def|assert|SELECT|FROM|JOIN|AS|await|if)\b/g,
                  )
                  .map((part, index) =>
                    index % 2 ? (
                      <span className="syntax" key={index}>
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
              </code>
            </pre>
          </div>
        )}
        {lesson.diagram && <Diagram diagram={lesson.diagram} />}
        <div className="callout">
          <strong>Key terminology</strong>
          <p>{lesson.terminology}</p>
        </div>
        <details>
          <summary>Review the main takeaway</summary>
          <p>{lesson.why}</p>
        </details>
        <h2 id="check">Knowledge check</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setChecked(true);
          }}
        >
          <fieldset>
            <legend>{lesson.prompt}</legend>
            {[2, 0, 1].map((index) => (
              <label className="choice" key={index}>
                <input
                  type="radio"
                  name="check"
                  checked={choice === lesson.choices[index]}
                  onChange={() => {
                    setChoice(lesson.choices[index]);
                    setChecked(false);
                  }}
                />
                {lesson.choices[index]}
              </label>
            ))}
          </fieldset>
          <button className="secondary" disabled={!choice}>
            Check answer
          </button>
        </form>
        {checked && (
          <p className="callout" role="status">
            {choice === lesson.choices[0]
              ? "Correct. "
              : "Review this concept. "}
            {lesson.why}
          </p>
        )}
        <h2 id="notes">Your notes</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void repo("notes")
              .update("lesson-" + lesson.id, (prior) => ({
                title: lesson.title,
                folder: "Lessons",
                tags: [],
                pinned: false,
                lesson: lesson.id,
                subject: course.id,
                ...prior,
                body: draft ?? note?.data.body ?? "",
              }))
              .then(
                () => setStatus("Lesson notes saved."),
                (error) => setStatus(message(error)),
              );
          }}
        >
          <label>
            Personal lesson notes
            <textarea
              value={draft ?? note?.data.body ?? ""}
              maxLength={100000}
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <button className="secondary">Save notes</button>
        </form>
        <p>
          <a href={lesson.source ?? course.source} rel="noreferrer">
            Source and further reading
          </a>{" "}
          · <small>Content edition {editionDate}</small>
        </p>
        <div className="actions">
          <button
            disabled={!!record?.data.completed}
            onClick={() =>
              void update({ completed: Date.now() }).then(
                () => setStatus("Lesson marked complete."),
                (error) => setStatus(message(error)),
              )
            }
          >
            <CheckCircle2 size={17} />
            {record?.data.completed ? "Completed" : "Mark lesson complete"}
          </button>
          {ix > 0 && (
            <Link
              className="button secondary"
              to={lessonLink(course, course.lessons[ix - 1])}
            >
              Previous lesson
            </Link>
          )}
          {ix < course.lessons.length - 1 && (
            <Link
              className="button secondary"
              to={lessonLink(course, course.lessons[ix + 1])}
            >
              Next lesson
            </Link>
          )}
        </div>
        {status && <p role="status">{status}</p>}
      </article>
    </div>
  );
}
export default function Learning() {
  const { course: courseId, lesson: lessonId, path: pathId } = useParams();
  const [query, setQuery] = useSearchParams();
  const { pathname } = useLocation();
  const marks = useRows("lessons");
  const done = new Set(
    marks.filter(({ data }) => data.completed).map(({ id }) => id),
  );
  const course = courses.find((item) => item.id === courseId),
    lesson = course?.lessons.find((item) => item.id === lessonId),
    path = paths.find((item) => item.id === pathId);
  if (lesson && course)
    return <Reader key={lesson.id} course={course} lesson={lesson} />;
  if ((courseId && !course) || (lessonId && !lesson) || (pathId && !path))
    return (
      <Empty
        title="Learning material unavailable"
        detail="Choose an item from the course catalog."
        to="/courses"
        action="Browse courses"
      />
    );
  if (course)
    return (
      <>
        <Heading title={course.title} description={course.description} />
        <div className="panel">
          <h2>Course outline</h2>
          <p>Prerequisites: {course.prerequisite}</p>
          <p>
            Objectives: {course.lessons.map((item) => item.title).join(" · ")}
          </p>
          <p>
            {course.difficulty} ·{" "}
            {course.lessons.reduce((sum, item) => sum + item.minutes, 0)} min
            with practice ·{" "}
            {course.lessons.filter((item) => done.has(item.id)).length}/
            {course.lessons.length} complete
          </p>
          {course.id === "ccna" && (
            <p className="callout">
              Cisco {blueprint.version} verified {blueprint.reviewed}. The last
              v1.1 testing date is February 2, 2027.{" "}
              <a href={blueprint.source}>Official exam topics</a>
            </p>
          )}
          <div className="stack">
            {Array.from(new Set(course.lessons.map((item) => item.topic))).map(
              (topic) => (
                <section key={topic}>
                  <h3>{topic}</h3>
                  {course.lessons
                    .filter((item) => item.topic === topic)
                    .map((item) => (
                      <Link
                        className="lesson-quick"
                        to={lessonLink(course, item)}
                        key={item.id}
                      >
                        <span className={"glyph " + course.color}>
                          {done.has(item.id) ? (
                            <CheckCircle2 size={20} />
                          ) : (
                            <BookOpen size={20} />
                          )}
                        </span>
                        <span>
                          <small>
                            {item.minutes} min ·{" "}
                            {done.has(item.id)
                              ? "Complete"
                              : "Lesson and practice"}
                          </small>
                          <strong>{item.title}</strong>
                        </span>
                      </Link>
                    ))}
                </section>
              ),
            )}
          </div>
        </div>
      </>
    );
  if (pathname.startsWith("/paths"))
    return (
      <>
        <Heading
          title={path?.title ?? "Learning paths"}
          description={
            path?.summary ??
            "Follow an ordered set of courses for a role or study goal."
          }
        />
        <div className={path ? "stack" : "card-grid"}>
          {path
            ? path.courses.map((id, index) => {
                const item = courses.find((course) => course.id === id)!;
                return (
                  <Link
                    className="panel link-panel"
                    key={id}
                    to={"/courses/" + id}
                  >
                    <small>
                      Milestone {index + 1} ·{" "}
                      {
                        item.lessons.filter((entry) => done.has(entry.id))
                          .length
                      }
                      /{item.lessons.length} complete
                    </small>
                    <h2>{item.title}</h2>
                    <p>
                      {item.description} Prerequisite: {item.prerequisite}
                    </p>
                  </Link>
                );
              })
            : paths.map((item) => (
                <Link
                  className="panel link-panel"
                  key={item.id}
                  to={"/paths/" + item.id}
                >
                  <span className="glyph blue">
                    <Network size={20} />
                  </span>
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                  <small>{item.courses.length} course milestones</small>
                </Link>
              ))}
        </div>
      </>
    );
  const saved = lessonIndex.filter(({ lesson }) =>
    marks.some(({ id, data }) => id === lesson.id && data.bookmarked),
  );
  const bookmarks = query.has("bookmarks");
  return (
    <>
      <Heading
        title={bookmarks ? "Bookmarked lessons" : "Course library"}
        description="Find technical lessons, examples, and knowledge checks."
      >
        <button
          className="secondary"
          onClick={() => setQuery(bookmarks ? {} : { bookmarks: "1" })}
        >
          {bookmarks ? "All courses" : "Saved lessons"}
        </button>
      </Heading>
      {bookmarks ? (
        saved.length ? (
          <div className="stack">
            {saved.map(({ course, lesson }) => (
              <Link
                className="panel link-panel"
                key={lesson.id}
                to={lessonLink(course, lesson)}
              >
                <h2>{lesson.title}</h2>
                <p>{course.short}</p>
              </Link>
            ))}
          </div>
        ) : (
          <Empty
            title="No bookmarked lessons"
            detail="Bookmark a lesson in the reader to find it here."
          />
        )
      ) : (
        <div className="card-grid">
          {courses.map((item) => (
            <Link
              className="panel link-panel"
              key={item.id}
              to={"/courses/" + item.id}
            >
              <span className={"glyph " + item.color}>
                <BookOpen size={21} />
              </span>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <small>
                <Clock size={14} />
                {item.lessons.length} lessons · {item.difficulty}
              </small>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

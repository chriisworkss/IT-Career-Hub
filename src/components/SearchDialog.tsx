import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Fuse from "fuse.js";
import { Modal } from "./ui";
import { cards, courses, lessonIndex, lessonLink } from "../content";
import { interviews, labs } from "../content/workshops";
import { references, toolList } from "../content/tools";
import { useRows } from "../database/hooks";
import { usePrefs } from "../app/prefs";
import { navigation } from "../app/App";
const historyKey = "career-hub-search-v1";

function readHistory(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(historyKey) ?? "[]");
    return Array.isArray(value)
      ? value
          .filter((item): item is string => typeof item === "string")
          .slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export default function SearchDialog({ close }: { close: () => void }) {
  const navigate = useNavigate(),
    notes = useRows("notes"),
    jobs = useRows("jobs"),
    custom = useRows("customCards");
  const searchJobs = usePrefs((state) => state.searchJobs);
  const [query, setQuery] = useState(""),
    [cursor, setCursor] = useState(0),
    [recent, setRecent] = useState(readHistory);
  const entries = useMemo(
    () => [
      ...navigation.map(({ label, path }) => ({
        title: label,
        path,
        kind: "Navigation",
        keywords: "",
      })),
      ...courses.map((course) => ({
        title: course.title,
        path: "/courses/" + course.id,
        kind: "Course",
        keywords: course.description,
      })),
      ...lessonIndex.map(({ course, lesson }) => ({
        title: lesson.title,
        path: lessonLink(course, lesson),
        kind: "Lesson",
        keywords: lesson.terminology + " " + (lesson.code?.value ?? ""),
      })),
      ...[...cards, ...custom.map(({ id, data }) => ({ id, ...data }))].map(
        (item) => ({
          title: item.front,
          path: "/flashcards?deck=" + item.deck + "&card=" + item.id,
          kind: "Flashcard",
          keywords: item.back,
        }),
      ),
      ...interviews.map((item) => ({
        title: item.prompt,
        path: "/interviews?id=" + item.id,
        kind: "Interview",
        keywords: item.category + " " + item.keywords.join(" "),
      })),
      ...labs.map((item) => ({
        title: item.title,
        path: "/labs/" + item.id,
        kind: "Lab",
        keywords: item.scenario,
      })),
      ...toolList.map((item) => ({
        title: item.title,
        path: "/tools/" + item.id,
        kind: "Tool",
        keywords: item.description,
      })),
      ...["cisco", "linux", "windows"].flatMap((id) =>
        references[id].rows.map(([title, kind, keywords]) => ({
          title,
          path: "/tools/" + id + "?q=" + encodeURIComponent(title),
          kind: "Command · " + kind,
          keywords,
        })),
      ),
      ...notes.map(({ id, data }) => ({
        title: data.title || "Untitled note",
        path: "/notes?id=" + encodeURIComponent(id),
        kind: "Personal note",
        keywords: data.body + " " + data.tags.join(" "),
      })),
      ...(searchJobs
        ? jobs.map(({ id, data }) => ({
            title: data.title + " · " + data.company,
            path: "/jobs?id=" + encodeURIComponent(id),
            kind: "Job application",
            keywords: data.status,
          }))
        : []),
    ],
    [notes, jobs, custom, searchJobs],
  );
  const engine = useMemo(
    () =>
      new Fuse(entries, {
        keys: [{ name: "title", weight: 3 }, "kind", "keywords"],
        threshold: 0.32,
        ignoreLocation: true,
      }),
    [entries],
  );
  const results = query.trim()
    ? engine.search(query, { limit: 12 }).map(({ item }) => item)
    : entries.slice(0, 8);
  const selected = Math.min(cursor, results.length - 1);
  const change = (value: string) => {
    setQuery(value);
    setCursor(0);
  };
  const open = (path: string) => {
    try {
      if (query.trim())
        localStorage.setItem(
          historyKey,
          JSON.stringify(
            [
              query.trim(),
              ...recent.filter((item) => item !== query.trim()),
            ].slice(0, 5),
          ),
        );
    } catch {
      /* Search works without history storage. */
    }
    navigate(path);
    close();
  };
  const highlighted = (title: string) => {
    const needle = query.trim(),
      index = title.toLowerCase().indexOf(needle.toLowerCase());
    return needle && index >= 0 ? (
      <>
        {title.slice(0, index)}
        <mark>{title.slice(index, index + needle.length)}</mark>
        {title.slice(index + needle.length)}
      </>
    ) : (
      title
    );
  };
  return (
    <Modal
      open
      onOpenChange={(value) => {
        if (!value) close();
      }}
      title="Search workspace"
      description="Find lessons, commands, practice material, and local notes."
    >
      <label className="sr-only" htmlFor="search">
        Search workspace
      </label>
      <input
        id="search"
        autoFocus
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls="search-results"
        aria-activedescendant={selected >= 0 ? "result-" + selected : undefined}
        value={query}
        maxLength={200}
        onChange={(event) => change(event.target.value)}
        onKeyDown={(event) => {
          if (
            (event.key === "ArrowUp" || event.key === "ArrowDown") &&
            results.length
          ) {
            event.preventDefault();
            setCursor(
              (selected + results.length + (event.key === "ArrowUp" ? -1 : 1)) %
                results.length,
            );
          }
          if (event.key === "Enter" && results[selected]) {
            event.preventDefault();
            open(results[selected].path);
          }
        }}
      />
      {!query && !!recent.length && (
        <div className="actions">
          <small>Recent searches</small>
          {recent.map((item) => (
            <button
              className="secondary"
              key={item}
              onClick={() => change(item)}
            >
              {item}
            </button>
          ))}
          <button
            className="secondary"
            onClick={() => {
              localStorage.removeItem(historyKey);
              setRecent([]);
            }}
          >
            Clear history
          </button>
        </div>
      )}
      <div
        id="search-results"
        className="search-results"
        role="listbox"
        aria-label="Search results"
      >
        {results.map((item, index) => (
          <div
            role="option"
            aria-selected={index === selected}
            id={"result-" + index}
            key={item.kind + item.path}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => open(item.path)}
          >
            <span>{highlighted(item.title)}</span>
            <small>{item.kind}</small>
          </div>
        ))}
      </div>
      {!results.length && <p role="status">No matches. Try another search.</p>}
    </Modal>
  );
}

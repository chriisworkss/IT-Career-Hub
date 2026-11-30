import { useEffect, useRef, useState } from "react";
import type { QueryExecResult } from "sql.js";
import { sampleSql, sqlExercises } from "../database/sqlSample";
import { useRows } from "../database/hooks";
import { repo } from "../database/db";
import { message } from "../components/ui";

export default function Sql() {
  const [sql, setSql] = useState(
      "SELECT id, title, priority FROM tickets ORDER BY priority;",
    ),
    [name, setName] = useState(""),
    [status, setStatus] = useState(""),
    [results, setResults] = useState<QueryExecResult[]>([]),
    [history, setHistory] = useState<string[]>([]),
    [busy, setBusy] = useState(false);
  const saved = useRows("queries");
  const worker = useRef<Worker | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(
    () => () => {
      worker.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );
  const run = (reset = false) => {
    setBusy(true);
    setStatus("");
    setResults([]);
    try {
      if (!worker.current)
        worker.current = new Worker(
          new URL("../workers/sql.ts", import.meta.url),
          { type: "module" },
        );
      worker.current.onmessage = ({ data }) => {
        clearTimeout(timer.current);
        setBusy(false);
        if (data.error) {
          setStatus(data.error);
          return;
        }
        setResults(data.results);
        setStatus(
          reset
            ? "Sample database reset."
            : data.truncated
              ? "Results are limited to 150 rows per table and 20 result tables."
              : data.results.length
                ? "Query complete."
                : "Statement complete. Rows changed in the most recent write: " +
                  data.changed +
                  ".",
        );
        if (!reset)
          setHistory((items) =>
            [sql, ...items.filter((item) => item !== sql)].slice(0, 12),
          );
      };
      worker.current.onerror = () => {
        clearTimeout(timer.current);
        worker.current?.terminate();
        worker.current = null;
        setBusy(false);
        setStatus("The SQLite worker could not start.");
      };
      timer.current = setTimeout(() => {
        worker.current?.terminate();
        worker.current = null;
        setBusy(false);
        setStatus(
          "Query exceeded the time limit. The next run starts with a fresh sample database.",
        );
      }, 3500);
      worker.current.postMessage(reset ? { reset: true } : { sql });
    } catch (error) {
      setBusy(false);
      setStatus(message(error));
    }
  };
  return (
    <>
      <section className="panel">
        <p>
          This workspace runs SQLite in browser memory. SQL dialects differ,
          including type enforcement and date functions. The sample resets when
          the workspace closes.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            run();
          }}
        >
          <label>
            SQL query
            <textarea
              spellCheck={false}
              className="monospace"
              rows={6}
              required
              maxLength={20000}
              value={sql}
              onChange={(event) => setSql(event.target.value)}
            />
          </label>
          <div className="actions">
            <button disabled={busy || !sql.trim()}>Run query</button>
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={() => run(true)}
            >
              Reset sample
            </button>
          </div>
        </form>
        {status && (
          <p role="status" className="callout">
            {status}
          </p>
        )}
        {results.map((result, index) => (
          <div className="table-wrap" key={index}>
            <table>
              <caption>Result {index + 1}</caption>
              <thead>
                <tr>
                  {result.columns.map((column, index) => (
                    <th key={index}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.values.map((row, index) => (
                  <tr key={index}>
                    {row.map((value, col) => (
                      <td key={col}>
                        {value === null ? "NULL" : String(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {!result.values.length && <p>No rows returned.</p>}
          </div>
        ))}
        <details>
          <summary>Sample schema and data</summary>
          <pre>{sampleSql.trim()}</pre>
        </details>
      </section>
      <section className="dashboard-grid">
        <div className="panel">
          <h2>Exercises</h2>
          {sqlExercises.map((item) => (
            <details key={item.name}>
              <summary>{item.name}</summary>
              <p>{item.prompt}</p>
              <button className="secondary" onClick={() => setSql(item.query)}>
                Load solution
              </button>
            </details>
          ))}
        </div>
        <div className="panel">
          <h2>Saved queries</h2>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void repo("queries")
                .put(crypto.randomUUID(), { title: name.trim(), sql })
                .then(
                  () => {
                    setName("");
                    setStatus("Query saved.");
                  },
                  (error) => setStatus(message(error)),
                );
            }}
          >
            <label>
              Query name
              <input
                value={name}
                required
                maxLength={150}
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <button disabled={!name.trim() || !sql.trim()}>Save query</button>
          </form>
          {saved.map(({ id, data }) => (
            <div className="actions" key={id}>
              <button className="secondary" onClick={() => setSql(data.sql)}>
                {data.title}
              </button>
              <button
                className="secondary"
                aria-label={"Delete " + data.title}
                onClick={() =>
                  void repo("queries")
                    .remove(id)
                    .catch((error) => setStatus(message(error)))
                }
              >
                Delete
              </button>
            </div>
          ))}
          {!!history.length && (
            <details>
              <summary>Session history</summary>
              {history.map((item) => (
                <button
                  className="secondary"
                  key={item}
                  onClick={() => setSql(item)}
                >
                  {item.slice(0, 70)}
                </button>
              ))}
            </details>
          )}
        </div>
      </section>
    </>
  );
}

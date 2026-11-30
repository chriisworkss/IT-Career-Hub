import initSqlJs, { type Database, type QueryExecResult } from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { sampleSql } from "../database/sqlSample";

const driver = initSqlJs({ locateFile: () => wasmUrl });
let db: Database | undefined;
function reset(SQL: Awaited<typeof driver>) {
  db?.close();
  db = new SQL.Database();
  db.run(sampleSql);
}
self.onmessage = async (
  event: MessageEvent<{ sql?: string; reset?: boolean }>,
) => {
  try {
    const SQL = await driver;
    if (!db || event.data.reset) reset(SQL);
    if (!event.data.sql) {
      self.postMessage({ results: [], changed: 0 });
      return;
    }
    const active = db!;
    const results: QueryExecResult[] = [];
    let truncated = false;
    for (const statement of active.iterateStatements(event.data.sql)) {
      const columns = statement.getColumnNames();
      const values: QueryExecResult["values"] = [];
      const keep = results.length < 20;
      while (statement.step()) {
        if (keep && values.length < 150)
          values.push(
            statement
              .get()
              .map((value) =>
                typeof value === "string" && value.length > 10_000
                  ? value.slice(0, 10_000) + "…"
                  : value instanceof Uint8Array
                    ? "[Blob " + value.length + " bytes]"
                    : value,
              ),
          );
        else truncated = true;
      }
      if (columns.length && keep) results.push({ columns, values });
    }
    self.postMessage({ results, changed: active.getRowsModified(), truncated });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

import type { Entry } from "../database/db";
export function filterJobs(
  jobs: Entry<"jobs">[],
  search: string,
  status: string,
  order: string,
  arrangement = "",
) {
  const needle = search.trim().toLowerCase();
  return jobs
    .filter(
      ({ data }) =>
        (!status || data.status === status) &&
        (!arrangement || data.arrangement === arrangement) &&
        [data.company, data.title, data.location, data.status, data.notes]
          .join(" ")
          .toLowerCase()
          .includes(needle),
    )
    .sort((a, b) =>
      order === "company"
        ? a.data.company.localeCompare(b.data.company) ||
          a.data.title.localeCompare(b.data.title)
        : order === "followup"
          ? (a.data.followup || "9999").localeCompare(b.data.followup || "9999")
          : order === "applied"
            ? b.data.applied.localeCompare(a.data.applied)
            : b.updated - a.updated,
    );
}
export function toCsv(rows: string[][]) {
  return rows
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            (/^[\s]*[=+\-@\t\r]/.test(value) ? "'" : "") +
            value.replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
}

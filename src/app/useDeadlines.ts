import { useEffect, useState } from "react";
import { finishExam, finishStudy } from "../database/sessions";
import { useRow } from "../database/hooks";
import { message } from "../components/ui";

export function useDeadlines(path: string) {
  const exam = useRow("exams", "active");
  const clock = useRow("clocks", "active");
  const examDeadline =
    path === "/exams/active" ? undefined : exam?.data.deadline;
  const studyDeadline = path === "/planner" ? undefined : clock?.data.deadline;
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (examDeadline === undefined || examDeadline === null) return;
    const timeout = setTimeout(
      () => {
        void finishExam(true).then(
          (id) => {
            if (id)
              setNotice(
                "The examination timer ended. Results are in your exam history.",
              );
          },
          (error) => setNotice(message(error)),
        );
      },
      Math.max(0, examDeadline - Date.now()),
    );
    return () => clearTimeout(timeout);
  }, [examDeadline]);
  useEffect(() => {
    if (studyDeadline === undefined) return;
    const timeout = setTimeout(
      () => {
        void finishStudy(true).then(
          (done) => {
            if (done) setNotice("Your study timer finished.");
          },
          (error) => setNotice(message(error)),
        );
      },
      Math.max(0, studyDeadline - Date.now()),
    );
    return () => clearTimeout(timeout);
  }, [studyDeadline]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 7_000);
    return () => clearTimeout(timeout);
  }, [notice]);
  return { notice, dismiss: () => setNotice("") };
}

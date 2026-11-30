import { db, repo } from "./db";

export async function finishExam(onlyExpired = false) {
  return db.transaction("rw", db.records, async () => {
    const session = (await repo("exams").get("active"))?.data;
    if (!session) return undefined;
    const now = Date.now();
    if (
      onlyExpired &&
      (session.deadline === null ||
        now < session.deadline ||
        session.paused !== null)
    ) {
      return undefined;
    }
    const id = String(session.started);
    await repo("attempts").put(id, {
      ...session,
      finished: Math.min(now, session.deadline ?? now),
    });
    await repo("exams").remove("active");
    return id;
  });
}

export async function finishStudy(onlyExpired = false) {
  return db.transaction("rw", db.records, async () => {
    const clock = (await repo("clocks").get("active"))?.data;
    if (!clock) return false;
    const now = Date.now();
    if (onlyExpired && now < clock.deadline) return false;
    const ended = Math.min(now, clock.deadline);
    if (clock.mode === "Focus" && ended > clock.started) {
      await repo("study").put(String(clock.started), {
        subject: clock.subject,
        started: clock.started,
        ended,
        minutes: (ended - clock.started) / 60_000,
      });
    }
    await repo("clocks").remove("active");
    return true;
  });
}

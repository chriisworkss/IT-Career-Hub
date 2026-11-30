export type Rating = "Again" | "Hard" | "Good" | "Easy";
export const DAY = 86_400_000;
export interface CardReview {
  interval: number;
  ease: number;
  repetitions: number;
  lapses: number;
  reviewedAt: number;
  due: number;
}
export function schedule(
  previous: CardReview | undefined,
  rating: Rating,
  now: number,
): CardReview {
  const prior = previous ?? {
    interval: 0,
    ease: 2.5,
    repetitions: 0,
    lapses: 0,
  };
  const change = { Again: -0.2, Hard: -0.15, Good: 0, Easy: 0.15 }[rating];
  const ease = Math.max(1.3, Math.min(3.2, prior.ease + change));
  const interval =
    rating === "Again"
      ? 0
      : rating === "Hard"
        ? Math.max(1, Math.round(prior.interval * 1.2))
        : rating === "Good"
          ? prior.interval
            ? Math.round(prior.interval * ease)
            : 1
          : prior.interval
            ? Math.round(prior.interval * ease * 1.25)
            : 4;
  const bounded = Math.min(365, interval);
  return {
    interval: bounded,
    ease,
    repetitions: rating === "Again" ? 0 : prior.repetitions + 1,
    lapses: prior.lapses + (rating === "Again" ? 1 : 0),
    reviewedAt: now,
    due: now + (bounded ? bounded * DAY : 10 * 60_000),
  };
}

export function remainingTime(
  deadline: number | null,
  paused: number | null,
  now: number,
) {
  return paused ?? (deadline === null ? null : Math.max(0, deadline - now));
}

export function localDay(time: number) {
  const d = new Date(time);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
}

export function streaks(times: number[], now = Date.now()) {
  const today = localDay(now);
  const days = [...new Set(times.map(localDay))]
    .filter((day) => day <= today)
    .sort((a, b) => a - b);
  let length = 0;
  let longest = 0;
  let last = -Infinity;
  for (const day of days) {
    length = day === last + 1 ? length + 1 : 1;
    longest = Math.max(longest, length);
    last = day;
  }
  return { current: today - last <= 1 ? length : 0, longest };
}

export function mastery(
  done: number,
  total: number,
  correct: number,
  answered: number,
) {
  const completion = total ? Math.min(1, Math.max(0, done / total)) : 0;
  const accuracy = answered ? Math.min(1, Math.max(0, correct / answered)) : 0;
  return Math.round(
    100 * (answered ? completion * 0.4 + accuracy * 0.6 : completion),
  );
}

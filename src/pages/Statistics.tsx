import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRows } from "../database/hooks";
import { cards, courses, questions } from "../content";
import { labs } from "../content/workshops";
import { grade, isCorrect } from "../algorithms/exams";
import { localDay, mastery, streaks } from "../algorithms/study";
import { Heading } from "../components/ui";
export default function Statistics() {
  const marks = useRows("lessons"),
    attempts = useRows("attempts"),
    study = useRows("study"),
    reviews = useRows("reviews"),
    labRecords = useRows("labs"),
    goals = useRows("goals"),
    interviews = useRows("interviews"),
    queries = useRows("queries");
  const [period, setPeriod] = useState(7);
  const today = localDay(Date.now());
  const timeline = Array.from(
    { length: period },
    (_, index) => today - period + 1 + index,
  ).map((day) => ({
    name: new Intl.DateTimeFormat(undefined, {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
    }).format(new Date(day * 86400000)),
    minutes: Math.round(
      study
        .filter(({ data }) => localDay(data.ended) === day)
        .reduce((sum, { data }) => sum + data.minutes, 0),
    ),
  }));
  const attemptsWithQuestions = attempts.map(({ id, data }) => ({
    id,
    data,
    questions: data.ids.flatMap((id) => {
      const question = questions.find((item) => item.id === id);
      return question ? [question] : [];
    }),
  }));
  const scoreHistory = [...attemptsWithQuestions]
    .reverse()
    .map(({ id, data, questions }) => ({
      id,
      name: new Date(data.finished).toLocaleDateString(),
      score: grade(questions, data.answers).percent,
    }));
  const streak = streaks([
    ...study.map(({ data }) => data.ended),
    ...attempts.map(({ data }) => data.finished),
    ...reviews.map(({ data }) => data.at),
    ...marks.flatMap(({ data }) => (data.completed ? [data.completed] : [])),
    ...labRecords.flatMap(({ data }) => (data.finished ? [data.finished] : [])),
  ]);
  const subjects = courses
    .map((course) => {
      const completed = marks.filter(
        ({ data }) => data.completed && data.subject === course.id,
      ).length;
      const checked = attemptsWithQuestions.flatMap(({ data, questions }) =>
        questions
          .filter((question) => question.subject === course.id)
          .map((question) => isCorrect(question, data.answers[question.id])),
      );
      const minutes = Math.round(
        study
          .filter(({ data }) => data.subject === course.id)
          .reduce((sum, { data }) => sum + data.minutes, 0),
      );
      return {
        course,
        completed,
        minutes,
        answered: checked.length,
        correct: checked.filter(Boolean).length,
        score: mastery(
          completed,
          course.lessons.length,
          checked.filter(Boolean).length,
          checked.length,
        ),
      };
    })
    .sort((a, b) => b.score - a.score);
  const topicStats = new Map<string, { total: number; correct: number }>();
  for (const { data, questions } of attemptsWithQuestions)
    for (const question of questions) {
      const row = topicStats.get(question.topic) ?? { total: 0, correct: 0 };
      row.total++;
      if (isCorrect(question, data.answers[question.id])) row.correct++;
      topicStats.set(question.topic, row);
    }
  const badges = [
    [
      "First Lesson",
      "Complete any course lesson.",
      marks.some(({ data }) => data.completed),
    ],
    ["First Practice Exam", "Submit one examination.", attempts.length > 0],
    [
      "First Completed Course",
      "Finish every lesson in one course.",
      subjects.some((item) => item.completed === item.course.lessons.length),
    ],
    [
      "Seven-Day Study Streak",
      "Record qualifying activity for seven consecutive days.",
      streak.longest >= 7,
    ],
    [
      "Subnetting Explorer",
      "Complete the IPv4 address planning lab.",
      labRecords.some(({ id, data }) => id === "address-plan" && data.finished),
    ],
    [
      "Networking Fundamentals",
      "Complete every Networking Fundamentals lesson.",
      subjects.some(
        (item) =>
          item.course.id === "networking" &&
          item.completed === item.course.lessons.length,
      ),
    ],
    [
      "Linux Learner",
      "Complete every Linux lesson.",
      subjects.some(
        (item) =>
          item.course.id === "linux" &&
          item.completed === item.course.lessons.length,
      ),
    ],
    [
      "SQL Explorer",
      "Save a query or complete the SQL lab.",
      queries.length > 0 ||
        labRecords.some(
          ({ id, data }) => id === "sql-departments" && data.finished,
        ),
    ],
    [
      "Troubleshooting Specialist",
      "Complete the DNS ticket and print queue labs.",
      labRecords.filter(
        ({ id, data }) =>
          ["dns-ticket", "spooler-logs"].includes(id) && data.finished,
      ).length === 2,
    ],
    [
      "Interview Ready",
      "Save three interview practice responses.",
      interviews.length >= 3,
    ],
  ] as const;
  return (
    <>
      <Heading
        title="Learning statistics"
        description="See the activity and results stored on this device."
      />
      <section className="panel">
        <h2>Activity overview</h2>
        <p>
          {Math.round(study.reduce((sum, { data }) => sum + data.minutes, 0))}{" "}
          study minutes · {streak.current}-day streak · {streak.longest}-day
          longest streak
        </p>
        <p>
          {reviews.length} reviews across {cards.length} built-in flashcards and
          your custom cards ·{" "}
          {labRecords.filter(({ data }) => data.finished).length}/{labs.length}{" "}
          labs · {interviews.length} interview practices ·{" "}
          {goals.filter(({ data }) => data.done).length}/{goals.length} goals
        </p>
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Study minutes</h2>
          <label>
            Period
            <select
              value={period}
              onChange={(event) => setPeriod(Number(event.target.value))}
            >
              <option value={1}>Today</option>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
            </select>
          </label>
          <div className="analytics-chart" aria-hidden="true">
            <ResponsiveContainer>
              <BarChart data={timeline}>
                <CartesianGrid stroke="var(--line)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted)" minTickGap={18} />
                <YAxis stroke="var(--muted)" allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="minutes"
                  fill="#3b82f6"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details>
            <summary>Read chart data</summary>
            <ul>
              {timeline.map(({ name, minutes }) => (
                <li key={name}>
                  {name} · {minutes} minutes
                </li>
              ))}
            </ul>
          </details>
        </section>
        <section className="panel">
          <h2>Examination scores</h2>
          {scoreHistory.length ? (
            <>
              <div className="analytics-chart" aria-hidden="true">
                <ResponsiveContainer>
                  <LineChart data={scoreHistory}>
                    <CartesianGrid stroke="var(--line)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--muted)" />
                    <YAxis domain={[0, 100]} stroke="var(--muted)" />
                    <Tooltip />
                    <Line
                      dataKey="score"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <ul>
                {scoreHistory.slice(-8).map(({ id, name, score }) => (
                  <li key={id}>
                    {name} · {score}%
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>Complete a practice examination to see scoring history.</p>
          )}
        </section>
      </div>
      <section className="panel">
        <h2>Subject mastery estimate</h2>
        <p>
          For subjects with practice results, the estimate weights lesson
          completion at 40% and question accuracy at 60%. Before a practice
          attempt, it reflects lesson completion alone. Unanswered exam
          questions count as incorrect.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Lessons</th>
                <th>Minutes</th>
                <th>Practice</th>
                <th>Estimate</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map(
                ({ course, completed, minutes, answered, correct, score }) => (
                  <tr key={course.id}>
                    <th scope="row">{course.short}</th>
                    <td>
                      {completed}/{course.lessons.length}
                    </td>
                    <td>{minutes}</td>
                    <td>{answered ? correct + "/" + answered : "—"}</td>
                    <td>{completed || answered ? score + "%" : "—"}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Topic practice priorities</h2>
        {topicStats.size ? (
          <ul>
            {[...topicStats]
              .sort(([, a], [, b]) => a.correct / a.total - b.correct / b.total)
              .map(([key, value]) => (
                <li key={key}>
                  {key} · {value.correct}/{value.total} correct
                </li>
              ))}
          </ul>
        ) : (
          <p>Topic accuracy appears after an examination.</p>
        )}
      </section>
      <section className="panel">
        <h2>Achievements</h2>
        <p>These are local activity milestones.</p>
        <ul>
          {badges.map(([name, condition, earned]) => (
            <li key={name}>
              <strong>{name}</strong> · {earned ? "Earned" : "Available"} ·{" "}
              {condition}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

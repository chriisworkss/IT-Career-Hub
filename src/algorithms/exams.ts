export type Answer = string | string[] | Record<string, string>;
export type QuestionKind =
  | "single"
  | "multiple"
  | "boolean"
  | "matching"
  | "fill"
  | "numeric"
  | "configuration"
  | "troubleshooting";
export interface Question {
  id: string;
  lesson: string;
  subject: string;
  topic: string;
  difficulty: "Foundation" | "Intermediate" | "Advanced";
  kind: QuestionKind;
  prompt: string;
  choices?: string[];
  pairs?: string[];
  answer: Answer;
  explanation: string;
  source: string;
}

const normalize = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");
export function isCorrect(question: Question, answer: Answer | undefined) {
  if (answer === undefined) return false;
  const expected = question.answer;
  if (typeof expected === "string") {
    if (typeof answer !== "string") return false;
    if (question.kind === "numeric") {
      return (
        /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(answer.trim()) &&
        Number(answer) === Number(expected)
      );
    }
    return normalize(answer) === normalize(expected);
  }
  if (Array.isArray(expected))
    return (
      Array.isArray(answer) &&
      new Set(answer).size === expected.length &&
      answer.length === expected.length &&
      expected.every((value) => answer.includes(value))
    );
  return (
    typeof answer === "object" &&
    !Array.isArray(answer) &&
    Object.keys(answer).length === Object.keys(expected).length &&
    Object.entries(expected).every(([key, value]) => answer[key] === value)
  );
}

export function grade(questions: Question[], answers: Record<string, Answer>) {
  const topics: Record<string, { total: number; correct: number }> = {};
  let correct = 0;
  for (const question of questions) {
    const topic = (topics[question.topic] ??= { total: 0, correct: 0 });
    topic.total++;
    if (isCorrect(question, answers[question.id])) {
      topic.correct++;
      correct++;
    }
  }
  return {
    correct,
    total: questions.length,
    percent: questions.length
      ? Math.round((correct / questions.length) * 100)
      : 0,
    topics,
  };
}

export function shuffle<T>(input: readonly T[]) {
  const result = [...input];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

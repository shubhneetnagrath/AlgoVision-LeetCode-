import type { RunInput } from "@/lib/viz/types";

export type Level = "beginner" | "intermediate" | "advanced";

export interface PracticeQ {
  id: string;
  title: string;
  difficulty: Level;
  statement: string;
  hint: string;
  testCases: { input: string; expected: string }[];
  explanation: string;
  walkthrough?: string[];
}

export interface QuizQ {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface TopicContent {
  intro: string;
  keyPoints: string[];
  applications: string[];
  complexity: { time: string; space: string; note?: string };
  pros: string[];
  cons: string[];
  mistakes: string[];
  practice: PracticeQ[];
  quiz: QuizQ[];
  /** key into the code library (src/data/code.ts) */
  codeKey?: string;
}

export interface Topic {
  slug: string;
  title: string;
  moduleId: string;
  level: Level;
  summary: string;
  viz?: string;
  vizInput?: RunInput;
  content: TopicContent;
}

export interface Module {
  slug: string;
  title: string;
  tagline: string;
  icon: string;
  phase: number;
  topics: Topic[];
}

export const makeTopic = (
  moduleId: string,
): ((slug: string, title: string, level: Level, summary: string, viz: string | undefined, vizInput: RunInput | undefined, content: TopicContent) => Topic) =>
  (slug, title, level, summary, viz, vizInput, content) => ({ slug, title, moduleId, level, summary, viz, vizInput, content });

export const pq = (id: string, title: string, difficulty: Level, statement: string, hint: string, testCases: { input: string; expected: string }[], explanation: string, walkthrough?: string[]): PracticeQ => ({ id, title, difficulty, statement, hint, testCases, explanation, walkthrough });
export const q = (id: string, question: string, options: string[], answer: number, explanation: string): QuizQ => ({ id, question, options, answer, explanation });

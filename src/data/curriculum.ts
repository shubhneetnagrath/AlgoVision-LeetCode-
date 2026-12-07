import { MODULES_A } from "@/data/curriculum-a";
import { MODULES_B } from "@/data/curriculum-b";
import { MODULES_C } from "@/data/curriculum-c";
import { MODULES_D } from "@/data/curriculum-d";
import type { Module, Topic } from "@/data/types";
import { ALGORITHMS } from "@/lib/algorithms";

export const MODULES: Module[] = [...MODULES_A, ...MODULES_B, ...MODULES_C, ...MODULES_D].sort((a, b) => a.phase - b.phase || a.title.localeCompare(b.title));

export const ALL_TOPICS: Topic[] = MODULES.flatMap((m) => m.topics.map((t) => ({ ...t, moduleId: m.slug })));

export const moduleBySlug = (slug: string): Module | undefined => MODULES.find((m) => m.slug === slug);

export const topicBySlug = (slug: string): Topic | undefined => ALL_TOPICS.find((t) => t.slug === slug);

export const topicsOfModule = (slug: string): Topic[] => moduleBySlug(slug)?.topics ?? [];

export const totalTopics = ALL_TOPICS.length;

export const totalQuizzes = ALL_TOPICS.reduce((sum, t) => sum + t.content.quiz.length, 0);
export const totalPractice = ALL_TOPICS.reduce((sum, t) => sum + t.content.practice.length, 0);

export function neighbours(moduleSlug: string, topicSlug: string): { prev?: { module: string; topic: string; title: string }; next?: { module: string; topic: string; title: string } } {
  const flat = MODULES.flatMap((m) => m.topics.map((t) => ({ module: m.slug, topic: t.slug, title: t.title })));
  const idx = flat.findIndex((f) => f.module === moduleSlug && f.topic === topicSlug);
  if (idx === -1) return {};
  return { prev: flat[idx - 1], next: flat[idx + 1] };
}

export function searchCurriculum(query: string): { type: "topic" | "algorithm" | "module"; title: string; subtitle: string; href: string }[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: { type: "topic" | "algorithm" | "module"; title: string; subtitle: string; href: string }[] = [];
  for (const m of MODULES) {
    if (m.title.toLowerCase().includes(q) || m.tagline.toLowerCase().includes(q)) {
      results.push({ type: "module", title: m.title, subtitle: m.tagline, href: `/learn/${m.slug}` });
    }
  }
  for (const t of ALL_TOPICS) {
    if (t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q) || t.content.intro.toLowerCase().includes(q)) {
      results.push({ type: "topic", title: t.title, subtitle: `${moduleBySlug(t.moduleId)?.title ?? ""} · ${t.level}`, href: `/learn/${t.moduleId}/${t.slug}` });
    }
  }
  for (const a of Object.values(ALGORITHMS)) {
    if (a.title.toLowerCase().includes(q) || a.category.includes(q)) {
      results.push({ type: "algorithm", title: a.title, subtitle: `Visualiser · ${a.category}`, href: `/visualizer?algo=${a.id}` });
    }
  }
  return results.slice(0, 12);
}

export const LEARNING_PATH: { phase: number; title: string; description: string; modules: string[] }[] = [
  { phase: 1, title: "Phase 1 — Foundations", description: "Complexity thinking, notation, recursion basics.", modules: ["foundations"] },
  { phase: 2, title: "Phase 2 — Linear Structures", description: "Arrays, strings, linked lists, stacks, queues and hashing.", modules: ["arrays", "strings", "linked-lists", "stacks-queues", "hashing"] },
  { phase: 3, title: "Phase 3 — Hierarchical Structures", description: "Trees, BSTs, AVL rotations, heaps and tries.", modules: ["trees", "heaps", "tries"] },
  { phase: 4, title: "Phase 4 — Graphs", description: "Representations, BFS/DFS, shortest paths, MSTs, DSU.", modules: ["graphs"] },
  { phase: 5, title: "Phase 5 — Searching & Sorting", description: "Binary search family and the sorting spectrum.", modules: ["searching", "sorting"] },
  { phase: 6, title: "Phase 6 — Advanced Techniques", description: "Recursion trees, backtracking, greedy and dynamic programming.", modules: ["recursion", "backtracking", "greedy", "dynamic-programming"] },
  { phase: 7, title: "Phase 7 — Patterns & Interview Prep", description: "Reusable problem templates and practice.", modules: ["patterns"] },
];

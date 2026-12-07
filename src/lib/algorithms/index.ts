import type { AlgorithmDef } from "@/lib/viz/types";
import { emptyStep } from "@/lib/viz/types";
import { SORTING_ALGORITHMS } from "@/lib/algorithms/sorting";
import { SEARCHING_ALGORITHMS } from "@/lib/algorithms/searching";
import { ARRAY_ALGORITHMS } from "@/lib/algorithms/arrays";
import { LINKED_ALGORITHMS } from "@/lib/algorithms/linked";
import { STACK_ALGORITHMS } from "@/lib/algorithms/stacks";
import { HASHING_ALGORITHMS } from "@/lib/algorithms/hashing";
import { TREE_ALGORITHMS } from "@/lib/algorithms/trees";
import { HEAP_ALGORITHMS } from "@/lib/algorithms/heaps";
import { GRAPH_ALGORITHMS } from "@/lib/algorithms/graphs";
import { RECURSION_ALGORITHMS } from "@/lib/algorithms/recursion";
import { ADVANCED_ALGORITHMS } from "@/lib/algorithms/dynamic";

const FOUNDATION_ALGORITHMS: AlgorithmDef[] = [
  {
    id: "complexity-chart",
    title: "Complexity Growth Curves",
    kind: "table",
    category: "foundations",
    defaultInput: { n: 20 },
    build: (input) => {
      const n = Math.max(1, Math.min(Number(input.n ?? 20), 200));
      const rows = [
        { name: "O(1)", fn: () => 1 },
        { name: "O(log n)", fn: () => Math.round(Math.log2(n) * 100) / 100 },
        { name: "O(n)", fn: () => n },
        { name: "O(n log n)", fn: () => Math.round(n * Math.log2(n) * 100) / 100 },
        { name: "O(n²)", fn: () => n * n },
        { name: "O(2ⁿ)", fn: () => Math.round(Math.pow(2, Math.min(n, 30)) * 100) / 100 },
      ].map((r) => ({ cells: [r.name, r.fn()], role: "active" }));
      return [emptyStep("n")].map(() => ({
        event: "info" as const,
        message: `Operations needed for n = ${n}. Notice how n² and 2ⁿ explode while log n barely moves.`,
        state: { kind: "table" as const, table: { header: ["class", `n = ${n}`], rows }, result: "growth at a glance" },
      }));
    },
    pseudocode: ["O(1) constant · O(log n) halving · O(n) linear", "O(n log n) divide and conquer", "O(n²) nested loops · O(2ⁿ) subsets · O(n!) permutations"],
  },
];

export const ALGORITHM_LIST: AlgorithmDef[] = [
  ...FOUNDATION_ALGORITHMS,
  ...ARRAY_ALGORITHMS,
  ...SEARCHING_ALGORITHMS,
  ...SORTING_ALGORITHMS,
  ...LINKED_ALGORITHMS,
  ...STACK_ALGORITHMS,
  ...HASHING_ALGORITHMS,
  ...TREE_ALGORITHMS,
  ...HEAP_ALGORITHMS,
  ...GRAPH_ALGORITHMS,
  ...RECURSION_ALGORITHMS,
  ...ADVANCED_ALGORITHMS,
];

export const ALGORITHMS: Record<string, AlgorithmDef> = Object.fromEntries(ALGORITHM_LIST.map((a) => [a.id, a]));

export const algorithmsByCategory = (category: string): AlgorithmDef[] => ALGORITHM_LIST.filter((a) => a.category === category);

export const ALGO_CATEGORIES: { id: string; label: string }[] = [
  { id: "foundations", label: "Foundations" },
  { id: "arrays", label: "Arrays & Strings" },
  { id: "searching", label: "Searching" },
  { id: "sorting", label: "Sorting" },
  { id: "linked-lists", label: "Linked Lists" },
  { id: "stacks-queues", label: "Stacks & Queues" },
  { id: "hashing", label: "Hashing" },
  { id: "trees", label: "Trees" },
  { id: "heaps", label: "Heaps" },
  { id: "tries", label: "Tries" },
  { id: "graphs", label: "Graphs" },
  { id: "recursion", label: "Recursion" },
  { id: "backtracking", label: "Backtracking" },
  { id: "greedy", label: "Greedy" },
  { id: "dynamic-programming", label: "Dynamic Programming" },
  { id: "patterns", label: "Patterns" },
];

export const getAlgorithm = (id: string): AlgorithmDef | undefined => ALGORITHMS[id];

export const runAlgorithm = (id: string, input: Record<string, unknown>): { steps: ReturnType<AlgorithmDef["build"]>; algorithm: AlgorithmDef } | { error: string } => {
  const algorithm = ALGORITHMS[id];
  if (!algorithm) return { error: `Unknown algorithm: ${id}` };
  return { steps: algorithm.build(input as never), algorithm };
};

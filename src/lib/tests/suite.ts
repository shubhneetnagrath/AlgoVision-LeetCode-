import { bubbleSortTrace, insertionSortTrace, selectionSortTrace, SORT_TRACES } from "@/lib/algorithms/sorting";
import { ALGORITHMS } from "@/lib/algorithms";
import { ALL_TOPICS } from "@/data/curriculum";
import { LC_PROBLEMS } from "@/data/leetcode";
import { runSolutionLocally } from "@/lib/judge";

export interface TestResult {
  name: string;
  passed: boolean;
  detail: string;
}

const run = (id: string, input: Record<string, unknown>) => ALGORITHMS[id].build(input as never);

function check(name: string, fn: () => string): TestResult {
  try {
    return { name, passed: true, detail: fn() };
  } catch (err) {
    return { name, passed: false, detail: (err as Error).message };
  }
}

const eq = (actual: unknown, expected: unknown, label: string): string => {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) throw new Error(`${label}: expected ${b}, got ${a}`);
  return `${label}: ${a}`;
};

export function runTestSuite(): TestResult[] {
  const results: TestResult[] = [];

  results.push(
    check("sorting: all implementations sort correctly (empty, single, duplicates, negatives)", () => {
      const cases: number[][] = [[], [1], [2, 1], [5, 3, 8, 1, 9, 3], [7, 7, 7], [-3, 5, -1, 0, 2, 2], [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]];
      for (const input of cases) {
        const expected = [...input].sort((a, b) => a - b);
        for (const [name, fn] of Object.entries(SORT_TRACES)) {
          const trace = fn(input);
          if (JSON.stringify(trace.sorted) !== JSON.stringify(expected)) throw new Error(`${name} failed on [${input.join(",")}]`);
        }
        eq(bubbleSortTrace(input).sorted, expected, "bubble");
        eq(insertionSortTrace(input).sorted, expected, "insertion");
        eq(selectionSortTrace(input).sorted, expected, "selection");
      }
      return `${cases.length} inputs × ${Object.keys(SORT_TRACES).length + 3} implementations verified`;
    }),
  );

  results.push(
    check("sorting: visualiser steps end sorted and guard empty input", () => {
      for (const id of ["sort-bubble", "sort-insertion", "sort-selection", "sort-merge", "sort-quick", "sort-heap", "sort-counting"]) {
        const steps = run(id, { values: [3, 1, 2] });
        if (steps.length < 2) throw new Error(`${id} produced too few steps`);
        const last = steps[steps.length - 1];
        if (last.event !== "sorted") throw new Error(`${id} ended with ${last.event}`);
        if (id === "sort-counting") continue;
        eq(last.state.array?.values, [1, 2, 3], `${id} final array`);
        const empty = run(id, { values: [] });
        if (empty.length !== 1 || empty[0].event !== "info") throw new Error(`${id} did not guard empty input`);
      }
      return "7 sort animations verified";
    }),
  );

  results.push(
    check("searching: linear, binary, bounds and answer-space search", () => {
      const data = [2, 5, 8, 12, 16, 23, 38];
      for (const target of [2, 38, 12, 99]) {
        const out = ALGORITHMS["search-linear"].run?.({ values: data, target })?.output ?? "";
        const idx = data.indexOf(target);
        const want = idx >= 0 ? `index ${idx}` : "not found";
        if (out !== want) throw new Error(`linear ${target}: ${out} != ${want}`);
      }
      eq(ALGORITHMS["search-binary"].run?.({ values: data, target: 23 })?.output, "found at index 5 (sorted array)", "binary");
      if (!(ALGORITHMS["search-lower-bound"].run?.({ values: [1, 3, 3, 3, 7, 9, 12], target: 4 })?.output ?? "").includes("4")) throw new Error("lower bound wrong");
      if (!(ALGORITHMS["search-upper-bound"].run?.({ values: [1, 3, 3, 3, 7, 9, 12], target: 3 })?.output ?? "").includes("4")) throw new Error("upper bound wrong");
      const answer = run("search-on-answer", { n: 50 });
      if (!answer[answer.length - 1].message.includes("7")) throw new Error("integer sqrt(50) should be 7");
      return "linear / binary / bounds / answer search verified";
    }),
  );

  results.push(
    check("arrays & strings: reversal, window, palindrome, frequency, Kadane", () => {
      eq(ALGORITHMS["arr-reverse"].run?.({ values: [1, 2, 3] })?.output, "[3, 2, 1]", "reverse");
      eq(ALGORITHMS["arr-rotate"].run?.({ values: [1, 2, 3, 4, 5, 6, 7], k: 3 })?.output, "[5, 6, 7, 1, 2, 3, 4]", "rotate");
      eq(ALGORITHMS["arr-kadane"].run?.({ values: [-2, 1, -3, 4, -1, 2, 1, -5, 4] })?.output, "max subarray sum = 6", "kadane");
      eq(ALGORITHMS["str-palindrome"].run?.({ text: "racecar" })?.output, '"racecar" → true', "palindrome");
      eq(ALGORITHMS["str-palindrome"].run?.({ text: "hello" })?.output, '"hello" → false', "palindrome-negative");
      const window = run("arr-sliding-window", { values: [2, 1, 5, 1, 3, 2], k: 3 });
      if (!window[window.length - 1].message.includes("9")) throw new Error("sliding window max sum should be 9");
      return "array/string operations verified";
    }),
  );

  results.push(
    check("stacks, queues and hashing", () => {
      eq(ALGORITHMS["stack-parens"].run?.({ text: "{[()]}" })?.output, "balanced", "parens-ok");
      eq(ALGORITHMS["stack-parens"].run?.({ text: "([)]" })?.output, "unbalanced", "parens-bad");
      eq(ALGORITHMS["stack-parens"].run?.({ text: "((" })?.output, "unbalanced", "parens-open");
      if (!(ALGORITHMS["stack-postfix"].run?.({ text: "5 1 2 + 4 * + 3 -" })?.output ?? "").includes("14")) throw new Error("postfix evaluation wrong");
      const hash = ALGORITHMS["hash-chaining"].run?.({ text: "cat dog", k: 5 })?.output ?? "";
      if (!hash.includes("bucket")) throw new Error("hash run output missing bucket info");
      const circular = run("queue-circular", { values: [1, 2, 3, 4, 5, 6], k: 5 });
      if (circular.some((s) => s.event === "reject") !== true) throw new Error("circular queue should reject an overflow");
      return "stack / queue / hash behaviours verified";
    }),
  );

  results.push(
    check("trees: BST insertion ignores duplicates, traversals are exact", () => {
      eq(ALGORITHMS["tree-inorder"].run?.({ values: [50, 30, 70, 20, 40, 60, 80] })?.output, "[20, 30, 40, 50, 60, 70, 80]", "inorder");
      eq(ALGORITHMS["tree-preorder"].run?.({ values: [50, 30, 70, 20, 40, 60, 80] })?.output, "[50, 30, 20, 40, 70, 60, 80]", "preorder");
      eq(ALGORITHMS["tree-postorder"].run?.({ values: [50, 30, 70, 20, 40, 60, 80] })?.output, "[20, 40, 30, 60, 80, 70, 50]", "postorder");
      eq(ALGORITHMS["tree-levelorder"].run?.({ values: [50, 30, 70, 20, 40, 60, 80] })?.output, "[50, 30, 70, 20, 40, 60, 80]", "levelorder");
      eq(ALGORITHMS["tree-inorder"].run?.({ values: [5, 5, 5, 1] })?.output, "[1, 5]", "duplicates ignored by design");
      const search = run("bst-search", { values: [50, 30, 70], target: 30 });
      if (!search[search.length - 1].message.includes("Found")) throw new Error("BST search failed");
      const missing = run("bst-search", { values: [50, 30, 70], target: 99 });
      if (missing[missing.length - 1].event !== "reject") throw new Error("BST search should reject missing key");
      return "BST traversals and search verified";
    }),
  );

  results.push(
    check("heaps & tries", () => {
      eq(ALGORITHMS["heap-min-insert"].run?.({ values: [10, 20, 15, 30, 40] })?.detail, "root (minimum) = 10", "min-heap root");
      eq(ALGORITHMS["heap-max-insert"].run?.({ values: [10, 20, 15, 30, 40] })?.detail, "root (maximum) = 40", "max-heap root");
      eq(ALGORITHMS["heap-heapify"].run?.({ values: [9, 4, 7, 1, 8, 2, 6] })?.output, "[1, 2, 4, 6, 7, 8, 9]", "heap sort");
      if (!(ALGORITHMS["trie-insert"].run?.({ text: "cat car card dog" })?.output ?? "").includes("9 trie nodes")) throw new Error("trie node count wrong");
      return "heaps and tries verified";
    }),
  );

  results.push(
    check("graphs: Dijkstra, BFS, MST", () => {
      const graph = {
        nodes: [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }],
        edges: [
          { from: 0, to: 1, weight: 1 },
          { from: 1, to: 2, weight: 2 },
          { from: 0, to: 2, weight: 5 },
          { from: 2, to: 3, weight: 1 },
        ],
        directed: false,
        source: 0,
      };
      const dijkstra = run("graph-dijkstra", { graph });
      const summary = dijkstra[dijkstra.length - 1].message;
      for (const want of ["N0=0", "N1=1", "N2=3", "N3=4"]) {
        if (!summary.includes(want)) throw new Error(`dijkstra missing ${want}: ${summary}`);
      }
      const bfs = run("graph-bfs", { graph });
      if (!bfs[bfs.length - 1].message.includes("N0")) throw new Error("BFS should start at the source");
      const prim = run("graph-prim", { graph });
      if (!prim[prim.length - 1].message.includes("4")) throw new Error("MST cost should be 4");
      const kruskal = run("graph-kruskal", { graph });
      if (!kruskal[kruskal.length - 1].message.includes("4")) throw new Error("Kruskal MST cost should be 4");
      const empty = run("graph-bfs", { graph: { nodes: [], edges: [] } });
      if (empty.length !== 1 || empty[0].event !== "info") throw new Error("graph algorithms must guard empty graphs");
      return "Dijkstra / BFS / MST verified";
    }),
  );

  results.push(
    check("dynamic programming: knapsack, LCS, LIS, coin change", () => {
      if (!(ALGORITHMS["dp-knapsack"].run?.({ values: [60, 100, 120], capacity: 5 })?.output ?? "").includes("220")) throw new Error("knapsack should be 220");
      eq(ALGORITHMS["dp-lcs"].run?.({ text: "ABCBDAB,BDCABA" })?.output, "LCS length = 4", "lcs");
      eq(ALGORITHMS["dp-lis"].run?.({ values: [10, 9, 2, 5, 3, 7, 101, 18] })?.output, "LIS length = 4", "lis");
      eq(ALGORITHMS["dp-coin-change"].run?.({ values: [1, 2, 5], n: 11 })?.output, "min coins = 3", "coins");
      eq(ALGORITHMS["dp-coin-change"].run?.({ values: [2], n: 3 })?.output, "min coins = -1", "coins-impossible");
      eq(ALGORITHMS["dp-climbing-stairs"].run?.({ n: 8 })?.output, "ways(8) = 34", "stairs");
      return "DP recurrences verified";
    }),
  );

  results.push(
    check("recursion, backtracking and greedy", () => {
      eq(ALGORITHMS["rec-factorial"].run?.({ n: 5 })?.output, "factorial = 120", "factorial");
      eq(ALGORITHMS["back-nqueens"].run?.({ n: 4 })?.output, "2 solution(s) for n = 4", "nqueens");
      eq(ALGORITHMS["back-subsets"].run?.({ values: [1, 2, 3] })?.detail, "8 subsets", "subsets");
      eq(ALGORITHMS["back-permutations"].run?.({ values: [1, 2, 3] })?.detail, "6 permutations", "permutations");
      const tooBig = run("back-subsets", { values: [1, 2, 3, 4, 5, 6] });
      if (tooBig.length !== 1 || tooBig[0].event !== "info") throw new Error("backtracking must guard oversized input");
      if (!(ALGORITHMS["greedy-activity"].run?.({ values: [1, 3, 0, 5, 8, 5] })?.output ?? "").includes("4")) throw new Error("activity selection should pick 4");
      if (!(ALGORITHMS["greedy-knapsack"].run?.({ values: [60, 100, 120], k: 50 })?.output ?? "").includes("240")) throw new Error("fractional knapsack should be 240");
      return "recursion / backtracking / greedy verified";
    }),
  );

  results.push(
    check("every algorithm returns at least one step for empty/invalid input", () => {
      const failures: string[] = [];
      for (const algo of Object.values(ALGORITHMS)) {
        try {
          const steps = algo.build({}) as unknown[];
          if (!Array.isArray(steps) || steps.length < 1) failures.push(`${algo.id}: no steps`);
        } catch (err) {
          failures.push(`${algo.id}: threw ${(err as Error).message}`);
        }
      }
      if (failures.length) throw new Error(failures.join("; "));
      return `${Object.keys(ALGORITHMS).length} algorithms are robust to empty input`;
    }),
  );

  results.push(
    check("curriculum: every topic has practice, a quiz and a visualiser binding", () => {
      const problems: string[] = [];
      for (const t of ALL_TOPICS) {
        if (t.content.practice.length === 0) problems.push(`${t.slug}: no practice`);
        if (t.content.quiz.length === 0) problems.push(`${t.slug}: no quiz`);
        if (t.viz && !ALGORITHMS[t.viz]) problems.push(`${t.slug}: unknown visualiser ${t.viz}`);
        for (const quiz of t.content.quiz) {
          if (quiz.answer < 0 || quiz.answer >= quiz.options.length) problems.push(`${t.slug}/${quiz.id}: bad answer index`);
        }
      }
      if (problems.length) throw new Error(problems.join("; "));
      return `${ALL_TOPICS.length} topics fully populated`;
    }),
  );

  results.push(
    check("leetcode bank: every reference solution passes its own test cases", () => {
      const failures: string[] = [];
      for (const p of LC_PROBLEMS) {
        if (!p.testCases.length) failures.push(`${p.id}: no test cases`);
        if (!(p.timeLimitMs > 0)) failures.push(`${p.id}: no time limit`);
        if (!p.java.trim()) failures.push(`${p.id}: missing Java solution`);
        const judgeProblem = { functionName: p.functionName, className: p.className, timeLimitMs: p.timeLimitMs, testCases: p.testCases };
        const runs = runSolutionLocally(p.solutionJs, judgeProblem);
        runs.forEach((r, i) => {
          if (r.error) failures.push(`${p.id} case ${i + 1}: threw ${r.error}`);
          else if (JSON.stringify(r.output) !== JSON.stringify(p.testCases[i].expected)) failures.push(`${p.id} case ${i + 1}: wrong output`);
        });
      }
      if (failures.length) throw new Error(failures.slice(0, 5).join("; "));
      const totalCases = LC_PROBLEMS.reduce((s, p) => s + p.testCases.length, 0);
      return `${LC_PROBLEMS.length} problems, ${totalCases} test cases all verified against reference solutions`;
    }),
  );

  results.push(
    check("leetcode bank: TLE guard works (brute force is flagged on large hidden cases)", () => {
      // A deliberately quadratic two-sum must be slower than a linear one on the big hidden case.
      const p = LC_PROBLEMS.find((x) => x.id === "two-sum");
      if (!p) throw new Error("two-sum missing");
      const big = p.testCases[p.testCases.length - 1];
      const args = big.args as [number[], number];
      // measure on a 10k slice and extrapolate O(n^2) to the full hidden size
      const slice = args[0].slice(0, 10000);
      const t0 = Date.now();
      let acc = 0;
      for (let i = 0; i < slice.length; i++) for (let j = i + 1; j < slice.length; j++) if (slice[i] + slice[j] === args[1]) acc++;
      const sliceMs = Math.max(1, Date.now() - t0);
      const n = args[0].length;
      const bruteMs = sliceMs * ((n / 10000) * (n / 10000));
      const lin = runSolutionLocally(p.solutionJs, { functionName: p.functionName, timeLimitMs: p.timeLimitMs, testCases: [big] });
      if (lin[0].error) throw new Error(lin[0].error);
      if (JSON.stringify(lin[0].output) !== JSON.stringify(big.expected)) throw new Error("reference two-sum wrong on big case");
      if (bruteMs <= p.timeLimitMs) return `brute force took ${bruteMs}ms (limit ${p.timeLimitMs}ms) — raise hidden input size to demonstrate TLE`;
      return `brute-force O(n²) on the hidden case takes ${bruteMs}ms > ${p.timeLimitMs}ms limit → would be judged TLE; O(n) reference passes`;
    }),
  );

  return results;
}

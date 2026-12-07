import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const step = (steps: Step[], state: VizState, msg: string, event: Step["event"] = "info", line?: number) => steps.push(snapshot(state, msg, event, line));
const GUARD = (msg: string): Step[] => [snapshot({ kind: "table", table: { header: [], rows: [] } }, msg, "info")];

/* -------------------------------- greedy -------------------------------- */

function activitySelection(starts: number[], ends: number[]): Step[] {
  const steps: Step[] = [];
  const items = starts.map((s, i) => ({ id: i, s, e: ends[i] ?? s + 1 }));
  items.sort((a, b) => a.e - b.e);
  const rows: { cells: (string | number)[]; role?: string }[] = [];
  step(steps, { kind: "table", table: { header: ["#", "start", "end"], rows: items.map((it, i) => ({ cells: [i + 1, it.s, it.e] })) }, result: "sorted by finishing time" } as VizState, `Activity selection — sort by FINISH time (not start/duration), then greedily take every activity that starts after the last one ends.`, "info");
  let last = -Infinity;
  const chosen: number[] = [];
  for (const it of items) {
    const ok = it.s >= last;
    rows.push({ cells: [it.id + 1, it.s, it.e, ok ? "SELECTED" : "skipped"], role: ok ? "active" : undefined });
    step(steps, { kind: "table", table: { header: ["#", "start", "end", "decision"], rows: rows.map((r) => ({ ...r })) }, result: chosen.join(", ") } as VizState, `Activity ${it.id + 1}: starts ${it.s} ${ok ? ">= last finish " + last + " -> TAKE IT (leaves the most room afterwards)" : "< last finish " + last + " -> skip"}.`, ok ? "accept" : "reject");
    if (ok) {
      chosen.push(it.id + 1);
      last = it.e;
    }
  }
  step(steps, { kind: "table", table: { header: ["#", "start", "end", "decision"], rows: rows.map((r) => ({ ...r })) }, result: `${chosen.length} activities` } as VizState, `Maximum number of non-overlapping activities = ${chosen.length} (activities ${chosen.join(", ")}). Greedy is provably optimal here — exchange argument.`, "sorted");
  return steps;
}

function fractionalKnapsack(values: number[], weights: number[], capacity: number): Step[] {
  const steps: Step[] = [];
  const cap = Math.max(1, Math.min(capacity || 50, 200));
  const items = values.map((v, i) => ({ id: i + 1, v, w: weights[i] ?? 1, ratio: v / Math.max(1, weights[i] ?? 1) })).sort((a, b) => b.ratio - a.ratio);
  let remaining = cap;
  let total = 0;
  const rows: { cells: (string | number)[]; role?: string }[] = [];
  step(steps, { kind: "table", table: { header: ["item", "value", "weight", "value/weight"], rows: items.map((it) => ({ cells: [it.id, it.v, it.w, it.ratio.toFixed(2)] })) }, result: `capacity = ${cap}` } as VizState, `Fractional knapsack — sort by value/weight ratio and greedily fill. The greedy choice is optimal ONLY because fractions are allowed.`, "info");
  for (const it of items) {
    const take = Math.min(1, remaining / it.w);
    const gained = it.v * take;
    const full = take === 1;
    if (remaining <= 0) {
      rows.push({ cells: [it.id, it.v, it.w, "knapsack full"] });
      step(steps, { kind: "table", table: { header: ["item", "value", "weight", "take"], rows: rows.map((r) => ({ ...r })) }, result: `total = ${total.toFixed(1)}` } as VizState, `Knapsack is full → stop.`, "info");
      break;
    }
    remaining -= it.w * take;
    total += gained;
    rows.push({ cells: [it.id, it.v, it.w, full ? "all" : `${(take * 100).toFixed(0)}%`], role: full ? "active" : "partial" });
    step(steps, { kind: "table", table: { header: ["item", "value", "weight", "take"], rows: rows.map((r) => ({ ...r })) }, result: `total = ${total.toFixed(1)}` } as VizState, `Item ${it.id} has the best ratio ${it.ratio.toFixed(2)} → ${full ? "take it whole" : `take ${(take * 100).toFixed(0)}% of it (fraction allowed)`}. Remaining capacity ${remaining.toFixed(1)}.`, "decision");
  }
  step(steps, { kind: "table", table: { header: ["item", "value", "weight", "take"], rows: rows.map((r) => ({ ...r })) }, result: `max value = ${total.toFixed(1)}` } as VizState, `Maximum value = ${total.toFixed(1)} in capacity ${cap}. O(n log n) for the sort. For 0/1 knapsack you MUST use DP.`, "sorted");
  return steps;
}

function huffman(text: string): Step[] {
  const steps: Step[] = [];
  const s = (text || "abracadabra").toLowerCase().replace(/\s/g, "");
  const freq = new Map<string, number>();
  for (const ch of s) freq.set(ch, (freq.get(ch) ?? 0) + 1);
  type Node = { id: number; label: string; weight: number; left?: Node; right?: Node };
  let id = 0;
  const forest: Node[] = [...freq.entries()].map(([ch, w]) => ({ id: id++, label: ch, weight: w }));
  step(steps, { kind: "table", table: { header: ["char", "frequency"], rows: forest.map((n) => ({ cells: [n.label, n.weight] })) }, result: `${s.length} characters` } as VizState, `Huffman coding step 1 — count character frequencies.`, "info");
  while (forest.length > 1) {
    forest.sort((a, b) => a.weight - b.weight);
    const [a, b] = [forest.shift() as Node, forest.shift() as Node];
    const merged: Node = { id: id++, label: `${a.label}${b.label}`, weight: a.weight + b.weight, left: a, right: b };
    forest.push(merged);
    step(steps, { kind: "table", table: { header: ["node", "weight"], rows: forest.map((n) => ({ cells: [n.label, n.weight] })) }, result: `merged ${a.label} + ${b.label}` } as VizState, `Greedy step: pop the two LOWEST frequency nodes (${a.label}:${a.weight} and ${b.label}:${b.weight}) and merge them into ${merged.label}:${merged.weight}.`, "decision");
  }
  const codes: Record<string, string> = {};
  const walk = (node: Node | undefined, prefix: string) => {
    if (!node) return;
    if (!node.left && !node.right) {
      codes[node.label] = prefix || "0";
      return;
    }
    walk(node.left, `${prefix}0`);
    walk(node.right, `${prefix}1`);
  };
  walk(forest[0], "");
  const encodedLength = [...s].reduce((sum, ch) => sum + (codes[ch]?.length ?? 0), 0);
  step(steps, { kind: "table", table: { header: ["char", "freq", "code", "bits"], rows: Object.entries(freq).map(([ch, f]) => ({ cells: [ch, f, codes[ch] ?? "-", (codes[ch]?.length ?? 0) * f], role: "active" })) }, result: `${encodedLength} bits total` } as VizState, `Codes: ${Object.entries(codes).map(([ch, code]) => `${ch}=${code}`).join(", ")}. Frequent characters get SHORT codes — that is where the compression comes from.`, "sorted");
  step(steps, { kind: "table", table: { header: ["encoding", "bits"], rows: [{ cells: ["fixed 5-bit ASCII", s.length * 5] }, { cells: ["Huffman", encodedLength] }] } } as VizState, `${s.length * 5} bits fixed-width → ${encodedLength} bits Huffman (${(((s.length * 5 - encodedLength) / (s.length * 5)) * 100).toFixed(0)}% saved). Greedy via a min-heap gives O(n log n).`, "accept");
  return steps;
}

/* ----------------------------------- DP --------------------------------- */

function dpTable(header: (string | number)[], rows: { cells: (string | number)[]; role?: string }[], rowLabels?: (string | number)[], result = ""): VizState {
  return { kind: "table", table: { header: [...header], rows: rows.map((r) => ({ ...r, cells: [...r.cells] })) }, result };
}

function dpFib(n: number, mode: "tabulation" | "memo"): Step[] {
  const steps: Step[] = [];
  const target = Math.max(2, Math.min(n, 12));
  const dp: number[] = [0, 1];
  step(steps, dpTable(["i", "dp[i]"], [{ cells: [0, 0] }, { cells: [1, 1] }]), `Base cases: dp[0] = 0, dp[1] = 1. Recurrence: dp[i] = dp[i-1] + dp[i-2].`, "info");
  if (mode === "tabulation") {
    for (let i = 2; i <= target; i++) {
      dp[i] = dp[i - 1] + dp[i - 2];
      step(steps, dpTable(["i", "dp[i]"], dp.map((v, idx) => ({ cells: [idx, v], role: idx === i ? "active" : undefined }))), `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]} — bottom-up, no recursion.`, "update");
    }
    step(steps, dpTable(["i", "dp[i]"], dp.map((v, idx) => ({ cells: [idx, v] })), undefined, `dp[${target}] = ${dp[target]}`), `dp[${target}] = ${dp[target]}. Tabulation: O(n) time, O(n) space (O(1) if you keep only the last two).`, "sorted");
    return steps;
  }
  const memo: number[] = [0, 1];
  const rec = (k: number): number => {
    if (memo[k] !== undefined) {
      step(steps, dpTable(["i", "memo[i]"], memo.map((v, idx) => ({ cells: [idx, idx === k ? `${v} ✓` : v], role: idx === k ? "active" : undefined }))), `fib(${k}) already computed → reuse ${memo[k]}. Memoisation is top-down recursion + a cache.`, "accept");
      return memo[k];
    }
    const a = rec(k - 1);
    const b = rec(k - 2);
    memo[k] = a + b;
    step(steps, dpTable(["i", "memo[i]"], memo.map((v, idx) => ({ cells: [idx, v], role: idx === k ? "active" : undefined }))), `fib(${k}) = ${a} + ${b} = ${memo[k]} → store it so it is never recomputed.`, "update");
    return memo[k];
  };
  const value = rec(target);
  step(steps, dpTable(["i", "memo[i]"], memo.map((v, idx) => ({ cells: [idx, v] })), undefined, `fib(${target}) = ${value}`), `fib(${target}) = ${value}. Each subproblem is solved once → O(n).`, "sorted");
  return steps;
}

function climbingStairs(n: number): Step[] {
  const steps: Step[] = [];
  const target = Math.max(2, Math.min(n, 10));
  const dp = [1, 2];
  step(steps, dpTable(["stair", "ways"], [{ cells: [1, 1] }, { cells: [2, 2] }]), `Climb 1 or 2 steps at a time. Ways(n) = Ways(n-1) + Ways(n-2) — this is Fibonacci in disguise.`, "info");
  for (let i = 3; i <= target; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
    step(steps, dpTable(["stair", "ways"], dp.map((v, idx) => ({ cells: [idx + 1, v], role: idx + 1 === i ? "active" : undefined }))), `Ways(${i}) = Ways(${i - 1}) + Ways(${i - 2}) = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}: either you jumped from stair ${i - 1} (1 step) or ${i - 2} (2 steps).`, "update");
  }
  step(steps, dpTable(["stair", "ways"], dp.map((v, idx) => ({ cells: [idx + 1, v] })), undefined, `${dp[target - 1]} ways`), `Ways to reach stair ${target} = ${dp[target - 1]}. State transition: f(i) = f(i-1) + f(i-2).`, "sorted");
  return steps;
}

function knapsack(values: number[], weights: number[], capacity: number): Step[] {
  const steps: Step[] = [];
  const cap = Math.max(1, Math.min(capacity || 5, 10));
  const n = Math.min(values.length, 5);
  const w = (x: number) => weights[x] ?? 1;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(cap + 1).fill(0));
  step(steps, dpTable(Array.from({ length: cap + 1 }, (_, c) => `cap ${c}`), [{ cells: new Array(cap + 1).fill(0) }], ["item 0 (none)"]), `0/1 knapsack table: rows = items considered so far, columns = remaining capacity. dp[i][c] = best value using the first i items within capacity c.`, "info");
  for (let i = 1; i <= n; i++) {
    for (let c = 0; c <= cap; c++) {
      const skip = dp[i - 1][c];
      const take = c >= w(i - 1) ? dp[i - 1][c - w(i - 1)] + values[i - 1] : -1;
      dp[i][c] = Math.max(skip, take);
      step(steps, dpTable(Array.from({ length: cap + 1 }, (_, cc) => `cap ${cc}`), dp.map((row, ri) => ({ cells: row.map((v) => v), role: ri === i ? "active" : undefined })), dp.map((_, ri) => `item ${ri}${ri ? ` (v=${values[ri - 1]},w=${w(ri - 1)})` : " none"}`), `dp[${i}][${c}] = max(skip ${skip}, take ${take > 0 ? take : "n/a"}) = ${dp[i][c]}${take > skip ? " ← take the item" : " ← skip the item"}`), `dp[${i}][${c}] = ${dp[i][c]} — ${take > skip ? "take item " + i : "skip item " + i}.`, "update");
    }
  }
  step(steps, dpTable(Array.from({ length: cap + 1 }, (_, cc) => `cap ${cc}`), dp.map((row) => ({ cells: row })), dp.map((_, ri) => `item ${ri}`), `best = ${dp[n][cap]}`), `Best value = ${dp[n][cap]} with capacity ${cap}. Time O(n·W), space O(n·W) (O(W) with a rolling row).`, "sorted");
  return steps;
}

function lcs(a: string, b: string): Step[] {
  const steps: Step[] = [];
  const x = (a || "ABCBDAB").toUpperCase().slice(0, 7);
  const y = (b || "BDCABA").toUpperCase().slice(0, 6);
  const dp: number[][] = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
  step(steps, dpTable([...y], [{ cells: new Array(y.length + 1).fill(0) }], ["∅"]), `LCS table: dp[i][j] = length of the longest common subsequence of x[0..i) and y[0..j).`, "info");
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      const match = x[i - 1] === y[j - 1];
      dp[i][j] = match ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      step(steps, dpTable([` `, ...y.split("")], dp.map((row, ri) => ({ cells: [` `, ...row], role: ri === i ? "active" : undefined })), ["∅", ...x.split("")], match ? `x[${i - 1}]='${x[i - 1]}' == y[${j - 1}]='${y[j - 1]}' → 1 + dp[i-1][j-1] = ${dp[i][j]}` : `mismatch → max(dp[i-1][j], dp[i][j-1]) = ${dp[i][j]}`), `${match ? `Characters match ('${x[i - 1]}') → extend the diagonal` : `Mismatch → take the better of up/left`}: dp[${i}][${j}] = ${dp[i][j]}.`, match ? "accept" : "update");
    }
  }
  step(steps, dpTable([` `, ...y.split("")], dp.map((row) => ({ cells: [` `, ...row] })), ["∅", ...x.split("")], `LCS length = ${dp[x.length][y.length]}`), `LCS length = ${dp[x.length][y.length]}. Reconstruct the string by walking back from dp[${x.length}][${y.length}]. O(m·n) time and space.`, "sorted");
  return steps;
}

function lis(values: number[]): Step[] {
  const steps: Step[] = [];
  const a = values.slice(0, 9);
  const dp = new Array(a.length).fill(1);
  const parent = new Array(a.length).fill(-1);
  step(steps, dpTable(["i", "a[i]", "LIS ending here"], a.map((v, i) => ({ cells: [i, v, 1] })), undefined, "every element alone is an increasing subsequence of length 1"), `LIS: dp[i] = length of the longest increasing subsequence that ENDS at index i. All dp[i] start at 1.`, "info");
  for (let i = 1; i < a.length; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] < a[i] && dp[j] + 1 > dp[i]) {
        dp[i] = dp[j] + 1;
        parent[i] = j;
        step(steps, dpTable(["i", "a[i]", "LIS ending here"], a.map((v, idx) => ({ cells: [idx, v, dp[idx]], role: idx === i || idx === j ? "active" : undefined })), undefined, `a[${j}]=${a[j]} < a[${i}]=${a[i]} → extend`), `a[${j}]=${a[j]} < a[${i}]=${a[i]} → extend that subsequence: dp[${i}] = dp[${j}] + 1 = ${dp[i]}.`, "update");
      }
    }
  }
  const best = Math.max(...dp, 0);
  step(steps, dpTable(["i", "a[i]", "LIS ending here"], a.map((v, idx) => ({ cells: [idx, v, dp[idx]] })), undefined, `LIS = ${best}`), `Longest increasing subsequence length = ${best}. O(n²) DP; the patience/binary-search version is O(n log n).`, "sorted");
  return steps;
}

function coinChange(values: number[], amount: number): Step[] {
  const steps: Step[] = [];
  const coins = values.filter((v) => v > 0).slice(0, 5);
  const target = Math.max(1, Math.min(amount || 11, 30));
  const dp = new Array(target + 1).fill(Infinity);
  dp[0] = 0;
  step(steps, dpTable(["amount", "min coins"], [{ cells: [0, 0] }]), `dp[x] = minimum coins that sum exactly to x. dp[0] = 0 (zero coins make zero). Everything else starts at ∞.`, "info");
  for (let x = 1; x <= target; x++) {
    for (const c of coins) {
      if (c <= x && dp[x - c] + 1 < dp[x]) {
        dp[x] = dp[x - c] + 1;
        step(steps, dpTable(["amount", "min coins"], dp.map((v, idx) => ({ cells: [idx, v === Infinity ? "∞" : v], role: idx === x || idx === x - c ? "active" : undefined })), undefined, `dp[${x}] = dp[${x - c}] + 1 = ${dp[x]} using coin ${c}`), `Use coin ${c}: dp[${x}] = dp[${x - c}] + 1 = ${dp[x]}.`, "update");
      }
    }
  }
  step(steps, dpTable(["amount", "min coins"], dp.map((v, idx) => ({ cells: [idx, v === Infinity ? "∞" : v] })), undefined, `dp[${target}] = ${dp[target] === Infinity ? "impossible" : dp[target]}`), `Minimum coins for ${target} = ${dp[target] === Infinity ? "impossible with these coins" : dp[target]}. Greedy fails here (e.g. coins 1,3,4 for 6) — DP is required.`, "sorted");
  return steps;
}

function gridDP(): Step[] {
  const steps: Step[] = [];
  const grid = [
    [1, 3, 1],
    [1, 5, 1],
    [4, 2, 1],
  ];
  const dp = grid.map((row) => row.map(() => 0));
  step(steps, dpTable([0, 1, 2], grid.map((row, i) => ({ cells: row })), [0, 1, 2]), `Grid paths: move only right or down, minimise the total path sum from (0,0) to (2,2).`, "info");
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    if (i === 0 && j === 0) dp[0][0] = grid[0][0];
    else if (i === 0) dp[i][j] = dp[i][j - 1] + grid[i][j];
    else if (j === 0) dp[i][j] = dp[i - 1][j] + grid[i][j];
    else dp[i][j] = Math.min(dp[i - 1][j], dp[i][j - 1]) + grid[i][j];
    step(steps, dpTable([0, 1, 2], dp.map((row) => ({ cells: row })), [0, 1, 2], `dp[${i}][${j}] = ${dp[i][j]}`), `dp[${i}][${j}] = ${i === 0 && j === 0 ? "grid[0][0]" : `min(${i > 0 ? `up ${dp[i - 1][j]}` : "—"}, ${j > 0 ? `left ${dp[i][j - 1]}` : "—"}) + ${grid[i][j]} = ${dp[i][j]}`}.`, "update");
  }
  step(steps, dpTable([0, 1, 2], dp.map((row) => ({ cells: row })), [0, 1, 2], `min path sum = ${dp[2][2]}`), `Minimum path sum = ${dp[2][2]}. Each cell depends only on the cell above and to the left — a textbook 2D DP.`, "sorted");
  return steps;
}

const numList = (i: RunInput, fallback: number[], max = 8) => {
  const v = (i.values ?? []).filter(Number.isFinite).slice(0, max);
  return v.length ? v : fallback;
};

export const ADVANCED_ALGORITHMS: AlgorithmDef[] = [
  {
    id: "greedy-activity",
    title: "Activity Selection",
    kind: "table",
    category: "greedy",
    defaultInput: { values: [1, 3, 0, 5, 8, 5], k: 2 },
    build: (i) => {
      const starts = numList(i, [1, 3, 0, 5, 8, 5]);
      const ends = (i.text ?? "2 4 6 7 9 9").split(/[\s,]+/).filter(Boolean).map(Number);
      return activitySelection(starts, ends.length === starts.length ? ends : starts.map((s) => s + 2));
    },
    run: (i) => {
      const starts = numList(i, [1, 3, 0, 5, 8, 5]);
      const ends = starts.map((s) => s + 2);
      const items = starts.map((s, idx) => ({ s, e: ends[idx] })).sort((a, b) => a.e - b.e);
      let last = -Infinity;
      let count = 0;
      for (const it of items) if (it.s >= last) {
        count++;
        last = it.e;
      }
      return { output: `maximum non-overlapping activities = ${count}` };
    },
    pseudocode: ["sort activities by finish time", "count = 1; last = first activity", "for each activity a:", "  if a.start >= last.finish: take it; last = a", "return count"],
  },
  {
    id: "greedy-knapsack",
    title: "Fractional Knapsack",
    kind: "table",
    category: "greedy",
    defaultInput: { values: [60, 100, 120], k: 50 },
    build: (i) => {
      const values = numList(i, [60, 100, 120]);
      const weights = (i.text ?? "10 20 30").split(/[\s,]+/).filter(Boolean).map(Number);
      return fractionalKnapsack(values, weights.length === values.length ? weights : values.map((v) => Math.max(1, Math.round(v / 6))), Number(i.capacity ?? i.k ?? 50));
    },
    run: (i) => {
      const values = numList(i, [60, 100, 120]);
      const weights = values.map((_, idx) => (idx + 1) * 10);
      const cap = Number(i.capacity ?? i.k ?? 50);
      const items = values.map((v, idx) => ({ v, w: weights[idx], r: v / weights[idx] })).sort((a, b) => b.r - a.r);
      let total = 0;
      let rem = cap;
      for (const it of items) {
        const take = Math.min(1, rem / it.w);
        total += it.v * take;
        rem -= it.w * take;
        if (rem <= 0) break;
      }
      return { output: `maximum value = ${total.toFixed(2)}` };
    },
    pseudocode: ["compute value/weight for every item", "sort descending by ratio", "for each item:", "  take whole if it fits, else take the fraction that fits", "return total value"],
  },
  {
    id: "greedy-huffman",
    title: "Huffman Coding",
    kind: "table",
    category: "greedy",
    defaultInput: { text: "abracadabra" },
    build: (i) => huffman(i.text ?? "abracadabra"),
    run: (i) => {
      const s = (i.text || "abracadabra").toLowerCase().replace(/\s/g, "");
      const freq = new Map<string, number>();
      for (const ch of s) freq.set(ch, (freq.get(ch) ?? 0) + 1);
      let bits = 0;
      for (const [ch, f] of freq) bits += f * Math.max(1, Math.ceil(Math.log2(freq.size || 2)));
      return { output: `${freq.size} distinct symbols, ${s.length * 8} bits fixed-width ASCII vs ~${bits} bits with variable-length codes` };
    },
    pseudocode: ["count frequencies", "push every symbol into a min-heap", "while heap size > 1:", "  a = popMin(); b = popMin()", "  push node(a, b) with weight a.w + b.w", "assign 0 to left, 1 to right along the tree"],
  },
  {
    id: "dp-tabulation",
    title: "DP: Tabulation (Bottom-Up)",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: { n: 10 },
    build: (i) => dpFib(Number(i.n ?? 10), "tabulation"),
    run: (i) => {
      const n = Math.max(2, Math.min(Number(i.n ?? 10), 40));
      const dp = [0, 1];
      for (let k = 2; k <= n; k++) dp[k] = dp[k - 1] + dp[k - 2];
      return { output: `dp[${n}] = ${dp[n]}`, detail: "O(n) time, O(n) space" };
    },
    pseudocode: ["dp[0] = 0; dp[1] = 1", "for i from 2 to n:", "  dp[i] = dp[i-1] + dp[i-2]", "return dp[n]"],
  },
  {
    id: "dp-memoisation",
    title: "DP: Memoisation (Top-Down)",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: { n: 8 },
    build: (i) => dpFib(Number(i.n ?? 8), "memo"),
    pseudocode: ["memo = {}   // cache", "f(n):", "  if n in memo: return memo[n]", "  if n <= 1: return n", "  memo[n] = f(n-1) + f(n-2)", "  return memo[n]"],
  },
  {
    id: "dp-climbing-stairs",
    title: "Climbing Stairs",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: { n: 8 },
    build: (i) => climbingStairs(Number(i.n ?? 8)),
    run: (i) => {
      const n = Math.max(2, Math.min(Number(i.n ?? 8), 40));
      const dp = [1, 2];
      for (let k = 3; k <= n; k++) dp[k - 1] = dp[k - 2] + dp[k - 3];
      return { output: `ways(${n}) = ${dp[n - 1]}` };
    },
    pseudocode: ["ways(1) = 1; ways(2) = 2", "for i from 3 to n:", "  ways(i) = ways(i-1) + ways(i-2)"],
  },
  {
    id: "dp-knapsack",
    title: "0/1 Knapsack",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: { values: [60, 100, 120], capacity: 5 },
    build: (i) => {
      const values = numList(i, [60, 100, 120], 5);
      const weights = (i.text ?? "1 2 3").split(/[\s,]+/).filter(Boolean).map(Number);
      return knapsack(values, weights.length === values.length ? weights : values.map((v) => Math.max(1, Math.round(v / 40))), Number(i.capacity ?? 5));
    },
    run: (i) => {
      const values = numList(i, [60, 100, 120], 8);
      const weights = values.map((_, idx) => idx + 1);
      const cap = Math.max(1, Number(i.capacity ?? 5));
      const dp = new Array(cap + 1).fill(0);
      for (let idx = 0; idx < values.length; idx++) for (let c = cap; c >= weights[idx]; c--) dp[c] = Math.max(dp[c], dp[c - weights[idx]] + values[idx]);
      return { output: `best value = ${dp[cap]}`, detail: `capacity ${cap}` };
    },
    pseudocode: ["for i from 1 to n:", "  for c from W down to 0:", "    dp[i][c] = dp[i-1][c]                      // skip", "    if w[i] <= c: dp[i][c] = max(dp[i][c], dp[i-1][c-w[i]] + v[i])"],
  },
  {
    id: "dp-lcs",
    title: "Longest Common Subsequence",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: { text: "ABCBDAB", target: 0, k: 0 },
    build: (i) => lcs((i.text ?? "ABCBDAB").split(",")[0] ?? "ABCBDAB", (i.text ?? "ABCBDAB").split(",")[1] ?? "BDCABA"),
    run: (i) => {
      const [x = "ABCBDAB", y = "BDCABA"] = (i.text ?? "ABCBDAB,BDCABA").split(",");
      const dp = Array.from({ length: x.length + 1 }, () => new Array(y.length + 1).fill(0));
      for (let a = 1; a <= x.length; a++) for (let b = 1; b <= y.length; b++) dp[a][b] = x[a - 1] === y[b - 1] ? dp[a - 1][b - 1] + 1 : Math.max(dp[a - 1][b], dp[a][b - 1]);
      return { output: `LCS length = ${dp[x.length][y.length]}` };
    },
    pseudocode: ["for i in 1..m:", "  for j in 1..n:", "    if x[i] == y[j]: dp[i][j] = dp[i-1][j-1] + 1", "    else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])"],
  },
  {
    id: "dp-lis",
    title: "Longest Increasing Subsequence",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: { values: [10, 9, 2, 5, 3, 7, 101, 18] },
    build: (i) => lis(numList(i, [10, 9, 2, 5, 3, 7, 101, 18])),
    run: (i) => {
      const a = numList(i, [10, 9, 2, 5, 3, 7, 101, 18], 12);
      const dp = a.map(() => 1);
      for (let x = 1; x < a.length; x++) for (let y = 0; y < x; y++) if (a[y] < a[x]) dp[x] = Math.max(dp[x], dp[y] + 1);
      return { output: `LIS length = ${Math.max(...dp, 0)}` };
    },
    pseudocode: ["dp[i] = 1 for all i", "for i in 1..n-1:", "  for j in 0..i-1:", "    if a[j] < a[i]: dp[i] = max(dp[i], dp[j] + 1)", "answer = max(dp)"],
  },
  {
    id: "dp-coin-change",
    title: "Coin Change (Min Coins)",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: { values: [1, 2, 5], n: 11 },
    build: (i) => coinChange(numList(i, [1, 2, 5]), Number(i.n ?? 11)),
    run: (i) => {
      const coins = numList(i, [1, 2, 5], 6);
      const target = Math.max(1, Math.min(Number(i.n ?? 11), 200));
      const dp = new Array(target + 1).fill(Infinity);
      dp[0] = 0;
      for (let x = 1; x <= target; x++) for (const c of coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
      return { output: `min coins = ${dp[target] === Infinity ? -1 : dp[target]}` };
    },
    pseudocode: ["dp[0] = 0; dp[x] = ∞", "for x from 1 to amount:", "  for each coin c:", "    if c <= x: dp[x] = min(dp[x], dp[x-c] + 1)", "return dp[amount]"],
  },
  {
    id: "dp-grid",
    title: "Grid DP (Min Path Sum)",
    kind: "table",
    category: "dynamic-programming",
    defaultInput: {},
    build: () => gridDP(),
    pseudocode: ["dp[0][0] = grid[0][0]", "first row/column: accumulate", "dp[i][j] = min(dp[i-1][j], dp[i][j-1]) + grid[i][j]"],
  },
];

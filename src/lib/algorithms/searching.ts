import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const A = (values: number[], roles?: Record<number, string[]>): VizState => ({ kind: "array", array: { values: [...values], roles } });
const P = (name: string, index: number | null): { name: string; index: number | null; role: string } => ({ name, index, role: "pointer" });

const guard = (values: number[]): Step[] | null =>
  !values.length ? [snapshot(A([]), "Enter numbers to search.", "info")] : values.length > 60 ? [snapshot(A([]), "Max 60 numbers for this visualiser.", "info")] : null;

const line = (name: string) => (values: number[]) => `${values.map((v) => (v === undefined ? "·" : v)).join(" ")}`;

function linearSearch(values: number[], target: number): Step[] {
  const steps: Step[] = [];
  let state = A(values);
  state.pointers = [P("i", 0)];
  steps.push(snapshot(state, `Linear search for ${target}: scan left to right, O(n).`, "info"));
  for (let i = 0; i < values.length; i++) {
    state = A(values, { [i]: ["compare"] });
    state.pointers = [P("i", i)];
    steps.push(snapshot(state, `a[${i}] = ${values[i]} ${values[i] === target ? "=" : "≠"} ${target} → ${values[i] === target ? "found! ✅" : "keep going"}`, values[i] === target ? "accept" : "compare"));
    if (values[i] === target) {
      state = A(values, { [i]: ["sorted"] });
      state.result = `index ${i}`;
      steps.push(snapshot(state, `Found ${target} at index ${i} after ${i + 1} comparisons.`, "accept"));
      return steps;
    }
  }
  steps.push(snapshot(A(values), `${target} is not present. ${values.length} comparisons used.`, "reject"));
  return steps;
}

function binarySearchSteps(values: number[], target: number, mode: "exact" | "lower" | "upper"): Step[] {
  const a = [...values].sort((x, y) => x - y);
  const steps: Step[] = [];
  let state = A(a);
  state.pointers = [P("lo", 0), P("hi", a.length - 1)];
  steps.push(snapshot(state, `Array sorted: ${line("x")(a)}. Binary search for ${target} — O(log n).`, "info"));
  let lo = 0;
  let hi = a.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    const roles: Record<number, string[]> = { [mid]: ["compare"] };
    for (let i = lo; i <= hi; i++) if (i !== mid) roles[i] = ["range"];
    state = A(a, roles);
    state.pointers = [P("lo", lo), P("hi", hi)];
    steps.push(snapshot(state, `lo=${lo}, hi=${hi}, mid=${mid} → a[mid]=${a[mid]}.`, "compare"));
    const hit = mode === "exact" ? a[mid] === target : mode === "lower" ? a[mid] >= target : a[mid] > target;
    if (mode === "exact" && a[mid] === target) {
      ans = mid;
      state = A(a, { [mid]: ["sorted"] });
      state.result = `index ${mid}`;
      steps.push(snapshot(state, `Found ${target} at index ${mid}.`, "accept"));
      return steps;
    }
    if (hit) {
      ans = mid;
      hi = mid - 1;
      state = A(a, { [mid]: ["delete"] });
      state.pointers = [P("lo", lo), P("hi", hi)];
      steps.push(snapshot(state, mode === "exact" ? `a[mid] > target → search left half (hi = ${hi}).` : `Candidate found → keep looking left for the boundary (hi = ${hi}).`, mode === "exact" ? "pointer" : "update"));
    } else {
      lo = mid + 1;
      state = A(a, { [mid]: ["delete"] });
      state.pointers = [P("lo", lo), P("hi", hi)];
      steps.push(snapshot(state, mode === "exact" ? `a[mid] < target → search right half (lo = ${lo}).` : `Too small → move right (lo = ${lo}).`, "pointer"));
    }
  }
  const label = mode === "exact" ? `${target} not found` : mode === "lower" ? `lower bound index = ${lo} (first element ≥ ${target})` : `upper bound index = ${lo} (first element > ${target})`;
  steps.push(snapshot(A(a), label, mode === "exact" ? "reject" : "accept"));
  return steps;
}

function binarySearchOnAnswer(n: number): Step[] {
  const steps: Step[] = [];
  const cap = Math.max(2, Math.min(Number(n) || 20, 100000));
  const values = Array.from({ length: 12 }, (_, i) => i + 1);
  const condition = (x: number) => x * x <= cap;
  let lo = 1;
  let hi = cap;
  let ans = 1;
  steps.push(snapshot(A(values, { [0]: ["range"] }), `Monotonic predicate: f(x) = (x*x <= ${cap}). Binary search the answer space, not an array.`, "info"));
  let iter = 0;
  while (lo <= hi && iter++ < 40) {
    const mid = lo + Math.floor((hi - lo) / 2);
    steps.push(
      snapshot(
        { kind: "table", table: { header: ["lo", "hi", "mid", "mid*mid", "ok?"], rows: [{ cells: [lo, hi, mid, mid * mid, condition(mid) ? "true" : "false"], role: "active" }] }, result: `integer sqrt(${cap}) ≈ ${ans}` } as VizState,
        `mid = ${mid}, mid² = ${mid * mid} ${condition(mid) ? "≤" : ">"} ${cap} → ${condition(mid) ? "record and go right" : "go left"}.`,
        condition(mid) ? "accept" : "pointer",
      ),
    );
    if (condition(mid)) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  steps.push(snapshot({ kind: "table", table: { header: ["answer"], rows: [{ cells: [ans] }] }, result: `⌊sqrt(${cap})⌋ = ${ans}` } as VizState, `Answer = ${ans} (found in ${iter} evaluations instead of ${cap} linear steps).`, "accept"));
  return steps;
}

const runners = (mode: "exact" | "lower" | "upper") => (input: RunInput) => {
  const a = [...(input.values ?? [])].sort((x, y) => x - y);
  const t = Number(input.target ?? 0);
  if (!a.length) return { output: "empty input" };
  if (mode === "exact") {
    const i = a.indexOf(t);
    return { output: i >= 0 ? `found at index ${i} (sorted array)` : "not found" };
  }
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (mode === "lower" ? a[mid] < t : a[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return { output: `${mode} bound index = ${lo}` };
};

export const SEARCHING_ALGORITHMS: AlgorithmDef[] = [
  {
    id: "search-linear",
    title: "Linear Search",
    kind: "array",
    category: "searching",
    defaultInput: { values: [12, 5, 8, 19, 3, 27, 6], target: 19 },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return guard(v) ?? linearSearch(v, Number(i.target ?? 0));
    },
    run: (i) => {
      const v = i.values ?? [];
      const t = Number(i.target ?? 0);
      const idx = v.indexOf(t);
      return { output: idx >= 0 ? `index ${idx}` : "not found", detail: `${idx >= 0 ? idx + 1 : v.length} comparisons` };
    },
    pseudocode: ["for i from 0 to n-1:", "  if a[i] == target: return i", "return -1"],
  },
  {
    id: "search-binary",
    title: "Binary Search",
    kind: "array",
    category: "searching",
    defaultInput: { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return guard(v) ?? binarySearchSteps(v, Number(i.target ?? 0), "exact");
    },
    run: runners("exact"),
    pseudocode: ["lo = 0; hi = n-1", "while lo <= hi:", "  mid = lo + (hi-lo)/2", "  if a[mid] == target: return mid", "  if a[mid] < target: lo = mid+1", "  else: hi = mid-1", "return -1"],
  },
  {
    id: "search-lower-bound",
    title: "Lower Bound",
    kind: "array",
    category: "searching",
    defaultInput: { values: [1, 3, 3, 3, 7, 9, 12], target: 4 },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return guard(v) ?? binarySearchSteps(v, Number(i.target ?? 0), "lower");
    },
    run: runners("lower"),
    pseudocode: ["lo = 0; hi = n", "while lo < hi:", "  mid = (lo+hi)/2", "  if a[mid] >= target: hi = mid", "  else: lo = mid+1", "return lo   // first index with a[i] >= target"],
  },
  {
    id: "search-upper-bound",
    title: "Upper Bound",
    kind: "array",
    category: "searching",
    defaultInput: { values: [1, 3, 3, 3, 7, 9, 12], target: 3 },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return guard(v) ?? binarySearchSteps(v, Number(i.target ?? 0), "upper");
    },
    run: runners("upper"),
    pseudocode: ["lo = 0; hi = n", "while lo < hi:", "  mid = (lo+hi)/2", "  if a[mid] > target: hi = mid", "  else: lo = mid+1", "return lo   // first index with a[i] > target"],
  },
  {
    id: "search-on-answer",
    title: "Binary Search on Answer",
    kind: "table",
    category: "searching",
    defaultInput: { n: 50 },
    build: (i) => binarySearchOnAnswer(Number(i.n ?? 50)),
    pseudocode: ["lo = minAnswer; hi = maxAnswer", "while lo <= hi:", "  mid = (lo+hi)/2", "  if feasible(mid): ans = mid; lo = mid+1", "  else: hi = mid-1", "return ans"],
  },
];

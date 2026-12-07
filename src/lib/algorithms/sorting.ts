import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

function arrayState(values: number[]): VizState {
  return { kind: "array", array: { values: [...values] } };
}

function roles(state: VizState, spec: Record<number, string[]>): VizState {
  if (!state.array) return state;
  return { ...state, array: { ...state.array, roles: spec } };
}

function info(state: VizState, values: number[]): VizState {
  const clone = arrayState(values);
  clone.result = state.result;
  return clone;
}

/** Each algorithm records step counts so the complexity analyzer can measure
 *  real operation counts on the same input. */
export interface SortTrace {
  sorted: number[];
  comparisons: number;
  swaps: number;
}

export function bubbleSortTrace(values: number[]): SortTrace {
  const a = [...values];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a.length - 1 - i; j++) {
      comparisons++;
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
      }
    }
  }
  return { sorted: a, comparisons, swaps };
}

export function insertionSortTrace(values: number[]): SortTrace {
  const a = [...values];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      if (a[j] > key) {
        a[j + 1] = a[j];
        swaps++;
        j--;
      } else break;
    }
    a[j + 1] = key;
  }
  return { sorted: a, comparisons, swaps };
}

export function selectionSortTrace(values: number[]): SortTrace {
  const a = [...values];
  let comparisons = 0;
  let swaps = 0;
  for (let i = 0; i < a.length; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      comparisons++;
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      swaps++;
    }
  }
  return { sorted: a, comparisons, swaps };
}

function mergeSortTrace(values: number[]): SortTrace {
  const a = [...values];
  let comparisons = 0;
  let swaps = 0;
  const scratch = [...values];
  const sort = (lo: number, hi: number) => {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid + 1, hi);
    let i = lo;
    let j = mid + 1;
    let k = lo;
    while (i <= mid && j <= hi) {
      comparisons++;
      if (a[i] <= a[j]) scratch[k++] = a[i++];
      else {
        scratch[k++] = a[j++];
        swaps++;
      }
    }
    while (i <= mid) scratch[k++] = a[i++];
    while (j <= hi) scratch[k++] = a[j++];
    for (let t = lo; t <= hi; t++) a[t] = scratch[t];
  };
  sort(0, a.length - 1);
  return { sorted: a, comparisons, swaps };
}

function quickSortTrace(values: number[]): SortTrace {
  const a = [...values];
  let comparisons = 0;
  let swaps = 0;
  const swap = (i: number, j: number) => {
    [a[i], a[j]] = [a[j], a[i]];
    swaps++;
  };
  const part = (lo: number, hi: number) => {
    const pivot = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      comparisons++;
      if (a[j] < pivot) swap(i++, j);
    }
    swap(i, hi);
    return i;
  };
  const sort = (lo: number, hi: number) => {
    if (lo >= hi) return;
    const p = part(lo, hi);
    sort(lo, p - 1);
    sort(p + 1, hi);
  };
  sort(0, a.length - 1);
  return { sorted: a, comparisons, swaps };
}

export const SORT_TRACES: Record<string, (v: number[]) => SortTrace> = {
  bubble: bubbleSortTrace,
  selection: selectionSortTrace,
  insertion: insertionSortTrace,
  merge: mergeSortTrace,
  quick: quickSortTrace,
};

/* ------------------------------------------------------------------ */

const PSEUDO = {
  bubble: [
    "for i from 0 to n-1:",
    "  swapped = false",
    "  for j from 0 to n-i-2:",
    "    if a[j] > a[j+1]:",
    "      swap a[j], a[j+1];  swapped = true",
    "  if not swapped: break   // already sorted",
  ],
  selection: [
    "for i from 0 to n-1:",
    "  min = i",
    "  for j from i+1 to n-1:",
    "    if a[j] < a[min]: min = j",
    "  swap a[i], a[min]",
  ],
  insertion: [
    "for i from 1 to n-1:",
    "  key = a[i];  j = i-1",
    "  while j >= 0 and a[j] > key:",
    "    a[j+1] = a[j];  j = j-1",
    "  a[j+1] = key",
  ],
  merge: [
    "mergeSort(a, lo, hi):",
    "  if lo >= hi: return",
    "  mid = (lo + hi) / 2",
    "  mergeSort(a, lo, mid)",
    "  mergeSort(a, mid+1, hi)",
    "  merge(a, lo, mid, hi)   // two-pointer merge into scratch",
  ],
  quick: [
    "quickSort(a, lo, hi):",
    "  if lo >= hi: return",
    "  p = partition(a, lo, hi)   // Lomuto, pivot = a[hi]",
    "  quickSort(a, lo, p-1)",
    "  quickSort(a, p+1, hi)",
  ],
  heap: [
    "buildMaxHeap(a)                // heapify from n/2-1 down to 0",
    "for end from n-1 down to 1:",
    "  swap a[0], a[end]           // max goes to its place",
    "  siftDown(a, 0, end)",
  ],
  counting: [
    "maxV = max(a);  count[0..maxV] = 0",
    "for v in a: count[v] += 1",
    "for i from 1 to maxV: count[i] += count[i-1]",
    "for i from n-1 down to 0:",
    "  output[count[a[i]]-1] = a[i]",
    "  count[a[i]] -= 1",
  ],
};

function bubbleSteps(values: number[]): Step[] {
  const a = [...values];
  const steps: Step[] = [];
  let state = arrayState(a);
  steps.push(snapshot(state, "Bubble sort: repeatedly swap adjacent out-of-order pairs.", "info", 0));
  for (let i = 0; i < a.length; i++) {
    let swapped = false;
    for (let j = 0; j < a.length - 1 - i; j++) {
      const spec: Record<number, string[]> = { [j]: ["compare"], [j + 1]: ["compare"] };
      for (let s = a.length - i; s < a.length; s++) spec[s] = ["sorted"];
      steps.push(snapshot(roles(state, spec), `Compare a[${j}]=${a[j]} with a[${j + 1}]=${a[j + 1]}.`, "compare", 3));
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        state = info(state, a);
        swapped = true;
        steps.push(snapshot(roles(state, { ...spec, [j]: ["swap"], [j + 1]: ["swap"] }), `Out of order → swap → [${a.join(", ")}]`, "swap", 4));
      } else {
        state = info(state, a);
      }
    }
    const spec2: Record<number, string[]> = {};
    for (let s = a.length - 1 - i; s < a.length; s++) spec2[s] = ["sorted"];
    steps.push(snapshot(roles(state, spec2), `Pass ${i + 1} complete: last ${i + 1} element(s) locked in.`, "sorted", 5));
    if (!swapped) {
      steps.push(snapshot(roles(state, spec2), "No swaps in this pass → array is already sorted.", "sorted", 5));
      break;
    }
  }
  const done: Record<number, string[]> = {};
  a.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(roles(state, done), `Sorted: [${a.join(", ")}]`, "sorted"));
  return steps;
}

function selectionSteps(values: number[]): Step[] {
  const a = [...values];
  const steps: Step[] = [];
  let state = arrayState(a);
  steps.push(snapshot(state, "Selection sort: find the minimum of the unsorted suffix and place it at the front.", "info", 0));
  for (let i = 0; i < a.length; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      const spec: Record<number, string[]> = { [min]: ["pivot"], [j]: ["compare"] };
      for (let s = 0; s < i; s++) spec[s] = ["sorted"];
      steps.push(snapshot(roles(state, spec), `Compare a[${j}]=${a[j]} with current min a[${min}]=${a[min]}.`, "compare", 3));
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      state = info(state, a);
    }
    const spec: Record<number, string[]> = { [i]: ["sorted"], [min]: ["swap"] };
    for (let s = 0; s <= i; s++) spec[s] = ["sorted"];
    steps.push(snapshot(roles(state, spec), `Placed minimum ${a[i]} at index ${i}.`, min === i ? "sorted" : "swap", 4));
    state = info(state, a);
  }
  const done: Record<number, string[]> = {};
  a.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(roles(state, done), `Sorted: [${a.join(", ")}]`, "sorted"));
  return steps;
}

function insertionSteps(values: number[]): Step[] {
  const a = [...values];
  const steps: Step[] = [];
  let state = arrayState(a);
  steps.push(snapshot(state, "Insertion sort: grow a sorted prefix by inserting the next element into place.", "info", 0));
  const spec0: Record<number, string[]> = { 0: ["sorted"] };
  steps.push(snapshot(roles(state, spec0), "The first element alone is always sorted.", "sorted", 0));
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    const spec: Record<number, string[]> = { [i]: ["pivot"] };
    for (let s = 0; s < i; s++) spec[s] = ["sorted"];
    steps.push(snapshot(roles(state, spec), `Take key = a[${i}] = ${key}.`, "visit", 1));
    let j = i - 1;
    while (j >= 0) {
      const specC: Record<number, string[]> = { [j]: ["compare"], [i]: ["pivot"] };
      for (let s = 0; s < i; s++) if (s !== j) specC[s] = ["sorted"];
      steps.push(snapshot(roles(state, specC), `Compare key ${key} with a[${j}]=${a[j]}.`, "compare", 2));
      if (a[j] > key) {
        a[j + 1] = a[j];
        state = info(state, a);
        steps.push(snapshot(roles(state, { ...specC, [j + 1]: ["swap"] }), `Shift ${a[j]} right to index ${j + 1}.`, "swap", 3));
        j--;
      } else break;
    }
    a[j + 1] = key;
    state = info(state, a);
    const specI: Record<number, string[]> = {};
    for (let s = 0; s <= i; s++) specI[s] = ["sorted"];
    steps.push(snapshot(roles(state, specI), `Insert key ${key} at index ${j + 1}. Sorted prefix has ${i + 1} items.`, "insert", 4));
  }
  const done: Record<number, string[]> = {};
  a.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(roles(state, done), `Sorted: [${a.join(", ")}]`, "sorted"));
  return steps;
}

function mergeSteps(values: number[]): Step[] {
  const a = [...values];
  const steps: Step[] = [];
  let state = arrayState(a);
  steps.push(snapshot(state, "Merge sort: divide the array in half, sort each half, then merge.", "info", 0));
  const scratch = [...a];
  const sort = (lo: number, hi: number, depth: number) => {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    const spec: Record<number, string[]> = {};
    for (let i = lo; i <= hi; i++) spec[i] = ["range"];
    steps.push(snapshot(roles(state, spec), `${"  ".repeat(depth)}Split [${lo}..${hi}] at mid=${mid}.`, "visit", 2));
    sort(lo, mid, depth + 1);
    sort(mid + 1, hi, depth + 1);
    let i = lo;
    let j = mid + 1;
    let k = lo;
    const spec2: Record<number, string[]> = { [i]: ["compare"], [j]: ["compare"] };
    steps.push(snapshot(roles(state, spec2), `${"  ".repeat(depth)}Merge [${lo}..${mid}] with [${mid + 1}..${hi}].`, "compare", 5));
    while (i <= mid && j <= hi) {
      if (a[i] <= a[j]) scratch[k++] = a[i++];
      else scratch[k++] = a[j++];
    }
    while (i <= mid) scratch[k++] = a[i++];
    while (j <= hi) scratch[k++] = a[j++];
    for (let t = lo; t <= hi; t++) a[t] = scratch[t];
    state = info(state, a);
    const spec3: Record<number, string[]> = {};
    for (let t = lo; t <= hi; t++) spec3[t] = ["sorted"];
    steps.push(snapshot(roles(state, spec3), `${"  ".repeat(depth)}Merged range [${lo}..${hi}] → [${a.slice(lo, hi + 1).join(", ")}]`, "update", 5));
  };
  sort(0, a.length - 1, 0);
  const done: Record<number, string[]> = {};
  a.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(roles(state, done), `Sorted: [${a.join(", ")}]`, "sorted"));
  return steps;
}

function quickSteps(values: number[]): Step[] {
  const a = [...values];
  const steps: Step[] = [];
  let state = arrayState(a);
  steps.push(snapshot(state, "Quick sort: Lomuto partition with the last element as pivot.", "info", 0));
  const sort = (lo: number, hi: number) => {
    if (lo > hi) return;
    if (lo === hi) {
      steps.push(snapshot(roles(state, { [lo]: ["sorted"] }), `Single element at ${lo} is in place.`, "sorted", 1));
      return;
    }
    const pivot = a[hi];
    const spec: Record<number, string[]> = { [hi]: ["pivot"] };
    steps.push(snapshot(roles(state, spec), `Partition [${lo}..${hi}], pivot = a[${hi}] = ${pivot}.`, "decision", 1));
    let i = lo;
    for (let j = lo; j < hi; j++) {
      const spec2: Record<number, string[]> = { [j]: ["compare"], [i]: ["pointer"], [hi]: ["pivot"] };
      steps.push(snapshot(roles(state, spec2), `a[${j}]=${a[j]} ${a[j] < pivot ? "<" : "≥"} pivot → ${a[j] < pivot ? `swap into position ${i}` : "leave it"}.`, "compare", 2));
      if (a[j] < pivot) {
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          state = info(state, a);
          steps.push(snapshot(roles(state, { ...spec2, [i]: ["swap"], [j]: ["swap"] }), `Swap a[${i}] ↔ a[${j}].`, "swap", 2));
        }
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    state = info(state, a);
    const spec3: Record<number, string[]> = { [i]: ["sorted"] };
    steps.push(snapshot(roles(state, spec3), `Pivot lands at index ${i} — final position.`, "sorted", 2));
    sort(lo, i - 1);
    sort(i + 1, hi);
  };
  sort(0, a.length - 1);
  const done: Record<number, string[]> = {};
  a.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(roles(state, done), `Sorted: [${a.join(", ")}]`, "sorted"));
  return steps;
}

function heapSteps(values: number[]): Step[] {
  const a = [...values];
  const steps: Step[] = [];
  let state = arrayState(a);
  steps.push(snapshot(state, "Heap sort: build a max heap, then repeatedly move the root to the end.", "info", 0));
  const n = () => a.length;
  const sift = (start: number, end: number) => {
    let root = start;
    for (;;) {
      let child = 2 * root + 1;
      if (child > end) break;
      if (child + 1 <= end && a[child + 1] > a[child]) child++;
      const spec: Record<number, string[]> = { [root]: ["compare"], [child]: ["compare"] };
      steps.push(snapshot(roles(state, spec), `Sift down: parent a[${root}]=${a[root]} vs larger child a[${child}]=${a[child]}.`, "compare", 3));
      if (a[root] < a[child]) {
        [a[root], a[child]] = [a[child], a[root]];
        state = info(state, a);
        steps.push(snapshot(roles(state, { ...spec, [root]: ["swap"], [child]: ["swap"] }), `Swap parent/child → heap restored locally.`, "swap", 3));
        root = child;
      } else break;
    }
  };
  for (let start = (n() >> 1) - 1; start >= 0; start--) sift(start, n() - 1);
  steps.push(snapshot(roles(state, {}), `Max heap built: [${a.join(", ")}]`, "update", 0));
  for (let end = n() - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    state = info(state, a);
    const spec: Record<number, string[]> = { [end]: ["sorted"] };
    for (let s = end + 1; s < n(); s++) spec[s] = ["sorted"];
    steps.push(snapshot(roles(state, spec), `Swap root (max) with a[${end}] → ${a[end]} is final.`, "swap", 1));
    sift(0, end - 1);
  }
  const done: Record<number, string[]> = {};
  a.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(roles(state, done), `Sorted: [${a.join(", ")}]`, "sorted"));
  return steps;
}

function countingSteps(values: number[]): Step[] {
  const steps: Step[] = [];
  const a = [...values];
  let state: VizState = { kind: "table", table: { header: [], rows: [] }, array: { values: [...a] } };
  steps.push(snapshot(state, "Counting sort: count occurrences, build prefix counts, then place elements.", "info", 0));
  const maxV = a.length ? Math.max(...a) : 0;
  const minV = a.length ? Math.min(...a) : 0;
  const offset = minV < 0 ? -minV : 0;
  const counts = new Array(maxV + offset + 1).fill(0);
  for (const v of a) counts[v + offset]++;
  state = {
    kind: "table",
    array: { values: [...a] },
    table: { header: counts.map((_, i) => i - offset), rows: [{ cells: [...counts] }] },
  };
  steps.push(snapshot(state, `Frequency table for values ${minV}..${maxV}.`, "update", 1));
  for (let i = 1; i < counts.length; i++) counts[i] += counts[i - 1];
  state = {
    kind: "table",
    array: { values: [...a] },
    table: { header: counts.map((_, i) => i - offset), rows: [{ cells: [...counts] }] },
  };
  steps.push(snapshot(state, "Prefix sums → counts[i] now tells the final position boundary.", "update", 2));
  const out = new Array(a.length).fill(0);
  for (let i = a.length - 1; i >= 0; i--) {
    const pos = counts[a[i] + offset] - 1;
    out[pos] = a[i];
    counts[a[i] + offset]--;
    state = {
      kind: "table",
      array: { values: [...out], roles: { [pos]: ["insert"] } },
      table: { header: counts.map((_, idx) => idx - offset), rows: [{ cells: [...counts] }] },
    };
    steps.push(snapshot(state, `Place a[${i}]=${a[i]} at output index ${pos} (stable, right-to-left).`, "insert", 4));
  }
  steps.push(snapshot({ kind: "array", array: { values: [...out] }, result: `Sorted: [${out.join(", ")}]` }, `Sorted: [${out.join(", ")}]`, "sorted"));
  return steps;
}

const run = (fn: (v: number[]) => SortTrace) => (input: RunInput) => {
  const values = (input.values ?? []).filter((v) => Number.isFinite(v));
  if (!values.length) return { output: "Provide at least one number." };
  const t = fn(values);
  return { output: `[${t.sorted.join(", ")}]`, detail: `${t.comparisons} comparisons, ${t.swaps} swaps/writes` };
};

const def = (id: string, title: string, build: (v: number[]) => Step[], runFn?: (input: RunInput) => { output: string; detail?: string }, pseudo?: string[]): AlgorithmDef => ({
  id,
  title,
  kind: "array",
  category: "sorting",
  defaultInput: { values: [38, 17, 4, 92, 11, 55, 4, 23] },
  build: (input) => {
    const values = (input.values ?? []).filter((v) => Number.isFinite(v));
    if (!values.length) return [snapshot({ kind: "array", array: { values: [] }, result: "Enter numbers to sort." }, "Enter numbers to sort.", "info")];
    if (values.length > 40) return [snapshot({ kind: "array", array: { values: [] } }, "Limit visualisation to 40 numbers.", "info")];
    return build(values);
  },
  run: runFn,
  pseudocode: pseudo,
});

export const SORTING_ALGORITHMS: AlgorithmDef[] = [
  def("sort-bubble", "Bubble Sort", bubbleSteps, run(bubbleSortTrace), PSEUDO.bubble),
  def("sort-selection", "Selection Sort", selectionSteps, run(selectionSortTrace), PSEUDO.selection),
  def("sort-insertion", "Insertion Sort", insertionSteps, run(insertionSortTrace), PSEUDO.insertion),
  def("sort-merge", "Merge Sort", mergeSteps, run(mergeSortTrace), PSEUDO.merge),
  def("sort-quick", "Quick Sort", quickSteps, run(quickSortTrace), PSEUDO.quick),
  def("sort-heap", "Heap Sort", heapSteps, run(mergeSortTrace), PSEUDO.heap),
  def("sort-counting", "Counting Sort", countingSteps, undefined, PSEUDO.counting),
];

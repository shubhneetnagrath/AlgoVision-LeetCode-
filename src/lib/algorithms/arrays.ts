import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const A = (values: number[], roles?: Record<number, string[]>, labels?: string[]): VizState => ({
  kind: "array",
  array: { values: [...values], roles, labels },
});
const P = (name: string, index: number | null, role = "compare"): { name: string; index: number | null; role: string } => ({ name, index, role });
const joined = (a: number[]) => `[${a.join(", ")}]`;

const guard = (values: number[], max = 24): Step[] | null =>
  !values.length ? [snapshot(A([]), "Enter at least one number to run the visualisation.", "info")] : values.length > max ? [snapshot(A([]), `Too many elements for this visualiser (max ${max}).`, "info")] : null;

/* ------------------------------- arrays -------------------------------- */

function traversal(values: number[]): Step[] {
  const steps: Step[] = [];
  let sum = 0;
  let state = A(values);
  steps.push(snapshot(state, "Traversal: visit every element exactly once using its index.", "info"));
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    state = A(values, { [i]: ["visit"] });
    state.pointers = [P("i", i, "pointer")];
    steps.push(snapshot(state, `i = ${i} → a[${i}] = ${values[i]}  (running sum = ${sum})`, "visit"));
  }
  const done: Record<number, string[]> = {};
  values.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(A(values, done), `Traversal complete. Sum = ${sum}, length = ${values.length}.`, "traverse"));
  return steps;
}

function insertion(values: number[], input: RunInput): Step[] {
  const a = [...values];
  const index = Math.max(0, Math.min(a.length, Number(input.n ?? 1)));
  const value = Number(input.target ?? 42);
  const steps: Step[] = [];
  steps.push(snapshot(A(a, { [index]: ["insert"] }), `Insert ${value} at index ${index} → shift everything after it one step right.`, "info"));
  for (let i = a.length - 1; i >= index; i--) {
    a[i + 1] = a[i];
    steps.push(snapshot(A(a, { [i + 1]: ["swap"], [i]: ["compare"] }), `Shift a[${i}] = ${a[i]} right to index ${i + 1}.`, "shift" in {} ? "swap" : "swap"));
  }
  a[index] = value;
  steps.push(snapshot(A(a, { [index]: ["insert"] }), `Write ${value} into index ${index}. Array: ${joined(a)}`, "insert"));
  return steps;
}

function deletion(values: number[], input: RunInput): Step[] {
  const a = [...values];
  const index = Math.max(0, Math.min(a.length - 1, Number(input.n ?? 1)));
  if (a.length === 0) return [snapshot(A([]), "Nothing to delete from an empty array.", "info")];
  const steps: Step[] = [];
  steps.push(snapshot(A(a, { [index]: ["delete"] }), `Delete index ${index} (value ${a[index]}) → shift the tail left.`, "info"));
  const removed = a[index];
  for (let i = index; i < a.length - 1; i++) {
    a[i] = a[i + 1];
    steps.push(snapshot(A(a, { [i]: ["swap"], [i + 1]: ["compare"] }), `Copy a[${i + 1}] → a[${i}].`, "swap"));
  }
  a.length -= 1;
  const done: Record<number, string[]> = {};
  a.forEach((_, idx) => (done[idx] = ["sorted"]));
  steps.push(snapshot(A(a, done), `Removed ${removed}. Array: ${joined(a)} (length is now dynamic in JS, fixed in C).`, "delete"));
  return steps;
}

function reverse(values: number[]): Step[] {
  const a = [...values];
  const steps: Step[] = [];
  let state = A(a);
  state.pointers = [P("left", 0), P("right", a.length - 1)];
  steps.push(snapshot(state, "Two-pointer reversal: swap the outer pair, move inward.", "info"));
  let l = 0;
  let r = a.length - 1;
  while (l < r) {
    state = A(a, { [l]: ["swap"], [r]: ["swap"] });
    state.pointers = [P("left", l), P("right", r)];
    steps.push(snapshot(state, `Swap a[${l}]=${a[l]} ↔ a[${r}]=${a[r]}.`, "swap"));
    [a[l], a[r]] = [a[r], a[l]];
    state = A(a, { [l]: ["swap"], [r]: ["swap"] });
    state.pointers = [P("left", l), P("right", r)];
    steps.push(snapshot(state, `Array now ${joined(a)} — move both pointers inward.`, "swap"));
    l++;
    r--;
    state = A(a);
    state.pointers = [P("left", l), P("right", r)];
    steps.push(snapshot(state, l < r ? "Pointers moved: repeat while left < right." : "left ≥ right → pointers crossed, done.", "pointer"));
  }
  steps.push(snapshot(A(a, Object.fromEntries(a.map((_, i) => [i, ["sorted"]]))), `Reversed: ${joined(a)}`, "sorted"));
  return steps;
}

function rotate(values: number[], input: RunInput): Step[] {
  const a = [...values];
  const k = Math.abs(Number(input.k ?? 2)) % (a.length || 1);
  const steps: Step[] = [];
  steps.push(snapshot(A(a), `Rotate right by ${k} using the three-reversal trick (O(1) extra space).`, "info"));
  const rev = (lo: number, hi: number, msg: string) => {
    let i = lo;
    let j = hi;
    while (i < j) {
      [a[i], a[j]] = [a[j], a[i]];
      steps.push(snapshot(A(a, { [i]: ["swap"], [j]: ["swap"] }), `${msg}: swap indices ${i} ↔ ${j}.`, "swap"));
      i++;
      j--;
    }
  };
  rev(0, a.length - 1, "Reverse whole array");
  rev(0, k - 1, `Reverse first ${k}`);
  rev(k, a.length - 1, "Reverse the rest");
  steps.push(snapshot(A(a, Object.fromEntries(a.map((_, i) => [i, ["sorted"]]))), `Rotated: ${joined(a)}`, "sorted"));
  return steps;
}

function twoPointers(values: number[], input: RunInput): Step[] {
  const target = Number(input.target ?? 50);
  const a = [...values].sort((x, y) => x - y);
  const steps: Step[] = [];
  let state = A(a);
  state.pointers = [P("left", 0), P("right", a.length - 1)];
  steps.push(snapshot(state, `Two pointers on a sorted array: find a pair summing to ${target}.`, "info"));
  let l = 0;
  let r = a.length - 1;
  while (l < r) {
    const s = a[l] + a[r];
    state = A(a, { [l]: ["compare"], [r]: ["compare"] });
    state.pointers = [P("left", l), P("right", r)];
    steps.push(snapshot(state, `a[${l}]+a[${r}] = ${a[l]} + ${a[r]} = ${s} vs target ${target}.`, "compare"));
    if (s === target) {
      state = A(a, { [l]: ["sorted"], [r]: ["sorted"] });
      state.pointers = [P("left", l), P("right", r)];
      state.result = `Found pair (${a[l]}, ${a[r]}) at indices ${l}, ${r}`;
      steps.push(snapshot(state, `Found pair (${a[l]}, ${a[r]}) = ${target}. ✅`, "accept"));
      return steps;
    }
    if (s < target) l++;
    else r--;
    state = A(a);
    state.pointers = [P("left", l), P("right", r)];
    steps.push(snapshot(state, s < target ? "Sum too small → move left right." : "Sum too large → move right left.", "pointer"));
  }
  steps.push(snapshot(A(a), `No pair sums to ${target}.`, "reject"));
  return steps;
}

function slidingWindow(values: number[], input: RunInput): Step[] {
  const k = Math.max(1, Number(input.k ?? 3));
  const steps: Step[] = [];
  if (values.length < k) return [snapshot(A(values), `Need at least ${k} elements for a window of size ${k}.`, "info")];
  let sum = 0;
  for (let i = 0; i < k; i++) sum += values[i];
  let best = sum;
  let bestStart = 0;
  let state = A(values, Object.fromEntries(Array.from({ length: k }, (_, i) => [i, ["range"]])));
  state.pointers = [P("start", 0), P("end", k - 1)];
  state.meta = { windowSum: sum, best };
  steps.push(snapshot(state, `Initial window [0..${k - 1}] sum = ${sum}.`, "info"));
  for (let end = k; end < values.length; end++) {
    const start = end - k + 1;
    sum += values[end] - values[end - k];
    if (sum > best) {
      best = sum;
      bestStart = start;
    }
    const roles: Record<number, string[]> = {};
    for (let i = start; i <= end; i++) roles[i] = ["range"];
    roles[end] = ["insert"];
    roles[end - k] = ["delete"];
    state = A(values, roles);
    state.pointers = [P("start", start), P("end", end)];
    state.meta = { windowSum: sum, best };
    steps.push(snapshot(state, `Slide: add a[${end}]=${values[end]}, remove a[${end - k}]=${values[end - k]} → sum ${sum}. ${sum === best ? "New best 🎉" : ""}`, "update"));
  }
  const roles: Record<number, string[]> = {};
  for (let i = bestStart; i < bestStart + k && i < values.length; i++) roles[i] = ["sorted"];
  steps.push(snapshot(A(values, roles), `Maximum sum of any ${k}-length window = ${best} starting at index ${bestStart}.`, "accept"));
  return steps;
}

function slidingWindowMax(values: number[], input: RunInput): Step[] {
  const k = Math.max(1, Number(input.k ?? 3));
  const steps: Step[] = [];
  const dq: number[] = [];
  const out: number[] = [];
  const view = (roles: Record<number, string[]>, msg: string, event: "pop" | "push" | "update" | "accept"): Step =>
    snapshot({ kind: "array", array: { values: [...values], roles }, output: [...out], stack: { values: dq.map((d) => ({ value: values[d], label: `i=${d}` })), caption: "deque (front = window max)" }, result: out.join(", ") } as VizState, msg, event);
  if (values.length < k) return [snapshot(A(values), `Need at least ${k} elements.`, "info")];
  for (let i = 0; i < values.length; i++) {
    if (dq.length && dq[0] <= i - k) {
      dq.shift();
      steps.push(view({ [i]: ["compare"] }, `Index leaves the window → drop deque front.`, "pop"));
    }
    while (dq.length && values[dq[dq.length - 1]] <= values[i]) {
      const dropped = dq.pop() as number;
      steps.push(view({ [i]: ["compare"], [dropped]: ["delete"] }, `Monotonic deque: pop index ${dropped} (a[${dropped}]=${values[dropped]} ≤ ${values[i]}).`, "pop"));
    }
    dq.push(i);
    if (i >= k - 1) {
      out.push(values[dq[0]]);
      const roles: Record<number, string[]> = { [dq[0]]: ["sorted"] };
      for (let t = i - k + 1; t <= i; t++) if (t !== dq[0]) roles[t] = ["range"];
      steps.push(view(roles, `Window [${i - k + 1}..${i}] max = ${values[dq[0]]} (deque front).`, "update"));
    } else {
      steps.push(view({ [i]: ["visit"] }, `Push index ${i}; window not full yet.`, "push"));
    }
  }
  steps.push(view({}, `Maxima of each window: ${out.join(", ")}`, "accept"));
  return steps;
}

function prefixSum(values: number[], input: RunInput): Step[] {
  const steps: Step[] = [];
  const pref = [0];
  for (let i = 0; i < values.length; i++) {
    pref.push(pref[i] + values[i]);
    steps.push(
      snapshot({ kind: "table", array: { values, roles: { [i]: ["visit"] } }, table: { header: values.map((_, idx) => `a[${idx}]`), rows: [{ cells: pref.map((p) => p) }] }, result: `prefix[${i + 1}] = prefix[${i}] + a[${i}] = ${pref[i + 1]}` } as VizState, `prefix[${i + 1}] = ${pref[i]} + ${values[i]} = ${pref[i + 1]}`, "update"),
    );
  }
  const l = Math.max(0, Number(input.n ?? 1));
  const r = Math.min(values.length - 1, Math.max(0, Number(input.k ?? values.length - 1)));
  const rangeSum = pref[r + 1] - pref[l];
  steps.push(
    snapshot(
      { kind: "table", array: { values, roles: Object.fromEntries(Array.from({ length: r - l + 1 }, (_, i) => [l + i, ["sorted"]])) }, table: { header: values.map((_, idx) => `a[${idx}]`), rows: [{ cells: pref }] }, result: `sum(${l}..${r}) = prefix[${r + 1}] - prefix[${l}] = ${rangeSum}` } as VizState,
      `Range sum [${l}..${r}] = ${pref[r + 1]} - ${pref[l]} = ${rangeSum} in O(1).`,
      "accept",
    ),
  );
  return steps;
}

function kadane(values: number[]): Step[] {
  const steps: Step[] = [];
  let best = values.length ? values[0] : 0;
  let cur = best;
  let start = 0;
  let bestStart = 0;
  let bestEnd = 0;
  for (let i = 1; i < values.length; i++) {
    if (cur + values[i] < values[i]) {
      cur = values[i];
      start = i;
    } else cur += values[i];
    if (cur > best) {
      best = cur;
      bestStart = start;
      bestEnd = i;
    }
    const roles: Record<number, string[]> = { [i]: ["visit"] };
    for (let t = start; t <= i; t++) roles[t] = ["range"];
    steps.push(snapshot({ ...A(values, roles), meta: { currentSum: cur, best } }, `i=${i}: extend/refresh → current sum ${cur}, best ${best}.`, "update"));
  }
  const roles: Record<number, string[]> = {};
  for (let i = bestStart; i <= bestEnd; i++) roles[i] = ["sorted"];
  steps.push(snapshot(A(values, roles), `Maximum subarray sum = ${best} over [${bestStart}..${bestEnd}].`, "accept"));
  return steps;
}

function monotonicStack(values: number[]): Step[] {
  const steps: Step[] = [];
  const stack: number[] = [];
  const ans = values.map(() => -1);
  for (let i = 0; i < values.length; i++) {
    while (stack.length && values[stack[stack.length - 1]] < values[i]) {
      const idx = stack.pop() as number;
      ans[idx] = values[i];
      steps.push(
        snapshot(
          { kind: "array", array: { values, roles: { [i]: ["compare"], [idx]: ["insert"] } }, stack: { values: stack.map((s) => ({ value: values[s], label: `i=${s}` })) }, output: [...ans] } as VizState,
          `a[${idx}]=${values[idx]} < a[${i}]=${values[i]} → next greater for ${values[idx]} is ${values[i]}.`,
          "pop",
        ),
      );
    }
    stack.push(i);
    steps.push(
      snapshot(
        { kind: "array", array: { values, roles: { [i]: ["visit"] } }, stack: { values: stack.map((s) => ({ value: values[s], label: `i=${s}` })) }, output: [...ans] } as VizState,
        `Push index ${i} — stack stays decreasing bottom→top.`,
        "push",
      ),
    );
  }
  steps.push(
    snapshot(
      { kind: "array", array: { values }, stack: { values: [] }, output: [...ans], result: ans.join(", ") } as VizState,
      `Next greater element array: [${ans.join(", ")}] (-1 = none).`,
      "accept",
    ),
  );
  return steps;
}

/* ------------------------------- strings ------------------------------- */

function palindrome(text: string): Step[] {
  const s = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const steps: Step[] = [];
  if (!s.length) return [snapshot(A([]), "Type a string to check.", "info")];
  let l = 0;
  let r = s.length - 1;
  let ok = true;
  let state = A([...s].map((c) => c.charCodeAt(0) - 96), undefined, [...s]);
  state.pointers = [P("left", 0), P("right", s.length - 1)];
  steps.push(snapshot(state, `Palindrome check on "${s}" (normalised).`, "info"));
  while (l < r) {
    state = A([...s].map((c) => c.charCodeAt(0) - 96), { [l]: ["compare"], [r]: ["compare"] }, [...s]);
    state.pointers = [P("left", l), P("right", r)];
    steps.push(snapshot(state, `Compare s[${l}]='${s[l]}' with s[${r}]='${s[r]}'.`, "compare"));
    if (s[l] !== s[r]) {
      ok = false;
      steps.push(snapshot(A([...s].map((c) => c.charCodeAt(0) - 96), { [l]: ["delete"], [r]: ["delete"] }, [...s]), `Mismatch → "${s}" is not a palindrome.`, "reject"));
      return steps;
    }
    l++;
    r--;
  }
  steps.push(snapshot(A([...s].map((c) => c.charCodeAt(0) - 96), Object.fromEntries([...s].map((_, i) => [i, ["sorted"]])), [...s]), `"${s}" is a palindrome. ✅`, "accept"));
  return steps;
}

function frequency(text: string): Step[] {
  const s = text.toLowerCase().replace(/\s/g, "") || "algorithm";
  const counts = new Map<string, number>();
  const steps: Step[] = [];
  for (let i = 0; i < s.length; i++) {
    counts.set(s[i], (counts.get(s[i]) ?? 0) + 1);
    const rows = [...counts.entries()].map(([k, v]) => ({ cells: [k, v], role: k === s[i] ? "active" : undefined }));
    steps.push(
      snapshot(
        { kind: "table", array: { values: [...s].map((c) => c.charCodeAt(0)), roles: { [i]: ["visit"] }, labels: [...s] }, table: { header: ["key", "count"], rows } } as VizState,
        `s[${i}] = '${s[i]}' → count becomes ${counts.get(s[i])}.`,
        "update",
      ),
    );
  }
  steps.push(
    snapshot(
      { kind: "table", table: { header: ["key", "count"], rows: [...counts.entries()].map(([k, v]) => ({ cells: [k, v] })) }, result: `${counts.size} distinct characters in ${s.length} scans` } as VizState,
      `Frequency map built in one O(n) pass — ${counts.size} distinct keys.`,
      "accept",
    ),
  );
  return steps;
}

function stringOps(text: string): Step[] {
  const s = text || "algorithm";
  const steps: Step[] = [];
  const asArr = [...s].map((c) => c.charCodeAt(0) - 96);
  steps.push(snapshot(A(asArr, undefined, [...s]), `String treated as an array of characters (Python str is immutable, C uses '\\0').`, "info"));
  steps.push(snapshot(A([...asArr].reverse(), undefined, [...s].reverse()), `Reversed: "${[...s].reverse().join("")}" — O(n) time, O(n) space.`, "update"));
  const up = s.toUpperCase();
  steps.push(snapshot(A([...up].map((c) => c.charCodeAt(0) - 65), undefined, [...up]), `Uppercase transform: "${up}" (ASCII offset arithmetic).`, "update"));
  const parts = s.split("");
  steps.push(snapshot(A(parts.map((c) => c.charCodeAt(0) - 96), undefined, parts), `Concatenation / slicing: join = "${parts.join("-")}" → O(n) work.`, "update"));
  steps.push(snapshot(A(asArr, undefined, [...s]), `Length = ${s.length}. Indexing is O(1), slicing is O(k).`, "info"));
  return steps;
}

/* ------------------------------ registry ------------------------------- */

const arrDef = (id: string, title: string, build: (v: number[], input: RunInput) => Step[], defaults: RunInput, run?: AlgorithmDef["run"], pseudocode?: string[]): AlgorithmDef => ({
  id,
  title,
  kind: "array",
  category: "arrays",
  defaultInput: defaults,
  build: (input) => {
    const values = (input.values ?? []).filter(Number.isFinite);
    const bad = guard(values);
    if (bad) return bad;
    return build(values, input);
  },
  run,
  pseudocode,
});

export const ARRAY_ALGORITHMS: AlgorithmDef[] = [
  arrDef("arr-traversal", "Array Traversal", traversal, { values: [5, 3, 8, 1, 9] }, (i) => {
    const v = i.values ?? [];
    return { output: `visited ${v.length} elements, sum = ${v.reduce((a, b) => a + b, 0)}` };
  }, ["for i from 0 to n-1:", "  visit a[i]", "  sum += a[i]"]),
  arrDef("arr-insert", "Array Insertion", (v, i) => insertion(v, i), { values: [10, 20, 30, 40, 50], n: 2, target: 99 }, undefined, ["index = desired position", "for i from n-1 down to index:", "  a[i+1] = a[i]", "a[index] = value", "n = n + 1"]),
  arrDef("arr-delete", "Array Deletion", (v, i) => deletion(v, i), { values: [10, 20, 30, 40, 50], n: 2 }, undefined, ["for i from index to n-2:", "  a[i] = a[i+1]", "n = n - 1"]),
  arrDef("arr-reverse", "Reverse (Two Pointers)", (v) => reverse(v), { values: [1, 2, 3, 4, 5, 6, 7] }, (i) => ({ output: `[${[...(i.values ?? [])].reverse().join(", ")}]` }), ["l = 0; r = n-1", "while l < r:", "  swap a[l], a[r]", "  l++; r--"]),
  arrDef("arr-rotate", "Rotate Array", (v, i) => rotate(v, i), { values: [1, 2, 3, 4,5, 6, 7], k: 3 }, (i) => {
    const v2 = [...(i.values ?? [])];
    const k = Math.abs(i.k ?? 0) % (v2.length || 1);
    return { output: `[${[...v2.slice(v2.length - k), ...v2.slice(0, v2.length - k)].join(", ")}]` };
  }, ["k = k mod n", "reverse(a, 0, n-1)", "reverse(a, 0, k-1)", "reverse(a, k, n-1)"]),
  arrDef("arr-two-pointers", "Two Pointers (Pair Sum)", (v, i) => twoPointers(v, i), { values: [2, 7, 11, 15, 19, 23], target: 26 }, undefined, ["sort(a)", "l = 0; r = n-1", "while l < r:", "  if a[l]+a[r] == target: return (l, r)", "  else if sum < target: l++", "  else r--"]),
  arrDef("arr-sliding-window", "Sliding Window (Fixed Size)", (v, i) => slidingWindow(v, i), { values: [2, 1, 5, 1, 3, 2, 8, 4], k: 3 }, undefined, ["sum = a[0..k-1]", "for end from k to n-1:", "  sum += a[end] - a[end-k]", "  best = max(best, sum)"]),
  arrDef("arr-window-max", "Sliding Window Maximum (Monotonic Queue)", (v, i) => slidingWindowMax(v, i), { values: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 }, undefined, ["dq = deque", "for i in range(n):", "  drop out-of-window front", "  pop smaller back values", "  push i; answer[i-k+1] = a[dq.front]]"]),
  arrDef("arr-prefix-sum", "Prefix Sums", (v, i) => prefixSum(v, i), { values: [1, 2, 3, 4, 5, 6], n: 1, k: 4 }, undefined, ["prefix[0] = 0", "for i in 0..n-1: prefix[i+1] = prefix[i] + a[i]", "sum(l..r) = prefix[r+1] - prefix[l]"]),
  arrDef("arr-kadane", "Kadane's Algorithm", (v) => kadane(v), { values: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, (i) => {
    const v2 = i.values ?? [];
    let best = -Infinity;
    let cur = 0;
    for (const x of v2) {
      cur = Math.max(x, cur + x);
      best = Math.max(best, cur);
    }
    return { output: `max subarray sum = ${Number.isFinite(best) ? best : 0}` };
  }, ["cur = best = a[0]", "for i from 1 to n-1:", "  cur = max(a[i], cur + a[i])", "  best = max(best, cur)"]),
  arrDef("pattern-monotonic-stack", "Monotonic Stack (Next Greater)", (v) => monotonicStack(v), { values: [4, 8, 5, 2, 25] }, undefined, ["stack = empty", "for i in 0..n-1:", "  while stack and a[stack.top] < a[i]:", "    ans[stack.pop()] = a[i]", "  stack.push(i)"]),
  {
    id: "str-palindrome",
    title: "Palindrome Check",
    kind: "array",
    category: "strings",
    defaultInput: { text: "racecar" },
    build: (i) => palindrome(i.text ?? ""),
    run: (i) => {
      const s = (i.text ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
      return { output: `"${s}" → ${s === [...s].reverse().join("")}` };
    },
    pseudocode: ["l = 0; r = n-1", "while l < r:", "  if s[l] != s[r]: return false", "  l++; r--", "return true"],
  },
  {
    id: "str-frequency",
    title: "Frequency Counting",
    kind: "table",
    category: "strings",
    defaultInput: { text: "programming" },
    build: (i) => frequency(i.text ?? ""),
    run: (i) => {
      const m = new Map<string, number>();
      for (const c of (i.text ?? "algorithm").toLowerCase().replace(/\s/g, "")) m.set(c, (m.get(c) ?? 0) + 1);
      return { output: [...m.entries()].map(([k, v]) => `${k}:${v}`).join("  ") };
    },
    pseudocode: ["counts = empty map", "for ch in s:", "  counts[ch] += 1", "return counts"],
  },
  {
    id: "str-operations",
    title: "String Operations",
    kind: "array",
    category: "strings",
    defaultInput: { text: "algorithm" },
    build: (i) => stringOps(i.text ?? ""),
    pseudocode: ["reverse(s)          // O(n)", "toUpperCase(s)      // O(n)", "slice(s, i, j)     // O(j-i)", "indexOf(s, sub)    // O(n*m) naive"],
  },
];

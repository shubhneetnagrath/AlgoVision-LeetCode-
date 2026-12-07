import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const step = (steps: Step[], state: VizState, msg: string, event: Step["event"] = "info", line?: number) => steps.push(snapshot(state, msg, event, line));

function stackState(stack: { label: string; detail?: string; active?: boolean }[], output?: (string | number)[], result = ""): VizState {
  return { kind: "recursion", callStack: stack.map((s) => ({ ...s })), output, result };
}

function treeState(nodes: { id: number; value: string; x: number; y: number; role?: string }[], edges: { from: number; to: number; role?: string }[], stack: { label: string; active?: boolean }[] = [], result = ""): VizState {
  return { kind: "recursion", tree: { nodes, edges }, callStack: stack.map((s) => ({ ...s })), result };
}

function factorial(n: number): Step[] {
  const steps: Step[] = [];
  const stack: { label: string; detail?: string; active?: boolean }[] = [];
  let acc = 1;
  const push = (k: number) => {
    stack.push({ label: `fact(${k})`, detail: `waiting for fact(${k - 1})`, active: true });
    step(steps, stackState(stack), `CALL fact(${k}) — a new stack frame is pushed (args + return address).`, "push");
  };
  const pop = (k: number, value: number) => {
    stack.pop();
    acc *= value;
    step(steps, stackState(stack, [acc]), `RETURN fact(${k}) = ${value} — the frame is popped and the value flows to the caller.`, "return");
  };
  const rec = (k: number): number => {
    push(k);
    let value: number;
    if (k <= 1) {
      step(steps, stackState(stack, [acc]), `Base case reached: fact(1) = 1. Without a base case the stack overflows.`, "decision");
      value = 1;
    } else value = k * rec(k - 1);
    pop(k, value);
    return value;
  };
  step(steps, stackState([]), "Watch the call stack grow and shrink — this is the essence of recursion.", "info");
  const result = rec(Math.max(1, Math.min(n, 8)));
  step(steps, stackState([], [result], `fact(${n}) = ${result}`), `Result = ${result}. Recursion depth = ${Math.min(n, 8)} → space complexity O(n) for the stack.`, "sorted");
  return steps;
}

function fibonacci(n: number, memo: boolean): Step[] {
  const steps: Step[] = [];
  const nodes: { id: number; value: string; x: number; y: number; role?: string }[] = [];
  const edges: { from: number; to: number; role?: string }[] = [];
  let idc = 0;
  const cache = new Map<number, number>();
  const stack: { label: string; active?: boolean }[] = [];
  const place = (depth: number, i: number) => ({ x: 0.08 + (i % 9) * 0.105, y: depth });
  let counter = 0;
  const rec = (k: number, depth: number, parentId: number | null): number => {
    const myId = idc++;
    nodes.push({ id: myId, value: `f(${k})`, ...place(depth, counter++), role: "active" });
    if (parentId !== null) edges.push({ from: parentId, to: myId, role: "active" });
    stack.push({ label: `fib(${k})`, active: true });
    step(steps, treeState(nodes, edges, stack), `CALL fib(${k}). ${memo ? `Memo table: ${[...cache.entries()].map(([a, b]) => `f(${a})=${b}`).join(", ") || "empty"}` : "No memoisation → identical subproblems are recomputed."}`, "push");
    if (k <= 1) {
      stack.pop();
      step(steps, treeState(nodes, edges, stack), `Base case fib(${k}) = ${k}.`, "decision");
      return k;
    }
    if (memo && cache.has(k)) {
      stack.pop();
      step(steps, treeState(nodes, edges, stack), `Cache hit! fib(${k}) is already known = ${cache.get(k)} — O(1) instead of a whole subtree. ✅`, "accept");
      return cache.get(k) as number;
    }
    const a = rec(k - 1, depth + 1, myId);
    const b = rec(k - 2, depth + 1, myId);
    const value = a + b;
    if (memo) cache.set(k, value);
    stack.pop();
    step(steps, treeState(nodes, edges, stack, `fib(${k}) = ${value}`), `RETURN fib(${k}) = ${a} + ${b} = ${value}.`, "return");
    return value;
  };
  const result = rec(Math.max(1, Math.min(n, memo ? 12 : 6)), 0, null);
  step(steps, treeState(nodes, edges, [], `fib(${n}) = ${result}`), `fib(${n}) = ${result} using ${nodes.length} calls${memo ? " (memoised — linear)" : " (naive — exponential, notice the repeated f(k−2) subtrees)"}.`, "sorted");
  return steps;
}

function recursiveArray(values: number[]): Step[] {
  const steps: Step[] = [];
  const stack: { label: string; active?: boolean }[] = [];
  const rec = (i: number): number => {
    stack.push({ label: `sum(a, ${i})`, active: true });
    step(steps, { ...stackState(stack), array: { values: [...values], roles: { [i]: ["compare"] } } }, `Call sum from index ${i}: the subproblem shrinks by one each time.`, "push");
    if (i === values.length) {
      stack.pop();
      step(steps, { ...stackState(stack), array: { values: [...values] } }, `Base case: index == length → return 0 (the empty sum).`, "decision");
      return 0;
    }
    const rest = rec(i + 1);
    const total = values[i] + rest;
    stack.pop();
    step(steps, { ...stackState(stack, [total]), array: { values: [...values], roles: { [i]: ["sorted"] } } }, `a[${i}] (${values[i]}) + sum of the rest (${rest}) = ${total}.`, "return");
    return total;
  };
  const total = rec(0);
  step(steps, stackState([], [total], `sum = ${total}`), `Total = ${total}. Recursion depth = ${values.length + 1} → O(n) stack space.`, "sorted");
  return steps;
}

function nQueens(n: number): Step[] {
  const steps: Step[] = [];
  const size = Math.max(4, Math.min(8, n));
  const board: (string | number)[][] = Array.from({ length: size }, () => new Array(size).fill("·"));
  const queens: number[] = [];
  const boardState = (roles: Record<string, string> = {}, result = ""): VizState => ({
    kind: "table",
    table: { header: Array.from({ length: size }, (_, i) => i), rows: board.map((row, i) => ({ cells: row, role: roles[`r${i}`] })), rowLabels: Array.from({ length: size }, (_, i) => i) },
    result,
  });
  step(steps, boardState({}, "place queens one row at a time"), `N-Queens (n = ${size}): place one queen per row so that no two share a column or diagonal. Backtracking = recursion + undo.`, "info");
  let solutions = 0;
  const safe = (row: number, col: number) => queens.slice(0, row).every((c, r) => c !== col && Math.abs(c - col) !== Math.abs(r - row));
  const rec = (row: number) => {
    if (row === size) {
      solutions++;
      step(steps, boardState(Object.fromEntries(Array.from({ length: size }, (_, i) => [`r${i}`, "active"])), `solution #${solutions}`), `A complete valid arrangement — record it: ${queens.join(", ")}. ✅`, "accept");
      return;
    }
    for (let col = 0; col < size; col++) {
      if (safe(row, col)) {
        queens[row] = col;
        board[row][col] = "Q";
        step(steps, boardState({ [`r${row}`]: "active" }), `Row ${row}: try column ${col} — no conflict, place a queen and recurse to row ${row + 1}.`, "decision");
        rec(row + 1);
        board[row][col] = "·";
        queens[row] = -1;
        step(steps, boardState({}, "backtracking"), `Backtrack: remove the queen from row ${row}, column ${col} and try the next column. ↩️`, "delete");
      } else {
        queens[row] = col;
        board[row][col] = "✗";
        step(steps, boardState({ [`r${row}`]: "active" }), `Row ${row}, column ${col} is attacked (column or diagonal clash) → prune this branch.`, "reject");
        board[row][col] = "·";
        queens[row] = -1;
      }
    }
  };
  rec(0);
  step(steps, boardState({}, `${solutions} solution(s)`), `Found ${solutions} solution(s) for n = ${size}. Backtracking prunes impossible branches early — far better than ${Math.pow(size, size)} brute force.`, "sorted");
  return steps;
}

function mazeSolver(): Step[] {
  const steps: Step[] = [];
  const maze = [
    [1, 0, 1, 1, 1],
    [1, 1, 1, 0, 1],
    [0, 0, 1, 0, 1],
    [1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1],
  ];
  const view = (roles: Record<string, string> = {}, result = ""): VizState => ({
    kind: "table",
    table: { header: [0, 1, 2, 3, 4], rows: maze.map((row, i) => ({ cells: row.map((v) => (v ? " " : "█")), role: roles[`r${i}`] })), rowLabels: [0, 1, 2, 3, 4] },
    result,
  });
  const start: [number, number] = [0, 0];
  const end: [number, number] = [4, 4];
  const path: [number, number][] = [];
  const visited = new Set<string>();
  const rec = (r: number, c: number): boolean => {
    if (r < 0 || c < 0 || r >= 5 || c >= 5 || maze[r][c] === 0 || visited.has(`${r},${c}`)) {
      step(steps, view({}, "blocked"), `Cell (${r},${c}) is out of bounds, a wall, or already visited → dead end.`, "reject");
      return false;
    }
    visited.add(`${r},${c}`);
    path.push([r, c]);
    if (r === end[0] && c === end[1]) {
      step(steps, view(Object.fromEntries(path.map(([pr, pc]) => [`r${pr}`, "active"])), path.map(([a, b]) => `(${a},${b})`).join(" ")), `Reached the exit! Path length = ${path.length}. ✅`, "accept");
      return true;
    }
    step(steps, view({ [`r${r}`]: "active" }, `(${r},${c})`), `Visit (${r},${c}) — try moving right, down, left, up in that order.`, "decision");
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as [number, number][]) {
      if (rec(r + dr, c + dc)) return true;
    }
    path.pop();
    step(steps, view({}, "backtracking"), `No direction worked from (${r},${c}) → unmark and backtrack. ↩️`, "delete");
    return false;
  };
  step(steps, view({}, "start (0,0) → exit (4,4)"), `Rat in a maze: 1 = open, 0 = wall. Move from (0,0) to (4,4) using DFS + backtracking.`);
  const ok = rec(start[0], start[1]);
  step(steps, view(Object.fromEntries(path.map(([pr]) => [`r${pr}`, "active"])), ok ? path.map(([a, b]) => `(${a},${b})`).join(" ") : "no path"), ok ? `Path: ${path.map(([a, b]) => `(${a},${b})`).join(" → ")}` : "No path exists.", ok ? "sorted" : "reject");
  return steps;
}

function subsets(values: number[]): Step[] {
  const steps: Step[] = [];
  const out: number[][] = [];
  const current: number[] = [];
  const rec = (i: number) => {
    if (i === values.length) {
      out.push([...current]);
      step(steps, { ...stackState([{ label: `choose(${i})`, active: true }]), array: { values: [...values], labels: current.map(String) }, output: out.map((o) => `{${o.join(",")}}`), result: `{${current.join(", ")}}` }, `Leaf of the decision tree → record the subset {${current.join(", ")}}.`, "accept");
      return;
    }
    current.push(values[i]);
    step(steps, { ...stackState([{ label: `choose(${i})`, active: true }]), array: { values: [...values], roles: { [i]: ["sorted"] } }, output: out.map((o) => `{${o.join(",")}}`), result: `{${current.join(", ")}}` }, `INCLUDE a[${i}] = ${values[i]} → current set {${current.join(", ")}}.`, "decision");
    rec(i + 1);
    current.pop();
    step(steps, { ...stackState([{ label: `choose(${i})`, active: true }]), array: { values: [...values], roles: { [i]: ["delete"] } }, output: out.map((o) => `{${o.join(",")}}`), result: `{${current.join(", ")}}` }, `EXCLUDE a[${i}] = ${values[i]} → backtrack to {${current.join(", ")}}.`, "delete");
    rec(i + 1);
  };
  step(steps, { ...stackState([]), array: { values: [...values] } }, `Subsets of [${values.join(", ")}] — every element has two choices, so there are 2^n subsets.`, "info");
  rec(0);
  step(steps, { ...stackState([]), array: { values: [...values] }, output: out.map((o) => `{${o.join(",")}}`), result: `${out.length} subsets` }, `${out.length} subsets: ${out.map((o) => `{${o.join(",")}}`).join(" ")}. Time O(2^n · n).`, "sorted");
  return steps;
}

function permutations(values: number[]): Step[] {
  const steps: Step[] = [];
  const out: number[][] = [];
  const rec = (remaining: number[], current: number[]) => {
    if (!remaining.length) {
      out.push([...current]);
      step(steps, { ...stackState([{ label: `perm(${current.length})`, active: true }]), array: { values: [...current] }, output: out.map((p) => p.join("")), result: current.join("") }, `Complete permutation → ${current.join(" ")}.`, "accept");
      return;
    }
    for (let i = 0; i < remaining.length; i++) {
      const next = [...remaining.slice(0, i), ...remaining.slice(i + 1)];
      current.push(remaining[i]);
      step(steps, { ...stackState([{ label: `perm(${current.length})`, active: true }]), array: { values: [...current], roles: { [current.length - 1]: ["sorted"] } }, output: out.map((p) => p.join("")) }, `Fix ${remaining[i]} in position ${current.length - 1}; remaining = [${next.join(", ") || "∅"}].`, "decision");
      rec(next, current);
      current.pop();
      step(steps, { ...stackState([{ label: `perm(${current.length})`, active: true }]), array: { values: [...current] }, output: out.map((p) => p.join("")) }, `Unfix ${remaining[i]} and try the next candidate. ↩️`, "delete");
    }
  };
  step(steps, { ...stackState([]), array: { values: [...values] } }, `Permutations of [${values.join(", ")}] — n! orderings.`, "info");
  rec([...values], []);
  step(steps, { ...stackState([]), array: { values: [...values] }, output: out.map((p) => p.join("")), result: `${out.length} permutations` }, `${out.length} permutations of ${values.length} elements (n! = ${out.length}).`, "sorted");
  return steps;
}

const GUARD = (msg: string): Step[] => [snapshot(stackState([]), msg, "info")];

export const RECURSION_ALGORITHMS: AlgorithmDef[] = [
  {
    id: "rec-factorial",
    title: "Factorial (Call Stack)",
    kind: "recursion",
    category: "recursion",
    defaultInput: { n: 5 },
    build: (i) => factorial(Number(i.n ?? 5)),
    run: (i) => {
      let f = 1;
      for (let k = 2; k <= Math.max(0, Number(i.n ?? 5)); k++) f *= k;
      return { output: `factorial = ${f}` };
    },
    pseudocode: ["fact(n):", "  if n <= 1: return 1        // base case", "  return n * fact(n-1)      // recursive case"],
  },
  {
    id: "rec-fib-naive",
    title: "Fibonacci (Naive Tree)",
    kind: "recursion",
    category: "recursion",
    defaultInput: { n: 5 },
    build: (i) => fibonacci(Number(i.n ?? 5), false),
    run: (i) => {
      const n = Math.min(25, Number(i.n ?? 5));
      const f = (k: number): number => (k <= 1 ? k : f(k - 1) + f(k - 2));
      return { output: `fib(${n}) = ${f(n)}` };
    },
    pseudocode: ["fib(n):", "  if n <= 1: return n", "  return fib(n-1) + fib(n-2)   // O(2^n) — overlapping subproblems"],
  },
  {
    id: "rec-fib-memo",
    title: "Fibonacci (Memoised)",
    kind: "recursion",
    category: "dynamic-programming",
    defaultInput: { n: 8 },
    build: (i) => fibonacci(Number(i.n ?? 8), true),
    run: (i) => {
      const n = Math.max(1, Number(i.n ?? 8));
      const memo: number[] = [0, 1];
      for (let k = 2; k <= n; k++) memo[k] = memo[k - 1] + memo[k - 2];
      return { output: `fib(${n}) = ${memo[n]}`, detail: "memoised → O(n)" };
    },
    pseudocode: ["memo = {}", "fib(n):", "  if n in memo: return memo[n]", "  if n <= 1: return n", "  memo[n] = fib(n-1) + fib(n-2)", "  return memo[n]"],
  },
  {
    id: "rec-array-sum",
    title: "Recursive Array Sum",
    kind: "recursion",
    category: "recursion",
    defaultInput: { values: [3, 7, 2, 9, 4] },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return v.length && v.length <= 10 ? recursiveArray(v) : GUARD("Use 1–10 numbers.");
    },
    pseudocode: ["sum(a, i):", "  if i == n: return 0", "  return a[i] + sum(a, i+1)"],
  },
  {
    id: "back-nqueens",
    title: "N-Queens",
    kind: "table",
    category: "backtracking",
    defaultInput: { n: 4 },
    build: (i) => nQueens(Number(i.n ?? 4)),
    run: (i) => {
      const size = Math.max(4, Math.min(8, Number(i.n ?? 4)));
      const queens: number[] = [];
      let count = 0;
      const safe = (row: number, col: number) => queens.slice(0, row).every((c, r) => c !== col && Math.abs(c - col) !== Math.abs(r - row));
      const rec = (row: number) => {
        if (row === size) return count++;
        for (let col = 0; col < size; col++) if (safe(row, col)) {
          queens[row] = col;
          rec(row + 1);
        }
      };
      rec(0);
      return { output: `${count} solution(s) for n = ${size}` };
    },
    pseudocode: ["solve(row):", "  if row == n: record solution", "  for col in 0..n-1:", "    if safe(row, col): place queen; solve(row+1); remove queen"],
  },
  {
    id: "back-maze",
    title: "Rat in a Maze",
    kind: "table",
    category: "backtracking",
    defaultInput: {},
    build: () => mazeSolver(),
    pseudocode: ["solve(r, c):", "  if out of bounds or wall or visited: return false", "  if (r,c) is the exit: return true", "  mark visited", "  try right, down, left, up", "  unmark and return false   // backtrack"],
  },
  {
    id: "back-subsets",
    title: "Subsets (Power Set)",
    kind: "recursion",
    category: "backtracking",
    defaultInput: { values: [1, 2, 3] },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return v.length && v.length <= 4 ? subsets(v) : GUARD("Use 1–4 elements (2^n grows fast).");
    },
    run: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite).slice(0, 12);
      const out: number[][] = [];
      const rec = (idx: number, cur: number[]) => {
        if (idx === v.length) return out.push([...cur]);
        rec(idx + 1, [...cur, v[idx]]);
        rec(idx + 1, cur);
      };
      rec(0, []);
      return { output: out.map((o) => `{${o.join(",")}}`).join(" "), detail: `${out.length} subsets` };
    },
    pseudocode: ["subsets(i):", "  if i == n: record current subset", "  include a[i]; subsets(i+1)", "  exclude a[i]; subsets(i+1)"],
  },
  {
    id: "back-permutations",
    title: "Permutations",
    kind: "recursion",
    category: "backtracking",
    defaultInput: { values: [1, 2, 3] },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return v.length && v.length <= 4 ? permutations(v) : GUARD("Use 1–4 elements (n! grows fast).");
    },
    run: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite).slice(0, 8);
      const out: number[][] = [];
      const rec = (rem: number[], cur: number[]) => {
        if (!rem.length) return out.push([...cur]);
        rem.forEach((x, idx) => rec([...rem.slice(0, idx), ...rem.slice(idx + 1)], [...cur, x]));
      };
      rec(v, []);
      return { output: out.map((o) => o.join("")).join(" "), detail: `${out.length} permutations` };
    },
    pseudocode: ["perm(remaining, current):", "  if remaining empty: record current", "  for each x in remaining:", "    perm(remaining - x, current + x)"],
  },
  {
    id: "rec-tree-overview",
    title: "Recursion Tree & Stack",
    kind: "recursion",
    category: "recursion",
    defaultInput: { n: 4 },
    build: (i) => {
      const steps: Step[] = [];
      const nodes: { id: number; value: string; x: number; y: number; role?: string }[] = [];
      const edges: { from: number; to: number; role?: string }[] = [];
      let id = 0;
      const rec = (k: number, depth: number, parent: number | null, x: number): number => {
        const my = id++;
        nodes.push({ id: my, value: `f(${k})`, x, y: depth, role: "active" });
        if (parent !== null) edges.push({ from: parent, to: my });
        step(steps, treeState(nodes, edges, [{ label: `f(${k})`, active: true }]), `Push f(${k}) — the tree node and the stack frame are two views of the same recursion.`, "push");
        const a = k - 1 >= 0 ? rec(k - 1, depth + 1, my, x - 0.12) : 0;
        const b = k - 2 >= 0 ? rec(k - 2, depth + 1, my, x + 0.12) : 0;
        step(steps, treeState(nodes, edges, [], `f(${k}) = ${a + b}`), `Return f(${k}) = ${a + b} — the frame pops, and the tree node turns black.`, "return");
        return a + b;
      };
      rec(Math.max(1, Math.min(Number(i.n ?? 4), 5)), 0, null, 0.5);
      step(steps, treeState(nodes, edges, [], "recursion tree"), `The recursion tree shows every subproblem; the call stack shows the current path. Tree size = work done.`, "sorted");
      return steps;
    },
    pseudocode: ["every recursive call = a node in the recursion tree", "the current path from root to a node = the call stack", "count the nodes to get the time complexity"],
  },
];

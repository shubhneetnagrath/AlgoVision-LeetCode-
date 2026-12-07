import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const step = (steps: Step[], state: VizState, msg: string, event: Step["event"] = "info", line?: number) => steps.push(snapshot(state, msg, event, line));

function heapState(a: number[], kind: "min" | "max", roles: Record<number, string> = {}, note = ""): VizState {
  const nodes: { id: number; value: number; x: number; y: number; role?: string }[] = [];
  const edges: { from: number; to: number; role?: string }[] = [];
  a.forEach((v, i) => {
    const level = Math.floor(Math.log2(i + 1));
    const pos = i + 1 - Math.pow(2, level);
    const span = Math.pow(2, level);
    nodes.push({ id: i, value: v, x: (pos + 0.5) / span, y: level, role: roles[i] });
    if (i > 0) edges.push({ from: (i - 1) >> 1, to: i, role: roles[i] });
  });
  return {
    kind: "tree",
    tree: { nodes, edges },
    array: { values: [...a], roles: Object.fromEntries(Object.entries(roles).map(([k, v]) => [Number(k), [v]])) },
    meta: { heapType: kind, note },
  };
}

const parent = (i: number) => (i - 1) >> 1;

function heapInsert(values: number[], input: RunInput, kind: "min" | "max"): Step[] {
  const steps: Step[] = [];
  const a: number[] = [];
  const newVal = Number(input.target ?? 3);
  step(steps, heapState(a, kind, {}, "empty heap"), `${kind === "min" ? "Min" : "Max"}-heap: a complete binary tree stored in an array — parent of i is (i-1)/2, children are 2i+1 and 2i+2.`, "info");
  for (const v of values) {
    a.push(v);
    step(steps, heapState(a, kind, { [a.length - 1]: "new" }), `push(${v}) at the end (index ${a.length - 1}) — keeps the tree complete.`, "push");
    let i = a.length - 1;
    while (i > 0) {
      const p = parent(i);
      const shouldSwap = kind === "min" ? a[i] < a[p] : a[i] > a[p];
      step(steps, heapState(a, kind, { [i]: "active", [p]: "compare" }), `Compare child a[${i}]=${a[i]} with parent a[${p}]=${a[p]} — ${kind === "min" ? "smaller" : "larger"} value must rise.`, "compare");
      if (!shouldSwap) break;
      [a[i], a[p]] = [a[p], a[i]];
      step(steps, heapState(a, kind, { [i]: "swap", [p]: "swap" }), `Swap → ${v} bubbles up (sift-up / up-heap).`, "swap");
      i = p;
    }
  }
  step(steps, heapState(a, kind, {}, `heap: [${a.join(", ")}]`), `Heap property restored. Insertion is O(log n) — at most one swap per level.`, "sorted");
  a.push(newVal);
  step(steps, heapState(a, kind, { [a.length - 1]: "new" }), `Now insert ${newVal}: place at the end and sift up.`, "push");
  let i = a.length - 1;
  while (i > 0) {
    const p = parent(i);
    if (kind === "min" ? a[i] < a[p] : a[i] > a[p]) {
      [a[i], a[p]] = [a[p], a[i]];
      step(steps, heapState(a, kind, { [i]: "swap", [p]: "swap" }), `Swap a[${i}] ↔ a[${p}].`, "swap");
      i = p;
    } else {
      step(steps, heapState(a, kind, { [i]: "active", [p]: "compare" }), `Heap property satisfied — stop.`, "compare");
      break;
    }
  }
  step(steps, heapState(a, kind, {}, `heap: [${a.join(", ")}]`), `Array = [${a.join(", ")}]. Note index 0 is always the ${kind === "min" ? "minimum" : "maximum"} — that is why extract is O(1) + O(log n) sift-down.`, "sorted");
  return steps;
}

function heapDelete(values: number[], kind: "min" | "max"): Step[] {
  const steps: Step[] = [];
  const a = [...values];
  if (!a.length) return [snapshot(heapState([], kind), "Build a heap first.", "info")];
  step(steps, heapState(a, kind, { 0: "active" }), `extract${kind === "min" ? "Min" : "Max"}() → the root ${a[0]} is the ${kind === "min" ? "smallest" : "largest"} element.`, "visit");
  const root = a[0];
  a[0] = a[a.length - 1];
  a.length -= 1;
  step(steps, heapState(a, kind, { 0: "new" }), `Move the last element (${a[0]}) to the root to keep the tree complete, then sift down.`, "update");
  let i = 0;
  for (;;) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let best = i;
    if (l < a.length && (kind === "min" ? a[l] < a[best] : a[l] > a[best])) best = l;
    if (r < a.length && (kind === "min" ? a[r] < a[best] : a[r] > a[best])) best = r;
    if (best === i) {
      step(steps, heapState(a, kind, { [i]: "sorted" }), `Node ${a[i]} is already in place — stop sifting.`, "sorted");
      break;
    }
    step(steps, heapState(a, kind, { [i]: "compare", [best]: "active" }), `Pick the ${kind === "min" ? "smaller" : "larger"} child a[${best}]=${a[best]} and swap.`, "compare");
    [a[i], a[best]] = [a[best], a[i]];
    step(steps, heapState(a, kind, { [i]: "swap", [best]: "swap" }), `Swap → continue sifting down.`, "swap");
    i = best;
  }
  step(steps, heapState(a, kind, {}, `heap: [${a.join(", ")}]`), `Removed ${root}. Heap: [${a.join(", ")}] — root is now ${a[0]}.`, "delete");
  return steps;
}

function heapify(values: number[]): Step[] {
  const steps: Step[] = [];
  const a = [...values];
  step(steps, heapState(a, "max", {}), `buildMaxHeap in O(n): heapify from the last internal node (index ${Math.floor(a.length / 2) - 1}) down to 0.`, "info");
  const sift = (i: number, size: number) => {
    for (;;) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let best = i;
      if (l < size && a[l] > a[best]) best = l;
      if (r < size && a[r] > a[best]) best = r;
      if (best === i) return;
      step(steps, heapState(a, "max", { [i]: "compare", [best]: "active" }), `heapify(${i}): swap a[${i}]=${a[i]} with child a[${best}]=${a[best]}.`, "compare");
      [a[i], a[best]] = [a[best], a[i]];
      i = best;
    }
  };
  for (let i = (a.length >> 1) - 1; i >= 0; i--) sift(i, a.length);
  step(steps, heapState(a, "max", {}, `max heap: [${a.join(", ")}]`), `Max heap built: [${a.join(", ")}]. Contrary to intuition this is O(n), not O(n log n).`, "sorted");
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    step(steps, heapState(a.slice(0, end), "max", { 0: "new" }), `Swap the max ${a[end]} to index ${end} — that position is now final (heap sort).`, "swap");
    sift(0, end);
  }
  const done: Record<number, string> = {};
  a.forEach((_, idx) => (done[idx] = "sorted"));
  step(steps, heapState(a, "max", done, `sorted: [${a.join(", ")}]`), `Heap sort complete: [${a.join(", ")}] — O(n log n) time, O(1) extra space.`, "sorted");
  return steps;
}

/* --------------------------------- Trie --------------------------------- */

interface TrieNode {
  id: number;
  char: string;
  children: Map<string, number>;
  isEnd: boolean;
}

function trieState(nodes: TrieNode[], roles: Record<number, string>, depth: Record<number, number>, pos: Record<number, number>, result = ""): VizState {
  const out: { id: number; value: string; x: number; y: number; role?: string }[] = [];
  const edges: { from: number; to: number; role?: string }[] = [];
  for (const n of nodes) {
    out.push({ id: n.id, value: n.char, x: pos[n.id] ?? 0.5, y: depth[n.id] ?? 0, role: roles[n.id] });
    for (const [, child] of n.children) edges.push({ from: n.id, to: child, role: roles[child] });
  }
  return { kind: "tree", tree: { nodes: out, edges }, result };
}

function buildTrie(words: string[], roles: Record<number, string>, depth: Record<number, number>, pos: Record<number, number>) {
  const nodes: TrieNode[] = [{ id: 0, char: "•", children: new Map(), isEnd: false }];
  depth[0] = 0;
  pos[0] = 0.5;
  for (const word of words) {
    let cur = 0;
    for (const ch of word) {
      if (!nodes[cur].children.has(ch)) {
        const id = nodes.length;
        nodes.push({ id, char: ch, children: new Map(), isEnd: false });
        nodes[cur].children.set(ch, id);
        depth[id] = depth[cur] + 1;
        pos[id] = 0.1 + (id % 8) * 0.11;
      }
      cur = nodes[cur].children.get(ch) as number;
    }
    nodes[cur].isEnd = true;
  }
  return nodes;
}

function trieOps(words: string[], mode: "insert" | "search" | "prefix"): Step[] {
  const steps: Step[] = [];
  const depth: Record<number, number> = {};
  const pos: Record<number, number> = {};
  const word = words[0] ?? "cat";
  if (mode === "insert") {
    const nodes = buildTrie([word], {}, depth, pos);
    let cur = 0;
    const roles: Record<number, string> = {};
    step(steps, trieState(nodes, roles, depth, pos), `Insert "${word}" into a trie (prefix tree) — one level per character.`, "info");
    for (const ch of word) {
      const next = nodes[cur].children.get(ch);
      roles[next as number] = "new";
      cur = next as number;
      step(steps, trieState(nodes, roles, depth, pos), `'${ch}' ${next ? "already exists → reuse the shared branch (this is how tries save space)" : "→ create a new node"}.`, "insert");
    }
    const all = buildTrie(words, {}, depth, pos);
    step(steps, trieState(all, {}, depth, pos, words.join(", ")), `Inserted ${words.length} words sharing prefixes. Total nodes = ${all.length} vs ${words.join("").length} characters stored separately.`, "sorted");
    return steps;
  }
  const nodes = buildTrie(words, {}, depth, pos);
  step(steps, trieState(nodes, {}, depth, pos), `${mode === "search" ? `Search "${word}"` : `Prefix search "${word}"`} in a trie holding ${words.join(", ")}.`, "info");
  let cur = 0;
  const roles: Record<number, string> = {};
  for (const ch of word) {
    const next = nodes[cur].children.get(ch);
    if (next === undefined) {
      roles[cur] = "delete";
      step(steps, trieState(nodes, roles, depth, pos), `'${ch}' has no edge from here → "${word}" is not ${mode === "search" ? "present" : "a prefix"}. ❌`, "reject");
      return steps;
    }
    roles[next] = "active";
    cur = next;
    step(steps, trieState(nodes, roles, depth, pos), `Follow the '${ch}' edge → node ${cur}.`, "traverse");
  }
  if (mode === "search") {
    step(steps, trieState(nodes, roles, depth, pos, nodes[cur].isEnd ? "found" : "not a complete word"), `End of the word: isEnd flag = ${nodes[cur].isEnd ? "true ✅" : "false — the path exists but it is only a prefix of another word"}.`, nodes[cur].isEnd ? "accept" : "reject");
  } else {
    let count = 0;
    const collect = (id: number) => {
      if (nodes[id].isEnd) count++;
      nodes[id].children.forEach((child) => collect(child));
    };
    collect(cur);
    step(steps, trieState(nodes, roles, depth, pos, `${count} match(es)`), `Prefix "${word}" matches ${count} stored word(s) — autocomplete in O(length) regardless of dictionary size.`, "accept");
  }
  return steps;
}

const GUARD = (msg: string): Step[] => [snapshot({ kind: "tree", tree: { nodes: [], edges: [] } }, msg, "info")];

export const HEAP_ALGORITHMS: AlgorithmDef[] = [
  {
    id: "heap-min-insert",
    title: "Min Heap: Insert",
    kind: "tree",
    category: "heaps",
    defaultInput: { values: [10, 20, 15, 30, 40], target: 5 },
    build: (i) => heapInsert((i.values ?? []).filter(Number.isFinite), i, "min"),
    run: (i) => {
      const a: number[] = [];
      for (const v of i.values ?? []) {
        a.push(v);
        let idx = a.length - 1;
        while (idx > 0 && a[idx] < a[(idx - 1) >> 1]) {
          [a[idx], a[(idx - 1) >> 1]] = [a[(idx - 1) >> 1], a[idx]];
          idx = (idx - 1) >> 1;
        }
      }
      return { output: `[${a.join(", ")}]`, detail: `root (minimum) = ${a[0]}` };
    },
    pseudocode: ["push(x) at the end", "while i > 0 and a[i] < a[parent(i)]:", "  swap a[i], a[parent(i)]", "  i = parent(i)"],
  },
  {
    id: "heap-max-insert",
    title: "Max Heap: Insert",
    kind: "tree",
    category: "heaps",
    defaultInput: { values: [10, 20, 15, 30, 40], target: 45 },
    build: (i) => heapInsert((i.values ?? []).filter(Number.isFinite), i, "max"),
    run: (i) => {
      const a: number[] = [];
      for (const v of i.values ?? []) {
        a.push(v);
        let idx = a.length - 1;
        while (idx > 0 && a[idx] > a[(idx - 1) >> 1]) {
          [a[idx], a[(idx - 1) >> 1]] = [a[(idx - 1) >> 1], a[idx]];
          idx = (idx - 1) >> 1;
        }
      }
      return { output: `[${a.join(", ")}]`, detail: `root (maximum) = ${a[0]}` };
    },
    pseudocode: ["push(x) at the end", "while i > 0 and a[i] > a[parent(i)]:", "  swap; i = parent(i)"],
  },
  {
    id: "heap-delete",
    title: "Heap: Extract Root",
    kind: "tree",
    category: "heaps",
    defaultInput: { values: [5, 10, 15, 20, 30, 25] },
    build: (i) => heapDelete((i.values ?? []).filter(Number.isFinite), "min"),
    pseudocode: ["root = a[0]", "a[0] = a[n-1]; n--", "siftDown(0): swap with the smaller child until in place"],
  },
  {
    id: "heap-heapify",
    title: "Heapify & Heap Sort",
    kind: "tree",
    category: "heaps",
    defaultInput: { values: [9, 4, 7, 1, 8, 2, 6] },
    build: (i) => {
      const v = (i.values ?? []).filter(Number.isFinite);
      return v.length ? heapify(v) : GUARD("Enter numbers to heapify.");
    },
    run: (i) => {
      const a = [...(i.values ?? [])];
      const sift = (i: number, size: number) => {
        for (;;) {
          const l = 2 * i + 1;
          const r = 2 * i + 2;
          let best = i;
          if (l < size && a[l] > a[best]) best = l;
          if (r < size && a[r] > a[best]) best = r;
          if (best === i) return;
          [a[i], a[best]] = [a[best], a[i]];
          i = best;
        }
      };
      for (let i = (a.length >> 1) - 1; i >= 0; i--) sift(i, a.length);
      for (let end = a.length - 1; end > 0; end--) {
        [a[0], a[end]] = [a[end], a[0]];
        sift(0, end);
      }
      return { output: `[${a.join(", ")}]` };
    },
    pseudocode: ["for i from n/2-1 down to 0: siftDown(i)", "for end from n-1 down to 1:", "  swap a[0], a[end]", "  siftDown(0, end)"],
  },
  {
    id: "trie-insert",
    title: "Trie: Insert",
    kind: "tree",
    category: "tries",
    defaultInput: { text: "cat car card dog" },
    build: (i) => {
      const words = (i.text ?? "cat car").split(/\s+/).filter(Boolean).slice(0, 6);
      return words.length ? trieOps(words, "insert") : GUARD("Enter space-separated words.");
    },
    run: (i) => {
      const words = (i.text ?? "cat car").split(/\s+/).filter(Boolean);
      const set = new Set<string>();
      let nodes = 1;
      for (const w of words) {
        let cur = "";
        for (const ch of w) {
          cur += ch;
          if (!set.has(cur)) {
            set.add(cur);
            nodes++;
          }
        }
      }
      return { output: `${words.length} words → ${nodes} trie nodes (vs ${words.join("").length} raw characters)` };
    },
    pseudocode: ["node = root", "for ch in word:", "  if no edge ch: create child", "  node = child", "node.isEnd = true"],
  },
  {
    id: "trie-search",
    title: "Trie: Search Word",
    kind: "tree",
    category: "tries",
    defaultInput: { text: "cat car card dog", target: 0 },
    build: (i) => {
      const words = (i.text ?? "cat car").split(/\s+/).filter(Boolean).slice(0, 6);
      const search = (i.text ?? "").split(/\s+/).filter(Boolean)[0] ?? "cat";
      return words.length ? trieOps(words, "search") : GUARD("Enter space-separated words.");
    },
    pseudocode: ["node = root", "for ch in word:", "  if no edge ch: return false", "  node = child", "return node.isEnd"],
  },
  {
    id: "trie-prefix",
    title: "Trie: Prefix Search",
    kind: "tree",
    category: "tries",
    defaultInput: { text: "cat car card dog dawn" },
    build: (i) => {
      const words = (i.text ?? "cat car").split(/\s+/).filter(Boolean).slice(0, 6);
      return words.length ? trieOps(words, "prefix") : GUARD("Enter space-separated words.");
    },
    pseudocode: ["node = root", "for ch in prefix:", "  if no edge ch: return []", "  node = child", "collect all isEnd nodes below node"],
  },
];

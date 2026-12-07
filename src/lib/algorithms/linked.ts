import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

interface Node {
  value: number;
  next: number | null;
  prev: number | null;
  active?: boolean;
}

type ListVizState = VizState & { list: { nodes: Node[]; head: number | null; variant: "singly" | "doubly" | "circular" } };

function stateOf(nodes: Node[], head: number | null, variant: "singly" | "doubly" | "circular", msg = ""): ListVizState {
  return { kind: "list", list: { nodes: nodes.map((n) => ({ ...n })), head, variant }, result: msg };
}

function pushStep(steps: Step[], state: VizState, message: string, event: Step["event"] = "info", line?: number) {
  steps.push(snapshot(state, message, event, line));
}

function chain(nodes: Node[], head: number | null, limit = 40): number[] {
  const out: number[] = [];
  if (head === null) return out;
  let cur: number | null = head;
  let guard = 0;
  while (cur !== null && guard++ < limit) {
    out.push(cur);
    cur = nodes[cur].next;
    if (variantCircular && cur === head) break;
  }
  return out;
}
let variantCircular = false;

const render = (nodes: Node[], head: number | null, variant: "singly" | "doubly" | "circular") => {
  variantCircular = variant === "circular";
  return chain(nodes, head);
};

function findTail(nodes: Node[], head: number | null): number | null {
  if (head === null) return null;
  let cur = head;
  let guard = 0;
  while (nodes[cur].next !== null && guard++ < 40) cur = nodes[cur].next as number;
  return cur;
}

function insertOp(values: number[], where: "head" | "tail" | "index", variant: "singly" | "doubly" | "circular", value: number, index: number): Step[] {
  const steps: Step[] = [];
  const nodes: Node[] = values.map((v, i) => ({ value: v, next: i + 1 < values.length ? i + 1 : variant === "circular" ? 0 : null, prev: variant === "doubly" && i - 1 >= 0 ? i - 1 : null }));
  const head = values.length ? 0 : null;
  const tail = findTail(nodes, head);
  let state = stateOf(nodes, head, variant);
  pushStep(steps, state, `${variant === "singly" ? "Singly" : variant === "doubly" ? "Doubly" : "Circular"} linked list: ${values.join(" → ")}${variant === "circular" ? " → (back to head)" : " → null"}.`, "info");

  const newNode: Node = { value, next: null, prev: null };
  nodes.push(newNode);
  const newIdx = nodes.length - 1;
  state = stateOf(nodes, head, variant);
  state.list.nodes[newIdx].active = true;
  pushStep(steps, state, `Allocate a new node with value ${value} (O(1) — no shifting like arrays).`, "insert");

  if (where === "head" || (where === "index" && index <= 0)) {
    nodes[newIdx].next = head;
    if (variant === "doubly" && head !== null) nodes[head].prev = newIdx;
    if (variant === "circular" && tail !== null) nodes[tail].next = newIdx;
    state = stateOf(nodes, newIdx, variant);
    state.list.nodes[newIdx].active = true;
    pushStep(steps, state, "Point new node's next at the old head, then move head. Insertion at head = O(1).", "pointer");
  } else if (where === "tail" || (where === "index" && index >= values.length)) {
    if (tail !== null) {
      nodes[tail].next = newIdx;
      if (variant === "doubly") nodes[newIdx].prev = tail;
      if (variant === "circular") nodes[newIdx].next = head;
    }
    state = stateOf(nodes, head === null ? newIdx : head, variant);
    state.list.nodes[newIdx].active = true;
    pushStep(steps, state, "Link tail.next to the new node. Requires walking to the tail first → O(n) without a tail pointer.", "pointer");
  } else {
    let cur = head;
    for (let i = 0; i < index - 1 && cur !== null; i++) cur = nodes[cur].next;
    if (cur !== null) {
      nodes[newIdx].next = nodes[cur].next;
      nodes[cur].next = newIdx;
      if (variant === "doubly") {
        nodes[newIdx].prev = cur;
        if (nodes[newIdx].next !== null) nodes[nodes[newIdx].next as number].prev = newIdx;
      }
      state = stateOf(nodes, head, variant);
      state.list.nodes[newIdx].active = true;
      state.list.nodes[cur].active = true;
      pushStep(steps, state, `Walk to index ${index - 1}, splice new node in: O(n) traversal + O(1) relink.`, "pointer");
    }
  }
  const order = render(nodes, head === null ? newIdx : where === "head" || (where === "index" && index <= 0) ? newIdx : head, variant);
  state = stateOf(nodes, where === "head" || (where === "index" && index <= 0) ? newIdx : head === null ? newIdx : head, variant, order.map((i) => nodes[i].value).join(" → "));
  pushStep(steps, state, `Final list: ${order.map((i) => nodes[i].value).join(" → ")}${variant === "circular" ? " → head" : " → null"}`, "insert");
  return steps;
}

function deleteOp(values: number[], variant: "singly" | "doubly" | "circular", target: number): Step[] {
  const steps: Step[] = [];
  const nodes: Node[] = values.map((v, i) => ({ value: v, next: i + 1 < values.length ? i + 1 : variant === "circular" ? 0 : null, prev: null }));
  let head = values.length ? 0 : null;
  let state = stateOf(nodes, head, variant);
  pushStep(steps, state, `Delete the first node holding ${target}. Linked lists unlink — they never shift elements.`, "info");
  let prev: number | null = null;
  let cur = head;
  let found: number | null = null;
  let guard = 0;
  while (cur !== null && guard++ < 40) {
    state = stateOf(nodes, head, variant);
    state.list.nodes[cur].active = true;
    if (prev !== null) state.list.nodes[prev].active = true;
    pushStep(steps, state, `Visit node ${nodes[cur].value} ${nodes[cur].value === target ? "→ match! 🎯" : "→ keep walking"}.`, nodes[cur].value === target ? "accept" : "visit");
    if (nodes[cur].value === target) {
      found = cur;
      break;
    }
    prev = cur;
    cur = nodes[cur].next;
  }
  if (found === null) {
    pushStep(steps, stateOf(nodes, head, variant), `${target} is not in the list.`, "reject");
    return steps;
  }
  const nextNode = nodes[found].next;
  if (prev === null) head = nextNode;
  else nodes[prev].next = nextNode;
  if (variant === "doubly" && nextNode !== null) nodes[nextNode].prev = prev;
  if (variant === "circular") {
    const tail = findTail(nodes, head);
    if (tail !== null) nodes[tail].next = head;
  }
  state = stateOf(nodes, head, variant);
  pushStep(steps, state, "Relink previous node (or head) around the deleted node — O(1) once located.", "delete");
  const order = render(nodes, head, variant);
  state = stateOf(nodes, head, variant, order.map((i) => nodes[i].value).join(" → "));
  pushStep(steps, state, `Result: ${order.map((i) => nodes[i].value).join(" → ")}${variant === "circular" ? " → head" : " → null"} (memory freed by GC).`, "delete");
  return steps;
}

function searchOp(values: number[], variant: "singly" | "doubly" | "circular", target: number): Step[] {
  const steps: Step[] = [];
  const nodes: Node[] = values.map((v, i) => ({ value: v, next: i + 1 < values.length ? i + 1 : variant === "circular" ? 0 : null, prev: null }));
  const head = values.length ? 0 : null;
  let state = stateOf(nodes, head, variant);
  pushStep(steps, state, `Search for ${target}. Linked lists have O(n) search — no random access, no binary search.`, "info");
  let cur = head;
  let pos = 0;
  while (cur !== null && pos < 40) {
    state = stateOf(nodes, head, variant);
    state.list.nodes[cur].active = true;
    const hit = nodes[cur].value === target;
    pushStep(steps, state, `Position ${pos}: node value ${nodes[cur].value} ${hit ? "= target ✅" : "≠ target"}.`, hit ? "accept" : "compare");
    if (hit) {
      pushStep(steps, stateOf(nodes, head, variant, `found at position ${pos}`), `Found ${target} at position ${pos} after ${pos + 1} hops.`, "accept");
      return steps;
    }
    if (variant === "circular" && nodes[cur].next === head) break;
    cur = nodes[cur].next;
    pos++;
  }
  pushStep(steps, stateOf(nodes, head, variant, "not found"), `${target} not found (reached ${variant === "circular" ? "the head again" : "null"}).`, "reject");
  return steps;
}

function reverseOp(values: number[], variant: "singly" | "doubly"): Step[] {
  const steps: Step[] = [];
  const nodes: Node[] = values.map((v, i) => ({ value: v, next: i + 1 < values.length ? i + 1 : null, prev: null }));
  let head = values.length ? 0 : null;
  let state = stateOf(nodes, head, variant);
  pushStep(steps, state, "Reverse with three pointers: prev, curr, next — O(n) time, O(1) space.", "info");
  let prev: number | null = null;
  let cur = head;
  let guard = 0;
  while (cur !== null && guard++ < 40) {
    const next = nodes[cur].next;
    nodes[cur].next = prev;
    if (variant === "doubly") nodes[cur].prev = next;
    state = stateOf(nodes, cur, variant);
    state.list.nodes[cur].active = true;
    pushStep(steps, state, `Reverse curr.next to point at prev (node ${nodes[cur].value}), then advance prev/curr.`, "pointer");
    prev = cur;
    cur = next;
  }
  head = prev;
  const order = render(nodes, head, variant);
  state = stateOf(nodes, head, variant, order.map((i) => nodes[i].value).join(" → "));
  pushStep(steps, state, `Reversed: ${order.map((i) => nodes[i].value).join(" → ")} → null. head is now ${nodes[head ?? 0]?.value}.`, "sorted");
  return steps;
}

function traverseOp(values: number[], variant: "singly" | "doubly" | "circular"): Step[] {
  const steps: Step[] = [];
  const nodes: Node[] = values.map((v, i) => ({ value: v, next: i + 1 < values.length ? i + 1 : variant === "circular" ? 0 : null, prev: variant === "doubly" ? (i - 1 >= 0 ? i - 1 : null) : null }));
  const head = values.length ? 0 : null;
  let state = stateOf(nodes, head, variant);
  pushStep(steps, state, `Traversing a ${variant} linked list from head, following next pointers.`, "info");
  let cur = head;
  const seen: number[] = [];
  let guard = 0;
  while (cur !== null && guard++ < 40) {
    state = stateOf(nodes, head, variant);
    state.list.nodes[cur].active = true;
    seen.push(nodes[cur].value);
    state.result = seen.join(" → ");
    pushStep(steps, state, `Read node value ${nodes[cur].value}. Visited so far: ${seen.join(" → ")}.`, "traverse");
    const next = nodes[cur].next;
    if (variant === "circular" && next === head) {
      pushStep(steps, stateOf(nodes, head, variant, seen.join(" → ")), "next of the last node points back to the head — stop here to avoid an infinite loop.", "info");
      break;
    }
    cur = next;
  }
  if (variant === "doubly" && nodes.length) {
    let t = findTail(nodes, head);
    const back: number[] = [];
    while (t !== null && back.length < 20) {
      state = stateOf(nodes, head, variant);
      state.list.nodes[t].active = true;
      back.push(nodes[t].value);
      state.result = `forward: ${seen.join(" → ")} | backward: ${back.join(" → ")}`;
      pushStep(steps, state, `Doubly list: walk backwards with prev → ${nodes[t].value}.`, "traverse");
      t = nodes[t].prev;
    }
  }
  pushStep(steps, stateOf(nodes, head, variant, seen.join(" → ")), `Traversal complete: ${seen.join(" → ")}`, "traverse");
  return steps;
}

const PSEUDO_INSERT = ["newNode = Node(value)", "newNode.next = head", "head = newNode        // O(1)"];
const listDef = (id: string, title: string, fn: (v: number[], input: RunInput) => Step[], defaults: RunInput, variant: "singly" | "doubly" | "circular", pseudocode?: string[]): AlgorithmDef => ({
  id,
  title,
  kind: "list",
  category: "linked-lists",
  defaultInput: defaults,
  build: (input) => {
    const values = (input.values ?? []).filter(Number.isFinite);
    if (!values.length) return [snapshot(stateOf([], null, variant), "Add nodes first — an empty list has nothing to visualise.", "info")];
    if (values.length > 12) return [snapshot(stateOf([], null, variant), "Keep the list at 12 nodes or fewer for a readable animation.", "info")];
    return fn(values, input);
  },
  pseudocode,
});

export const LINKED_ALGORITHMS: AlgorithmDef[] = [
  listDef("list-insert-head", "Insert at Head", (v, i) => insertOp(v, "head", "singly", Number(i.target ?? 99), 0), { values: [7, 14, 21, 28], target: 99 }, "singly", PSEUDO_INSERT),
  listDef("list-insert-tail", "Insert at Tail", (v, i) => insertOp(v, "tail", "singly", Number(i.target ?? 99), 0), { values: [7, 14, 21, 28], target: 99 }, "singly", ["cur = head", "while cur.next != null: cur = cur.next", "cur.next = newNode"]),
  listDef("list-insert-index", "Insert at Index", (v, i) => insertOp(v, "index", "singly", Number(i.target ?? 99), Number(i.n ?? 2)), { values: [7, 14, 21, 28], target: 99, n: 2 }, "singly", ["cur = head", "for i in 0..index-2: cur = cur.next", "newNode.next = cur.next", "cur.next = newNode"]),
  listDef("list-delete", "Delete a Node", (v, i) => deleteOp(v, "singly", Number(i.target ?? 21)), { values: [7, 14, 21, 28, 35], target: 21 }, "singly", ["prev = null; cur = head", "while cur != null and cur.value != target:", "  prev = cur; cur = cur.next", "if prev == null: head = cur.next", "else: prev.next = cur.next"]),
  listDef("list-search", "Search a List", (v, i) => searchOp(v, "singly", Number(i.target ?? 28)), { values: [7, 14, 21, 28, 35], target: 28 }, "singly", ["cur = head", "while cur != null:", "  if cur.value == target: return cur", "  cur = cur.next", "return null"]),
  listDef("list-reverse", "Reverse a List", (v) => reverseOp(v, "singly"), { values: [1, 2, 3, 4, 5] }, "singly", ["prev = null; cur = head", "while cur != null:", "  next = cur.next", "  cur.next = prev", "  prev = cur; cur = next", "head = prev"]),
  listDef("list-traverse", "Traverse a Singly List", (v) => traverseOp(v, "singly"), { values: [5, 10, 15, 20, 25] }, "singly", ["cur = head", "while cur != null:", "  visit(cur.value)", "  cur = cur.next"]),
  listDef("list-doubly", "Doubly Linked List", (v, i) => traverseOp(v, "doubly"), { values: [5, 10, 15, 20] }, "doubly", ["each node stores prev and next", "insert / delete at both ends in O(1) with head + tail pointers"]),
  listDef("list-doubly-insert", "Doubly List Insert", (v, i) => insertOp(v, "index", "doubly", Number(i.target ?? 42), Number(i.n ?? 2)), { values: [5, 10, 15, 20], target: 42, n: 2 }, "doubly", ["newNode.prev = cur; newNode.next = cur.next", "cur.next.prev = newNode", "cur.next = newNode"]),
  listDef("list-circular", "Circular Linked List", (v) => traverseOp(v, "circular"), { values: [5, 10, 15, 20] }, "circular", ["tail.next = head", "stop when cur == head again (round-robin scheduling)"]),
  listDef("list-circular-delete", "Circular Delete", (v, i) => deleteOp(v, "circular", Number(i.target ?? 15)), { values: [5, 10, 15, 20], target: 15 }, "circular", ["find prev of target", "prev.next = target.next", "if target == head: head = target.next; tail.next = head"]),
];

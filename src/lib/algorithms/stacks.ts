import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const stackState = (values: (string | number)[], caption?: string, meta?: Record<string, string | number>): VizState => ({
  kind: "stack",
  stack: { values: values.map((v) => ({ value: v })), caption },
  meta,
});
const queueState = (values: (string | number)[], variant: VizState["queue"] extends undefined ? never : "simple" | "circular" | "deque" | "priority", caption?: string, meta?: Record<string, string | number>): VizState => ({
  kind: "queue",
  queue: { values: values.map((v) => ({ value: v })), variant, caption },
  meta,
});
const push = (steps: Step[], state: VizState, msg: string, event: Step["event"] = "info") => steps.push(snapshot(state, msg, event));

function stackOps(values: number[], input: RunInput): Step[] {
  const steps: Step[] = [];
  const stack: number[] = [];
  push(steps, stackState([], "empty stack (LIFO)"), "Stack = one open end. Push and pop both happen at the top in O(1).", "info");
  for (const v of values) {
    stack.push(v);
    push(steps, stackState(stack, "top →"), `push(${v}) → element sits on the top. Size = ${stack.length}.`, "push");
    if (stack.length > 4) {
      const popped = stack.pop() as number;
      push(steps, stackState(stack, "top →"), `pop() → returns ${popped} (the most recently pushed item). LIFO in action.`, "pop");
    }
  }
  if (input.op === "pop") {
    const popped = stack.pop();
    push(steps, stackState(stack, "top →"), `pop() → ${popped}. Underflow check: is empty() before popping!`, popped === undefined ? "reject" : "pop");
  }
  push(steps, stackState(stack, "top →"), `peek() → ${stack[stack.length - 1] ?? "stack is empty"} without removing it.`, "info");
  return steps;
}

function balancedParens(text: string): Step[] {
  const s = text || "{[()]}";
  const steps: Step[] = [];
  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  push(steps, stackState(stack, "stack of openers"), `Balanced-bracket check on "${s}" — the classic stack application.`, "info");
  for (const ch of s) {
    if ("([{".includes(ch)) {
      stack.push(ch);
      push(steps, stackState(stack), `'${ch}' is an opener → push.`, "push");
    } else if (ch in pairs) {
      const top = stack.pop();
      const ok = top === pairs[ch];
      push(steps, stackState(stack), `'${ch}' closes → pop '${top ?? "∅"}'. ${ok ? "Matches ✅" : "Mismatch ❌"}`, ok ? "compare" : "reject");
      if (!ok) return [snapshot(stackState(stack, "unbalanced"), `"${s}" is NOT balanced.`, "reject")];
    }
  }
  push(steps, stackState(stack), stack.length ? `Stack not empty → "${s}" is unbalanced.` : `Stack empty → "${s}" is balanced. ✅`, stack.length ? "reject" : "accept");
  return steps;
}

function postfixEval(text: string): Step[] {
  const expr = text || "6 2 3 + - 3 8 2 / + *";
  const tokens = expr.split(/\s+/).filter(Boolean);
  const steps: Step[] = [];
  const stack: number[] = [];
  push(steps, stackState(stack), `Postfix (Reverse Polish) evaluation of "${tokens.join(" ")}" — no parentheses, no precedence needed.`, "info");
  for (const t of tokens) {
    if (/^-?\d+(\.\d+)?$/.test(t)) {
      stack.push(Number(t));
      push(steps, stackState(stack), `${t} is an operand → push.`, "push");
    } else if ("+-*/%^".includes(t)) {
      const b = stack.pop();
      const a = stack.pop();
      if (a === undefined || b === undefined) {
        push(steps, stackState(stack), `Operator '${t}' needs two operands — the expression is malformed.`, "reject");
        return steps;
      }
      const r = t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : t === "/" ? (b === 0 ? NaN : a / b) : t === "%" ? a % b : Math.pow(a, b);
      stack.push(r);
      push(steps, stackState(stack), `${t}: pop ${b} and ${a} → push ${a} ${t} ${b} = ${r}.`, "update");
    } else {
      push(steps, stackState(stack), `Ignoring unknown token '${t}'.`, "info");
    }
  }
  push(steps, stackState(stack), `Result = ${stack[0]}. One value left means the expression was valid.`, "accept");
  return steps;
}

function infixToPostfix(text: string): Step[] {
  const expr = text || "3 + 4 * 2";
  const tokens = expr.match(/\d+|[+\-*/^()]/g) ?? [];
  const steps: Step[] = [];
  const out: (string | number)[] = [];
  const prec: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
  const ops: string[] = [];
  for (const t of tokens) {
    if (/\d/.test(t)) {
      out.push(t);
      push(steps, { kind: "table", table: { header: ["output", "operator stack"], rows: [{ cells: [out.join(" "), ops.join(" ") || "∅"] }] } } as VizState, `Operand ${t} → straight to the output queue.`, "visit");
    } else if (t === "(") {
      ops.push(t);
      push(steps, { kind: "table", table: { header: ["output", "operator stack"], rows: [{ cells: [out.join(" "), ops.join(" ") || "∅"] }] } } as VizState, " '(' → push on the operator stack.", "push");
    } else if (t === ")") {
      while (ops.length && ops[ops.length - 1] !== "(") out.push(ops.pop() as string);
      ops.pop();
      push(steps, { kind: "table", table: { header: ["output", "operator stack"], rows: [{ cells: [out.join(" "), ops.join(" ") || "∅"] }] } } as VizState, "')' → pop operators until the matching '('.", "pop");
    } else {
      while (ops.length && ops[ops.length - 1] !== "(" && prec[ops[ops.length - 1]] >= prec[t]) out.push(ops.pop() as string);
      ops.push(t);
      push(steps, { kind: "table", table: { header: ["output", "operator stack"], rows: [{ cells: [out.join(" "), ops.join(" ") || "∅"] }] } } as VizState, `Operator '${t}': pop higher-or-equal precedence first, then push.`, "update");
    }
  }
  while (ops.length) out.push(ops.pop() as string);
  push(steps, { kind: "table", table: { header: ["output", "operator stack"], rows: [{ cells: [out.join(" "), "∅"] }] }, result: out.join(" ") } as VizState, `Postfix: ${out.join(" ")}`, "accept");
  return steps;
}

function queueOps(values: number[]): Step[] {
  const steps: Step[] = [];
  const q: number[] = [];
  push(steps, queueState([], "simple", "front →  ← rear"), "Queue = two open ends. Enqueue at the rear, dequeue from the front (FIFO).", "info");
  for (const v of values) {
    q.push(v);
    push(steps, queueState(q, "simple", "front →  ← rear"), `enqueue(${v}) at the rear.`, "push");
  }
  for (let i = 0; i < Math.min(2, q.length); i++) {
    const v = q.shift();
    push(steps, queueState(q, "simple", "front →  ← rear"), `dequeue() → ${v} (oldest element leaves from the front).`, "pop");
  }
  push(steps, queueState(q, "simple", "front →  ← rear"), `front() → ${q[0] ?? "empty"} without removing. Elements keep their arrival order — FIFO.`, "info");
  return steps;
}

function circularQueue(values: number[], input: RunInput): Step[] {
  const steps: Step[] = [];
  const capacity = Math.max(3, Math.min(8, Number(input.k ?? 5)));
  const buf: (number | null)[] = new Array(capacity).fill(null);
  let front = 0;
  let count = 0;
  const view = (msg: string, event: Step["event"]) =>
    push(steps, { kind: "queue", queue: { values: buf.map((b) => ({ value: b === null ? "·" : b })), variant: "circular", front, capacity, caption: "circular buffer" }, meta: { front, rear: (front + count - 1 + capacity) % capacity, count, capacity } }, msg, event);
  view(`Circular queue of capacity ${capacity}: wrap around with (index + 1) % capacity so no shifting is needed.`, "info");
  for (const v of values) {
    if (count === capacity) {
      view(`enqueue(${v}) rejected — queue is full (overflow). Always check isFull().`, "reject");
      break;
    }
    const rear = (front + count) % capacity;
    buf[rear] = v;
    count++;
    view(`enqueue(${v}) at index ${rear} = (front ${front} + count ${count}) % ${capacity}.`, "push");
  }
  for (let i = 0; i < 2 && count > 0; i++) {
    const v = buf[front];
    buf[front] = null;
    count--;
    view(`dequeue() → ${v}; front = (front + 1) % ${capacity} = ${(front + 1) % capacity}.`, "pop");
    front = (front + 1) % capacity;
  }
  view(`Slots reuse themselves — memory is O(capacity) with zero element shifting.`, "accept");
  return steps;
}

function dequeOps(values: number[]): Step[] {
  const steps: Step[] = [];
  const dq: number[] = [];
  push(steps, queueState([], "deque", "front ⇄ rear"), "Deque (double-ended queue): insert and delete at both ends in O(1).", "info");
  values.forEach((v, i) => {
    if (i % 2 === 0) {
      dq.unshift(v);
      push(steps, queueState(dq, "deque", "front ⇄ rear"), `pushFront(${v}) — ${v} becomes the new front.`, "push");
    } else {
      dq.push(v);
      push(steps, queueState(dq, "deque", "front ⇄ rear"), `pushBack(${v}) — ${v} becomes the new rear.`, "push");
    }
  });
  push(steps, queueState(dq.slice(1), "deque", "front ⇄ rear"), `popFront() → ${dq[0]}.`, "pop");
  push(steps, queueState(dq.slice(0, -1), "deque", "front ⇄ rear"), `popBack() → ${dq[dq.length - 1]}. A deque can behave as both a stack and a queue.`, "pop");
  return steps;
}

function priorityQueue(values: number[]): Step[] {
  const steps: Step[] = [];
  const pq: number[] = [];
  push(steps, queueState([], "priority", "min-heap backed"), "Priority queue: the smallest value (highest priority) leaves first, not the oldest.", "info");
  for (const v of values) {
    pq.push(v);
    pq.sort((a, b) => a - b);
    push(steps, queueState(pq, "priority", "front = highest priority"), `insert(${v}) → the queue reorders by priority.`, "push");
  }
  while (pq.length) {
    const v = pq.shift() as number;
    push(steps, queueState(pq, "priority", "front = highest priority"), `extractMin() → ${v}. Sorted array insert = O(n); a binary heap does it in O(log n).`, "pop");
  }
  return steps;
}

const PSEUDO = {
  stack: ["push(x): s.append(x)      // O(1)", "pop():   return s.pop()    // O(1)", "peek():  return s.top      // O(1)", "isEmpty(): return s.empty()"],
  parens: ["for ch in s:", "  if ch is opener: push(ch)", "  else if ch closes:", "    if stack.empty() or pop() != match(ch): return false", "return stack.empty()"],
  postfix: ["for token in postfix:", "  if token is number: push(token)", "  else: b = pop(); a = pop(); push(a token b)", "return pop()"],
  queue: ["enqueue(x): q.push(x)     // rear, O(1)", "dequeue(): return q.shift() // front, O(1)", "front(): return q[0]"],
  circular: ["rear = (front + count) % capacity", "enqueue: if count == capacity → overflow", "buf[rear] = x; count++", "front = (front + 1) % capacity"],
  deque: ["pushFront(x); pushBack(x)   // both O(1)", "popFront(); popBack()        // both O(1)"],
  pq: ["insert(x): sift-up  x   // O(log n)", "extractMin(): swap root/last, sift-down  // O(log n)"],
};

const guard = (values: number[]): Step[] | null => (!values.length ? [snapshot(stackState([], "empty"), "Enter numbers to run the visualisation.", "info")] : null);

export const STACK_ALGORITHMS: AlgorithmDef[] = [
  {
    id: "stack-basic",
    title: "Stack: Push / Pop / Peek",
    kind: "stack",
    category: "stacks-queues",
    defaultInput: { values: [3, 7, 12, 5, 9], op: "pop" },
    build: (i) => guard(i.values ?? []) ?? stackOps(i.values ?? [], i),
    pseudocode: PSEUDO.stack,
  },
  {
    id: "stack-parens",
    title: "Balanced Parentheses",
    kind: "stack",
    category: "stacks-queues",
    defaultInput: { text: "{[()]}" },
    build: (i) => balancedParens(i.text ?? ""),
    run: (i) => {
      const s = i.text ?? "{[()]}";
      const st: string[] = [];
      const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
      for (const ch of s) {
        if ("([{".includes(ch)) st.push(ch);
        else if (ch in pairs) {
          if (st.pop() !== pairs[ch]) return { output: "unbalanced" };
        }
      }
      return { output: st.length ? "unbalanced" : "balanced" };
    },
    pseudocode: PSEUDO.parens,
  },
  {
    id: "stack-postfix",
    title: "Postfix Expression Evaluation",
    kind: "stack",
    category: "stacks-queues",
    defaultInput: { text: "6 2 3 + - 3 8 2 / + *" },
    build: (i) => postfixEval(i.text ?? ""),
    run: (i) => {
      const st: number[] = [];
      for (const t of (i.text ?? "6 2 3 + -").split(/\s+/).filter(Boolean)) {
        if (/^-?\d+(\.\d+)?$/.test(t)) st.push(Number(t));
        else {
          const b = st.pop();
          const a = st.pop();
          if (a === undefined || b === undefined) return { output: "invalid expression" };
          st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : t === "/" ? a / b : Math.pow(a, b));
        }
      }
      return { output: `= ${st[0]}` };
    },
    pseudocode: PSEUDO.postfix,
  },
  {
    id: "stack-infix-postfix",
    title: "Infix → Postfix (Shunting Yard)",
    kind: "table",
    category: "stacks-queues",
    defaultInput: { text: "3 + 4 * 2" },
    build: (i) => infixToPostfix(i.text ?? ""),
    pseudocode: ["for token in infix:", "  operand → output", "  operator → pop while precedence(top) >= precedence(token)", "  '(' push, ')' pop until '('", "flush remaining operators to output"],
  },
  {
    id: "queue-basic",
    title: "Queue: Enqueue / Dequeue",
    kind: "queue",
    category: "stacks-queues",
    defaultInput: { values: [4, 8, 15, 16, 23] },
    build: (i) => guard(i.values ?? []) ?? queueOps(i.values ?? []),
    pseudocode: PSEUDO.queue,
  },
  {
    id: "queue-circular",
    title: "Circular Queue",
    kind: "queue",
    category: "stacks-queues",
    defaultInput: { values: [11, 22, 33, 44, 55, 66], k: 5 },
    build: (i) => guard(i.values ?? []) ?? circularQueue(i.values ?? [], i),
    pseudocode: PSEUDO.circular,
  },
  {
    id: "queue-deque",
    title: "Deque",
    kind: "queue",
    category: "stacks-queues",
    defaultInput: { values: [4, 8, 15, 16, 23] },
    build: (i) => guard(i.values ?? []) ?? dequeOps(i.values ?? []),
    pseudocode: PSEUDO.deque,
  },
  {
    id: "queue-priority",
    title: "Priority Queue",
    kind: "queue",
    category: "stacks-queues",
    defaultInput: { values: [7, 3, 9, 1, 5] },
    build: (i) => guard(i.values ?? []) ?? priorityQueue(i.values ?? []),
    pseudocode: PSEUDO.pq,
  },
];

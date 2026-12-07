/**
 * Universal visualization engine types.
 *
 * Every algorithm produces an immutable array of `Step` snapshots.  The UI
 * never mutates algorithm state — it just indexes into the array, which makes
 * play / pause / reset / previous / next / scrubbing trivial and race-free.
 */

export type EventKind =
  | "compare"
  | "swap"
  | "insert"
  | "delete"
  | "visit"
  | "traverse"
  | "pointer"
  | "update"
  | "push"
  | "pop"
  | "sorted"
  | "return"
  | "decision"
  | "reject"
  | "accept"
  | "info";

export interface ArrayState {
  values: number[];
  labels?: string[];
  /** index -> semantic role, used for colouring */
  roles?: Record<number, string[]>;
}

export interface ListNodeSnapshot {
  value: number;
  next: number | null;
  prev: number | null;
  active?: boolean;
}

export interface CellItem {
  value: string | number;
  label?: string;
  active?: boolean;
}

export interface HashBucket {
  slots: { key: string; value: number; deleted?: boolean; active?: boolean }[];
  index: number;
}

export interface TreeSnapshot {
  nodes: { id: number; value: string | number; x: number; y: number; role?: string }[];
  edges: { from: number; to: number; role?: string }[];
}

export interface GraphNodeSnapshot {
  id: number;
  label: string;
  role?: string;
  dist?: number;
}

export interface GraphEdgeSnapshot {
  from: number;
  to: number;
  weight?: number;
  role?: string;
}

export interface TableRow {
  cells: (string | number)[];
  role?: string;
}

export interface VizState {
  kind: "array" | "list" | "stack" | "queue" | "hash" | "tree" | "graph" | "table" | "recursion" | "text";
  array?: ArrayState;
  pointers?: { name: string; index: number | null; role?: string }[];
  list?: { nodes: ListNodeSnapshot[]; head: number | null; variant: "singly" | "doubly" | "circular" };
  stack?: { values: CellItem[]; caption?: string };
  queue?: { values: CellItem[]; caption?: string; variant: "simple" | "circular" | "deque" | "priority"; front?: number; rear?: number; capacity?: number };
  hash?: { buckets: HashBucket[]; mode: "chaining" | "linear" | "quadratic"; probe?: number; tableSize: number };
  tree?: TreeSnapshot;
  graph?: {
    nodes: GraphNodeSnapshot[];
    edges: GraphEdgeSnapshot[];
    directed: boolean;
    weighted: boolean;
  };
  table?: { header: (string | number)[]; rows: TableRow[]; rowLabels?: (string | number)[] };
  callStack?: { label: string; detail?: string; active?: boolean }[];
  output?: (string | number)[];
  result?: string;
  meta?: Record<string, string | number>;
}

export interface Step {
  event: EventKind;
  message: string;
  state: VizState;
  /** index into the pseudocode lines of the algorithm */
  line?: number;
}

export interface GraphSpec {
  nodes: { id: number; label?: string }[];
  edges: { from: number; to: number; weight?: number }[];
  directed?: boolean;
  source?: number;
  target?: number;
}

export interface RunInput {
  values?: number[];
  text?: string;
  target?: number;
  n?: number;
  k?: number;
  capacity?: number;
  graph?: GraphSpec;
  op?: string;
}

export interface AlgorithmDef {
  id: string;
  title: string;
  /** primary visual kind used to pick the default renderer */
  kind: VizState["kind"];
  category: string;
  defaultInput: RunInput;
  build: (input: RunInput) => Step[];
  pseudocode?: string[];
  /** real, runnable implementation used by the playground (optional) */
  run?: (input: RunInput) => { output: string; detail?: string };
}

/* ------------------------------------------------------------------ */
/* Snapshot helpers — keep algorithm files short and readable          */
/* ------------------------------------------------------------------ */

export function snapshot(state: VizState, message: string, event: EventKind = "info", line?: number): Step {
  return { state: cloneState(state), message, event, line };
}

export function cloneState(state: VizState): VizState {
  return {
    ...state,
    array: state.array ? { ...state.array, values: [...state.array.values], labels: state.array.labels ? [...state.array.labels] : undefined, roles: state.array.roles ? { ...state.array.roles } : undefined } : undefined,
    pointers: state.pointers?.map((p) => ({ ...p })),
    list: state.list ? { ...state.list, nodes: state.list.nodes.map((n) => ({ ...n })) } : undefined,
    stack: state.stack ? { ...state.stack, values: state.stack.values.map((v) => ({ ...v })) } : undefined,
    queue: state.queue ? { ...state.queue, values: state.queue.values.map((v) => ({ ...v })) } : undefined,
    hash: state.hash
      ? {
          ...state.hash,
          buckets: state.hash.buckets.map((b) => ({ ...b, slots: b.slots.map((s) => ({ ...s })) })),
        }
      : undefined,
    tree: state.tree
      ? {
          ...state.tree,
          nodes: state.tree.nodes.map((n) => ({ ...n })),
          edges: state.tree.edges.map((e) => ({ ...e })),
        }
      : undefined,
    graph: state.graph
      ? {
          ...state.graph,
          nodes: state.graph.nodes.map((n) => ({ ...n })),
          edges: state.graph.edges.map((e) => ({ ...e })),
        }
      : undefined,
    table: state.table
      ? { ...state.table, rows: state.table.rows.map((r) => ({ ...r, cells: [...r.cells] })), header: [...(state.table.header ?? [])], rowLabels: state.table.rowLabels ? [...state.table.rowLabels] : undefined }
      : undefined,
    callStack: state.callStack?.map((c) => ({ ...c })),
    output: state.output ? [...state.output] : undefined,
    meta: state.meta ? { ...state.meta } : undefined,
  };
}

export function emptyStep(message: string, kind: VizState["kind"] = "array"): Step {
  return { event: "info", message, state: { kind, result: message } };
}

export function infoState(kind: VizState["kind"]): VizState {
  return { kind };
}

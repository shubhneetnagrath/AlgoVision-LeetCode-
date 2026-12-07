import type { AlgorithmDef, GraphSpec, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const step = (steps: Step[], state: VizState, msg: string, event: Step["event"] = "info", line?: number) => steps.push(snapshot(state, msg, event, line));

export function graphState(spec: GraphSpec, roles: Record<number, string> = {}, edgeRoles: Record<string, string> = {}, labels: Record<number, string> = {}, queue: (string | number)[] = [], meta: Record<string, string | number> = {}): VizState {
  const n = spec.nodes.length;
  const pos = (id: number) => {
    const i = spec.nodes.findIndex((x) => x.id === id);
    const angle = (2 * Math.PI * i) / Math.max(1, n) - Math.PI / 2;
    return { x: 0.5 + 0.38 * Math.cos(angle), y: 0.5 + 0.38 * Math.sin(angle) };
  };
  return {
    kind: "graph",
    graph: {
      nodes: spec.nodes.map((node) => {
        const p = pos(node.id);
        return { id: node.id, label: labels[node.id] ?? node.label ?? `N${node.id}`, role: roles[node.id], dist: undefined };
      }),
      edges: spec.edges.map((e) => ({ from: e.from, to: e.to, weight: e.weight, role: edgeRoles[`${e.from}-${e.to}`] ?? edgeRoles[`${e.to}-${e.from}`] })),
      directed: spec.directed ?? false,
      weighted: spec.edges.some((e) => e.weight !== undefined),
    },
    queue: { values: queue.map((q) => ({ value: q })), caption: "queue", variant: "simple" },
    meta,
  };
}

const DEFAULT_GRAPH: GraphSpec = {
  nodes: [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }],
  edges: [
    { from: 0, to: 1, weight: 4 },
    { from: 0, to: 2, weight: 2 },
    { from: 1, to: 2, weight: 1 },
    { from: 1, to: 3, weight: 5 },
    { from: 2, to: 3, weight: 8 },
    { from: 2, to: 4, weight: 10 },
    { from: 3, to: 4, weight: 2 },
    { from: 4, to: 5, weight: 6 },
  ],
  directed: false,
  source: 0,
};

const WEIGHTED = (spec: GraphSpec): number[][] => {
  const n = spec.nodes.length;
  const ids = spec.nodes.map((x) => x.id);
  const m = Array.from({ length: n }, () => new Array(n).fill(Infinity));
  ids.forEach((_, i) => (m[i][i] = 0));
  for (const e of spec.edges) {
    const i = ids.indexOf(e.from);
    const j = ids.indexOf(e.to);
    const w = e.weight ?? 1;
    m[i][j] = Math.min(m[i][j], w);
    if (!(spec.directed ?? false)) m[j][i] = Math.min(m[j][i], w);
  }
  return m;
};

const ID_OF = (spec: GraphSpec, idx: number) => spec.nodes[idx]?.id ?? idx;

function adjList(spec: GraphSpec): number[][] {
  const n = spec.nodes.length;
  const ids = spec.nodes.map((x) => x.id);
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const e of spec.edges) {
    const i = ids.indexOf(e.from);
    const j = ids.indexOf(e.to);
    if (i >= 0 && j >= 0) {
      adj[i].push(j);
      if (!(spec.directed ?? false)) adj[j].push(i);
    }
  }
  return adj.map((list) => list.sort((a, b) => a - b));
}

/* -------------------------------- BFS/DFS ------------------------------- */

function bfs(spec: GraphSpec, source: number): Step[] {
  const steps: Step[] = [];
  const adj = adjList(spec);
  const seen = new Set<number>([source]);
  const order: number[] = [];
  const q: number[] = [source];
  const roles: Record<number, string> = { [source]: "source" };
  const labels: Record<number, string> = { [source]: `N${source} (d=0)` };
  step(steps, graphState(spec, roles, {}, labels, q.map((x) => `N${x}`)), `BFS from N${source}: explore level by level using a queue — gives shortest paths in unweighted graphs.`, "info");
  const dist: Record<number, number> = { [source]: 0 };
  while (q.length) {
    const u = q.shift() as number;
    order.push(u);
    roles[u] = "visited";
    step(steps, graphState(spec, roles, {}, labels, q.map((x) => `N${x}`), { order: order.join(" → ") }), `Dequeue N${u} (distance ${dist[u]}). Visit order: ${order.join(" → ")}.`, "visit");
    for (const v of adj[u]) {
      if (!seen.has(v)) {
        seen.add(v);
        dist[v] = dist[u] + 1;
        labels[v] = `N${v} (d=${dist[v]})`;
        roles[v] = "frontier";
        q.push(v);
        step(steps, graphState(spec, roles, { [`${u}-${v}`]: "active" }, labels, q.map((x) => `N${x}`), { order: order.join(" → ") }), `Discover N${v} at distance ${dist[v]} → enqueue.`, "push");
      }
    }
  }
  step(steps, graphState(spec, Object.fromEntries([...seen].map((x) => [x, "visited"])), {}, labels, [], { order: order.join(" → ") }), `BFS order: ${order.map((x) => "N" + x).join(" → ")}. Time O(V+E), space O(V).`, "sorted");
  return steps;
}

function dfs(spec: GraphSpec, source: number): Step[] {
  const steps: Step[] = [];
  const adj = adjList(spec);
  const seen = new Set<number>();
  const order: number[] = [];
  const stack: number[] = [];
  const roles: Record<number, string> = { [source]: "source" };
  const rec = (u: number) => {
    seen.add(u);
    order.push(u);
    stack.push(u);
    roles[u] = "visited";
    step(steps, graphState(spec, roles, {}, {}, stack.map((x) => `N${x}`), { order: order.join(" → ") }), `Enter N${u} — mark visited, then recurse into its unvisited neighbours (stack depth ${stack.length}).`, "visit");
    for (const v of adj[u]) {
      if (!seen.has(v)) {
        step(steps, graphState(spec, { ...roles, [v]: "frontier" }, { [`${u}-${v}`]: "active" }, {}, stack.map((x) => `N${x}`)), `Go deeper: N${u} → N${v}.`, "traverse");
        rec(v);
      }
    }
    stack.pop();
    step(steps, graphState(spec, roles, {}, {}, stack.map((x) => `N${x}`), { order: order.join(" → ") }), `All neighbours of N${u} done → return from recursion.`, "return");
  };
  step(steps, graphState(spec, roles, {}, {}, [], { order: "not started" }), `DFS from N${source}: go as deep as possible before backtracking — uses a stack (explicit or the call stack).`, "info");
  rec(source);
  for (let i = 0; i < spec.nodes.length; i++) if (!seen.has(spec.nodes[i].id)) rec(spec.nodes[i].id);
  step(steps, graphState(spec, Object.fromEntries([...seen].map((x) => [x, "visited"])), {}, {}, [], { order: order.join(" → ") }), `DFS order: ${order.map((x) => "N" + x).join(" → ")}. Time O(V+E), space O(V) for the visited array + recursion stack.`, "sorted");
  return steps;
}

function cycleDetection(spec: GraphSpec): Step[] {
  const steps: Step[] = [];
  const adj = adjList(spec);
  const colour: Record<number, string> = {};
  const roles: Record<number, string> = {};
  let cyclic = false;
  step(steps, graphState(spec, roles, {}, {}, [], { directed: String(spec.directed ?? false) }), `Cycle detection: for directed graphs use 3 colours (white/gray/black); for undirected graphs a visited parent means a cycle.`, "info");
  const rec = (u: number, parent: number | null) => {
    colour[u] = "gray";
    roles[u] = "active";
    step(steps, graphState(spec, roles, {}, {}, [], { state: "gray = in the current recursion path" }), `N${u} is now GRAY — it is on the current path.`, "visit");
    for (const v of adj[u]) {
      if (v === parent && !(spec.directed ?? false)) continue;
      if (colour[v] === "gray") {
        cyclic = true;
        step(steps, graphState(spec, { ...roles, [v]: "cycle", [u]: "cycle" }, { [`${u}-${v}`]: "cycle" }, {}, [], { cycle: "found" }), `N${v} is GRAY and reachable again → BACK EDGE → the graph contains a cycle. 🔁`, "accept");
        return;
      }
      if (!colour[v]) rec(v, u);
    }
    colour[u] = "black";
    roles[u] = "visited";
    step(steps, graphState(spec, roles, {}, {}, [], { state: "black = fully explored" }), `N${u} is BLACK — fully explored, cannot be part of a cycle.`, "update");
  };
  for (const node of spec.nodes) if (!colour[node.id]) rec(node.id, null);
  step(steps, graphState(spec, roles, {}, {}, [], { cyclic: String(cyclic) }), cyclic ? "Result: CYCLIC. Topological sorting is impossible." : "Result: ACYCLIC — a DAG, so topological order exists.", cyclic ? "reject" : "sorted");
  return steps;
}

function components(spec: GraphSpec): Step[] {
  const steps: Step[] = [];
  const adj = adjList(spec);
  const seen = new Set<number>();
  let comp = 0;
  const roles: Record<number, string> = {};
  step(steps, graphState(spec, roles, {}, {}, [], { components: 0 }), "Connected components: run DFS/BFS from every unvisited node — each start reveals one component.", "info");
  for (const node of spec.nodes) {
    if (seen.has(node.id)) continue;
    comp++;
    const members: number[] = [];
    const stack = [node.id];
    seen.add(node.id);
    while (stack.length) {
      const u = stack.pop() as number;
      members.push(u);
      roles[u] = comp % 2 === 1 ? "visited" : "frontier";
      for (const v of adj[u]) if (!seen.has(v)) {
        seen.add(v);
        stack.push(v);
      }
    }
    step(steps, graphState(spec, roles, {}, {}, [], { components: comp }), `Component #${comp}: { ${members.map((m) => "N" + m).join(", ")} }.`, "update");
  }
  step(steps, graphState(spec, roles, {}, {}, [], { components: comp }), `Total components = ${comp}. Directed graphs need strongly connected components (Kosaraju / Tarjan).`, "sorted");
  return steps;
}

function topoSort(spec: GraphSpec): Step[] {
  const steps: Step[] = [];
  const n = spec.nodes.length;
  const adj = adjList(spec);
  const indeg = new Array(n).fill(0);
  adj.forEach((list, i) => list.forEach((v) => indeg[v]++));
  const q: number[] = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
  const order: number[] = [];
  const roles: Record<number, string> = {};
  step(steps, graphState(spec, roles, {}, {}, q.map((x) => `N${ID_OF(spec, x)}`)), `Kahn's algorithm: start with nodes of in-degree 0.`, "info");
  while (q.length) {
    const u = q.shift() as number;
    order.push(u);
    roles[ID_OF(spec, u)] = "visited";
    step(steps, graphState(spec, roles, {}, {}, q.map((x) => `N${ID_OF(spec, x)}`), { order: order.map((x) => ID_OF(spec, x)).join(" → ") }), `Take N${ID_OF(spec, u)} (in-degree 0) → it depends on nothing.`, "visit");
    for (const v of adj[u]) {
      indeg[v]--;
      if (indeg[v] === 0) {
        q.push(v);
        step(steps, graphState(spec, { ...roles, [ID_OF(spec, v)]: "frontier" }, { [`${ID_OF(spec, u)}-${ID_OF(spec, v)}`]: "active" }, {}, q.map((x) => `N${ID_OF(spec, x)}`)), `N${ID_OF(spec, v)} now has in-degree 0 → enqueue.`, "push");
      }
    }
  }
  step(steps, graphState(spec, roles, {}, {}, [], { order: order.map((x) => ID_OF(spec, x)).join(" → ") }), order.length === n ? `Topological order: ${order.map((x) => "N" + ID_OF(spec, x)).join(" → ")}. O(V+E).` : "Cycle detected — no topological order exists (only n−1 nodes were emitted).", order.length === n ? "sorted" : "reject");
  return steps;
}

function dijkstra(spec: GraphSpec, source: number): Step[] {
  const steps: Step[] = [];
  const m = WEIGHTED(spec);
  const n = spec.nodes.length;
  const dist = new Array(n).fill(Infinity);
  const done = new Set<number>();
  const labels: Record<number, string> = {};
  const roles: Record<number, string> = { [source]: "source" };
  dist[source] = 0;
  step(steps, graphState(spec, roles, {}, {}, [], { dist: "∞ everywhere except the source" }), `Dijkstra from N${source}: greedily finalise the closest unfinalised node. Weights must be non-negative.`, "info");
  for (let it = 0; it < n; it++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done.has(i) && (u === -1 || dist[i] < dist[u])) u = i;
    if (u === -1 || dist[u] === Infinity) break;
    done.add(u);
    labels[ID_OF(spec, u)] = `N${ID_OF(spec, u)} d=${dist[u]}`;
    roles[ID_OF(spec, u)] = "visited";
    step(steps, graphState(spec, roles, {}, labels, [], { picked: `N${ID_OF(spec, u)} = ${dist[u]}` }), `Pick the unfinalised node with the smallest distance: N${ID_OF(spec, u)} (${dist[u]}) — this distance is now final.`, "decision");
    for (let v = 0; v < n; v++) {
      if (m[u][v] !== Infinity && m[u][v] !== 0 && !done.has(v)) {
        const cand = dist[u] + m[u][v];
        const edgeKey = `${ID_OF(spec, u)}-${ID_OF(spec, v)}`;
        if (cand < dist[v]) {
          dist[v] = cand;
          labels[ID_OF(spec, v)] = `N${ID_OF(spec, v)} d=${dist[v]}`;
          step(steps, graphState(spec, { ...roles, [ID_OF(spec, v)]: "frontier" }, { [edgeKey]: "active" }, labels, [], { relaxed: `N${ID_OF(spec, v)} → ${dist[v]}` }), `Relax N${ID_OF(spec, v)}: ${dist[u]} + ${m[u][v]} = ${cand} is better → update to ${cand}.`, "update");
        } else {
          step(steps, graphState(spec, { ...roles, [ID_OF(spec, v)]: "frontier" }, { [edgeKey]: "rejected" }, labels, [], { skipped: `N${ID_OF(spec, v)}` }), `Relax N${ID_OF(spec, v)}: ${dist[u]} + ${m[u][v]} = ${cand} is not better → keep ${dist[v]}.`, "reject");
        }
      }
    }
  }
  const summary = spec.nodes.map((node, i) => `N${node.id}=${dist[i] === Infinity ? "∞" : dist[i]}`).join(", ");
  step(steps, graphState(spec, roles, {}, labels, [], { dist: summary }), `Shortest distances: ${summary}. O((V+E) log V) with a binary heap.`, "sorted");
  return steps;
}

function bellmanFord(spec: GraphSpec, source: number): Step[] {
  const steps: Step[] = [];
  const edges = spec.edges.map((e) => ({ ...e }));
  const dist = new Map<number, number>();
  spec.nodes.forEach((nd) => dist.set(nd.id, Infinity));
  dist.set(source, 0);
  const labels: Record<number, string> = { [source]: `N${source} d=0` };
  const roles: Record<number, string> = { [source]: "source" };
  step(steps, graphState(spec, roles, {}, labels), `Bellman-Ford: relax every edge V−1 times. Slower than Dijkstra but handles NEGATIVE weights and detects negative cycles.`, "info");
  const V = spec.nodes.length;
  for (let pass = 1; pass <= Math.max(1, V - 1); pass++) {
    let changed = false;
    for (const e of edges) {
      const du = dist.get(e.from) ?? Infinity;
      if (du === Infinity) continue;
      const cand = du + (e.weight ?? 1);
      if (cand < (dist.get(e.to) ?? Infinity)) {
        dist.set(e.to, cand);
        changed = true;
        labels[e.to] = `N${e.to} d=${cand}`;
        step(steps, graphState(spec, { ...roles, [e.to]: "frontier" }, { [`${e.from}-${e.to}`]: "active" }, labels, [], { pass, relaxed: `N${e.to} → ${cand}` }), `Pass ${pass}: relax ${e.from}→${e.to}: ${du} + ${e.weight ?? 1} = ${cand}.`, "update");
      }
    }
    if (!changed) {
      step(steps, graphState(spec, roles, {}, labels, [], { pass, note: "no change → early exit" }), `Pass ${pass} changed nothing → distances are stable, stop early.`, "info");
      break;
    }
  }
  let negCycle = false;
  for (const e of edges) {
    const du = dist.get(e.from) ?? Infinity;
    if (du !== Infinity && du + (e.weight ?? 1) < (dist.get(e.to) ?? Infinity)) negCycle = true;
  }
  const summary = spec.nodes.map((nd) => `N${nd.id}=${dist.get(nd.id) === Infinity ? "∞" : dist.get(nd.id)}`).join(", ");
  step(steps, graphState(spec, roles, {}, labels, [], { dist: summary, negCycle: String(negCycle) }), negCycle ? "A further relaxation is still possible → NEGATIVE CYCLE exists, shortest paths are undefined." : `Shortest distances: ${summary}. O(V·E) time.`, negCycle ? "reject" : "sorted");
  return steps;
}

function floydWarshall(spec: GraphSpec): Step[] {
  const steps: Step[] = [];
  const m = WEIGHTED(spec).map((r) => r.map((v) => (v === Infinity ? "∞" : v)));
  const n = spec.nodes.length;
  const labels: Record<number, string> = {};
  const show = (rows: (string | number)[][], msg: string, event: Step["event"], k?: number) => {
    const rolesRow = k !== undefined ? { [k]: "active" } : {};
    step(steps, { kind: "table", table: { header: spec.nodes.map((nd) => `to N${nd.id}`), rows: rows.map((r, i) => ({ cells: r, role: i === k ? "active" : undefined })), rowLabels: spec.nodes.map((nd) => `from N${nd.id}`) }, graph: graphState(spec, rolesRow).graph, result: msg } as VizState, msg, event);
  };
  const num = (x: string | number) => (x === "∞" ? Infinity : Number(x));
  show(m, "Floyd-Warshall: all-pairs shortest paths via dynamic programming over intermediate nodes.", "info");
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i === j || k === i || k === j) continue;
      const through = num(m[i][k]) + num(m[k][j]);
      if (through < num(m[i][j])) m[i][j] = through;
    }
    show(m, `k = ${k}: allow N${spec.nodes[k].id} as an intermediate node — d[i][j] = min(d[i][j], d[i][k] + d[k][j]).`, "update", k);
  }
  show(m, `Final all-pairs matrix. O(V³) time, O(V²) space — great for small dense graphs.`, "sorted");
  void labels;
  return steps;
}

function prim(spec: GraphSpec, source: number): Step[] {
  const steps: Step[] = [];
  const m = WEIGHTED(spec);
  const n = spec.nodes.length;
  const inTree = new Set<number>([source]);
  const roles: Record<number, string> = { [source]: "source" };
  const edgeRoles: Record<string, string> = {};
  step(steps, graphState(spec, roles, edgeRoles, {}, [], { mstCost: 0 }), `Prim's MST: grow one tree, always adding the cheapest edge leaving it.`, "info");
  let cost = 0;
  while (inTree.size < n) {
    let best: { u: number; v: number; w: number } | null = null;
    for (const u of inTree) for (let v = 0; v < n; v++) {
      if (inTree.has(v)) continue;
      const w = m[u][v];
      if (w !== Infinity && (best === null || w < best.w)) best = { u, v, w };
    }
    if (!best) break;
    inTree.add(best.v);
    cost += best.w;
    roles[ID_OF(spec, best.v)] = "visited";
    edgeRoles[`${ID_OF(spec, best.u)}-${ID_OF(spec, best.v)}`] = "mst";
    step(steps, graphState(spec, roles, edgeRoles, {}, [], { mstCost: cost }), `Cheapest edge leaving the tree is N${ID_OF(spec, best.u)}→N${ID_OF(spec, best.v)} (weight ${best.w}) → include it. MST cost = ${cost}.`, "decision");
  }
  step(steps, graphState(spec, roles, edgeRoles, {}, [], { mstCost: cost }), `Minimum spanning tree complete with total weight ${cost}. O(E log V) with a heap.`, "sorted");
  return steps;
}

function kruskal(spec: GraphSpec): Step[] {
  const steps: Step[] = [];
  const parent = spec.nodes.map((_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return false;
    parent[ra] = rb;
    return true;
  };
  const roles: Record<number, string> = {};
  const edgeRoles: Record<string, string> = {};
  const sorted = [...spec.edges].sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));
  step(steps, graphState(spec, roles, edgeRoles, {}, [], { note: "sort edges by weight" }), `Kruskal's MST: sort all edges, then take the cheapest edge that does not create a cycle (checked with Union-Find).`, "info");
  let cost = 0;
  const dsuTable = () => ({ kind: "table", table: { header: spec.nodes.map((nd) => `N${nd.id}`), rows: [{ cells: parent.map((p) => `N${ID_OF(spec, p)}`) }] } } as VizState);
  for (const e of sorted) {
    const i = spec.nodes.findIndex((x) => x.id === e.from);
    const j = spec.nodes.findIndex((x) => x.id === e.to);
    const merged = union(i, j);
    if (merged) {
      cost += e.weight ?? 1;
      roles[e.from] = "visited";
      roles[e.to] = "visited";
      edgeRoles[`${e.from}-${e.to}`] = "mst";
      step(steps, { ...graphState(spec, roles, edgeRoles, {}, [], { mstCost: cost }), ...dsuTable() } as VizState, `Edge ${e.from}–${e.to} (w=${e.weight ?? 1}) joins two different components → accept. MST cost = ${cost}.`, "decision");
    } else {
      edgeRoles[`${e.from}-${e.to}`] = "rejected";
      step(steps, { ...graphState(spec, roles, edgeRoles, {}, [], { mstCost: cost }), ...dsuTable() } as VizState, `Edge ${e.from}–${e.to} would connect nodes already in the same set → cycle → reject.`, "reject");
    }
  }
  step(steps, { ...graphState(spec, roles, edgeRoles, {}, [], { mstCost: cost }), ...dsuTable() } as VizState, `MST total weight = ${cost}. Union-Find with path compression + union by rank gives near O(α(n)) per operation.`, "sorted");
  return steps;
}

function dsuDemo(spec: GraphSpec): Step[] {
  const steps: Step[] = [...kruskal(spec)];
  return steps.slice(0, Math.max(1, steps.length - 1));
}

const graphDef = (id: string, title: string, fn: (spec: GraphSpec) => Step[], directed: boolean, pseudocode: string[], category = "graphs"): AlgorithmDef => ({
  id,
  title,
  kind: "graph",
  category,
  defaultInput: { graph: { ...DEFAULT_GRAPH, directed } },
  build: (i) => {
    const spec = i.graph ?? { ...DEFAULT_GRAPH, directed };
    if (!spec.nodes.length) return [snapshot(graphState({ nodes: [], edges: [] }), "Add nodes in the graph editor first.", "info")];
    if (spec.nodes.length > 12) return [snapshot(graphState({ nodes: [], edges: [] }), "Keep the graph at 12 nodes or fewer.", "info")];
    return fn({ ...spec, directed });
  },
  pseudocode,
});

export const GRAPH_ALGORITHMS: AlgorithmDef[] = [
  graphDef("graph-bfs", "BFS", (s) => bfs(s, s.source ?? 0), false, ["queue = [source]; visited = {source}", "while queue:", "  u = dequeue()", "  for v in adj[u]:", "    if v not visited: visited.add(v); enqueue(v)"]),
  graphDef("graph-dfs", "DFS", (s) => dfs(s, s.source ?? 0), false, ["dfs(u):", "  visited.add(u)", "  for v in adj[u]:", "    if v not visited: dfs(v)"]),
  graphDef("graph-cycle", "Cycle Detection", (s) => cycleDetection(s), true, ["colour[] = white", "dfs(u): colour[u] = gray", "  if any gray neighbour → cycle", "  colour[u] = black"]),
  graphDef("graph-components", "Connected Components", (s) => components(s), false, ["comp = 0", "for each node v:", "  if not visited: comp++; BFS/DFS(v)"]),
  graphDef("graph-topo", "Topological Sort (Kahn)", (s) => topoSort(s), true, ["compute in-degree of every node", "queue = nodes with in-degree 0", "while queue: u = dequeue(); output u;", "  for v in adj[u]: indeg[v]--; if 0 → enqueue"]),
  graphDef("graph-dijkstra", "Dijkstra", (s) => dijkstra(s, s.source ?? 0), false, ["dist[source] = 0", "while unfinalised nodes exist:", "  u = min-distance unfinalised node; finalise u", "  for v in adj[u]: dist[v] = min(dist[v], dist[u] + w)"]),
  graphDef("graph-bellman", "Bellman-Ford", (s) => bellmanFord(s, s.source ?? 0), true, ["repeat V-1 times:", "  for every edge (u, v, w):", "    if dist[u] + w < dist[v]: dist[v] = dist[u] + w", "one more pass detects negative cycles"]),
  graphDef("graph-floyd", "Floyd-Warshall", (s) => floydWarshall(s), false, ["for k in 0..V-1:", "  for i in 0..V-1:", "    for j in 0..V-1:", "      d[i][j] = min(d[i][j], d[i][k] + d[k][j])"]),
  graphDef("graph-prim", "Prim's MST", (s) => prim(s, s.source ?? 0), false, ["tree = {source}", "while tree ≠ all nodes:", "  pick the cheapest edge (u in tree, v outside)", "  add v and the edge to the tree"]),
  graphDef("graph-kruskal", "Kruskal's MST", (s) => kruskal(s), false, ["sort edges by weight", "for each edge (u, v):", "  if find(u) != find(v): union(u, v); take the edge"]),
  graphDef("graph-dsu", "Disjoint Set Union", (s) => dsuDemo(s), false, ["find(x): if parent[x] == x return x else parent[x] = find(parent[x])", "union(a, b): parent[find(a)] = find(b)"], "patterns"),
  {
    id: "graph-representation",
    title: "Adjacency Matrix vs List",
    kind: "table",
    category: "graphs",
    defaultInput: { graph: DEFAULT_GRAPH },
    build: (i) => {
      const spec = i.graph ?? DEFAULT_GRAPH;
      const m = WEIGHTED(spec);
      const adj = adjList(spec);
      const steps: Step[] = [];
      step(steps, { kind: "table", table: { header: spec.nodes.map((nd) => `N${nd.id}`), rows: m.map((row) => ({ cells: row.map((v) => (v === Infinity ? "0" : v)) })), rowLabels: spec.nodes.map((nd) => `N${nd.id}`) }, result: "adjacency matrix" } as VizState, `Adjacency matrix: V×V grid. Space O(V²) — fine for dense graphs, wasteful for sparse ones. Edge lookup is O(1).`, "info");
      step(steps, { kind: "table", table: { header: ["node", "neighbours"], rows: adj.map((list, i) => ({ cells: [`N${ID_OF(spec, i)}`, list.map((x) => "N" + ID_OF(spec, x)).join(", ") || "—"] })) }, result: "adjacency list" } as VizState, `Adjacency list: V lists, total E entries. Space O(V+E) — the default choice for sparse graphs. Traversals are O(V+E).`, "info");
      step(steps, { kind: "table", table: { header: ["", "matrix", "list"], rows: [{ cells: ["space", "O(V²)", "O(V+E)"] }, { cells: ["edge lookup", "O(1)", "O(deg)"] }, { cells: ["traversal", "O(V²)", "O(V+E)"] }, { cells: ["best for", "dense", "sparse"] }] } } as VizState, "Pick the representation that matches your graph's density.", "sorted");
      return steps;
    },
    pseudocode: ["matrix[u][v] = weight (or 1)", "list[u] = [v1, v2, ...]"],
  },
];

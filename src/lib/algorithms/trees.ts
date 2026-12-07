import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

interface TNode {
  id: number;
  value: number;
  left: number | null;
  right: number | null;
}

interface Tree {
  nodes: TNode[];
  root: number | null;
}

function insert(tree: Tree, value: number): Tree {
  const nodes = tree.nodes.map((n) => ({ ...n }));
  const next: Tree = { nodes, root: tree.root };
  const node: TNode = { id: nodes.length, value, left: null, right: null };
  nodes.push(node);
  if (next.root === null) {
    next.root = node.id;
    return next;
  }
  let cur: number | null = next.root;
  while (cur !== null) {
    if (value === nodes[cur].value) {
      nodes.pop();
      return next; // duplicate → ignored
    }
    if (value < nodes[cur].value) {
      if (nodes[cur].left === null) {
        nodes[cur].left = node.id;
        break;
      }
      cur = nodes[cur].left;
    } else {
      if (nodes[cur].right === null) {
        nodes[cur].right = node.id;
        break;
      }
      cur = nodes[cur].right;
    }
  }
  return next;
}

function height(tree: Tree, id: number | null): number {
  if (id === null) return 0;
  return 1 + Math.max(height(tree, tree.nodes[id].left), height(tree, tree.nodes[id].right));
}

function layout(tree: Tree, highlight: Record<number, string> = {}, order: number[] = []): VizState {
  const nodes: { id: number; value: number; x: number; y: number; role?: string }[] = [];
  const edges: { from: number; to: number; role?: string }[] = [];
  let counter = 0;
  const place = (id: number | null, depth: number) => {
    if (id === null) return;
    const n = tree.nodes[id];
    const l = n.left;
    const r = n.right;
    place(l, depth + 1);
    const x = counter++;
    const role = highlight[id] ?? (order.includes(id) ? "visited" : undefined);
    nodes.push({ id, value: n.value, x, y: depth, role });
    if (l !== null) edges.push({ from: id, to: l, role });
    if (r !== null) edges.push({ from: id, to: r, role });
    place(r, depth + 1);
  };
  place(tree.root, 0);
  return { kind: "tree", tree: { nodes, edges } };
}

const step = (steps: Step[], state: VizState, msg: string, event: Step["event"] = "info", line?: number) => steps.push(snapshot(state, msg, event, line));

/* --------------------------------- BST --------------------------------- */

function bstInsert(values: number[], extra: number[]): Step[] {
  const steps: Step[] = [];
  let tree: Tree = { nodes: [], root: null };
  for (const v of [...values, ...extra]) {
    const before = tree;
    let cur = before.root;
    while (cur !== null) {
      const goLeft = v < before.nodes[cur].value;
      const next = goLeft ? before.nodes[cur].left : before.nodes[cur].right;
      step(steps, layout(before, { [cur]: "active" }), `${v} ${v < before.nodes[cur].value ? "<" : ">"} ${before.nodes[cur].value} → go ${goLeft ? "left" : "right"}.`, "compare");
      if (next === null) {
        tree = insert(before, v);
        step(steps, layout(tree, { [cur]: "parent", [tree.nodes.length ? tree.nodes.length - 1 : 0]: "new" }), `Attach ${v} as the ${goLeft ? "left" : "right"} child of ${before.nodes[cur].value}.`, "insert");
        break;
      }
      cur = next;
    }
    if (before.root === null) {
      tree = insert(before, v);
      step(steps, layout(tree, { [0]: "new" }), `Empty tree → ${v} becomes the root.`, "insert");
    }
  }
  step(steps, layout(tree), `BST built with ${tree.nodes.length} nodes. In-order traversal gives sorted order.`, "sorted");
  return steps;
}

function bstSearch(values: number[], target: number): Step[] {
  const steps: Step[] = [];
  let tree: Tree = { nodes: [], root: null };
  for (const v of values) tree = insert(tree, v);
  step(steps, layout(tree), `Search for ${target} in a BST: each comparison discards half of the subtree.`, "info");
  let cur = tree.root;
  const path: number[] = [];
  while (cur !== null) {
    const node = tree.nodes[cur];
    path.push(cur);
    if (node.value === target) {
      step(steps, layout(tree, { [cur]: "found" }, path), `Found ${target} after ${path.length} comparisons. ✅`, "accept");
      return steps;
    }
    step(steps, layout(tree, { [cur]: "active" }, path), `${target} ${target < node.value ? "<" : ">"} ${node.value} → go ${target < node.value ? "left" : "right"}.`, "compare");
    cur = target < node.value ? node.left : node.right;
  }
  step(steps, layout(tree, {}, path), `${target} is not in this BST. Hit null after ${path.length} comparisons.`, "reject");
  return steps;
}

function bstDelete(values: number[], target: number): Step[] {
  const steps: Step[] = [];
  let tree: Tree = { nodes: [], root: null };
  for (const v of values) tree = insert(tree, v);
  step(steps, layout(tree), `Delete ${target}. Three cases: leaf, one child, two children.`, "info");
  const removeNode = (rootId: number | null, value: number): number | null => {
    if (rootId === null) return null;
    const node = tree.nodes[rootId];
    if (value < node.value) {
      node.left = removeNode(node.left, value);
      return rootId;
    }
    if (value > node.value) {
      node.right = removeNode(node.right, value);
      return rootId;
    }
    if (node.left === null) {
      step(steps, layout(tree, { [rootId]: "delete" }), `Case: ${node.value} has no left child → replace it with its right subtree.`, "delete");
      return node.right;
    }
    if (node.right === null) {
      step(steps, layout(tree, { [rootId]: "delete" }), `Case: ${node.value} has no right child → replace with left subtree.`, "delete");
      return node.left;
    }
    let succ = node.right;
    while (tree.nodes[succ].left !== null) succ = tree.nodes[succ].left as number;
    step(steps, layout(tree, { [rootId]: "delete", [succ]: "active" }), `Two children: find in-order successor ${tree.nodes[succ].value} (leftmost of the right subtree).`, "compare");
    node.value = tree.nodes[succ].value;
    node.right = removeNode(node.right, node.value);
    step(steps, layout(tree, { [rootId]: "new" }), `Copy successor value into the node, then delete the successor.`, "update");
    return rootId;
  };
  tree.root = removeNode(tree.root, target);
  step(steps, layout(tree), `Deletion complete — BST property preserved (left < node < right).`, "sorted");
  return steps;
}

/* ------------------------------ traversals ----------------------------- */

function traverse(tree: Tree, order: "pre" | "in" | "post" | "level"): Step[] {
  const steps: Step[] = [];
  const out: number[] = [];
  const visit = (id: number, msg: string) => {
    out.push(tree.nodes[id].value);
    step(steps, layout(tree, { [id]: "active" }, out), `${msg} → output: [${out.join(", ")}]`, "traverse");
  };
  const rec = (id: number | null) => {
    if (id === null) return;
    if (order === "pre") visit(id, "Visit node first (root, left, right)");
    rec(tree.nodes[id].left);
    if (order === "in") visit(id, "Visit between subtrees (left, root, right)");
    rec(tree.nodes[id].right);
    if (order === "post") visit(id, "Visit after subtrees (left, right, root)");
  };
  if (order === "level") {
    if (tree.root === null) return steps;
    const q: number[] = [tree.root];
    while (q.length) {
      const id = q.shift() as number;
      visit(id, "BFS: dequeue the front node");
      if (tree.nodes[id].left !== null) q.push(tree.nodes[id].left as number);
      if (tree.nodes[id].right !== null) q.push(tree.nodes[id].right as number);
      step(steps, layout(tree, { [id]: "active" }, out), `Queue now holds ${q.map((q2) => tree.nodes[q2].value).join(", ") || "nothing"}.`, "push");
    }
    return steps;
  }
  rec(tree.root);
  step(steps, layout(tree, {}, out), `${order}order traversal = [${out.join(", ")}]${order === "in" ? " (sorted!)" : ""}`, "sorted");
  return steps;
}

function traversalAlgo(id: string, title: string, order: "pre" | "in" | "post" | "level", pseudocode: string[]): AlgorithmDef {
  return {
    id,
    title,
    kind: "tree",
    category: "trees",
    defaultInput: { values: [50, 30, 70, 20, 40, 60, 80] },
    build: (i) => {
      const values = (i.values ?? []).filter(Number.isFinite);
      if (!values.length) return [snapshot(layout({ nodes: [], root: null }), "Insert values to build a BST first.", "info")];
      if (values.length > 15) return [snapshot(layout({ nodes: [], root: null }), "Max 15 nodes per tree for readability.", "info")];
      let tree: Tree = { nodes: [], root: null };
      for (const v of values) tree = insert(tree, v);
      const steps = traverse(tree, order);
      return steps.length ? steps : [snapshot(layout(tree), "Nothing to traverse.", "info")];
    },
    run: (i) => {
      const values = i.values ?? [];
      let tree: Tree = { nodes: [], root: null };
      for (const v of values) tree = insert(tree, v);
      const out: number[] = [];
      const rec = (idn: number | null) => {
        if (idn === null) return;
        if (order === "pre") out.push(tree.nodes[idn].value);
        rec(tree.nodes[idn].left);
        if (order === "in") out.push(tree.nodes[idn].value);
        rec(tree.nodes[idn].right);
        if (order === "post") out.push(tree.nodes[idn].value);
      };
      if (order === "level") {
        if (tree.root !== null) {
          const q = [tree.root];
          while (q.length) {
            const n = q.shift() as number;
            out.push(tree.nodes[n].value);
            if (tree.nodes[n].left !== null) q.push(tree.nodes[n].left as number);
            if (tree.nodes[n].right !== null) q.push(tree.nodes[n].right as number);
          }
        }
      } else rec(tree.root);
      return { output: `[${out.join(", ")}]`, detail: `height = ${height(tree, tree.root)}` };
    },
    pseudocode,
  };
}

/* ---------------------------------- AVL --------------------------------- */

function avlInsert(values: number[]): Step[] {
  const steps: Step[] = [];
  let tree: Tree = { nodes: [], root: null };
  for (const v of values) {
    let before = tree;
    tree = insert(tree, v);
    step(steps, layout(tree, { [tree.nodes.length - 1]: "new" }), `Insert ${v}, then re-check balance factors bottom-up.`, "insert");
    // rebalance loop (single/double rotations)
    let guard = 0;
    while (guard++ < 20) {
      const bf = (id: number | null): number => (id === null ? 0 : height(tree, tree.nodes[id].left) - height(tree, tree.nodes[id].right));
      let worst: { id: number; bf: number } | null = null;
      for (const n of tree.nodes) {
        const b = bf(n.id);
        if (Math.abs(b) > 1 && (!worst || n.id === worst.id)) {
          const isAncestor = (start: number | null, target: number): boolean => {
            if (start === null) return false;
            if (start === target) return true;
            return isAncestor(tree.nodes[start].left, target) || isAncestor(tree.nodes[start].right, target);
          };
          if (worst === null || isAncestor(worst.id, n.id) || true) {
            if (worst === null || Math.abs(b) >= Math.abs(worst.bf)) worst = { id: n.id, bf: b };
          }
        }
      }
      const w = worst as { id: number; bf: number } | null;
      if (!w || !before) break;
      const node = tree.nodes[w.id];
      const leftHeavy = w.bf > 1;
      const childId = leftHeavy ? node.left : node.right;
      if (childId === null) break;
      const child = tree.nodes[childId];
      const childBf = height(tree, child.left) - height(tree, child.right);
      const rotateRight = (y: number): number => {
        const x = tree.nodes[y].left as number;
        tree.nodes[y].left = tree.nodes[x].right;
        tree.nodes[x].right = y;
        return x;
      };
      const rotateLeft = (x: number): number => {
        const y = tree.nodes[x].right as number;
        tree.nodes[x].right = tree.nodes[y].left;
        tree.nodes[y].left = x;
        return y;
      };
      let newSub: number;
      if (leftHeavy && childBf >= 0) {
        newSub = rotateRight(w.id);
        step(steps, layout(tree, { [newSub]: "new" }), `LL case → single right rotation at ${node.value}. Height back to O(log n).`, "update");
      } else if (leftHeavy && childBf < 0) {
        tree.nodes[childId].left = rotateLeft(childId);
        newSub = rotateRight(w.id);
        step(steps, layout(tree, { [newSub]: "new" }), `LR case → left rotation on child, then right rotation on ${node.value}.`, "update");
      } else if (!leftHeavy && childBf <= 0) {
        newSub = rotateLeft(w.id);
        step(steps, layout(tree, { [newSub]: "new" }), `RR case → single left rotation at ${node.value}.`, "update");
      } else {
        tree.nodes[childId].right = rotateRight(childId);
        newSub = rotateLeft(w.id);
        step(steps, layout(tree, { [newSub]: "new" }), `RL case → right rotation on child, then left rotation on ${node.value}.`, "update");
      }
      const relink = (parent: number | null): void => {
        if (tree.root === w.id) {
          tree.root = newSub;
          return;
        }
        const find = (idn: number | null): void => {
          if (idn === null) return;
          if (tree.nodes[idn].left === w.id) tree.nodes[idn].left = newSub;
          else if (tree.nodes[idn].right === w.id) tree.nodes[idn].right = newSub;
          find(tree.nodes[idn].left);
          find(tree.nodes[idn].right);
        };
        find(tree.root);
      };
      relink(before.root);
      void parent;
      tree = { nodes: [...tree.nodes.map((n) => ({ ...n }))], root: tree.root };
      before = tree;
    }
  }
  step(steps, layout(tree), `AVL tree: height = ${height(tree, tree.root)} for ${tree.nodes.length} nodes (log₂ ≈ ${Math.ceil(Math.log2(tree.nodes.length + 1))}). Guaranteed O(log n).`, "sorted");
  return steps;
}

const GUARD_STEPS = (msg: string): Step[] => [snapshot({ kind: "tree", tree: { nodes: [], edges: [] } }, msg, "info")];

const treeDef = (id: string, title: string, fn: (v: number[], input: RunInput) => Step[], defaults: RunInput, pseudocode?: string[]): AlgorithmDef => ({
  id,
  title,
  kind: "tree",
  category: "trees",
  defaultInput: defaults,
  build: (i) => {
    const values = (i.values ?? []).filter(Number.isFinite);
    if (!values.length) return GUARD_STEPS("Insert values to build a tree.");
    if (values.length > 15) return GUARD_STEPS("Max 15 nodes for a readable tree.");
    return fn(values, i);
  },
  pseudocode,
});

export const TREE_ALGORITHMS: AlgorithmDef[] = [
  treeDef("bst-insert", "BST Insertion", (v, i) => bstInsert(v.slice(0, 6), v.slice(6)), { values: [50, 30, 70, 20, 40, 60, 80, 45] }, ["node = root", "while node != null:", "  if value < node.value: node = node.left", "  else if value > node.value: node = node.right", "  else: return (duplicate)", "attach new node as the appropriate child"]),
  treeDef("bst-search", "BST Search", (v, i) => bstSearch(v, Number(i.target ?? 40)), { values: [50, 30, 70, 20, 40, 60, 80], target: 60 }, ["node = root", "while node != null:", "  if key == node.value: return node", "  node = key < node.value ? node.left : node.right", "return null"]),
  treeDef("bst-delete", "BST Deletion", (v, i) => bstDelete(v, Number(i.target ?? 30)), { values: [50, 30, 70, 20, 40, 60, 80], target: 50 }, ["find node with key", "case leaf: unlink from parent", "case one child: splice child up", "case two children: copy in-order successor, delete successor"]),
  traversalAlgo("tree-preorder", "Preorder Traversal", "pre", ["preorder(node):", "  if node == null: return", "  visit(node)", "  preorder(node.left)", "  preorder(node.right)"]),
  traversalAlgo("tree-inorder", "Inorder Traversal", "in", ["inorder(node):", "  if node == null: return", "  inorder(node.left)", "  visit(node)        // sorted for a BST", "  inorder(node.right)"]),
  traversalAlgo("tree-postorder", "Postorder Traversal", "post", ["postorder(node):", "  if node == null: return", "  postorder(node.left)", "  postorder(node.right)", "  visit(node)        // used to free/delete trees"]),
  traversalAlgo("tree-levelorder", "Level Order (BFS)", "level", ["queue = [root]", "while queue not empty:", "  node = queue.dequeue()", "  visit(node)", "  push node.left, node.right"]),
  treeDef("avl-insert", "AVL Rotations", (v) => avlInsert(v), { values: [10, 20, 30, 40, 50, 25] }, ["balance(node) = height(left) - height(right)", "if balance > 1 and value < node.left.value: rotateRight", "if balance < -1 and value > node.right.value: rotateLeft", "else: double rotation (LR / RL)"]),
  {
    id: "tree-terminology",
    title: "Tree Terminology",
    kind: "tree",
    category: "trees",
    defaultInput: { values: [50, 30, 70, 20, 40, 60, 80] },
    build: (i) => {
      const values = (i.values ?? []).filter(Number.isFinite);
      if (!values.length) return GUARD_STEPS("Enter values to build a tree.");
      let tree: Tree = { nodes: [], root: null };
      for (const v of values) tree = insert(tree, v);
      const steps: Step[] = [];
      const terms: [number, string][] = [
        [tree.root as number, "ROOT — the only node with no parent"],
        [tree.nodes[tree.root as number].left as number, "LEFT CHILD of the root"],
        [tree.nodes[tree.root as number].right as number, "RIGHT CHILD — siblings share a parent"],
        [tree.nodes[tree.nodes[tree.root as number].left as number].left as number, "LEAF — a node with no children"],
      ];
      for (const [id, label] of terms) {
        if (id === null || tree.nodes[id] === undefined) continue;
        steps.push(snapshot(layout(tree, { [id]: "active" }), `${label}: value ${tree.nodes[id].value}.`, "visit"));
      }
      steps.push(snapshot(layout(tree), `Height = ${height(tree, tree.root)} (edges on the longest root→leaf path). Depth of a leaf = its level. This tree is FULL/complete: every level filled.`, "info"));
      return steps;
    },
    pseudocode: ["root: no parent", "leaf: no children", "height: longest path down", "depth: distance from root", "subtree: any node + its descendants"],
  },
];

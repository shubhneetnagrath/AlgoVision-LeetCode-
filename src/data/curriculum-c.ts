import { makeTopic, pq, q } from "@/data/types";
import type { Module, Topic } from "@/data/types";
import type { GraphSpec } from "@/lib/viz/types";

const T = makeTopic("trees");
const Hh = makeTopic("heaps");
const Tr = makeTopic("tries");
const G = makeTopic("graphs");

const DEMO_GRAPH: GraphSpec = {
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

const trees: Topic[] = [
  T("tree-terminology", "Tree Terminology", "beginner", "Root, leaf, height, depth, subtree, complete vs full.", "tree-terminology", { values: [50, 30, 70, 20, 40, 60, 80] }, {
    intro: "A tree is a connected acyclic graph with one root; every node has one parent and any number of children. A binary tree allows at most two children per node. Height is measured in edges on the longest root-to-leaf path.",
    keyPoints: ["root: no parent; leaf: no children; internal node: has children.", "Height of a tree = height of the root; depth of a node = distance from the root.", "Full: 0 or 2 children per node. Complete: all levels full except possibly the last, filled left to right. Balanced: heights of the two subtrees differ by at most 1."],
    applications: ["File systems", "DOM/XML", "Decision trees", "Expression trees"],
    complexity: { time: "traversal O(n)", space: "O(h) recursion" },
    pros: ["Hierarchical modelling", "Logarithmic operations when balanced"],
    cons: ["Unbalanced trees degrade to linked lists", "Pointer overhead"],
    mistakes: ["Counting nodes instead of edges for height", "Mixing up height and depth"],
    practice: [pq("t1", "Count nodes", "beginner", "Count the nodes of a binary tree recursively.", "Each node contributes 1 + left + right.", [{ input: "tree with 7 nodes", expected: "7" }], "count(node) = node == null ? 0 : 1 + count(left) + count(right).")],
    quiz: [
      q("tq1", "A leaf node is one with…", ["no children", "two children", "no parent", "maximum depth"], 0, "Leaves terminate branches."),
      q("tq2", "A complete binary tree…", ["has 0 or 2 children everywhere", "fills levels left to right", "is always balanced by value", "stores keys in order"], 1, "Completeness is about shape, not values — and it is what makes array-backed heaps possible."),
    ],
  }),
  T("binary-tree", "Binary Trees & Traversals", "beginner", "Preorder, inorder, postorder and level order.", "tree-inorder", { values: [50, 30, 70, 20, 40, 60, 80] }, {
    intro: "Four standard traversals cover every node once. Preorder (root, left, right) copies/serialises trees. Inorder (left, root, right) yields sorted output for a BST. Postorder (left, right, root) frees or evaluates children first. Level order uses a queue (BFS).",
    keyPoints: ["All depth-first traversals are O(n) time and O(h) space.", "Inorder of a BST is sorted.", "Level order needs a queue; the others use recursion or an explicit stack.", "Morris traversal achieves O(1) space with thread links."],
    applications: ["Serialising trees", "Evaluating expression trees", "Directory listing", "BST sorted output"],
    complexity: { time: "O(n)", space: "O(h) for DFS, O(w) for BFS" },
    pros: ["Every node visited exactly once", "Simple recursive form"],
    cons: ["Recursion depth can hit the stack limit", "Iterative versions need an explicit stack"],
    mistakes: ["Confusing preorder and postorder positions", "Forgetting the null base case"],
    practice: [pq("t2", "Build from traversals", "intermediate", "Reconstruct a binary tree from preorder and inorder.", "Preorder gives the root, inorder splits the subtrees.", [{ input: "pre [3,9,20,15,7], in [9,3,15,20,7]", expected: "root 3, left 9, right 20 with children 15,7" }], "The first preorder element is the root; its inorder position splits left and right subtrees; recurse.", ["Root = pre[0]", "Find it in inorder to split", "Recurse on both halves"])],
    quiz: [q("tq3", "Inorder traversal of a BST gives…", ["reverse sorted", "sorted ascending", "level order", "random order"], 1, "Left < node < right means inorder visits in ascending key order.")],
  }),
  T("bst", "Binary Search Tree", "intermediate", "left < node < right gives ordered O(log n) operations.", "bst-insert", { values: [50, 30, 70, 20, 40, 60, 80, 45] }, {
    intro: "A BST keeps every left subtree smaller and every right subtree larger than the node. Search, insert and delete follow a single root-to-leaf path, so they cost O(h). If the tree is balanced, h = O(log n); if you insert sorted data, it degenerates into a linked list with h = n.",
    keyPoints: ["Inorder traversal is sorted.", "Average O(log n), worst O(n) when unbalanced.", "Insertion of sorted input is the worst case.", "Self-balancing trees (AVL, Red-Black) guarantee O(log n)."],
    applications: ["Ordered maps/sets", "Range queries", "In-memory indexes", "Databases (B-trees are the generalisation)"],
    complexity: { time: "search/insert/delete O(h) → O(log n) balanced, O(n) worst", space: "O(n)" },
    pros: ["Ordered iteration", "Fast search when balanced", "Simple to implement"],
    cons: ["Degenerates on sorted input", "No O(1) lookup like hashing"],
    mistakes: ["Deleting a two-child node by copying the predecessor's value without deleting the predecessor", "Assuming O(log n) without balancing"],
    practice: [
      pq("t3", "Validate a BST", "intermediate", "Check whether a binary tree is a valid BST.", "Pass down (min, max) bounds.", [{ input: "root 2, left 1, right 3", expected: "valid" }, { input: "root 2, left 3", expected: "invalid" }], "Recurse with an allowed range; each node must lie strictly inside it.", ["Start with (-∞, ∞)", "Go left with max = node.value", "Go right with min = node.value"]),
      pq("t4", "Kth smallest", "intermediate", "Find the kth smallest element in a BST.", "Inorder traversal stops at the kth visit.", [{ input: "BST 50/30/70/20/40, k=3", expected: "40" }], "Inorder gives ascending order; count visits until k."),
    ],
    quiz: [
      q("tq4", "Worst-case search in an unbalanced BST is…", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 2, "A skewed tree is a linked list."),
      q("tq5", "Inserting 1,2,3,4,5 in order into an empty BST gives…", ["a balanced tree", "a right-skewed chain", "a complete tree", "a heap"], 1, "Each new key is larger, so it always goes right."),
    ],
  }),
  T("bst-delete", "BST Deletion", "intermediate", "Leaf, one child and two children cases.", "bst-delete", { values: [50, 30, 70, 20, 40, 60, 80], target: 50 }, {
    intro: "Deletion has three cases. Leaf: unlink it. One child: splice the child up. Two children: replace the node's value with its in-order successor (the smallest key in the right subtree) and delete that successor instead.",
    keyPoints: ["The successor has at most one (right) child, so its deletion is a simpler case.", "The BST property is preserved after all three cases.", "Deletion can reduce balance — AVL trees rebalance afterwards."],
    applications: ["Ordered maps", "Database deletes", "Index maintenance"],
    complexity: { time: "O(h)", space: "O(h) recursive" },
    pros: ["Preserves ordering", "No bulk reorganisation"],
    cons: ["Three cases to get right", "Recursive deletion is easy to corrupt"],
    mistakes: ["Deleting the successor node but leaving the old value", "Not handling the root deletion case"],
    practice: [pq("t5", "Delete a two-child node", "intermediate", "Delete 50 from a BST containing 50/30/70/20/40/60/80.", "In-order successor.", [{ input: "delete 50", expected: "root becomes 60 (successor)" }], "Successor = leftmost node of the right subtree = 60. Copy 60 into the root and delete 60 from the right subtree.")],
    quiz: [q("tq6", "A node with two children is replaced by…", ["its left child", "its in-order successor", "the root", "any leaf"], 1, "The successor keeps the ordering intact.")],
  }),
  T("avl", "AVL Trees & Rotations", "advanced", "Self-balancing BST with guaranteed O(log n) height.", "avl-insert", { values: [10, 20, 30, 40, 50, 25] }, {
    intro: "An AVL tree stores the balance factor (height(left) − height(right)) at every node and rebalances with rotations whenever a factor reaches ±2. LL and RR need a single rotation; LR and RL need two.",
    keyPoints: ["balance = h(left) − h(right) must stay in [-1, 1].", "Right rotation fixes a left-heavy (LL) imbalance; left rotation fixes RR.", "LR: rotate the child left, then the node right (and mirrored for RL).", "Height is always ≤ 1.44 log₂ n → O(log n) operations."],
    applications: ["In-memory ordered sets/maps", "Databases", "Memory allocators"],
    complexity: { time: "O(log n) guaranteed for search/insert/delete", space: "O(n)" },
    pros: ["Strict balance → faster lookups than Red-Black trees", "Deterministic height bound"],
    cons: ["More rotations on insert", "Extra height field per node"],
    mistakes: ["Updating heights after rotation in the wrong order", "Detecting the case from the wrong node"],
    practice: [pq("t6", "Identify the rotation", "advanced", "Insert 10, 20, 30 into an AVL tree — which case occurs?", "Two right-heavy insertions in a row.", [{ input: "insert 10, 20, 30", expected: "RR case → single left rotation" }], "Insert 10 → 20 right child → 30 right child of 20 → balance of 10 is −2 and the right child is right-heavy ⇒ RR ⇒ one left rotation makes 20 the root.")],
    quiz: [
      q("tq7", "An LR imbalance is fixed by…", ["one right rotation", "left rotation on the child then right on the node", "two left rotations", "rebuilding the tree"], 1, "LR = rotate the left child left, then rotate the node right."),
      q("tq8", "AVL trees guarantee…", ["O(1) search", "O(log n) height", "O(n) insert", "sorted array storage"], 1, "The height bound is what makes all operations logarithmic."),
    ],
  }),
];

const heaps: Topic[] = [
  Hh("heap-basics", "Min & Max Heaps", "beginner", "A complete binary tree in an array with the heap property.", "heap-min-insert", { values: [10, 20, 15, 30, 40], target: 5 }, {
    intro: "A binary heap is a complete binary tree where every parent is smaller (min-heap) or larger (max-heap) than its children. Completeness lets it live in a plain array: children of i are 2i+1 and 2i+2, parent is (i−1)/2 — no pointers at all.",
    keyPoints: ["The root is always the minimum (or maximum).", "Insert = append + sift-up: O(log n).", "Extract root = swap with the last element + sift-down: O(log n).", "Building a heap from n elements bottom-up is O(n), not O(n log n)."],
    applications: ["Priority queues", "Heapsort", "Dijkstra / Prim", "K-way merge", "Scheduling"],
    complexity: { time: "insert/extract O(log n), peek O(1), build O(n)", space: "O(n) or O(1) in place" },
    pros: ["Array-backed, cache friendly", "Guaranteed logarithmic operations", "O(1) access to the extreme element"],
    cons: ["No efficient arbitrary search (O(n))", "Not sorted — only the extreme is guaranteed"],
    mistakes: ["Using 1-based formulas on a 0-based array", "Comparing the wrong child during sift-down", "Forgetting to shrink the heap size before sifting"],
    practice: [
      pq("hh1", "Array→heap", "beginner", "Which index is the parent of node 5 (0-based)?", "(i-1)/2.", [{ input: "i = 5", expected: "2" }], "(5−1)/2 = 2. Children of 2 are 5 and 6."),
      pq("hh2", "Kth smallest", "intermediate", "Find the kth smallest of n numbers in O(n log k).", "Max-heap of size k.", [{ input: "[7,10,4,3,20,15], k=3", expected: "7" }], "Keep a max-heap of size k; the root is the kth smallest once processed."),
    ],
    quiz: [
      q("hhq1", "In a min-heap the minimum is at…", ["the last index", "index 0", "a leaf", "anywhere"], 1, "The heap property pushes the smallest value to the root."),
      q("hhq2", "Building a heap from an array is…", ["O(n log n)", "O(n)", "O(log n)", "O(n²)"], 1, "The bottom-up heapify sum is a convergent series — linear overall."),
    ],
  }),
  Hh("heapify-heapsort", "Heapify & Heap Sort", "intermediate", "Build in O(n), sort in O(n log n) in place.", "heap-heapify", { values: [9, 4, 7, 1, 8, 2, 6] }, {
    intro: "Heapify converts an arbitrary array into a heap by sifting down from the last internal node to the root. Heap sort then repeatedly swaps the root (max) with the last element and sifts down over a shrinking heap — in place and O(n log n) worst case.",
    keyPoints: ["Start sifting at index n/2 − 1 (the last parent).", "Heap sort is not stable.", "Worst case O(n log n) — unlike quick sort's O(n²).", "Not cache friendly: jumps across the array."],
    applications: ["Heapsort", "Priority queue construction", "Streaming medians (two heaps)"],
    complexity: { time: "O(n log n) sort, O(n) build", space: "O(1)" },
    pros: ["Guaranteed n log n", "In place"],
    cons: ["Unstable", "Poor cache locality vs quick sort"],
    mistakes: ["Sifting up instead of down when building a heap", "Not shrinking the logical heap size during the sort phase"],
    practice: [pq("hh3", "Why O(n)?", "advanced", "Explain why build-heap is O(n) while n insertions are O(n log n).", "Most nodes are near the bottom and sift very little.", [{ input: "n nodes", expected: "Σ (height work) = O(n)" }], "Half the nodes are leaves (0 work), a quarter sift 1 level, an eighth sift 2… the series sums to O(n).")],
    quiz: [q("hhq3", "Heap sort is…", ["stable and in-place", "in-place but unstable", "stable but O(n²)", "neither stable nor in-place"], 1, "Swapping non-adjacent elements breaks stability.")],
  }),
  Hh("priority-queue", "Priority Queues", "intermediate", "Heap-backed removal by priority.", "queue-priority", { values: [7, 3, 9, 1, 5] }, {
    intro: "A priority queue removes the element with the highest priority, not the oldest. A binary heap implements insert and extract in O(log n) and peek in O(1). A decrease-key operation is what Dijkstra needs (indexed heaps or lazy deletion).",
    keyPoints: ["Heap array ↔ tree: index 0 is the extreme.", "Lazy deletion: push updated entries and skip stale ones on pop.", "Binomial/Fibonacci heaps give better amortised bounds for merge-heavy workloads."],
    applications: ["Dijkstra, Prim, A*", "OS task scheduling", "Event simulation", "Top-k streaming"],
    complexity: { time: "insert O(log n), extract O(log n), peek O(1)", space: "O(n)" },
    pros: ["Efficient ordering by priority", "Array-backed"],
    cons: ["No O(1) arbitrary delete/search", "Ordering only, not full sorting"],
    mistakes: ["Using a sorted array (O(n) insert)", "Comparing priorities in the wrong direction"],
    practice: [pq("hh4", "Top-K frequent", "intermediate", "Return the k most frequent elements.", "Count with a map, then a heap of size k.", [{ input: "[1,1,1,2,2,3], k=2", expected: "[1,2]" }], "Frequency map + min-heap of size k ordered by frequency → O(n log k).")],
    quiz: [q("hhq4", "A priority queue extract is…", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 1, "Removing the root requires a sift-down.")],
  }),
];

const tries: Topic[] = [
  Tr("trie-insert", "Trie Insertion", "intermediate", "Character-by-character prefix tree.", "trie-insert", { text: "cat car card dog" }, {
    intro: "A trie (prefix tree) stores strings by shared prefixes: each level corresponds to one character. Inserting a word walks/creates a path and sets an isEnd flag on the final node.",
    keyPoints: ["Common prefixes are stored once.", "Lookup costs O(L) where L is the word length — independent of the number of stored words.", "Memory can be large for sparse, long keys (use a radix/ternary search tree to compress)."],
    applications: ["Autocomplete", "Spell checkers", "IP routing (longest prefix match)", "Word games"],
    complexity: { time: "insert/search O(L)", space: "O(ALPHABET × total nodes) worst case" },
    pros: ["Prefix queries are natural", "Fast, dictionary-size independent lookups"],
    cons: ["High memory for large alphabets", "Slower than hashing for exact lookups"],
    mistakes: ["Forgetting the isEnd flag (a prefix is not a word)", "Not handling empty strings"],
    practice: [pq("trq1", "Word search", "beginner", "Decide whether an exact word exists in a trie.", "Walk the path and check isEnd.", [{ input: "trie {cat, car}, query 'ca'", expected: "false (prefix only)" }], "The path exists but isEnd is false, so 'ca' is not a stored word.")],
    quiz: [
      q("trq1", "Trie search complexity depends on…", ["the number of words", "the length of the query", "the alphabet size", "the load factor"], 1, "You walk one node per character."),
      q("trq2", "A node's isEnd flag means…", ["the node is a leaf", "a word terminates here", "the prefix is unique", "the trie is full"], 1, "Paths can continue past a word's end."),
    ],
  }),
  Tr("trie-prefix", "Prefix Search", "intermediate", "Autocomplete in O(prefix + matches).", "trie-prefix", { text: "cat car card dog dawn" }, {
    intro: "Prefix search walks the prefix, then collects every isEnd node in the subtree below it. That is exactly what autocomplete does: type a few letters, get every completion.",
    keyPoints: ["Walk the prefix (O(L)), then DFS the subtree.", "Sort children for alphabetical output.", "Compressed tries (radix trees) merge single-child chains."],
    applications: ["Search autocomplete", "Contact search", "Longest-prefix IP routing", "Keyword filters"],
    complexity: { time: "O(L + number of matches)", space: "O(total nodes)" },
    pros: ["Fast prefix queries", "Natural grouping by prefix"],
    cons: ["Subtree traversal can be large for short prefixes"],
    mistakes: ["Returning prefixes as words", "Not limiting the number of collected suggestions"],
    practice: [pq("trq2", "Autocomplete", "intermediate", "List all words starting with 'ca' in {cat, car, card, dog}.", "Walk 'c','a' then DFS.", [{ input: "prefix 'ca'", expected: "[cat, car, card]" }], "Walk to node 'a' then collect isEnd nodes in its subtree.")],
    quiz: [q("trq3", "Tries shine at…", ["exact lookups only", "prefix queries", "range queries on numbers", "priority ordering"], 1, "Shared prefixes are physically shared nodes.")],
  }),
];

const graphs: Topic[] = [
  G("graph-representation", "Graph Representation", "beginner", "Matrix vs list, directed vs undirected, weighted.", "graph-representation", { graph: DEMO_GRAPH }, {
    intro: "A graph G = (V, E) can be directed or undirected, weighted or unweighted. Two standard representations: an adjacency matrix (V×V grid, O(1) edge test, O(V²) space) and an adjacency list (V lists, O(V+E) space, the default for sparse graphs).",
    keyPoints: ["Sparse (E ≈ V): use a list. Dense (E ≈ V²): a matrix is fine.", "Undirected edges appear twice in a list.", "Edge weights can live in the matrix cell or in the list node.", "Self-loops and parallel edges need special handling."],
    applications: ["Social networks", "Maps and routing", "Dependency graphs (build systems)", "State machines"],
    complexity: { time: "matrix edge test O(1), list O(deg)", space: "O(V²) vs O(V+E)" },
    pros: ["List: memory efficient for sparse graphs", "Matrix: trivial edge test, great for Floyd-Warshall"],
    cons: ["List: no O(1) edge test", "Matrix: O(V²) memory blows up quickly"],
    mistakes: ["Storing an undirected edge only once", "Indexing matrix/list with node labels instead of 0..V-1"],
    practice: [pq("g1", "Pick a representation", "beginner", "10,000 nodes, 20,000 edges — matrix or list?", "Compare V² with V+E.", [{ input: "V=10000, E=20000", expected: "adjacency list (10⁸ vs 3×10⁴ entries)" }], "A matrix would need 100 million cells for 20 thousand edges.")],
    quiz: [
      q("gq1", "Adjacency list space is…", ["O(V²)", "O(V+E)", "O(E)", "O(V)"], 1, "Each node has a list; total entries = 2E for undirected graphs."),
      q("gq2", "Edge lookup in an adjacency matrix is…", ["O(1)", "O(deg)", "O(log V)", "O(V)"], 0, "Direct index into the grid."),
    ],
  }),
  G("bfs", "Breadth-First Search", "beginner", "Level-by-level exploration with a queue.", "graph-bfs", { graph: DEMO_GRAPH }, {
    intro: "BFS visits the source, then its neighbours, then their neighbours. Using a queue, it explores in rings of increasing distance, so in an unweighted graph the first time you reach a node is via a shortest path.",
    keyPoints: ["Queue + visited set (mark on enqueue, not on dequeue).", "O(V+E) time, O(V) space.", "Gives shortest paths and connected components in unweighted graphs.", "Bipartite checking and level-order traversal use BFS."],
    applications: ["Shortest path in unweighted graphs", "Web crawlers", "Social network degrees of separation", "Level-order tree traversal"],
    complexity: { time: "O(V+E)", space: "O(V)" },
    pros: ["Optimal for unweighted shortest paths", "Never revisits a node"],
    cons: ["Memory heavy (stores the whole frontier)", "Not optimal with weighted edges"],
    mistakes: ["Marking nodes visited on dequeue (causes duplicates in the queue)", "Using BFS for weighted shortest paths"],
    practice: [pq("g2", "Shortest path length", "beginner", "Find the minimum number of edges from node 0 to node 5.", "BFS with a distance map.", [{ input: "graph 0-1, 1-2, 2-3, 3-4, 4-5", expected: "5" }], "BFS from 0 records the first (shortest) distance for each node.")],
    quiz: [q("gq3", "BFS uses…", ["a stack", "a queue", "a heap", "a trie"], 1, "FIFO order gives level-by-level exploration.")],
  }),
  G("dfs", "Depth-First Search", "beginner", "Go deep first, backtrack when stuck.", "graph-dfs", { graph: DEMO_GRAPH }, {
    intro: "DFS follows one path as far as possible before backtracking. It is naturally recursive (or uses an explicit stack). It is the skeleton for cycle detection, topological sorting, SCC and maze solving.",
    keyPoints: ["O(V+E) time, O(V) space for the visited array plus O(h) recursion.", "Pre/post numbering enables topological order and cycle detection.", "Recursive DFS can overflow the stack on deep graphs — use an explicit stack.", "DFS does not give shortest paths."],
    applications: ["Cycle detection", "Topological sort", "Maze solving", "Connected components/SCC", "Backtracking"],
    complexity: { time: "O(V+E)", space: "O(V)" },
    pros: ["Low memory (one path at a time)", "Foundation for many algorithms"],
    cons: ["No shortest path guarantee", "Stack depth risk"],
    mistakes: ["Infinite loops without a visited set", "Not marking visited before recursing"],
    practice: [pq("g3", "Count components", "intermediate", "Count connected components with DFS.", "Run DFS from every unvisited node.", [{ input: "edges 0-1, 2-3, 4", expected: "3 components" }], "Each DFS start on an unvisited node discovers exactly one component.")],
    quiz: [q("gq4", "DFS uses…", ["a queue", "a stack (or recursion)", "a heap", "hashing"], 1, "LIFO order matches going deep first.")],
  }),
  G("cycle-topo", "Cycles, Components & Topological Sort", "intermediate", "Kahn's algorithm and back edges.", "graph-topo", { graph: { ...DEMO_GRAPH, directed: true } }, {
    intro: "A directed acyclic graph (DAG) can be linearly ordered so every edge points forwards — a topological order. Kahn's algorithm repeatedly removes nodes with in-degree 0. If it cannot emit all nodes, the graph has a cycle.",
    keyPoints: ["In-degree array + queue; O(V+E).", "A cycle in a directed graph appears as a back edge during DFS (a GRAY neighbour).", "Undirected cycle detection: any visited non-parent neighbour.", "Topological order is not unique."],
    applications: ["Build systems (make, npm)", "Course prerequisites", "Spreadsheet recalculation", "Instruction scheduling"],
    complexity: { time: "O(V+E)", space: "O(V)" },
    pros: ["Linear time", "Detects cycles as a side effect"],
    cons: ["Only valid on DAGs", "Multiple valid orders can confuse tests"],
    mistakes: ["Running topological sort on an undirected graph", "Not detecting the partial-output cycle case"],
    practice: [pq("g4", "Course schedule", "intermediate", "Given prerequisites, decide whether all courses can be finished.", "Detect a cycle in the directed graph.", [{ input: "[[1,0],[0,1]]", expected: "false (cycle)" }], "Build the directed graph; a topological order exists iff there is no cycle.")],
    quiz: [
      q("gq5", "A topological order exists only for…", ["undirected graphs", "DAGs", "weighted graphs", "complete graphs"], 1, "Cycles make a valid ordering impossible."),
      q("gq6", "In directed DFS, a GRAY neighbour means…", ["the node is finished", "a back edge → cycle", "the graph is bipartite", "nothing"], 1, "Gray = on the current path, so reaching it again closes a cycle."),
    ],
  }),
  G("dijkstra", "Dijkstra & Bellman-Ford", "intermediate", "Single-source shortest paths with and without negative weights.", "graph-dijkstra", { graph: DEMO_GRAPH }, {
    intro: "Dijkstra greedily finalises the unfinalised node with the smallest tentative distance and relaxes its outgoing edges — O((V+E) log V) with a heap. It requires non-negative weights. Bellman-Ford relaxes every edge V−1 times, costing O(V·E), but it detects negative cycles and handles negative weights.",
    keyPoints: ["Dijkstra: non-negative weights only; greedy and provably optimal under that assumption.", "Bellman-Ford: V−1 full relaxation passes; one extra pass detects negative cycles.", "If a node is still reachable via a negative cycle, distances keep decreasing.", "Floyd-Warshall covers all pairs in O(V³)."],
    applications: ["GPS navigation", "Network routing (OSPF)", "Currency arbitrage detection (negative cycles)", "Robotics path planning"],
    complexity: { time: "Dijkstra O((V+E) log V); Bellman-Ford O(V·E)", space: "O(V)" },
    pros: ["Dijkstra: fast in practice", "Bellman-Ford: handles negative weights"],
    cons: ["Dijkstra fails with negative edges", "Bellman-Ford is slow for large graphs"],
    mistakes: ["Running Dijkstra with negative weights", "Forgetting the finalisation/visited check", "Stopping Bellman-Ford early only when nothing changed"],
    practice: [pq("g5", "Negative edge", "intermediate", "Which algorithm handles a graph with a −4 edge?", "Dijkstra's greedy proof breaks.", [{ input: "edge weight -4", expected: "Bellman-Ford" }], "Dijkstra finalises nodes too early; negative edges can later improve an already finalised distance.")],
    quiz: [
      q("gq7", "Dijkstra requires…", ["a DAG", "non-negative weights", "integer weights", "an adjacency matrix"], 1, "The greedy choice is only safe when adding an edge cannot decrease a distance."),
      q("gq8", "Bellman-Ford detects negative cycles with…", ["V passes", "one extra relaxation pass", "a topological sort", "a heap"], 1, "If a V-th pass still relaxes an edge, a negative cycle is reachable."),
    ],
  }),
  G("all-pairs", "Floyd-Warshall", "advanced", "All-pairs shortest paths by dynamic programming.", "graph-floyd", { graph: DEMO_GRAPH }, {
    intro: "Floyd-Warshall builds the all-pairs distance matrix by allowing one extra intermediate node per round: d[i][j] = min(d[i][j], d[i][k] + d[k][j]) for k = 0..V−1. Three nested loops, O(V³), and it handles negative edges (but not negative cycles).",
    keyPoints: ["k must be the OUTER loop.", "O(V³) time and O(V²) space.", "Works on adjacency matrices; detects negative cycles when d[i][i] < 0.", "Transitive closure uses the same shape with OR instead of +."],
    applications: ["Small dense graphs", "Routing tables", "Transitive closure", "All-pairs reachability"],
    complexity: { time: "O(V³)", space: "O(V²)" },
    pros: ["Simple three-loop implementation", "Handles negative edges"],
    cons: ["Cubic time limits it to small graphs", "O(V²) memory"],
    mistakes: ["Putting k as the innermost loop (still 'works' but is wrong for the DP interpretation and slower)", "Not initialising self-distances to 0"],
    practice: [pq("g6", "Loop order", "advanced", "Why must k be the outer loop in Floyd-Warshall?", "Each k round depends on the previous k−1 matrix.", [{ input: "dp over intermediates", expected: "k outer, i and j inner" }], "d^(k) is computed from d^(k−1); swapping the order breaks the dependency.")],
    quiz: [q("gq9", "Floyd-Warshall complexity is…", ["O(V+E)", "O(V³)", "O(E log V)", "O(V² log V)"], 1, "Three nested loops over V.")],
  }),
  G("mst", "Minimum Spanning Tree (Prim / Kruskal)", "advanced", "Connect all nodes at minimum total weight.", "graph-kruskal", { graph: DEMO_GRAPH }, {
    intro: "A spanning tree connects all V nodes with V−1 edges. Prim grows one tree, always taking the cheapest edge leaving it; Kruskal sorts all edges and accepts any edge whose endpoints are in different components (checked with Union-Find). Both are greedy and both are provably optimal.",
    keyPoints: ["MST has exactly V−1 edges.", "Prim: O(E log V) with a heap. Kruskal: O(E log E) for the sort.", "Kruskal needs Union-Find (path compression + union by rank).", "Both fail on disconnected graphs — you get a forest."],
    applications: ["Network/cable design", "Clustering", "Image segmentation", "Approximation algorithms"],
    complexity: { time: "Prim O(E log V); Kruskal O(E log E)", space: "O(V+E)" },
    pros: ["Optimal", "Greedy with a clean proof (cut property)"],
    cons: ["Requires connected graphs for a single tree", "Kruskal's sort dominates on dense graphs"],
    mistakes: ["Using Dijkstra's distance instead of the edge weight for Prim", "Forgetting the cycle check in Kruskal", "Assuming an MST is unique with equal weights"],
    practice: [pq("g7", "Edge count", "beginner", "How many edges are in an MST of a graph with V nodes?", "A tree on V nodes has V−1 edges.", [{ input: "V = 10", expected: "9" }], "A spanning tree is a tree, so V−1 edges.")],
    quiz: [
      q("gq10", "Kruskal checks for cycles using…", ["a queue", "Union-Find", "a heap", "DFS on the MST only"], 1, "find(u) != find(v) means the edge is safe."),
      q("gq11", "Prim's algorithm grows…", ["many trees at once", "one tree from a start node", "a shortest-path tree", "a topological order"], 1, "Kruskal is the one that grows a forest."),
    ],
  }),
];

export const MODULES_C: Module[] = [
  { slug: "trees", title: "Trees", tagline: "Hierarchy, BST, traversals and AVL rotations", icon: "🌳", phase: 3, topics: trees },
  { slug: "heaps", title: "Heaps", tagline: "Array-backed complete trees and priority queues", icon: "⛰", phase: 3, topics: heaps },
  { slug: "tries", title: "Tries", tagline: "Prefix trees for strings", icon: "ᴛ", phase: 3, topics: tries },
  { slug: "graphs", title: "Graphs", tagline: "Traversals, shortest paths and spanning trees", icon: "🕸", phase: 4, topics: graphs },
];

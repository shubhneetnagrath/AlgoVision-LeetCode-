export interface CodeSample {
  key: string;
  title: string;
  java: string;
  c: string;
  cpp: string;
  python: string;
}

/** Reference implementations used by the Code Playground.  These are the same
 *  algorithms that the visualiser animates — the Python/C/C++ versions are
 *  reference source, while the JavaScript versions in src/lib/algorithms are
 *  what actually executes in the browser. */
const RAW_SAMPLES: Omit<CodeSample, "java">[] = [
  {
    key: "sort-bubble",
    title: "Bubble Sort",
    c: `#include <stdio.h>
void bubbleSort(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - i - 1; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                swapped = 1;
            }
        }
        if (!swapped) break;   /* already sorted */
    }
}`,
    cpp: `#include <vector>
void bubbleSort(std::vector<int>& a) {
    for (size_t i = 0; i + 1 < a.size(); i++) {
        bool swapped = false;
        for (size_t j = 0; j + 1 < a.size() - i; j++) {
            if (a[j] > a[j + 1]) { std::swap(a[j], a[j + 1]); swapped = true; }
        }
        if (!swapped) break;
    }
}`,
    python: `def bubble_sort(a: list[int]) -> list[int]:
    for i in range(len(a) - 1):
        swapped = False
        for j in range(len(a) - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a`,
  },
  {
    key: "sort-merge",
    title: "Merge Sort",
    c: `void merge(int a[], int lo, int mid, int hi) {
    int tmp[1000], i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi)  tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}
void mergeSort(int a[], int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    merge(a, lo, mid, hi);
}`,
    cpp: `void mergeSort(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, lo, mid);
    mergeSort(a, mid + 1, hi);
    std::inplace_merge(a.begin() + lo, a.begin() + mid + 1, a.begin() + hi + 1);
}`,
    python: `def merge_sort(a: list[int]) -> list[int]:
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`,
  },
  {
    key: "sort-quick",
    title: "Quick Sort (Lomuto partition)",
    c: `int partition(int a[], int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
    int t = a[i]; a[i] = a[hi]; a[hi] = t;
    return i;
}
void quickSort(int a[], int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}`,
    cpp: `int partition(std::vector<int>& a, int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++)
        if (a[j] < pivot) std::swap(a[i++], a[j]);
    std::swap(a[i], a[hi]);
    return i;
}
void quickSort(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}`,
    python: `def quick_sort(a: list[int], lo: int = 0, hi: int | None = None) -> list[int]:
    hi = len(a) - 1 if hi is None else hi
    if lo >= hi:
        return a
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)
    return a`,
  },
  {
    key: "search-binary",
    title: "Binary Search",
    c: `int binarySearch(int a[], int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;   /* no overflow */
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
    cpp: `int binarySearch(const std::vector<int>& a, int target) {
    int lo = 0, hi = static_cast<int>(a.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        a[mid] < target ? lo = mid + 1 : hi = mid - 1;
    }
    return -1;
}`,
    python: `def binary_search(a: list[int], target: int) -> int:
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  },
  {
    key: "search-linear",
    title: "Linear Search",
    c: `int linearSearch(int a[], int n, int target) {
    for (int i = 0; i < n; i++)
        if (a[i] == target) return i;
    return -1;
}`,
    cpp: `int linearSearch(const std::vector<int>& a, int target) {
    for (int i = 0; i < (int)a.size(); i++)
        if (a[i] == target) return i;
    return -1;
}`,
    python: `def linear_search(a: list[int], target: int) -> int:
    for i, value in enumerate(a):
        if value == target:
            return i
    return -1`,
  },
  {
    key: "bst-insert",
    title: "BST Insertion",
    c: `typedef struct Node { int v; struct Node *l, *r; } Node;
Node* insert(Node* root, int v) {
    if (!root) { Node* n = malloc(sizeof(Node)); n->v = v; n->l = n->r = NULL; return n; }
    if (v < root->v)      root->l = insert(root->l, v);
    else if (v > root->v) root->r = insert(root->r, v);
    return root;               /* duplicates ignored */
}`,
    cpp: `struct Node { int v; Node *l = nullptr, *r = nullptr; Node(int x): v(x) {} };
Node* insert(Node* root, int v) {
    if (!root) return new Node(v);
    if (v < root->v) root->l = insert(root->l, v);
    else if (v > root->v) root->r = insert(root->r, v);
    return root;
}`,
    python: `class Node:
    def __init__(self, v: int):
        self.v, self.l, self.r = v, None, None

def insert(root: "Node | None", v: int) -> "Node":
    if root is None:
        return Node(v)
    if v < root.v:
        root.l = insert(root.l, v)
    elif v > root.v:
        root.r = insert(root.r, v)
    return root`,
  },
  {
    key: "tree-inorder",
    title: "Inorder Traversal",
    c: `void inorder(Node* root) {
    if (!root) return;
    inorder(root->l);
    printf("%d ", root->v);
    inorder(root->r);
}`,
    cpp: `void inorder(Node* root) {
    if (!root) return;
    inorder(root->l);
    std::cout << root->v << ' ';
    inorder(root->r);
}`,
    python: `def inorder(root) -> list[int]:
    if root is None:
        return []
    return inorder(root.l) + [root.v] + inorder(root.r)`,
  },
  {
    key: "stack-basic",
    title: "Stack (array based)",
    c: `#define MAX 100
int s[MAX], top = -1;
int push(int v) { if (top == MAX - 1) return 0; s[++top] = v; return 1; }
int  pop(void)  { return top < 0 ? -1 : s[top--]; }
int  peek(void) { return top < 0 ? -1 : s[top];   }`,
    cpp: `#include <stack>
std::stack<int> s;
s.push(5);
if (!s.empty()) { int top = s.top(); s.pop(); }`,
    python: `stack: list[int] = []
stack.append(5)      # push
if stack:
    top = stack.pop()   # pop`,
  },
  {
    key: "queue-basic",
    title: "Queue (circular buffer)",
    c: `#define CAP 5
int q[CAP], front = 0, count = 0;
int enqueue(int v) { if (count == CAP) return 0; q[(front + count) % CAP] = v; count++; return 1; }
int dequeue(void)  { if (!count) return -1; int v = q[front]; front = (front + 1) % CAP; count--; return v; }`,
    cpp: `#include <queue>
std::queue<int> q;
q.push(5);            // enqueue
if (!q.empty()) { int f = q.front(); q.pop(); }  // dequeue`,
    python: `from collections import deque
q: deque[int] = deque()
q.append(5)      # enqueue
if q:
    first = q.popleft()`,
  },
  {
    key: "hash-chaining",
    title: "Hash Table with Chaining",
    c: `#define SIZE 7
typedef struct E { char* key; int v; struct E* next; } E;
E* table[SIZE] = {0};
unsigned hash(const char* k) {
    unsigned h = 0;
    while (*k) h = (h * 31 + (unsigned)*k++) % SIZE;
    return h;
}
void put(const char* key, int v) {
    unsigned i = hash(key);
    E* e = malloc(sizeof(E)); e->key = (char*)key; e->v = v; e->next = table[i]; table[i] = e;
}`,
    cpp: `#include <unordered_map>
std::unordered_map<std::string, int> table;
table["cat"] = 3;                 // insert
if (auto it = table.find("cat"); it != table.end()) it->second;`,
    python: `def hash_key(key: str, size: int) -> int:
    h = 0
    for ch in key:
        h = (h * 31 + ord(ch)) % size
    return h

table: dict[str, int] = {}
table["cat"] = 3        # insert
value = table.get("cat")  # lookup`,
  },
  {
    key: "graph-bfs",
    title: "BFS",
    c: `int visited[100];
void bfs(int adj[][100], int n, int src) {
    int queue[100], head = 0, tail = 0;
    visited[src] = 1; queue[tail++] = src;
    while (head < tail) {
        int u = queue[head++];
        for (int v = 0; v < n; v++)
            if (adj[u][v] && !visited[v]) { visited[v] = 1; queue[tail++] = v; }
    }
}`,
    cpp: `#include <queue>
#include <vector>
std::vector<int> bfs(const std::vector<std::vector<int>>& adj, int src) {
    std::vector<int> order, visited(adj.size(), 0);
    std::queue<int> q; q.push(src); visited[src] = 1;
    while (!q.empty()) {
        int u = q.front(); q.pop(); order.push_back(u);
        for (int v : adj[u]) if (!visited[v]) { visited[v] = 1; q.push(v); }
    }
    return order;
}`,
    python: `from collections import deque
def bfs(adj: list[list[int]], src: int) -> list[int]:
    visited, order, q = {src}, [], deque([src])
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            if v not in visited:
                visited.add(v)
                q.append(v)
    return order`,
  },
  {
    key: "graph-dijkstra",
    title: "Dijkstra",
    c: `#define INF 1e9
void dijkstra(int n, int w[][100], int src, int dist[]) {
    int done[100] = {0};
    for (int i = 0; i < n; i++) dist[i] = INF;
    dist[src] = 0;
    for (int it = 0; it < n; it++) {
        int u = -1;
        for (int i = 0; i < n; i++) if (!done[i] && (u == -1 || dist[i] < dist[u])) u = i;
        done[u] = 1;
        for (int v = 0; v < n; v++)
            if (w[u][v] != INF && dist[u] + w[u][v] < dist[v]) dist[v] = dist[u] + w[u][v];
    }
}`,
    cpp: `#include <queue>
#include <vector>
std::vector<int> dijkstra(const std::vector<std::vector<std::pair<int,int>>>& adj, int src) {
    std::vector<int> dist(adj.size(), INT_MAX);
    std::priority_queue<std::pair<int,int>, std::vector<std::pair<int,int>>, std::greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d != dist[u]) continue;           // stale entry
        for (auto [v, w] : adj[u])
            if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pq.push({dist[v], v}); }
    }
    return dist;
}`,
    python: `import heapq
def dijkstra(adj: list[list[tuple[int, int]]], src: int) -> list[int]:
    dist = [float("inf")] * len(adj)
    dist[src] = 0
    pq = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d != dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist`,
  },
  {
    key: "dp-knapsack",
    title: "0/1 Knapsack (1-D DP)",
    c: `int knapsack(int n, int cap, int v[], int w[]) {
    int dp[1000] = {0};
    for (int i = 0; i < n; i++)
        for (int c = cap; c >= w[i]; c--)          /* downwards: 0/1 */
            if (dp[c - w[i]] + v[i] > dp[c]) dp[c] = dp[c - w[i]] + v[i];
    return dp[cap];
}`,
    cpp: `int knapsack(const std::vector<int>& v, const std::vector<int>& w, int cap) {
    std::vector<int> dp(cap + 1, 0);
    for (size_t i = 0; i < v.size(); i++)
        for (int c = cap; c >= w[i]; c--)
            dp[c] = std::max(dp[c], dp[c - w[i]] + v[i]);
    return dp[cap];
}`,
    python: `def knapsack(v: list[int], w: list[int], cap: int) -> int:
    dp = [0] * (cap + 1)
    for vi, wi in zip(v, w):
        for c in range(cap, wi - 1, -1):
            dp[c] = max(dp[c], dp[c - wi] + vi)
    return dp[cap]`,
  },
  {
    key: "dp-lcs",
    title: "Longest Common Subsequence",
    c: `int lcs(char* x, char* y) {
    int m = strlen(x), n = strlen(y), dp[100][100] = {0};
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = x[i-1] == y[j-1] ? dp[i-1][j-1] + 1
                                        : (dp[i-1][j] > dp[i][j-1] ? dp[i-1][j] : dp[i][j-1]);
    return dp[m][n];
}`,
    cpp: `int lcs(const std::string& x, const std::string& y) {
    std::vector<std::vector<int>> dp(x.size() + 1, std::vector<int>(y.size() + 1, 0));
    for (size_t i = 1; i <= x.size(); i++)
        for (size_t j = 1; j <= y.size(); j++)
            dp[i][j] = x[i-1] == y[j-1] ? dp[i-1][j-1] + 1 : std::max(dp[i-1][j], dp[i][j-1]);
    return dp[x.size()][y.size()];
}`,
    python: `def lcs(x: str, y: str) -> int:
    m, n = len(x), len(y)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if x[i - 1] == y[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
  },
  {
    key: "back-nqueens",
    title: "N-Queens",
    c: `int cols[20], solutions = 0;
int safe(int row, int col) {
    for (int r = 0; r < row; r++)
        if (cols[r] == col || (cols[r] > col ? cols[r] - col : col - cols[r]) == row - r) return 0;
    return 1;
}
void solve(int row, int n) {
    if (row == n) { solutions++; return; }
    for (int col = 0; col < n; col++)
        if (safe(row, col)) { cols[row] = col; solve(row + 1, n); }
}`,
    cpp: `bool safe(const std::vector<int>& q, int row, int col) {
    for (int r = 0; r < row; r++)
        if (q[r] == col || std::abs(q[r] - col) == row - r) return false;
    return true;
}
int solve(std::vector<int>& q, int row, int n) {
    if (row == n) return 1;
    int total = 0;
    for (int col = 0; col < n; col++)
        if (safe(q, row, col)) { q[row] = col; total += solve(q, row + 1, n); }
    return total;
}`,
    python: `def n_queens(n: int) -> int:
    def safe(cols: list[int], row: int, col: int) -> bool:
        return all(cols[r] != col and abs(cols[r] - col) != row - r for r in range(row))
    def solve(cols: list[int], row: int) -> int:
        if row == n:
            return 1
        return sum(solve(cols + [col], row + 1) for col in range(n) if safe(cols, row, col))
    return solve([], 0)`,
  },
  {
    key: "rec-factorial",
    title: "Factorial (recursive)",
    c: `long long fact(int n) {
    if (n <= 1) return 1;            /* base case */
    return n * fact(n - 1);
}`,
    cpp: `long long fact(int n) {
    return n <= 1 ? 1 : n * fact(n - 1);
}`,
    python: `def fact(n: int) -> int:
    if n <= 1:
        return 1
    return n * fact(n - 1)`,
  },
  {
    key: "arr-two-pointers",
    title: "Two Pointers (pair sum)",
    c: `void twoSum(int a[], int n, int target, int* i1, int* i2) {
    int l = 0, r = n - 1;                 /* a must be sorted */
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) { *i1 = l; *i2 = r; return; }
        if (s < target) l++; else r--;
    }
    *i1 = *i2 = -1;
}`,
    cpp: `std::pair<int,int> twoSum(std::vector<int>& a, int target) {
    std::sort(a.begin(), a.end());
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        int s = a[l] + a[r];
        if (s == target) return {l, r};
        s < target ? l++ : r--;
    }
    return {-1, -1};
}`,
    python: `def two_sum_sorted(a: list[int], target: int) -> tuple[int, int] | None:
    l, r = 0, len(a) - 1
    while l < r:
        s = a[l] + a[r]
        if s == target:
            return l, r
        if s < target:
            l += 1
        else:
            r -= 1
    return None`,
  },
  {
    key: "trie-insert",
    title: "Trie Insert & Search",
    c: `typedef struct TN { struct TN* child[26]; int isEnd; } TN;
TN* newTrie(void) { return calloc(1, sizeof(TN)); }
void insert(TN* root, const char* word) {
    TN* node = root;
    for (const char* p = word; *p; p++) {
        int i = *p - 'a';
        if (!node->child[i]) node->child[i] = calloc(1, sizeof(TN));
        node = node->child[i];
    }
    node->isEnd = 1;
}`,
    cpp: `struct Trie {
    Trie* child[26] = {};
    bool isEnd = false;
    void insert(const std::string& w) {
        Trie* n = this;
        for (char c : w) { int i = c - 'a'; if (!n->child[i]) n->child[i] = new Trie(); n = n->child[i]; }
        n->isEnd = true;
    }
};`,
    python: `class Trie:
    def __init__(self):
        self.children: dict[str, "Trie"] = {}
        self.is_end = False

    def insert(self, word: str) -> None:
        node = self
        for ch in word:
            node = node.children.setdefault(ch, Trie())
        node.is_end = True`,
  },
  {
    key: "heap-min-insert",
    title: "Min Heap (insert / extract)",
    c: `int h[100], n = 0;
void heapPush(int v) {
    h[n++] = v;
    for (int i = n - 1; i > 0 && h[i] < h[(i - 1) / 2]; i = (i - 1) / 2) {
        int t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t;
    }
}
int heapPop(void) {
    int root = h[0]; h[0] = h[--n];
    for (int i = 0; ; ) {
        int l = 2 * i + 1, r = 2 * i + 2, best = i;
        if (l < n && h[l] < h[best]) best = l;
        if (r < n && h[r] < h[best]) best = r;
        if (best == i) break;
        int t = h[i]; h[i] = h[best]; h[best] = t; i = best;
    }
    return root;
}`,
    cpp: `#include <queue>
std::priority_queue<int, std::vector<int>, std::greater<int>> pq;   // min-heap
pq.push(5);
int smallest = pq.top(); pq.pop();`,
    python: `import heapq
h: list[int] = []
heapq.heappush(h, 5)
smallest = heapq.heappop(h)`,
  },
];

export const codeByKey = (key: string): CodeSample | undefined => CODE_SAMPLES.find((c) => c.key === key);

import { JAVA_BY_KEY } from "@/data/code-java";

export const CODE_SAMPLES: CodeSample[] = RAW_SAMPLES.map((s) => ({ ...s, java: JAVA_BY_KEY[s.key] ?? "" }));

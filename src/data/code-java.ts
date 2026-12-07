/** Java reference implementations — keys match src/data/code.ts exactly. */
export const JAVA_BY_KEY: Record<string, string> = {
  "sort-bubble": `public class BubbleSort {
    public static void sort(int[] a) {
        for (int i = 0; i < a.length - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < a.length - i - 1; j++) {
                if (a[j] > a[j + 1]) {
                    int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
                    swapped = true;
                }
            }
            if (!swapped) break;   // already sorted
        }
    }
}`,
  "sort-merge": `public class MergeSort {
    public static void sort(int[] a) { sort(a, 0, a.length - 1, new int[a.length]); }
    private static void sort(int[] a, int lo, int hi, int[] tmp) {
        if (lo >= hi) return;
        int mid = lo + (hi - lo) / 2;
        sort(a, lo, mid, tmp);
        sort(a, mid + 1, hi, tmp);
        for (int k = lo; k <= hi; k++) tmp[k] = a[k];
        int i = lo, j = mid + 1;
        for (int k = lo; k <= hi; k++) {
            if (i > mid) a[k] = tmp[j++];
            else if (j > hi) a[k] = tmp[i++];
            else if (tmp[j] < tmp[i]) a[k] = tmp[j++];
            else a[k] = tmp[i++];
        }
    }
}`,
  "sort-quick": `public class QuickSort {
    public static void sort(int[] a) { sort(a, 0, a.length - 1); }
    private static void sort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(a, lo, hi);
        sort(a, lo, p - 1);
        sort(a, p + 1, hi);
    }
    private static int partition(int[] a, int lo, int hi) {
        int pivot = a[hi], i = lo;
        for (int j = lo; j < hi; j++)
            if (a[j] < pivot) { int t = a[i]; a[i] = a[j]; a[j] = t; i++; }
        int t = a[i]; a[i] = a[hi]; a[hi] = t;
        return i;
    }
}`,
  "search-binary": `public class BinarySearch {
    public static int search(int[] a, int target) {
        int lo = 0, hi = a.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;          // overflow-safe
            if (a[mid] == target) return mid;
            if (a[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}`,
  "search-linear": `public class LinearSearch {
    public static int search(int[] a, int target) {
        for (int i = 0; i < a.length; i++)
            if (a[i] == target) return i;
        return -1;
    }
}`,
  "bst-insert": `class Node {
    int v; Node l, r;
    Node(int v) { this.v = v; }
}
public class Bst {
    public static Node insert(Node root, int v) {
        if (root == null) return new Node(v);
        if (v < root.v) root.l = insert(root.l, v);
        else if (v > root.v) root.r = insert(root.r, v);
        return root;                            // duplicates ignored
    }
}`,
  "tree-inorder": `public class Traversal {
    public static void inorder(Node root) {
        if (root == null) return;
        inorder(root.l);
        System.out.print(root.v + " ");
        inorder(root.r);
    }
}`,
  "stack-basic": `import java.util.ArrayDeque;
import java.util.Deque;

public class MyStack {
    private final Deque<Integer> s = new ArrayDeque<>();
    public void push(int x) { s.push(x); }        // O(1)
    public int pop()         { return s.pop(); }   // O(1), throws if empty
    public int peek()        { return s.peek(); }  // O(1)
    public boolean isEmpty() { return s.isEmpty(); }
}`,
  "queue-basic": `import java.util.ArrayDeque;
import java.util.Queue;

public class MyQueue {
    private final Queue<Integer> q = new ArrayDeque<>();
    public void enqueue(int x) { q.offer(x); }     // rear, O(1)
    public int dequeue()       { return q.poll(); } // front, O(1)
    public int front()         { return q.peek(); }
}`,
  "hash-chaining": `import java.util.HashMap;
import java.util.Map;

public class HashTable {
    // Java's HashMap IS a hash table with separate chaining
    // (long chains become red-black trees since Java 8).
    private final Map<String, Integer> table = new HashMap<>();
    public void put(String key, int value) { table.put(key, value); }
    public int get(String key) { return table.getOrDefault(key, -1); }
}`,
  "graph-bfs": `import java.util.*;

public class Bfs {
    public static List<Integer> bfs(List<List<Integer>> adj, int src) {
        List<Integer> order = new ArrayList<>();
        boolean[] visited = new boolean[adj.size()];
        Queue<Integer> q = new ArrayDeque<>();
        q.offer(src); visited[src] = true;
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : adj.get(u))
                if (!visited[v]) { visited[v] = true; q.offer(v); }
        }
        return order;
    }
}`,
  "graph-dijkstra": `import java.util.*;

public class Dijkstra {
    public static int[] dist(List<List<int[]>> adj, int src) { // adj: u -> {v, w}
        int n = adj.size();
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, src});
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int d = cur[0], u = cur[1];
            if (d != dist[u]) continue;                 // stale entry
            for (int[] e : adj.get(u)) {
                int v = e[0], w = e[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    pq.offer(new int[]{dist[v], v});
                }
            }
        }
        return dist;
    }
}`,
  "dp-knapsack": `public class Knapsack {
    public static int solve(int[] v, int[] w, int cap) {
        int[] dp = new int[cap + 1];
        for (int i = 0; i < v.length; i++)
            for (int c = cap; c >= w[i]; c--)           // downwards: 0/1
                dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);
        return dp[cap];
    }
}`,
  "dp-lcs": `public class Lcs {
    public static int lcs(String x, String y) {
        int m = x.length(), n = y.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = x.charAt(i - 1) == y.charAt(j - 1)
                        ? dp[i - 1][j - 1] + 1
                        : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
}`,
  "back-nqueens": `public class NQueens {
    static int[] cols;
    static int solutions;
    public static int solve(int n) {
        cols = new int[n]; solutions = 0;
        backtrack(0, n);
        return solutions;
    }
    private static void backtrack(int row, int n) {
        if (row == n) { solutions++; return; }
        for (int col = 0; col < n; col++)
            if (safe(row, col)) { cols[row] = col; backtrack(row + 1, n); }
    }
    private static boolean safe(int row, int col) {
        for (int r = 0; r < row; r++)
            if (cols[r] == col || Math.abs(cols[r] - col) == row - r) return false;
        return true;
    }
}`,
  "rec-factorial": `public class Factorial {
    public static long fact(int n) {
        if (n <= 1) return 1;              // base case
        return n * fact(n - 1);            // recursive case
    }
}`,
  "arr-two-pointers": `import java.util.Arrays;

public class TwoSum {
    public static int[] twoSum(int[] nums, int target) {   // nums must be sorted
        int l = 0, r = nums.length - 1;
        while (l < r) {
            int s = nums[l] + nums[r];
            if (s == target) return new int[]{l, r};
            if (s < target) l++; else r--;
        }
        return new int[]{-1, -1};
    }
}`,
  "trie-insert": `public class Trie {
    private static class Node {
        Node[] child = new Node[26];
        boolean isEnd;
    }
    private final Node root = new Node();

    public void insert(String word) {
        Node node = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (node.child[i] == null) node.child[i] = new Node();
            node = node.child[i];
        }
        node.isEnd = true;
    }

    public boolean search(String word) {
        Node node = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (node.child[i] == null) return false;
            node = node.child[i];
        }
        return node.isEnd;
    }
}`,
  "heap-min-insert": `import java.util.PriorityQueue;

public class MinHeapDemo {
    // PriorityQueue is a binary min-heap: O(log n) offer/poll, O(1) peek.
    public static void main(String[] args) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        pq.offer(5);
        pq.offer(3);
        int smallest = pq.poll();      // 3
    }
}`,
};

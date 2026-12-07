/**
 * LeetCode-style problem bank.
 *
 * Every problem ships:
 *  - a statement, examples, constraints and hints,
 *  - a Java reference solution (the platform is Java-first),
 *  - an executable JavaScript reference solution used by the self-tests,
 *  - test cases (some hidden) with a per-problem time limit in ms.
 *
 * The in-browser judge executes the USER's JavaScript against these cases and
 * reports Accepted / Wrong Answer / Runtime Error / Time Limit Exceeded.
 */

export interface LCExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface LCTestCase {
  args?: unknown[];
  ctorArgs?: unknown[];
  ops?: unknown[][];
  expected: unknown;
  hidden?: boolean;
}

export interface LCProblem {
  id: string;
  lc: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  timeLimitMs: number;
  statement: string;
  examples: LCExample[];
  constraints: string[];
  functionName?: string;
  className?: string;
  argNames: string[];
  starterJs: string;
  solutionJs: string;
  java: string;
  hints: string[];
  testCases: LCTestCase[];
}

const P = (p: LCProblem): LCProblem => p;

export const LC_PROBLEMS: LCProblem[] = [
  P({
    id: "two-sum",
    lc: 1,
    title: "Two Sum",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    timeLimitMs: 1000,
    statement:
      "Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target. Exactly one solution exists, and you may not use the same element twice.",
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] == 9" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    constraints: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i], target <= 10^9", "Exactly one valid answer exists"],
    functionName: "twoSum",
    argNames: ["nums", "target"],
    starterJs: "function twoSum(nums, target) {\n  // map: value -> index\n  return [];\n}",
    solutionJs:
      "function twoSum(nums, target) { const m = new Map(); for (let i = 0; i < nums.length; i++) { const c = target - nums[i]; if (m.has(c)) return [m.get(c), i]; m.set(nums[i], i); } return []; }",
    java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (map.containsKey(need)) return new int[]{map.get(need), i};
            map.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
    hints: ["Store each value with its index in a HashMap as you scan.", "For each nums[i], check whether target - nums[i] was already seen."],
    testCases: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4], hidden: true },
      { args: [[3, ...new Array(100000).fill(7), 2], 5], expected: [0, 100001], hidden: true },
    ],
  }),
  P({
    id: "valid-parentheses",
    lc: 20,
    title: "Valid Parentheses",
    difficulty: "Easy",
    tags: ["String", "Stack"],
    timeLimitMs: 1000,
    statement: "Given a string s containing only '(', ')', '{', '}', '[' and ']', determine whether the input string is valid: every opener must be closed by the same type in the correct order.",
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
    ],
    constraints: ["1 <= s.length <= 10^4", "s consists of parentheses only"],
    functionName: "isValid",
    argNames: ["s"],
    starterJs: "function isValid(s) {\n  const stack = [];\n  return true;\n}",
    solutionJs:
      "function isValid(s) { const st = []; const pair = { ')': '(', ']': '[', '}': '{' }; for (const ch of s) { if ('([{'.includes(ch)) st.push(ch); else { if (st.pop() !== pair[ch]) return false; } } return st.length === 0; }",
    java: `class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        Map<Character, Character> close = Map.of(')', '(', ']', '[', '}', '{');
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') stack.push(c);
            else if (stack.isEmpty() || stack.pop() != close.get(c)) return false;
        }
        return stack.isEmpty();
    }
}`,
    hints: ["Push openers on a stack; on a closer, the top must be its match.", "The string is valid iff the stack is empty at the end."],
    testCases: [
      { args: ["()"], expected: true },
      { args: ["()[]{}"], expected: true },
      { args: ["(]"], expected: false },
      { args: ["([)]"], expected: false, hidden: true },
      { args: ["()".repeat(50000)], expected: true, hidden: true },
    ],
  }),
  P({
    id: "merge-two-sorted-lists",
    lc: 21,
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    tags: ["Linked List", "Recursion"],
    timeLimitMs: 1000,
    statement:
      "You are given the heads of two sorted linked lists. Here they are represented as sorted arrays. Merge them into one sorted array.",
    examples: [
      { input: "list1 = [1,2,4], list2 = [1,3,4]", output: "[1,1,2,3,4,4]" },
      { input: "list1 = [], list2 = []", output: "[]" },
    ],
    constraints: ["0 <= list1.length, list2.length <= 50 (test cases go to 10^4)", "Lists are sorted ascending"],
    functionName: "mergeTwoLists",
    argNames: ["list1", "list2"],
    starterJs: "function mergeTwoLists(list1, list2) {\n  return [];\n}",
    solutionJs:
      "function mergeTwoLists(a, b) { const out = []; let i = 0, j = 0; while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]); while (i < a.length) out.push(a[i++]); while (j < b.length) out.push(b[j++]); return out; }",
    java: `class Solution {
    public int[] mergeTwoLists(int[] a, int[] b) {
        int[] out = new int[a.length + b.length];
        int i = 0, j = 0, k = 0;
        while (i < a.length && j < b.length)
            out[k++] = a[i] <= b[j] ? a[i++] : b[j++];
        while (i < a.length) out[k++] = a[i++];
        while (j < b.length) out[k++] = b[j++];
        return out;
    }
}`,
    hints: ["Two pointers; always take the smaller front element.", "Drain whichever list still has elements at the end."],
    testCases: [
      { args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
      { args: [[], []], expected: [] },
      { args: [[], [0]], expected: [0] },
      {
        args: [
          Array.from({ length: 10000 }, (_, i) => i * 2 + 1),
          Array.from({ length: 10000 }, (_, i) => i * 2 + 2),
        ],
        expected: Array.from({ length: 20000 }, (_, i) => i + 1),
        hidden: true,
      },
    ],
  }),
  P({
    id: "remove-duplicates",
    lc: 26,
    title: "Remove Duplicates from Sorted Array",
    difficulty: "Easy",
    tags: ["Array", "Two Pointers"],
    timeLimitMs: 1000,
    statement:
      "Given a sorted array nums, remove the duplicates in place and return the number of unique elements k. The first k elements of the array should hold the unique values in order.",
    examples: [
      { input: "nums = [1,1,2]", output: "3 (nums becomes [1,2,_])" },
      { input: "nums = [0,0,1,1,1,2,2,3,3,4]", output: "5" },
    ],
    constraints: ["1 <= nums.length <= 3*10^4", "nums is sorted ascending"],
    functionName: "removeDuplicates",
    argNames: ["nums"],
    starterJs: "function removeDuplicates(nums) {\n  return 0;\n}",
    solutionJs:
      "function removeDuplicates(nums) { let k = 1; for (let i = 1; i < nums.length; i++) if (nums[i] !== nums[k - 1]) nums[k++] = nums[i]; return nums.length ? k : 0; }",
    java: `class Solution {
    public int removeDuplicates(int[] nums) {
        int k = 1;
        for (int i = 1; i < nums.length; i++)
            if (nums[i] != nums[k - 1]) nums[k++] = nums[i];
        return k;
    }
}`,
    hints: ["One pointer writes the next unique element; another scans.", "Compare each element with the last written unique element."],
    testCases: [
      { args: [[1, 1, 2]], expected: 2 },
      { args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], expected: 5 },
      { args: [[1, 2, 3]], expected: 3 },
      { args: [new Array(50000).fill(0).map((_, i) => Math.floor(i / 2))], expected: 25000, hidden: true },
    ],
  }),
  P({
    id: "search-insert-position",
    lc: 35,
    title: "Search Insert Position",
    difficulty: "Easy",
    tags: ["Array", "Binary Search"],
    timeLimitMs: 1000,
    statement: "Given a sorted array of distinct integers and a target, return the index if found; otherwise return the index where it would be inserted to keep the array sorted. Must run in O(log n).",
    examples: [
      { input: "nums = [1,3,5,6], target = 5", output: "2" },
      { input: "nums = [1,3,5,6], target = 2", output: "1" },
      { input: "nums = [1,3,5,6], target = 7", output: "4" },
    ],
    constraints: ["1 <= nums.length <= 10^4", "Values are distinct"],
    functionName: "searchInsert",
    argNames: ["nums", "target"],
    starterJs: "function searchInsert(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  return 0;\n}",
    solutionJs:
      "function searchInsert(nums, target) { let lo = 0, hi = nums.length - 1; while (lo <= hi) { const mid = lo + ((hi - lo) >> 1); if (nums[mid] === target) return mid; if (nums[mid] < target) lo = mid + 1; else hi = mid - 1; } return lo; }",
    java: `class Solution {
    public int searchInsert(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return lo;
    }
}`,
    hints: ["Classic binary search — but when the loop ends, lo is exactly the insertion point."],
    testCases: [
      { args: [[1, 3, 5, 6], 5], expected: 2 },
      { args: [[1, 3, 5, 6], 2], expected: 1 },
      { args: [[1, 3, 5, 6], 7], expected: 4 },
      { args: [Array.from({ length: 100000 }, (_, i) => i + 1), 99999], expected: 99998, hidden: true },
    ],
  }),
  P({
    id: "climbing-stairs",
    lc: 70,
    title: "Climbing Stairs",
    difficulty: "Easy",
    tags: ["Math", "Dynamic Programming"],
    timeLimitMs: 1000,
    statement: "You can climb 1 or 2 steps at a time. Return how many distinct ways you can reach the top of n steps.",
    examples: [
      { input: "n = 2", output: "2" },
      { input: "n = 3", output: "3" },
    ],
    constraints: ["1 <= n <= 45"],
    functionName: "climbStairs",
    argNames: ["n"],
    starterJs: "function climbStairs(n) {\n  return 0;\n}",
    solutionJs:
      "function climbStairs(n) { let a = 1, b = 2; if (n === 1) return a; for (let i = 3; i <= n; i++) { const t = a + b; a = b; b = t; } return b; }",
    java: `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) { int t = a + b; a = b; b = t; }
        return b;
    }
}`,
    hints: ["ways(n) = ways(n-1) + ways(n-2) — this is Fibonacci.", "Keep only the last two values for O(1) space."],
    testCases: [
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [5], expected: 8 },
      { args: [40], expected: 165580141, hidden: true },
    ],
  }),
  P({
    id: "best-time-stock",
    lc: 121,
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    tags: ["Array", "Dynamic Programming"],
    timeLimitMs: 1000,
    statement: "Given daily prices, return the maximum profit from one buy followed by one sell (buy before you sell). If no profit is possible, return 0.",
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5 (buy at 1, sell at 6)" },
      { input: "prices = [7,6,4,3,1]", output: "0" },
    ],
    constraints: ["1 <= prices.length <= 10^5"],
    functionName: "maxProfit",
    argNames: ["prices"],
    starterJs: "function maxProfit(prices) {\n  return 0;\n}",
    solutionJs:
      "function maxProfit(p) { let min = Infinity, best = 0; for (const x of p) { if (x < min) min = x; else if (x - min > best) best = x - min; } return best; }",
    java: `class Solution {
    public int maxProfit(int[] prices) {
        int min = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            min = Math.min(min, p);
            best = Math.max(best, p - min);
        }
        return best;
    }
}`,
    hints: ["Track the minimum price seen so far.", "Profit at day i = price[i] - min so far."],
    testCases: [
      { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
      { args: [[7, 6, 4, 3, 1]], expected: 0 },
      { args: [[...new Array(50000).fill(10), 100]], expected: 90, hidden: true },
    ],
  }),
  P({
    id: "single-number",
    lc: 136,
    title: "Single Number",
    difficulty: "Easy",
    tags: ["Array", "Bit Manipulation"],
    timeLimitMs: 1000,
    statement: "Every element appears exactly twice except one. Return the element that appears once. Must run in O(n) time and O(1) space.",
    examples: [
      { input: "nums = [2,2,1]", output: "1" },
      { input: "nums = [4,1,2,1,2]", output: "4" },
    ],
    constraints: ["1 <= nums.length <= 3*10^4", "Each element appears twice except one"],
    functionName: "singleNumber",
    argNames: ["nums"],
    starterJs: "function singleNumber(nums) {\n  return 0;\n}",
    solutionJs: "function singleNumber(nums) { let x = 0; for (const v of nums) x ^= v; return x; }",
    java: `class Solution {
    public int singleNumber(int[] nums) {
        int x = 0;
        for (int v : nums) x ^= v;   // a ^ a = 0, a ^ 0 = a
        return x;
    }
}`,
    hints: ["XOR is its own inverse: a ^ a = 0 and a ^ 0 = a.", "XOR everything together — pairs cancel out."],
    testCases: [
      { args: [[2, 2, 1]], expected: 1 },
      { args: [[4, 1, 2, 1, 2]], expected: 4 },
      { args: [[...[...Array(5000)].flatMap((_, i) => [i, i]), 99999]], expected: 99999, hidden: true },
    ],
  }),
  P({
    id: "majority-element",
    lc: 169,
    title: "Majority Element",
    difficulty: "Easy",
    tags: ["Array", "Hash Table", "Divide and Conquer"],
    timeLimitMs: 1000,
    statement: "Return the element that appears more than n/2 times (it always exists). O(n) time, O(1) space possible with Boyer–Moore voting.",
    examples: [
      { input: "nums = [3,2,3]", output: "3" },
      { input: "nums = [2,2,1,1,1,2,2]", output: "2" },
    ],
    constraints: ["1 <= nums.length <= 5*10^4"],
    functionName: "majorityElement",
    argNames: ["nums"],
    starterJs: "function majorityElement(nums) {\n  return 0;\n}",
    solutionJs:
      "function majorityElement(nums) { let cand = 0, count = 0; for (const v of nums) { if (count === 0) cand = v; count += v === cand ? 1 : -1; } return cand; }",
    java: `class Solution {
    public int majorityElement(int[] nums) {
        int cand = 0, count = 0;                       // Boyer-Moore
        for (int v : nums) {
            if (count == 0) cand = v;
            count += (v == cand) ? 1 : -1;
        }
        return cand;
    }
}`,
    hints: ["Boyer–Moore: keep a candidate and a counter; reset the candidate when the counter hits 0.", "A HashMap count also works but uses O(n) space."],
    testCases: [
      { args: [[3, 2, 3]], expected: 3 },
      { args: [[2, 2, 1, 1, 1, 2, 2]], expected: 2 },
      { args: [new Array(50001).fill(7)], expected: 7, hidden: true },
    ],
  }),
  P({
    id: "valid-anagram",
    lc: 242,
    title: "Valid Anagram",
    difficulty: "Easy",
    tags: ["String", "Hash Table", "Sorting"],
    timeLimitMs: 1000,
    statement: "Return true if t is an anagram of s (same characters with the same frequencies).",
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: "true" },
      { input: 's = "rat", t = "car"', output: "false" },
    ],
    constraints: ["1 <= s.length, t.length <= 5*10^4", "Lowercase English letters only"],
    functionName: "isAnagram",
    argNames: ["s", "t"],
    starterJs: "function isAnagram(s, t) {\n  return false;\n}",
    solutionJs:
      "function isAnagram(s, t) { if (s.length !== t.length) return false; const c = new Array(26).fill(0); for (const ch of s) c[ch.charCodeAt(0) - 97]++; for (const ch of t) if (--c[ch.charCodeAt(0) - 97] < 0) return false; return true; }",
    java: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] c = new int[26];
        for (char ch : s.toCharArray()) c[ch - 'a']++;
        for (char ch : t.toCharArray()) if (--c[ch - 'a'] < 0) return false;
        return true;
    }
}`,
    hints: ["Lengths must match first.", "Count with an int[26]; decrement while scanning t — any negative means impossible."],
    testCases: [
      { args: ["anagram", "nagaram"], expected: true },
      { args: ["rat", "car"], expected: false },
      { args: ["a".repeat(50000), "a".repeat(50000)], expected: true, hidden: true },
    ],
  }),
  P({
    id: "binary-search",
    lc: 704,
    title: "Binary Search",
    difficulty: "Easy",
    tags: ["Array", "Binary Search"],
    timeLimitMs: 1000,
    statement: "Given a sorted array and a target, return the index of the target or -1. O(log n) required.",
    examples: [
      { input: "nums = [-1,0,3,5,9,12], target = 9", output: "4" },
      { input: "nums = [-1,0,3,5,9,12], target = 2", output: "-1" },
    ],
    constraints: ["1 <= nums.length <= 10^4"],
    functionName: "search",
    argNames: ["nums", "target"],
    starterJs: "function search(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  return -1;\n}",
    solutionJs:
      "function search(nums, target) { let lo = 0, hi = nums.length - 1; while (lo <= hi) { const mid = lo + ((hi - lo) >> 1); if (nums[mid] === target) return mid; nums[mid] < target ? lo = mid + 1 : hi = mid - 1; } return -1; }",
    java: `class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            else if (nums[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }
}`,
    hints: ["mid = lo + (hi - lo) / 2 avoids integer overflow.", "Update lo = mid + 1 / hi = mid - 1 — never mid — or you can loop forever."],
    testCases: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [Array.from({ length: 100000 }, (_, i) => i), 42424], expected: 42424, hidden: true },
    ],
  }),
  P({
    id: "min-stack",
    lc: 155,
    title: "Min Stack",
    difficulty: "Easy",
    tags: ["Stack", "Design"],
    timeLimitMs: 1000,
    statement:
      "Design a stack supporting push, pop, top and getMin — all in O(1). Class-based problem: implement class MinStack with methods push(val), pop(), top(), getMin().",
    examples: [
      {
        input: '["MinStack","push","push","push","getMin","pop","top","getMin"] with [[],[-2],[0],[-3],[],[],[],[]]',
        output: "[null,null,null,null,-3,null,0,-3]",
      },
    ],
    constraints: ["At most 3*10^4 calls", "-2^31 <= val <= 2^31 - 1"],
    className: "MinStack",
    argNames: ["operations"],
    starterJs: "class MinStack {\n  push(val) {}\n  pop() {}\n  top() {}\n  getMin() {}\n}",
    solutionJs:
      "class MinStack { constructor() { this.s = []; this.min = []; } push(v) { this.s.push(v); this.min.push(this.min.length ? Math.min(v, this.min[this.min.length - 1]) : v); } pop() { this.min.pop(); return this.s.pop(); } top() { return this.s[this.s.length - 1]; } getMin() { return this.min[this.min.length - 1]; } }",
    java: `class MinStack {
    private Deque<Integer> s = new ArrayDeque<>();
    private Deque<Integer> min = new ArrayDeque<>();
    public void push(int v) {
        s.push(v);
        min.push(min.isEmpty() ? v : Math.min(v, min.peek()));
    }
    public void pop() { s.pop(); min.pop(); }
    public int top() { return s.peek(); }
    public int getMin() { return min.peek(); }
}`,
    hints: ["Keep a second stack that stores the minimum of everything below it.", "push/pop maintain both stacks in O(1)."],
    testCases: [
      {
        ctorArgs: [],
        ops: [["push", -2], ["push", 0], ["push", -3], ["getMin"], ["pop"], ["top"], ["getMin"]],
        expected: [null, null, null, -3, -3, 0, -2],
      },
      {
        ctorArgs: [],
        ops: [["push", 5], ["push", 3], ["getMin"], ["pop"], ["getMin"], ["top"]],
        expected: [null, null, 3, 3, 5, 5],
        hidden: true,
      },
    ],
  }),
  P({
    id: "evaluate-rpn",
    lc: 150,
    title: "Evaluate Reverse Polish Notation",
    difficulty: "Medium",
    tags: ["Stack", "Math"],
    timeLimitMs: 1000,
    statement: "Evaluate an arithmetic expression in Reverse Polish Notation. Tokens are integers or one of '+', '-', '*', '/'. Division truncates toward zero.",
    examples: [
      { input: 'tokens = ["2","1","+","3","*"]', output: "9" },
      { input: 'tokens = ["4","13","5","/","+"]', output: "6" },
    ],
    constraints: ["1 <= tokens.length <= 10^4", "The expression is always valid"],
    functionName: "evalRPN",
    argNames: ["tokens"],
    starterJs: "function evalRPN(tokens) {\n  const stack = [];\n  return 0;\n}",
    solutionJs:
      "function evalRPN(t) { const st = []; for (const x of t) { if ('+-*/'.includes(x)) { const b = st.pop(), a = st.pop(); st.push(x === '+' ? a + b : x === '-' ? a - b : x === '*' ? a * b : Math.trunc(a / b)); } else st.push(Number(x)); } return st[0]; }",
    java: `class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String t : tokens) {
            if (t.equals("+") || t.equals("-") || t.equals("*") || t.equals("/")) {
                int b = st.pop(), a = st.pop();
                switch (t) {
                    case "+": st.push(a + b); break;
                    case "-": st.push(a - b); break;
                    case "*": st.push(a * b); break;
                    case "/": st.push(a / b); break;   // Java int division truncates
                }
            } else st.push(Integer.parseInt(t));
        }
        return st.peek();
    }
}`,
    hints: ["Push numbers; on an operator pop TWO operands (b then a) and push the result.", "Mind the operand order for - and /."],
    testCases: [
      { args: [["2", "1", "+", "3", "*"]], expected: 9 },
      { args: [["4", "13", "5", "/", "+"]], expected: 6 },
      { args: [["10", "6", "9", "3", "+", "-11", "*", "/", "*", "17", "+", "5", "+"]], expected: 22 },
      { args: [[...Array.from({ length: 1000 }, (_, i) => String(i + 1)).flatMap((v, i) => (i === 0 ? [v] : [v, "+"]))]], expected: 500500, hidden: true },
    ],
  }),
  P({
    id: "longest-substring",
    lc: 3,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "Medium",
    tags: ["String", "Sliding Window", "Hash Set"],
    timeLimitMs: 1000,
    statement: "Given a string s, return the length of the longest substring that contains no repeating character.",
    examples: [
      { input: 's = "abcabcbb"', output: "3 (\"abc\")" },
      { input: 's = "bbbbb"', output: "1" },
      { input: 's = "pwwkew"', output: "3 (\"wke\")" },
    ],
    constraints: ["0 <= s.length <= 5*10^4"],
    functionName: "lengthOfLongestSubstring",
    argNames: ["s"],
    starterJs: "function lengthOfLongestSubstring(s) {\n  return 0;\n}",
    solutionJs:
      "function lengthOfLongestSubstring(s) { const last = new Map(); let l = 0, best = 0; for (let r = 0; r < s.length; r++) { const ch = s[r]; if (last.has(ch) && last.get(ch) >= l) l = last.get(ch) + 1; last.set(ch, r); best = Math.max(best, r - l + 1); } return best; }",
    java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (last.containsKey(c) && last.get(c) >= l) l = last.get(c) + 1;
            last.put(c, r);
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}`,
    hints: ["Sliding window [l, r]; store the last index of every character.", "When a repeat falls inside the window, jump l past it."],
    testCases: [
      { args: ["abcabcbb"], expected: 3 },
      { args: ["bbbbb"], expected: 1 },
      { args: ["pwwkew"], expected: 3 },
      { args: ["abcdefghijklmnopqrstuvwxyz".repeat(200)], expected: 26, hidden: true },
    ],
  }),
  P({
    id: "container-most-water",
    lc: 11,
    title: "Container With Most Water",
    difficulty: "Medium",
    tags: ["Array", "Two Pointers", "Greedy"],
    timeLimitMs: 1000,
    statement: "Given n non-negative heights, find two lines that together with the x-axis form a container holding the most water. Return the maximum area.",
    examples: [
      { input: "height = [1,8,6,2,5,7,8,3,7]", output: "49" },
      { input: "height = [1,1]", output: "1" },
    ],
    constraints: ["2 <= n <= 10^5"],
    functionName: "maxArea",
    argNames: ["height"],
    starterJs: "function maxArea(height) {\n  return 0;\n}",
    solutionJs:
      "function maxArea(h) { let l = 0, r = h.length - 1, best = 0; while (l < r) { best = Math.max(best, Math.min(h[l], h[r]) * (r - l)); h[l] < h[r] ? l++ : r--; } return best; }",
    java: `class Solution {
    public int maxArea(int[] height) {
        int l = 0, r = height.length - 1, best = 0;
        while (l < r) {
            best = Math.max(best, Math.min(height[l], height[r]) * (r - l));
            if (height[l] < height[r]) l++; else r--;
        }
        return best;
    }
}`,
    hints: ["Two pointers at the ends; area is limited by the shorter line.", "Move the pointer at the shorter line inward — the other one can only lose area."],
    testCases: [
      { args: [[1, 8, 6, 2, 5, 7, 8, 3, 7]], expected: 49 },
      { args: [[1, 1]], expected: 1 },
      { args: [Array.from({ length: 5000 }, (_, i) => (i % 97) + 1)], expected: 470450, hidden: true },
    ],
  }),
  P({
    id: "three-sum",
    lc: 15,
    title: "3Sum",
    difficulty: "Medium",
    tags: ["Array", "Two Pointers", "Sorting"],
    timeLimitMs: 2000,
    statement: "Return all unique triplets [a,b,c] in nums that sum to zero. The answer must not contain duplicate triplets.",
    examples: [
      { input: "nums = [-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" },
      { input: "nums = [0,1,1]", output: "[]" },
      { input: "nums = [0,0,0]", output: "[[0,0,0]]" },
    ],
    constraints: ["3 <= nums.length <= 3000", "-10^5 <= nums[i] <= 10^5"],
    functionName: "threeSum",
    argNames: ["nums"],
    starterJs: "function threeSum(nums) {\n  nums.sort((a, b) => a - b);\n  return [];\n}",
    solutionJs:
      "function threeSum(nums) { nums.sort((a, b) => a - b); const out = []; for (let i = 0; i < nums.length - 2; i++) { if (i > 0 && nums[i] === nums[i - 1]) continue; let l = i + 1, r = nums.length - 1; while (l < r) { const s = nums[i] + nums[l] + nums[r]; if (s === 0) { out.push([nums[i], nums[l], nums[r]]); while (l < r && nums[l] === nums[l + 1]) l++; while (l < r && nums[r] === nums[r - 1]) r--; l++; r--; } else if (s < 0) l++; else r--; } } return out; }",
    java: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int l = i + 1, r = nums.length - 1;
            while (l < r) {
                int s = nums[i] + nums[l] + nums[r];
                if (s == 0) {
                    out.add(List.of(nums[i], nums[l], nums[r]));
                    while (l < r && nums[l] == nums[l + 1]) l++;
                    while (l < r && nums[r] == nums[r - 1]) r--;
                    l++; r--;
                } else if (s < 0) l++; else r--;
            }
        }
        return out;
    }
}`,
    hints: ["Sort first. Fix one element, then run the sorted two-pointer pair sum.", "Skip duplicate values at all three positions to avoid duplicate triplets."],
    testCases: [
      { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
      { args: [[0, 1, 1]], expected: [] },
      { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
      { args: [[-1, ...new Array(2000).fill(0), 1]], expected: [[-1, 0, 1], [0, 0, 0]], hidden: true },
    ],
  }),
  P({
    id: "search-rotated",
    lc: 33,
    title: "Search in Rotated Sorted Array",
    difficulty: "Medium",
    tags: ["Array", "Binary Search"],
    timeLimitMs: 1000,
    statement: "A sorted array was rotated at an unknown pivot. Search for target in O(log n); return its index or -1. All values are distinct.",
    examples: [
      { input: "nums = [4,5,6,7,0,1,2], target = 0", output: "4" },
      { input: "nums = [4,5,6,7,0,1,2], target = 3", output: "-1" },
    ],
    constraints: ["1 <= nums.length <= 5000", "All values distinct"],
    functionName: "search",
    argNames: ["nums", "target"],
    starterJs: "function search(nums, target) {\n  return -1;\n}",
    solutionJs:
      "function search(nums, target) { let lo = 0, hi = nums.length - 1; while (lo <= hi) { const mid = (lo + hi) >> 1; if (nums[mid] === target) return mid; if (nums[lo] <= nums[mid]) { if (target >= nums[lo] && target < nums[mid]) hi = mid - 1; else lo = mid + 1; } else { if (target > nums[mid] && target <= nums[hi]) lo = mid + 1; else hi = mid - 1; } } return -1; }",
    java: `class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {           // left half sorted
                if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {                                // right half sorted
                if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
}`,
    hints: ["At least one half is always sorted — decide which, then check whether the target lies inside it."],
    testCases: [
      { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
      { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
      { args: [[1], 1], expected: 0 },
      {
        args: [[...Array.from({ length: 5000 }, (_, i) => (i + 2500) % 5000)], 0],
        expected: 2500,
        hidden: true,
      },
    ],
  }),
  P({
    id: "max-subarray",
    lc: 53,
    title: "Maximum Subarray (Kadane)",
    difficulty: "Medium",
    tags: ["Array", "Dynamic Programming", "Divide and Conquer"],
    timeLimitMs: 1000,
    statement: "Return the largest sum of any contiguous subarray. O(n) required.",
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6 ([4,-1,2,1])" },
      { input: "nums = [1]", output: "1" },
    ],
    constraints: ["1 <= nums.length <= 10^5"],
    functionName: "maxSubArray",
    argNames: ["nums"],
    starterJs: "function maxSubArray(nums) {\n  return 0;\n}",
    solutionJs:
      "function maxSubArray(nums) { let cur = nums[0], best = nums[0]; for (let i = 1; i < nums.length; i++) { cur = Math.max(nums[i], cur + nums[i]); best = Math.max(best, cur); } return best; }",
    java: `class Solution {
    public int maxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
}`,
    hints: ["At each index decide: start fresh here, or extend the previous subarray.", "cur = max(nums[i], cur + nums[i])."],
    testCases: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[1]], expected: 1 },
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [new Array(100000).fill(1)], expected: 100000, hidden: true },
    ],
  }),
  P({
    id: "merge-intervals",
    lc: 56,
    title: "Merge Intervals",
    difficulty: "Medium",
    tags: ["Array", "Sorting"],
    timeLimitMs: 1000,
    statement: "Merge all overlapping intervals and return the non-overlapping intervals covering the same range.",
    examples: [
      { input: "intervals = [[1,3],[2,6],[8,10],[15,18]]", output: "[[1,6],[8,10],[15,18]]" },
      { input: "intervals = [[1,4],[4,5]]", output: "[[1,5]]" },
    ],
    constraints: ["1 <= intervals.length <= 10^4"],
    functionName: "merge",
    argNames: ["intervals"],
    starterJs: "function merge(intervals) {\n  intervals.sort((a, b) => a[0] - b[0]);\n  return [];\n}",
    solutionJs:
      "function merge(iv) { iv.sort((a, b) => a[0] - b[0]); const out = [iv[0]]; for (let i = 1; i < iv.length; i++) { const last = out[out.length - 1]; if (iv[i][0] <= last[1]) last[1] = Math.max(last[1], iv[i][1]); else out.push(iv[i]); } return out; }",
    java: `class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] iv : intervals) {
            if (out.isEmpty() || out.get(out.size() - 1)[1] < iv[0]) out.add(iv);
            else out.get(out.size() - 1)[1] = Math.max(out.get(out.size() - 1)[1], iv[1]);
        }
        return out.toArray(new int[0][]);
    }
}`,
    hints: ["Sort by start time, then keep extending the last interval while it overlaps."],
    testCases: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]], hidden: true },
    ],
  }),
  P({
    id: "insert-interval",
    lc: 57,
    title: "Insert Interval",
    difficulty: "Medium",
    tags: ["Array"],
    timeLimitMs: 1000,
    statement: "Insert a new interval into a list of sorted non-overlapping intervals, merging if necessary.",
    examples: [
      { input: "intervals = [[1,3],[6,9]], newInterval = [2,5]", output: "[[1,5],[6,9]]" },
      { input: "intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]", output: "[[1,2],[3,10],[12,16]]" },
    ],
    constraints: ["0 <= intervals.length <= 10^4"],
    functionName: "insert",
    argNames: ["intervals", "newInterval"],
    starterJs: "function insert(intervals, newInterval) {\n  return [];\n}",
    solutionJs:
      "function insert(iv, nw) { const out = []; let i = 0; while (i < iv.length && iv[i][1] < nw[0]) out.push(iv[i++]); while (i < iv.length && iv[i][0] <= nw[1]) { nw = [Math.min(nw[0], iv[i][0]), Math.max(nw[1], iv[i][1])]; i++; } out.push(nw); while (i < iv.length) out.push(iv[i++]); return out; }",
    java: `class Solution {
    public int[][] insert(int[][] intervals, int[] nw) {
        List<int[]> out = new ArrayList<>();
        int i = 0;
        while (i < intervals.length && intervals[i][1] < nw[0]) out.add(intervals[i++]);
        while (i < intervals.length && intervals[i][0] <= nw[1]) {
            nw[0] = Math.min(nw[0], intervals[i][0]);
            nw[1] = Math.max(nw[1], intervals[i][1]);
            i++;
        }
        out.add(nw);
        while (i < intervals.length) out.add(intervals[i++]);
        return out.toArray(new int[0][]);
    }
}`,
    hints: ["Three phases: intervals entirely before, the merged overlap, intervals entirely after."],
    testCases: [
      { args: [[[1, 3], [6, 9]], [2, 5]], expected: [[1, 5], [6, 9]] },
      { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], expected: [[1, 2], [3, 10], [12, 16]] },
      { args: [[], [5, 7]], expected: [[5, 7]] },
      { args: [[[1, 5]], [2, 3]], expected: [[1, 5]], hidden: true },
    ],
  }),
  P({
    id: "word-search",
    lc: 79,
    title: "Word Search",
    difficulty: "Medium",
    tags: ["Backtracking", "Matrix"],
    timeLimitMs: 2000,
    statement: "Given an m x n board and a word, return true if the word can be constructed from adjacent letters (no cell reused).",
    examples: [
      { input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', output: "true" },
      { input: "same board, word = \"ABCB\"", output: "false" },
    ],
    constraints: ["1 <= m, n <= 6 (hidden tests up to 15x15)", "1 <= word.length <= 15"],
    functionName: "exist",
    argNames: ["board", "word"],
    starterJs: "function exist(board, word) {\n  return false;\n}",
    solutionJs:
      "function exist(board, word) { const R = board.length, C = board[0].length; const seen = new Set(); const dfs = (r, c, i) => { if (i === word.length) return true; if (r < 0 || c < 0 || r >= R || c >= C || seen.has(r + ',' + c) || board[r][c] !== word[i]) return false; seen.add(r + ',' + c); const ok = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1); seen.delete(r + ',' + c); return ok; }; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (dfs(r, c, 0)) return true; return false; }",
    java: `class Solution {
    public boolean exist(char[][] board, String word) {
        int R = board.length, C = board[0].length;
        boolean[][] seen = new boolean[R][C];
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                if (dfs(board, word, r, c, 0, seen)) return true;
        return false;
    }
    private boolean dfs(char[][] b, String w, int r, int c, int i, boolean[][] seen) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || seen[r][c] || b[r][c] != w.charAt(i)) return false;
        seen[r][c] = true;
        boolean ok = dfs(b, w, r+1, c, i+1, seen) || dfs(b, w, r-1, c, i+1, seen)
                  || dfs(b, w, r, c+1, i+1, seen) || dfs(b, w, r, c-1, i+1, seen);
        seen[r][c] = false;   // backtrack
        return ok;
    }
}`,
    hints: ["DFS from every cell; mark visited, recurse, then UNMARK (backtrack).", "Prune early when board[r][c] !== word[i]."],
    testCases: [
      { args: [[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCCED"], expected: true },
      { args: [[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "SEE"], expected: true },
      { args: [[["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], "ABCB"], expected: false },
      {
        args: [
          Array.from({ length: 15 }, (_, r) => Array.from({ length: 15 }, (_, c) => String.fromCharCode(65 + ((r * 15 + c) % 26)))),
          "ABCDEFGHIJKLMNO",
        ],
        expected: true,
        hidden: true,
      },
    ],
  }),
  P({
    id: "number-of-islands",
    lc: 200,
    title: "Number of Islands",
    difficulty: "Medium",
    tags: ["Graph", "BFS/DFS", "Matrix"],
    timeLimitMs: 2000,
    statement: "Given a grid of '1' (land) and '0' (water), return the number of islands. An island is 4-directionally connected land.",
    examples: [
      { input: 'grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]', output: "1" },
      { input: '3 islands example', output: "3" },
    ],
    constraints: ["1 <= m, n <= 300"],
    functionName: "numIslands",
    argNames: ["grid"],
    starterJs: "function numIslands(grid) {\n  return 0;\n}",
    solutionJs:
      "function numIslands(grid) { var R = grid.length, C = grid[0].length, count = 0; for (var r = 0; r < R; r++) { for (var c = 0; c < C; c++) { if (grid[r][c] !== '1') continue; count++; var q = [[r, c]]; grid[r][c] = '0'; while (q.length > 0) { var cell = q.pop(); var cr = cell[0], cc = cell[1]; var dirs = [[1,0],[-1,0],[0,1],[0,-1]]; for (var d = 0; d < 4; d++) { var nr = cr + dirs[d][0], nc = cc + dirs[d][1]; if (nr >= 0 && nc >= 0 && nr < R && nc < C && grid[nr][nc] === '1') { grid[nr][nc] = '0'; q.push([nr, nc]); } } } } } return count; }",
    java: `class Solution {
    public int numIslands(char[][] grid) {
        int R = grid.length, C = grid[0].length, count = 0;
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++)
                if (grid[r][c] == '1') { count++; sink(grid, r, c); }
        return count;
    }
    private void sink(char[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
        g[r][c] = '0';                       // visited
        sink(g, r+1, c); sink(g, r-1, c); sink(g, r, c+1); sink(g, r, c-1);
    }
}`,
    hints: ["Every '1' you find starts a new island — flood-fill (sink) it to '0'.", "DFS or BFS both work; iterative BFS avoids stack overflow on big grids."],
    testCases: [
      {
        args: [[["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]]],
        expected: 1,
      },
      {
        args: [[["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]]],
        expected: 3,
      },
      { args: [Array.from({ length: 200 }, () => new Array(200).fill("1"))], expected: 1, hidden: true },
    ],
  }),
  P({
    id: "course-schedule",
    lc: 207,
    title: "Course Schedule",
    difficulty: "Medium",
    tags: ["Graph", "Topological Sort", "Cycle Detection"],
    timeLimitMs: 2000,
    statement: "Given numCourses and prerequisites [a, b] meaning b must be taken before a, return true if all courses can be finished (i.e. the graph has no cycle).",
    examples: [
      { input: "numCourses = 2, prerequisites = [[1,0]]", output: "true" },
      { input: "numCourses = 2, prerequisites = [[1,0],[0,1]]", output: "false" },
    ],
    constraints: ["1 <= numCourses <= 2000", "0 <= prerequisites.length <= 5000"],
    functionName: "canFinish",
    argNames: ["numCourses", "prerequisites"],
    starterJs: "function canFinish(numCourses, prerequisites) {\n  return true;\n}",
    solutionJs:
      "function canFinish(n, pre) { const adj = Array.from({ length: n }, () => []); const indeg = new Array(n).fill(0); for (const [a, b] of pre) { adj[b].push(a); indeg[a]++; } const q = []; for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i); let done = 0; while (q.length) { const u = q.shift(); done++; for (const v of adj[u]) if (--indeg[v] === 0) q.push(v); } return done === n; }",
    java: `class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<Integer>[] adj = new List[numCourses];
        for (int i = 0; i < numCourses; i++) adj[i] = new ArrayList<>();
        int[] indeg = new int[numCourses];
        for (int[] p : prerequisites) { adj[p[1]].add(p[0]); indeg[p[0]]++; }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
        int done = 0;
        while (!q.isEmpty()) {
            int u = q.poll(); done++;
            for (int v : adj[u]) if (--indeg[v] == 0) q.offer(v);
        }
        return done == numCourses;      // Kahn's algorithm: cycle => some nodes never finish
    }
}`,
    hints: ["Kahn's algorithm: repeatedly take courses with in-degree 0.", "If you cannot finish all courses, a cycle exists."],
    testCases: [
      { args: [2, [[1, 0]]], expected: true },
      { args: [2, [[1, 0], [0, 1]]], expected: false },
      { args: [4, [[1, 0], [2, 1], [3, 2]]], expected: true },
      { args: [5000, Array.from({ length: 4999 }, (_, i) => [i + 1, i])], expected: true, hidden: true },
      { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: false, hidden: true },
    ],
  }),
  P({
    id: "kth-largest",
    lc: 215,
    title: "Kth Largest Element in an Array",
    difficulty: "Medium",
    tags: ["Heap", "Quickselect", "Sorting"],
    timeLimitMs: 1000,
    statement: "Return the kth largest element (1-indexed) in the unsorted array. Solve it faster than O(n log n) — quickselect or a min-heap of size k.",
    examples: [
      { input: "nums = [3,2,1,5,6,4], k = 2", output: "5" },
      { input: "nums = [3,2,3,1,2,4,5,5,6], k = 4", output: "4" },
    ],
    constraints: ["1 <= k <= nums.length <= 10^5"],
    functionName: "findKthLargest",
    argNames: ["nums", "k"],
    starterJs: "function findKthLargest(nums, k) {\n  nums.sort((a, b) => b - a);\n  return nums[k - 1];\n}",
    solutionJs:
      "function findKthLargest(nums, k) { const heap = []; const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (heap[p] <= heap[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }; const down = (i) => { for (;;) { const l = 2 * i + 1, r = 2 * i + 2; let m = i; if (l < heap.length && heap[l] < heap[m]) m = l; if (r < heap.length && heap[r] < heap[m]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } }; for (const v of nums) { if (heap.length < k) { heap.push(v); up(heap.length - 1); } else if (v > heap[0]) { heap[0] = v; down(0); } } return heap[0]; }",
    java: `class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();   // size k
        for (int v : nums) {
            if (minHeap.size() < k) minHeap.offer(v);
            else if (v > minHeap.peek()) { minHeap.poll(); minHeap.offer(v); }
        }
        return minHeap.peek();
    }
}`,
    hints: ["Keep a MIN-heap of size k; its root is the kth largest so far.", "Quickselect (Lomuto partition on the kth largest) averages O(n)."],
    testCases: [
      { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
      { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
      { args: [[1], 1], expected: 1 },
      { args: [[...Array.from({ length: 100000 }, (_, i) => (i * 2654435761) % 100000)], 1], expected: 99999, hidden: true },
    ],
  }),
  P({
    id: "product-except-self",
    lc: 238,
    title: "Product of Array Except Self",
    difficulty: "Medium",
    tags: ["Array", "Prefix & Suffix"],
    timeLimitMs: 1000,
    statement: "Return an array answer where answer[i] is the product of all elements except nums[i]. O(n) time, no division allowed, O(1) extra space (besides output).",
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
      { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" },
    ],
    constraints: ["2 <= nums.length <= 10^5"],
    functionName: "productExceptSelf",
    argNames: ["nums"],
    starterJs: "function productExceptSelf(nums) {\n  return [];\n}",
    solutionJs:
      "function productExceptSelf(nums) { const n = nums.length; const out = new Array(n).fill(1); let pre = 1; for (let i = 0; i < n; i++) { out[i] = pre; pre *= nums[i]; } let suf = 1; for (let i = n - 1; i >= 0; i--) { out[i] *= suf; suf *= nums[i]; } return out; }",
    java: `class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] out = new int[n];
        int pre = 1;
        for (int i = 0; i < n; i++) { out[i] = pre; pre *= nums[i]; }
        int suf = 1;
        for (int i = n - 1; i >= 0; i--) { out[i] *= suf; suf *= nums[i]; }
        return out;
    }
}`,
    hints: ["Left pass: out[i] = product of everything left of i.", "Right pass: multiply by the suffix product on the way back."],
    testCases: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { args: [new Array(1000).fill(2)], expected: new Array(1000).fill(2 ** 999), hidden: true },
    ],
  }),
  P({
    id: "longest-increasing-subsequence",
    lc: 300,
    title: "Longest Increasing Subsequence",
    difficulty: "Medium",
    tags: ["Array", "Binary Search", "Dynamic Programming"],
    timeLimitMs: 2000,
    statement: "Return the length of the longest strictly increasing subsequence (not necessarily contiguous).",
    examples: [
      { input: "nums = [10,9,2,5,3,7,101,18]", output: "4 ([2,3,7,101])" },
      { input: "nums = [0,1,0,3,2,3]", output: "4" },
    ],
    constraints: ["1 <= nums.length <= 2500"],
    functionName: "lengthOfLIS",
    argNames: ["nums"],
    starterJs: "function lengthOfLIS(nums) {\n  return 0;\n}",
    solutionJs:
      "function lengthOfLIS(nums) { const tails = []; for (const x of nums) { let lo = 0, hi = tails.length; while (lo < hi) { const mid = (lo + hi) >> 1; tails[mid] < x ? lo = mid + 1 : hi = mid; } if (lo === tails.length) tails.push(x); else tails[lo] = x; } return tails.length; }",
    java: `class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;                                  // patience sorting
        for (int x : nums) {
            int lo = 0, hi = size;
            while (lo < hi) { int mid = (lo + hi) / 2; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
            tails[lo] = x;
            if (lo == size) size++;
        }
        return size;
    }
}`,
    hints: ["O(n log n): maintain tails[] where tails[i] is the smallest possible tail of an increasing subsequence of length i+1.", "Binary search the insertion point of each x in tails."],
    testCases: [
      { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
      { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
      { args: [[7, 7, 7, 7]], expected: 1 },
      { args: [Array.from({ length: 3000 }, (_, i) => i + 1)], expected: 3000, hidden: true },
    ],
  }),
  P({
    id: "coin-change",
    lc: 322,
    title: "Coin Change",
    difficulty: "Medium",
    tags: ["Dynamic Programming", "BFS", "Array"],
    timeLimitMs: 2000,
    statement: "Given coin denominations and an amount, return the fewest coins that sum to amount, or -1 if impossible. Unlimited coins of each denomination.",
    examples: [
      { input: "coins = [1,2,5], amount = 11", output: "3 (5+5+1)" },
      { input: "coins = [2], amount = 3", output: "-1" },
    ],
    constraints: ["1 <= coins.length <= 12", "1 <= amount <= 10^4"],
    functionName: "coinChange",
    argNames: ["coins", "amount"],
    starterJs: "function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  return -1;\n}",
    solutionJs:
      "function coinChange(coins, amount) { const dp = new Array(amount + 1).fill(Infinity); dp[0] = 0; for (let x = 1; x <= amount; x++) for (const c of coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1); return dp[amount] === Infinity ? -1 : dp[amount]; }",
    java: `class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int x = 1; x <= amount; x++)
            for (int c : coins)
                if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
    hints: ["dp[x] = min over coins of dp[x - coin] + 1.", "Initialise with Infinity (or amount+1) and return -1 if dp[amount] never got set."],
    testCases: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
      { args: [[1], 10000], expected: 10000, hidden: true },
    ],
  }),
  P({
    id: "partition-equal-subset",
    lc: 416,
    title: "Partition Equal Subset Sum",
    difficulty: "Medium",
    tags: ["Dynamic Programming", "0/1 Knapsack"],
    timeLimitMs: 2000,
    statement: "Return true if the array can be split into two subsets with equal sum (equivalently: is there a subset summing to total/2?).",
    examples: [
      { input: "nums = [1,5,11,5]", output: "true ([1,5,5] vs [11])" },
      { input: "nums = [1,2,3,5]", output: "false" },
    ],
    constraints: ["1 <= nums.length <= 200", "1 <= nums[i] <= 100"],
    functionName: "canPartition",
    argNames: ["nums"],
    starterJs: "function canPartition(nums) {\n  const total = nums.reduce((a, b) => a + b, 0);\n  return false;\n}",
    solutionJs:
      "function canPartition(nums) { const total = nums.reduce((a, b) => a + b, 0); if (total % 2) return false; const target = total / 2; const dp = new Array(target + 1).fill(false); dp[0] = true; for (const v of nums) for (let s = target; s >= v; s--) dp[s] = dp[s] || dp[s - v]; return dp[target]; }",
    java: `class Solution {
    public boolean canPartition(int[] nums) {
        int total = 0;
        for (int v : nums) total += v;
        if (total % 2 != 0) return false;
        int target = total / 2;
        boolean[] dp = new boolean[target + 1];
        dp[0] = true;
        for (int v : nums)
            for (int s = target; s >= v; s--)      // 0/1: iterate downwards
                dp[s] = dp[s] || dp[s - v];
        return dp[target];
    }
}`,
    hints: ["If the total is odd, impossible. Otherwise it's 0/1 knapsack for target = total/2.", "Iterate the sum DOWNWARDS so each number is used at most once."],
    testCases: [
      { args: [[1, 5, 11, 5]], expected: true },
      { args: [[1, 2, 3, 5]], expected: false },
      { args: [new Array(50).fill(2)], expected: true, hidden: true },
      { args: [[...new Array(49).fill(2), 1]], expected: false, hidden: true },
    ],
  }),
  P({
    id: "lcs",
    lc: 1143,
    title: "Longest Common Subsequence",
    difficulty: "Medium",
    tags: ["Dynamic Programming", "String"],
    timeLimitMs: 2000,
    statement: "Given two strings text1 and text2, return the length of their longest common subsequence (characters need not be contiguous).",
    examples: [
      { input: 'text1 = "abcde", text2 = "ace"', output: "3 (\"ace\")" },
      { input: 'text1 = "abc", text2 = "def"', output: "0" },
    ],
    constraints: ["1 <= text1.length, text2.length <= 1000"],
    functionName: "longestCommonSubsequence",
    argNames: ["text1", "text2"],
    starterJs: "function longestCommonSubsequence(text1, text2) {\n  return 0;\n}",
    solutionJs:
      "function longestCommonSubsequence(a, b) { const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]); return dp[a.length][b.length]; }",
    java: `class Solution {
    public int longestCommonSubsequence(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                dp[i][j] = a.charAt(i-1) == b.charAt(j-1)
                        ? dp[i-1][j-1] + 1
                        : Math.max(dp[i-1][j], dp[i][j-1]);
        return dp[a.length()][b.length()];
    }
}`,
    hints: ["dp[i][j] = LCS of prefixes. Equal chars extend the diagonal; otherwise take max of up/left."],
    testCases: [
      { args: ["abcde", "ace"], expected: 3 },
      { args: ["abc", "abc"], expected: 3 },
      { args: ["abc", "def"], expected: 0 },
      { args: ["a".repeat(500), "a".repeat(300) + "b"], expected: 300, hidden: true },
    ],
  }),
  P({
    id: "lru-cache",
    lc: 146,
    title: "LRU Cache",
    difficulty: "Medium",
    tags: ["Design", "Hash Map", "Linked List", "Doubly-Linked List"],
    timeLimitMs: 2000,
    statement:
      "Design a Least-Recently-Used cache with capacity: get(key) returns the value or -1; put(key, value) inserts/updates and evicts the least recently used key when over capacity. Both O(1). Class-based problem: implement class LRUCache with constructor(capacity), get(key), put(key, value).",
    examples: [
      {
        input: 'LRUCache(2): put(1,1), put(2,2), get(1), put(3,3), get(2), put(4,4), get(1), get(3), get(4)',
        output: "[null,null,null,1,null,-1,null,-1,3,4]",
      },
    ],
    constraints: ["1 <= capacity <= 3000", "At most 10^4 calls"],
    className: "LRUCache",
    argNames: ["operations"],
    starterJs: "class LRUCache {\n  constructor(capacity) {}\n  get(key) { return -1; }\n  put(key, value) {}\n}",
    solutionJs:
      "class LRUCache { constructor(capacity) { this.cap = capacity; this.m = new Map(); } get(k) { if (!this.m.has(k)) return -1; const v = this.m.get(k); this.m.delete(k); this.m.set(k, v); return v; } put(k, v) { if (this.m.has(k)) this.m.delete(k); else if (this.m.size >= this.cap) this.m.delete(this.m.keys().next().value); this.m.set(k, v); } }",
    java: `class LRUCache {
    private final int cap;
    private final LinkedHashMap<Integer, Integer> map;
    public LRUCache(int capacity) {
        this.cap = capacity;
        this.map = new LinkedHashMap<>(16, 0.75f, true) {   // accessOrder = true
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) {
                return size() > cap;
            }
        };
    }
    public int get(int key) { return map.getOrDefault(key, -1); }
    public void put(int key, int value) { map.put(key, value); }
}`,
    hints: ["Java: LinkedHashMap with accessOrder=true + removeEldestEntry.", "JS: a Map preserves insertion order — delete and re-set on access to make a key most-recent."],
    testCases: [
      {
        ctorArgs: [2],
        ops: [["put", 1, 1], ["put", 2, 2], ["get", 1], ["put", 3, 3], ["get", 2], ["put", 4, 4], ["get", 1], ["get", 3], ["get", 4]],
        expected: [null, null, 1, null, -1, null, -1, 3, 4],
      },
      {
        ctorArgs: [1],
        ops: [["put", 2, 1], ["get", 2], ["put", 3, 2], ["get", 2], ["get", 3]],
        expected: [null, 1, null, -1, 2],
        hidden: true,
      },
    ],
  }),
];

export const LC_BY_ID: Record<string, LCProblem> = Object.fromEntries(LC_PROBLEMS.map((p) => [p.id, p]));

export const getLCProblem = (id: string): LCProblem | undefined => LC_BY_ID[id];

export const LC_TAGS: string[] = [...new Set(LC_PROBLEMS.flatMap((p) => p.tags))].sort();

/** LeetCode-style rendering of one test case's input. */
export function formatCaseInput(p: LCProblem, tc: LCTestCase): string {
  if (p.className) {
    const lines = [`["${p.className}",${(tc.ctorArgs ?? []).join(",")}]`];
    for (const op of tc.ops ?? []) lines.push(JSON.stringify(op));
    return lines.join("\n");
  }
  return (tc.args ?? []).map((a, i) => `${p.argNames[i]} = ${JSON.stringify(a)}`).join("\n");
}

import type { RunInput } from "@/lib/viz/types";

import { makeTopic, pq, q } from "@/data/types";
import type { Module, Topic, TopicContent, Level, PracticeQ, QuizQ } from "@/data/types";

export type { Module, Topic, TopicContent, Level, PracticeQ, QuizQ };
export { pq, q };

/* ============================ FOUNDATIONS ============================== */

const topic = makeTopic("foundations");
const foundations: Topic[] = [
  topic("intro-dsa", "Introduction to DSA", "beginner", "What data structures and algorithms are, and why they matter.", undefined, undefined, {
    intro:
      "A data structure is a way of organising data in memory so that it can be used efficiently. An algorithm is a finite sequence of steps that transforms input into output. DSA is the study of choosing the right organisation and the right steps so that a program stays fast when the input grows from 100 items to 100 million.",
    keyPoints: [
      "Data structure = organisation of data; algorithm = procedure on that data.",
      "Correctness comes first — a fast wrong answer is useless.",
      "Complexity analysis tells you how cost scales, independent of hardware.",
      "The same problem can need wildly different structures: an array search is O(n), a hash lookup is O(1) and a balanced BST search is O(log n).",
    ],
    applications: ["Database indexing (B-trees)", "Router packet scheduling (priority queues)", "Autocomplete (tries)", "Undo history (stacks)"],
    complexity: { time: "—", space: "—", note: "Conceptual topic: no algorithm to measure." },
    pros: ["Foundation for every other module", "Directly asked in interviews"],
    cons: ["Abstract until you practise on real problems"],
    mistakes: ["Memorising definitions without implementing anything", "Confusing an Abstract Data Type (interface) with a data structure (implementation)"],
    practice: [
      pq("f1", "Classify the operation", "beginner", "For 'find the maximum of n numbers', state which structure makes it O(1) after O(n) preprocessing.", "Think about what a heap or a precomputed maximum gives you.", [{ input: "n numbers, repeated max queries", expected: "max-heap → O(1) peek after O(n) build (or O(n log n) with inserts)" }], "A max-heap gives O(1) access to the maximum; building it from n items costs O(n)."),
      pq("f2", "ADT vs implementation", "beginner", "Give the ADT and two implementations for 'a collection with LIFO behaviour'.", "LIFO is the behaviour of a stack ADT.", [{ input: "LIFO collection", expected: "ADT: Stack. Implementations: array/linked list" }], "Stack is the ADT (push/pop/peek contract). Arrays and linked lists both implement it."),
    ],
    quiz: [
      q("fq1", "Which is a data structure rather than an algorithm?", ["Merge sort", "Binary search tree", "Dijkstra", "Quicksort"], 1, "A BST organises data; the others are procedures."),
      q("fq2", "An Abstract Data Type defines…", ["memory layout", "the contract/behaviour only", "the language syntax", "the CPU cache"], 1, "An ADT specifies what operations exist; the data structure decides how they are implemented."),
    ],
  }),
  topic("ad-types", "Data Types & Abstract Data Types", "beginner", "Primitive types, composite types and the ADT contract.", undefined, undefined, {
    intro:
      "A primitive type (int, char, float, bool) is directly supported by the hardware. Composite types (array, struct, string) combine primitives. An Abstract Data Type hides the implementation behind a contract: List, Stack, Queue, Map, Set, Priority Queue. You can swap the implementation of an ADT without changing the code that uses it.",
    keyPoints: [
      "ADT = what you can do; data structure = how it is done.",
      "A List ADT can be an array (O(1) index, O(n) insert) or a linked list (O(n) index, O(1) insert at head).",
      "Encapsulation lets you replace an implementation when the workload changes.",
    ],
    applications: ["Standard libraries (STL, Java Collections)", "Swapping a list implementation for a faster one", "API design"],
    complexity: { time: "depends on the implementation", space: "depends on the implementation" },
    pros: ["Implementation independence", "Clean interfaces for testing"],
    cons: ["Extra indirection", "Wrong implementation choice silently destroys performance"],
    mistakes: ["Assuming every 'list' behaves like a C++ vector", "Using a linked list when array locality matters more"],
    practice: [pq("f3", "Choose the ADT", "beginner", "Which ADT models a printer spooler where the earliest job prints first?", "FIFO ordering.", [{ input: "printer queue", expected: "Queue ADT (FIFO)" }], "Queue — first in, first out.")],
    quiz: [q("fq3", "Stack, Queue and List are examples of…", ["ADTs", "CPU instructions", "sorting algorithms", "compilers"], 0, "They are contracts that many structures can implement.")],
  }),
  topic("time-complexity", "Time Complexity", "beginner", "Counting operations as a function of input size.", "complexity-chart", { n: 20 }, {
    intro:
      "Time complexity expresses how the number of elementary operations grows with input size n. We count basic operations (comparisons, assignments, arithmetic) rather than seconds, because seconds depend on the machine while operation counts do not.",
    keyPoints: [
      "Drop constants and lower-order terms: 3n² + 5n + 7 → O(n²).",
      "Count the dominant term of the worst case.",
      "Loops multiply: two nested loops over n items → O(n²).",
      "Halving the search space each step → O(log n).",
    ],
    applications: ["Choosing between two working solutions", "Predicting scalability", "Interview analysis"],
    complexity: { time: "—", space: "—", note: "Open the Complexity Analyzer to plot growth curves." },
    pros: ["Machine-independent reasoning", "Predicts scaling before you write code"],
    cons: ["Hides constant factors", "Cache behaviour and memory layout are invisible"],
    mistakes: ["Calling every loop O(n²) without checking the loop bounds", "Forgetting that recursion cost = (number of calls) × (work per call)"],
    practice: [pq("f4", "Analyse a loop", "beginner", "What is the complexity of `for (i = 1; i < n; i *= 2) for (j = 0; j < n; j++) sum++;`?", "The outer loop runs log n times.", [{ input: "n = 1000", expected: "O(n log n)" }], "Outer loop: log₂ n iterations; inner: n each → n log n.")],
    quiz: [
      q("fq4", "What is the complexity of binary search?", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], 1, "Each comparison halves the remaining range."),
      q("fq5", "Two nested loops from 0..n give…", ["O(n)", "O(n²)", "O(log n)", "O(2ⁿ)"], 1, "n iterations of the outer loop, each doing n inner iterations."),
    ],
  }),
  topic("space-complexity", "Space Complexity", "beginner", "Extra memory used as a function of input size.", undefined, undefined, {
    intro:
      "Space complexity measures the extra memory an algorithm needs beyond its input. An in-place algorithm uses O(1) extra memory. Recursion uses stack space proportional to its depth: a recursion that goes n levels deep costs O(n) memory even if it allocates nothing.",
    keyPoints: [
      "Auxiliary space = extra memory, not counting the input.",
      "Merge sort needs O(n) scratch space; heap sort and quick sort (in-place partition) need O(1)/O(log n).",
      "Recursion depth is space: fib(50) naive uses ~50 frames, but 2⁵⁰ calls.",
    ],
    applications: ["Embedded/memory-limited systems", "Choosing in-place vs out-of-place algorithms"],
    complexity: { time: "—", space: "—" },
    pros: ["In-place algorithms save memory"],
    cons: ["In-place can destroy stability or the original input"],
    mistakes: ["Ignoring recursion stack in space analysis", "Confusing input size with output size"],
    practice: [pq("f5", "Space of recursion", "beginner", "What is the space complexity of recursive factorial(n)?", "Count the maximum stack depth.", [{ input: "n", expected: "O(n) stack frames" }], "The recursion goes n levels deep, so n frames are alive at once → O(n).")],
    quiz: [q("fq6", "Which sort uses O(1) extra space?", ["Merge sort", "Heap sort", "Counting sort", "None"], 1, "Heap sort sifts inside the array; merge sort needs a scratch buffer.")],
  }),
  topic("asymptotic-notation", "Big-O, Big-Omega, Big-Theta", "beginner", "Formal upper, lower and tight bounds.", "complexity-chart", { n: 20 }, {
    intro:
      "Big-O gives an upper bound: f(n) = O(g(n)) means f grows no faster than a constant times g. Big-Omega (Ω) gives a lower bound. Big-Theta (Θ) means both — a tight bound. Interview 'time complexity' usually means the tight bound of the worst case, but you should always say which case you are describing.",
    keyPoints: [
      "O — at most; Ω — at least; Θ — exactly the order of growth.",
      "Best / average / worst case describe INPUTS, not notations.",
      "Comparison-based sorting is Ω(n log n) in the worst case — no algorithm can beat it.",
    ],
    applications: ["Proving optimality", "Precise technical communication"],
    complexity: { time: "—", space: "—" },
    pros: ["Mathematical rigour"],
    cons: ["Beginners mix up bounds and cases"],
    mistakes: ["Saying 'Big-O of this algorithm is the average case' — cases and notations are orthogonal", "Claiming O(n) when the tight bound is Θ(n²)"],
    practice: [pq("f6", "Bound it", "intermediate", "Linear search on an array of n items: give the best, average and worst case complexities.", "Best case is the first element.", [{ input: "n items", expected: "best Θ(1), average Θ(n), worst Θ(n)" }], "Best: found at index 0. Worst: found at the end or absent. Average over all positions: n/2 comparisons → Θ(n).")],
    quiz: [
      q("fq7", "f(n) = 5n + 3 is…", ["O(n²) only", "Θ(n)", "Ω(n²)", "O(log n)"], 1, "It is both O(n) and Ω(n), hence Θ(n)."),
      q("fq8", "Best / worst case describes…", ["notations", "inputs", "memory", "languages"], 1, "Cases are about which input you are given; notations are about growth bounds."),
    ],
  }),
  topic("recursion-basics", "Recursion Basics", "beginner", "A function that solves a problem by calling itself on smaller input.", "rec-factorial", { n: 5 }, {
    intro:
      "Every recursive function needs a base case (when to stop) and a recursive case that moves strictly towards the base case. Each call gets its own stack frame holding parameters and locals, so depth costs memory.",
    keyPoints: ["Base case + recursive case + progress is mandatory.", "The call stack is the hidden data structure behind recursion.", "Every recursion can be rewritten as a loop with an explicit stack."],
    applications: ["Tree/graph traversal", "Divide and conquer", "Backtracking", "Parsing nested structures"],
    complexity: { time: "O(calls × work per call)", space: "O(depth)" },
    pros: ["Very natural for nested/self-similar data"],
    cons: ["Stack overflow risk", "Function call overhead", "Duplicate work without memoisation"],
    mistakes: ["Missing base case → stack overflow", "Not shrinking the subproblem", "Recursing twice on overlapping subproblems"],
    practice: [pq("f7", "Base case", "beginner", "What happens if factorial is defined without `if n <= 1`?", "Think about the stack.", [{ input: "fact(3)", expected: "StackOverflowError / crash" }], "The recursion never stops, frames keep piling until the stack limit is hit.")],
    quiz: [q("fq9", "Space complexity of a recursion of depth n (no arrays) is…", ["O(1)", "O(n)", "O(n²)", "O(log n)"], 1, "n frames live on the stack at the deepest point.")],
  }),
  topic("recurrence-relations", "Recurrence Relations", "intermediate", "Describing recursive cost with equations and solving them.", "rec-fib-naive", { n: 5 }, {
    intro:
      "A recurrence relation expresses T(n) in terms of T(smaller inputs). Solving it gives the running time. T(n) = 2T(n/2) + n → Θ(n log n) (merge sort). T(n) = T(n-1) + n → Θ(n²) (worst-case quick sort). T(n) = 2T(n-1) + 1 → Θ(2ⁿ) (naive Fibonacci).",
    keyPoints: [
      "Master theorem: T(n) = aT(n/b) + f(n) compares f(n) with n^(log_b a).",
      "Recursion trees count the total work level by level.",
      "Unbalanced splits (T(n-1)) usually mean quadratic or worse.",
    ],
    applications: ["Analysing divide and conquer", "Deriving DP complexities"],
    complexity: { time: "depends on the recurrence", space: "O(recursion depth)" },
    pros: ["Gives exact growth", "Systematic"],
    cons: ["Needs practice to solve quickly"],
    mistakes: ["Assuming T(n) = 2T(n/2) + O(1) is O(n log n) — it is O(n)", "Ignoring the combining cost f(n)"],
    practice: [pq("f8", "Solve it", "intermediate", "Solve T(n) = 2T(n/2) + O(n).", "Draw the recursion tree: each level does n total work.", [{ input: "merge sort", expected: "Θ(n log n)" }], "log n levels × n work per level = n log n.")],
    quiz: [q("fq10", "T(n) = T(n-1) + T(n-2) + O(1) is…", ["O(n)", "O(2ⁿ) (exponential)", "O(n log n)", "O(1)"], 1, "Naive Fibonacci — the recursion tree doubles in size roughly every level.")],
  }),
];

/* ============================== ARRAYS ================================= */

const topicA = makeTopic("arrays");
const arrays: Topic[] = [
  topicA("array-intro", "Array Creation & Memory Layout", "beginner", "Contiguous memory, O(1) indexing, cache friendly.", "arr-traversal", { values: [5, 3, 8, 1, 9] }, {
    intro:
      "An array stores elements one after another in memory. Because the address of element i is base + i × size, reading or writing a[i] is O(1). Contiguity also means excellent cache locality — a big real-world constant-factor win that asymptotics hides.",
    keyPoints: ["Index arithmetic gives O(1) random access.", "Fixed capacity in C/C++; dynamic arrays (vector, ArrayList, JS array) double when full.", "Amortised O(1) append thanks to geometric resizing."],
    applications: ["Lookup tables", "Image pixels", "Buffers", "Dynamic programming tables"],
    complexity: { time: "index O(1), search O(n), insert/delete O(n)", space: "O(n)" },
    pros: ["O(1) access", "Cache friendly", "Simple"],
    cons: ["O(n) insertion/deletion", "Fixed capacity (static arrays)", "Costly to resize"],
    mistakes: ["Off-by-one errors on bounds", "Assuming insert in the middle is O(1)"],
    practice: [pq("a1", "Index math", "beginner", "For a 0-based int array starting at address 1000 with 4-byte ints, where is a[7]?", "base + index × size.", [{ input: "base 1000, 4 bytes, index 7", expected: "1028" }], "1000 + 7×4 = 1028.")],
    quiz: [q("aq1", "Accessing a[i] in an array is…", ["O(n)", "O(1)", "O(log n)", "O(i)"], 1, "Direct address computation, one memory access.")],
  }),
  topicA("array-insert-delete", "Insertion & Deletion", "beginner", "Why middle insertions cost O(n).", "arr-insert", { values: [10, 20, 30, 40, 50], n: 2, target: 99 }, {
    intro: "Inserting at position k requires moving every element from k onwards one slot right; deleting requires shifting the tail left. Both are O(n) in the worst case, but O(1) at the end.",
    keyPoints: ["Append/pop at the end is O(1).", "Front insertion is O(n) — the whole array shifts.", "Deletion order matters for stability."],
    applications: ["Editor buffers", "Rolling logs", "Static stacks"],
    complexity: { time: "O(n) worst case", space: "O(1)" },
    pros: ["Predictable memory", "No pointers needed"],
    cons: ["Shifting cost", "Resizing cost"],
    mistakes: ["Shifting in the wrong direction and overwriting data", "Forgetting to update the length after deletion"],
    practice: [pq("a2", "Delete safely", "beginner", "Write the loop to delete index k from array a of size n.", "Shift left from k.", [{ input: "a=[1,2,3,4,5], k=2", expected: "[1,2,4,5], n=4" }], "for (i=k; i<n-1; i++) a[i]=a[i+1]; n--;", ["Copy a[i+1] into a[i] for i from k to n-2", "Decrease n by one", "The last slot is logically unused"])],
    quiz: [q("aq2", "Inserting at the front of an array of n items costs…", ["O(1)", "O(n)", "O(log n)", "O(n²)"], 1, "All n elements shift right.")],
  }),
  topicA("array-two-pointers", "Two Pointers", "intermediate", "Two indices walking towards each other to avoid a nested loop.", "arr-two-pointers", { values: [2, 7, 11, 15, 19, 23], target: 26 }, {
    intro: "Two pointers replace an O(n²) double loop with a single O(n) pass when the array is sorted or when the pointers can move monotonically. Each pointer moves at most n times total, so the loop body runs at most 2n times.",
    keyPoints: ["Requires sorted input (for the sum variant).", "Each pointer only moves forward → linear time.", "Same idea powers partitioning, merging and palindrome checks."],
    applications: ["Pair sum in sorted arrays", "Removing duplicates in place", "Container-with-most-water style problems"],
    complexity: { time: "O(n) after O(n log n) sort", space: "O(1)" },
    pros: ["Linear, in place, simple"],
    cons: ["Needs sorted data or a monotonic property"],
    mistakes: ["Moving the wrong pointer", "Forgetting the sort"],
    practice: [pq("a3", "Pair sum", "beginner", "Find two numbers in a sorted array that add to target.", "Sort then walk two pointers.", [{ input: "[2,7,11,15], target=9", expected: "indices 0,1" }], "If the sum is too small move left, if too large move right; equal → answer.", ["Sort the array", "left=0, right=n-1", "While left<right compare sum with target", "Move one pointer per iteration"])],
    quiz: [q("aq3", "Two pointers on a sorted array is…", ["O(n²)", "O(n)", "O(log n)", "O(1)"], 1, "Each pointer advances at most n times.")],
  }),
  topicA("array-sliding-window", "Sliding Window", "intermediate", "Reuse the previous window's computation instead of recomputing.", "arr-sliding-window", { values: [2, 1, 5, 1, 3, 2, 8, 4], k: 3 }, {
    intro: "A sliding window maintains a running aggregate over a contiguous range. When the window moves one step you add the entering element and remove the leaving one — O(1) per step instead of O(k).",
    keyPoints: ["Fixed-size windows: add/remove one element per step.", "Variable-size windows: grow while invalid, shrink while valid.", "Works whenever the aggregate is invertible (sum, count) or maintainable (monotonic deque for max)."],
    applications: ["Maximum sum subarray of size k", "Longest substring without repeats", "Network rate limiting"],
    complexity: { time: "O(n)", space: "O(1) or O(k)" },
    pros: ["Linear time", "No re-computation"],
    cons: ["Needs an invertible/maintainable aggregate", "Indexing bugs are common"],
    mistakes: ["Recomputing the window sum each step (back to O(nk))", "Off-by-one in window boundaries", "Shrinking the window in the wrong direction"],
    practice: [pq("a4", "Max sum window", "intermediate", "Max sum of any k consecutive elements.", "Maintain a running sum.", [{ input: "[2,1,5,1,3,2], k=3", expected: "9 (5+1+3)" }], "Compute the first window, then slide: sum += a[end] - a[end-k].")],
    quiz: [q("aq4", "Sliding window turns O(nk) into…", ["O(n log n)", "O(n)", "O(k)", "O(n²)"], 1, "Each element enters and leaves the window once.")],
  }),
  topicA("array-prefix-sum", "Prefix Sums", "intermediate", "Precompute cumulative sums for O(1) range queries.", "arr-prefix-sum", { values: [1, 2, 3, 4, 5, 6], n: 1, k: 4 }, {
    intro: "prefix[i] = a[0] + … + a[i-1]. Then the sum of a[l..r] is prefix[r+1] - prefix[l], computed in O(1) after O(n) preprocessing. 2D prefix sums extend this to rectangles.",
    keyPoints: ["Build in one pass: prefix[i+1] = prefix[i] + a[i].", "Range sum = prefix[r+1] - prefix[l].", "Immutable data only; updates need a Fenwick/segment tree."],
    applications: ["Range sum queries", "Histogram equalisation", "2D region sums", "Subarray count problems"],
    complexity: { time: "O(n) build, O(1) per query", space: "O(n)" },
    pros: ["Extremely fast repeated queries"],
    cons: ["Static data only", "O(n) extra memory"],
    mistakes: ["Using prefix[l] instead of prefix[r+1] - prefix[l]", "Not handling negative values when binary-searching prefix sums"],
    practice: [pq("a5", "Range sum", "beginner", "Answer sum(l..r) for [1,2,3,4,5] with l=1, r=3 (0-based).", "prefix[r+1]-prefix[l].", [{ input: "a=[1,2,3,4,5], l=1, r=3", expected: "9 (2+3+4)" }], "prefix=[0,1,3,6,10,15]; 10-1 = 9.")],
    quiz: [q("aq5", "Prefix sums answer range sums in…", ["O(n)", "O(1)", "O(log n)", "O(n log n)"], 1, "One subtraction after preprocessing.")],
  }),
  topicA("array-reverse-rotate", "Reversal & Rotation", "beginner", "In-place tricks using swaps and the three-reversal method.", "arr-rotate", { values: [1, 2, 3, 4, 5, 6, 7], k: 3 }, {
    intro: "Reversal uses two pointers swapping inwards: O(n) time, O(1) space. Rotation by k can be done by reversing the whole array, then the first k, then the rest — no extra array and no repeated single-step rotations.",
    keyPoints: ["Reverse: swap a[l] and a[r], move inward.", "Rotate right by k: reverse all, reverse [0,k), reverse [k,n).", "Always take k mod n."],
    applications: ["Circular buffers", "String rotation checks", "Image transforms"],
    complexity: { time: "O(n)", space: "O(1)" },
    pros: ["In place", "Cache friendly"],
    cons: ["Easy to write subtly wrong index arithmetic"],
    mistakes: ["Rotating one step k times (O(nk))", "Forgetting k mod n"],
    practice: [pq("a6", "Rotate in place", "intermediate", "Rotate [1,2,3,4,5,6,7] right by 3 without extra memory.", "Three reversals.", [{ input: "[1,2,3,4,5,6,7], k=3", expected: "[5,6,7,1,2,3,4]" }], "reverse(0,6), reverse(0,2), reverse(3,6).")],
    quiz: [q("aq6", "The three-reversal rotation uses…", ["O(n) extra space", "O(1) extra space", "O(n²) time", "hashing"], 1, "Everything happens with in-place swaps.")],
  }),
];

/* ============================== STRINGS ================================ */

const topicS = makeTopic("strings");
const strings: Topic[] = [
  topicS("string-basics", "String Operations", "beginner", "Strings as character arrays and their true costs.", "str-operations", { text: "algorithm" }, {
    intro: "A string is a sequence of characters. In C it is a char array terminated by '\\0' (immutable by convention, mutable in practice); in Python and Java it is immutable, so every 'modification' allocates a new string.",
    keyPoints: ["Indexing is O(1).", "Concatenation/slicing is O(n) — building a string with += in a loop becomes O(n²).", "Use a builder/array/join for repeated concatenation."],
    applications: ["Text processing", "Parsers", "Protocol handling"],
    complexity: { time: "index O(1), reverse/concat O(n), naive search O(n·m)", space: "O(n)" },
    pros: ["Simple", "Directly supported by languages"],
    cons: ["Immutable copies are expensive", "Naive substring search is quadratic"],
    mistakes: ["String += in a loop", "Comparing strings with == in Java/JS instead of equals"],
    practice: [pq("s1", "Build fast", "beginner", "Why is `s += ch` inside a loop slow for immutable strings?", "Each += copies the whole string.", [{ input: "n appends", expected: "O(n²) total copies vs O(n) with a builder" }], "Each concatenation copies the existing characters → n(n+1)/2 copies.")],
    quiz: [q("sq1", "Reversing a string of length n takes…", ["O(1)", "O(n)", "O(n log n)", "O(2ⁿ)"], 1, "Every character moves once.")],
  }),
  topicS("string-palindrome", "Palindrome Checking", "beginner", "Two pointers from both ends.", "str-palindrome", { text: "racecar" }, {
    intro: "A palindrome reads the same forwards and backwards. Compare s[l] with s[r] and move inward; any mismatch fails immediately. For sentences, normalise case and skip non-alphanumerics first.",
    keyPoints: ["O(n) time, O(1) space with two pointers.", "Normalisation (lowercase, strip punctuation) must be done first.", "Longest palindromic substring uses expand-around-centre in O(n²) or Manacher's O(n)."],
    applications: ["DNA sequence analysis", "Word games", "Data validation"],
    complexity: { time: "O(n)", space: "O(1)" },
    pros: ["Trivial to implement", "Early exit on mismatch"],
    cons: ["Only for symmetric patterns"],
    mistakes: ["Forgetting case/space normalisation", "Comparing against the reversed copy (extra O(n) memory)"],
    practice: [pq("s2", "Sentence palindrome", "beginner", "Is 'A man, a plan, a canal: Panama' a palindrome?", "Strip non-letters and lowercase.", [{ input: "A man, a plan, a canal: Panama", expected: "true" }], "Normalised: 'amanaplanacanalpanama' → palindrome.")],
    quiz: [q("sq2", "Palindrome check with two pointers is…", ["O(n²)", "O(n)", "O(log n)", "O(1)"], 1, "Each character is compared at most once.")],
  }),
  topicS("string-frequency", "Frequency Counting", "beginner", "Turn comparison problems into O(n) counting.", "str-frequency", { text: "programming" }, {
    intro: "Counting occurrences with an array (for a known alphabet) or a hash map answers anagrams, duplicates and most-frequent queries in a single linear pass.",
    keyPoints: ["Fixed alphabet → int array of size 26/128.", "Unknown keys → hash map.", "Two strings are anagrams iff their frequency vectors are equal."],
    applications: ["Anagram detection", "Deduplication", "TF scoring in search", "Bloom-filter style membership"],
    complexity: { time: "O(n)", space: "O(k) where k = distinct keys" },
    pros: ["Linear", "Trivial to reason about"],
    cons: ["Extra memory for counts", "Hash overhead for small alphabets"],
    mistakes: ["Sorting to count (O(n log n) when O(n) is possible)", "Ignoring case and whitespace"],
    practice: [pq("s3", "Anagram check", "intermediate", "Decide whether two strings are anagrams in O(n).", "Count frequencies.", [{ input: "listen / silent", expected: "true" }], "Increment counts for one string, decrement for the other; all zeros ⇒ anagrams.")],
    quiz: [q("sq3", "Frequency counting is…", ["O(n log n)", "O(n)", "O(n²)", "O(1)"], 1, "One pass, constant-time updates.")],
  }),
];

/* ============================== PATTERNS =============================== */

const topicP = makeTopic("patterns");
const patterns: Topic[] = [
  topicP("pattern-monotonic-stack", "Monotonic Stack", "advanced", "Next/previous greater element in linear time.", "pattern-monotonic-stack", { values: [4, 8, 5, 2, 25] }, {
    intro: "A monotonic stack keeps its contents strictly increasing or decreasing. When a new element violates the order you pop — each popped element has just found its 'next greater/smaller' answer. Every element is pushed and popped at most once, so the total work is O(n).",
    keyPoints: ["Each element enters and leaves the stack once → O(n).", "Great for next-greater, stock-span, largest rectangle in a histogram.", "The invariant, not the values, is what matters."],
    applications: ["Largest rectangle in histogram", "Daily temperatures", "Stock span", "Expression parsing"],
    complexity: { time: "O(n)", space: "O(n)" },
    pros: ["Turns O(n²) scans into linear scans"],
    cons: ["Invariants are subtle", "Needs practice to recognise"],
    mistakes: ["Popping with the wrong comparison (≤ vs <)", "Forgetting to push the current element after popping"],
    practice: [pq("p1", "Next greater", "intermediate", "For each element output the next greater element to its right, or -1.", "Use a decreasing stack of indices.", [{ input: "[4,8,5,2,25]", expected: "[8,25,25,25,-1]" }], "Push indices; when a[i] > a[stack.top], pop and record a[i] as the answer.")],
    quiz: [q("pq1", "Monotonic stack complexity is…", ["O(n²)", "O(n) amortised", "O(n log n)", "O(1)"], 1, "Each index is pushed and popped at most once.")],
  }),
  topicP("pattern-monotonic-queue", "Monotonic Queue", "advanced", "Sliding window maximum in O(n).", "arr-window-max", { values: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 }, {
    intro: "A double-ended queue of indices keeps candidates in decreasing order. The front is always the current window's maximum. Elements that leave the window are dropped from the front; smaller elements entering are popped from the back because they can never be the maximum while a bigger one is present.",
    keyPoints: ["Front of the deque = window maximum.", "Pop from the back while values are smaller than the incoming element.", "Store indices, not values, so you can detect expiry."],
    applications: ["Sliding window max/min", "Rate limiting", "Streaming analytics"],
    complexity: { time: "O(n)", space: "O(k)" },
    pros: ["True linear solution"],
    cons: ["Deque bookkeeping is fiddly"],
    mistakes: ["Storing values instead of indices", "Not evicting expired indices from the front"],
    practice: [pq("p2", "Window max", "advanced", "Return the max of every window of size k.", "Deque of indices in decreasing value order.", [{ input: "[1,3,-1,-3,5,3,6,7], k=3", expected: "[3,3,5,5,6,7]" }], "Maintain the deque invariant; the answer for each window is a[deque.front].")],
    quiz: [q("pq2", "Sliding window maximum with a deque is…", ["O(nk)", "O(n)", "O(k log n)", "O(n²)"], 1, "Each index is pushed/popped once.")],
  }),
  topicP("pattern-hashmap", "Hash Map Pattern", "intermediate", "Trade space for one-pass lookups.", "hash-lookup", { text: "cat dog sun code", k: 5 }, {
    intro: "Whenever a nested loop is searching for a complement (target - x, a previously seen prefix sum, a duplicate), a hash map can remember what you have seen and answer in O(1).",
    keyPoints: ["Two-sum in O(n) with a map of value → index.", "Prefix-sum + map counts subarrays with a given sum.", "Grouping/anagrams use maps of key → list."],
    applications: ["Two sum / duplicates", "Grouping", "Caching/memoisation", "Frequency maps"],
    complexity: { time: "O(1) average per operation", space: "O(n)" },
    pros: ["Eliminates a nested loop"],
    cons: ["O(n) worst case without good hashing", "Memory overhead", "No ordering — use a tree map for sorted iteration"],
    mistakes: ["Using a hash map when order matters", "Assuming worst-case O(1)"],
    practice: [pq("p3", "Two sum unsorted", "intermediate", "Solve two-sum in O(n) on unsorted data.", "Store complements in a map.", [{ input: "[2,7,11,15], target=9", expected: "indices 0,1" }], "For each x check if target-x is in the map; otherwise store index of x.")],
    quiz: [q("pq3", "Hash map lookup is…", ["O(log n) always", "O(1) average", "O(n) always", "O(1) worst case always"], 1, "Average case is constant; worst case degrades to O(n) with collisions.")],
  }),
  topicP("pattern-union-find", "Union-Find (DSU)", "advanced", "Maintain disjoint sets with near-constant operations.", "graph-dsu", { graph: undefined }, {
    intro: "Disjoint Set Union tracks which elements belong to the same group. find(x) locates the representative; union(a,b) merges two groups. Path compression plus union by size/rank makes each operation nearly O(1) (inverse Ackermann).",
    keyPoints: ["Path compression flattens trees during find.", "Union by size/rank avoids degenerate chains.", "Perfect for cycle detection in undirected graphs and Kruskal's MST."],
    applications: ["Kruskal's MST", "Connected components", "Network connectivity", "Detecting cycles in undirected graphs"],
    complexity: { time: "O(α(n)) per operation (≈ constant)", space: "O(n)" },
    pros: ["Extremely fast in practice", "Tiny memory footprint"],
    cons: ["No deletion support", "Cannot answer queries about arbitrary paths"],
    mistakes: ["Forgetting path compression (degrades to O(n))", "Unioning roots incorrectly (parent[find(a)] = find(b))"],
    practice: [pq("p4", "Cycle detection", "advanced", "Detect a cycle in an undirected graph with DSU.", "An edge whose endpoints are already in the same set closes a cycle.", [{ input: "edges 1-2, 2-3, 3-1", expected: "cycle detected on the third edge" }], "Process edges in order; when find(u) == find(v) you found a cycle.")],
    quiz: [q("pq4", "With path compression and union by rank, DSU operations are…", ["O(log n)", "O(α(n)) ≈ constant", "O(n)", "O(n log n)"], 1, "Inverse Ackermann — effectively constant for any realistic n.")],
  }),
  topicP("pattern-binary-search", "Binary Search Patterns", "advanced", "Search the answer space, boundaries, and rotated arrays.", "search-on-answer", { n: 50 }, {
    intro: "Binary search works on any monotonic predicate, not just sorted arrays: 'is x enough to finish within the limit?' is monotone in x, so you can binary search the answer. Variants give the lower/upper bound of a key and handle rotated arrays.",
    keyPoints: ["Monotone predicate ⇒ binary searchable.", "lower_bound: first index with a[i] ≥ x; upper_bound: first with a[i] > x.", "Overflow-safe midpoint: mid = lo + (hi - lo) / 2.", "Termination depends on using < vs ≤ correctly."],
    applications: ["Capacity planning / minimum max value", "Rotated sorted search", "Prefix-sum boundary search", "Square roots"],
    complexity: { time: "O(log n)", space: "O(1)" },
    pros: ["Logarithmic", "Applies far beyond arrays"],
    cons: ["Requires monotonicity", "Boundary bugs are notorious"],
    mistakes: ["(lo+hi)/2 overflow", "Infinite loop from wrong boundary update", "Applying it to unsorted data"],
    practice: [pq("p5", "Search on answer", "advanced", "Split an array into k contiguous parts minimising the largest part sum.", "Binary search the answer.", [{ input: "[7,2,5,10,8], k=2", expected: "18" }], "Feasible(x) = can we split into ≤ k parts each ≤ x? Binary search the smallest feasible x.")],
    quiz: [q("pq5", "Binary search on the answer requires…", ["sorted data", "a monotonic predicate", "unique values", "positive numbers"], 1, "The predicate must flip from false to true exactly once.")],
  }),
];

export const MODULES_A: Module[] = [
  { slug: "foundations", title: "DSA Foundations", tagline: "Thinking in complexity before writing code", icon: "◆", phase: 1, topics: foundations },
  { slug: "arrays", title: "Arrays", tagline: "Contiguous memory, pointers and windows", icon: "▤", phase: 2, topics: arrays },
  { slug: "strings", title: "Strings", tagline: "Characters, patterns and counting", icon: "Aa", phase: 2, topics: strings },
  { slug: "patterns", title: "Problem-Solving Patterns", tagline: "Reusable templates for interview problems", icon: "✦", phase: 6, topics: patterns },
];

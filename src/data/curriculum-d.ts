import { makeTopic, pq, q } from "@/data/types";
import type { Module, Topic } from "@/data/types";

const Se = makeTopic("searching");
const So = makeTopic("sorting");
const R = makeTopic("recursion");
const B = makeTopic("backtracking");
const Gr = makeTopic("greedy");
const D = makeTopic("dynamic-programming");

const searching: Topic[] = [
  Se("linear-search", "Linear Search", "beginner", "Scan until found — works everywhere.", "search-linear", { values: [12, 5, 8, 19, 3, 27, 6], target: 19 }, {
    intro: "Linear search compares the target with every element in order. It is O(n) but it is the only option on unsorted or linked data, and it is optimal when you must inspect every element anyway.",
    keyPoints: ["O(n) time, O(1) space.", "Works on unsorted and non-random-access structures.", "Best case O(1) when the target is first."],
    applications: ["Unsorted data", "Linked lists", "Small arrays", "One-off lookups"],
    complexity: { time: "O(n) worst/average, O(1) best", space: "O(1)" },
    pros: ["No preconditions", "Simple", "Cache friendly"],
    cons: ["Slow at scale"],
    mistakes: ["Using it on sorted data where binary search is possible", "Off-by-one on the loop bound"],
    practice: [pq("se1", "Count comparisons", "beginner", "How many comparisons in the worst case for n elements?", "The last element or absent.", [{ input: "n = 100", expected: "100" }], "Worst case: target is last or missing → n comparisons.")],
    quiz: [q("seq1", "Linear search worst case is…", ["O(1)", "O(log n)", "O(n)", "O(n²)"], 2, "You may have to look at every element.")],
  }),
  Se("binary-search", "Binary Search", "beginner", "Halve the range each comparison.", "search-binary", { values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], target: 23 }, {
    intro: "On sorted data, compare the middle element: equal → found; smaller → search the left half; larger → search the right half. The range halves each step, so the cost is O(log n): a million elements needs only ~20 comparisons.",
    keyPoints: ["Requires sorted data.", "mid = lo + (hi − lo) / 2 avoids overflow.", "Two boundary styles: inclusive [lo, hi] with lo ≤ hi, or half-open [lo, hi) with lo < hi.", "Watch for infinite loops from a wrong update."],
    applications: ["Database indexes", "Dictionaries", "Autocomplete", "Rotated arrays", 'Answer-space search'],
    complexity: { time: "O(log n)", space: "O(1) iterative, O(log n) recursive" },
    pros: ["Logarithmic", "In place"],
    cons: ["Needs sorted input", "Boundary conditions are error prone"],
    mistakes: ["(lo+hi)/2 overflow", "Updating lo = mid instead of mid + 1 → infinite loop", "Searching unsorted data"],
    practice: [
      pq("se2", "Rotated array search", "intermediate", "Search a sorted array rotated at an unknown pivot.", "Decide which half is sorted, then check if the target is in it.", [{ input: "[4,5,6,7,0,1,2], target 0", expected: "index 4" }], "Modified binary search: one half is always sorted; check whether the target lies in the sorted half.", ["Compare a[lo] with a[mid]", "If left half sorted and target inside → go left, else right", "Repeat"]),
      pq("se3", "First and last position", "intermediate", "Find the first and last index of a value in a sorted array.", "Two binary searches (lower/upper bound).", [{ input: "[5,7,7,8,8,10], target 8", expected: "[3,4]" }], "lower_bound gives the first ≥ target; upper_bound − 1 gives the last."),
    ],
    quiz: [
      q("seq2", "Binary search on 1,000,000 sorted items needs at most about…", ["1,000,000 comparisons", "20 comparisons", "1000 comparisons", "1 comparison"], 1, "log₂ 10⁶ ≈ 20."),
      q("seq3", "Binary search requires…", ["unique values", "sorted data", "a hash table", "positive numbers"], 1, "Order is the only real requirement."),
    ],
  }),
  Se("bounds", "Lower & Upper Bound", "intermediate", "First element ≥ / > target — the backbone of range queries.", "search-lower-bound", { values: [1, 3, 3, 3, 7, 9, 12], target: 4 }, {
    intro: "lower_bound returns the first index with a[i] ≥ x; upper_bound the first with a[i] > x. Together they give the count of duplicates (upper − lower) and are the canonical way to implement range queries on sorted data.",
    keyPoints: ["Half-open intervals [lo, hi) with hi starting at n.", "The answer is lo when the loop ends.", "equal_range = (lower_bound, upper_bound)."],
    applications: ["Range queries", "Insertion position for sorted insertion", "Deduplication", "Counting occurrences"],
    complexity: { time: "O(log n)", space: "O(1)" },
    pros: ["Handles duplicates cleanly", "Standard library building block"],
    cons: ["Subtle loop conditions"],
    mistakes: ["Returning hi instead of lo", "Using a[mid] > x for lower bound (that is upper bound)"],
    practice: [pq("se4", "Count occurrences", "intermediate", "Count how many times x appears in a sorted array.", "upper_bound − lower_bound.", [{ input: "[1,3,3,3,7], x=3", expected: "3" }], "Both bounds are found in O(log n); their difference is the count.")],
    quiz: [q("seq4", "lower_bound returns the first index with…", ["a[i] > x", "a[i] ≥ x", "a[i] == x", "a[i] ≤ x"], 1, "Greater or equal.")],
  }),
  Se("bs-on-answer", "Binary Search on Answer", "advanced", "Search the value space of a monotonic predicate.", "search-on-answer", { n: 50 }, {
    intro: "If a predicate feasible(x) is monotone (false…false, true…true) you can binary search x itself. Examples: the smallest ship capacity to deliver within D days, the minimum largest subarray sum when splitting into k parts, or ⌊√n⌋.",
    keyPoints: ["Find the monotone predicate, not a sorted array.", "Search the range [minAnswer, maxAnswer].", "Keep the last feasible x as the answer."],
    applications: ["Capacity/speed minimisation", "Minimax splitting", "Square roots", "Scheduling"],
    complexity: { time: "O(log(range) × cost of the predicate)", space: "O(1)" },
    pros: ["Solves otherwise hard optimisation problems"],
    cons: ["The predicate is often the hard part", "Needs a bounded answer range"],
    mistakes: ["Binary searching a non-monotone predicate", "Forgetting the feasibility check direction"],
    practice: [pq("se5", "Split array largest sum", "advanced", "Split [7,2,5,10,8] into k=2 contiguous parts minimising the largest part sum.", "Binary search the answer.", [{ input: "[7,2,5,10,8], k=2", expected: "18" }], "feasible(x) = number of parts needed with cap x is ≤ k. The smallest feasible x is 18.")],
    quiz: [q("seq5", "Binary search on the answer requires…", ["sorted elements", "a monotonic predicate", "distinct values", "positive integers"], 1, "The predicate must flip exactly once.")],
  }),
];

const sorting: Topic[] = [
  So("bubble", "Bubble Sort", "beginner", "Swap adjacent out-of-order pairs.", "sort-bubble", { values: [38, 17, 4, 92, 11, 55, 4, 23] }, {
    intro: "Bubble sort repeatedly passes through the array, swapping adjacent elements that are out of order. After pass i the last i elements are final. The optimised version stops early when a pass makes no swaps.",
    keyPoints: ["Best case O(n) with the early-exit flag.", "Stable (equal elements keep their order).", "In place, O(1) extra memory."],
    applications: ["Teaching", "Nearly sorted tiny arrays"],
    complexity: { time: "O(n²) average/worst, O(n) best", space: "O(1)" },
    pros: ["Simple", "Stable", "Detects an already sorted array"],
    cons: ["Quadratic — unusable at scale", "Many swaps"],
    mistakes: ["Iterating j to n instead of n−i−1", "Dropping the swapped flag"],
    practice: [pq("so1", "Early exit", "beginner", "How does bubble sort detect a sorted array?", "No swaps in a pass.", [{ input: "[1,2,3,4]", expected: "one pass, O(n)" }], "A pass with zero swaps means the array is sorted; stop.")],
    quiz: [q("soq1", "Bubble sort best case (optimised) is…", ["O(1)", "O(n)", "O(n log n)", "O(n²)"], 1, "One clean pass with no swaps.")],
  }),
  So("selection", "Selection Sort", "beginner", "Select the minimum, place it at the front.", "sort-selection", { values: [38, 17, 4, 92, 11, 55, 4, 23] }, {
    intro: "Selection sort scans the unsorted suffix for the minimum and swaps it into position. It always performs exactly n(n−1)/2 comparisons but at most n−1 swaps — useful when writes are expensive.",
    keyPoints: ["Always O(n²) comparisons, regardless of input.", "O(n) swaps at most (fewest of the simple sorts).", "Not stable in its standard form."],
    applications: ["Flash-memory sorting (few writes)", "Teaching"],
    complexity: { time: "O(n²) in all cases", space: "O(1)" },
    pros: ["Minimal number of swaps", "In place", "Predictable"],
    cons: ["Quadratic even on sorted input", "Unstable"],
    mistakes: ["Swapping on every comparison instead of only at the end of the scan", "Forgetting it is not stable"],
    practice: [pq("so2", "Why few writes?", "beginner", "When is selection sort preferable to bubble sort?", "When writes cost much more than reads.", [{ input: "EEPROM array", expected: "selection sort: ≤ n−1 swaps" }], "Selection sort does at most n−1 swaps while bubble sort may do O(n²).")],
    quiz: [q("soq2", "Selection sort's number of comparisons is…", ["input dependent", "always ~n²/2", "O(n log n)", "O(n)"], 1, "It always scans the full remaining suffix.")],
  }),
  So("insertion", "Insertion Sort", "beginner", "Grow a sorted prefix like sorting cards in your hand.", "sort-insertion", { values: [38, 17, 4, 92, 11, 55, 4, 23] }, {
    intro: "Insertion sort takes the next element and shifts larger elements of the sorted prefix right until the key fits. It is O(n) on nearly sorted data, which is why hybrid sorts (TimSort, introsort) switch to it for small runs.",
    keyPoints: ["Best case O(n) on sorted input.", "Stable and in place.", "Excellent for small n (≲ 16) and nearly sorted data.", "Online: can sort a stream as it arrives."],
    applications: ["TimSort's small runs", "Nearly sorted logs", "Small arrays inside hybrid sorts"],
    complexity: { time: "O(n²) worst, O(n) best", space: "O(1)" },
    pros: ["Adaptive", "Stable", "Simple and fast for small n"],
    cons: ["Quadratic in the worst case"],
    mistakes: ["Writing a[j+1] = a[j] in the wrong direction", "Off-by-one in the while condition"],
    practice: [pq("so3", "Nearly sorted", "intermediate", "Why is insertion sort O(n·k) when every element is at most k places from its final spot?", "The inner loop runs at most k times.", [{ input: "k = 10", expected: "O(10n) = O(n)" }], "Each element shifts at most k positions, so total work is n·k.")],
    quiz: [q("soq3", "Which sort is best for nearly sorted data?", ["quick sort", "insertion sort", "heap sort", "selection sort"], 1, "Insertion sort is adaptive to existing order.")],
  }),
  So("merge-quick", "Merge & Quick Sort", "intermediate", "Divide and conquer: guaranteed vs expected performance.", "sort-merge", { values: [38, 17, 4, 92, 11, 55, 4, 23] }, {
    intro: "Merge sort splits the array in half, sorts both halves and merges them with two pointers — guaranteed O(n log n), stable, but O(n) extra space. Quick sort partitions around a pivot and recurses on both sides — in place and usually faster, but O(n²) worst case with bad pivots.",
    keyPoints: ["Merge sort: stable, O(n log n) always, O(n) space.", "Quick sort: in place, O(n log n) expected, O(n²) worst (sorted input with a naive pivot).", "Randomised or median-of-three pivots make the worst case astronomically unlikely.", "Quick sort is cache friendly, which is why libraries use it."],
    applications: ["Merge sort: external sorting, linked lists, stable requirements. Quick sort: in-memory library sorts (introsort)."],
    complexity: { time: "merge O(n log n) always; quick O(n log n) average, O(n²) worst", space: "merge O(n); quick O(log n)" },
    pros: ["Merge: stable and predictable", "Quick: fast in practice and in place"],
    cons: ["Merge: extra memory", "Quick: worst case and not stable"],
    mistakes: ["Choosing the last element as pivot on sorted data", "Merge copying back into the wrong array", "Quick sort recursing on both halves without excluding the pivot"],
    practice: [
      pq("so4", "Sort a linked list", "intermediate", "Which O(n log n) sort fits a linked list?", "Merge sort needs no random access.", [{ input: "singly linked list", expected: "merge sort, O(1) extra space with pointer merging" }], "Merging two sorted lists only rewires next pointers, so merge sort is ideal."),
      pq("so5", "Fix the pivot", "intermediate", "How do you avoid quick sort's O(n²) on sorted input?", "Randomise or median-of-three.", [{ input: "sorted array", expected: "random pivot → expected O(n log n)" }], "A randomised pivot makes every input equally likely to be a bad case, giving expected O(n log n)."),
    ],
    quiz: [
      q("soq4", "Which sort is stable and guaranteed O(n log n)?", ["quick sort", "merge sort", "heap sort", "selection sort"], 1, "Merge sort merges in order and always splits evenly."),
      q("soq5", "Quick sort's worst case is…", ["O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"], 2, "Sorted input with a naive pivot partitions into sizes n−1 and 0."),
    ],
  }),
  So("heap-counting", "Heap, Counting & Non-comparison Sorts", "advanced", "Breaking the O(n log n) barrier with structure.", "sort-counting", { values: [4, 2, 2, 8, 3, 3, 1] }, {
    intro: "Heap sort builds a max heap then repeatedly swaps the root to the end: O(n log n) guaranteed, in place, unstable. Counting sort counts occurrences of each value and places elements by prefix sums: O(n + k) time, stable, but only for small integer ranges. Radix sort applies counting sort per digit for O(d·(n + b)).",
    keyPoints: ["Comparison sorts cannot beat Ω(n log n).", "Counting sort: O(n + k) where k is the value range.", "Radix sort: O(d(n+b)), needs stable per-digit passes.", "Bucket sort: O(n) average for uniformly distributed data."],
    applications: ["Heap sort: guaranteed performance with O(1) memory", "Counting/radix: sorting integers, strings, fixed-length keys", "Graphics: bucket sorting of fragments"],
    complexity: { time: "heap O(n log n); counting O(n+k); radix O(d(n+b))", space: "heap O(1); counting O(n+k)" },
    pros: ["Linear sorts beat n log n for integers", "Heap sort is worst-case safe"],
    cons: ["Counting/radix need integer-like keys and extra memory", "Heap sort is unstable and cache unfriendly"],
    mistakes: ["Applying counting sort to a huge value range", "Making radix passes unstable (breaks the algorithm)", "Assuming n log n is an absolute limit for all data types"],
    practice: [pq("so6", "Sort 1M integers in [0,1000]", "advanced", "Choose the fastest sort.", "The range is small.", [{ input: "n = 10⁶, k = 1000", expected: "counting sort, O(n + k)" }], "Counting sort is linear here — much faster than any comparison sort.")],
    quiz: [
      q("soq6", "The Ω(n log n) lower bound applies to…", ["all sorts", "comparison-based sorts", "counting sort", "radix sort"], 1, "Counting and radix sorts exploit integer structure to do better."),
      q("soq7", "Counting sort complexity is…", ["O(n log n)", "O(n + k)", "O(k)", "O(n²)"], 1, "One pass to count plus one over the range."),
    ],
  }),
];

const recursion: Topic[] = [
  R("recursion-core", "Recursion & Call Stack", "beginner", "Base case, recursive case, stack frames.", "rec-factorial", { n: 5 }, {
    intro: "Recursion solves a problem by calling itself on a smaller instance. Each call pushes a frame with its own parameters and locals; when the base case is reached the frames pop and values combine on the way back up.",
    keyPoints: ["Always define the base case first.", "Every call must make progress towards it.", "Space = maximum depth of recursion.", "Any recursion can be replaced by a loop with an explicit stack."],
    applications: ["Tree and graph traversal", "Divide and conquer", "Backtracking", "Parsing"],
    complexity: { time: "O(number of calls × work per call)", space: "O(depth)" },
    pros: ["Matches self-similar data", "Short code"],
    cons: ["Stack overflow", "Call overhead", "Duplicate work without memoisation"],
    mistakes: ["Missing base case", "Not shrinking the problem", "Recursing on overlapping subproblems"],
    practice: [pq("r1", "Tail recursion", "intermediate", "Why is tail recursion optimisable into a loop?", "Nothing remains to do after the call returns.", [{ input: "tail-recursive factorial", expected: "reuses one frame" }], "When the recursive call is the last operation, no frame state is needed, so compilers can reuse the frame.")],
    quiz: [q("rq1", "The space complexity of recursion is driven by…", ["the number of calls", "the maximum depth", "the base case", "the return type"], 1, "Only frames on the stack at the same time count.")],
  }),
  R("recursion-tree", "Recursion Tree & Overlap", "intermediate", "Visualise subproblems to find complexity.", "rec-fib-naive", { n: 5 }, {
    intro: "Draw each call as a node and each recursive invocation as an edge. Counting the nodes gives the running time. If the same subproblem appears twice, the tree has redundant work — that is the signal to add memoisation (DP).",
    keyPoints: ["Tree size = total work.", "Naive Fibonacci's tree has ~2ⁿ nodes.", "Memoisation collapses repeated subtrees to single nodes.", "The current root-to-node path is exactly the call stack."],
    applications: ["Complexity analysis", "Recognising DP problems", "Understanding backtracking"],
    complexity: { time: "equals the number of tree nodes", space: "O(tree depth)" },
    pros: ["Makes recursion measurable"],
    cons: ["Trees explode combinatorially"],
    mistakes: ["Counting only leaves", "Ignoring the combining cost at each node"],
    practice: [pq("r2", "Count nodes", "intermediate", "How many calls does naive fib(5) make?", "Each call spawns two until the leaves.", [{ input: "fib(5) naive", expected: "15 calls" }], "The recursion tree for fib(5) has 15 nodes: 9 leaves plus internal nodes.")],
    quiz: [q("rq2", "Repeated subtrees in a recursion tree suggest…", ["stack overflow", "memoisation/DP", "binary search", "a greedy solution"], 1, "Overlapping subproblems are exactly what DP eliminates.")],
  }),
];

const backtracking: Topic[] = [
  B("backtracking-core", "Backtracking", "intermediate", "Choose, explore, un-choose.", "back-subsets", { values: [1, 2, 3] }, {
    intro: "Backtracking explores a decision tree depth-first, undoing each choice when it fails so the next option can be tried. Form: choose → recurse → un-choose. Pruning invalid branches early is what makes it practical.",
    keyPoints: ["Backtracking = DFS over a decision space + undo.", "Pruning turns exponential brute force into something usable.", "The state must be restored exactly on the way out.", "Complexity stays exponential in the worst case."],
    applications: ["N-Queens", "Sudoku", "Subsets/permutations/combinations", "Maze solving", "Word search"],
    complexity: { time: "O(2ⁿ) subsets / O(n!) permutations / O(b^d) general", space: "O(depth) + output" },
    pros: ["Systematic and complete", "Easy to add pruning"],
    cons: ["Exponential worst case", "State restoration bugs"],
    mistakes: ["Not undoing the choice (state leaks)", "Pruning with the wrong condition", "Copying the state at every node instead of mutating and undoing"],
    practice: [
      pq("b1", "N-Queens count", "intermediate", "How many solutions exist for n = 4?", "Place one queen per row.", [{ input: "n = 4", expected: "2" }], "Two solutions: columns (1,3,0,2) and (2,0,3,1) in 0-based row order."),
      pq("b2", "Subsets vs permutations", "intermediate", "Why are there 2ⁿ subsets but n! permutations?", "Order matters for permutations.", [{ input: "n = 4", expected: "16 subsets vs 24 permutations" }], "Each element is either in or out (2 choices) for subsets; permutations arrange all of them (n options, then n−1, …)."),
    ],
    quiz: [
      q("bq1", "Backtracking is DFS plus…", ["memoisation", "undoing choices", "a priority queue", "sorting"], 1, "Un-choose restores state so sibling branches start clean."),
      q("bq2", "The subsets decision tree has how many leaves?", ["n", "2ⁿ", "n!", "n²"], 1, "Two choices per element."),
    ],
  }),
  B("nqueens-maze", "N-Queens & Maze Solving", "advanced", "Two classic constraint problems.", "back-nqueens", { n: 4 }, {
    intro: "N-Queens places one queen per row and checks that no two share a column or diagonal — the diagonal test is |r1 − r2| == |c1 − c2|. The rat-in-a-maze problem moves through a grid, marking cells as visited and unmarking them when backtracking.",
    keyPoints: ["Place row by row so rows never conflict.", "Diagonal attack test: |Δrow| == |Δcol|.", "In mazes, mark visited before recursing and unmark after failing.", "Bitmask column tracking speeds up N-Queens dramatically."],
    applications: ["Constraint satisfaction", "Puzzle solvers", "Circuit/layout placement"],
    complexity: { time: "N-Queens O(n!) worst case; maze O(4^(r·c)) worst case", space: "O(n) / O(r·c)" },
    pros: ["Complete search with pruning"],
    cons: ["Exponential in the worst case"],
    mistakes: ["Testing only columns, not diagonals", "Forgetting to unmark maze cells"],
    practice: [pq("b3", "Diagonal check", "intermediate", "Two queens at (2,3) and (4,5) — do they attack each other?", "|Δrow| vs |Δcol|.", [{ input: "(2,3) and (4,5)", expected: "yes, same diagonal" }], "|4−2| == |5−3| == 2, so they share a diagonal.")],
    quiz: [q("bq3", "Queens at (1,2) and (3,4)…", ["are safe", "attack each other diagonally", "share a row", "share a column"], 1, "|Δrow| = |Δcol| = 2.")],
  }),
];

const greedy: Topic[] = [
  Gr("greedy-core", "Greedy Strategy", "intermediate", "Take the locally best choice and never reconsider.", "greedy-activity", { values: [1, 3, 0, 5, 8, 5], k: 2 }, {
    intro: "A greedy algorithm builds a solution one step at a time, always choosing the locally optimal option according to a rule, and never undoing it. It is fast (often O(n log n) after sorting) but only correct when the problem has the greedy-choice property plus optimal substructure.",
    keyPoints: ["Greedy is a heuristic unless you prove optimality.", "The proof technique is usually an exchange argument.", "If a later choice can invalidate an earlier one, greedy fails → use DP.", "Sorting is almost always the first step."],
    applications: ["Activity selection", "Huffman coding", "Fractional knapsack", "Coin change with canonical coins", "Interval scheduling"],
    complexity: { time: "usually O(n log n)", space: "O(1) or O(n)" },
    pros: ["Fast", "Simple", "Often provably optimal"],
    cons: ["Not correct for every problem (0/1 knapsack, arbitrary coin change)", "Proving correctness can be hard"],
    mistakes: ["Applying greedy where DP is required", "Choosing the wrong greedy rule (e.g. earliest start instead of earliest finish)", "Not sorting first"],
    practice: [
      pq("gr1", "Wrong greedy rule", "intermediate", "For activity selection, why does sorting by start time fail?", "A long activity starting early can block two shorter ones.", [{ input: "A(0,100), B(1,2), C(3,4)", expected: "earliest-finish picks B and C (2), earliest-start picks A (1)" }], "Earliest finishing time leaves the most room for the rest — that is the provable rule."),
      pq("gr2", "Greedy vs DP", "advanced", "Coins {1,3,4}, amount 6 — does greedy work?", "Try it and compare with DP.", [{ input: "amount 6", expected: "greedy gives 4+1+1 (3 coins); DP gives 3+3 (2 coins)" }], "Greedy is optimal only for canonical coin systems, so DP is required in general."),
    ],
    quiz: [
      q("grq1", "Activity selection sorts by…", ["start time", "duration", "finish time", "value"], 2, "Finishing early leaves maximum room for later activities."),
      q("grq2", "Greedy works for…", ["every optimisation problem", "fractional knapsack but not 0/1 knapsack", "0/1 knapsack but not fractional", "neither knapsack variant"], 1, "Fractions make the greedy choice safe; indivisible items do not."),
    ],
  }),
  Gr("greedy-knapsack-huffman", "Fractional Knapsack & Huffman", "advanced", "Ratio sorting and prefix codes.", "greedy-huffman", { text: "abracadabra" }, {
    intro: "Fractional knapsack sorts items by value/weight and fills the bag, taking fractions when an item does not fit — provably optimal. Huffman coding repeatedly merges the two least frequent symbols so frequent characters receive the shortest codes, producing an optimal prefix code (no code is a prefix of another).",
    keyPoints: ["Fractional knapsack: O(n log n); 0/1 knapsack needs O(n·W) DP.", "Huffman uses a min-heap; greedy merging is optimal (exchange argument).", "Prefix-free codes make decoding unambiguous.", "Huffman is optimal among symbol-by-symbol codes, but arithmetic coding can beat it."],
    applications: ["File compression (ZIP variants)", "Resource/cargo loading", "Bandwidth allocation"],
    complexity: { time: "O(n log n) both", space: "O(n)" },
    pros: ["Fast", "Provably optimal for their problems"],
    cons: ["Huffman needs frequencies in advance", "Fractional knapsack is unrealistic when items are indivisible"],
    mistakes: ["Sorting by absolute value instead of ratio", "Forgetting the heap when computing Huffman", "Encoding with a non-prefix-free code"],
    practice: [pq("gr3", "Huffman prefix property", "intermediate", "Why must no code be a prefix of another?", "Decoding must be unambiguous.", [{ input: "codes a=0, b=01", expected: "invalid: '01' is ambiguous (a then b)" }], "A prefix-free code lets a decoder commit to a symbol immediately without lookahead.")],
    quiz: [q("grq3", "Huffman merges the two…", ["most frequent symbols", "least frequent symbols", "longest codes", "heaviest items"], 1, "Merging the least frequent symbols keeps short codes for frequent ones.")],
  }),
];

const dp: Topic[] = [
  D("dp-core", "Memoisation vs Tabulation", "intermediate", "Two directions for the same recurrence.", "dp-tabulation", { n: 10 }, {
    intro: "Dynamic programming applies when a problem has overlapping subproblems and optimal substructure. Memoisation (top-down) keeps the natural recursion and caches results. Tabulation (bottom-up) fills a table from the base cases up, avoiding recursion and often allowing space optimisation.",
    keyPoints: ["Overlapping subproblems + optimal substructure ⇒ DP.", "Top-down: natural recursion + cache.", "Bottom-up: no recursion, better constants, easier space optimisation.", "Always write the recurrence before the table."],
    applications: ["Knapsack", "String alignment", "Shortest paths", "Counting problems", "Stock trading"],
    complexity: { time: "O(number of states × transition cost)", space: "O(states)" },
    pros: ["Turns exponential into polynomial", "Cache reuse"],
    cons: ["Memory can be large", "Finding the recurrence is the hard part"],
    mistakes: ["Memoising without a correct base case", "Indexing the table off by one", "Writing a DP for a problem that has a greedy solution (and vice versa)"],
    practice: [pq("d1", "Memo or tabulate?", "intermediate", "When is bottom-up preferred?", "Deep recursion or when you only need a rolling row.", [{ input: "n = 10⁶ states", expected: "tabulation avoids stack overflow" }], "Tabulation removes recursion depth limits and lets you keep only the last row(s).")],
    quiz: [
      q("dq1", "DP requires…", ["sorted input", "overlapping subproblems and optimal substructure", "a tree", "greedy choice property"], 1, "Those two properties define when DP applies."),
      q("dq2", "Memoisation is…", ["bottom-up", "top-down recursion with a cache", "a sorting method", "a graph algorithm"], 1, "It keeps the recursive shape and caches results."),
    ],
  }),
  D("dp-classic", "Classic DP Problems", "advanced", "Knapsack, LCS, LIS, coin change, grid paths.", "dp-knapsack", { values: [60, 100, 120], capacity: 5 }, {
    intro: "A small set of patterns covers most DP questions: 0/1 knapsack (include/exclude with capacity), LCS (two-index match/move), LIS (extend any earlier smaller element), coin change (unbounded picks with a residual amount), and grid DP (move from the top or left neighbour).",
    keyPoints: ["0/1 knapsack: dp[i][c] = max(skip, take) — iterate capacity DOWNWARDS in the 1-D version.", "LCS: match → 1 + diagonal, else max(up, left).", "Coin change: dp[x] = min over coins of dp[x − coin] + 1.", "Grid DP: dp[i][j] depends only on dp[i−1][j] and dp[i][j−1]."],
    applications: ["Resource allocation", "Bioinformatics sequence alignment", "Text diff tools", "Route planning", "Budgeting"],
    complexity: { time: "O(n·W) knapsack, O(m·n) LCS, O(n²) LIS, O(n·amount) coin change", space: "same as the table, often reducible to one row" },
    pros: ["Optimal answers where greedy fails", "Reusable patterns"],
    cons: ["Pseudo-polynomial for knapsack (depends on W)", "Large tables"],
    mistakes: ["Iterating knapsack capacity upwards (allows reuse of an item)", "Forgetting that coin change needs ∞ initialisation", "Mixing up LCS and longest common substring"],
    practice: [
      pq("d2", "Knapsack direction", "advanced", "In the 1-D 0/1 knapsack, why iterate capacity downwards?", "Ascending lets an item be used twice.", [{ input: "item w=2 v=3, capacity 4", expected: "downwards: used once; upwards: counted twice" }], "Descending guarantees dp[c − w] still refers to the previous item's row."),
      pq("d3", "Coin change count", "advanced", "Count the number of ways to make amount with unlimited coins.", "Order the loops: coins outside, amounts inside.", [{ input: "coins {1,2,5}, amount 5", expected: "4 ways" }], "dp[0]=1; for each coin, for each amount ≥ coin: dp[x] += dp[x − coin]. Coin-outer order avoids counting permutations separately."),
    ],
    quiz: [
      q("dq3", "0/1 knapsack time is…", ["O(n log n)", "O(n·W)", "O(2ⁿ) always", "O(W)"], 1, "It is pseudo-polynomial: linear in the capacity value, not its bit length."),
      q("dq4", "LCS time for strings of length m and n is…", ["O(m+n)", "O(m·n)", "O(2ⁿ)", "O(log mn)"], 1, "Every cell of an (m+1)(n+1) table is filled once."),
    ],
  }),
];

export const MODULES_D: Module[] = [
  { slug: "searching", title: "Searching", tagline: "Linear, binary and answer-space search", icon: "🔍", phase: 5, topics: searching },
  { slug: "sorting", title: "Sorting", tagline: "Comparison and non-comparison sorts", icon: "↕", phase: 5, topics: sorting },
  { slug: "recursion", title: "Recursion", tagline: "Call stacks and recursion trees", icon: "⟲", phase: 6, topics: recursion },
  { slug: "backtracking", title: "Backtracking", tagline: "Decision trees and pruning", icon: "✂", phase: 6, topics: backtracking },
  { slug: "greedy", title: "Greedy Algorithms", tagline: "Local choices, global proofs", icon: "⚡", phase: 6, topics: greedy },
  { slug: "dynamic-programming", title: "Dynamic Programming", tagline: "State, recurrence, table", icon: "▦", phase: 6, topics: dp },
];

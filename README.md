# AlgoVision — Complete DSA Learning & Visualization Platform

A full-stack educational web app that turns the entire Data Structures & Algorithms syllabus into
interactive, step-by-step animations, with pseudocode, real code, complexity analysis, practice
problems, quizzes and progress tracking.

Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Drizzle ORM · PostgreSQL** — **Java-first** code samples throughout.

## Run locally

```bash
npm install
npm run dev                 # http://localhost:3000
```

The app works without PostgreSQL: learning progress is saved in browser localStorage. To enable cross-device/database-backed progress, copy `.env.example` to `.env`, set `DATABASE_URL` to a PostgreSQL connection string, then run:

```bash
npm run db:push             # create/update the learning_progress table
```

Production:

```bash
npm run build
npm run start
```

Quality checks:

```bash
npx next typegen            # route type generation
npx tsc --noEmit            # type safety
npm run build               # production build
npm run lint                # eslint
```

Algorithm self-tests (unit tests for every implementation) run inside the app:

- UI: `/tests`
- JSON: `GET /api/tests` (14 groups, incl. all 110 LeetCode test cases verified against reference solutions and a TLE-guard demonstration)

They assert sorting correctness (empty / single / duplicate / negative inputs), exact traversal
orders, shortest-path distances, DP recurrences, backtracking counts, greedy results, and that all
101 algorithms survive empty/invalid input.

## Deploy to GitHub

```bash
git init
git add .
git commit -m "AlgoVision: complete DSA learning & visualization platform"
git branch -M main
git remote add origin https://github.com/<your-user>/algovision.git
git push -u origin main
```

## Deploy to Vercel

1. Push the repository to GitHub (above).
2. Go to <https://vercel.com/new> and import the repository (framework is auto-detected as Next.js).
3. (Optional) Add `DATABASE_URL` pointing at a managed PostgreSQL instance (Neon, Supabase, Railway, etc.) to enable cross-device progress. Keep it secret; it is used only by server-side code. The app can still build and run without this variable.
4. If you configured PostgreSQL, apply the schema once from your machine: `DATABASE_URL="<prod-url>" npm run db:push`.
5. Verify `/api/health` returns a successful database status when PostgreSQL is configured, and check `/api/tests` for the algorithm self-test report.

CLI alternative:

```bash
npm i -g vercel
vercel            # preview
vercel --prod     # production
```

## LeetCode-style in-browser judge (`/leetcode`)

- **30 curated problems** (Two Sum → LRU Cache) with statements, examples, constraints, hints and hidden test cases.
- Each problem has a **Java reference solution** plus C/C++/Python in the playground library; the judge executes the user's **JavaScript** in a sandboxed **Web Worker** (clearly labelled — no fake compiler output).
- Verdicts per test case: **Accepted / Wrong Answer / Runtime Error / Time Limit Exceeded**, with `performance.now()` timing per case and a per-problem **time limit in ms**; a watchdog terminates the worker so infinite loops genuinely become TLE.
- Large hidden inputs (e.g. n = 100 000) make brute-force solutions measurably TLE while O(n) solutions pass.
- Solved/attempted status, best time and attempt count are saved to progress (localStorage + PostgreSQL) and shown on the dashboard and progress pages.

## Architecture

```
src/
├── app/
│   ├── layout.tsx                 # shell: sidebar + header + global search
│   ├── page.tsx                   # landing page
│   ├── dashboard/                 # learning cockpit (progress, continue, module stats)
│   ├── roadmap/                   # phased DSA roadmap
│   ├── learn/[module]/            # module index
│   ├── learn/[module]/[topic]/    # full topic learning page
│   ├── visualizer/                # algorithm visualizer + category picker
│   ├── complexity/                # complexity analyzer (curves + measured counts)
│   ├── playground/                # code playground (Java/C/C++/Python + real execution)
│   ├── leetcode/                  # problem list
│   └── leetcode/[id]/             # problem page with the in-browser judge
│   ├── practice/                  # filterable practice problems
│   ├── quiz/                      # topic quizzes + mixed drill
│   ├── progress/                  # progress dashboard
│   ├── tests/                     # algorithm self-test report
│   └── api/{health,progress,tests}/
├── components/
│   ├── layout/Shell.tsx           # navigation, collapsible modules, global search
│   ├── viz/renderers.tsx          # array / list / stack / queue / hash / tree / graph / table / call stack renderers
│   ├── viz/Player.tsx             # universal playback controls + input panel + graph editor
│   ├── learn/TopicLearn.tsx       # topic page composition
│   ├── learn/Quiz.tsx             # quiz + practice components
│   └── ComplexityChart.tsx        # interactive growth curves
├── data/
│   ├── types.ts                   # curriculum types
│   ├── curriculum-a/b/c/d.ts      # 69 topics of learning content
│   ├── curriculum.ts              # registry + search + roadmap helpers
│   ├── code.ts + code-java.ts     # Java / C / C++ / Python reference library
│   └── leetcode.ts                # 30 LeetCode problems + Java solutions + test cases
├── lib/
│   ├── viz/types.ts               # Step / VizState / event model (the engine contract)
│   ├── algorithms/*.ts            # 101 algorithm implementations emitting steps
│   ├── tests/suite.ts             # unit tests for algorithms + leetcode bank
│   └── judge.ts                   # Web-Worker code judge with TLE enforcement
│   └── progress.ts                # localStorage + DB-backed progress hook
└── db/{index.ts,schema.ts}        # Drizzle + PostgreSQL
```

### The visualization engine

Algorithms never touch the DOM. Each one runs once and records an **immutable snapshot** for every
event (`compare`, `swap`, `insert`, `delete`, `visit`, `traverse`, `pointer`, `update`, `push`,
`pop`, `sorted`, `return`, `decision`, `reject`, `accept`). Playback only indexes into that array,
which is why start / pause / resume / reset / previous / next / scrub / speed work identically for
sorting bars, linked-list pointers, hash buckets, DP tables, recursion trees and graph traversals —
and why there are no animation race conditions.

### Honesty about execution

The playground executes AlgoVision's own TypeScript implementations in the browser (real output,
real operation counters). C, C++ and Python listings are clearly labelled **reference source** —
the app never fabricates compiler output.

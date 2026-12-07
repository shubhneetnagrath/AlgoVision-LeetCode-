# AlgoVision — Complete DSA Learning & Visualization Platform

A full-stack educational web app that turns the entire Data Structures & Algorithms syllabus into
interactive, step-by-step animations, with pseudocode, real code, complexity analysis, practice
problems, quizzes and progress tracking.

Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Drizzle ORM · PostgreSQL** — **Java-first** code samples throughout.

## Requirements

- Node.js 20.9 or newer (Node.js 22 LTS recommended)
- npm 10 or newer
- PostgreSQL 14 or newer for cross-session progress persistence

## Run locally

```bash
npm install
cp .env.example .env        # set DATABASE_URL to your PostgreSQL connection string
npm run db:push             # create/update the learning_progress table
npm run dev                 # http://localhost:3000
```

The app keeps a local browser copy of progress when PostgreSQL is unavailable, but the
health endpoint reports database readiness and production persistence requires `DATABASE_URL`.

Production:

```bash
npm run build
npm run start
```

Quality checks:

```bash
npx next typegen            # route type generation
npm run typecheck           # type safety
npm run lint                # eslint
npm run build               # production build
```

Algorithm self-tests (unit tests for every implementation) run inside the app:

- UI: `/tests`
- JSON: `GET /api/tests` (14 groups, incl. all 110 LeetCode test cases verified against reference solutions and a TLE-guard demonstration)

They assert sorting correctness (empty / single / duplicate / negative inputs), exact traversal
orders, shortest-path distances, DP recurrences, backtracking counts, greedy results, and that all
101 algorithms survive empty/invalid input.

## Before the first deployment

Generate and commit the npm lockfile from a machine with registry access:

```bash
npm install
git add package-lock.json
 git commit -m "Add npm lockfile"
```

Subsequent clean installs and CI deployments should use `npm ci`.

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
3. Add the environment variable `DATABASE_URL` pointing at a managed Postgres instance
   (Vercel Postgres, Neon, Supabase, Railway…). Keep the connection string secret — it is read
   only on the server in `src/db/index.ts`.
4. Deploy. Then apply the schema once from your machine against the production database:
   `DATABASE_URL="<prod-url>" npm run db:push`.
5. Verify `/api/health` returns `{ "ok": true }` and `/api/tests` reports 12/12 passing.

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

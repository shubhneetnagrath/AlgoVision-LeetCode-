/**
 * In-browser code judge.
 *
 * User code is executed inside a Web Worker so that a runaway solution can be
 * TERMINATED — that is what makes "Time Limit Exceeded" a real verdict instead
 * of a frozen tab. Each test case is timed with performance.now(); a case that
 * finishes slower than the problem's limit is marked TLE, and if the worker as
 * a whole exceeds the watchdog the remaining cases are reported as TLE.
 */
export type Verdict = "Accepted" | "Wrong Answer" | "Time Limit Exceeded" | "Runtime Error";

export interface JudgeTestCase {
  args?: unknown[];
  ctorArgs?: unknown[];
  ops?: unknown[][];
  expected: unknown;
  hidden?: boolean;
}

export interface JudgeProblem {
  functionName?: string;
  className?: string;
  timeLimitMs: number;
  testCases: JudgeTestCase[];
}

export interface CaseResult {
  index: number;
  status: Verdict;
  timeMs: number;
  output?: string;
  expected?: string;
  error?: string;
  hidden: boolean;
}

export interface JudgeOutcome {
  cases: CaseResult[];
  verdict: Verdict;
  passed: number;
  total: number;
  totalTimeMs: number;
  limitMs: number;
}

const WORKER_SRC = `
self.onmessage = function (e) {
  var d = e.data;
  try {
    var callable;
    if (d.className) {
      var C = new Function(d.code + "; return " + d.className + ";");
      callable = { cls: C };
    } else {
      callable = { fn: new Function(d.code + "; return " + d.functionName + ";")() };
    }
    var results = [];
    for (var i = 0; i < d.tests.length; i++) {
      var t = d.tests[i];
      var start = performance.now();
      var out, err = null;
      try {
        if (callable.cls) {
          var obj = new callable.cls(...(t.ctorArgs || []));
          out = (t.ops || []).map(function (op) { var r = obj[op[0]].apply(obj, op.slice(1)); return r === undefined ? null : r; });
        } else {
          out = callable.fn.apply(null, t.args || []);
        }
      } catch (e2) { err = String((e2 && e2.message) || e2); }
      var timeMs = performance.now() - start;
      var status;
      if (err) status = "Runtime Error";
      else if (timeMs > d.timeLimitMs) status = "Time Limit Exceeded";
      else status = JSON.stringify(out) === JSON.stringify(t.expected) ? "Accepted" : "Wrong Answer";
      results.push({
        index: i, status: status, timeMs: Math.round(timeMs * 100) / 100,
        output: err ? undefined : JSON.stringify(out),
        expected: JSON.stringify(t.expected),
        error: err || undefined, hidden: !!t.hidden
      });
    }
    self.postMessage({ results: results });
  } catch (err) {
    self.postMessage({ fatal: String((err && err.message) || err) });
  }
};
`;

function summarise(cases: CaseResult[], limitMs: number): JudgeOutcome {
  const passed = cases.filter((c) => c.status === "Accepted").length;
  const verdict: Verdict =
    passed === cases.length
      ? "Accepted"
      : cases.some((c) => c.status === "Time Limit Exceeded")
        ? "Time Limit Exceeded"
        : cases.some((c) => c.status === "Runtime Error")
          ? "Runtime Error"
          : "Wrong Answer";
  return {
    cases,
    verdict,
    passed,
    total: cases.length,
    totalTimeMs: Math.round(cases.reduce((s, c) => s + c.timeMs, 0) * 100) / 100,
    limitMs,
  };
}

/** Execute `code` against every test case. Runs entirely in the browser. */
export function judgeCode(code: string, problem: JudgeProblem): Promise<JudgeOutcome> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || typeof Worker === "undefined") {
      resolve({
        cases: problem.testCases.map((t, i) => ({ index: i, status: "Runtime Error", timeMs: 0, error: "judge unavailable server-side", hidden: !!t.hidden })),
        verdict: "Runtime Error",
        passed: 0,
        total: problem.testCases.length,
        totalTimeMs: 0,
        limitMs: problem.timeLimitMs,
      });
      return;
    }
    const tests = problem.testCases;
    const worker = new Worker(URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" })));
    const watchdog = setTimeout(() => {
      worker.terminate();
      resolve(
        summarise(
          tests.map((t, i) => ({
            index: i,
            status: "Time Limit Exceeded",
            timeMs: problem.timeLimitMs,
            expected: JSON.stringify(t.expected),
            hidden: !!t.hidden,
          })),
          problem.timeLimitMs,
        ),
      );
    }, problem.timeLimitMs * Math.max(1, tests.length) + 2000);

    worker.onmessage = (e: MessageEvent) => {
      clearTimeout(watchdog);
      worker.terminate();
      const data = e.data as { results?: CaseResult[]; fatal?: string };
      if (data.fatal || !data.results) {
        resolve(
          summarise(
            tests.map((t, i) => ({ index: i, status: "Runtime Error", timeMs: 0, error: data.fatal ?? "unknown", hidden: !!t.hidden })),
            problem.timeLimitMs,
          ),
        );
        return;
      }
      resolve(summarise(data.results, problem.timeLimitMs));
    };
    worker.onerror = () => {
      clearTimeout(watchdog);
      worker.terminate();
      resolve(
        summarise(
          tests.map((t, i) => ({ index: i, status: "Runtime Error", timeMs: 0, error: "worker crashed", hidden: !!t.hidden })),
          problem.timeLimitMs,
        ),
      );
    };
    worker.postMessage({
      code,
      functionName: problem.functionName,
      className: problem.className,
      tests,
      timeLimitMs: problem.timeLimitMs,
    });
  });
}

/** Server-side / test-suite runner (no worker) used by the self-test page. */
export function runSolutionLocally(code: string, problem: JudgeProblem): { output: unknown; error?: string }[] {
  const callable = problem.className
    ? { cls: (new Function(`${code}; return ${problem.className};`) as () => new (...a: unknown[]) => Record<string, (...a: unknown[]) => unknown>)() }
    : { fn: new Function(`${code}; return ${problem.functionName};`)() as (...a: unknown[]) => unknown };
  return problem.testCases.map((t) => {
    try {
      if ("cls" in callable && callable.cls) {
        const obj = new callable.cls(...(t.ctorArgs ?? []));
        return { output: (t.ops ?? []).map((op) => { const r = obj[op[0] as string](...op.slice(1)); return r === undefined ? null : r; }) };
      }
      return { output: callable.fn(...(t.args ?? [])) };
    } catch (err) {
      return { output: undefined, error: (err as Error).message };
    }
  });
}

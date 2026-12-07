"use client";

import { useCallback, useEffect, useState } from "react";

export interface ProgressState {
  topics: Record<string, string>;
  practice: Record<string, { status: string; attempts: number }>;
  quizzes: Record<string, { score: number; total: number }>;
  leetcode: Record<string, { status: string; bestTimeMs: number; attempts: number }>;
}

const EMPTY: ProgressState = { topics: {}, practice: {}, quizzes: {}, leetcode: {} };
const KEY = "algovision-progress";
const USER_KEY = "algovision-user";

const readLocal = (): ProgressState => {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as ProgressState) } : EMPTY;
  } catch {
    return EMPTY;
  }
};

export const userId = (): string => {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(USER_KEY);
  if (!id) {
    id = `av-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(USER_KEY, id);
  }
  return id;
};

export function useProgress() {
  const [state, setState] = useState<ProgressState>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setState(readLocal());
      setReady(true);
    });
    const id = userId();
    fetch(`/api/progress?userId=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((data: { rows?: { kind: string; slug: string; status: string; score: number }[] }) => {
        if (!data.rows?.length) return;
        setState((prev) => {
          const next: ProgressState = { topics: { ...prev.topics }, practice: { ...prev.practice }, quizzes: { ...prev.quizzes }, leetcode: { ...prev.leetcode } };
          for (const row of data.rows as { kind: string; slug: string; status: string; score: number }[]) {
            if (row.kind === "topic") next.topics[row.slug] = row.status;
            if (row.kind === "practice") next.practice[row.slug] = { status: row.status, attempts: 1 };
            if (row.kind === "quiz") next.quizzes[row.slug] = { score: row.score, total: Math.max(row.score, 1) };
            if (row.kind === "leetcode") next.leetcode[row.slug] = { status: row.status, bestTimeMs: row.score, attempts: 1 };
          }
          return next;
        });
      })
      .catch(() => undefined);
    return () => cancelAnimationFrame(raf);
  }, []);

  const persist = useCallback((next: ProgressState) => {
    setState(next);
    if (typeof window !== "undefined") window.localStorage.setItem(KEY, JSON.stringify(next));
  }, []);

  const record = useCallback(
    (kind: "topic" | "practice" | "quiz" | "leetcode", slug: string, payload: string | { status: string; attempts: number } | { score: number; total: number } | { status: string; bestTimeMs: number; attempts: number }) => {
      const current = readLocal();
      let next: ProgressState;
      if (kind === "topic") {
        next = { ...current, topics: { ...current.topics, [slug]: payload as string } };
      } else if (kind === "practice") {
        const p = payload as { status: string; attempts: number };
        const prev = current.practice[slug];
        next = { ...current, practice: { ...current.practice, [slug]: { status: p.status, attempts: (prev?.attempts ?? 0) + 1 } } };
      } else if (kind === "leetcode") {
        const l = payload as { status: string; bestTimeMs: number; attempts: number };
        const prev = current.leetcode[slug];
        next = {
          ...current,
          leetcode: {
            ...current.leetcode,
            [slug]: { status: l.status, bestTimeMs: Math.min(l.bestTimeMs || Infinity, prev?.bestTimeMs ?? Infinity) === Infinity ? l.bestTimeMs : Math.min(l.bestTimeMs, prev?.bestTimeMs ?? l.bestTimeMs), attempts: (prev?.attempts ?? 0) + 1 },
          },
        };
      } else {
        const q = payload as { score: number; total: number };
        next = { ...current, quizzes: { ...current.quizzes, [slug]: q } };
      }
      persist(next);
      const status = kind === "quiz" ? "completed" : typeof payload === "string" ? payload : (payload as { status: string }).status;
      const score = kind === "quiz" ? (payload as { score: number }).score : kind === "leetcode" ? (payload as { status: string; bestTimeMs: number }).bestTimeMs : 0;
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: userId(), kind, slug, status, score }),
      }).catch(() => undefined);
    },
    [persist],
  );

  const reset = useCallback(() => {
    persist(EMPTY);
    const id = userId();
    fetch(`/api/progress?userId=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then(() => undefined)
      .catch(() => undefined);
  }, [persist]);

  return { state, ready, record, reset };
}

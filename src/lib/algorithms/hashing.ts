import type { AlgorithmDef, RunInput, Step, VizState } from "@/lib/viz/types";
import { snapshot } from "@/lib/viz/types";

const hashOf = (key: string, size: number) => {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 100000;
  return h % size;
};

type Slot = { key: string; value: number; deleted?: boolean; active?: boolean };

function tableState(mode: "chaining" | "linear" | "quadratic", buckets: Slot[][], size: number, probe = 0): VizState {
  return {
    kind: "hash",
    hash: { mode, probe, tableSize: size, buckets: buckets.map((b, i) => ({ index: i, slots: b.map((s) => ({ ...s })) })) },
  };
}

const step = (steps: Step[], state: VizState, msg: string, event: Step["event"] = "info") => steps.push(snapshot(state, msg, event));

function runHashing(keys: string[], mode: "chaining" | "linear" | "quadratic", size: number, ops: "insert" | "lookup" | "delete"): Step[] {
  const steps: Step[] = [];
  const buckets: Slot[][] = Array.from({ length: size }, () => []);
  step(steps, tableState(mode, buckets, size), `Hash table with ${size} buckets using ${mode === "chaining" ? "separate chaining" : mode === "linear" ? "linear probing (i, i+1, i+2, …)" : "quadratic probing (i, i+1, i+4, i+9, …)"}. hash(key) = polynomial rolling hash % ${size}.`, "info");
  let collisions = 0;
  for (const key of keys) {
    const idx = hashOf(key, size);
    step(steps, tableState(mode, buckets, size, idx), `hash("${key}") = ${idx}.`, "pointer");
    if (mode === "chaining") {
      if (buckets[idx].length) {
        collisions++;
        step(steps, tableState(mode, buckets, size, idx), `Bucket ${idx} already holds ${buckets[idx].length} item(s) → collision #${collisions}. Chaining simply appends to the linked list.`, "compare");
      }
      buckets[idx].push({ key, value: key.length, active: true });
      step(steps, tableState(mode, buckets, size, idx), `Inserted ("${key}", ${key.length}) into bucket ${idx}. Load factor = ${countItems(buckets) / size}.`, "insert");
    } else {
      let slot = idx;
      let attempt = 0;
      while (buckets[slot].length && !buckets[slot][0].deleted) {
        collisions++;
        attempt++;
        const next = mode === "linear" ? (idx + attempt) % size : (idx + attempt * attempt) % size;
        step(steps, tableState(mode, buckets, size, slot), `Bucket ${slot} is occupied → probe attempt ${attempt} → index ${next}.`, "compare");
        slot = next;
        if (attempt > size) break;
      }
      buckets[slot] = [{ key, value: key.length, active: true }];
      step(steps, tableState(mode, buckets, size, slot), `Placed "${key}" at index ${slot} after ${attempt} probe(s).`, "insert");
    }
  }
  if (ops === "lookup" && keys.length) {
    const key = keys[keys.length - 1];
    const idx = hashOf(key, size);
    step(steps, tableState(mode, buckets, size, idx), `lookup("${key}") → hash ${idx}.`, "pointer");
    if (mode === "chaining") {
      const found = buckets[idx].find((s) => s.key === key);
      step(steps, tableState(mode, buckets, size, idx), found ? `Walked bucket ${idx} and matched "${key}" in O(1 + load factor).` : `"${key}" is not in bucket ${idx}.`, found ? "accept" : "reject");
    } else {
      let slot = idx;
      let attempt = 0;
      while (attempt < size) {
        const cell = buckets[slot][0];
        if (cell && cell.key === key) {
          step(steps, tableState(mode, buckets, size, slot), `Found "${key}" at index ${slot} after ${attempt} probes.`, "accept");
          break;
        }
        if (!cell) {
          step(steps, tableState(mode, buckets, size, slot), `Empty slot at ${slot} → key cannot exist further. Stop early.`, "reject");
          break;
        }
        attempt++;
        slot = mode === "linear" ? (idx + attempt) % size : (idx + attempt * attempt) % size;
      }
    }
  }
  if (ops === "delete" && keys.length) {
    const key = keys[0];
    const idx = hashOf(key, size);
    if (mode === "chaining") {
      const before = buckets[idx].length;
      buckets[idx] = buckets[idx].filter((s) => s.key !== key);
      step(steps, tableState(mode, buckets, size, idx), `delete("${key}") → removed from bucket ${idx} (${before} → ${buckets[idx].length} entries).`, "delete");
    } else {
      let slot = idx;
      let found = false;
      for (let a = 0; a < size; a++) {
        slot = mode === "linear" ? (idx + a) % size : (idx + a * a) % size;
        const cell = buckets[slot][0];
        if (cell && cell.key === key) {
          cell.deleted = true;
          found = true;
          step(steps, tableState(mode, buckets, size, slot), `Mark "${key}" as a tombstone (deleted = true) — never just clear it, probing must still continue past it.`, "delete");
          break;
        }
        if (!cell) break;
      }
      if (!found) step(steps, tableState(mode, buckets, size, idx), `"${key}" was not found, nothing to delete.`, "reject");
    }
  }
  step(steps, tableState(mode, buckets, size), `Final table: ${countItems(buckets)} entries, load factor α = ${(countItems(buckets) / size).toFixed(2)}, ${collisions} collision(s). Chaining stays O(1+α); open addressing degrades as α → 1.`, "sorted");
  return steps;
}

function countItems(buckets: Slot[][]): number {
  return buckets.reduce((sum, b) => sum + b.filter((s) => !s.deleted).length, 0);
}

const parseKeys = (text: string | undefined, fallback: string): string[] => {
  const raw = (text ?? fallback).split(/[\s,]+/).filter(Boolean);
  return raw.length ? raw.slice(0, 12) : fallback.split(/[\s,]+/).filter(Boolean);
};

const hashDef = (id: string, title: string, mode: "chaining" | "linear" | "quadratic", ops: "insert" | "lookup" | "delete", defaults: RunInput, pseudocode: string[]): AlgorithmDef => ({
  id,
  title,
  kind: "hash",
  category: "hashing",
  defaultInput: defaults,
  build: (i) => runHashing(parseKeys(i.text, String(defaults.text ?? "cat dog")), mode, Math.max(3, Math.min(11, Number(i.k ?? 7))), ops),
  run: (i) => {
    const keys = parseKeys(i.text, String(defaults.text ?? "cat dog"));
    const size = Math.max(3, Number(i.k ?? 7));
    const set = new Set<string>();
    const map = new Map<string, number>();
    for (const k of keys) {
      set.add(k);
      map.set(k, hashOf(k, size));
    }
    return { output: [...map.entries()].map(([k, v]) => `${k}→bucket ${v}`).join("  "), detail: `${set.size} keys, table size ${size}` };
  },
  pseudocode,
});

export const HASHING_ALGORITHMS: AlgorithmDef[] = [
  hashDef("hash-function", "Hash Function", "chaining", "insert", { text: "cat dog sun code hash algo vision", k: 7 }, ["h = 0", "for ch in key: h = (h*31 + ch) % PRIME", "return h % tableSize"]),
  hashDef("hash-chaining", "Separate Chaining", "chaining", "insert", { text: "cat dog sun code hash algo", k: 5 }, ["insert(key): i = hash(key)", "bucket[i].append(key)   // collision → list", "lookup: scan bucket[i]"]),
  hashDef("hash-linear", "Linear Probing", "linear", "insert", { text: "cat dog sun code hash algo", k: 7 }, ["i = hash(key)", "while table[i] occupied: i = (i+1) % size", "table[i] = key   // clustering risk"]),
  hashDef("hash-quadratic", "Quadratic Probing", "quadratic", "insert", { text: "cat dog sun code hash algo", k: 7 }, ["i = hash(key); a = 0", "while table[i] occupied: a++; i = (i + a*a) % size", "table[i] = key"]),
  hashDef("hash-lookup", "Hash Lookup", "chaining", "lookup", { text: "cat dog sun code", k: 5 }, ["i = hash(key)", "scan bucket[i] for key", "average O(1 + α)"]),
  hashDef("hash-delete", "Hash Delete (Tombstones)", "linear", "delete", { text: "cat dog sun code", k: 7 }, ["i = hash(key)", "probe until key found", "mark deleted (tombstone), do not blank the slot"]),
  {
    id: "hash-collision",
    title: "Collision Experiment",
    kind: "hash",
    category: "hashing",
    defaultInput: { text: "aa bb ab ba abc cba", k: 5 },
    build: (i) => {
      const keys = parseKeys(i.text, "aa bb ab ba");
      const size = Math.max(2, Math.min(11, Number(i.k ?? 5)));
      const seen = new Map<number, string[]>();
      const steps: Step[] = [];
      const buckets: Slot[][] = Array.from({ length: size }, () => []);
      step(steps, tableState("chaining", buckets, size), `Different keys that hash to the same index = a collision. Watch the buckets fill up.`, "info");
      let collisions = 0;
      for (const key of keys) {
        const idx = hashOf(key, size);
        const bucket = seen.get(idx) ?? [];
        bucket.push(key);
        seen.set(idx, bucket);
        if (bucket.length > 1) collisions++;
        buckets[idx].push({ key, value: key.length });
        step(steps, tableState("chaining", buckets, size, idx), `"${key}" → index ${idx}. ${bucket.length > 1 ? `Collision with ${bucket.slice(0, -1).join(", ")} 🎯` : "First key in this bucket."}`, bucket.length > 1 ? "compare" : "insert");
      }
      step(steps, tableState("chaining", buckets, size), `${collisions} collision(s) with ${keys.length} keys and ${size} buckets. A good hash function + load factor < 0.7 keeps them rare.`, "sorted");
      return steps;
    },
    pseudocode: ["hash(key) maps a huge key space to 0..m-1", "pigeonhole principle → collisions are unavoidable", "resolve with chaining or open addressing"],
  },
];

import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { learningProgress } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const db = getDb();
  if (!db) return NextResponse.json({ rows: [], storage: "local" });
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");
  if (!userId) return NextResponse.json({ rows: [] });
  try {
    const rows = await db.select().from(learningProgress).where(eq(learningProgress.userId, userId));
    return NextResponse.json({ rows });
  } catch {
    return NextResponse.json({ rows: [], error: "database unavailable" }, { status: 200 });
  }
}

export async function POST(request: Request) {
  const db = getDb();
  if (!db) return NextResponse.json({ ok: false, storage: "local", error: "database not configured" }, { status: 503 });
  let body: { userId?: string; kind?: string; slug?: string; status?: string; score?: number; detail?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }
  const { userId, kind, slug, status, score = 0, detail } = body;
  if (!userId || !kind || !slug || !status) {
    return NextResponse.json({ ok: false, error: "userId, kind, slug and status are required" }, { status: 400 });
  }
  try {
    const existing = await db
      .select()
      .from(learningProgress)
      .where(and(eq(learningProgress.userId, userId), eq(learningProgress.kind, kind), eq(learningProgress.slug, slug)))
      .limit(1);
    if (existing.length) {
      await db
        .update(learningProgress)
        .set({ status, score, detail, updatedAt: new Date() })
        .where(eq(learningProgress.id, existing[0].id));
    } else {
      await db.insert(learningProgress).values({ userId, kind, slug, status, score, detail });
    }
    return NextResponse.json({ ok: true });
  } catch {
    // Local storage remains the source of truth when the database is unavailable.
    return NextResponse.json({ ok: false, error: "database unavailable" }, { status: 200 });
  }
}

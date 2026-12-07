import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { learningProgress } from "@/db/schema";

export const dynamic = "force-dynamic";

const MAX_USER_ID_LENGTH = 128;
const MAX_SLUG_LENGTH = 256;
const MAX_DETAIL_LENGTH = 4_000;
const VALID_KINDS = new Set(["topic", "practice", "quiz", "leetcode"]);
const VALID_STATUSES = new Set([
  "completed",
  "attempted",
  "correct",
  "wrong",
  "solved",
]);

export async function GET(request: Request) {
  const userId = new URL(request.url).searchParams.get("userId");
  if (!userId || userId.length > MAX_USER_ID_LENGTH) {
    return NextResponse.json({ rows: [] });
  }

  try {
    const rows = await db
      .select()
      .from(learningProgress)
      .where(eq(learningProgress.userId, userId));
    return NextResponse.json({ rows });
  } catch {
    return NextResponse.json(
      { rows: [], error: "database unavailable" },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  let body: {
    userId?: unknown;
    kind?: unknown;
    slug?: unknown;
    status?: unknown;
    score?: unknown;
    detail?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid json" },
      { status: 400 },
    );
  }

  const { userId, kind, slug, status, score = 0, detail } = body;
  if (
    typeof userId !== "string" ||
    userId.length === 0 ||
    userId.length > MAX_USER_ID_LENGTH ||
    typeof kind !== "string" ||
    !VALID_KINDS.has(kind) ||
    typeof slug !== "string" ||
    slug.length === 0 ||
    slug.length > MAX_SLUG_LENGTH ||
    typeof status !== "string" ||
    !VALID_STATUSES.has(status) ||
    typeof score !== "number" ||
    !Number.isFinite(score) ||
    score < -2_147_483_648 ||
    score > 2_147_483_647 ||
    (detail !== undefined &&
      detail !== null &&
      (typeof detail !== "string" || detail.length > MAX_DETAIL_LENGTH))
  ) {
    return NextResponse.json(
      { ok: false, error: "invalid progress payload" },
      { status: 400 },
    );
  }

  try {
    await db
      .insert(learningProgress)
      .values({
        userId,
        kind,
        slug,
        status,
        score: Math.trunc(score),
        detail: typeof detail === "string" ? detail : null,
      })
      .onConflictDoUpdate({
        target: [
          learningProgress.userId,
          learningProgress.kind,
          learningProgress.slug,
        ],
        set: {
          status,
          score: Math.trunc(score),
          detail: typeof detail === "string" ? detail : null,
          updatedAt: new Date(),
        },
      });

    return NextResponse.json({ ok: true });
  } catch {
    // The browser's local copy remains available when PostgreSQL is offline.
    return NextResponse.json(
      { ok: false, error: "database unavailable" },
      { status: 503 },
    );
  }
}

import { NextResponse } from "next/server";
import { runTestSuite } from "@/lib/tests/suite";

export const dynamic = "force-dynamic";

export async function GET() {
  const results = runTestSuite();
  const passed = results.filter((r) => r.passed).length;
  return NextResponse.json({
    summary: { total: results.length, passed, failed: results.length - passed },
    results,
  });
}

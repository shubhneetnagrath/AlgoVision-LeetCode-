import { notFound } from "next/navigation";
import { getLCProblem, LC_PROBLEMS } from "@/data/leetcode";
import { ProblemSolver } from "@/components/leetcode/ProblemSolver";

export function generateStaticParams() {
  return LC_PROBLEMS.map((p) => ({ id: p.id }));
}

export default async function LeetCodeProblemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const problem = getLCProblem(id);
  if (!problem) notFound();
  return <ProblemSolver problem={problem} />;
}

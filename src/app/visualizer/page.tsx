import { Suspense } from "react";
import { VisualizerClient } from "@/app/visualizer/VisualizerClient";

export default function VisualizerPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-300">Loading visualizer…</p>}>
      <VisualizerClient />
    </Suspense>
  );
}

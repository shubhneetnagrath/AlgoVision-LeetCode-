import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Shell } from "@/components/layout/Shell";

export const metadata: Metadata = {
  title: "AlgoVision — Complete DSA Learning & Visualization Platform",
  description:
    "Learn every data structure and algorithm visually: interactive animations, step-by-step execution, pseudocode, complexity analysis, practice problems, quizzes and progress tracking.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-navy-950 text-ink-100 antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}

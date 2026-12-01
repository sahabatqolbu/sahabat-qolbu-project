import * as React from "react";
import { cn } from "@/lib/utils";

export const STATUS_DOT = { green: "bg-emerald-500", amber: "bg-amber-500", red: "bg-red-500", gray: "bg-gray-400" } as const;
export type StatusTone = keyof typeof STATUS_DOT;

/** Status netral: garis tipis, satu titik warna yang membawa arti. */
export function StatusPill({ tone = "gray", children }: { tone?: StatusTone; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-gray-200 bg-white px-2 py-0.5 text-xs font-medium text-gray-700">
      <span aria-hidden className={cn("size-1.5 rounded-full", STATUS_DOT[tone])} />
      {children}
    </span>
  );
}

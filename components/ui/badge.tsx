import type { ReactNode } from "react";
import type { DataOrigin } from "@/types/domain";
import type { ModuleStatus } from "@/config/modules";
import { cn } from "@/lib/utils/cn";

type Tone = "neutral" | "signal" | "caution";

const tones: Record<Tone, string> = {
  neutral: "border-line-strong bg-midnight-800 text-ink-muted",
  signal: "border-signal-900 bg-signal-900/50 text-signal-300",
  caution: "border-caution-900 bg-caution-900/60 text-caution-400",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

const STATUS: Record<ModuleStatus, { label: string; tone: Tone }> = {
  live: { label: "Live", tone: "signal" },
  preview: { label: "Preview", tone: "caution" },
  planned: { label: "Planned", tone: "neutral" },
};

export function StatusBadge({ status }: { status: ModuleStatus }) {
  const s = STATUS[status];
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

const ORIGIN: Record<DataOrigin, { label: string; tone: Tone }> = {
  demo: { label: "Demo data", tone: "caution" },
  verified: { label: "Verified", tone: "signal" },
  user_submitted: { label: "User submitted", tone: "neutral" },
  estimate: { label: "Estimate", tone: "neutral" },
  ai_generated: { label: "AI generated", tone: "neutral" },
};

/** Always shown next to data so users can tell real information from samples and suggestions. */
export function OriginBadge({ origin }: { origin: DataOrigin }) {
  const o = ORIGIN[origin];
  return <Badge tone={o.tone}>{o.label}</Badge>;
}

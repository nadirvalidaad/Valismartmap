import { HardDrive } from "lucide-react";

/** Shown wherever user-created data is stored only in this browser. */
export function LocalNotice() {
  return (
    <p className="flex items-start gap-2 rounded-md border border-caution-900 bg-caution-900/20 px-3 py-2 text-sm text-ink-muted">
      <HardDrive size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-caution-400" />
      <span>
        <strong className="font-medium text-ink">Demo mode:</strong> what you save here stays in this browser on this device only. It is not
        sent to a server, not visible to others, and is lost if you clear site data. Real accounts and storage arrive when the database is connected.
      </span>
    </p>
  );
}

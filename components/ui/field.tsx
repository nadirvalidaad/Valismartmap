import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const control =
  "w-full rounded-md border border-line-strong bg-midnight-900 px-3 text-sm text-ink placeholder:text-ink-faint aria-[invalid=true]:border-danger-400";

function Wrap({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="text-xs text-ink-faint">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="text-xs text-danger-400">{error}</p>}
    </div>
  );
}

const describe = (id: string, error?: string, hint?: string) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined);

export function TextField({ id, label, error, hint, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; hint?: string }) {
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={describe(id, error, hint)} className={cn(control, "h-11", className)} {...p} />
    </Wrap>
  );
}

export function TextArea({ id, label, error, hint, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string; label: string; error?: string; hint?: string }) {
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <textarea id={id} name={id} rows={3} aria-invalid={Boolean(error)} aria-describedby={describe(id, error, hint)} className={cn(control, "py-2")} {...p} />
    </Wrap>
  );
}

export function SelectField({ id, label, error, hint, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { id: string; label: string; error?: string; hint?: string }) {
  return (
    <Wrap id={id} label={label} error={error} hint={hint}>
      <select id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={describe(id, error, hint)} className={cn(control, "h-11")} {...p}>
        {children}
      </select>
    </Wrap>
  );
}

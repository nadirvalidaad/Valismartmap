import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md pt-16 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-2 text-ink-muted">That page does not exist in VALI SMART MAP.</p>
      <div className="mt-6"><ButtonLink href="/">Back to home</ButtonLink></div>
    </div>
  );
}

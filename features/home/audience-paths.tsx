import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { AUDIENCES } from "@/config/audiences";

export function AudiencePaths() {
  return (
    <section aria-labelledby="aud-title" className="mx-auto mt-20 max-w-6xl">
      <h2 id="aud-title" className="text-2xl font-semibold tracking-tight">One ecosystem, four ways in</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {AUDIENCES.map((a) => (
          <li key={a.id}>
            <Card className="flex h-full flex-col">
              <h3 className="text-base font-semibold">{a.title}</h3>
              <p className="mt-2 flex-1 text-sm text-ink-muted">{a.summary}</p>
              <Link href={a.href} className="mt-4 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-signal-400 hover:text-signal-300">
                {a.cta} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

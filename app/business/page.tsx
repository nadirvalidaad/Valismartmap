import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PlusCircle, LayoutDashboard, Compass, Columns2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "VALI BUSINESS" };

const ACTIONS = [
  { href: "/business/new", title: "Add your business", text: "Create a profile with the details you want public.", Icon: PlusCircle },
  { href: "/business/mine", title: "My businesses", text: "See completeness, improve your profile, review claim requests.", Icon: LayoutDashboard },
  { href: "/discover", title: "Find and claim", text: "Look for an existing profile and request to claim it.", Icon: Compass },
  { href: "/business/compare", title: "Compare", text: "See two or three profiles side by side, facts only.", Icon: Columns2 },
];

export default function BusinessIndexPage() {
  return (
    <div className="mx-auto max-w-3xl pt-4">
      <div className="flex items-center gap-3"><StatusBadge status="preview" /></div>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">VALI BUSINESS</h1>
      <p className="mt-2 text-ink-muted">Build a structured digital identity for your business. Works in demo mode today; saved on this device only.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {ACTIONS.map(({ href, title, text, Icon }) => (
          <li key={href}>
            <Link href={href} className="group block h-full">
              <Card className="h-full transition-colors group-hover:border-line-strong">
                <Icon size={22} aria-hidden="true" className="text-signal-400" />
                <h2 className="mt-3 flex items-center gap-1 text-sm font-semibold">{title}<ArrowRight size={14} aria-hidden="true" className="text-ink-faint" /></h2>
                <p className="mt-1 text-sm text-ink-muted">{text}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

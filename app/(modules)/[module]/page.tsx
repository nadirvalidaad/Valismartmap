import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MODULES, getModule } from "@/config/modules";
import { ModulePage } from "@/features/modules/module-page";

/** Modules with their own dedicated route are excluded here. */
const DEDICATED = new Set(["discover", "map", "business", "crm", "portal", "intelligence", "community", "mirror", "marketplace", "world-link", "leads"]);

export function generateStaticParams() {
  return MODULES.filter((m) => !DEDICATED.has(m.slug)).map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[module]">): Promise<Metadata> {
  const { module: slug } = await params;
  const m = getModule(slug);
  return m ? { title: m.name, description: m.description } : {};
}

export default async function ModuleRoute({ params }: PageProps<"/[module]">) {
  const { module: slug } = await params;
  const m = getModule(slug);
  if (!m) notFound();
  return <ModulePage module={m} />;
}

import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md pt-16 text-center">
      <WifiOff size={32} aria-hidden="true" className="mx-auto text-ink-faint" />
      <h1 className="mt-4 text-2xl font-semibold">You are offline</h1>
      <p className="mt-2 text-ink-muted">
        This page has not been saved on your device yet. Pages you have already opened, and anything you saved on this device, still work. Reconnect to load new pages.
      </p>
      <div className="mt-6"><ButtonLink href="/" variant="secondary">Try the home page</ButtonLink></div>
    </div>
  );
}

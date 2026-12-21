"use client";

import { useEffect } from "react";

/** Registers the service worker in production builds only, so development is never served stale files. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Registration can fail on insecure origins; the app still works online.
    });
  }, []);
  return null;
}

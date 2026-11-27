"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Fil du Canal : zone défilante qui reste calée sur le dernier message quand un message arrive
 * (`dernier` change), sans animation (prefers-reduced-motion).
 */
export function CanalFil({ dernier, label, children }: { dernier: string | null; label: string; children: ReactNode }) {
  const zone = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = zone.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [dernier]);

  return (
    <div
      ref={zone}
      role="log"
      aria-live="polite"
      aria-label={label}
      tabIndex={0}
      className="max-h-[60vh] min-h-48 overflow-y-auto rounded-2xl border border-border p-3 focus-visible:outline-2 focus-visible:outline-ring sm:p-4"
    >
      {children}
    </div>
  );
}

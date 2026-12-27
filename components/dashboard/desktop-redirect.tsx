"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useIsDesktop } from "@/lib/use-media-query";

/** The mobile-only screens have no desktop version; desktop keeps its existing page. */
export function DesktopRedirect({ to, children }: { to: string; children: React.ReactNode }) {
  const desktop = useIsDesktop();
  const router = useRouter();

  useEffect(() => {
    if (desktop) router.replace(to);
  }, [desktop, router, to]);

  return desktop === false ? children : null;
}

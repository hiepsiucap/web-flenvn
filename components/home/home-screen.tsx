"use client";

import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { ExploreHome } from "@/components/home/explore-home";
import { useIsDesktop } from "@/lib/use-media-query";

/** Phones get the search-first Explore home; the desktop web app keeps the dashboard. */
export function HomeScreen() {
  const desktop = useIsDesktop();
  if (desktop === null) return null;
  return desktop ? <DashboardOverview /> : <ExploreHome />;
}

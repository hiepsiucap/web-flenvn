export const IMMERSIVE_DASHBOARD_PADDING = "p-0";
export const IMMERSIVE_DASHBOARD_ROOT = "h-dvh overflow-hidden overscroll-none";

export function isImmersiveDashboardRoute(pathname: string) {
  return pathname === "/vocabulary";
}

export function shouldShowMobileDashboardNavigation(pathname: string) {
  return !isImmersiveDashboardRoute(pathname);
}

/** The floating AI chat button would cover primary actions on these pages. */
export function shouldShowFloatingAiChat(pathname: string) {
  return pathname !== "/vocabulary" && pathname !== "/study";
}

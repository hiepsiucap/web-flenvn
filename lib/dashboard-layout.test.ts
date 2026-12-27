import { describe, expect, it } from "vitest";

import {
  IMMERSIVE_DASHBOARD_PADDING,
  IMMERSIVE_DASHBOARD_ROOT,
  isImmersiveDashboardRoute,
  shouldShowFloatingAiChat,
  shouldShowMobileDashboardNavigation,
} from "@/lib/dashboard-layout";

describe("dashboard layout", () => {
  it("uses the immersive shell for the AI chat page", () => {
    expect(isImmersiveDashboardRoute("/vocabulary")).toBe(true);
  });

  it("keeps standard content spacing on other pages", () => {
    expect(isImmersiveDashboardRoute("/home")).toBe(false);
    expect(isImmersiveDashboardRoute("/books/book-1")).toBe(false);
  });

  it("uses a small responsive gutter for the immersive page", () => {
    expect(IMMERSIVE_DASHBOARD_PADDING).toBe("p-0");
  });

  it("locks the immersive page to the viewport", () => {
    expect(IMMERSIVE_DASHBOARD_ROOT).toBe(
      "h-dvh overflow-hidden overscroll-none",
    );
  });

  it("hides mobile dashboard navigation on the standalone chat page", () => {
    expect(shouldShowMobileDashboardNavigation("/vocabulary")).toBe(false);
    expect(shouldShowMobileDashboardNavigation("/home")).toBe(true);
  });

  it("shows mobile navigation on the library, study and you pages", () => {
    for (const path of ["/library", "/study", "/you"]) {
      expect(isImmersiveDashboardRoute(path)).toBe(false);
      expect(shouldShowMobileDashboardNavigation(path)).toBe(true);
    }
  });

  it("hides the floating AI chat on the study hub and chat page only", () => {
    expect(shouldShowFloatingAiChat("/study")).toBe(false);
    expect(shouldShowFloatingAiChat("/vocabulary")).toBe(false);
    expect(shouldShowFloatingAiChat("/home")).toBe(true);
    expect(shouldShowFloatingAiChat("/review")).toBe(true);
  });
});

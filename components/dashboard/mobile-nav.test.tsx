import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { MobileNav } from "@/components/dashboard/mobile-nav";
import { isMobileTabCurrent, mobileTabs } from "@/components/dashboard/mobile-tabs";

const pathname = vi.hoisted(() => ({ value: "/home" }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.value,
}));

function currentTab(path: string) {
  return mobileTabs.find((tab) => isMobileTabCurrent(path, tab))?.label;
}

describe("MobileNav", () => {
  it("does not expose the vocabulary suggestion flow", () => {
    const html = renderToStaticMarkup(<MobileNav />);

    expect(html).not.toContain("Suggest vocabulary");
  });

  it("renders the four destination tabs", () => {
    const html = renderToStaticMarkup(<MobileNav />);

    for (const label of ["Explore", "Library", "Study", "You"]) {
      expect(html).toContain(`<span>${label}</span>`);
    }
    expect(html).not.toContain("More");
  });

  it("marks the active tab with aria-current", () => {
    pathname.value = "/study";
    const html = renderToStaticMarkup(<MobileNav />);

    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(/aria-current="page"[^>]*>.*?<span>Study<\/span>/);
  });

  it("keeps the owning tab active on nested routes", () => {
    expect(currentTab("/home")).toBe("Explore");
    expect(currentTab("/books")).toBe("Library");
    expect(currentTab("/books/book-1")).toBe("Library");
    expect(currentTab("/review")).toBe("Study");
    expect(currentTab("/flip-flashcards")).toBe("Study");
    expect(currentTab("/shadowing")).toBe("Study");
    expect(currentTab("/settings")).toBe("You");
    expect(currentTab("/support")).toBe("You");
    expect(currentTab("/books-archive")).toBeUndefined();
  });
});

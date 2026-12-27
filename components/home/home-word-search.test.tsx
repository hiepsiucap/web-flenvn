import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { HomeWordSearch } from "./home-word-search";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("Homepage word search", () => {
  it.each([false, true])(
    "offers word lookup without opening the mobile keyboard automatically (compact=%s)",
    (compact) => {
      const html = renderToStaticMarkup(<HomeWordSearch compact={compact} />);
      expect(html).toContain("Search for a word or phrase");
      expect(html).toContain('type="search"');
      expect(html).not.toContain("autofocus");
      expect(html).not.toContain("Start AI chat");
    },
  );
});

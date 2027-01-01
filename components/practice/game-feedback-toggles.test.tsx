import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { GameFeedbackToggles } from "./game-feedback-toggles";

describe("GameFeedbackToggles", () => {
  it("renders labelled Sound and Vibration switches (checked = enabled)", () => {
    const html = renderToStaticMarkup(<GameFeedbackToggles />);
    expect(html).toContain("Sound");
    expect(html).toContain("Vibration");
    expect(html.match(/role="switch"/g)).toHaveLength(2);
    expect(html).toContain("min-h-11");
    expect(html).toMatch(/<label[^>]*for="[^"]+"/);
  });
});

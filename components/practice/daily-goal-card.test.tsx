import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DailyGoalCard, StoredDailyGoalCard } from "./daily-goal-card";

describe("DailyGoalCard", () => {
  it("shows words remaining while the goal is open", () => {
    const html = renderToStaticMarkup(<DailyGoalCard progress={2} />);
    expect(html).toContain("Practice 5 words today");
    expect(html).toContain("3 to go");
    expect(html).toContain('aria-valuenow="2"');
    expect(html).toContain("width:40%");
    expect(html).toContain("motion-reduce:transition-none");
    expect(html).not.toContain("Goal done");
  });

  it("shows the done state and caps the bar at 100%", () => {
    const html = renderToStaticMarkup(<DailyGoalCard progress={9} />);
    expect(html).toContain("Goal done");
    expect(html).toContain("width:100%");
    expect(html).toContain("5/5 words");
  });

  it("renders the empty state on the server", () => {
    const html = renderToStaticMarkup(<StoredDailyGoalCard />);
    expect(html).toContain("5 to go");
  });
});

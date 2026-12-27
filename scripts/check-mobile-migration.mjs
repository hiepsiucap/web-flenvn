import assert from "node:assert/strict";
import { chromium } from "playwright";

// Run against `npm run dev -- --port 3100`. All API requests are intercepted.
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      isMobile: width < 640,
      hasTouch: width < 640,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    const writes = [];
    let failLookup = false;
    let lookups = 0;
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() =>
      localStorage.setItem("accessToken", "test-token"),
    );
    await page.route("**/api/v1/**", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() === "POST")
        writes.push({ path: url.pathname, body: request.postDataJSON() });
      if (url.pathname.endsWith("/words/suggest")) lookups++;
      if (url.pathname.endsWith("/words/suggest") && failLookup) {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ message: "Temporary error" }),
        });
        return;
      }
      let data = {};
      if (url.pathname.endsWith("/words/suggest"))
        data = {
          word: url.searchParams.get("word") || "bank",
          pronunciation: "/bæŋk/",
          suggestions: [
            {
              definition: {
                text: "The land beside a river.",
                partOfSpeech: "noun",
              },
              translation: "bờ sông",
              example: {
                text: "We sat on the bank.",
                translation: "Chúng tôi ngồi trên bờ sông.",
              },
            },
            {
              definition: {
                text: "A place that keeps money.",
                partOfSpeech: "noun",
              },
              translation: "ngân hàng",
              example: { text: "I went to the bank." },
            },
          ],
        };
      else if (url.pathname.endsWith("/books"))
        data = [{ id: "book-1", title: "Everyday English", totalCards: 0 }];
      else if (url.pathname.includes("/profile"))
        data = {
          id: "u",
          username: "Learner",
          email: "learner@example.test",
          level: 1,
          exp: 0,
          rank: {
            slug: "iron",
            name: "Iron",
            division: "III",
            displayName: "Iron III",
            imageUrl: "",
            nextRank: null,
            progressPercent: 0,
          },
        };
      else if (url.pathname.includes("/flashcards/stats"))
        data = {
          total: 0,
          new: 0,
          learning: 0,
          reviewing: 0,
          mastered: 0,
          dueForReview: 0,
        };
      else if (url.pathname.includes("/streak"))
        data = {
          currentStreak: 0,
          longestStreak: 0,
          dailyTarget: 10,
          nextDailyTarget: null,
          targetEffectiveDate: null,
          todayScore: 0,
          remainingScore: 10,
          progressPercent: 0,
          completedToday: false,
          lastCompletedDate: null,
          timezone: "Asia/Ho_Chi_Minh",
          message: "Start your first session",
        };
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data }),
      });
    });
    await page.goto("http://localhost:3100/dashboard");
    const search = page.getByRole("searchbox", {
      name: "Search for a word or phrase",
    });
    await page
      .getByRole("button", { name: "Explore resilient", exact: true })
      .waitFor();
    assert.equal(
      lookups,
      0,
      "Starter words must not consume API quota on page load",
    );
    await page
      .getByRole("button", { name: "Explore resilient", exact: true })
      .click();
    const details = page.getByRole("dialog", {
      name: "resilient",
      exact: true,
    });
    await details
      .getByText("A place that keeps money.", { exact: true })
      .waitFor();
    const initialCalls = lookups;
    await page.keyboard.press("Escape");
    await page
      .getByRole("button", {
        name: "View all meanings of resilient",
        exact: true,
      })
      .click();
    await details.waitFor();
    assert.equal(
      lookups,
      initialCalls,
      "Reopening meanings must reuse the lookup",
    );
    await page.keyboard.press("Escape");
    await search.fill("bank");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    const preview = page.getByRole("button", {
      name: "View all meanings of bank",
      exact: true,
    });
    await preview.waitFor();
    assert.ok(
      await preview
        .getByText("The land beside a river.", { exact: true })
        .isVisible(),
    );
    assert.ok(
      await preview
        .getByText("We sat on the bank.", { exact: true })
        .isVisible(),
    );
    assert.equal(
      await page
        .getByRole("button", { name: "Save this meaning", exact: true })
        .count(),
      0,
    );
    await preview.focus();
    await page.keyboard.press("Enter");
    const bankDetails = page.getByRole("dialog", { name: "bank", exact: true });
    await bankDetails
      .getByText("A place that keeps money.", { exact: true })
      .waitFor();
    assert.equal(
      writes.length,
      0,
      "Lookup must not create a chat or save automatically",
    );
    await page
      .getByRole("button", { name: "Save this meaning", exact: true })
      .first()
      .click();
    await page.getByRole("button", { name: "Saved", exact: true }).waitFor();
    assert.equal(writes[0].path, "/api/v1/flashcards");
    assert.equal(writes[0].body.definition, "The land beside a river.");
    assert.equal(writes[0].body.bookId, "book-1");
    assert.equal(writes[0].body.translation, "bờ sông");
    if (width === 390)
      await page.screenshot({
        path: "/private/tmp/flenvn-mobile-word-search.png",
      });
    const modalBounds = await bankDetails.boundingBox();
    assert.ok(
      modalBounds && modalBounds.width <= width && modalBounds.height <= 844,
      "Details fit the viewport",
    );
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      () =>
        document.activeElement?.getAttribute("aria-label") ===
        "View all meanings of bank",
    );
    if (width < 640) {
      await page
        .getByRole("button", { name: "More destinations", exact: true })
        .click();
      await page.getByRole("heading", { name: "Explore FLENVN" }).waitFor();
      await page.getByRole("dialog").evaluate(async (element) => {
        await Promise.all(
          element
            .getAnimations({ subtree: true })
            .map((animation) => animation.finished),
        );
      });
      if (width === 390)
        await page.screenshot({ path: "/private/tmp/flenvn-mobile-more.png" });
      await page.keyboard.press("Escape");
    }
    const dimensions = await page.evaluate(() => ({
      viewport: innerWidth,
      content: document.documentElement.scrollWidth,
    }));
    assert.ok(
      dimensions.content <= dimensions.viewport,
      `Overflow at ${width}px`,
    );
    failLookup = true;
    await search.fill("river");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page
      .getByText("We couldn’t look up that word. Please try again.")
      .waitFor();
    assert.equal(
      await search.inputValue(),
      "river",
      "Failed searches preserve the input",
    );
    await page
      .getByRole("button", { name: "Explore curious", exact: true })
      .click();
    await page
      .getByRole("dialog", { name: "curious", exact: true })
      .getByRole("button", { name: "Try again", exact: true })
      .waitFor();
    failLookup = false;
    await page.getByRole("button", { name: "Try again", exact: true }).click();
    await page
      .getByRole("dialog", { name: "curious", exact: true })
      .getByText("A place that keeps money.", { exact: true })
      .waitFor();
    await page.keyboard.press("Escape");
    await search.fill("river");
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page.getByText("The land beside a river.", { exact: true }).waitFor();
    await page
      .getByRole("button", { name: "Open AI chat", exact: true })
      .click();
    await page.getByRole("textbox", { name: "Message AI assistant" }).waitFor();
    if (width < 640) {
      const chatDialog = page
        .getByRole("dialog")
        .filter({
          has: page.getByRole("textbox", { name: "Message AI assistant" }),
        });
      await chatDialog.evaluate(async (element) => {
        await Promise.all(
          element
            .getAnimations({ subtree: true })
            .map((animation) => animation.finished),
        );
      });
      const bounds = await chatDialog.boundingBox();
      assert.ok(
        bounds && Math.abs(bounds.width - width) < 2,
        "Mobile chat should use the phone width",
      );
      if (width === 390)
        await page.screenshot({ path: "/private/tmp/flenvn-mobile-chat.png" });
    }
    assert.deepEqual(errors, [], "No uncaught browser errors");
    console.log(
      `PASS ${width}px: lookup creates no chat, explicit save payload, recovery, navigation, chat, and overflow checks`,
    );
    await context.close();
  }
  const guest = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await guest.newPage();
  let guestLookups = 0;
  page.on("request", (request) => {
    if (request.url().includes("/words/suggest")) guestLookups++;
  });
  page.setDefaultTimeout(8000);
  await page.goto("http://localhost:3100/?auth=login");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Close", exact: true })
    .click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  const starter = page.getByRole("button", {
    name: "Explore resilient",
    exact: true,
  });
  await starter.waitFor();
  await page.screenshot({ path: "/private/tmp/flenvn-home-suggestions.png" });
  await Promise.all([page.waitForEvent("framenavigated"), starter.click()]);
  await page.waitForLoadState("domcontentloaded");
  assert.equal(
    await page.evaluate(() => sessionStorage.getItem("flen:home-word-search")),
    "resilient",
  );
  assert.equal(
    guestLookups,
    0,
    "Guest suggestions retain the lookup for login without consuming API quota",
  );
  console.log(
    "PASS guest: homepage previews and sign-in handoff preserve the selected word",
  );
  await guest.close();
} finally {
  await browser.close();
}

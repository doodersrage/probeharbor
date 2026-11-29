import { test, expect } from "@playwright/test";

const widgetApis = /\/api\/home\/(demo-temps|weather)(\?|$)/;

// Crawlers that obey robots.txt (Disallow: /api/) and proxies can hand the
// widgets an empty body. Visitors must never see the browser's parser error.
for (const { path, status, temps, weather } of [
  {
    path: "/",
    status: 200,
    temps: "Unable to load probe temperatures",
    weather: "Unable to load weather",
  },
  {
    path: "/",
    status: 503,
    temps: "Unable to load probe temperatures",
    weather: "Unable to load weather",
  },
  { path: "/", status: 429, temps: "Too many requests", weather: "Too many requests" },
  { path: "/es", status: 200, temps: null, weather: null },
]) {
  test(`home widgets on ${path} explain an empty ${status} response`, async ({ page }) => {
    let calls = 0;
    await page.route(widgetApis, (route) => {
      calls += 1;
      return route.fulfill({ status, contentType: "application/json", body: "" });
    });
    await page.goto(path);
    const demo = page.locator("section.card.animate-slide-in-left");
    const outdoor = page.locator("section.card.animate-slide-in-right");
    await demo.scrollIntoViewIfNeeded();
    await outdoor.scrollIntoViewIfNeeded();
    await expect(demo.getByRole("button")).toBeVisible();
    await expect(outdoor.getByRole("button")).toBeVisible();
    expect(calls).toBeGreaterThanOrEqual(2);
    if (temps) await expect(demo.getByText(temps, { exact: true })).toBeVisible();
    if (weather) await expect(outdoor.getByText(weather, { exact: true })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/Failed to execute|JSON input/i);
  });
}

test("the demo widget recovers when retried", async ({ page }) => {
  let fail = true;
  await page.route(/\/api\/home\/demo-temps/, (route) =>
    fail
      ? route.fulfill({ status: 200, contentType: "application/json", body: "" })
      : route.fulfill({
          json: {
            updatedAt: "2026-01-15T12:00:00.000Z",
            groups: [
              {
                feedId: "test",
                feedName: "Recovered feed",
                enabled: true,
                probes: [{ key: "0", label: "Wall", data: { f: 40, c: 4.4, h: 50 } }],
              },
            ],
          },
        }),
  );
  await page.goto("/");
  const demo = page.locator("section.card.animate-slide-in-left");
  await demo.scrollIntoViewIfNeeded();
  const retry = demo.getByRole("button", { name: "Retry now" });
  await expect(retry).toBeVisible();
  fail = false;
  await retry.click();
  await expect(demo.getByText("Recovered feed")).toBeVisible();
  await expect(retry).toBeHidden();
});

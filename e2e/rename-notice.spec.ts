import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test, expect } from "@playwright/test";

const notice = "[data-rename-notice]";

/** A stand-in for the old domain: answers every request with one 301. */
async function oldDomain(location: string): Promise<{ server: Server; origin: string }> {
  const server = createServer((_req, res) => {
    res.writeHead(301, { Location: location }).end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
}

test("a redirect with the fragment flag shows the notice and cleans the URL", async ({
  page,
  baseURL,
}) => {
  const { server, origin } = await oldDomain(`${baseURL}/pricing?a=1#ph_from=thermaltrace`);
  try {
    await page.goto(`${origin}/pricing?a=1`);
    await expect(page.locator(notice)).toBeVisible();
    await expect(page).toHaveURL(`${baseURL}/pricing?a=1`);
    // The arrival is remembered on later pages.
    await page.goto("/compare");
    await expect(page.locator(notice)).toBeVisible();
  } finally {
    server.close();
  }
});

test("a redirect without the flag keeps the visitor's own fragment", async ({ page, baseURL }) => {
  const { server, origin } = await oldDomain(`${baseURL}/about/probe-demo`);
  try {
    await page.goto(`${origin}/about/probe-demo#coldSnap`);
    await expect(page).toHaveURL(`${baseURL}/about/probe-demo#coldSnap`);
  } finally {
    server.close();
  }
});

test("the older query flag still works and keeps other parts of the URL", async ({
  page,
  baseURL,
}) => {
  await page.goto("/pricing?ph_from=thermaltrace&a=1#plan-matrix");
  await expect(page.locator(notice)).toBeVisible();
  await expect(page).toHaveURL(`${baseURL}/pricing?a=1#plan-matrix`);
});

test("other visitors and unrelated fragments don't see the notice", async ({ page, baseURL }) => {
  await page.goto("/pricing#plan-matrix");
  await expect(page.locator(notice)).toBeHidden();
  await expect(page).toHaveURL(`${baseURL}/pricing#plan-matrix`);
});

test("sign-in shows the notice without a flag", async ({ page }) => {
  await page.goto("/signin");
  await expect(page.locator(notice)).toBeVisible();
});

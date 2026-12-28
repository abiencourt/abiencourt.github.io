import { test, expect } from "@playwright/test";

test("portfolio renders and all on-page links and assets work", async ({ page }, testInfo) => {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  // The externally hosted avatar is optional. Verify the robust fallback as well.
  await page.route("https://avatars.githubusercontent.com/**", (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle("Adrien Biencourt — Engineering & technology");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Lead Software Developer" })).toBeVisible();
  await expect(page.locator(".avatar")).toHaveText("AB");
  await expect
    .poll(() =>
      page.locator(".hero-art img").evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    .toBe(true);
  // Mobile Chromium can enlarge the layout viewport to accommodate overflowing content.
  // Compare both widths with the requested device width, not with one another.
  const viewport = page.viewportSize();
  await expect
    .poll(() =>
      page.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth)),
    )
    .toBeLessThanOrEqual(viewport.width);
  const links = await page
    .locator('a[href^="#"]')
    .evaluateAll((anchors) =>
      anchors.every((link) => document.querySelector(link.getAttribute("href"))),
    );
  expect(links).toBe(true);
  const externalLinks = await page
    .locator('a[target="_blank"]')
    .evaluateAll((anchors) =>
      anchors.every((link) => link.href.startsWith("https://") && link.rel.includes("noopener")),
    );
  expect(externalLinks).toBe(true);
  // Load each referenced local resource, including those not fetched by the browser.
  for (const selector of [
    "link[rel=stylesheet]",
    "link[rel=icon]",
    "script[src]",
    ".hero-art img",
  ]) {
    const href = await page.locator(selector).evaluate((el) => el.href || el.src);
    expect((await page.request.get(href)).ok()).toBe(true);
  }
  expect(pageErrors).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("portfolio-dark.png"), fullPage: true });
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Career" })
    .click();
  await expect(page).toHaveURL(/#career$/);
  await expect(page.getByRole("heading", { name: "A multidisciplinary journey." })).toBeVisible();
});

test("theme toggle works and persists across reloads", async ({ page }, testInfo) => {
  await page.route("https://avatars.githubusercontent.com/**", (route) => route.abort());
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.screenshot({ path: testInfo.outputPath("portfolio-light.png"), fullPage: true });
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
});

test("custom 404 page provides a way home", async ({ page }) => {
  const response = await page.goto("/missing-page");
  expect(response.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "That page moved." })).toBeVisible();
  await page.getByRole("link", { name: "Return home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

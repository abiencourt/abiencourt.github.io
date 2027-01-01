import { test, expect } from "@playwright/test";

const labels = ["About", "Projects", "Career", "Notes", "Articles"];
const demo = "https://abiencourt.github.io/threejs-experiments/";
const source = "https://github.com/abiencourt/threejs-horse";

async function checkPage(page, title) {
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link")).toHaveText(labels);
  await expect
    .poll(() => page.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth)))
    .toBeLessThanOrEqual(page.viewportSize().width);
  for (const selector of ["link[rel=stylesheet]", "link[rel=icon]", "script[src]"]) {
    for (const element of await page.locator(selector).all()) {
      const href = await element.evaluate((el) => el.href || el.src);
      expect((await page.request.get(href)).ok()).toBe(true);
    }
  }
}

test("article index and story share navigation, theme and accessible static preview", async ({
  page,
}, testInfo) => {
  const errors = [];
  const requests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => requests.push(request.url()));
  await page.route("https://avatars.githubusercontent.com/**", (route) => route.abort());
  await page.route(demo + "cookie/render.jpg", (route) => route.abort());
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link")).toHaveText(labels);
  await expect(page.getByRole("link", { name: /Latest article/ })).toHaveAttribute(
    "href",
    "/articles/horse-benchmark/",
  );
  await nav.getByRole("link", { name: "Articles" }).click();
  await expect(page).toHaveURL(/\/articles\/$/);
  await checkPage(page, "Articles.");
  await expect(nav.getByRole("link", { name: "Articles" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: "Explore both demos" })).toHaveAttribute(
    "href",
    demo,
  );
  await page.screenshot({ path: testInfo.outputPath("articles-dark.png"), fullPage: true });

  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.getByRole("link", { name: "Read article" }).click();
  await expect(page).toHaveURL(/\/articles\/horse-benchmark\/$/);
  await checkPage(page, "My AI-generated horse was walking backwards");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(nav.getByRole("link", { name: "Articles" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: "Open experience" }).first()).toHaveAttribute(
    "href",
    demo + "horse/",
  );
  await expect(page.getByRole("link", { name: "View source" })).toHaveCount(2);
  for (const link of await page.getByRole("link", { name: "View source" }).all())
    await expect(link).toHaveAttribute("href", source);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://abiencourt.github.io/articles/horse-benchmark/",
  );
  const poster = page.locator(".experiment-card > img");
  await expect(poster).toBeVisible();
  await expect
    .poll(() => poster.evaluate((img) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  await expect(page.getByRole("link", { name: "Open experience" }).last()).toHaveAttribute(
    "href",
    demo + "cookie/",
  );
  await expect(page.getByRole("link", { name: "Open experience" })).toHaveCount(2);
  const reference = page.locator(".comparison img").first();
  await expect
    .poll(() => reference.evaluate((img) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  await expect(page.locator("article blockquote")).toHaveCount(3);
  await expect(page.locator(".cookie-portrait img").last()).toHaveAttribute(
    "src",
    demo + "cookie/render.jpg",
  );
  await expect(page.locator("canvas, iframe")).toHaveCount(0);
  expect(
    requests.some(
      (url) =>
        url !== demo + "cookie/render.jpg" &&
        /horse\.bundle\.js|three\.module\.js|\/threejs-experiments\//.test(url),
    ),
  ).toBe(false);
  await page.screenshot({ path: testInfo.outputPath("article-light.png"), fullPage: true });
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.screenshot({ path: testInfo.outputPath("article-dark.png"), fullPage: true });
  await page.getByRole("link", { name: "All articles" }).first().click();
  await expect(page).toHaveURL(/\/articles\/$/);
  await nav.getByRole("link", { name: "Career" }).click();
  await expect(page).toHaveURL(/\/#career$/);
  await expect(page.getByRole("heading", { name: "A multidisciplinary journey." })).toBeVisible();
  expect(errors).toEqual([]);
});

test("article and demo links remain usable without portfolio JavaScript", async ({ page }) => {
  await page.route("**/portfolio.js", (route) => route.abort());
  await page.goto("/articles/horse-benchmark/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "My AI-generated horse was walking backwards",
  );
  await expect(page.locator(".experiment-card > img")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open experience" }).first()).toHaveAttribute(
    "href",
    demo + "horse/",
  );
  await page.getByRole("link", { name: "All articles" }).first().click();
  await expect(page).toHaveURL(/\/articles\/$/);
});

test("article outline, original render, optional technical note and new-tab experiences", async ({
  page,
  context,
}) => {
  await context.route(demo + "**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>Demo</title>" }),
  );
  await page.goto("/articles/horse-benchmark/");
  const outline = page.getByRole("navigation", { name: "On this page" });
  const headings = page.locator(".article-prose h2[id]");
  await expect(outline.getByRole("link")).toHaveCount(await headings.count());
  const firstVersion = page.locator(".historical-shot img");
  await firstVersion.scrollIntoViewIfNeeded();
  await expect
    .poll(() => firstVersion.evaluate((img) => img.complete && img.naturalWidth > 0))
    .toBe(true);
  const firstPrompt = page.locator(".prompt-card").first();
  expect(
    await firstPrompt.evaluate(
      (el) =>
        !!(
          el.compareDocumentPosition(document.querySelector(".historical-shot")) &
          Node.DOCUMENT_POSITION_FOLLOWING
        ),
    ),
  ).toBe(true);
  await outline.getByRole("link", { name: "Fixing the walk" }).click();
  await expect(page).toHaveURL(/#fixing-the-walk$/);
  await expect(outline.getByRole("link", { name: "Fixing the walk" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await expect(outline.locator('[aria-current="location"]')).toHaveCount(1);
  const tech = page.locator("details.stride-note");
  await expect(tech).not.toHaveAttribute("open", "");
  await tech.locator("summary").click();
  await expect(tech).toHaveAttribute("open", "");
  await tech.locator("summary").click();
  await expect(tech).not.toHaveAttribute("open", "");
  await expect(page.locator(".workflow-steps li")).toHaveCount(4);
  const originalUrl = page.url();
  for (const experience of await page.getByRole("link", { name: "Open experience" }).all()) {
    await expect(experience).toHaveAttribute("target", "_blank");
    await expect(experience).toHaveAttribute("rel", "noopener noreferrer");
    const url = await experience.getAttribute("href");
    const newTab = context.waitForEvent("page");
    await experience.click();
    const opened = await newTab;
    await opened.waitForLoadState();
    await expect(opened).toHaveURL(url);
    expect(await opened.evaluate(() => window.opener)).toBeNull();
    expect(page.url()).toBe(originalUrl);
    await opened.close();
  }
  if (page.viewportSize().width > 980) {
    await page.locator("#cookie").evaluate((heading) => heading.scrollIntoView({ block: "start" }));
    await expect(
      outline.getByRole("link", { name: "A Christmas challenge: Cookie" }),
    ).toHaveAttribute("aria-current", "location");
    expect(await outline.evaluate((nav) => getComputedStyle(nav).position)).toBe("sticky");
  }
});

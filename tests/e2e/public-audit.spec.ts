import { test, expect, Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const publicPages = [
  "/",
  "/about",
  "/blogs",
  "/contact",
  "/freebies",
  "/personal-stories",
  "/write-a-story",
];

function attachBrowserErrorChecks(page: Page) {
  const errors: string[] = [];

  page.on("pageerror", (error) => {
    errors.push(`Page error: ${error.message}`);
  });

  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`Console error: ${message.text()}`);
    }
  });

  return errors;
}

test.describe("OWN YOUR MIND - Public Website QA", () => {
  for (const route of publicPages) {
    test(`Public page loads: ${route}`, async ({ page }) => {
      const errors = attachBrowserErrorChecks(page);

      const response = await page.goto(route, {
        waitUntil: "domcontentloaded",
      });

      expect(response, `No HTTP response received for ${route}`).not.toBeNull();
      expect(
        response!.status(),
        `Unexpected HTTP status for ${route}`,
      ).toBeLessThan(400);

      await expect(page.locator("body")).not.toBeEmpty();

      expect(
        errors,
        `Browser errors found on ${route}`,
      ).toEqual([]);
    });
  }

  test("Homepage internal navigation links respond", async ({
    page,
    request,
    baseURL,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const hrefs = await page.locator("a[href]").evaluateAll((anchors) =>
      anchors
        .map((anchor) => (anchor as HTMLAnchorElement).href)
        .filter(Boolean),
    );

    const origin = new URL(baseURL!).origin;

    const internalUrls = [
      ...new Set(
        hrefs.filter((href) => {
          try {
            const url = new URL(href);
            return (
              url.origin === origin &&
              !url.pathname.startsWith("/api/") &&
              !url.pathname.startsWith("/_next/") &&
              url.protocol === "http:"
            );
          } catch {
            return false;
          }
        }),
      ),
    ];

    expect(internalUrls.length, "No internal navigation links found").toBeGreaterThan(0);

    const failures: string[] = [];

    for (const url of internalUrls) {
      try {
        const response = await request.get(url, {
          timeout: 20000,
          maxRedirects: 5,
        });

        if (response.status() >= 400) {
          failures.push(`${response.status()} - ${url}`);
        }
      } catch (error) {
        failures.push(`${String(error)} - ${url}`);
      }
    }

    expect(failures, "Broken internal links detected").toEqual([]);
  });

  test("Homepage responsive layout audit", async ({ page }) => {
    const viewports = [
      { name: "mobile-375", width: 375, height: 812 },
      { name: "mobile-390", width: 390, height: 844 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "desktop-1366", width: 1366, height: 768 },
      { name: "desktop-1920", width: 1920, height: 1080 },
    ];

    await page.goto("/", { waitUntil: "domcontentloaded" });

    const screenshotDirectory = path.join(
      process.cwd(),
      "test-results",
      "audit-screenshots",
    );

    fs.mkdirSync(screenshotDirectory, { recursive: true });

    for (const viewport of viewports) {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });

      await page.waitForTimeout(500);

      const dimensions = await page.evaluate(() => ({
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
      }));

      await page.screenshot({
        path: path.join(screenshotDirectory, `${viewport.name}.png`),
        fullPage: true,
      });

      expect(
        dimensions.documentWidth,
        `Horizontal overflow at ${viewport.name}: ${JSON.stringify(dimensions)}`,
      ).toBeLessThanOrEqual(dimensions.viewportWidth + 2);

      expect(
        dimensions.bodyWidth,
        `Body overflow at ${viewport.name}: ${JSON.stringify(dimensions)}`,
      ).toBeLessThanOrEqual(dimensions.viewportWidth + 2);
    }
  });
});

import { test, expect } from "@playwright/test";

const viewports = [
  { name: "mobile-320", width: 320, height: 800 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

test("OWN YOUR MIND - Sitemap-wide responsive audit", async ({ page }) => {
  test.setTimeout(30 * 60 * 1000);

  const sitemapResponse = await page.request.get("/sitemap.xml", {
    timeout: 60000,
  });

  expect(
    sitemapResponse.status(),
    "Local sitemap must load successfully",
  ).toBe(200);

  const xml = await sitemapResponse.text();

  const urls = [...xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)]
    .map((match) => {
      const decoded = match[1]
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'");

      return new URL(decoded).pathname;
    })
    .filter((route) => route.startsWith("/"))
    .filter((route, index, all) => all.indexOf(route) === index)
    .sort();

  expect(urls.length, "Sitemap should contain public URLs").toBeGreaterThan(0);

  console.log(`\nSITEMAP AUDIT: ${urls.length} unique routes`);
  console.log(`VIEWPORTS: ${viewports.map((v) => v.name).join(", ")}`);
  console.log(`TOTAL CHECKS: ${urls.length * viewports.length}\n`);

  const failures: string[] = [];
  let completed = 0;

  for (const route of urls) {
    for (const viewport of viewports) {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });

      try {
        const response = await page.goto(route, {
          waitUntil: "domcontentloaded",
          timeout: 30000,
        });

        if (!response) {
          failures.push(
            `${route} | ${viewport.name} | No HTTP response`,
          );
          completed++;
          continue;
        }

        if (response.status() >= 400) {
          failures.push(
            `${route} | ${viewport.name} | HTTP ${response.status()}`,
          );
          completed++;
          continue;
        }

        await page.evaluate(async () => {
          await document.fonts.ready;
        });

        await page.waitForTimeout(120);

        const result = await page.evaluate(() => {
          const root = document.documentElement;
          const body = document.body;

          const offenders = Array.from(
            document.querySelectorAll("body *"),
          )
            .map((element) => {
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);

              return {
                tag: element.tagName.toLowerCase(),
                className:
                  typeof element.className === "string"
                    ? element.className.slice(0, 100)
                    : "",
                left: Math.round(rect.left),
                right: Math.round(rect.right),
                width: Math.round(rect.width),
                position: style.position,
              };
            })
            .filter(
              (item) =>
                item.width > 0 &&
                (item.left < -2 ||
                  item.right > window.innerWidth + 2),
            )
            .filter((item) => item.position !== "absolute")
            .slice(0, 8);

          return {
            viewport: window.innerWidth,
            documentWidth: root.scrollWidth,
            bodyWidth: body.scrollWidth,
            documentOverflow: root.scrollWidth > window.innerWidth + 2,
            bodyOverflow: body.scrollWidth > window.innerWidth + 2,
            offenders,
          };
        });

        if (result.documentOverflow || result.bodyOverflow) {
          failures.push(
            `${route} | ${viewport.name} | OVERFLOW | ${JSON.stringify(result)}`,
          );
        }
      } catch (error) {
        failures.push(
          `${route} | ${viewport.name} | ERROR | ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }

      completed++;

      if (completed % 30 === 0 || completed === urls.length * viewports.length) {
        console.log(`Progress: ${completed}/${urls.length * viewports.length}`);
      }
    }
  }

  console.log("\n--- SITEMAP RESPONSIVE AUDIT RESULTS ---");
  console.log(`Routes checked: ${urls.length}`);
  console.log(`Viewport checks: ${completed}`);
  console.log(`Failures: ${failures.length}`);

  if (failures.length > 0) {
    console.error("\n--- FAILURES ---");
    for (const failure of failures) {
      console.error(failure);
    }
  }

  expect(
    failures,
    `${failures.length} responsive or route failures found. See audit output above.`,
  ).toEqual([]);
});
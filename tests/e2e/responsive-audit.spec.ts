import { test, expect } from "@playwright/test";

test("OWN YOUR MIND - Representative Responsive Audit", async ({ page, request, baseURL }) => {
  test.setTimeout(150000);

  const sitemap = await request.get("/sitemap.xml", { timeout: 15000 });
  expect(sitemap.ok()).toBeTruthy();

  const xml = await sitemap.text();
  const allRoutes = [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)]
    .map((m) => new URL(m[1].replace(/&amp;/g, "&"), baseURL).pathname);

  const patterns = [
    /^\/$/,
    /^\/about$/,
    /^\/blogs$/,
    /^\/contact$/,
    /^\/freebies$/,
    /^\/personal-stories$/,
    /^\/write-for-us$/,
    /^\/privacy-policy$/,
    /^\/therapy-resources$/,
    /^\/post\/[^/]+$/,
    /^\/personal-stories\/[^/]+$/,
    /^\/podcasts\/[^/]+$/,
    /^\/webinars\/[^/]+$/,
    /^\/categories\/[^/]+$/,
    /^\/authors\/[^/]+$/,
  ];

  const routes = patterns.map((pattern) =>
    allRoutes.find((route) => pattern.test(route))
  ).filter((route): route is string => Boolean(route));

  const widths = [360, 768, 1440];
  const failures: string[] = [];

  console.log(`Checking ${routes.length} representative routes at ${widths.length} widths.`);

  for (const route of routes) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });

      try {
        const response = await page.goto(route, {
          waitUntil: "domcontentloaded",
          timeout: 7000,
        });

        if (!response || response.status() >= 400) {
          failures.push(`${route} | ${width}px | HTTP ${response?.status() ?? "no response"}`);
          continue;
        }

        const result = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          pageWidth: Math.max(
            document.documentElement.scrollWidth,
            document.body?.scrollWidth ?? 0
          ),
        }));

        if (result.pageWidth > result.viewport + 2) {
          failures.push(`${route} | ${width}px | overflow ${result.pageWidth}/${result.viewport}`);
        }
      } catch (error) {
        failures.push(`${route} | ${width}px | ${String(error).slice(0, 120)}`);
      }
    }
    console.log(`Checked ${route}`);
  }

  console.log("\n========== FAILURES ==========");
  failures.forEach((failure) => console.log(failure));
  console.log(`\nRoutes: ${routes.length} | Widths: ${widths.length} | Failures: ${failures.length}`);

  expect(failures).toEqual([]);
});
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120000,
  reporter: "list",
  outputDir: "test-results/responsive-audit",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    channel: "msedge",
    ...devices["Desktop Chrome"],
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});
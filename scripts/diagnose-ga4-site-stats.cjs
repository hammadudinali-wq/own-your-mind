const fs = require("fs");
const { BetaAnalyticsDataClient } = require("@google-analytics/data");

const envText = fs.readFileSync(".env.local", "utf8");

for (const line of envText.split(/\r?\n/)) {
  const match = line.match(/^\s*(GOOGLE_SERVICE_ACCOUNT_EMAIL|GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY)\s*=\s*(.*)\s*$/);
  if (match) {
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

async function main() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
    ?.replace(/\\n/g, "\n")
    .trim();

  if (!email || !key) {
    throw new Error("GA4 credentials .env.local mein nahi milin.");
  }

  const client = new BetaAnalyticsDataClient({
    credentials: {
      client_email: email,
      private_key: key,
    },
  });

  const property = "properties/564844321";
  const dateRanges = [
    { startDate: "29daysAgo", endDate: "today" }
  ];

  async function showReport(name, request) {
    console.log("\n========== " + name + " ==========");

    try {
      const [response] = await client.runReport(request);

      console.log(JSON.stringify({
        dimensions: (response.dimensionHeaders || []).map(x => x.name),
        metrics: (response.metricHeaders || []).map(x => x.name),
        rows: (response.rows || []).map(row => ({
          dimensions: (row.dimensionValues || []).map(x => x.value),
          metrics: (row.metricValues || []).map(x => x.value),
        })),
      }, null, 2));
    } catch (error) {
      console.log("REPORT ERROR:", error.message);
    }
  }

  await showReport("OVERALL GA4 METRICS", {
    property,
    dateRanges,
    metrics: [
      { name: "activeUsers" },
      { name: "totalUsers" },
      { name: "newUsers" },
      { name: "sessions" },
      { name: "screenPageViews" },
    ],
  });

  await showReport("NEW AND RETURNING USERS", {
    property,
    dateRanges,
    dimensions: [{ name: "newVsReturning" }],
    metrics: [
      { name: "activeUsers" },
      { name: "sessions" },
    ],
  });

  await showReport("WEBSITE HOSTNAMES", {
    property,
    dateRanges,
    dimensions: [{ name: "hostName" }],
    metrics: [
      { name: "activeUsers" },
      { name: "screenPageViews" },
    ],
    limit: 20,
  });
}

main().catch(error => {
  console.error("DIAGNOSTIC FAILED:", error);
  process.exitCode = 1;
});

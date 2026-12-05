import { NextResponse } from "next/server";
import { BetaAnalyticsDataClient } from "@google-analytics/data";
import { requireAdminSession } from "@/lib/admin-session";

const PROPERTY_ID = "564844321";

type ReportRow = {
  dimensionValues?: Array<{ value?: string | null }> | null;
  metricValues?: Array<{ value?: string | null }> | null;
};

function numberValue(value?: string | null) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getMetric(row: ReportRow, index = 0) {
  return numberValue(row.metricValues?.[index]?.value);
}

function getDimension(row: ReportRow, index = 0) {
  return row.dimensionValues?.[index]?.value ?? "";
}

function getRows(rows?: ReportRow[] | null) {
  return rows ?? [];
}

export async function GET() {
  try {
    const admin = await requireAdminSession();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
      ?.replace(/\\n/g, "\n")
      .trim();

    if (!clientEmail || !privateKey) {
      return NextResponse.json(
        {
          success: false,
          message: "Google Analytics server credentials are not configured.",
        },
        { status: 503 }
      );
    }

    const analytics = new BetaAnalyticsDataClient({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey,
      },
    });

    const runNamedReport = async (
      name: string,
      request: Parameters<typeof analytics.runReport>[0]
    ) => {
      try {
        return await analytics.runReport(request);
      } catch (error) {
        console.error(`GA4 REPORT FAILED: ${name}`, error);
        throw error;
      }
    };

    const property = `properties/${PROPERTY_ID}`;
    const dateRanges = [{ startDate: "29daysAgo", endDate: "today" }];

    const excludeAdminFilter = {
      notExpression: {
        filter: {
          fieldName: "pagePath",
          stringFilter: {
            matchType: "BEGINS_WITH" as const,
            value: "/admin",
          },
        },
      },
    };

    const [
      summaryResponse,
      newReturningResponse,
      trendsResponse,
      sourcesResponse,
      pagesResponse,
      devicesResponse,
    ] = await Promise.all([
      runNamedReport("summary", {
        property,
        dateRanges,
        dimensionFilter: excludeAdminFilter,
        metrics: [
          { name: "totalUsers" },
          { name: "screenPageViews" },
          { name: "sessions" },
        ],
      }),

      runNamedReport("new-vs-returning", {
        property,
        dateRanges,
        dimensionFilter: excludeAdminFilter,
        dimensions: [{ name: "newVsReturning" }],
        metrics: [{ name: "activeUsers" }],
      }),

      runNamedReport("trends", {
        property,
        dateRanges,
        dimensionFilter: excludeAdminFilter,
        dimensions: [{ name: "date" }],
        metrics: [
          { name: "totalUsers" },
          { name: "screenPageViews" },
        ],
        orderBys: [{ dimension: { dimensionName: "date" } }],
      }),

      runNamedReport("sources", {
        property,
        dateRanges,
        dimensionFilter: excludeAdminFilter,
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [{ name: "sessions" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 10,
      }),

      runNamedReport("pages", {
        property,
        dateRanges,
        dimensionFilter: excludeAdminFilter,
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }],
        orderBys: [
          { metric: { metricName: "screenPageViews" }, desc: true },
        ],
        limit: 10,
      }),

      runNamedReport("devices", {
        property,
        dateRanges,
        dimensionFilter: excludeAdminFilter,
        dimensions: [{ name: "deviceCategory" }],
        metrics: [{ name: "totalUsers" }],
        orderBys: [
          { metric: { metricName: "totalUsers" }, desc: true },
        ],
        limit: 10,
      }),
    ]);

    const summaryRow = getRows(summaryResponse[0].rows)[0];
    const visitorSegments = getRows(newReturningResponse[0].rows);

    const newVisitors = visitorSegments
      .filter((row) => getDimension(row).toLowerCase() === "new")
      .reduce((total, row) => total + getMetric(row), 0);

    const returningVisitors = visitorSegments
      .filter((row) => getDimension(row).toLowerCase() === "returning")
      .reduce((total, row) => total + getMetric(row), 0);

    const summary = {
      totalVisitors: getMetric(summaryRow ?? {}, 0),
      pageViews: getMetric(summaryRow ?? {}, 1),
      newUsers: newVisitors,
      returningUsers: returningVisitors,
      sessions: getMetric(summaryRow ?? {}, 2),
    };

    const trends = getRows(trendsResponse[0].rows).map((row) => ({
      date: getDimension(row),
      visitors: getMetric(row, 0),
      pageViews: getMetric(row, 1),
    }));

    const sources = getRows(sourcesResponse[0].rows).map((row) => ({
      channel: getDimension(row),
      sessions: getMetric(row),
    }));

    const topPages = getRows(pagesResponse[0].rows).map((row) => ({
      path: getDimension(row),
      pageViews: getMetric(row),
    }));

    const devices = getRows(devicesResponse[0].rows).map((row) => ({
      device: getDimension(row),
      users: getMetric(row, 0),
    }));

    return NextResponse.json(
      {
        success: true,
        period: "last-30-days",
        generatedAt: new Date().toISOString(),
        summary,
        trends,
        sources,
        topPages,
        devices,
      },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Admin Site Stats GA4 error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Google Analytics data could not be loaded. Check the GA4 property access and server configuration.",
      },
      { status: 500 }
    );
  }
}


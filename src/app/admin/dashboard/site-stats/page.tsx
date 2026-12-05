"use client";

import { useEffect, useState } from "react";

type Trend = {
  date: string;
  visitors: number;
  pageViews: number;
};

type TrafficSource = {
  channel: string;
  sessions: number;
};

type TopPage = {
  path: string;
  pageViews: number;
};

type Device = {
  device: string;
  users: number;
};

type SiteStatsData = {
  success: boolean;
  message?: string;
  period: string;
  generatedAt: string;
  summary: {
    totalVisitors: number;
    pageViews: number;
    newUsers: number;
    returningUsers: number;
    sessions: number;
  };
  trends: Trend[];
  sources: TrafficSource[];
  topPages: TopPage[];
  devices: Device[];
};

const metrics = [
  {
    key: "totalVisitors",
    title: "Total Visitors",
    description: "Unique visitors to your website",
    icon: "visitors",
    accent: "bg-[#eaf2ec] text-[#3f6b5a]",
  },
  {
    key: "pageViews",
    title: "Page Views",
    description: "Total pages viewed by visitors",
    icon: "views",
    accent: "bg-[#f7eee4] text-[#a87548]",
  },
  {
    key: "newUsers",
    title: "New Visitors",
    description: "People discovering your website",
    icon: "new",
    accent: "bg-[#edf0e8] text-[#607c59]",
  },
  {
    key: "returningUsers",
    title: "Returning Visitors",
    description: "Visitors coming back again",
    icon: "returning",
    accent: "bg-[#f2ecdf] text-[#9a744a]",
  },
] as const;

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatDate(value: string) {
  if (!/^\d{8}$/.test(value)) return value;

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6)) - 1;
  const day = Number(value.slice(6, 8));

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
  }).format(new Date(year, month, day));
}

function formatChannel(value: string) {
  return value.replace(/([a-z])([A-Z])/g, "$1 $2");
}

function MetricIcon({ type }: { type: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      {type === "visitors" && (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      )}
      {type === "views" && (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
      {type === "new" && (
        <>
          <circle cx="10" cy="8" r="4" />
          <path d="M3 21v-2a7 7 0 0 1 14 0v2M19 8v6M16 11h6" />
        </>
      )}
      {type === "returning" && (
        <>
          <path d="M3 11a9 9 0 0 1 15.4-6.4L21 7" />
          <path d="M21 3v4h-4" />
          <path d="M21 13a9 9 0 0 1-15.4 6.4L3 17" />
          <path d="M3 21v-4h4" />
        </>
      )}
    </svg>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      {eyebrow && (
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a87950]">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-1 font-serif text-xl font-bold tracking-tight text-[#1f3d34] sm:text-[22px]">
        {title}
      </h2>
      <p className="mt-1 text-[13px] leading-5 text-[#849087]">
        {description}
      </p>
    </div>
  );
}

function MetricCard({
  title,
  description,
  icon,
  accent,
  value,
  loading,
}: {
  title: string;
  description: string;
  icon: string;
  accent: string;
  value: number;
  loading: boolean;
}) {
  return (
    <article className="group relative overflow-hidden rounded-[22px] border border-[#e7e6dc] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(31,61,52,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_35px_-25px_rgba(31,61,52,0.35)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-semibold text-[#65746a]">{title}</p>
          <p className="mt-1 text-[11px] leading-5 text-[#9aa39b]">
            {description}
          </p>
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${accent}`}>
          <MetricIcon type={icon} />
        </span>
      </div>

      <div className="mt-6 flex items-end justify-between">
        <p className="font-serif text-[34px] font-bold leading-none tracking-tight text-[#1f3d34] sm:text-[38px]">
          {loading ? "…" : formatNumber(value)}
        </p>
        <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#a0a99f]">
          GA4
        </span>
      </div>

      <div className="absolute bottom-0 left-0 h-[3px] w-full bg-[#f3f1e9]">
        <div className="h-full w-1/3 rounded-r-full bg-[#6f9a86] transition-all duration-500 group-hover:w-2/3" />
      </div>
    </article>
  );
}

function EmptyState({
  loading,
  loadingText,
  emptyText,
}: {
  loading: boolean;
  loadingText: string;
  emptyText: string;
}) {
  return (
    <div className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfe5dc] bg-[#fafaf6] px-5 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eaf2ec] text-[#3f6b5a]">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5">
          <path d="M3 3v18h18" strokeLinecap="round" />
          <path d="m7 14 4-4 4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p className="mt-3 text-sm font-semibold text-[#304b3e]">
        {loading ? loadingText : emptyText}
      </p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-[#98a198]">
        {loading
          ? "Your analytics report is being retrieved."
          : "Data will appear here when it is available in your connected GA4 property."}
      </p>
    </div>
  );
}

export default function SiteStatsPage() {
  const [data, setData] = useState<SiteStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/admin/site-stats", {
          method: "GET",
          cache: "no-store",
          headers: { Accept: "application/json" },
        });

        const result = (await response.json()) as SiteStatsData;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Analytics data could not be loaded."
          );
        }

        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to connect to Google Analytics."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadStats();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const summary = data?.summary;
  const trends = data?.trends ?? [];
  const sources = data?.sources ?? [];
  const topPages = data?.topPages ?? [];
  const devices = data?.devices ?? [];

  const maxTrendValue = Math.max(
    1,
    ...trends.flatMap((item) => [item.visitors, item.pageViews])
  );
  const maxSourceValue = Math.max(1, ...sources.map((item) => item.sessions));
  const maxPageValue = Math.max(1, ...topPages.map((item) => item.pageViews));
  const totalDeviceUsers = devices.reduce((sum, item) => sum + item.users, 0);

  const deviceColors = ["#3f6b5a", "#d9a45f", "#9db6a2", "#c6b18d"];

  return (
    <div className="min-h-full bg-[#f7f5ef] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
      <div className="mx-auto max-w-[1500px] space-y-7">

        <section className="relative overflow-hidden rounded-[28px] border border-[#e4e5d9] bg-white px-6 py-7 shadow-[0_12px_40px_-32px_rgba(31,61,52,0.4)] sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-[#eaf2ec] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-1/4 h-48 w-48 rounded-full bg-[#f7eee4] blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dfe8df] bg-[#f5f8f3] px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6f9a86]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#557663]">
                  Website Intelligence
                </span>
              </div>

              <h1 className="mt-4 font-serif text-[32px] font-bold leading-tight tracking-tight text-[#1f3d34] sm:text-[40px]">
                Understand your audience.
              </h1>
              <p className="mt-3 max-w-xl text-[13px] leading-6 text-[#78877d] sm:text-sm">
                A clearer picture of your website performance. Explore visitor
                activity, discover your strongest content and see how people
                find OWN YOUR MIND.
              </p>
            </div>

            <div className="relative flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-[#e6e7dd] bg-[#fafaf6] px-4 py-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#9aa198]">
                  Reporting period
                </p>
                <p className="mt-1 text-sm font-semibold text-[#304b3e]">
                  {data?.period || "Last 30 days"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRefreshKey((value) => value + 1)}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-5 py-3 text-[12px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(31,61,52,0.8)] transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-wait disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}>
                  <path d="M20 7v5h-5M4 17v-5h5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {loading ? "Refreshing..." : "Refresh Data"}
              </button>
            </div>
          </div>

          <div className="relative mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#edf0e9] pt-4">
            <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[#78877d]">
              <span className="h-2 w-2 rounded-full bg-[#6f9a86]" />
              Google Analytics 4
            </span>
            <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[#78877d]">
              <span className="h-2 w-2 rounded-full bg-[#d9a45f]" />
              Live report retrieval
            </span>
            {data?.generatedAt && (
              <span className="text-[11px] text-[#9aa198]">
                Updated {new Date(data.generatedAt).toLocaleString()}
              </span>
            )}
          </div>
        </section>

        {error && (
          <section className="rounded-[22px] border border-[#ecd7cf] bg-[#fff8f4] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8e8e1] text-[#a45d49]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path d="M12 9v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold text-[#914d3d]">
                  Analytics data could not be loaded
                </p>
                <p className="mt-1 text-sm leading-6 text-[#805d55]">{error}</p>
                <p className="mt-2 text-xs text-[#987d75]">
                  Check the server logs and GA4 property access. Your website content has not been affected.
                </p>
              </div>
            </div>
          </section>
        )}

        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <SectionHeading
              eyebrow="At a glance"
              title="Traffic Overview"
              description="Your website audience, in one place"
            />
            <span className="hidden rounded-full border border-[#e3e5da] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#7d897f] sm:inline-flex">
              Audience insights
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <MetricCard
                key={metric.key}
                title={metric.title}
                description={metric.description}
                icon={metric.icon}
                accent={metric.accent}
                value={summary?.[metric.key] ?? 0}
                loading={loading}
              />
            ))}
          </div>

          {data && !loading && (
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-[#e5e7dd] bg-[#f0f4ed] px-5 py-3">
              <span className="text-[11px] font-semibold text-[#62766a]">
                Total Sessions
              </span>
              <span className="font-serif text-lg font-bold text-[#1f3d34]">
                {formatNumber(summary?.sessions ?? 0)}
              </span>
              <span className="text-[10px] text-[#8b998e]">
                During this reporting period
              </span>
            </div>
          )}
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
          <article className="rounded-[24px] border border-[#e6e6dc] bg-white p-5 shadow-[0_10px_32px_-27px_rgba(31,61,52,0.35)] sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <SectionHeading
                eyebrow="Performance"
                title="Traffic Trends"
                description="Daily visitors compared with page views"
              />
              <span className="rounded-xl bg-[#f5f7f1] px-3 py-2 text-[10px] font-semibold text-[#6c806f]">
                Daily activity
              </span>
            </div>

            {trends.length > 0 ? (
              <>
                <div className="mt-6 flex flex-wrap gap-5 text-[11px] font-semibold text-[#68786e]">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#3f6b5a]" />
                    Visitors
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#d9a45f]" />
                    Page views
                  </span>
                </div>

                <div className="mt-5 flex h-[245px] items-end gap-1 overflow-x-auto border-b border-l border-[#edf0e9] bg-[linear-gradient(to_bottom,transparent_24.8%,#f0f2ec_25%,transparent_25.2%,transparent_49.8%,#f0f2ec_50%,transparent_50.2%,transparent_74.8%,#f0f2ec_75%,transparent_75.2%)] px-2 pb-2 sm:gap-2">
                  {trends.map((item) => (
                    <div
                      key={item.date}
                      className="flex h-full min-w-[13px] flex-1 flex-col items-center justify-end gap-1"
                      title={`${formatDate(item.date)} — Visitors: ${item.visitors}, Page views: ${item.pageViews}`}
                    >
                      <div className="flex h-full w-full items-end justify-center gap-[2px]">
                        <div
                          className="w-1/2 max-w-3 rounded-t-[4px] bg-[#3f6b5a] transition-all duration-300 hover:bg-[#1f3d34]"
                          style={{ height: `${Math.max(1, (item.visitors / maxTrendValue) * 100)}%` }}
                        />
                        <div
                          className="w-1/2 max-w-3 rounded-t-[4px] bg-[#d9a45f] transition-all duration-300 hover:bg-[#b9825a]"
                          style={{ height: `${Math.max(1, (item.pageViews / maxTrendValue) * 100)}%` }}
                        />
                      </div>
                      <span className="whitespace-nowrap text-[9px] text-[#89958c]">
                        {formatDate(item.date)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-6">
                <EmptyState
                  loading={loading}
                  loadingText="Loading traffic trends..."
                  emptyText="No traffic data yet"
                />
              </div>
            )}
          </article>

          <article className="rounded-[24px] border border-[#e6e6dc] bg-white p-5 shadow-[0_10px_32px_-27px_rgba(31,61,52,0.35)] sm:p-7">
            <SectionHeading
              eyebrow="Discovery"
              title="Traffic Sources"
              description="Where your audience discovers you"
            />

            <div className="mt-7 space-y-5">
              {sources.length > 0 ? (
                sources.map((source, index) => (
                  <div key={source.channel} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f5f5ef] font-serif text-sm font-bold text-[#6a806e]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[13px] font-semibold text-[#304b3e]">
                          {formatChannel(source.channel)}
                        </p>
                        <span className="shrink-0 text-xs font-bold tabular-nums text-[#65766b]">
                          {formatNumber(source.sessions)}
                        </span>
                      </div>
                      <div className="mt-2 h-[7px] overflow-hidden rounded-full bg-[#f0f1eb]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6f9a86] to-[#3f6b5a]"
                          style={{ width: `${(source.sessions / maxSourceValue) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  loading={loading}
                  loadingText="Loading traffic sources..."
                  emptyText="No traffic source data available"
                />
              )}
            </div>
          </article>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <article className="rounded-[24px] border border-[#e6e6dc] bg-white p-5 shadow-[0_10px_32px_-27px_rgba(31,61,52,0.35)] sm:p-7">
            <SectionHeading
              eyebrow="Content performance"
              title="Top Pages"
              description="The most visited pages on your website"
            />

            <div className="mt-7 space-y-5">
              {topPages.length > 0 ? (
                topPages.map((page, index) => (
                  <div key={page.path}>
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#f2f5ef] text-[10px] font-bold text-[#64806d]">
                        {index + 1}
                      </span>
                      <p
                        className="min-w-0 flex-1 truncate text-[12px] font-semibold text-[#304b3e]"
                        title={page.path}
                      >
                        {page.path}
                      </p>
                      <span className="shrink-0 text-xs font-bold tabular-nums text-[#69776e]">
                        {formatNumber(page.pageViews)}
                      </span>
                    </div>
                    <div className="ml-10 mt-2 h-[6px] overflow-hidden rounded-full bg-[#f0f1eb]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#9db6a2] to-[#3f6b5a]"
                        style={{ width: `${(page.pageViews / maxPageValue) * 100}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  loading={loading}
                  loadingText="Loading page reports..."
                  emptyText="No page-view data available"
                />
              )}
            </div>
          </article>

          <article className="rounded-[24px] border border-[#e6e6dc] bg-white p-5 shadow-[0_10px_32px_-27px_rgba(31,61,52,0.35)] sm:p-7">
            <SectionHeading
              eyebrow="Audience insights"
              title="Devices & Audience"
              description="How visitors access your website"
            />

            {devices.length > 0 ? (
              <div className="mt-6 flex flex-col items-center gap-7 sm:flex-row sm:items-center">
                <div
                  className="relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(${devices.map((item, index) => {
                      const previous = devices
                        .slice(0, index)
                        .reduce((sum, device) => sum + device.users, 0);
                      const start = totalDeviceUsers > 0 ? (previous / totalDeviceUsers) * 100 : 0;
                      const end = totalDeviceUsers > 0 ? ((previous + item.users) / totalDeviceUsers) * 100 : 0;
                      return `${deviceColors[index % deviceColors.length]} ${start}% ${end}%`;
                    }).join(", ")})`,
                  }}
                >
                  <div className="flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full bg-white shadow-inner">
                    <span className="font-serif text-[25px] font-bold text-[#1f3d34]">
                      {formatNumber(totalDeviceUsers)}
                    </span>
                    <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.13em] text-[#8b978d]">
                      Device users
                    </span>
                  </div>
                </div>

                <div className="w-full min-w-0 space-y-4">
                  {devices.map((item, index) => (
                    <div key={item.device} className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: deviceColors[index % deviceColors.length] }}
                        />
                        <span className="truncate text-[12px] font-semibold capitalize text-[#52665a]">
                          {item.device}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-xs font-bold tabular-nums text-[#304b3e]">
                          {formatNumber(item.users)}
                        </span>
                        <span className="w-10 text-right text-[10px] text-[#9aa39b]">
                          {totalDeviceUsers > 0
                            ? `${Math.round((item.users / totalDeviceUsers) * 100)}%`
                            : "0%"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <EmptyState
                  loading={loading}
                  loadingText="Loading device reports..."
                  emptyText="No device data available"
                />
              </div>
            )}
          </article>
        </section>

        <section className="relative overflow-hidden rounded-[25px] border border-[#dce7dc] bg-gradient-to-br from-[#edf4ed] via-[#eaf2ec] to-[#f5f0e5] p-6 sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-white/60 blur-3xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a744a]">
                Analytics status
              </p>
              <h2 className="mt-2 font-serif text-[23px] font-bold text-[#1f3d34]">
                {error
                  ? "Analytics needs attention"
                  : loading
                    ? "Retrieving your analytics"
                    : "Your website analytics"}
              </h2>
              <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[#687b6d]">
                {error
                  ? "The dashboard could not retrieve the GA4 report. Review the connection and server configuration before relying on these statistics."
                  : "These reports are retrieved from your connected Google Analytics 4 property. Figures reflect the reporting period shown above."}
              </p>
              {data?.generatedAt && (
                <p className="mt-3 text-[10px] text-[#879589]">
                  Report generated: {new Date(data.generatedAt).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/70 text-[#3f6b5a] shadow-sm">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-7 w-7">
                <path d="M3 3v18h18" strokeLinecap="round" />
                <path d="m7 14 4-4 4 4 6-7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </section>

        <p className="pb-2 text-center text-[10px] tracking-wide text-[#a0a99f]">
          OWN YOUR MIND · Website Analytics
        </p>
      </div>
    </div>
  );
}


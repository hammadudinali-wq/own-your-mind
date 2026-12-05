import { getSiteSettings } from "@/lib/settings";
import GoogleAnalyticsClient from "@/components/analytics/GoogleAnalyticsClient";

export default async function GoogleAnalytics() {
  const settings = await getSiteSettings();

  if (!settings.googleAnalyticsId) return null;

  return <GoogleAnalyticsClient measurementId={settings.googleAnalyticsId} />;
}
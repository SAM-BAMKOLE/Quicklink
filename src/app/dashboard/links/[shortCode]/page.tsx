import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  getLinkForUser,
  getLinkSummary,
  getClicksOverTime,
  getClicksByCountry,
  getClicksByDevice,
  getClicksByReferrer,
} from "@/lib/queries/analytics";
import { AnalyticsCharts } from "@/components/analytics/analytics-charts";

export default async function LinkAnalyticsPage({
  params,
}: {
  params: Promise<{ shortCode: string }>;
}) {
  const { shortCode } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) notFound();

  const linkRow = await getLinkForUser(shortCode, session.user.id);
  if (!linkRow) notFound(); // covers "doesn't exist" and "not yours" identically — no ownership leak

  const [summary, overTime, byCountry, byDevice, byReferrer] = await Promise.all([
    getLinkSummary(linkRow.id),
    getClicksOverTime(linkRow.id),
    getClicksByCountry(linkRow.id),
    getClicksByDevice(linkRow.id),
    getClicksByReferrer(linkRow.id),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold">/{linkRow.shortCode}</h1>
        <p className="text-sm text-muted-foreground truncate">{linkRow.originalUrl}</p>
      </div>

      <AnalyticsCharts
        summary={summary}
        overTime={overTime}
        byCountry={byCountry}
        byDevice={byDevice}
        byReferrer={byReferrer}
      />
    </div>
  );
}
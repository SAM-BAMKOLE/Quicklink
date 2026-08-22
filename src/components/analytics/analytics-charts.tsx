"use client";

import { Line, LineChart, Bar, BarChart, XAxis, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type Summary = { totalClicks: number; uniqueClicks: number; botClicks: number };
type OverTimePoint = { date: string; count: number };
type Breakdown = { count: number } & Record<string, unknown>;

const timeConfig = { count: { label: "Clicks", color: "var(--chart-1)" } } satisfies ChartConfig;
const barConfig = { count: { label: "Clicks", color: "var(--chart-2)" } } satisfies ChartConfig;

export function AnalyticsCharts({
  summary,
  overTime,
  byCountry,
  byDevice,
  byReferrer,
}: {
  summary: Summary;
  overTime: OverTimePoint[];
  byCountry: Breakdown[];
  byDevice: Breakdown[];
  byReferrer: Breakdown[];
}) {
  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-normal text-muted-foreground">Total clicks</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold tabular-nums">
            {summary.totalClicks}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-normal text-muted-foreground">Unique visitors</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold tabular-nums">
            {summary.uniqueClicks}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-normal text-muted-foreground">Bot clicks filtered</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold tabular-nums text-muted-foreground">
            {summary.botClicks}
          </CardContent>
        </Card>
      </div>

      {/* Clicks over time */}
      <Card>
        <CardHeader>
          <CardTitle>Clicks over time</CardTitle>
        </CardHeader>
        <CardContent>
          {overTime.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">No clicks yet</p>
          ) : (
            <ChartContainer config={timeConfig} className="h-[240px] w-full">
              <LineChart data={overTime}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="count" stroke="var(--color-count)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* By country */}
        <Card>
          <CardHeader>
            <CardTitle>Top countries</CardTitle>
          </CardHeader>
          <CardContent>
            {byCountry.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
            ) : (
              <ChartContainer config={barConfig} className="h-[200px] w-full">
                <BarChart data={byCountry} layout="vertical">
                  <XAxis type="number" hide />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={4} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* By device */}
        <Card>
          <CardHeader>
            <CardTitle>Devices</CardTitle>
          </CardHeader>
          <CardContent>
            {byDevice.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
            ) : (
              <ChartContainer config={barConfig} className="h-[200px] w-full">
                <BarChart data={byDevice}>
                  <XAxis dataKey="device" tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={4} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Referrers */}
      <Card>
        <CardHeader>
          <CardTitle>Top referrers</CardTitle>
        </CardHeader>
        <CardContent>
          {byReferrer.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No data yet</p>
          ) : (
            <ul className="space-y-2">
              {byReferrer.map((r) => (
                <li key={r.referrer as string} className="flex items-center justify-between text-sm">
                  <span className="truncate text-muted-foreground">{r.referrer as string}</span>
                  <span className="tabular-nums font-medium">{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
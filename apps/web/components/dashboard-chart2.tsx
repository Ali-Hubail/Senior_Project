"use client";

import { Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { api } from "@/trpc/client";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@repo/ui/components/chart";

const chartConfig = {
  totalTransaction: {
    label: "Total Transactions",
    color: "hsl(var(--chart-6))",
  },
} satisfies ChartConfig;

export default function DashboardChart() {
  const { data, isLoading, error } =
    api.expense.getMonthlyWithdrawal.useQuery();

  if (isLoading) {
    return <p className="text-center py-10">Loading stats…</p>;
  }
  if (error) {
    return (
      <p className="text-center py-10 text-red-600">
        Error loading stats: {error.message}
      </p>
    );
  }
  if (!data || data.length === 0) {
    return (
      <p className="text-center py-10 text-gray-600">No data available.</p>
    );
  }

  // Map your rows to full-date strings:
  const chartData = data.map((d) => {
    const dt = new Date(d.month);
    return {
      // e.g. "May 15, 2025"
      month: dt.toLocaleDateString("default", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      totalTransaction: Number(d.totalTransaction),
    };
  });

  return (
    <ChartContainer config={chartConfig}>
      <LineChart
        accessibilityLayer
        data={chartData}
        margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          // remove abbreviation—print full value
          tickFormatter={(v) => v as string}
          // rotate labels if needed to avoid overlap:
          angle={-45}
          textAnchor="end"
          height={60}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          // optional: format as currency
          // tickFormatter={(val) => `$${val}`}
        />
        <ChartTooltip
          cursor={{
            stroke: chartConfig.totalTransaction.color,
            strokeWidth: 2,
          }}
          content={<ChartTooltipContent hideLabel />}
        />
        <Line
          type="monotone"
          dataKey="totalTransaction"
          stroke="hsl(var(--chart-6))"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ChartContainer>
  );
}

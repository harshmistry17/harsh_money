"use client";

import * as React from "react";
import { XAxis, YAxis, CartesianGrid, Area, AreaChart } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bullet } from "@/components/ui/bullet";
import { createClient } from "@/lib/supabase/client";
import type { DailyTransactionData, Transaction } from "@/lib/types/transaction";
import { getCurrentUser } from "@/lib/auth";

type ChartDataPoint = {
  date: string;
  spendings: number;
  income: number;
  transfer: number;
};

type TimePeriod = "week" | "month" | "year";

const chartConfig = {
  spendings: {
    label: "Spendings",
    color: "var(--chart-1)",
  },
  income: {
    label: "Income",
    color: "var(--chart-2)",
  },
  transfer: {
    label: "Transfer",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

export default function DashboardChart() {
  const [activeTab, setActiveTab] = React.useState<TimePeriod>("week");
  const [chartData, setChartData] = React.useState<{
    week: ChartDataPoint[];
    month: ChartDataPoint[];
    year: ChartDataPoint[];
  }>({
    week: [],
    month: [],
    year: [],
  });
  const supabase = createClient();
  const user = getCurrentUser();

  React.useEffect(() => {
    if (user) {
      fetchTransactionData();
    }
  }, []);

  const fetchTransactionData = async () => {
    if (!user) return;

    // Fetch all daily transaction data
    const { data: dailyData, error } = await supabase
      .from("m_transaction")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: true });

    if (error || !dailyData) {
      return;
    }

    // Process data for different time periods
    const weekData = getLastNDays(dailyData, 7);
    const monthData = getLastNMonths(dailyData, 12);
    const yearData = getLastNYears(dailyData, 5);

    setChartData({
      week: weekData,
      month: monthData,
      year: yearData,
    });
  };

  const getLastNDays = (data: DailyTransactionData[], days: number): ChartDataPoint[] => {
    const now = new Date();
    const result: ChartDataPoint[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const dayData = data.find((d) => d.date === dateStr);
      const transactions = (dayData?.transaction_data as Transaction[]) || [];

      let spendings = 0;
      let income = 0;
      let transfer = 0;

      transactions.forEach((t) => {
        if (t.transaction_type === "spending") spendings += t.amount;
        if (t.transaction_type === "income") income += t.amount;
        if (t.transaction_type === "transfer") transfer += t.amount;
      });

      result.push({
        date: `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`,
        spendings,
        income,
        transfer,
      });
    }

    return result;
  };

  const getLastNMonths = (data: DailyTransactionData[], months: number): ChartDataPoint[] => {
    const now = new Date();
    const result: ChartDataPoint[] = [];

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1).toISOString().split("T")[0];
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0).toISOString().split("T")[0];

      const monthData = data.filter((d) => d.date >= monthStart && d.date <= monthEnd);

      let spendings = 0;
      let income = 0;
      let transfer = 0;

      monthData.forEach((day) => {
        const transactions = (day.transaction_data as Transaction[]) || [];
        transactions.forEach((t) => {
          if (t.transaction_type === "spending") spendings += t.amount;
          if (t.transaction_type === "income") income += t.amount;
          if (t.transaction_type === "transfer") transfer += t.amount;
        });
      });

      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      result.push({
        date: monthNames[date.getMonth()],
        spendings,
        income,
        transfer,
      });
    }

    return result;
  };

  const getLastNYears = (data: DailyTransactionData[], years: number): ChartDataPoint[] => {
    const now = new Date();
    const result: ChartDataPoint[] = [];

    for (let i = years - 1; i >= 0; i--) {
      const year = now.getFullYear() - i;
      const yearStart = `${year}-01-01`;
      const yearEnd = `${year}-12-31`;

      const yearData = data.filter((d) => d.date >= yearStart && d.date <= yearEnd);

      let spendings = 0;
      let income = 0;
      let transfer = 0;

      yearData.forEach((day) => {
        const transactions = (day.transaction_data as Transaction[]) || [];
        transactions.forEach((t) => {
          if (t.transaction_type === "spending") spendings += t.amount;
          if (t.transaction_type === "income") income += t.amount;
          if (t.transaction_type === "transfer") transfer += t.amount;
        });
      });

      result.push({
        date: year.toString(),
        spendings,
        income,
        transfer,
      });
    }

    return result;
  };

  const handleTabChange = (value: string) => {
    if (value === "week" || value === "month" || value === "year") {
      setActiveTab(value as TimePeriod);
    }
  };

  const formatYAxisValue = (value: number) => {
    if (value === 0) {
      return "";
    }

    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(0)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K`;
    }
    return value.toString();
  };

  const renderChart = (data: ChartDataPoint[]) => {
    return (
      <div className="bg-accent rounded-lg p-3">
        <ChartContainer className="md:aspect-[3/1] w-full" config={chartConfig}>
          <AreaChart
            accessibilityLayer
            data={data}
            margin={{
              left: -12,
              right: 12,
              top: 12,
              bottom: 12,
            }}
          >
            <defs>
              <linearGradient id="fillSpendings" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-spendings)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-spendings)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-income)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-income)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillTransfer" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-transfer)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-transfer)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              horizontal={false}
              strokeDasharray="8 8"
              strokeWidth={2}
              stroke="var(--muted-foreground)"
              opacity={0.3}
            />
            <XAxis
              dataKey="date"
              tickLine={false}
              tickMargin={12}
              strokeWidth={1.5}
              className="uppercase text-sm fill-muted-foreground"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={0}
              tickCount={6}
              className="text-sm fill-muted-foreground"
              tickFormatter={formatYAxisValue}
              domain={[0, "dataMax"]}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="dot"
                  className="min-w-[200px] px-4 py-3"
                />
              }
            />
            <Area
              dataKey="spendings"
              type="linear"
              fill="url(#fillSpendings)"
              fillOpacity={0.4}
              stroke="var(--color-spendings)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Area
              dataKey="income"
              type="linear"
              fill="url(#fillIncome)"
              fillOpacity={0.4}
              stroke="var(--color-income)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Area
              dataKey="transfer"
              type="linear"
              fill="url(#fillTransfer)"
              fillOpacity={0.4}
              stroke="var(--color-transfer)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ChartContainer>
      </div>
    );
  };

  return (
    <Tabs
      value={activeTab}
      onValueChange={handleTabChange}
      className="max-md:gap-4"
    >
      <div className="flex items-center justify-between mb-4 max-md:contents">
        <TabsList className="max-md:w-full">
          <TabsTrigger value="week">WEEK</TabsTrigger>
          <TabsTrigger value="month">MONTH</TabsTrigger>
          <TabsTrigger value="year">YEAR</TabsTrigger>
        </TabsList>
        <div className="flex items-center gap-6 max-md:order-1">
          {Object.entries(chartConfig).map(([key, value]) => (
            <ChartLegend key={key} label={value.label} color={value.color} />
          ))}
        </div>
      </div>
      <TabsContent value="week" className="space-y-4">
        {renderChart(chartData.week)}
      </TabsContent>
      <TabsContent value="month" className="space-y-4">
        {renderChart(chartData.month)}
      </TabsContent>
      <TabsContent value="year" className="space-y-4">
        {renderChart(chartData.year)}
      </TabsContent>
    </Tabs>
  );
}

export const ChartLegend = ({
  label,
  color,
}: {
  label: string;
  color: string;
}) => {
  return (
    <div className="flex items-center gap-2 uppercase">
      <Bullet style={{ backgroundColor: color }} className="rotate-45" />
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
    </div>
  );
};

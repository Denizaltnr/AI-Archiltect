"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { useLanguage } from "@/lib/language-context";

interface MonthlyProjection {
  month: number;
  mean: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
}

interface DistributionBucket {
  range_start: number;
  range_end: number;
  count: number;
  percentage: number;
}

const formatCurrency = (value: number) => {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
};

const tooltipStyle = {
  backgroundColor: "rgba(15, 15, 30, 0.95)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "12px",
  color: "#fff",
  boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
  padding: "12px 16px",
};

export function ProjectionChart({ data }: { data: MonthlyProjection[] }) {
  const { t } = useLanguage();

  return (
    <div className="glass-card-static rounded-2xl p-6">
      <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
        {t.charts.sixMonthProjection}
      </h3>
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="colorP90" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorP75" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorMean" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis
            dataKey="month"
            stroke="rgba(255,255,255,0.2)"
            tick={{ fontSize: 12 }}
            tickFormatter={(v) => `${t.charts.month[0]}${v}`}
          />
          <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fontSize: 12 }} tickFormatter={formatCurrency} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => formatCurrency(value)} labelFormatter={(label) => `${t.charts.month} ${label}`} />
          <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12 }} />
          <Area type="monotone" dataKey="p90" name={t.charts.p90} stroke="#3b82f6" fill="url(#colorP90)" strokeWidth={1.5} dot={false} />
          <Area type="monotone" dataKey="p75" name={t.charts.p75} stroke="#6366f1" fill="url(#colorP75)" strokeWidth={1.5} dot={false} />
          <Area type="monotone" dataKey="mean" name={t.charts.expected} stroke="#10b981" fill="url(#colorMean)" strokeWidth={2.5} dot={false} />
          <Area type="monotone" dataKey="p25" name={t.charts.p25} stroke="#f59e0b" fill="none" strokeWidth={1} strokeDasharray="6 4" dot={false} />
          <Area type="monotone" dataKey="p10" name={t.charts.p10} stroke="#ef4444" fill="none" strokeWidth={1} strokeDasharray="6 4" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DistributionChart({ data }: { data: DistributionBucket[] }) {
  const { t } = useLanguage();

  const chartData = data.map((d) => ({
    range: formatCurrency(d.range_start),
    count: d.count,
    percentage: d.percentage,
  }));

  return (
    <div className="glass-card-static rounded-2xl p-6">
      <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
        {t.charts.outcomeDistribution}
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.5} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="range" stroke="rgba(255,255,255,0.2)" tick={{ fontSize: 10 }} interval={Math.floor(chartData.length / 5)} />
          <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fontSize: 12 }} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value: number, name: string) => (name === "percentage" ? `${value}%` : value)} />
          <Bar dataKey="count" name={t.charts.simulations} fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

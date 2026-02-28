"use client";

import { useState, useEffect, useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { ChartDataPoint, ChartPeriod, ChartResponse } from "@/lib/types";

const PERIODS: { key: ChartPeriod; label: string }[] = [
  { key: "1d", label: "1D" },
  { key: "5d", label: "5D" },
  { key: "1mo", label: "1M" },
  { key: "6mo", label: "6M" },
  { key: "1y", label: "1Y" },
];

function formatTime(timestamp: number, period: ChartPeriod, locale: string): string {
  const date = new Date(timestamp * 1000);
  if (period === "1d") {
    return date.toLocaleTimeString(locale === "ko" ? "ko-KR" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  if (period === "5d") {
    return date.toLocaleDateString(locale === "ko" ? "ko-KR" : "en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  return date.toLocaleDateString(locale === "ko" ? "ko-KR" : "en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatAxisTime(timestamp: number, period: ChartPeriod): string {
  const date = new Date(timestamp * 1000);
  if (period === "1d") {
    return date.toLocaleTimeString("en-US", { hour: "numeric", hour12: true });
  }
  if (period === "5d") {
    return date.toLocaleDateString("en-US", { weekday: "short" });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatPrice(value: number): string {
  if (value >= 100) return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (value >= 1) return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  return value.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 6 });
}

interface PriceChartProps {
  symbol: string;
  currentPrice: number;
}

export default function PriceChart({ symbol, currentPrice }: PriceChartProps) {
  const locale = useLocale();
  const t = useTranslations("Price");
  const [period, setPeriod] = useState<ChartPeriod>("1d");
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [previousClose, setPreviousClose] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [hoverData, setHoverData] = useState<{ price: number; time: string } | null>(null);

  const fetchChart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/chart?symbol=${encodeURIComponent(symbol)}&period=${period}`);
      if (!res.ok) throw new Error("Failed");
      const data: ChartResponse = await res.json();
      setChartData(data.data);
      setPreviousClose(data.previousClose);
    } catch {
      setChartData([]);
    } finally {
      setLoading(false);
    }
  }, [symbol, period]);

  useEffect(() => {
    fetchChart();
  }, [fetchChart]);

  const priceForDisplay = hoverData?.price ?? currentPrice;
  const changeFromPrev = previousClose > 0 ? priceForDisplay - previousClose : 0;
  const changePercent = previousClose > 0 ? (changeFromPrev / previousClose) * 100 : 0;
  const isPositive = changeFromPrev >= 0;

  // Determine chart color based on overall trend
  const firstPrice = chartData.length > 0 ? chartData[0].close : 0;
  const lastPrice = chartData.length > 0 ? chartData[chartData.length - 1].close : 0;
  const trendPositive = lastPrice >= firstPrice;
  const chartColor = trendPositive ? "#16a34a" : "#dc2626";
  const chartFill = trendPositive ? "#16a34a" : "#dc2626";

  // Calculate Y domain with padding
  const prices = chartData.map((d) => d.close);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const padding = (maxPrice - minPrice) * 0.05 || 1;

  // Calculate tick count for X axis
  const xTickCount = period === "1d" ? 6 : period === "5d" ? 5 : 6;

  return (
    <div className="mt-4">
      {/* Period Selector */}
      <div className="flex items-center gap-1 mb-3">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
              period === p.key
                ? "bg-blue-600 text-white"
                : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Hover Price Display */}
      {hoverData && (
        <div className="mb-2">
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            ${formatPrice(hoverData.price)}
          </span>
          <span className="text-xs text-gray-400 ml-2">{hoverData.time}</span>
        </div>
      )}

      {/* Chart */}
      {loading ? (
        <div className="h-48 flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-sm text-gray-400">
          {t("noData")}
        </div>
      ) : (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 5, right: 5, left: 5, bottom: 0 }}
              onMouseMove={(state: Record<string, unknown>) => {
                const payload = state?.activePayload as Array<{ payload: ChartDataPoint }> | undefined;
                if (payload?.[0]) {
                  const point = payload[0].payload;
                  setHoverData({
                    price: point.close,
                    time: formatTime(point.timestamp, period, locale),
                  });
                }
              }}
              onMouseLeave={() => setHoverData(null)}
            >
              <defs>
                <linearGradient id={`gradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chartFill} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={chartFill} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="timestamp"
                tickFormatter={(ts) => formatAxisTime(ts, period)}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                tickCount={xTickCount}
                minTickGap={40}
              />
              <YAxis
                domain={[minPrice - padding, maxPrice + padding]}
                orientation="right"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#9ca3af" }}
                tickFormatter={(v) => formatPrice(v)}
                width={70}
              />
              <Tooltip content={() => null} />
              {previousClose > 0 && (
                <ReferenceLine
                  y={previousClose}
                  stroke="#9ca3af"
                  strokeDasharray="4 4"
                  strokeWidth={1}
                />
              )}
              <Area
                type="monotone"
                dataKey="close"
                stroke={chartColor}
                strokeWidth={1.5}
                fill={`url(#gradient-${symbol})`}
                dot={false}
                activeDot={{ r: 3, fill: chartColor, strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { ChartDataPoint, ChartPeriod, ChartResponse } from "@/lib/types";

const YAHOO_API = "https://query1.finance.yahoo.com/v8/finance/chart";

const PERIOD_CONFIG: Record<ChartPeriod, { range: string; interval: string }> = {
  "1d": { range: "1d", interval: "5m" },
  "5d": { range: "5d", interval: "15m" },
  "1mo": { range: "1mo", interval: "1h" },
  "6mo": { range: "6mo", interval: "1d" },
  "1y": { range: "1y", interval: "1d" },
};

// Simple in-memory cache
const chartCache = new Map<string, { data: ChartResponse; timestamp: number }>();
const CHART_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const symbol = searchParams.get("symbol");
  const period = (searchParams.get("period") || "1d") as ChartPeriod;

  if (!symbol) {
    return NextResponse.json({ error: "symbol is required" }, { status: 400 });
  }

  if (!PERIOD_CONFIG[period]) {
    return NextResponse.json({ error: "Invalid period" }, { status: 400 });
  }

  const cacheKey = `${symbol}:${period}`;
  const cached = chartCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CHART_CACHE_TTL) {
    return NextResponse.json(cached.data);
  }

  try {
    const { range, interval } = PERIOD_CONFIG[period];
    const url = `${YAHOO_API}/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`;

    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });

    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch chart data" }, { status: 502 });
    }

    const json = await res.json();
    const result = json?.chart?.result?.[0];
    if (!result) {
      return NextResponse.json({ error: "No chart data" }, { status: 404 });
    }

    const timestamps: number[] = result.timestamp || [];
    const closes: (number | null)[] = result.indicators?.quote?.[0]?.close || [];
    const previousClose = result.meta?.chartPreviousClose || 0;

    const data: ChartDataPoint[] = [];
    for (let i = 0; i < timestamps.length; i++) {
      if (closes[i] != null) {
        data.push({ timestamp: timestamps[i], close: closes[i] as number });
      }
    }

    const response: ChartResponse = {
      symbol,
      period,
      data,
      previousClose,
    };

    chartCache.set(cacheKey, { data: response, timestamp: Date.now() });

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch chart data", details: String(error) },
      { status: 500 }
    );
  }
}

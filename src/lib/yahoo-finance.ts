import { CommodityPrice } from "./types";
import { COMMODITIES, CACHE_TTL_MS } from "./constants";

const YAHOO_API = "https://query1.finance.yahoo.com/v8/finance/chart";

interface CacheEntry {
  data: Map<string, CommodityPrice>;
  exchangeRate: number | null;
  timestamp: number;
}

let cache: CacheEntry | null = null;

async function fetchChart(symbol: string): Promise<CommodityPrice | null> {
  try {
    const url = `${YAHOO_API}/${encodeURIComponent(symbol)}?interval=1d&range=5d`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 0 },
    });

    if (!res.ok) return null;

    const data = await res.json();
    const result = data?.chart?.result?.[0];
    if (!result) return null;

    const meta = result.meta;
    const quotes = result.indicators?.quote?.[0];
    const opens = quotes?.open ?? [];
    const latestOpen = opens[opens.length - 1] ?? 0;

    const price = meta.regularMarketPrice;
    const prevClose = meta.chartPreviousClose;
    const change = price - prevClose;
    const percentChange = prevClose !== 0 ? (change / prevClose) * 100 : 0;

    return {
      symbol: meta.symbol,
      name: meta.shortName || symbol,
      exchange: meta.fullExchangeName || meta.exchangeName || "",
      currency: meta.currency || "USD",
      timestamp: meta.regularMarketTime || 0,
      open: latestOpen,
      high: meta.regularMarketDayHigh || 0,
      low: meta.regularMarketDayLow || 0,
      close: price,
      previousClose: prevClose,
      change,
      percentChange,
      volume: meta.regularMarketVolume || 0,
      fiftyTwoWeekHigh: meta.fiftyTwoWeekHigh || 0,
      fiftyTwoWeekLow: meta.fiftyTwoWeekLow || 0,
    };
  } catch {
    return null;
  }
}

async function fetchExchangeRate(): Promise<number | null> {
  try {
    const url = `${YAHOO_API}/KRW=X?interval=1d&range=1d`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.chart?.result?.[0]?.meta?.regularMarketPrice ?? null;
  } catch {
    return null;
  }
}

export async function fetchAllPrices(): Promise<{
  prices: Map<string, CommodityPrice>;
  exchangeRate: number | null;
}> {
  // Check cache
  if (cache && Date.now() - cache.timestamp < CACHE_TTL_MS) {
    return { prices: cache.data, exchangeRate: cache.exchangeRate };
  }

  const results = new Map<string, CommodityPrice>();

  // Fetch all commodities + exchange rate in parallel
  const commodityPromises = COMMODITIES.map(async (commodity) => {
    const price = await fetchChart(commodity.symbol);
    if (price) {
      results.set(commodity.symbol, price);
    }
  });

  const ratePromise = fetchExchangeRate();

  await Promise.all(commodityPromises);
  const rate = await ratePromise;

  // Update cache
  cache = {
    data: results,
    exchangeRate: rate,
    timestamp: Date.now(),
  };

  return { prices: results, exchangeRate: rate };
}

export function getCacheStatus(): {
  cached: boolean;
  lastUpdated: string | null;
} {
  if (!cache) return { cached: false, lastUpdated: null };

  const age = Date.now() - cache.timestamp;
  return {
    cached: age < CACHE_TTL_MS,
    lastUpdated: new Date(cache.timestamp).toISOString(),
  };
}

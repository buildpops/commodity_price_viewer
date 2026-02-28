import { NextResponse } from "next/server";
import { fetchAllPrices, getCacheStatus } from "@/lib/yahoo-finance";
import { COMMODITIES } from "@/lib/constants";
import { PriceData, PricesResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { prices: priceMap, exchangeRate } = await fetchAllPrices();
    const cacheStatus = getCacheStatus();

    const data: PriceData[] = COMMODITIES.map((meta) => ({
      meta,
      price: priceMap.get(meta.symbol) ?? null,
      error: priceMap.has(meta.symbol) ? undefined : "Price unavailable",
    }));

    const response: PricesResponse = {
      data,
      exchangeRate,
      lastUpdated: cacheStatus.lastUpdated ?? new Date().toISOString(),
      cached: cacheStatus.cached,
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch prices", details: String(error) },
      { status: 500 }
    );
  }
}

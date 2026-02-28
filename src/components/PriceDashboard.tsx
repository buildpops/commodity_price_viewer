"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { PricesResponse, PriceData } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import CategorySection from "./CategorySection";

export default function PriceDashboard() {
  const t = useTranslations();
  const [data, setData] = useState<PricesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchPrices = useCallback(async () => {
    try {
      setError(false);
      const res = await fetch("/api/prices");
      if (!res.ok) throw new Error("Failed to fetch");
      const json: PricesResponse = await res.json();
      setData(json);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrices();
    // Refresh every 10 minutes
    const interval = setInterval(fetchPrices, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchPrices]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-500">{t("Price.loading")}</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-gray-500 mb-4">{t("Price.error")}</p>
          <button
            onClick={() => {
              setLoading(true);
              fetchPrices();
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t("Price.retry")}
          </button>
        </div>
      </div>
    );
  }

  const groupedData = Object.keys(CATEGORIES).reduce(
    (acc, category) => {
      acc[category as keyof typeof CATEGORIES] = data.data.filter(
        (item) => item.meta.category === category
      );
      return acc;
    },
    {} as Record<keyof typeof CATEGORIES, PriceData[]>
  );

  const lastUpdated = data.lastUpdated
    ? new Date(data.lastUpdated).toLocaleString()
    : "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Last Updated */}
      <div className="flex items-center justify-end mb-6">
        <span className="text-xs text-gray-400">
          {t("Header.lastUpdated")}: {lastUpdated}
        </span>
        <button
          onClick={() => {
            setLoading(true);
            fetchPrices();
          }}
          className="ml-3 p-1.5 text-gray-400 hover:text-blue-600 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title="Refresh"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </button>
      </div>

      {/* Category Sections */}
      {(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[]).map((category) => (
        <CategorySection
          key={category}
          category={category}
          items={groupedData[category]}
          exchangeRate={data.exchangeRate}
        />
      ))}
    </div>
  );
}

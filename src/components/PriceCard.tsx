"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { PriceData } from "@/lib/types";
import PriceChart from "./PriceChart";

function formatUsd(value: number): string {
  if (value >= 100) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (value >= 1) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  return value.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 6 });
}

function formatKrw(value: number): string {
  return Math.round(value).toLocaleString("ko-KR");
}

function formatChange(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}`;
}

function formatPercent(value: number): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

interface PriceCardProps {
  data: PriceData;
  exchangeRate: number | null;
}

export default function PriceCard({ data, exchangeRate }: PriceCardProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [expanded, setExpanded] = useState(false);
  const { meta, price } = data;

  const name = locale === "ko" ? meta.nameKo : meta.nameEn;
  const showKrw = locale === "ko" && exchangeRate != null;

  if (!price) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 opacity-60">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">{name}</h3>
          <span className="text-xs text-gray-400 uppercase">{meta.unit}</span>
        </div>
        <p className="text-sm text-gray-400">{t("Price.noData")}</p>
      </div>
    );
  }

  const isPositive = price.change >= 0;
  const changeColor = isPositive
    ? "text-green-600 dark:text-green-400"
    : "text-red-600 dark:text-red-400";
  const changeBg = isPositive
    ? "bg-green-50 dark:bg-green-950/30"
    : "bg-red-50 dark:bg-red-950/30";

  return (
    <div
      className={`bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 transition-all cursor-pointer ${
        expanded ? "shadow-lg col-span-1 md:col-span-2" : "hover:shadow-lg"
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{name}</h3>
          <span className="text-xs text-gray-400">{price.exchange}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 uppercase">{meta.unit}</span>
          <svg
            className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Price */}
      <div className="mb-3">
        <div className="text-2xl font-bold text-gray-900 dark:text-white">
          ${formatUsd(price.close)}
        </div>
        {showKrw && (
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            ₩{formatKrw(price.close * exchangeRate!)}
          </div>
        )}
        <div className={`flex items-center gap-2 mt-1 ${changeColor}`}>
          <span className={`inline-flex items-center px-2 py-0.5 text-sm font-medium rounded-md ${changeBg}`}>
            {isPositive ? "▲" : "▼"} {formatChange(price.change)}
          </span>
          <span className="text-sm font-medium">
            {formatPercent(price.percentChange)}
          </span>
        </div>
      </div>

      {/* Chart (expanded) */}
      {expanded && (
        <div onClick={(e) => e.stopPropagation()}>
          <PriceChart symbol={meta.symbol} currentPrice={price.close} />
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm border-t border-gray-100 dark:border-gray-800 pt-3">
        <div className="flex justify-between">
          <span className="text-gray-500">{t("Price.open")}</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">
            ${formatUsd(price.open)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t("Price.prevClose")}</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">
            ${formatUsd(price.previousClose)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t("Price.high")}</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">
            ${formatUsd(price.high)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">{t("Price.low")}</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">
            ${formatUsd(price.low)}
          </span>
        </div>
        {price.fiftyTwoWeekHigh > 0 && (
          <>
            <div className="flex justify-between">
              <span className="text-gray-500">{t("Price.weekHigh")}</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                ${formatUsd(price.fiftyTwoWeekHigh)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">{t("Price.weekLow")}</span>
              <span className="font-medium text-gray-700 dark:text-gray-300">
                ${formatUsd(price.fiftyTwoWeekLow)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

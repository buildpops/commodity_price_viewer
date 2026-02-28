"use client";

import { useTranslations } from "next-intl";
import { PriceData } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";
import PriceCard from "./PriceCard";

interface CategorySectionProps {
  category: keyof typeof CATEGORIES;
  items: PriceData[];
  exchangeRate: number | null;
}

export default function CategorySection({ category, items, exchangeRate }: CategorySectionProps) {
  const t = useTranslations("Categories");
  const categoryInfo = CATEGORIES[category];

  return (
    <section className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">{categoryInfo.icon}</span>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          {t(category)}
        </h2>
        <span className="text-sm text-gray-400 ml-1">({items.length})</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {items.map((item) => (
          <PriceCard key={item.meta.symbol} data={item} exchangeRate={exchangeRate} />
        ))}
      </div>
    </section>
  );
}

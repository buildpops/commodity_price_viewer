import { CommodityMeta } from "./types";

export const COMMODITIES: CommodityMeta[] = [
  // 귀금속 (Precious Metals)
  {
    symbol: "GC=F",
    nameKo: "금",
    nameEn: "Gold",
    unit: "oz",
    category: "precious",
  },
  {
    symbol: "SI=F",
    nameKo: "은",
    nameEn: "Silver",
    unit: "oz",
    category: "precious",
  },
  {
    symbol: "PL=F",
    nameKo: "백금",
    nameEn: "Platinum",
    unit: "oz",
    category: "precious",
  },
  {
    symbol: "PA=F",
    nameKo: "팔라듐",
    nameEn: "Palladium",
    unit: "oz",
    category: "precious",
  },
  // 산업금속 (Industrial Metals)
  {
    symbol: "HG=F",
    nameKo: "구리",
    nameEn: "Copper",
    unit: "lb",
    category: "industrial",
  },
  {
    symbol: "ALI=F",
    nameKo: "알루미늄",
    nameEn: "Aluminum",
    unit: "mt",
    category: "industrial",
  },
  // 에너지 (Energy)
  {
    symbol: "CL=F",
    nameKo: "원유 (WTI)",
    nameEn: "Crude Oil (WTI)",
    unit: "bbl",
    category: "energy",
  },
  {
    symbol: "NG=F",
    nameKo: "천연가스",
    nameEn: "Natural Gas",
    unit: "MMBtu",
    category: "energy",
  },
];

export const CATEGORIES = {
  precious: { nameKo: "귀금속", nameEn: "Precious Metals", icon: "✦" },
  industrial: { nameKo: "산업금속", nameEn: "Industrial Metals", icon: "⚙" },
  energy: { nameKo: "에너지", nameEn: "Energy", icon: "⚡" },
} as const;

export const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export interface CommodityMeta {
  symbol: string;
  nameKo: string;
  nameEn: string;
  unit: string;
  category: "precious" | "industrial" | "energy";
}

export interface CommodityPrice {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  previousClose: number;
  change: number;
  percentChange: number;
  volume: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
}

export interface PriceData {
  meta: CommodityMeta;
  price: CommodityPrice | null;
  error?: string;
}

export interface PricesResponse {
  data: PriceData[];
  exchangeRate: number | null;
  lastUpdated: string;
  cached: boolean;
}

export interface ChartDataPoint {
  timestamp: number;
  close: number;
}

export type ChartPeriod = "1d" | "5d" | "1mo" | "6mo" | "1y";

export interface ChartResponse {
  symbol: string;
  period: ChartPeriod;
  data: ChartDataPoint[];
  previousClose: number;
}

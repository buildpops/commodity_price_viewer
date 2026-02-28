import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { setRequestLocale, getMessages } from "next-intl/server";
import { Geist, Geist_Mono } from "next/font/google";
import { routing } from "@/i18n/routing";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isKo = locale === "ko";

  return {
    title: isKo ? "원자재 시세 - 실시간 금, 은, 구리 가격" : "Commodity Prices - Real-time Gold, Silver, Copper",
    description: isKo
      ? "금, 은, 백금, 팔라듐, 구리, 알루미늄, 니켈, 원유, 천연가스 등 주요 원자재의 실시간 시세 정보를 확인하세요."
      : "Check real-time prices for gold, silver, platinum, palladium, copper, aluminum, nickel, crude oil, and natural gas.",
    keywords: isKo
      ? "원자재 시세, 금 시세, 은 시세, 구리 시세, 원유 시세, 귀금속, 산업금속"
      : "commodity prices, gold price, silver price, copper price, crude oil, precious metals",
    openGraph: {
      title: isKo ? "원자재 시세" : "Commodity Prices",
      description: isKo
        ? "실시간 귀금속·산업금속·에너지 시세 정보"
        : "Real-time Precious Metals, Industrial Metals & Energy Prices",
      type: "website",
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 min-h-screen`}
      >
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

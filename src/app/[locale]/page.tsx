import { setRequestLocale } from "next-intl/server";
import Header from "@/components/Header";
import PriceDashboard from "@/components/PriceDashboard";
import Footer from "@/components/Footer";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <PriceDashboard />
      </main>
      <Footer />
    </div>
  );
}

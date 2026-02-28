import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <p className="text-xs text-gray-400 text-center">
          {t("disclaimer")}
        </p>
        <p className="text-xs text-gray-400 text-center mt-2">
          {t("copyright", { year })}
        </p>
      </div>
    </footer>
  );
}

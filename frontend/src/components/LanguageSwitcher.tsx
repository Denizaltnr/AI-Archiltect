"use client";

import { useLanguage } from "@/lib/language-context";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div className="flex items-center rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.03] backdrop-blur-sm">
      <button
        onClick={() => setLocale("en")}
        className={`px-4 py-2 text-sm font-medium transition-all duration-200 ${
          locale === "en"
            ? "bg-indigo-500/80 text-white shadow-inner"
            : "text-gray-500 hover:text-gray-300"
        }`}
      >
        English
      </button>
      <button
        onClick={() => setLocale("tr")}
        className={`px-4 py-2 text-sm font-medium transition-all duration-200 ${
          locale === "tr"
            ? "bg-indigo-500/80 text-white shadow-inner"
            : "text-gray-500 hover:text-gray-300"
        }`}
      >
        Türkçe
      </button>
    </div>
  );
}

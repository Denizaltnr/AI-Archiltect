"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import { useRouter, usePathname } from "next/navigation";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { locale, setLocale, t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (!user) return null;

  const navLinks = [
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/scenarios", label: t.nav.scenarios },
    { href: "/history", label: t.nav.history },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#050510]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-10">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="text-lg font-semibold tracking-tight text-white">{t.appName}</span>
            </Link>
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-white/[0.08] text-white"
                        : "text-gray-400 hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg overflow-hidden border border-white/[0.08] bg-white/[0.03]">
              <button
                onClick={() => setLocale("en")}
                className={`px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  locale === "en"
                    ? "bg-indigo-500/80 text-white"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLocale("tr")}
                className={`px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  locale === "tr"
                    ? "bg-indigo-500/80 text-white"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                TR
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <span className="text-gray-300 text-sm">{user.username}</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-500 hover:text-gray-300 p-2 rounded-lg hover:bg-white/[0.04] transition-all duration-200"
              title={t.nav.logout}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

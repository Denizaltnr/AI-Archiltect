"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import Navbar from "@/components/Navbar";
import { communityApi, historyApi, CommunityStats, HistoryEntry } from "@/lib/api";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [stats, setStats] = useState<CommunityStats | null>(null);
  const [recentHistory, setRecentHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      communityApi.stats().then((res) => setStats(res.data)).catch(() => {});
      historyApi.list().then((res) => setRecentHistory(res.data.slice(0, 5))).catch(() => {});
    }
  }, [user]);

  if (loading || !user) return null;

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

  const statCards = [
    { label: t.dashboard.totalUsers, value: stats?.total_users ?? 0, color: "#6366f1" },
    { label: t.dashboard.totalScenarios, value: stats?.total_scenarios ?? 0, color: "#10b981" },
    { label: t.dashboard.decisionsMade, value: stats?.total_decisions ?? 0, color: "#f59e0b" },
    { label: t.dashboard.avgRiskIndex, value: `${((stats?.avg_risk_index ?? 0) * 100).toFixed(1)}%`, color: "#ef4444" },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-10 animate-fade-in">
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {t.dashboard.welcomeBack} <span className="gradient-text">{user.username}</span>
          </h1>
          <p className="text-gray-500 mt-1.5 text-sm">{t.dashboard.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statCards.map((card, i) => (
            <div
              key={i}
              className={`glass-card rounded-2xl p-5 stat-card animate-fade-in stagger-${i + 1}`}
              style={{ "--stat-color": card.color } as React.CSSProperties}
            >
              <p className="text-gray-500 text-xs uppercase tracking-wider font-medium">{card.label}</p>
              <p className="text-2xl font-bold text-white mt-2 tracking-tight">{card.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <div className="glass-card-static rounded-2xl p-6 animate-fade-in">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              {t.dashboard.quickActions}
            </h2>
            <div className="space-y-3">
              <Link
                href="/scenarios"
                className="group block w-full p-5 rounded-xl bg-indigo-500/[0.06] border border-indigo-500/[0.1] hover:bg-indigo-500/[0.1] hover:border-indigo-500/[0.2] transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="16" />
                      <line x1="8" y1="12" x2="16" y2="12" />
                    </svg>
                  </div>
                  <div>
                    <span className="font-medium text-indigo-300 text-sm">{t.dashboard.startNewScenario}</span>
                    <p className="text-xs text-gray-500 mt-0.5">{t.dashboard.startNewScenarioDesc}</p>
                  </div>
                </div>
              </Link>
              <Link
                href="/history"
                className="group block w-full p-5 rounded-xl bg-purple-500/[0.06] border border-purple-500/[0.1] hover:bg-purple-500/[0.1] hover:border-purple-500/[0.2] transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                    </svg>
                  </div>
                  <div>
                    <span className="font-medium text-purple-300 text-sm">{t.dashboard.viewHistory}</span>
                    <p className="text-xs text-gray-500 mt-0.5">{t.dashboard.viewHistoryDesc}</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          <div className="glass-card-static rounded-2xl p-6 animate-fade-in">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {t.dashboard.recentDecisions}
            </h2>
            {recentHistory.length === 0 ? (
              <p className="text-gray-600 text-sm py-8 text-center">{t.dashboard.noDecisionsYet}</p>
            ) : (
              <div className="space-y-2.5">
                {recentHistory.map((entry) => (
                  <div
                    key={entry.decision.id}
                    className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-all duration-200 cursor-pointer"
                    onClick={() => router.push(`/simulate?id=${entry.decision.scenario_id}`)}
                  >
                    <p className="text-white text-sm truncate font-medium">{entry.decision.decision_text}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[11px] text-gray-500 bg-white/[0.04] px-2 py-0.5 rounded-md">
                        {t.dashboard.step} {entry.decision.step_number}
                      </span>
                      {entry.simulation && (
                        <>
                          <span className="text-[11px] text-emerald-400">
                            {t.dashboard.ev}: {formatCurrency(entry.simulation.expected_value)}
                          </span>
                          <span className="text-[11px] text-amber-400">
                            {t.dashboard.risk}: {(entry.simulation.risk_index * 100).toFixed(1)}%
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {stats && stats.recent_decisions.length > 0 && (
          <div className="glass-card-static rounded-2xl p-6 animate-fade-in">
            <h2 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              {t.dashboard.communityActivity}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider font-medium mb-2">{t.dashboard.mostPopularCategory}</p>
                <p className="text-white font-semibold capitalize">{stats.most_popular_category.replace("_", " ")}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase tracking-wider font-medium mb-2">{t.dashboard.recentCommunityDecisions}</p>
                <div className="space-y-1.5">
                  {stats.recent_decisions.map((d, i) => (
                    <p key={i} className="text-gray-400 text-sm truncate">{d.decision_text}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

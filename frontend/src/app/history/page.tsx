"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import Navbar from "@/components/Navbar";
import { historyApi, HistoryEntry } from "@/lib/api";

export default function HistoryPage() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      historyApi.list().then((r) => setHistory(r.data)).catch(() => {}).finally(() => setLoadingHistory(false));
    }
  }, [user]);

  if (loading || !user) return null;

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getRiskColor = (ri: number) => {
    if (ri < 0.3) return "text-emerald-400";
    if (ri < 0.6) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl font-bold text-white tracking-tight">{t.history.title}</h1>
          <p className="text-gray-500 mt-1 text-sm">{t.history.subtitle}</p>
        </div>

        {loadingHistory ? (
          <div className="text-center text-gray-500 py-20 animate-pulse">{t.history.loadingHistory}</div>
        ) : history.length === 0 ? (
          <div className="glass-card-static rounded-2xl p-16 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center mx-auto mb-5">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
            <p className="text-gray-400 text-base font-medium">{t.history.noDecisions}</p>
            <p className="text-gray-600 text-sm mt-2">{t.history.noDecisionsHint}</p>
            <button
              onClick={() => router.push("/scenarios")}
              className="mt-5 px-6 py-3 rounded-xl text-white font-semibold btn-primary text-sm"
            >
              {t.history.browseScenarios}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((entry, i) => (
              <div
                key={entry.decision.id}
                className={`glass-card rounded-2xl p-5 cursor-pointer animate-fade-in stagger-${Math.min(i + 1, 4)}`}
                onClick={() => router.push(`/simulate?id=${entry.decision.scenario_id}`)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm">{entry.decision.decision_text}</p>
                    <div className="flex items-center gap-2.5 mt-2 flex-wrap">
                      <span className="text-[11px] text-gray-500 bg-white/[0.04] px-2 py-0.5 rounded-md">
                        {t.dashboard.step} {entry.decision.step_number}
                      </span>
                      <span className="text-[11px] text-gray-500 capitalize">
                        {entry.decision.decision_type.replace("_", " ")}
                      </span>
                      <span className="text-[11px] text-gray-600">{formatDate(entry.decision.created_at)}</span>
                    </div>
                  </div>
                  {entry.simulation && (
                    <div className="flex items-center gap-5 flex-shrink-0">
                      <div className="text-right">
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">{t.simulate.expectedValue}</p>
                        <p className="text-emerald-400 font-semibold text-sm mt-0.5">{formatCurrency(entry.simulation.expected_value)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">{t.dashboard.risk}</p>
                        <p className={`font-semibold text-sm mt-0.5 ${getRiskColor(entry.simulation.risk_index)}`}>
                          {(entry.simulation.risk_index * 100).toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-right hidden md:block">
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">{t.history.range}</p>
                        <p className="text-gray-400 text-xs mt-0.5">
                          {formatCurrency(entry.simulation.worst_case)} - {formatCurrency(entry.simulation.best_case)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {entry.simulation && (
                  <div className="mt-4 pt-3.5 border-t border-white/[0.04]">
                    <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">{entry.simulation.ai_projection}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

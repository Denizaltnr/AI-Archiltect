"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import Navbar from "@/components/Navbar";
import RiskMeter from "@/components/RiskMeter";
import { ProjectionChart, DistributionChart } from "@/components/SimulationChart";
import ComparisonView from "@/components/ComparisonView";
import {
  scenarioApi,
  simulateApi,
  historyApi,
  Scenario,
  SimulationResult,
  HistoryEntry,
} from "@/lib/api";

function SimulateContent() {
  const { user, loading: authLoading } = useAuth();
  const { locale, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const scenarioId = searchParams.get("id");

  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [decisionText, setDecisionText] = useState("");
  const [decisionType, setDecisionType] = useState("strategic");
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && scenarioId) {
      scenarioApi.get(parseInt(scenarioId)).then((r) => setScenario(r.data)).catch(() => router.replace("/scenarios"));
      historyApi.byScenario(parseInt(scenarioId)).then((r) => setHistory(r.data)).catch(() => {});
    }
  }, [user, scenarioId, router]);

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scenario) return;
    setError("");
    setSimulating(true);
    try {
      const res = await simulateApi.run({
        scenario_id: scenario.id,
        decision_text: decisionText,
        decision_type: decisionType,
        locale: locale,
      });
      setResult(res.data);
      setDecisionText("");
      historyApi.byScenario(scenario.id).then((r) => setHistory(r.data)).catch(() => {});
    } catch {
      setError(t.simulate.simulationFailed);
    } finally {
      setSimulating(false);
    }
  };

  if (authLoading || !user) return null;

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

  const metricCards = result
    ? [
        { label: t.simulate.expectedValue, value: formatCurrency(result.expected_value), color: "text-emerald-400" },
        { label: t.simulate.bestCase, value: formatCurrency(result.best_case), color: "text-blue-400" },
        { label: t.simulate.worstCase, value: formatCurrency(result.worst_case), color: "text-red-400" },
        { label: t.simulate.median, value: formatCurrency(result.median_outcome), color: "text-purple-400" },
      ]
    : [];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!scenario ? (
          <div className="text-center text-gray-500 py-20 animate-pulse">{t.simulate.loadingScenario}</div>
        ) : (
          <>
            <div className="mb-8 animate-fade-in">
              <h1 className="text-2xl font-bold text-white tracking-tight">{scenario.title}</h1>
              <p className="text-gray-500 mt-1.5 text-sm leading-relaxed max-w-3xl">{scenario.description}</p>
              <div className="flex gap-4 mt-3">
                {[
                  { label: t.simulate.capital, value: formatCurrency(scenario.initial_capital) },
                  { label: t.simulate.baseRisk, value: `${(scenario.initial_risk * 100).toFixed(0)}%` },
                  { label: t.simulate.decisions, value: history.length },
                ].map((item, i) => (
                  <span key={i} className="text-xs bg-white/[0.04] px-3 py-1.5 rounded-lg text-gray-400 border border-white/[0.04]">
                    {item.label}: <span className="text-white font-medium">{item.value}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <form
                  onSubmit={handleSimulate}
                  className="glass-card-static rounded-2xl p-6 sticky top-24 animate-fade-in"
                >
                  <h2 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                    {t.simulate.makeDecision}
                  </h2>

                  {error && (
                    <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                      {error}
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider font-medium">
                      {t.simulate.decisionType}
                    </label>
                    <select
                      value={decisionType}
                      onChange={(e) => setDecisionType(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-white input-field text-sm"
                    >
                      <option value="strategic">{t.simulate.decisionTypes.strategic}</option>
                      <option value="aggressive_invest">{t.simulate.decisionTypes.aggressive_invest}</option>
                      <option value="conservative_invest">{t.simulate.decisionTypes.conservative_invest}</option>
                      <option value="expand_market">{t.simulate.decisionTypes.expand_market}</option>
                      <option value="reduce_costs">{t.simulate.decisionTypes.reduce_costs}</option>
                      <option value="diversify">{t.simulate.decisionTypes.diversify}</option>
                      <option value="leverage">{t.simulate.decisionTypes.leverage}</option>
                      <option value="hold">{t.simulate.decisionTypes.hold}</option>
                    </select>
                  </div>

                  <div className="mb-5">
                    <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider font-medium">
                      {t.simulate.yourDecision}
                    </label>
                    <textarea
                      value={decisionText}
                      onChange={(e) => setDecisionText(e.target.value)}
                      required
                      rows={4}
                      placeholder={t.simulate.decisionPlaceholder}
                      className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 input-field resize-none text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={simulating || !decisionText.trim()}
                    className="w-full py-3.5 text-white font-semibold rounded-xl btn-primary text-sm tracking-wide"
                  >
                    {simulating ? t.simulate.runningSimulation : t.simulate.simulateDecision}
                  </button>

                  {simulating && (
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                      <p className="text-gray-500 text-xs">{t.simulate.runningMonteCarlo}</p>
                    </div>
                  )}
                </form>
              </div>

              <div className="lg:col-span-2 space-y-6">
                {result && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 animate-fade-in">
                      {metricCards.map((card, i) => (
                        <div key={i} className={`glass-card-static rounded-2xl p-4 stagger-${i + 1}`}>
                          <p className="text-gray-500 text-[10px] uppercase tracking-wider font-medium">{card.label}</p>
                          <p className={`text-lg font-bold mt-1.5 tracking-tight ${card.color}`}>{card.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="glass-card-static rounded-2xl p-6 flex justify-center animate-fade-in">
                      <RiskMeter riskIndex={result.risk_index} size="lg" />
                    </div>

                    <div className="animate-fade-in">
                      <ProjectionChart data={result.monthly_projections} />
                    </div>
                    <div className="animate-fade-in">
                      <DistributionChart data={result.distribution} />
                    </div>

                    <div className="glass-card-static rounded-2xl p-6 animate-fade-in">
                      <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                        {t.simulate.aiAnalysis}
                      </h3>
                      <div className="space-y-5">
                        <div className="p-4 rounded-xl bg-indigo-500/[0.04] border border-indigo-500/[0.08]">
                          <h4 className="text-xs font-semibold text-indigo-400 mb-2 uppercase tracking-wider">{t.simulate.sixMonthProjection}</h4>
                          <p className="text-gray-300 text-sm leading-relaxed">{result.ai_projection}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-amber-500/[0.04] border border-amber-500/[0.08]">
                          <h4 className="text-xs font-semibold text-amber-400 mb-2 uppercase tracking-wider">{t.simulate.riskAssessment}</h4>
                          <p className="text-gray-300 text-sm leading-relaxed">{result.ai_risk_explanation}</p>
                        </div>
                        <div className="p-4 rounded-xl bg-emerald-500/[0.04] border border-emerald-500/[0.08]">
                          <h4 className="text-xs font-semibold text-emerald-400 mb-2 uppercase tracking-wider">{t.simulate.strategicAdvice}</h4>
                          <p className="text-gray-300 text-sm leading-relaxed">{result.ai_advice}</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {history.length > 1 && <ComparisonView entries={history} />}

                {!result && history.length === 0 && (
                  <div className="glass-card-static rounded-2xl p-16 text-center animate-fade-in">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-5">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2L2 7l10 5 10-5-10-5z" />
                        <path d="M2 17l10 5 10-5" />
                        <path d="M2 12l10 5 10-5" />
                      </svg>
                    </div>
                    <p className="text-gray-400 text-base font-medium">{t.simulate.firstDecisionPrompt}</p>
                    <p className="text-gray-600 text-sm mt-2">{t.simulate.firstDecisionHint}</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function SimulatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-500 animate-pulse">Loading...</div>}>
      <SimulateContent />
    </Suspense>
  );
}

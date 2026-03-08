"use client";

import { HistoryEntry } from "@/lib/api";
import { useLanguage } from "@/lib/language-context";
import RiskMeter from "./RiskMeter";

interface ComparisonViewProps {
  entries: HistoryEntry[];
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

export default function ComparisonView({ entries }: ComparisonViewProps) {
  const { t } = useLanguage();
  const withSimulation = entries.filter((e) => e.simulation);

  if (withSimulation.length < 2) {
    return (
      <div className="glass-card-static rounded-2xl p-8 text-center text-gray-500">
        {t.comparison.minDecisions}
      </div>
    );
  }

  return (
    <div className="glass-card-static rounded-2xl p-6">
      <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        {t.comparison.title}
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="pb-4 text-gray-500 font-medium text-xs uppercase tracking-wider">{t.comparison.metric}</th>
              {withSimulation.map((entry, i) => (
                <th key={i} className="pb-4 text-gray-500 font-medium text-xs uppercase tracking-wider px-4">
                  {t.comparison.decision} {entry.decision.step_number}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-gray-300">
            <tr className="border-b border-white/[0.04]">
              <td className="py-4 font-medium text-gray-400">{t.comparison.decision}</td>
              {withSimulation.map((entry, i) => (
                <td key={i} className="py-4 px-4 max-w-[200px] truncate text-white">
                  {entry.decision.decision_text}
                </td>
              ))}
            </tr>
            <tr className="border-b border-white/[0.04]">
              <td className="py-4 font-medium text-gray-400">{t.comparison.expectedValue}</td>
              {withSimulation.map((entry, i) => (
                <td key={i} className="py-4 px-4 text-emerald-400 font-semibold">
                  {formatCurrency(entry.simulation!.expected_value)}
                </td>
              ))}
            </tr>
            <tr className="border-b border-white/[0.04]">
              <td className="py-4 font-medium text-gray-400">{t.comparison.bestCase}</td>
              {withSimulation.map((entry, i) => (
                <td key={i} className="py-4 px-4 text-blue-400">
                  {formatCurrency(entry.simulation!.best_case)}
                </td>
              ))}
            </tr>
            <tr className="border-b border-white/[0.04]">
              <td className="py-4 font-medium text-gray-400">{t.comparison.worstCase}</td>
              {withSimulation.map((entry, i) => (
                <td key={i} className="py-4 px-4 text-red-400">
                  {formatCurrency(entry.simulation!.worst_case)}
                </td>
              ))}
            </tr>
            <tr className="border-b border-white/[0.04]">
              <td className="py-4 font-medium text-gray-400">{t.comparison.riskIndex}</td>
              {withSimulation.map((entry, i) => (
                <td key={i} className="py-4 px-4">
                  <RiskMeter riskIndex={entry.simulation!.risk_index} size="sm" />
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 font-medium text-gray-400">{t.comparison.median}</td>
              {withSimulation.map((entry, i) => (
                <td key={i} className="py-4 px-4 text-purple-400 font-semibold">
                  {formatCurrency(entry.simulation!.median_outcome)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

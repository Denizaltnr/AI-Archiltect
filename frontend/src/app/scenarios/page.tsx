"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/language-context";
import Navbar from "@/components/Navbar";
import { scenarioApi, Scenario, PresetScenario } from "@/lib/api";

export default function ScenariosPage() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [presets, setPresets] = useState<PresetScenario[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("general");
  const [initialCapital, setInitialCapital] = useState("100000");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      scenarioApi.list().then((r) => setScenarios(r.data)).catch(() => {});
      scenarioApi.presets().then((r) => setPresets(r.data)).catch(() => {});
    }
  }, [user]);

  const handleCreateFromPreset = async (preset: PresetScenario) => {
    setCreating(true);
    try {
      const res = await scenarioApi.create({
        title: preset.title,
        description: preset.description,
        category: preset.category,
        initial_capital: preset.initial_capital,
        initial_risk: preset.initial_risk,
      });
      router.push(`/simulate?id=${res.data.id}`);
    } catch {
      alert(t.scenarios.failedToCreate);
    } finally {
      setCreating(false);
    }
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await scenarioApi.create({
        title,
        description,
        category,
        initial_capital: parseFloat(initialCapital) || 100000,
      });
      router.push(`/simulate?id=${res.data.id}`);
    } catch {
      alert(t.scenarios.failedToCreate);
    } finally {
      setCreating(false);
    }
  };

  if (loading || !user) return null;

  const categoryIcons: Record<string, string> = {
    investment: "#10b981",
    real_estate: "#3b82f6",
    business: "#a855f7",
    strategy: "#f59e0b",
    product: "#ec4899",
    general: "#6b7280",
  };

  const getCategoryLabel = (cat: string) => {
    const key = cat as keyof typeof t.scenarios.categories;
    return t.scenarios.categories[key] || cat;
  };

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">{t.scenarios.title}</h1>
            <p className="text-gray-500 mt-1 text-sm">{t.scenarios.subtitle}</p>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              showCreate
                ? "bg-white/[0.06] border border-white/[0.1] text-gray-300 hover:bg-white/[0.08]"
                : "btn-primary text-white"
            }`}
          >
            {showCreate ? t.scenarios.cancel : t.scenarios.createCustom}
          </button>
        </div>

        {showCreate && (
          <form
            onSubmit={handleCreateCustom}
            className="glass-card-static rounded-2xl p-6 mb-8 animate-slide-up"
          >
            <h2 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
              {t.scenarios.createCustomTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider font-medium">{t.scenarios.titleLabel}</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-4 py-3 rounded-xl text-white input-field" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider font-medium">{t.scenarios.category}</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-3 rounded-xl text-white input-field">
                  <option value="general">{t.scenarios.categories.general}</option>
                  <option value="investment">{t.scenarios.categories.investment}</option>
                  <option value="real_estate">{t.scenarios.categories.real_estate}</option>
                  <option value="business">{t.scenarios.categories.business}</option>
                  <option value="strategy">{t.scenarios.categories.strategy}</option>
                  <option value="product">{t.scenarios.categories.product}</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider font-medium">{t.scenarios.description}</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={3} className="w-full px-4 py-3 rounded-xl text-white input-field resize-none" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-2 uppercase tracking-wider font-medium">{t.scenarios.initialCapital}</label>
                <input type="number" value={initialCapital} onChange={(e) => setInitialCapital(e.target.value)} min="0" className="w-full px-4 py-3 rounded-xl text-white input-field" />
              </div>
            </div>
            <button type="submit" disabled={creating} className="mt-5 px-6 py-3 rounded-xl text-white font-semibold btn-primary text-sm">
              {creating ? t.scenarios.creating : t.scenarios.createAndStart}
            </button>
          </form>
        )}

        <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">{t.scenarios.presetScenarios}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {presets.map((preset, i) => (
            <div
              key={i}
              className={`glass-card rounded-2xl p-6 animate-fade-in stagger-${Math.min(i + 1, 4)}`}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-white font-semibold text-sm leading-snug pr-2">{preset.title}</h3>
                <span
                  className="px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap"
                  style={{
                    color: categoryIcons[preset.category] || categoryIcons.general,
                    background: `${categoryIcons[preset.category] || categoryIcons.general}15`,
                  }}
                >
                  {getCategoryLabel(preset.category)}
                </span>
              </div>
              <p className="text-gray-500 text-xs leading-relaxed mb-5 line-clamp-3">{preset.description}</p>
              <div className="flex items-center justify-between pt-3 border-t border-white/[0.04]">
                <span className="text-gray-600 text-xs font-medium">{formatCurrency(preset.initial_capital)}</span>
                <button
                  onClick={() => handleCreateFromPreset(preset)}
                  disabled={creating}
                  className="px-4 py-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 text-xs font-semibold transition-all duration-200"
                >
                  {t.scenarios.start}
                </button>
              </div>
            </div>
          ))}
        </div>

        {scenarios.length > 0 && (
          <>
            <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider">{t.scenarios.yourScenarios}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scenarios.map((s) => (
                <div
                  key={s.id}
                  className="glass-card rounded-2xl p-6 cursor-pointer"
                  onClick={() => router.push(`/simulate?id=${s.id}`)}
                >
                  <h3 className="text-white font-semibold text-sm mb-2">{s.title}</h3>
                  <p className="text-gray-500 text-xs leading-relaxed mb-4 line-clamp-2">{s.description}</p>
                  <div className="flex items-center justify-between">
                    <span
                      className="px-2.5 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        color: categoryIcons[s.category] || categoryIcons.general,
                        background: `${categoryIcons[s.category] || categoryIcons.general}15`,
                      }}
                    >
                      {getCategoryLabel(s.category)}
                    </span>
                    <span className="text-gray-600 text-xs font-medium">{formatCurrency(s.initial_capital)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

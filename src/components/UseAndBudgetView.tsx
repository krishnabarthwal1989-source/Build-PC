import React, { useState } from 'react';
import {
  ArrowRight,
  AudioWaveform,
  Box,
  BrainCircuit,
  Briefcase,
  Camera,
  CandlestickChart,
  Check,
  Clapperboard,
  Code2,
  Compass,
  Crosshair,
  Gamepad2,
  GraduationCap,
  HardDrive,
  Home,
  Layers,
  MonitorPlay,
  Palette,
  Radio,
  RefreshCw,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  BuildPreferences,
  ComponentSlotKey,
  GeneratedBuild,
  LanguageCode,
  OverBudgetAlertState,
  SponsorBannerRecord,
} from '../types/pc.ts';
import { USE_CASE_PROFILES } from '../data/useCases.ts';
import { BUDGET_PRESETS_INR, DEFAULT_PREFERENCES } from '../data/hardwareCatalog.ts';
import { formatINR, pickBilingualText, UI_TRANSLATIONS } from '../data/i18n.ts';
import { SponsorBannerSlot } from './SponsorBannerSlot.tsx';
import { OverBudgetGuardBanner } from './OverBudgetGuardBanner.tsx';

interface UseAndBudgetViewProps {
  language: LanguageCode;
  preferences: BuildPreferences;
  build: GeneratedBuild;
  topSponsorBanner?: SponsorBannerRecord | null;
  overBudgetAlert: OverBudgetAlertState | null;
  onIncreaseBudgetForOverrun: () => void;
  onAutoAdjustForOverrun: () => void;
  onDismissOverBudget: () => void;
  onUpdatePreferences: (patch: Partial<BuildPreferences>, guardedLabel?: string) => void;
  onResetPreferences: () => void;
  onRefreshBuild: () => void;
  onGoToBuild: () => void;
  onShow10ComponentsToShopkeeper: () => void;
  onAskBuddy: (initialQuestion?: string) => void;
  highlightSummaryCard?: boolean;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Crosshair: <Crosshair className="w-5 h-5" strokeWidth={1.9} />,
  Gamepad2: <Gamepad2 className="w-5 h-5" strokeWidth={1.9} />,
  MonitorPlay: <MonitorPlay className="w-5 h-5" strokeWidth={1.9} />,
  Clapperboard: <Clapperboard className="w-5 h-5" strokeWidth={1.9} />,
  Box: <Box className="w-5 h-5" strokeWidth={1.9} />,
  BrainCircuit: <BrainCircuit className="w-5 h-5" strokeWidth={1.9} />,
  Code2: <Code2 className="w-5 h-5" strokeWidth={1.9} />,
  CandlestickChart: <CandlestickChart className="w-5 h-5" strokeWidth={1.9} />,
  Radio: <Radio className="w-5 h-5" strokeWidth={1.9} />,
  Compass: <Compass className="w-5 h-5" strokeWidth={1.9} />,
  Palette: <Palette className="w-5 h-5" strokeWidth={1.9} />,
  AudioWaveform: <AudioWaveform className="w-5 h-5" strokeWidth={1.9} />,
  Briefcase: <Briefcase className="w-5 h-5" strokeWidth={1.9} />,
  GraduationCap: <GraduationCap className="w-5 h-5" strokeWidth={1.9} />,
  HardDrive: <HardDrive className="w-5 h-5" strokeWidth={1.9} />,
  Home: <Home className="w-5 h-5" strokeWidth={1.9} />,
  Camera: <Camera className="w-5 h-5" strokeWidth={1.9} />,
  Layers: <Layers className="w-5 h-5" strokeWidth={1.9} />,
};

const OWNED_PART_OPTIONS: Array<{ slot: ComponentSlotKey; label: string }> = [
  { slot: 'peripherals', label: 'Monitor / Peripherals / UPS' },
  { slot: 'cabinet', label: 'PC Cabinet' },
  { slot: 'primarySsd', label: 'Primary NVMe SSD' },
  { slot: 'gpu', label: 'Graphics Card (GPU)' },
  { slot: 'psu', label: 'Power Supply (PSU)' },
  { slot: 'ram', label: 'RAM Kit' },
];

export const UseAndBudgetView: React.FC<UseAndBudgetViewProps> = ({
  language,
  preferences,
  build,
  topSponsorBanner,
  overBudgetAlert,
  onIncreaseBudgetForOverrun,
  onAutoAdjustForOverrun,
  onDismissOverBudget,
  onUpdatePreferences,
  onResetPreferences,
  onRefreshBuild,
  onGoToBuild,
  onShow10ComponentsToShopkeeper,
  highlightSummaryCard = false,
}) => {
  const t = UI_TRANSLATIONS[language];
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Gaming' | 'Creator' | 'Tech & AI' | 'Work & Home'>('All');
  const [showAdvancedToggles, setShowAdvancedToggles] = useState(true);
  const [doneBtn, setDoneBtn] = useState<'refresh' | 'reset' | null>(null);

  const selectedUseCaseIds =
    Array.isArray(preferences.useCaseIds) && preferences.useCaseIds.length > 0
      ? preferences.useCaseIds
      : [preferences.useCaseId || 'aaa_gaming'];

  const filteredUseCases =
    categoryFilter === 'All'
      ? USE_CASE_PROFILES
      : USE_CASE_PROFILES.filter((u) => u.category === categoryFilter);

  const toggleUseCase = (id: string) => {
    const exists = selectedUseCaseIds.includes(id);
    let nextIds: string[];
    if (exists) {
      nextIds = selectedUseCaseIds.length > 1 ? selectedUseCaseIds.filter((x) => x !== id) : selectedUseCaseIds;
    } else {
      nextIds = [...selectedUseCaseIds, id];
    }

    const profiles = nextIds
      .map((uid) => USE_CASE_PROFILES.find((u) => u.id === uid))
      .filter((u): u is NonNullable<typeof u> => Boolean(u));
    const maxRam = Math.max(...profiles.map((p) => p.ramRecommendedGb), 16) as 16 | 32 | 64 | 128;
    const needsUps = profiles.some((p) => p.id === 'stock_trading' || p.id === 'home_media_nas');

    onUpdatePreferences({
      useCaseId: nextIds[0],
      useCaseIds: nextIds,
      ramCapacityGb: maxRam,
      includeUps: needsUps ? true : preferences.includeUps,
    });
  };

  const handleClearAllUseCases = () => {
    onUpdatePreferences({
      useCaseId: 'student_allrounder',
      useCaseIds: ['student_allrounder'],
      ramCapacityGb: 16,
    });
  };

  const toggleOwnedSlot = (slot: ComponentSlotKey) => {
    const current = new Set(preferences.alreadyOwnedSlots || []);
    if (current.has(slot)) current.delete(slot);
    else current.add(slot);
    onUpdatePreferences({ alreadyOwnedSlots: Array.from(current) });
  };

  const selectedProfileObjects = selectedUseCaseIds
    .map((id) => USE_CASE_PROFILES.find((u) => u.id === id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u));

  const selectCls =
    'w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-2.5 text-xs font-semibold text-white focus:border-indigo-400/60 focus:bg-white/[0.09] focus:outline-none transition';

  return (
    <div className="space-y-6">
      {/* Admin-Controllable Top-of-Builder Sponsor Banner (hidden when empty) */}
      <SponsorBannerSlot banner={topSponsorBanner} />

      {/* Crimson Glass Over-Budget Guardrail Banner */}
      {overBudgetAlert && (
        <OverBudgetGuardBanner
          alert={overBudgetAlert}
          language={language}
          onIncreaseBudget={onIncreaseBudgetForOverrun}
          onAutoAdjust={onAutoAdjustForOverrun}
          onDismiss={onDismissOverBudget}
        />
      )}

      {/* Step 1: Multi-Select 18 PC Use-Cases */}
      <section className="cosmic-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                {t.step1Label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 border border-indigo-400/35 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-100">
                <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2.5} />
                <span>
                  {selectedUseCaseIds.length} {t.selectedCountLabel}
                </span>
              </span>
              {selectedUseCaseIds.length > 1 && (
                <button
                  type="button"
                  onClick={handleClearAllUseCases}
                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] hover:bg-rose-500/20 border border-white/[0.10] hover:border-rose-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300 hover:text-rose-200 transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" strokeWidth={2} />
                  <span>{t.clearAllLabel}</span>
                </button>
              )}
            </div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight">
              {t.step1Heading}
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-400">{t.step1MultiHint}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Gaming', 'Creator', 'Tech & AI', 'Work & Home'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-indigo-500/25 border-indigo-400/45 text-white shadow-[0_0_16px_rgba(99,102,241,0.22)]'
                    : 'bg-white/[0.05] border-white/[0.10] text-slate-300 hover:bg-white/[0.10] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Active Multi-Select Summary Chips */}
        {selectedProfileObjects.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Active Focus:
            </span>
            {selectedProfileObjects.map((uc) => {
              const localized = t.useCaseLabels[uc.id];
              return (
                <button
                  key={uc.id}
                  type="button"
                  onClick={() => toggleUseCase(uc.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/40 px-2.5 py-1 text-xs font-semibold text-white transition cursor-pointer"
                  title="Tap to toggle this purpose"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={2.5} />
                  <span>{localized?.shortTitle || uc.shortTitle}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* 18 Multi-Select Use-Case Glass Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredUseCases.map((uc) => {
            const selected = selectedUseCaseIds.includes(uc.id);
            const localized = t.useCaseLabels[uc.id];
            return (
              <button
                key={uc.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleUseCase(uc.id)}
                className={`text-left rounded-2xl border p-4 transition flex flex-col justify-between h-full cursor-pointer ${
                  selected
                    ? 'bg-indigo-500/20 border-indigo-400/50 text-white shadow-[0_0_24px_rgba(99,102,241,0.22)] ring-1 ring-inset ring-indigo-300/20'
                    : 'bg-white/[0.04] border-white/[0.09] text-slate-100 hover:bg-white/[0.08] hover:border-white/[0.16]'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                        selected
                          ? 'bg-indigo-500/35 border-indigo-300/40 text-white'
                          : 'bg-white/[0.06] border-white/[0.10] text-indigo-300'
                      }`}
                    >
                      {ICON_MAP[uc.iconName] || <Layers className="w-5 h-5" strokeWidth={1.9} />}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-[15px] text-[#F8FAFC] leading-snug">
                        {localized?.shortTitle || uc.shortTitle}
                      </div>
                      <div className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
                        {uc.targetProfile}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      selected
                        ? 'bg-emerald-500/30 border-emerald-400/60 text-emerald-300'
                        : 'bg-white/[0.04] border-white/[0.15] text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                  {localized?.description || uc.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Multi-Use-Case Tip */}
        <div className="rounded-xl bg-white/[0.04] border border-white/[0.09] p-3.5 text-xs sm:text-[13px] text-slate-300 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0 mt-0.5">
            <Sparkles className="w-4 h-4 text-indigo-300" />
          </div>
          <div className="leading-relaxed">
            <span className="font-semibold text-white">
              PC Buddy Note ({selectedProfileObjects.map((u) => t.useCaseLabels[u.id]?.shortTitle || u.shortTitle).join(' + ')}):{' '}
            </span>
            {selectedProfileObjects.length > 1
              ? pickBilingualText(
                  language,
                  `Aapne ${selectedProfileObjects.length} purposes select kiye hain — PC Buddy ne highest GPU/CPU aur RAM requirement ko balance karke 10-part rig optimize kiya hai.`,
                  `You selected ${selectedProfileObjects.length} purposes together — PC Buddy balanced the highest GPU, CPU, and RAM demands across all chosen workloads.`
                )
              : pickBilingualText(language, build.useCase.buddyNoteHinglish, build.useCase.buddyNoteEnglish)}
          </div>
        </div>
      </section>

      {/* Step 2: Budget & Performance Priority */}
      <section className="cosmic-glass rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              {t.step2Label}
            </span>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              {t.step2Heading}
            </h2>
          </div>
          <div className="sm:text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
              {t.targetBudgetLabel}
            </span>
            <span className="font-display font-extrabold text-3xl text-white font-mono-num leading-none">
              {formatINR(preferences.budgetInr)}
            </span>
          </div>
        </div>

        <div className="space-y-3.5">
          <input
            type="range"
            min={30000}
            max={500000}
            step={5000}
            value={preferences.budgetInr}
            onChange={(e) => onUpdatePreferences({ budgetInr: Number(e.target.value) })}
            className="w-full h-2 bg-white/[0.12] rounded-lg cursor-pointer accent-indigo-400"
          />
          <div className="flex flex-wrap gap-2">
            {BUDGET_PRESETS_INR.map((amt) => {
              const selected = preferences.budgetInr === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onUpdatePreferences({ budgetInr: amt })}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono-num font-semibold border transition cursor-pointer ${
                    selected
                      ? 'bg-indigo-500/30 text-white border-indigo-400/50 shadow-[0_0_16px_rgba(99,102,241,0.28)]'
                      : 'bg-white/[0.05] text-slate-300 border-white/[0.10] hover:bg-white/[0.11] hover:text-white'
                  }`}
                >
                  {amt >= 100000 ? `₹${(amt / 100000).toFixed(amt % 100000 === 0 ? 0 : 2)}L` : `₹${amt / 1000}K`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Performance vs Savings Slider */}
        <div className="pt-4 border-t border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[#34D399]">{t.maxSavingsLabel}</span>
            <span className="text-slate-200 font-mono-num">
              Balance: {preferences.performanceVsSavings}% Performance
            </span>
            <span className="text-indigo-300">{t.maxPerfLabel}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={10}
            value={preferences.performanceVsSavings}
            onChange={(e) => onUpdatePreferences({ performanceVsSavings: Number(e.target.value) })}
            className="w-full h-2 bg-white/[0.12] rounded-lg cursor-pointer accent-fuchsia-400"
          />
        </div>
      </section>

      {/* Step 3: Customization Controls + Already Own Spare Parts */}
      <section className="cosmic-glass rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
              {t.step3Label}
            </span>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white flex items-center gap-2.5 mt-0.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-indigo-300">
                <Sliders className="w-4 h-4" strokeWidth={2} />
              </span>
              <span>{t.step3Heading}</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetPreferences();
                setDoneBtn('reset');
                setTimeout(() => setDoneBtn(null), 1500);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.12] text-xs font-semibold text-slate-200 hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={2} />
              <span>{doneBtn === 'reset' ? '✓ Done!' : t.startFreshLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onRefreshBuild();
                setDoneBtn('refresh');
                setTimeout(() => setDoneBtn(null), 1500);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-400/40 bg-indigo-500/25 hover:bg-indigo-500/40 text-xs font-semibold text-white transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" strokeWidth={2} />
              <span>{doneBtn === 'refresh' ? '✓ Updated!' : t.updateRefreshBuildLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAdvancedToggles((v) => !v)}
              className="px-3.5 py-2 rounded-xl border border-white/[0.10] bg-white/[0.05] hover:bg-white/[0.11] text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer"
            >
              {showAdvancedToggles ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {showAdvancedToggles && (
          <div className="space-y-5">
            {/* Multi-Option Add-On Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { key: 'includeMonitor', label: 'Include Monitor', sub: 'Tracked in Extras subtotal', guarded: true },
                { key: 'includePeripherals', label: 'Include KB + Mouse + Audio', sub: 'Tracked in Extras subtotal', guarded: true },
                { key: 'wifiBluetooth', label: 'Built-in WiFi + Bluetooth', sub: 'Motherboard wireless support', guarded: false },
                { key: 'futureUpgradability', label: 'Prefer AM5 / DDR5 Longevity', sub: 'Easier future CPU upgrade', guarded: true },
                { key: 'includeUps', label: 'Include 1100VA UPS Backup', sub: 'Recommended for power cuts', guarded: true },
                { key: 'allowPreOwnedGpu', label: 'Allow Pre-Owned GPU Option', sub: 'Shows used inspection warning', guarded: false },
              ].map((item) => {
                const checked = Boolean(preferences[item.key as keyof BuildPreferences]);
                const isRedGuarded = overBudgetAlert?.triggerLabel === item.label;
                return (
                  <label
                    key={item.key}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                      isRedGuarded
                        ? 'border-rose-400/50 bg-rose-950/50 text-rose-100'
                        : checked
                        ? 'border-indigo-400/45 bg-indigo-500/20 text-white'
                        : 'border-white/[0.09] bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        onUpdatePreferences(
                          { [item.key]: e.target.checked } as Partial<BuildPreferences>,
                          item.guarded && e.target.checked ? item.label : undefined
                        )
                      }
                      className="mt-1 h-4 w-4 rounded accent-indigo-400"
                    />
                    <div className="text-xs">
                      <div className="font-semibold text-[13px] text-[#F8FAFC]">{item.label}</div>
                      <div className="mt-0.5 text-slate-400">{item.sub}</div>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Dropdown Preferences Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">RAM Capacity</label>
                <select
                  value={preferences.ramCapacityGb}
                  onChange={(e) =>
                    onUpdatePreferences(
                      { ramCapacityGb: Number(e.target.value) as 16 | 32 | 64 | 128 },
                      Number(e.target.value) > preferences.ramCapacityGb
                        ? `${e.target.value}GB RAM Upgrade`
                        : undefined
                    )
                  }
                  className={selectCls}
                >
                  <option value={16} className="bg-[#0B0D16]">16GB Dual-Channel</option>
                  <option value={32} className="bg-[#0B0D16]">32GB Dual-Channel (Sweet Spot)</option>
                  <option value={64} className="bg-[#0B0D16]">64GB Creator / AI / VMs</option>
                  <option value={128} className="bg-[#0B0D16]">128GB Heavy Workstation</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">GPU Brand Preference</label>
                <select
                  value={preferences.gpuBrand}
                  onChange={(e) => onUpdatePreferences({ gpuBrand: e.target.value as BuildPreferences['gpuBrand'] })}
                  className={selectCls}
                >
                  <option value="best_value" className="bg-[#0B0D16]">Best Value / Balanced</option>
                  <option value="nvidia" className="bg-[#0B0D16]">NVIDIA (CUDA / OptiX / DLSS)</option>
                  <option value="amd" className="bg-[#0B0D16]">AMD Radeon (VRAM / Raster Value)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">CPU Brand Preference</label>
                <select
                  value={preferences.cpuBrand}
                  onChange={(e) => onUpdatePreferences({ cpuBrand: e.target.value as BuildPreferences['cpuBrand'] })}
                  className={selectCls}
                >
                  <option value="no_preference" className="bg-[#0B0D16]">No Preference (Best Value)</option>
                  <option value="amd" className="bg-[#0B0D16]">AMD Ryzen</option>
                  <option value="intel" className="bg-[#0B0D16]">Intel Core</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Windows OS Choice</label>
                <select
                  value={preferences.osChoice}
                  onChange={(e) =>
                    onUpdatePreferences(
                      { osChoice: e.target.value as BuildPreferences['osChoice'] },
                      e.target.value === 'win11_licensed' ? 'Windows 11 Retail License' : undefined
                    )
                  }
                  className={selectCls}
                >
                  <option value="win11_trial" className="bg-[#0B0D16]">Official Win 11 Trial Media (₹0)</option>
                  <option value="win11_licensed" className="bg-[#0B0D16]">Genuine Win 11 Home Retail (~₹9,900)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Cabinet Aesthetic</label>
                <select
                  value={preferences.aesthetic}
                  onChange={(e) => onUpdatePreferences({ aesthetic: e.target.value as BuildPreferences['aesthetic'] })}
                  className={selectCls}
                >
                  <option value="stealth_black" className="bg-[#0B0D16]">Stealth Black Mesh</option>
                  <option value="all_white" className="bg-[#0B0D16]">All-White Airflow</option>
                  <option value="minimalist_office" className="bg-[#0B0D16]">Minimalist Office</option>
                  <option value="full_rgb" className="bg-[#0B0D16]">Mesh + ARGB Fans</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Cabinet Size</label>
                <select
                  value={preferences.cabinetSize}
                  onChange={(e) => onUpdatePreferences({ cabinetSize: e.target.value as BuildPreferences['cabinetSize'] })}
                  className={selectCls}
                >
                  <option value="mid_tower" className="bg-[#0B0D16]">Mid-Tower ATX</option>
                  <option value="micro_atx" className="bg-[#0B0D16]">Compact Micro-ATX</option>
                  <option value="full_tower" className="bg-[#0B0D16]">Full-Tower Workstation</option>
                  <option value="mini_itx" className="bg-[#0B0D16]">Mini-ITX Small Form</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Cooling &amp; Acoustics</label>
                <select
                  value={preferences.noisePreference}
                  onChange={(e) => onUpdatePreferences({ noisePreference: e.target.value as BuildPreferences['noisePreference'] })}
                  className={selectCls}
                >
                  <option value="max_airflow" className="bg-[#0B0D16]">Balanced Max Airflow</option>
                  <option value="ultra_silent" className="bg-[#0B0D16]">Ultra-Silent Cooling Priority</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Storage Priority</label>
                <select
                  value={preferences.storagePriority}
                  onChange={(e) =>
                    onUpdatePreferences(
                      { storagePriority: e.target.value as BuildPreferences['storagePriority'] },
                      e.target.value === 'bulk_hdd_ssd' ? 'Secondary Bulk HDD' : undefined
                    )
                  }
                  className={selectCls}
                >
                  <option value="fast_nvme" className="bg-[#0B0D16]">Fast TLC Gen4 NVMe</option>
                  <option value="bulk_hdd_ssd" className="bg-[#0B0D16]">Fast SSD + Bulk Archive HDD</option>
                </select>
              </div>
            </div>

            {/* Already Own / Spare Parts Multi-Select */}
            <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Already Own / Spare Parts? (Deduct &amp; Reallocate Budget)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tick any components you already own — RigMitra sets them to ₹0 and reallocates budget to remaining parts.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {OWNED_PART_OPTIONS.map((opt) => {
                  const active = (preferences.alreadyOwnedSlots || []).includes(opt.slot);
                  return (
                    <button
                      key={opt.slot}
                      type="button"
                      onClick={() => toggleOwnedSlot(opt.slot)}
                      className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                          : 'bg-white/[0.05] border-white/[0.10] text-slate-300 hover:bg-white/[0.10] hover:text-white'
                      }`}
                    >
                      {active ? '✓ Owned: ' : '+ Own '}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Live Recalculated Summary Glass Bar */}
      <section
        id="use-budget-live-summary"
        className={`rounded-2xl backdrop-blur-xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all shadow-[0_8px_32px_rgba(0,0,0,0.45)] ${
          overBudgetAlert
            ? 'bg-rose-950/60 border-rose-400/40 text-rose-100'
            : highlightSummaryCard
            ? 'bg-[#121426]/80 border-emerald-400/45 ring-1 ring-emerald-400/30 text-white'
            : 'bg-[#0F111A]/75 border-white/[0.12] ring-1 ring-inset ring-white/[0.06] text-white'
        }`}
      >
        <div className="space-y-1.5">
          <div
            className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              overBudgetAlert ? 'text-rose-300' : 'text-indigo-300'
            }`}
          >
            <Sparkles className="w-4 h-4" strokeWidth={2} />
            <span>Live Balanced Rig · {build.title}</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-display font-extrabold text-3xl font-mono-num leading-none text-white">
              {formatINR(build.totalOnlinePrice)}
            </span>
            <span className="text-xs font-medium font-mono-num text-slate-400">
              Tower: {formatINR(build.towerSubtotalOnline)} · Extras: {formatINR(build.extrasSubtotalOnline)}
            </span>
            <span className="text-xs font-semibold font-mono-num text-[#34D399]">
              Offline Est.: {formatINR(build.totalOfflineLow)}–{formatINR(build.totalOfflineHigh)}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onGoToBuild}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/[0.14] bg-white/[0.08] hover:bg-white/[0.15] text-white text-sm font-semibold transition whitespace-nowrap cursor-pointer"
          >
            <span>{t.customizeBuildCta}</span>
          </button>

          <button
            type="button"
            onClick={onShow10ComponentsToShopkeeper}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 text-white text-sm font-semibold shadow-[0_0_24px_rgba(99,102,241,0.3)] transition whitespace-nowrap cursor-pointer"
          >
            <span>{t.show10ComponentsCta}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      </section>
    </div>
  );
};

export { DEFAULT_PREFERENCES };

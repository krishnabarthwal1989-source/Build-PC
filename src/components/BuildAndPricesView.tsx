import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  BellPlus,
  Bookmark,
  Box,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircuitBoard,
  Cpu,
  Fan,
  HardDrive,
  Info,
  MemoryStick,
  Monitor,
  MonitorCog,
  Scale,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import {
  BuildPreferences,
  ComponentSlotKey,
  FutureUpgradeRecommendation,
  GeneratedBuild,
  LanguageCode,
  OverBudgetAlertState,
  SelectedComponent,
  SponsorBannerRecord,
} from '../types/pc.ts';
import { formatINR, pickBilingualText, UI_TRANSLATIONS } from '../data/i18n.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { SafetyNoticeBanner } from './SafetyNoticeBanner.tsx';
import { BuildVsPrebuiltAnalyzer } from './BuildVsPrebuiltAnalyzer.tsx';
import { OverBudgetGuardBanner } from './OverBudgetGuardBanner.tsx';
import { SponsorBannerSlot } from './SponsorBannerSlot.tsx';

interface BuildAndPricesViewProps {
  language: LanguageCode;
  build: GeneratedBuild;
  sidebarSponsorBanner?: SponsorBannerRecord | null;
  overBudgetAlert: OverBudgetAlertState | null;
  onIncreaseBudgetForOverrun: () => void;
  onAutoAdjustForOverrun: () => void;
  onDismissOverBudget: () => void;
  onUpdatePreferences: (patch: Partial<BuildPreferences>, guardedLabel?: string) => void;
  onSwapSlotPart: (slot: ComponentSlotKey, partId: string, label?: string) => void;
  onApplyFutureUpgrade: (upgrade: FutureUpgradeRecommendation) => void;
  onClearSwaps: () => void;
  hasCustomSwaps: boolean;
  onSaveBuild: () => Promise<void>;
  savingBuild: boolean;
  onShareBuild: () => void;
  onCreateAlert: (payload: {
    componentSku: string;
    partName: string;
    category: string;
    targetPriceInr: number;
    currentBestPriceInr: number;
    storeName: string;
    notifyPush: boolean;
    notifyEmail: boolean;
    contactEmail: string;
  }) => Promise<{ ok: boolean; error?: string; code?: string }>;
  onOpenAuthModal: () => void;
  onGoToShopkeeper: () => void;
  onGoToUseBudget: () => void;
  onStatusNotify?: (msg: string) => void;
  lastHighlightedSlot?: ComponentSlotKey | null;
}

const SLOT_ICON: Record<ComponentSlotKey, React.ReactNode> = {
  cpu: <Cpu className="w-5 h-5 text-blue-300" strokeWidth={1.9} />,
  motherboard: <CircuitBoard className="w-5 h-5 text-violet-300" strokeWidth={1.9} />,
  gpu: <MonitorCog className="w-5 h-5 text-fuchsia-300" strokeWidth={1.9} />,
  ram: <MemoryStick className="w-5 h-5 text-cyan-300" strokeWidth={1.9} />,
  primarySsd: <HardDrive className="w-5 h-5 text-indigo-300" strokeWidth={1.9} />,
  secondaryStorage: <HardDrive className="w-5 h-5 text-slate-300" strokeWidth={1.9} />,
  psu: <Zap className="w-5 h-5 text-amber-300" strokeWidth={1.9} />,
  cabinet: <Box className="w-5 h-5 text-slate-200" strokeWidth={1.9} />,
  cooler: <Fan className="w-5 h-5 text-sky-300" strokeWidth={1.9} />,
  peripherals: <Monitor className="w-5 h-5 text-emerald-300" strokeWidth={1.9} />,
};

export const BuildAndPricesView: React.FC<BuildAndPricesViewProps> = ({
  language,
  build,
  sidebarSponsorBanner,
  overBudgetAlert,
  onIncreaseBudgetForOverrun,
  onAutoAdjustForOverrun,
  onDismissOverBudget,
  onUpdatePreferences,
  onSwapSlotPart,
  onApplyFutureUpgrade,
  onClearSwaps,
  hasCustomSwaps,
  onSaveBuild,
  savingBuild,
  onShareBuild,
  onCreateAlert,
  onOpenAuthModal,
  onGoToShopkeeper,
  onGoToUseBudget,
  onStatusNotify,
  lastHighlightedSlot = null,
}) => {
  const { isSignedIn, profile } = useAuth();
  const t = UI_TRANSLATIONS[language];
  const [subView, setSubView] = useState<'parts' | 'prebuilt'>('parts');
  const [sortMode, setSortMode] = useState<'default' | 'price_desc' | 'price_asc' | 'core_only'>('default');
  const [expandedSlot, setExpandedSlot] = useState<ComponentSlotKey | null>(null);
  const [swapOpenSlot, setSwapOpenSlot] = useState<ComponentSlotKey | null>(null);
  const [savedDoneBadge, setSavedDoneBadge] = useState(false);
  const partsGridRef = useRef<HTMLDivElement>(null);

  // Target Price Alert modal state
  const [alertTargetPart, setAlertTargetPart] = useState<SelectedComponent | null>(null);
  const [targetPriceInput, setTargetPriceInput] = useState('');
  const [notifyPush, setNotifyPush] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [alertEmail, setAlertEmail] = useState(profile?.email || '');
  const [alertSubmitting, setAlertSubmitting] = useState(false);
  const [alertFeedback, setAlertFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const displayedComponents = useMemo(() => {
    let list = [...build.components];
    if (sortMode === 'core_only') {
      list = list.filter((c) => !c.isExtraNonTower && c.onlineBestPrice > 0);
    } else if (sortMode === 'price_desc') {
      list.sort((a, b) => b.onlineBestPrice - a.onlineBestPrice);
    } else if (sortMode === 'price_asc') {
      list.sort((a, b) => a.onlineBestPrice - b.onlineBestPrice);
    }
    return list;
  }, [build.components, sortMode]);

  const handleSortChange = (mode: 'default' | 'price_desc' | 'price_asc' | 'core_only', label: string) => {
    setSortMode(mode);
    partsGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onStatusNotify?.(`Sorted components: ${label}`);
  };

  const openAlertModal = (comp: SelectedComponent) => {
    if (!isSignedIn) {
      onOpenAuthModal();
      return;
    }
    setAlertTargetPart(comp);
    const suggested = Math.max(1000, Math.round((comp.onlineBestPrice * 0.92) / 100) * 100);
    setTargetPriceInput(String(suggested));
    setAlertEmail(profile?.email || '');
    setAlertFeedback(null);
  };

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTargetPart) return;
    setAlertSubmitting(true);
    setAlertFeedback(null);
    const res = await onCreateAlert({
      componentSku: alertTargetPart.modelCode,
      partName: alertTargetPart.name,
      category: alertTargetPart.slotLabel,
      targetPriceInr: Number(targetPriceInput) || alertTargetPart.offlineLowPrice,
      currentBestPriceInr: alertTargetPart.onlineBestPrice,
      storeName: alertTargetPart.retailers[0]?.store || 'Online Reference Store',
      notifyPush,
      notifyEmail,
      contactEmail: alertEmail,
    });
    setAlertSubmitting(false);
    if (res.ok) {
      setAlertFeedback({
        type: 'ok',
        text: 'Target price alert saved! Check the Notification Bell in the top header.',
      });
      setTimeout(() => setAlertTargetPart(null), 1300);
    } else {
      setAlertFeedback({ type: 'err', text: res.error || 'Could not save alert.' });
    }
  };

  const toggleOwnedPart = (slot: ComponentSlotKey) => {
    const current = new Set(build.preferences.alreadyOwnedSlots || []);
    if (current.has(slot)) current.delete(slot);
    else current.add(slot);
    onUpdatePreferences({ alreadyOwnedSlots: Array.from(current) });
  };

  const handleSaveClick = async () => {
    await onSaveBuild();
    setSavedDoneBadge(true);
    setTimeout(() => setSavedDoneBadge(false), 1800);
  };

  const isOverBudgetTotal = Boolean(overBudgetAlert) || build.totalOnlinePrice > build.preferences.budgetInr;

  return (
    <div className="space-y-6">
      {/* Crimson Glass Over-Budget Guardrail */}
      {overBudgetAlert && (
        <OverBudgetGuardBanner
          alert={overBudgetAlert}
          language={language}
          onIncreaseBudget={onIncreaseBudgetForOverrun}
          onAutoAdjust={onAutoAdjustForOverrun}
          onDismiss={onDismissOverBudget}
        />
      )}

      {/* Top Build Summary Glass Panel */}
      <section
        className={`rounded-2xl backdrop-blur-xl border p-5 sm:p-6 space-y-5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/[0.06] transition-colors ${
          overBudgetAlert
            ? 'bg-rose-950/50 border-rose-400/40'
            : 'bg-[#0F111A]/60 border-white/[0.10]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="text-indigo-300">{build.useCase.title}</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-200">{build.balanceLabel}</span>
              <span className="text-slate-600">·</span>
              <span className="text-[#34D399]">Cached Indian Reference Prices</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
              {build.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGoToUseBudget}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.12] bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-200 hover:text-white whitespace-nowrap cursor-pointer transition"
            >
              <SlidersHorizontal className="w-4 h-4" strokeWidth={2} />
              <span>Edit Budget / Use</span>
            </button>

            <button
              type="button"
              onClick={onShareBuild}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-300/30 bg-indigo-400/20 hover:bg-indigo-400/30 text-xs font-semibold text-indigo-100 whitespace-nowrap cursor-pointer transition"
            >
              <Share2 className="w-4 h-4" strokeWidth={2} />
              <span>Share Build</span>
            </button>

            <button
              type="button"
              onClick={handleSaveClick}
              disabled={savingBuild}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/[0.15] bg-white/[0.10] hover:bg-white/[0.18] text-white text-xs font-semibold whitespace-nowrap disabled:opacity-60 cursor-pointer transition"
            >
              <Bookmark className="w-4 h-4" strokeWidth={2} />
              <span>{savingBuild ? 'Saving...' : savedDoneBadge ? '✓ Done!' : t.saveBuildCta}</span>
            </button>

            <button
              type="button"
              onClick={onGoToShopkeeper}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition shadow-[0_0_20px_rgba(99,102,241,0.28)]"
            >
              <ShieldCheck className="w-4 h-4" strokeWidth={2} />
              <span>{t.prepareShopkeeperSlipCta}</span>
            </button>
          </div>
        </div>

        {/* 4-Metric Financial & Wattage Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div
            className={`rounded-2xl border p-4 flex flex-col justify-between ${
              isOverBudgetTotal
                ? 'border-rose-400/40 bg-rose-950/40'
                : 'border-white/[0.09] bg-white/[0.04]'
            }`}
          >
            <div className="text-xs font-medium text-slate-400">{t.onlineEstimate}</div>
            <div className="font-display font-extrabold text-2xl sm:text-[28px] text-white font-mono-num leading-tight mt-1">
              {formatINR(build.totalOnlinePrice)}
            </div>
            <div className="text-xs text-slate-400 font-mono-num mt-1">
              Tower {formatINR(build.towerSubtotalOnline)} · Extras {formatINR(build.extrasSubtotalOnline)}
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/25 p-4 flex flex-col justify-between">
            <div className="text-xs font-medium text-emerald-300/90">{t.offlineEstimate}</div>
            <div className="font-display font-extrabold text-xl sm:text-2xl text-white font-mono-num leading-tight mt-1">
              {formatINR(build.totalOfflineLow)}–{formatINR(build.totalOfflineHigh)}
            </div>
            <div className="text-xs text-emerald-300/80 mt-1">
              Verify live quotes in your city
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 flex flex-col justify-between ${
              isOverBudgetTotal
                ? 'border-rose-400/40 bg-rose-950/40'
                : 'border-white/[0.09] bg-white/[0.04]'
            }`}
          >
            <div className="text-xs font-medium text-slate-400">Target Budget Alignment</div>
            <div
              className={`font-display font-extrabold text-xl sm:text-2xl font-mono-num leading-tight mt-1 ${
                isOverBudgetTotal ? 'text-rose-300' : 'text-[#34D399]'
              }`}
            >
              {build.budgetDeltaInr <= 0
                ? `${formatINR(Math.abs(build.budgetDeltaInr))} Under`
                : `+${formatINR(build.budgetDeltaInr)} Over`}
            </div>
            <div className="text-xs text-slate-400 mt-1 font-mono-num">
              {build.ownedDeductionOnline > 0
                ? `Owned deducted: -${formatINR(build.ownedDeductionOnline)}`
                : `Target: ${formatINR(build.preferences.budgetInr)}`}
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.04] border border-white/[0.09] p-4 flex flex-col justify-between">
            <div className="text-xs font-medium text-slate-400">{t.wattageHeadroom}</div>
            <div className="font-display font-extrabold text-2xl sm:text-[26px] text-white font-mono-num leading-tight mt-1 flex items-center gap-1.5">
              <Zap className="w-5 h-5 text-amber-400 fill-amber-400/30" strokeWidth={2} /> ~{build.totalWattage} W
            </div>
            <div className="text-xs text-[#34D399] font-medium mt-1">
              {build.compatibilityPassed ? t.compatibilityOk : 'Review socket/RAM warning'}
            </div>
          </div>
        </div>

        {/* Sub-view Switcher + Sort / Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSubView('parts');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-4 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                subView === 'parts'
                  ? 'bg-indigo-500/25 border-indigo-400/45 text-white'
                  : 'bg-white/[0.05] border-white/[0.10] text-slate-300 hover:bg-white/[0.10] hover:text-white'
              }`}
            >
              10-Part Breakdown &amp; Swaps
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('prebuilt');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                subView === 'prebuilt'
                  ? 'bg-indigo-500/25 border-indigo-400/45 text-white'
                  : 'bg-white/[0.05] border-white/[0.10] text-slate-300 hover:bg-white/[0.10] hover:text-white'
              }`}
            >
              <Scale className="w-4 h-4" strokeWidth={2} />
              <span>Build vs. Pre-Built Analyzer</span>
            </button>

            {hasCustomSwaps && (
              <button
                type="button"
                onClick={onClearSwaps}
                className="px-3 py-2 rounded-xl border border-indigo-400/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-xs font-semibold text-indigo-200 cursor-pointer transition"
              >
                Reset Swaps
              </button>
            )}
          </div>

          {subView === 'parts' && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-400 mr-1">{t.sortLabel}</span>
              {[
                { id: 'default', label: t.sortDefaultOrder },
                { id: 'price_desc', label: t.sortPriceHighLow },
                { id: 'price_asc', label: t.sortPriceLowHigh },
                { id: 'core_only', label: t.sortCoreTowerOnly },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSortChange(s.id as 'default' | 'price_desc' | 'price_asc' | 'core_only', s.label)}
                  className={`px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                    sortMode === s.id
                      ? 'bg-indigo-500/25 border-indigo-400/45 text-white'
                      : 'bg-white/[0.05] border-white/[0.10] text-slate-300 hover:bg-white/[0.10] hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {subView === 'prebuilt' ? (
        <BuildVsPrebuiltAnalyzer build={build} language={language} />
      ) : (
        <>
          {/* Component Selection Cards — Clean Row/Card Layout: Left Thumbnail/Icon, Selected: [Name] + Key Spec, Right Large Bold Price, Expandable Breakdown */}
          <section ref={partsGridRef} className="space-y-3 scroll-mt-24">
            {displayedComponents.map((comp) => {
              const isExpanded = expandedSlot === comp.slot;
              const isSwapOpen = swapOpenSlot === comp.slot;
              const isRedAlertSlot = overBudgetAlert?.offendingSlot === comp.slot;
              const isEmeraldGlow = lastHighlightedSlot === comp.slot;
              const keySpec = comp.specs.slice(0, 2).join(' · ');

              return (
                <article
                  id={`slot-${comp.slot}`}
                  key={comp.slot}
                  className={`rounded-2xl backdrop-blur-xl border p-4 sm:p-5 transition-all shadow-[0_8px_32px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/[0.06] ${
                    isRedAlertSlot
                      ? 'bg-rose-950/55 border-rose-400/45'
                      : isEmeraldGlow
                      ? 'bg-indigo-950/60 border-emerald-400/55 ring-emerald-400/30 shadow-[0_0_30px_rgba(16,185,129,0.22)]'
                      : comp.isOwnedByUser
                      ? 'bg-emerald-950/35 border-emerald-400/30'
                      : 'bg-[#0F111A]/60 border-white/[0.10] hover:border-white/[0.18]'
                  }`}
                >
                  {/* Main Row: Left Hardware Thumbnail/Icon | Center Selected: Name + Key Spec | Right Large Bold Price */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-white/[0.12] bg-white/[0.05] shrink-0 flex items-center justify-center">
                        {comp.gallery[0]?.src ? (
                          <img
                            src={comp.gallery[0].src}
                            alt={comp.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          SLOT_ICON[comp.slot]
                        )}
                        <span className="absolute bottom-1 right-1 w-6 h-6 rounded-lg bg-[#090A10]/85 backdrop-blur-md border border-white/[0.12] flex items-center justify-center">
                          {SLOT_ICON[comp.slot]}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                            {comp.slotLabel}
                          </span>
                          {comp.ratedTdpWatts !== null && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300/90 font-mono-num">
                              <Zap className="w-3 h-3 text-amber-400" />
                              {comp.ratedTdpWatts}W
                            </span>
                          )}
                          {comp.psuTier && (
                            <span className="text-[11px] text-emerald-300/90 font-medium">
                              · {comp.psuTier}
                            </span>
                          )}
                        </div>

                        <h3 className="font-semibold text-[15px] sm:text-[17px] text-[#F8FAFC] leading-snug mt-0.5">
                          <span className="text-slate-400 font-normal">Selected: </span>
                          {comp.name}
                        </h3>

                        <p className="text-xs sm:text-[13px] text-slate-400 mt-0.5 truncate">
                          {keySpec || `SKU: ${comp.modelCode}`}
                        </p>
                      </div>
                    </div>

                    {/* Right-Aligned Large Bold White Price + Offline Range */}
                    <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-center gap-1 shrink-0 pl-[70px] sm:pl-0">
                      <div className="font-display font-extrabold text-2xl sm:text-[26px] text-white font-mono-num leading-none">
                        {comp.isOwnedByUser ? '₹0 (Owned)' : formatINR(comp.onlineBestPrice)}
                      </div>
                      {!comp.isOwnedByUser && comp.offlineLowPrice > 0 && (
                        <div className="text-xs text-[#34D399] font-mono-num font-medium">
                          Offline: {formatINR(comp.offlineLowPrice)}–{formatINR(comp.offlineHighPrice)}
                        </div>
                      )}
                    </div>
                  </div>

                  {comp.preOwnedWarning && (
                    <div className="mt-3 rounded-xl bg-rose-950/60 border border-rose-400/40 px-3 py-2 text-xs font-medium text-rose-200">
                      {comp.preOwnedWarning}
                    </div>
                  )}

                  {/* Subtle Action Controls Strip */}
                  <div className="mt-3.5 pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {comp.alternatives.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSwapOpenSlot(isSwapOpen ? null : comp.slot)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                            isSwapOpen
                              ? 'bg-indigo-500/30 border-indigo-400/50 text-white'
                              : 'bg-white/[0.05] border-white/[0.10] text-slate-200 hover:bg-white/[0.11]'
                          }`}
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={2} />
                          <span>Swap ({comp.alternatives.length})</span>
                        </button>
                      )}
                      {comp.onlineBestPrice > 0 && !comp.isOwnedByUser && (
                        <button
                          type="button"
                          onClick={() => openAlertModal(comp)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/[0.10] bg-white/[0.05] hover:bg-white/[0.11] text-slate-200 text-xs font-semibold transition cursor-pointer"
                        >
                          <BellPlus className="w-3.5 h-3.5 text-indigo-300" strokeWidth={2} />
                          <span>Price Alert</span>
                        </button>
                      )}
                      <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] text-xs font-medium text-slate-300 cursor-pointer hover:bg-white/[0.08] transition">
                        <input
                          type="checkbox"
                          checked={Boolean(comp.isOwnedByUser)}
                          onChange={() => toggleOwnedPart(comp.slot)}
                          className="h-3.5 w-3.5 rounded accent-emerald-400"
                        />
                        <span>{t.alreadyOwnLabel}</span>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedSlot(isExpanded ? null : comp.slot)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white transition cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Specs & Stores' : 'Specs, Power & Stores'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" strokeWidth={2} />
                      ) : (
                        <ChevronDown className="w-4 h-4" strokeWidth={2} />
                      )}
                    </button>
                  </div>

                  {/* Swap Alternatives Selector */}
                  {isSwapOpen && comp.alternatives.length > 0 && (
                    <div className="mt-3 rounded-xl border border-white/[0.10] bg-black/30 p-3 space-y-2">
                      <div className="text-xs font-semibold text-slate-300">
                        Compatible Alternatives (Budget Guardrail Active):
                      </div>
                      {comp.alternatives.map((alt) => (
                        <div
                          key={alt.id}
                          className="rounded-xl bg-white/[0.05] border border-white/[0.09] p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#F8FAFC] truncate">{alt.name}</div>
                            <div className="text-xs text-slate-400 mt-0.5">
                              {alt.note} ·{' '}
                              <span className="font-mono-num font-bold text-white">
                                {formatINR(alt.onlineBestPrice)}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onSwapSlotPart(comp.slot, alt.id, alt.name);
                              setSwapOpenSlot(null);
                            }}
                            className="px-3.5 py-2 rounded-xl border border-indigo-400/45 bg-indigo-500/30 hover:bg-indigo-500/45 text-white text-xs font-semibold shrink-0 cursor-pointer transition"
                          >
                            Select
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Expandable Breakdown: Full Specs, Power Draw, Why This Pick & Retailer Prices */}
                  {isExpanded && (
                    <div className="mt-3 rounded-xl border border-white/[0.09] bg-black/30 p-4 space-y-3 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-slate-300">
                        <span className="px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.10] font-mono">
                          SKU: {comp.modelCode}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-200 font-mono-num">
                          Est. Power Draw: {comp.estimatedDrawWatts}W
                          {comp.ratedTdpWatts !== null ? ` (Rated TDP: ${comp.ratedTdpWatts}W)` : ''}
                        </span>
                        {comp.specs.map((spec, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>

                      <p className="text-slate-300 bg-white/[0.04] border border-white/[0.07] rounded-xl px-3.5 py-2.5 leading-relaxed">
                        <span className="font-semibold text-white">{t.whyThisPickLabel} </span>
                        {pickBilingualText(language, comp.whereItHelpsHinglish, comp.whereItHelpsEnglish)}
                      </p>

                      {comp.retailers.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-medium text-amber-300/90">{comp.dataStatus}</div>
                          <div className="divide-y divide-white/[0.07] bg-white/[0.03] rounded-xl border border-white/[0.08]">
                            {comp.retailers.map((r, i) => (
                              <div key={i} className="px-3 py-2 flex items-center justify-between gap-2">
                                <div>
                                  <div className="font-semibold text-[#F8FAFC]">{r.store}</div>
                                  <div className="text-[11px] text-slate-400">{r.statusLabel}</div>
                                </div>
                                <span className="font-mono-num font-bold text-sm text-white shrink-0">
                                  {formatINR(r.priceInr)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="text-slate-300">
                        <span className="font-semibold text-white">Buyer Tip: </span>
                        {pickBilingualText(language, comp.costSavingHackHinglish, comp.costSavingHackEnglish)}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>

          {/* Honest Capability Check + Compatibility & Sponsor Sidebar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-8 cosmic-glass rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/35 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-indigo-300" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                    Honest Capability Check · {build.realisticAssessment.tierLabel}
                  </div>
                  <p className="text-sm sm:text-[15px] font-medium text-[#F8FAFC] leading-relaxed">
                    {pickBilingualText(
                      language,
                      build.realisticAssessment.honestSummaryHinglish,
                      build.realisticAssessment.honestSummaryEnglish
                    )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-[13px]">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-4 space-y-1.5">
                  <div className="font-semibold text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#34D399]" strokeWidth={2} />
                    <span>Handles Comfortably</span>
                  </div>
                  <ul className="space-y-1 text-emerald-100/85 list-disc pl-4">
                    {(language === 'hinglish'
                      ? build.realisticAssessment.canDoHinglish
                      : build.realisticAssessment.canDoEnglish
                    ).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-4 space-y-1.5">
                  <div className="font-semibold text-amber-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" strokeWidth={2} />
                    <span>Honest Limits</span>
                  </div>
                  <ul className="space-y-1 text-amber-100/85 list-disc pl-4">
                    {(language === 'hinglish'
                      ? build.realisticAssessment.strugglesWithHinglish
                      : build.realisticAssessment.strugglesWithEnglish
                    ).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-2.5 text-xs text-slate-400 flex items-start gap-2">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" strokeWidth={2} />
                <span>{t.disclaimerBody}</span>
              </div>
            </section>

            {/* Sidebar: Sponsor Slot + Compatibility Quick Card */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <SponsorBannerSlot banner={sidebarSponsorBanner} compact />

              <div className="cosmic-glass rounded-2xl p-5 space-y-3 flex-1">
                <div className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-indigo-300" strokeWidth={2} />
                  <span>Auto Compatibility Checks</span>
                </div>
                <div className="space-y-2 text-xs text-slate-300">
                  {build.compatibilityNotes.map((note, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 bg-white/[0.04] rounded-xl p-2.5 border border-white/[0.08]"
                    >
                      <Check className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" strokeWidth={2.2} />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* PC Buddy Interventions */}
          {build.interventions.length > 0 && (
            <section className="space-y-2.5">
              {build.interventions.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-indigo-500/15 backdrop-blur-xl border border-indigo-400/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-indigo-200 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-300" strokeWidth={2} />
                      <span>PC Buddy Advice · {item.title}</span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                      {pickBilingualText(language, item.messageHinglish, item.messageEnglish)}
                    </p>
                  </div>
                  {item.patchPreferences && item.fixActionLabel && (
                    <button
                      type="button"
                      onClick={() => onUpdatePreferences(item.patchPreferences!)}
                      className="px-4 py-2 rounded-xl border border-indigo-400/45 bg-indigo-500/30 hover:bg-indigo-500/45 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition"
                    >
                      {item.fixActionLabel}
                    </button>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Future-Proofing & Upgrade Path Advisor Card */}
          {build.futureUpgradeOption && (
            <section className="cosmic-glass rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/40 bg-indigo-500/25 text-indigo-200">
                    <ArrowUpRight className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      {t.futureUpgradeTitle}
                    </span>
                    <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight">
                      {build.futureUpgradeOption.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {t.futureUpgradeNote}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-2 text-center shrink-0">
                  <div className="text-[11px] font-semibold uppercase text-slate-300">Extra Today</div>
                  <div className="font-display font-extrabold text-2xl text-white font-mono-num">
                    +{formatINR(build.futureUpgradeOption.priceDeltaInr)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-4 space-y-1.5">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    {build.futureUpgradeOption.currentPick.label}
                  </div>
                  <div className="text-base font-semibold text-[#F8FAFC]">
                    {build.futureUpgradeOption.currentPick.name}
                  </div>
                  <div className="text-xs text-slate-400">
                    {build.futureUpgradeOption.currentPick.specsSummary}
                  </div>
                  <div className="font-display font-extrabold text-2xl text-white font-mono-num pt-1">
                    {formatINR(build.futureUpgradeOption.currentPick.priceInr)}
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 space-y-1.5">
                  <div className="text-xs font-semibold uppercase text-[#34D399]">
                    {build.futureUpgradeOption.futurePick.label}
                  </div>
                  <div className="text-base font-semibold text-white">
                    {build.futureUpgradeOption.futurePick.name}
                  </div>
                  <div className="text-xs text-emerald-100/80">
                    {build.futureUpgradeOption.futurePick.specsSummary}
                  </div>
                  <div className="font-display font-extrabold text-2xl text-[#34D399] font-mono-num pt-1">
                    {formatINR(build.futureUpgradeOption.futurePick.priceInr)}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-xs sm:text-[13px] text-slate-300">
                <span className="font-semibold text-white">{t.futureUpgradeWhyLabel} </span>
                {pickBilingualText(
                  language,
                  build.futureUpgradeOption.whySavesMoneyHinglish,
                  build.futureUpgradeOption.whySavesMoneyEnglish
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-400">
                  Reference Stores: MDComputers / Vedant / PrimeABGB / Local Offline 18% GST Range
                </div>
                <button
                  type="button"
                  onClick={() => onApplyFutureUpgrade(build.futureUpgradeOption!)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-400/45 bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-100 text-sm font-semibold transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-300" strokeWidth={2} />
                  <span>{t.futureUpgradeSwapCta}</span>
                </button>
              </div>
            </section>
          )}

          {/* Bottom Ready-for-Shop CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#121324]/75 backdrop-blur-xl border border-white/[0.12] p-5 text-white">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">All 10 Parts Ready</div>
              <div className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                Take Your Numbered 1–10 Shopkeeper Slip to Any Store
              </div>
            </div>
            <button
              type="button"
              onClick={onGoToShopkeeper}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 text-white text-sm font-semibold transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" strokeWidth={2} />
              <span>{t.prepareShopkeeperSlipCta}</span>
            </button>
          </div>

          <SafetyNoticeBanner language={language} />
        </>
      )}

      {/* Target Price Alert Modal */}
      {alertTargetPart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0E101A]/95 backdrop-blur-2xl border border-white/[0.14] p-5 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-extrabold text-lg text-white">
                  Set Target Price Alert
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{alertTargetPart.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setAlertTargetPart(null)}
                className="p-1.5 rounded-xl border border-white/[0.12] bg-white/[0.06] text-slate-200 hover:bg-white/[0.14] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            <form onSubmit={handleAlertSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-200 block mb-1.5">
                  Notify me when price drops at or below (INR ₹)
                </label>
                <input
                  type="number"
                  min={500}
                  step={100}
                  required
                  value={targetPriceInput}
                  onChange={(e) => setTargetPriceInput(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2.5 text-sm font-bold font-mono-num text-white focus:outline-none focus:border-indigo-400/60"
                />
                <div className="text-xs text-slate-400 mt-1">
                  Current online reference: {formatINR(alertTargetPart.onlineBestPrice)}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                  <input
                    type="checkbox"
                    checked={notifyPush}
                    onChange={(e) => setNotifyPush(e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-400"
                  />
                  <span>Instant Browser Web Push + In-App Notification Bell</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                  <input
                    type="checkbox"
                    checked={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.checked)}
                    className="h-4 w-4 rounded accent-indigo-400"
                  />
                  <span>Automated Email Alert (Optional)</span>
                </label>
                {notifyEmail && (
                  <input
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-400/60"
                  />
                )}
              </div>

              {alertFeedback && (
                <div
                  className={`rounded-xl px-3 py-2 text-xs font-semibold border ${
                    alertFeedback.type === 'ok'
                      ? 'bg-emerald-950/70 text-emerald-200 border-emerald-400/40'
                      : 'bg-rose-950/70 text-rose-200 border-rose-400/40'
                  }`}
                >
                  {alertFeedback.text}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAlertTargetPart(null)}
                  className="px-4 py-2 rounded-xl border border-white/[0.12] bg-white/[0.05] text-xs font-semibold text-slate-200 hover:bg-white/[0.12] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={alertSubmitting}
                  className="px-4 py-2 rounded-xl border border-indigo-400/45 bg-indigo-500/35 hover:bg-indigo-500/50 text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {alertSubmitting ? 'Saving...' : 'Save Price Alert'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

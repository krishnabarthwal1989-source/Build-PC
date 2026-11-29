import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ClipboardCopy,
  FileSearch,
  Headphones,
  Lock,
  MapPin,
  Printer,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  BuildPreferences,
  GeneratedBuild,
  LanguageCode,
  SavedBuildRecord,
  UserPriceAlertRecord,
} from '../types/pc.ts';
import { formatINR, UI_TRANSLATIONS } from '../data/i18n.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { SafetyNoticeBanner } from './SafetyNoticeBanner.tsx';
import { QuoteAuditor } from './QuoteAuditor.tsx';
import { MyBuildsAndAlerts } from './MyBuildsAndAlerts.tsx';
import { ComingSoonShopsCard } from './ComingSoonShopsCard.tsx';
import { PcCareSupportPanel } from './PcCareSupportPanel.tsx';

export type ShopkeeperSubTab = 'checklist' | 'quote' | 'saved' | 'partners' | 'care';

type IndianMarketKey = 'nehru_place' | 'lamington_road' | 'sp_road';

const MARKET_CHEAT_SHEETS: Record<
  IndianMarketKey,
  {
    name: string;
    city: string;
    typicalDiscountPct: string;
    timingTip: string;
    negotiationTips: string[];
    scamWatch: string[];
  }
> = {
  nehru_place: {
    name: 'Nehru Place',
    city: 'New Delhi',
    typicalDiscountPct: '3%–6% below online aggregator prices on full tower bundles',
    timingTip: 'Best visited Mon–Fri between 11:30 AM and 3:30 PM (avoid Sunday closures & Saturday evening rush).',
    negotiationTips: [
      'Always collect written 10-part quotes from 3 authorized distributor-linked counters (e.g., Cost-to-Cost / SMC / Modx / Bajaj Electronics tier) before committing.',
      'Ask explicitly for "Net Cash/UPI GST-Included Total" — never compare a pre-GST quote against an 18% GST-inclusive quote.',
      'Request free assembly + BIOS update (especially for AM5/B650 or 14th-Gen Intel boards) as part of the full-tower deal.',
    ],
    scamWatch: [
      'Avoid street touts outside metro exit offering "lowest wholesale rate upstairs" — walk directly into established GST-registered counters.',
      'Verify official Indian importer sticker (RPTech / Acro / Ingram Micro / Supertron / Tirupati) on CPU, GPU, and RAM boxes.',
    ],
  },
  lamington_road: {
    name: 'Lamington Road',
    city: 'Mumbai',
    typicalDiscountPct: '2.5%–5.5% below major online portals when buying complete 8–10 parts together',
    timingTip: 'Visit Mon–Sat between 12:00 PM and 5:00 PM; most wholesalers close on Sundays.',
    negotiationTips: [
      'Compare PrimeABGB / EliteHubs / local Grant Road counters side-by-side using exact SKU codes printed on this RigMitra slip.',
      'Ask for individual component pricing on the GST invoice rather than a lump-sum "1x Assembled Computer" line so RMA claims stay effortless.',
      'Confirm zero credit-card surcharge or pay via UPI/NEFT to keep the cash-rate discount intact.',
    ],
    scamWatch: [
      'Watch out for grey-market imported GPUs or SSDs without Indian distributor warranty seals.',
      'Double-check PSU model suffix (e.g., MAG A650BN vs generic unrated 650W boxes).',
    ],
  },
  sp_road: {
    name: 'SP Road',
    city: 'Bengaluru',
    typicalDiscountPct: '3%–5% bundle margin on full workstation/gaming towers',
    timingTip: 'Visit Mon–Sat 11:00 AM to 4:30 PM (many major distributors close early on Saturdays & closed Sundays).',
    negotiationTips: [
      'Cross-check Ankit Infotech (PCStudio), Golchha, and Super Computers quotes with exact SKUs before finalizing.',
      'Ask for thermal paste check & XMP/EXPO verification live on their test bench before packing the cabinet.',
      'Keep the outer motherboard, CPU, and GPU boxes safely — Bengaluru service centers often request matching box serial stickers.',
    ],
    scamWatch: [
      'Confirm DDR5 speed & CL rating (e.g., 6000 CL30 vs slower 4800/5200 kits) directly in BIOS before leaving the shop.',
      'Never accept pre-installed cracked Windows or unauthorized activator tools; ask for official Microsoft installation media only.',
    ],
  },
};

interface ShopkeeperAndProViewProps {
  language: LanguageCode;
  build: GeneratedBuild;
  initialSubTab?: ShopkeeperSubTab;
  savedBuilds: SavedBuildRecord[];
  alerts: UserPriceAlertRecord[];
  onLoadBuild: (prefs: BuildPreferences) => void;
  onDeleteBuild: (id: number) => Promise<void>;
  onDeleteAlert: (id: number) => Promise<void>;
  onOpenAuthModal: () => void;
  onOpenBellDrawer: () => void;
  onNotifyToast?: (msg: string) => void;
}

export const ShopkeeperAndProView: React.FC<ShopkeeperAndProViewProps> = ({
  language,
  build,
  initialSubTab = 'checklist',
  savedBuilds,
  alerts,
  onLoadBuild,
  onDeleteBuild,
  onDeleteAlert,
  onOpenAuthModal,
  onOpenBellDrawer,
  onNotifyToast,
}) => {
  const { isPro } = useAuth();
  const t = UI_TRANSLATIONS[language];
  const [subTab, setSubTab] = useState<ShopkeeperSubTab>(initialSubTab);
  const [selectedMarket, setSelectedMarket] = useState<IndianMarketKey>('nehru_place');
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  const handleSubTabChange = (next: ShopkeeperSubTab) => {
    setSubTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const localizedScripts = t.shopkeeperBargainingScripts(
    formatINR(build.checklist.targetTotalWithGstLow),
    formatINR(build.checklist.targetTotalWithGstHigh)
  );

  const copyWhatsAppChecklist = () => {
    const lines = [
      `*${t.shopkeeperTitle}*`,
      `Build: ${build.title}`,
      `Approx. Offline Target (Incl. 18% GST): ${formatINR(build.checklist.targetTotalWithGstLow)} – ${formatINR(build.checklist.targetTotalWithGstHigh)}`,
      '',
      '*All 10 Numbered Components & SKUs:*',
      ...build.checklist.exactModelList.map(
        (m, idx) => `${idx + 1}. ${m.slot.replace(/^\d+\.\s*/, '')} — ${m.model} [SKU: ${m.sku}] (${m.targetOffline})`
      ),
      '',
      `*${t.mandatoryChecksTitle}:*`,
      ...t.shopkeeperMandatoryChecks.map((c) => `✓ ${c}`),
      '',
      'Generated via RigMitra. Verify live prices, sealed boxes & official 18% GST invoice before paying.',
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedWhatsApp(true);
    onNotifyToast?.('✓ 10-Part Shopkeeper Slip copied for WhatsApp!');
    setTimeout(() => setCopiedWhatsApp(false), 2000);
  };

  const subTabs: Array<{ id: ShopkeeperSubTab; label: string; icon: React.ReactNode }> = [
    { id: 'checklist', label: '10-Part Shopkeeper Slip', icon: <ShieldCheck className="w-4 h-4" strokeWidth={2} /> },
    { id: 'quote', label: 'Quote Checker', icon: <FileSearch className="w-4 h-4" strokeWidth={2} /> },
    { id: 'saved', label: 'Wishlists & Alerts', icon: <Bookmark className="w-4 h-4" strokeWidth={2} /> },
    { id: 'partners', label: 'Verified Shops (Soon)', icon: <Store className="w-4 h-4" strokeWidth={2} /> },
    { id: 'care', label: 'PC Care Support AI', icon: <Headphones className="w-4 h-4" strokeWidth={2} /> },
  ];

  const activeMarket = MARKET_CHEAT_SHEETS[selectedMarket];

  return (
    <div className="space-y-6">
      {/* Glass Sub-Navigation Strip */}
      <div className="cosmic-glass rounded-2xl p-2 flex flex-wrap gap-1.5 no-print">
        {subTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSubTabChange(item.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              subTab === item.id
                ? 'bg-indigo-500/25 border-indigo-400/50 text-white shadow-[0_0_16px_rgba(99,102,241,0.22)]'
                : 'bg-white/[0.04] border-transparent text-slate-300 hover:bg-white/[0.10] hover:text-white'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {subTab === 'checklist' && (
        <div className="space-y-6">
          {/* Print-Ready 10-Component Shopkeeper Sheet */}
          <section className="cosmic-glass rounded-2xl p-5 sm:p-6 space-y-5 print-sheet">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  RigMitra Complete 1–10 Component Shopkeeper Slip
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                  {t.shopkeeperTitle}
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">{t.shopkeeperSubtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2 no-print shrink-0">
                <button
                  type="button"
                  onClick={copyWhatsAppChecklist}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-100 text-xs font-semibold whitespace-nowrap cursor-pointer transition"
                >
                  <ClipboardCopy className="w-4 h-4" strokeWidth={2} />
                  <span>{copiedWhatsApp ? t.copiedWhatsAppCta : t.copyWhatsAppCta}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-400/45 bg-indigo-500/30 hover:bg-indigo-500/45 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition"
                >
                  <Printer className="w-4 h-4" strokeWidth={2} />
                  <span>{t.printPdfSheetCta}</span>
                </button>
              </div>
            </div>

            {/* GST Target Range Notice */}
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-emerald-100 space-y-0.5">
                <div className="font-bold text-sm text-white">
                  Approximate Offline Negotiation Target (Incl. 18% GST)
                </div>
                <p className="text-emerald-200/80">{build.checklist.gstNote}</p>
              </div>
              <div className="font-display font-extrabold text-2xl sm:text-[26px] font-mono-num text-[#34D399] whitespace-nowrap shrink-0">
                {formatINR(build.checklist.targetTotalWithGstLow)} –{' '}
                {formatINR(build.checklist.targetTotalWithGstHigh)}
              </div>
            </div>

            {/* ALL 10 SLOTS NUMBERED CLEARLY 1 TO 10 */}
            <div className="overflow-x-auto rounded-2xl border border-white/[0.10] bg-black/20">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-white/[0.05] border-b border-white/[0.10] text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold"># &amp; Component Slot</th>
                    <th className="px-4 py-3 font-semibold">Exact Model &amp; SKU</th>
                    <th className="px-4 py-3 font-semibold">Est. Offline Range</th>
                    <th className="px-4 py-3 font-semibold">Shopkeeper Quote (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {build.checklist.exactModelList.map((row, idx) => (
                    <tr
                      key={idx}
                      className={row.optionalNotNeeded ? 'bg-white/[0.02]' : 'hover:bg-white/[0.03]'}
                    >
                      <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/25 border border-indigo-400/35 text-indigo-100 text-xs font-bold mr-2">
                          {idx + 1}
                        </span>
                        <span>{row.slot.replace(/^\d+\.\s*/, '')}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div
                          className={`text-sm font-semibold ${
                            row.optionalNotNeeded ? 'text-slate-400' : 'text-[#F8FAFC]'
                          }`}
                        >
                          {row.model}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">SKU: {row.sku}</div>
                      </td>
                      <td className="px-4 py-3 font-mono-num font-bold text-white whitespace-nowrap">
                        {row.targetOffline}
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-mono-num whitespace-nowrap">
                        ₹ ______________
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* RigMitra ₹99 Build Pass — Indian Offline Market Cheat-Sheets */}
            <div className="rounded-2xl border border-white/[0.10] bg-white/[0.03] p-5 space-y-4 no-print">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/20 text-indigo-200">
                    <MapPin className="w-5 h-5" strokeWidth={2} />
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                      RigMitra Build Pass (₹99 One-Time)
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      Offline Market Negotiation Cheat-Sheets
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: 'nehru_place', label: 'Nehru Place (Delhi)' },
                      { key: 'lamington_road', label: 'Lamington Road (Mumbai)' },
                      { key: 'sp_road', label: 'SP Road (Bengaluru)' },
                    ] as const
                  ).map((mkt) => (
                    <button
                      key={mkt.key}
                      type="button"
                      onClick={() => setSelectedMarket(mkt.key)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                        selectedMarket === mkt.key
                          ? 'bg-indigo-500/25 border-indigo-400/50 text-white'
                          : 'bg-white/[0.05] border-white/[0.10] text-slate-300 hover:bg-white/[0.11] hover:text-white'
                      }`}
                    >
                      {mkt.label}
                    </button>
                  ))}
                </div>
              </div>

              {isPro ? (
                <div className="rounded-xl border border-white/[0.10] bg-black/25 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.08]">
                    <div>
                      <div className="text-base font-bold text-white">
                        {activeMarket.name}, {activeMarket.city} — Insider Playbook
                      </div>
                      <div className="text-xs text-slate-400">{activeMarket.timingTip}</div>
                    </div>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-[#34D399]">
                      {activeMarket.typicalDiscountPct}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px]">
                    <div className="space-y-1.5">
                      <div className="font-semibold text-white">Market Negotiation Moves:</div>
                      <ul className="list-disc pl-4 space-y-1.5 text-slate-300">
                        {activeMarket.negotiationTips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-semibold text-rose-300">Local Counter Watch-Outs:</div>
                      <ul className="list-disc pl-4 space-y-1.5 text-slate-300">
                        {activeMarket.scamWatch.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/[0.10] bg-black/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-indigo-300">
                      <Lock className="w-4 h-4" strokeWidth={2} />
                    </span>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white">
                        Unlock {activeMarket.name} ({activeMarket.city}) Negotiation Cheat-Sheet
                      </div>
                      <p className="text-xs text-slate-400">
                        Get counter-by-counter GST invoice tactics, distributor warranty sticker checks, typical bundle margins for Nehru Place, Lamington Road &amp; SP Road + unlimited wishlists &amp; alerts.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAuthModal}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-emerald-400/45 bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-100 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-300" strokeWidth={2} />
                    <span>Unlock Build Pass · ₹99</span>
                  </button>
                </div>
              )}
            </div>

            {/* Localized Bargaining Scripts & Mandatory Checks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px]">
              <div className="rounded-2xl bg-white/[0.04] border border-white/[0.09] p-4 space-y-2.5">
                <div className="font-bold text-sm text-white">{t.whatToTellShopkeeper}</div>
                <ul className="space-y-2 text-slate-300">
                  {localizedScripts.map((script, i) => (
                    <li key={i} className="leading-relaxed">
                      {script}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl bg-white/[0.04] border border-white/[0.09] p-4 space-y-2.5">
                <div className="font-bold text-sm text-white">{t.mandatoryChecksTitle}</div>
                <ul className="space-y-2 text-slate-300">
                  {t.shopkeeperMandatoryChecks.map((chk, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" strokeWidth={2} />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Part-Swap Traps */}
            <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 space-y-2 text-xs sm:text-[13px]">
              <div className="font-bold text-sm text-amber-200">{t.partSwapTrapsTitle}</div>
              <ul className="list-disc pl-4 space-y-1.5 text-amber-100/85">
                {t.shopkeeperPartSwapTraps.map((trap, i) => (
                  <li key={i}>{trap}</li>
                ))}
              </ul>
            </div>
          </section>

          <SafetyNoticeBanner language={language} />
        </div>
      )}

      {subTab === 'quote' && <QuoteAuditor language={language} />}

      {subTab === 'saved' && (
        <MyBuildsAndAlerts
          language={language}
          savedBuilds={savedBuilds}
          alerts={alerts}
          onLoadBuild={onLoadBuild}
          onDeleteBuild={onDeleteBuild}
          onDeleteAlert={onDeleteAlert}
          onOpenAuthModal={onOpenAuthModal}
          onOpenBellDrawer={onOpenBellDrawer}
        />
      )}

      {subTab === 'partners' && (
        <ComingSoonShopsCard language={language} onNotifyToast={onNotifyToast} />
      )}

      {subTab === 'care' && (
        <PcCareSupportPanel
          language={language}
          onJumpToStoreAudit={() => handleSubTabChange('partners')}
        />
      )}
    </div>
  );
};

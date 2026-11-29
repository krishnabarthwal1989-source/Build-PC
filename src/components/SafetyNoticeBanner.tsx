import React from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { LanguageCode } from '../types/pc.ts';
import { UI_TRANSLATIONS } from '../data/i18n.ts';
import { useAuth } from '../context/AuthContext.tsx';

export const SafetyNoticeBanner: React.FC<{ language: LanguageCode; compact?: boolean }> = ({
  language,
  compact = false,
}) => {
  const t = UI_TRANSLATIONS[language];
  return (
    <div
      className={`rounded-2xl border border-amber-400/25 bg-amber-950/30 backdrop-blur-xl text-amber-100 ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      }`}
    >
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs sm:text-sm font-semibold text-amber-100">{t.safetyTitle}</div>
          <p className="text-xs text-amber-200/80 leading-relaxed">{t.safetyBody}</p>
          <p className="text-[11px] font-medium text-amber-300/85 pt-0.5">
            Zero-Escrow Notice: RigMitra never collects, holds, or routes money for PC purchases or builds. Always pay stores or retailers directly against a proper 18% GST invoice.
          </p>
        </div>
      </div>
    </div>
  );
};

export const SponsoredPartnerCard: React.FC<{
  placement: 'build' | 'news';
  onUpgradePro: () => void;
}> = ({ placement, onUpgradePro }) => {
  const { isPro } = useAuth();
  if (isPro) return null;

  return (
    <div className="rounded-2xl border border-white/[0.10] bg-[#0F111A]/60 backdrop-blur-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
          <span className="uppercase tracking-wider">Hardware Guide Partner</span>
          <span>·</span>
          <span>Keeps RigMitra 100% Free</span>
        </div>
        <div className="text-xs sm:text-sm font-semibold text-white">
          {placement === 'build'
            ? 'Compare UPS Backups, Thermal Paste & Surge Protectors for Indian Power Grids'
            : 'Official Brand Warranty Deals & Cooling Accessories'}
        </div>
        <p className="text-[11px] text-slate-400">
          Always verify live prices and official seller warranty before checkout.
        </p>
      </div>
      <button
        type="button"
        onClick={onUpgradePro}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-300/30 bg-indigo-400/20 text-indigo-100 hover:bg-indigo-400/30 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition"
      >
        <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
        <span>Build Pass (₹99)</span>
      </button>
    </div>
  );
};

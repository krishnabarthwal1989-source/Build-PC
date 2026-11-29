import React from 'react';
import { AlertOctagon, ArrowUpCircle, SlidersHorizontal, X } from 'lucide-react';
import { LanguageCode, OverBudgetAlertState } from '../types/pc.ts';
import { formatINR, formatOverBudgetWarning, getBudgetGuardButtons } from '../data/i18n.ts';

interface OverBudgetGuardBannerProps {
  alert: OverBudgetAlertState;
  language: LanguageCode;
  onIncreaseBudget: () => void;
  onAutoAdjust: () => void;
  onDismiss: () => void;
  compact?: boolean;
}

export const OverBudgetGuardBanner: React.FC<OverBudgetGuardBannerProps> = ({
  alert,
  language,
  onIncreaseBudget,
  onAutoAdjust,
  onDismiss,
  compact = false,
}) => {
  const warningText = formatOverBudgetWarning(language, alert.targetBudgetInr, alert.overageInr);
  const btns = getBudgetGuardButtons(language, alert.suggestedBudgetInr);

  return (
    <div
      role="alert"
      className={`rounded-2xl bg-rose-950/65 backdrop-blur-xl border border-rose-400/40 shadow-[0_8px_32px_rgba(244,63,94,0.18)] text-rose-100 ${
        compact ? 'p-3.5 space-y-2.5' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-rose-500/25 border border-rose-400/40 flex items-center justify-center shrink-0 mt-0.5">
            <AlertOctagon className="w-5 h-5 text-rose-300" strokeWidth={2} />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-rose-200">
              <span>Over-Budget Blocked: {alert.triggerLabel}</span>
              <span className="font-mono-num px-2 py-0.5 rounded-full bg-rose-500/30 border border-rose-400/40 text-white text-[11px] font-bold">
                +{formatINR(alert.overageInr)} Extra
              </span>
            </div>
            <p className="text-sm font-semibold text-white leading-relaxed">{warningText}</p>
            {alert.autoAdjustNote && (
              <p className="text-xs text-rose-200 bg-black/25 border border-rose-400/25 rounded-xl px-3 py-1.5">
                {alert.autoAdjustNote}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss over-budget warning"
          className="p-1.5 rounded-xl border border-rose-400/30 bg-white/[0.06] text-rose-200 hover:bg-rose-500/25 shrink-0 cursor-pointer transition"
        >
          <X className="w-4 h-4" strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
        <button
          type="button"
          onClick={onIncreaseBudget}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/35 hover:bg-rose-500/50 text-white border border-rose-400/50 text-xs sm:text-sm font-semibold transition cursor-pointer"
        >
          <ArrowUpCircle className="w-4 h-4" strokeWidth={2} />
          <span>{btns.increaseBudget}</span>
        </button>

        <button
          type="button"
          onClick={onAutoAdjust}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/[0.14] text-xs sm:text-sm font-semibold transition cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-rose-300" strokeWidth={2} />
          <span>{btns.autoAdjust}</span>
        </button>

        <span className="text-xs font-medium text-rose-200 font-mono-num ml-auto">
          Target: {formatINR(alert.targetBudgetInr)} → Projected: {formatINR(alert.projectedTotalInr)}
        </span>
      </div>
    </div>
  );
};

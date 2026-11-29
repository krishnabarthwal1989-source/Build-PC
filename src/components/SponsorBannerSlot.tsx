import React from 'react';
import { ExternalLink, Megaphone } from 'lucide-react';
import { SponsorBannerRecord } from '../types/pc.ts';

interface Props {
  banner?: SponsorBannerRecord | null;
  compact?: boolean;
}

export const SponsorBannerSlot: React.FC<Props> = ({ banner, compact = false }) => {
  if (!banner || !banner.active) return null;

  return (
    <aside
      aria-label="Featured Tech Partner Sponsored Slot"
      className={`cosmic-glass rounded-2xl transition-colors ${compact ? 'p-4' : 'p-5'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-200">
          <Megaphone className="h-3.5 w-3.5 text-indigo-300" strokeWidth={2} />
          {banner.badgeText || 'Featured Tech Partner · Sponsored'}
        </span>
        <span className="text-xs font-medium text-slate-400">{banner.partnerName}</span>
      </div>

      <div className={compact ? 'space-y-2.5' : 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'}>
        <div className="space-y-1">
          <h3 className={`${compact ? 'text-base' : 'text-lg'} font-bold text-white leading-snug`}>
            {banner.headline}
          </h3>
          {banner.subtext && (
            <p className="text-xs sm:text-[13px] leading-relaxed text-slate-400">{banner.subtext}</p>
          )}
        </div>

        <a
          href={banner.ctaUrl && banner.ctaUrl !== '#' ? banner.ctaUrl : '#sponsor-partner'}
          target={banner.ctaUrl && banner.ctaUrl.startsWith('http') ? '_blank' : undefined}
          rel={banner.ctaUrl && banner.ctaUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
          onClick={(e) => {
            if (!banner.ctaUrl || banner.ctaUrl === '#') {
              e.preventDefault();
            }
          }}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-300/35 bg-indigo-400/20 hover:bg-indigo-400/30 px-4 py-2 text-xs sm:text-sm font-semibold text-indigo-100 transition cursor-pointer"
        >
          <span>{banner.ctaLabel || 'Explore Offer'}</span>
          <ExternalLink className="h-4 w-4" strokeWidth={2} />
        </a>
      </div>
    </aside>
  );
};

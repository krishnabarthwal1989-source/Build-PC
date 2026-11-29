import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Newspaper,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { LanguageCode, MarketNewsItem } from '../types/pc.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { pickBilingualText } from '../data/i18n.ts';

interface PriceRadarBoardProps {
  language: LanguageCode;
  newsItems: MarketNewsItem[];
  lastRefreshedAt: string;
  onRefreshLive: () => Promise<{ groundingSources?: Array<{ title: string; uri: string }> }>;
  onOpenAuthModal: () => void;
  onStatusNotify?: (msg: string) => void;
}

export const PriceRadarBoard: React.FC<PriceRadarBoardProps> = ({
  language,
  newsItems,
  lastRefreshedAt,
  onRefreshLive,
  onStatusNotify,
}) => {
  const { isPro } = useAuth();
  const [category, setCategory] = useState<'ALL' | 'GPU' | 'RAM' | 'SSD' | 'CPU' | 'Macro'>('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [groundingSources, setGroundingSources] = useState<Array<{ title: string; uri: string }>>([]);

  const filtered =
    category === 'ALL' ? newsItems : newsItems.filter((n) => n.category === category);

  const handleCategoryChange = (cat: 'ALL' | 'GPU' | 'RAM' | 'SSD' | 'CPU' | 'Macro') => {
    setCategory(cat);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onStatusNotify?.(`Filtered News Radar: ${cat === 'ALL' ? 'All Updates' : cat}`);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await onRefreshLive();
      if (res.groundingSources) setGroundingSources(res.groundingSources);
      onStatusNotify?.('✓ Market Radar refreshed!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg || 'Live market refresh failed. Showing cached briefings.');
    } finally {
      setRefreshing(false);
    }
  };

  const renderSignalBadge = (signal: MarketNewsItem['signal']) => {
    if (signal === 'BUY_NOW') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 rounded-full">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" strokeWidth={2} /> BUY NOW
        </span>
      );
    }
    if (signal === 'LOW_STOCK') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-200 bg-rose-500/15 border border-rose-400/35 px-2.5 py-1 rounded-full">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" strokeWidth={2} /> LOW STOCK
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 bg-amber-500/15 border border-amber-400/35 px-2.5 py-1 rounded-full">
        <Clock className="w-3.5 h-3.5 text-amber-400" strokeWidth={2} /> WAIT / WATCH
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="cosmic-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-400/30 bg-indigo-500/20">
                <Newspaper className="w-4 h-4 text-indigo-200" strokeWidth={2} />
              </span>
              <span>Daily PC Hardware &amp; Supply-Chain Radar</span>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
              GPU, AI Wafers, DRAM/NAND &amp; 18% GST Watch
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-400">
              {isPro
                ? 'Build Pass Active · Priority real-time refresh enabled'
                : `Cached Daily Feed · Last updated ${new Date(lastRefreshedAt).toLocaleDateString('en-IN')}`}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 text-white text-sm font-semibold transition whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer shadow-[0_0_20px_rgba(99,102,241,0.28)]"
          >
            {refreshing ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
            ) : (
              <RefreshCw className="w-4 h-4" strokeWidth={2} />
            )}
            <span>{refreshing ? 'Refreshing Radar...' : 'Refresh Market Radar'}</span>
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'GPU', 'RAM', 'SSD', 'CPU', 'Macro'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                category === cat
                  ? 'bg-indigo-500/25 border-indigo-400/50 text-white'
                  : 'bg-white/[0.05] border-white/[0.10] text-slate-300 hover:bg-white/[0.11] hover:text-white'
              }`}
            >
              {cat === 'ALL' ? 'All Updates' : cat}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl bg-amber-950/50 border border-amber-400/35 px-4 py-3 text-xs font-medium text-amber-200">
            {error}
          </div>
        )}
      </section>

      {/* News Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article
            key={item.slug}
            className="cosmic-glass rounded-2xl p-5 flex flex-col justify-between gap-4 h-full hover:border-white/[0.18] transition"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {renderSignalBadge(item.signal)}
                <span className="text-xs font-semibold text-slate-400 font-mono-num">
                  {item.category} · {item.priceTrendPct}
                </span>
              </div>

              <h2 className="font-display font-bold text-lg text-white leading-snug">
                {item.headline}
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {pickBilingualText(language, item.summaryHinglish, item.summaryEnglish)}
              </p>
            </div>

            <div className="pt-3 border-t border-white/[0.08] space-y-1.5 text-xs text-slate-400">
              <div>
                <span className="font-semibold text-slate-200">Supply Driver: </span>
                {item.impactDriver}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>Sources: {item.sources.join(' · ')}</span>
                <span
                  className={`font-semibold ${
                    item.isLiveGrounded ? 'text-[#34D399]' : 'text-amber-300'
                  }`}
                >
                  {item.isLiveGrounded ? 'Live Web-Grounded' : 'Cached Briefing'}
                </span>
              </div>
            </div>
          </article>
        ))}
      </section>

      {groundingSources.length > 0 && (
        <div className="cosmic-glass rounded-2xl p-5 space-y-2.5">
          <div className="text-xs font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-300" strokeWidth={2} /> Live Grounding Citations
          </div>
          <div className="flex flex-wrap gap-2">
            {groundingSources.map((src, idx) => (
              <a
                key={idx}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-medium text-indigo-200"
              >
                <span className="truncate max-w-[220px]">{src.title}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

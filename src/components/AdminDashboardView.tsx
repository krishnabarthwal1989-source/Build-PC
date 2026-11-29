import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Megaphone,
  RefreshCw,
  Save,
  Sliders,
  Sparkles,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import {
  CachedComponentPriceRecord,
  FeatureVoteStats,
  ShopkeeperLeadRecord,
  SponsorBannerRecord,
  SyncLogRecord,
} from '../types/pc.ts';
import { safeFetchJson } from '../lib/safeFetchJson.ts';
import { formatINR } from '../data/i18n.ts';
import { TWENTY_INDIAN_PRICE_SOURCES } from '../data/hardwareCatalog.ts';

interface AdminLaunchStats {
  totalUsers: number;
  activeBuilds: number;
  shopkeeperFeatureVotes: number;
  buildPassesSold: number;
  activeSponsors: number;
  totalRevenueInr: number;
  shopkeeperLeadsCount: number;
}

interface AiFeatureToggles {
  buildChatEnabled: boolean;
  photoVerificationEnabled: boolean;
  newsGeneratorEnabled: boolean;
  careChatEnabled: boolean;
}

interface Props {
  onClose: () => void;
  onPricesUpdated: (prices: CachedComponentPriceRecord[]) => void;
  onSponsorsUpdated: (banners: SponsorBannerRecord[]) => void;
  onNotifyToast: (msg: string) => void;
}

const EMPTY_SPONSOR_DRAFT = (placement: 'top_builder' | 'build_sidebar'): SponsorBannerRecord => ({
  placement,
  partnerName: '',
  headline: '',
  subtext: '',
  ctaLabel: 'Learn More',
  ctaUrl: 'https://',
  badgeText: 'Featured Tech Partner · Sponsored',
  active: true,
});

export const AdminDashboardView: React.FC<Props> = ({
  onClose,
  onPricesUpdated,
  onSponsorsUpdated,
  onNotifyToast,
}) => {
  const [subTab, setSubTab] = useState<'prices' | 'sponsors' | 'leads' | 'ai'>('prices');
  const [launchStats, setLaunchStats] = useState<AdminLaunchStats>({
    totalUsers: 0,
    activeBuilds: 0,
    shopkeeperFeatureVotes: 0,
    buildPassesSold: 0,
    activeSponsors: 0,
    totalRevenueInr: 0,
    shopkeeperLeadsCount: 0,
  });
  const [prices, setPrices] = useState<CachedComponentPriceRecord[]>([]);
  const [syncLogs, setSyncLogs] = useState<SyncLogRecord[]>([]);
  const [banners, setBanners] = useState<SponsorBannerRecord[]>([]);
  const [leads, setLeads] = useState<ShopkeeperLeadRecord[]>([]);
  const [voteStats, setVoteStats] = useState<FeatureVoteStats | null>(null);
  const [aiToggles, setAiToggles] = useState<AiFeatureToggles>({
    buildChatEnabled: true,
    photoVerificationEnabled: true,
    newsGeneratorEnabled: true,
    careChatEnabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [savingAiToggle, setSavingAiToggle] = useState<string | null>(null);

  const [selectedPartId, setSelectedPartId] = useState('');
  const [overridePrice, setOverridePrice] = useState('');
  const [overrideSource, setOverrideSource] = useState('Admin Manual Override (Verified Indian Street Rate)');
  const [savingOverride, setSavingOverride] = useState(false);

  const [sponsorDrafts, setSponsorDrafts] = useState<Record<'top_builder' | 'build_sidebar', SponsorBannerRecord>>({
    top_builder: EMPTY_SPONSOR_DRAFT('top_builder'),
    build_sidebar: EMPTY_SPONSOR_DRAFT('build_sidebar'),
  });
  const [savingSponsorSlot, setSavingSponsorSlot] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const [statsRes, cacheRes, sponsorRes, leadRes, aiRes] = await Promise.all([
      safeFetchJson<{ stats: AdminLaunchStats }>('/api/admin/stats'),
      safeFetchJson<{ prices: CachedComponentPriceRecord[]; syncLogs: SyncLogRecord[] }>('/api/cache/prices'),
      safeFetchJson<{ banners: SponsorBannerRecord[] }>('/api/sponsors'),
      safeFetchJson<{ leads: ShopkeeperLeadRecord[]; stats: FeatureVoteStats }>('/api/admin/leads'),
      safeFetchJson<{ toggles: AiFeatureToggles }>('/api/admin/ai-toggles'),
    ]);

    if (statsRes.ok && statsRes.data?.stats) {
      setLaunchStats(statsRes.data.stats);
    }
    if (cacheRes.ok && cacheRes.data) {
      setPrices(cacheRes.data.prices || []);
      setSyncLogs(cacheRes.data.syncLogs || []);
      if (cacheRes.data.prices?.length && !selectedPartId) {
        setSelectedPartId(cacheRes.data.prices[0].partId);
        setOverridePrice(String(cacheRes.data.prices[0].onlinePriceInr));
      }
    }
    if (sponsorRes.ok && sponsorRes.data) {
      const liveBanners = sponsorRes.data.banners || [];
      setBanners(liveBanners);
      setSponsorDrafts({
        top_builder:
          liveBanners.find((b) => b.placement === 'top_builder') || EMPTY_SPONSOR_DRAFT('top_builder'),
        build_sidebar:
          liveBanners.find((b) => b.placement === 'build_sidebar') || EMPTY_SPONSOR_DRAFT('build_sidebar'),
      });
    }
    if (leadRes.ok && leadRes.data) {
      setLeads(leadRes.data.leads || []);
      setVoteStats(leadRes.data.stats || null);
    }
    if (aiRes.ok && aiRes.data?.toggles) {
      setAiToggles(aiRes.data.toggles);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleForceSync = async () => {
    setSyncing(true);
    const res = await safeFetchJson<{
      success: boolean;
      prices: CachedComponentPriceRecord[];
      syncLogs: SyncLogRecord[];
    }>('/api/admin/sync-prices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ triggerType: 'admin_force_sync' }),
    });
    setSyncing(false);
    if (res.ok && res.data) {
      setPrices(res.data.prices || []);
      setSyncLogs(res.data.syncLogs || []);
      onPricesUpdated(res.data.prices || []);
      onNotifyToast('✓ Synced 20 Indian sources!');
    } else {
      onNotifyToast(res.error || 'Sync failed.');
    }
  };

  const handleManualOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartId || !overridePrice) return;
    setSavingOverride(true);
    const res = await safeFetchJson<{
      success: boolean;
      prices: CachedComponentPriceRecord[];
      syncLogs: SyncLogRecord[];
    }>('/api/admin/override-price', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        partId: selectedPartId,
        onlinePriceInr: Number(overridePrice),
        sourceSummary: overrideSource,
      }),
    });
    setSavingOverride(false);
    if (res.ok && res.data) {
      setPrices(res.data.prices || []);
      setSyncLogs(res.data.syncLogs || []);
      onPricesUpdated(res.data.prices || []);
      onNotifyToast('✓ Manual price override applied!');
    } else {
      onNotifyToast(res.error || 'Override failed.');
    }
  };

  const handleSaveSponsor = async (placement: 'top_builder' | 'build_sidebar') => {
    const draft = sponsorDrafts[placement];
    if (!draft.partnerName.trim() || !draft.headline.trim()) {
      onNotifyToast('Enter Sponsor Name and Headline first.');
      return;
    }
    setSavingSponsorSlot(placement);
    const res = await safeFetchJson<{ success: boolean; banners: SponsorBannerRecord[] }>('/api/admin/sponsors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    setSavingSponsorSlot(null);
    if (res.ok && res.data) {
      const updated = res.data.banners || [];
      setBanners(updated);
      onSponsorsUpdated(updated);
      setLaunchStats((prev) => ({
        ...prev,
        activeSponsors: updated.filter((b) => b.active).length,
      }));
      onNotifyToast('✓ Sponsor banner saved!');
    } else {
      onNotifyToast(res.error || 'Failed to update sponsor banner.');
    }
  };

  const handleDeleteSponsor = async (placement: 'top_builder' | 'build_sidebar') => {
    setSavingSponsorSlot(placement);
    const res = await safeFetchJson<{ success: boolean; banners: SponsorBannerRecord[] }>(
      `/api/admin/sponsors/${placement}`,
      { method: 'DELETE' }
    );
    setSavingSponsorSlot(null);
    if (res.ok && res.data) {
      const updated = res.data.banners || [];
      setBanners(updated);
      onSponsorsUpdated(updated);
      setSponsorDrafts((prev) => ({ ...prev, [placement]: EMPTY_SPONSOR_DRAFT(placement) }));
      setLaunchStats((prev) => ({
        ...prev,
        activeSponsors: updated.filter((b) => b.active).length,
      }));
      onNotifyToast('✓ Sponsor banner removed!');
    }
  };

  const handleToggleAiFeature = async (key: keyof AiFeatureToggles) => {
    setSavingAiToggle(key);
    const nextVal = !aiToggles[key];
    const res = await safeFetchJson<{ success: boolean; toggles: AiFeatureToggles }>('/api/admin/ai-toggles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [key]: nextVal }),
    });
    setSavingAiToggle(null);
    if (res.ok && res.data?.toggles) {
      setAiToggles(res.data.toggles);
      onNotifyToast(`✓ ${key} ${nextVal ? 'enabled' : 'paused'}`);
    } else {
      onNotifyToast(res.error || 'Could not update AI setting.');
    }
  };

  const updateDraftLocal = (
    placement: 'top_builder' | 'build_sidebar',
    patch: Partial<SponsorBannerRecord>
  ) => {
    setSponsorDrafts((prev) => ({
      ...prev,
      [placement]: { ...prev[placement], ...patch },
    }));
  };

  const inputCls =
    'w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none';

  return (
    <section className="space-y-6">
      {/* Header Bar */}
      <div className="cosmic-glass rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/25 border border-indigo-400/40 text-indigo-200">
            <Sliders className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight">
              RigMitra Admin Console
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-400">
              Live Launch Counters, 20-Source Cached Price Sync, AI Feature Toggles, Sponsor Banners &amp; Shop Leads
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.06] hover:bg-white/[0.14] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition cursor-pointer"
        >
          <X className="h-4 w-4" strokeWidth={2} />
          <span>Back to Builder</span>
        </button>
      </div>

      {/* Real Database Launch Metrics Strip (Starts Honestly at 0) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Users', value: String(launchStats.totalUsers), color: 'text-white' },
          { label: 'Active Builds', value: String(launchStats.activeBuilds), color: 'text-indigo-300' },
          { label: 'Shop Feature Votes', value: String(launchStats.shopkeeperFeatureVotes), color: 'text-[#34D399]' },
          { label: 'Build Passes Sold', value: String(launchStats.buildPassesSold), color: 'text-white' },
          { label: 'Active Sponsors', value: String(launchStats.activeSponsors), color: 'text-indigo-300' },
          { label: 'Total Revenue', value: formatINR(launchStats.totalRevenueInr), color: 'text-[#34D399]' },
        ].map((metric) => (
          <div
            key={metric.label}
            className="cosmic-glass rounded-2xl p-4 flex flex-col justify-between"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {metric.label}
            </div>
            <div className={`text-2xl font-display font-extrabold font-mono-num mt-1 ${metric.color}`}>
              {loading ? '—' : metric.value}
            </div>
          </div>
        ))}
      </div>

      {/* Sub-Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { key: 'prices', label: '20-Source Price Sync', icon: Database },
          { key: 'ai', label: 'AI Feature Toggles', icon: Sparkles },
          { key: 'sponsors', label: `Sponsor Banners (${launchStats.activeSponsors}/2)`, icon: Megaphone },
          { key: 'leads', label: `Shopkeeper Leads (${leads.length})`, icon: Store },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setSubTab(tab.key as 'prices' | 'sponsors' | 'leads' | 'ai')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                active
                  ? 'border-indigo-400/50 bg-indigo-500/25 text-white shadow-[0_0_20px_rgba(99,102,241,0.25)]'
                  : 'border-white/[0.10] bg-white/[0.05] text-slate-300 hover:bg-white/[0.10] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="cosmic-glass rounded-2xl p-10 text-center text-sm font-medium text-slate-400">
          Loading Admin Console from database...
        </div>
      ) : (
        <>
          {/* TAB 1: 20-SOURCE PRICE CACHE & MANUAL OVERRIDE */}
          {subTab === 'prices' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 cosmic-glass rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="text-lg font-display font-bold text-white">
                      Background Auto-Update Engine
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-400">
                      Pages always read from cached database prices (&lt;50ms load time on mobile data). Run a Force Sync across all 20 Indian online &amp; offline sources anytime.
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {TWENTY_INDIAN_PRICE_SOURCES.slice(0, 10).map((s) => (
                        <span
                          key={s.id}
                          className="rounded-full border border-white/[0.10] bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-medium text-slate-200"
                        >
                          {s.name}
                        </span>
                      ))}
                      <span className="rounded-full border border-indigo-400/40 bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-100">
                        +10 More Sources
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={handleForceSync}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 px-5 py-3 text-sm font-semibold text-white transition cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} strokeWidth={2} />
                    <span>{syncing ? 'Syncing 20 Indian Sources...' : 'Force Sync All 20 Sources Now'}</span>
                  </button>
                </div>

                <form
                  onSubmit={handleManualOverride}
                  className="lg:col-span-7 cosmic-glass rounded-2xl p-5 space-y-4"
                >
                  <div>
                    <h2 className="text-lg font-display font-bold text-white">
                      Manual Price Override
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-400">
                      Instantly override any component’s cached street price. Manual overrides persist across automated sync cycles.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Select Component
                      </label>
                      <select
                        value={selectedPartId}
                        onChange={(e) => {
                          setSelectedPartId(e.target.value);
                          const found = prices.find((p) => p.partId === e.target.value);
                          if (found) setOverridePrice(String(found.onlinePriceInr));
                        }}
                        className={inputCls}
                      >
                        {prices.map((p) => (
                          <option key={p.partId} value={p.partId} className="bg-[#0B0D16]">
                            [{p.slot.toUpperCase()}] {p.name} ({formatINR(p.onlinePriceInr)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        New Cached Online Price (₹)
                      </label>
                      <input
                        type="number"
                        min={500}
                        step={50}
                        required
                        value={overridePrice}
                        onChange={(e) => setOverridePrice(e.target.value)}
                        className={`${inputCls} font-mono-num font-bold`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Source / Override Reason
                    </label>
                    <input
                      type="text"
                      value={overrideSource}
                      onChange={(e) => setOverrideSource(e.target.value)}
                      className={inputCls}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingOverride}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/25 hover:bg-emerald-500/35 px-5 py-2.5 text-sm font-semibold text-emerald-100 transition cursor-pointer disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" strokeWidth={2} />
                    <span>{savingOverride ? 'Saving Override...' : 'Apply Manual Price Override'}</span>
                  </button>
                </form>
              </div>

              <div className="cosmic-glass rounded-2xl p-5 space-y-3">
                <h3 className="text-base font-bold text-white">Recent Automated &amp; Admin Sync Logs</h3>
                {syncLogs.length === 0 ? (
                  <p className="text-sm text-slate-400">No sync runs recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {syncLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-2.5 text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#34D399] shrink-0" strokeWidth={2} />
                          <span className="font-medium text-white">{log.summary}</span>
                        </div>
                        <span className="text-xs text-slate-400">
                          {log.triggerType} · {new Date(log.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: AI FEATURE TOGGLES */}
          {subTab === 'ai' && (
            <div className="cosmic-glass rounded-2xl p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-lg font-display font-bold text-white">
                  AI Feature Toggles (Admin Settings)
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-400 mt-1">
                  Managed directly inside app admin state using only the built-in Gemini API key — zero custom secret environment variables required.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(
                  [
                    {
                      key: 'buildChatEnabled',
                      title: 'PC Buddy AI Chat & Build Insights',
                      desc: 'Conversational build advice, game FPS checks, quote auditor, and Build vs. Pre-built analysis.',
                    },
                    {
                      key: 'newsGeneratorEnabled',
                      title: 'AI Hardware News & Price Radar Refresh',
                      desc: 'Live Gemini summary refresh for GPU, RAM, SSD, and Indian hardware pricing trends.',
                    },
                    {
                      key: 'careChatEnabled',
                      title: 'PC Care Self-Serve AI Troubleshooter',
                      desc: '24/7 automated hardware troubleshooting and safety checklists in PC Care.',
                    },
                    {
                      key: 'photoVerificationEnabled',
                      title: 'AI Multi-Angle Photo Verification',
                      desc: 'Automated 10-pass photo inspection for seal checks and component mismatch detection.',
                    },
                  ] as const
                ).map((item) => {
                  const enabled = aiToggles[item.key];
                  return (
                    <div
                      key={item.key}
                      className="rounded-xl border border-white/[0.10] bg-white/[0.04] p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-white">{item.title}</div>
                        <p className="text-xs text-slate-400">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        disabled={savingAiToggle === item.key}
                        onClick={() => handleToggleAiFeature(item.key)}
                        className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                          enabled
                            ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/[0.12] bg-white/[0.06] text-slate-300'
                        }`}
                      >
                        {enabled ? 'Enabled' : 'Paused'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: SPONSOR BANNERS MANAGER */}
          {subTab === 'sponsors' && (
            <div className="space-y-4">
              {banners.length === 0 && (
                <div className="cosmic-glass rounded-xl px-4 py-3 text-xs sm:text-sm font-medium text-slate-300">
                  0 active sponsors configured. Fill in either placement below to publish a live partner banner.
                </div>
              )}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {(['top_builder', 'build_sidebar'] as const).map((placement) => {
                  const b = sponsorDrafts[placement];
                  const isSaved = banners.some((item) => item.placement === placement);
                  return (
                    <div key={placement} className="cosmic-glass rounded-2xl p-5 space-y-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                            Placement: {placement === 'top_builder' ? 'Top of Builder' : 'Build Summary Sidebar'}
                          </span>
                          <h3 className="text-base font-bold text-white">
                            {b.partnerName || 'Empty Slot (No Sponsor)'}
                          </h3>
                        </div>
                        <label className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-3 py-1 text-xs font-semibold text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={b.active}
                            onChange={(e) => updateDraftLocal(placement, { active: e.target.checked })}
                            className="h-3.5 w-3.5 accent-indigo-400"
                          />
                          <span>{b.active ? 'Active' : 'Hidden'}</span>
                        </label>
                      </div>

                      <div className="space-y-2.5">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Sponsor Name</label>
                          <input
                            type="text"
                            placeholder="e.g. Authorized Brand Partner"
                            value={b.partnerName}
                            onChange={(e) => updateDraftLocal(placement, { partnerName: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Headline</label>
                          <input
                            type="text"
                            placeholder="Partner headline..."
                            value={b.headline}
                            onChange={(e) => updateDraftLocal(placement, { headline: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
                          <textarea
                            rows={2}
                            placeholder="Short description..."
                            value={b.subtext}
                            onChange={(e) => updateDraftLocal(placement, { subtext: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1">CTA Button Text</label>
                            <input
                              type="text"
                              value={b.ctaLabel}
                              onChange={(e) => updateDraftLocal(placement, { ctaLabel: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1">CTA URL</label>
                            <input
                              type="text"
                              value={b.ctaUrl}
                              onChange={(e) => updateDraftLocal(placement, { ctaUrl: e.target.value })}
                              className={inputCls}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={savingSponsorSlot === placement}
                          onClick={() => handleSaveSponsor(placement)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-400/45 bg-indigo-500/30 hover:bg-indigo-500/45 px-4 py-2.5 text-sm font-semibold text-white transition cursor-pointer"
                        >
                          <Save className="h-4 w-4" strokeWidth={2} />
                          <span>{savingSponsorSlot === placement ? 'Saving...' : 'Save Sponsor Slot'}</span>
                        </button>
                        {isSaved && (
                          <button
                            type="button"
                            disabled={savingSponsorSlot === placement}
                            onClick={() => handleDeleteSponsor(placement)}
                            className="inline-flex items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/30 px-3.5 py-2.5 text-rose-200 transition cursor-pointer"
                            title="Remove Sponsor"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={2} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: CAPTURED SHOPKEEPER LEADS & VOTES */}
          {subTab === 'leads' && (
            <div className="space-y-5">
              {voteStats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="cosmic-glass rounded-2xl p-4">
                    <div className="text-xs font-medium text-slate-400 uppercase">Total Votes</div>
                    <div className="text-3xl font-display font-extrabold text-white font-mono-num">
                      {voteStats.totalVotes}
                    </div>
                  </div>
                  <div className="cosmic-glass rounded-2xl p-4">
                    <div className="text-xs font-medium text-slate-400 uppercase">PC Buyers</div>
                    <div className="text-3xl font-display font-extrabold text-indigo-300 font-mono-num">
                      {voteStats.buyerVotes}
                    </div>
                  </div>
                  <div className="cosmic-glass rounded-2xl p-4">
                    <div className="text-xs font-medium text-slate-400 uppercase">Shopkeepers</div>
                    <div className="text-3xl font-display font-extrabold text-[#34D399] font-mono-num">
                      {voteStats.shopkeeperVotes}
                    </div>
                  </div>
                  <div className="cosmic-glass rounded-2xl p-4">
                    <div className="text-xs font-medium text-slate-400 uppercase">Interested Shops</div>
                    <div className="text-3xl font-display font-extrabold text-white font-mono-num">
                      {leads.length}
                    </div>
                  </div>
                </div>
              )}

              <div className="cosmic-glass rounded-2xl p-5 space-y-3">
                <h3 className="text-base font-bold text-white">Captured Shopkeeper Onboarding Leads</h3>
                {leads.length === 0 ? (
                  <p className="text-sm text-slate-400 py-4">
                    0 shopkeeper leads so far. When a PC shop owner completes the voting form on the Coming Soon tab, they appear here immediately.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-white/[0.10] text-xs uppercase text-slate-400">
                          <th className="py-2.5 pr-4">Shop Name</th>
                          <th className="py-2.5 pr-4">City / Market</th>
                          <th className="py-2.5 pr-4">Phone / Email</th>
                          <th className="py-2.5">Submitted</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.07]">
                        {leads.map((l) => (
                          <tr key={l.id}>
                            <td className="py-3 pr-4 font-semibold text-white">{l.shopName}</td>
                            <td className="py-3 pr-4 text-slate-300">{l.cityMarket}</td>
                            <td className="py-3 pr-4 font-medium text-indigo-300">{l.contactInfo}</td>
                            <td className="py-3 text-xs text-slate-400">
                              {new Date(l.createdAt).toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};

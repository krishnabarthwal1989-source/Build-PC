import React, { useState } from 'react';
import { Bell, Bookmark, Check, Scale, Sparkles, Trash2 } from 'lucide-react';
import {
  BuildPreferences,
  GeneratedBuild,
  LanguageCode,
  SavedBuildRecord,
  UserPriceAlertRecord,
} from '../types/pc.ts';
import { formatINR } from '../data/i18n.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface MyBuildsAndAlertsProps {
  language: LanguageCode;
  savedBuilds: SavedBuildRecord[];
  alerts: UserPriceAlertRecord[];
  onLoadBuild: (prefs: BuildPreferences) => void;
  onDeleteBuild: (id: number) => Promise<void>;
  onDeleteAlert: (id: number) => Promise<void>;
  onOpenAuthModal: () => void;
  onOpenBellDrawer: () => void;
}

export const MyBuildsAndAlerts: React.FC<MyBuildsAndAlertsProps> = ({
  savedBuilds,
  alerts,
  onLoadBuild,
  onDeleteBuild,
  onDeleteAlert,
  onOpenAuthModal,
  onOpenBellDrawer,
}) => {
  const { isSignedIn, isPro } = useAuth();
  const [compareIds, setCompareIds] = useState<number[]>([]);

  const toggleCompare = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedBuilds = compareIds
    .map((id) => savedBuilds.find((b) => b.id === id))
    .filter(Boolean) as SavedBuildRecord[];

  if (!isSignedIn) {
    return (
      <div className="cosmic-glass rounded-2xl p-8 text-center space-y-3">
        <Bookmark className="w-8 h-8 text-indigo-300 mx-auto" />
        <h3 className="font-display font-bold text-lg text-white">
          Sign In Free to Sync Your Wishlists &amp; Alerts
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Your saved PC builds and target-price watches stay permanently synced to your email account across devices.
        </p>
        <button
          type="button"
          onClick={onOpenAuthModal}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 border border-indigo-400/45 text-white text-xs font-semibold cursor-pointer"
        >
          Sign In Free
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Saved Builds & Side-by-Side Comparison */}
      <section className="cosmic-glass rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-indigo-300" /> Saved Builds &amp; Wishlists ({savedBuilds.length})
            </h3>
            <p className="text-xs text-slate-400">
              {isPro
                ? 'Build Pass Active: Unlimited saved builds + side-by-side comparison.'
                : 'Free Tier: 1 active saved build & wishlist. Unlock ₹99 one-time Build Pass for unlimited builds & comparisons.'}
            </p>
          </div>
          {!isPro && (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-400/20 border border-indigo-300/30 text-indigo-100 hover:bg-indigo-400/30 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" /> Unlock Build Pass · ₹99
            </button>
          )}
        </div>

        {savedBuilds.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/[0.15] bg-white/[0.02] p-6 text-center text-xs text-slate-400">
            No saved builds yet. Open <strong className="text-white">Parts</strong> and tap <strong className="text-white">Save Wishlist</strong>.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {savedBuilds.map((b) => {
              const selectedForCompare = compareIds.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border p-4 space-y-2.5 transition ${
                    selectedForCompare
                      ? 'border-indigo-400/50 bg-indigo-500/15'
                      : 'border-white/[0.10] bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-sm text-white">{b.title}</h4>
                      <div className="text-[11px] text-slate-400">
                        Saved {new Date(b.createdAt).toLocaleDateString('en-IN')} · ~{b.wattage}W est. draw
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteBuild(b.id)}
                      className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                      aria-label="Delete saved build"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono-num">
                    <span className="text-slate-300">
                      Online Ref: <strong className="text-white">{formatINR(b.totalOnlinePrice)}</strong>
                    </span>
                    <span className="text-[#34D399]">
                      Offline Est: <strong>{formatINR(b.totalOfflineLow)}–{formatINR(b.totalOfflineHigh)}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          const parsed = JSON.parse(b.preferencesJson) as BuildPreferences;
                          onLoadBuild(parsed);
                        } catch {
                          // ignore
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/30 hover:bg-indigo-500/45 border border-indigo-400/45 text-white text-xs font-semibold cursor-pointer"
                    >
                      Load into Builder
                    </button>
                    {savedBuilds.length >= 2 && (
                      <button
                        type="button"
                        onClick={() => toggleCompare(b.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                          selectedForCompare
                            ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/45'
                            : 'bg-white/[0.06] text-slate-200 border-white/[0.12] hover:bg-white/[0.12]'
                        }`}
                      >
                        {selectedForCompare ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
                        <span>{selectedForCompare ? 'Comparing' : 'Compare'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Side-by-Side Comparison Table */}
        {comparedBuilds.length === 2 && (
          <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-4 space-y-2">
            <div className="text-xs font-bold text-indigo-200">Side-by-Side Build Comparison</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left bg-black/25 rounded-xl overflow-hidden border border-white/[0.10]">
                <thead className="bg-white/[0.05] border-b border-white/[0.08] text-slate-300">
                  <tr>
                    <th className="px-3 py-2">Slot</th>
                    <th className="px-3 py-2">{comparedBuilds[0].title}</th>
                    <th className="px-3 py-2">{comparedBuilds[1].title}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.07]">
                  {(() => {
                    const p1 = JSON.parse(comparedBuilds[0].buildPayloadJson) as GeneratedBuild;
                    const p2 = JSON.parse(comparedBuilds[1].buildPayloadJson) as GeneratedBuild;
                    return (p1.components || []).slice(0, 8).map((c, idx) => (
                      <tr key={c.slot}>
                        <td className="px-3 py-2 font-semibold text-slate-400">{c.slotLabel}</td>
                        <td className="px-3 py-2 text-white">{c.name}</td>
                        <td className="px-3 py-2 text-white">{p2.components?.[idx]?.name || '—'}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Active Price-Drop Alerts */}
      <section className="cosmic-glass rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-300" /> Target Price Alerts ({alerts.length})
            </h3>
            <p className="text-xs text-slate-400">
              Instant Web Push + In-App Bell notifications when tracked parts hit your target INR price.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBellDrawer}
            className="px-3 py-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/20 text-indigo-100 text-xs font-semibold hover:bg-indigo-500/35 cursor-pointer"
          >
            Open Bell Drawer
          </button>
        </div>

        {alerts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/[0.15] bg-white/[0.02] p-5 text-center text-xs text-slate-400">
            No price alerts configured yet. Tap <strong className="text-white">Price Alert</strong> on any component card.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.08] border border-white/[0.10] bg-white/[0.03] rounded-xl">
            {alerts.map((a) => (
              <div key={a.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-white">{a.partName}</div>
                  <div className="text-slate-400 font-mono-num">
                    Target: <strong className="text-indigo-300">{formatINR(a.targetPriceInr)}</strong> · Ref:{' '}
                    {formatINR(a.currentBestPriceInr)} · Status: <strong className="uppercase text-slate-200">{a.status}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAlert(a.id)}
                  className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                  aria-label="Delete alert"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

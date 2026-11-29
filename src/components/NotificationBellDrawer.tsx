import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  ExternalLink,
  Mail,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { UserPriceAlertRecord } from '../types/pc.ts';
import { formatINR } from '../data/i18n.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface NotificationBellDrawerProps {
  open: boolean;
  onClose: () => void;
  alerts: UserPriceAlertRecord[];
  onRefreshAlerts: () => Promise<void>;
  onCheckDrop: (alertId: number) => Promise<void>;
  onDeleteAlert: (alertId: number) => Promise<void>;
  onOpenProModal: () => void;
}

export const NotificationBellDrawer: React.FC<NotificationBellDrawerProps> = ({
  open,
  onClose,
  alerts,
  onCheckDrop,
  onDeleteAlert,
  onOpenProModal,
}) => {
  const { isPro, isSignedIn } = useAuth();
  const [pushPermission, setPushPermission] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [checkingId, setCheckingId] = useState<number | null>(null);

  if (!open) return null;

  const requestPushPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPushPermission('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setPushPermission(perm);
    if (perm === 'granted') {
      new Notification('RigMitra Price Alerts Enabled', {
        body: 'You will receive instant browser push alerts whenever a watched component hits your target price.',
      });
    }
  };

  const handleTestDrop = async (alert: UserPriceAlertRecord) => {
    setCheckingId(alert.id);
    try {
      await onCheckDrop(alert.id);
    } finally {
      setCheckingId(null);
    }
  };

  const triggeredAlerts = alerts.filter((a) => a.status === 'triggered');
  const activeAlerts = alerts.filter((a) => a.status === 'active');

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#0B0D16]/95 backdrop-blur-2xl h-full shadow-2xl border-l border-white/[0.10] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/35 flex items-center justify-center text-indigo-300">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-base">
                Price-Drop Alerts &amp; Bell
              </h2>
              <p className="text-xs text-slate-400">
                {isPro
                  ? 'Build Pass Active · Unlimited Push & Email Alerts'
                  : 'Free Tier (1 Alert) · Unlock ₹99 One-Time Build Pass'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-white/[0.10] bg-white/[0.06] text-slate-200 hover:bg-white/[0.14] cursor-pointer"
            aria-label="Close notifications"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Browser Push Permission Bar */}
        <div className="px-5 py-3 bg-white/[0.03] border-b border-white/[0.08] flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-semibold text-white block">Browser Web Push Status</span>
            <span className="text-slate-400">
              {pushPermission === 'granted'
                ? 'Enabled — instant desktop/mobile alerts active'
                : pushPermission === 'denied'
                ? 'Blocked in browser settings'
                : pushPermission === 'unsupported'
                ? 'In-App Bell active (browser push unsupported)'
                : 'Allow zero-fee browser push notifications'}
            </span>
          </div>
          {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
            <button
              type="button"
              onClick={requestPushPermission}
              className="px-3 py-1.5 rounded-xl bg-indigo-500/30 border border-indigo-400/45 text-white text-xs font-semibold hover:bg-indigo-500/45 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Enable Push
            </button>
          )}
          {pushPermission === 'granted' && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#34D399] whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" /> Enabled
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!isSignedIn ? (
            <div className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-5 text-center space-y-3">
              <Bell className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-white">
                Sign in free to save target price alerts
              </p>
              <p className="text-xs text-slate-400">
                Your watched parts sync to your account and local browser storage automatically.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenProModal();
                }}
                className="px-4 py-2 rounded-xl bg-indigo-500/30 border border-indigo-400/45 text-white text-xs font-semibold hover:bg-indigo-500/45 cursor-pointer"
              >
                Sign In Free
              </button>
            </div>
          ) : (
            <>
              {/* Triggered Notifications */}
              {triggeredAlerts.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#34D399]">
                    Triggered Price Drops ({triggeredAlerts.length})
                  </div>
                  {triggeredAlerts.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-white">{a.partName}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {a.category} · {a.storeName}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteAlert(a.id)}
                          className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                          aria-label="Delete alert"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono-num">
                        <span className="line-through text-slate-500">
                          {formatINR(a.currentBestPriceInr)}
                        </span>
                        <span className="font-bold text-[#34D399] text-sm">
                          {formatINR(a.triggeredPriceInr || a.targetPriceInr)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Target: {formatINR(a.targetPriceInr)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-slate-400">
                          {a.triggeredAt
                            ? new Date(a.triggeredAt).toLocaleString('en-IN')
                            : 'Just now'}
                        </span>
                        <a
                          href={a.storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-white"
                        >
                          Verify Live Price <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Active Watched Alerts */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Active Target Watches ({activeAlerts.length})
                </div>
                {activeAlerts.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/[0.15] bg-white/[0.02] p-5 text-center text-xs text-slate-400">
                    No active price alerts yet. Open any part card in <strong className="text-white">Parts</strong> and tap <strong className="text-white">Price Alert</strong>.
                  </div>
                ) : (
                  activeAlerts.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-white/[0.10] bg-white/[0.04] p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-white">{a.partName}</div>
                          <div className="text-[11px] text-slate-400">
                            SKU: {a.componentSku} · Ref: {formatINR(a.currentBestPriceInr)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteAlert(a.id)}
                          className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer"
                          aria-label="Delete alert"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-white/[0.08]">
                        <div>
                          <span className="text-slate-400">Target: </span>
                          <span className="font-bold font-mono-num text-indigo-300">
                            {formatINR(a.targetPriceInr)}
                          </span>
                          <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                            {a.notifyPush && <span>Push On</span>}
                            {a.notifyEmail && (
                              <span className="inline-flex items-center gap-0.5">
                                <Mail className="w-3 h-3" /> Email On
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTestDrop(a)}
                          disabled={checkingId === a.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/20 text-indigo-100 hover:bg-indigo-500/35 text-[11px] font-semibold transition cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-3 h-3 ${checkingId === a.id ? 'animate-spin' : ''}`}
                          />
                          <span>Test Drop Check</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {!isPro && (
                <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/15 p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-200">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                    <span>Need Unlimited Alerts?</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Free accounts get 1 preview alert. Unlock the <strong className="text-white">₹99 One-Time Build Pass</strong> for unlimited instant push/email notifications and Indian market negotiation sheets.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProModal();
                    }}
                    className="w-full py-2 rounded-xl bg-indigo-500/35 hover:bg-indigo-500/50 border border-indigo-400/45 text-white text-xs font-semibold cursor-pointer transition"
                  >
                    Unlock Build Pass · ₹99 One-Time
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

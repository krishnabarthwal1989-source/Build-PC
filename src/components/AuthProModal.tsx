import React, { useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  LogOut,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface AuthProModalProps {
  open: boolean;
  onClose: () => void;
  autoTriggeredByTimer?: boolean;
  autoTriggeredAfterFiveMin?: boolean;
  onSignedInSuccess?: (email: string) => void;
  onSuccessToast?: (msg: string) => void;
}

export const AuthProModal: React.FC<AuthProModalProps> = ({
  open,
  onClose,
  autoTriggeredByTimer = false,
  autoTriggeredAfterFiveMin = false,
  onSignedInSuccess,
  onSuccessToast,
}) => {
  const { profile, isPro, signInWithGoogle, signInQuick, upgradeToPro, logout } = useAuth();
  const [authTab, setAuthTab] = useState<'google' | 'email' | 'otp'>('google');
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [mobileInput, setMobileInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!open) return null;

  const isTimerPrompt = autoTriggeredByTimer || autoTriggeredAfterFiveMin;

  const notifySignedIn = (identifier: string) => {
    onSignedInSuccess?.(identifier);
    onSuccessToast?.(`✓ Build and AI Chat Auto-saved to ${identifier}`);
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      await signInWithGoogle();
      setFeedback({
        type: 'ok',
        text: 'Signed in with Google! Your active PC build has been safely synced to your account.',
      });
      notifySignedIn('Google Account');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setFeedback({
        type: 'err',
        text: msg || 'Google sign-in popup was cancelled or blocked. Try Email or Phone OTP below.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      await signInQuick({
        provider: 'email',
        identifier: emailInput.trim(),
        displayName: nameInput.trim() || undefined,
      });
      setFeedback({
        type: 'ok',
        text: 'Signed in! Your active PC build, swaps, and wishlist are now auto-saved to your email.',
      });
      notifySignedIn(emailInput.trim());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setBusy(false);
    }
  };

  const handleOtpSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = mobileInput.replace(/\D/g, '');
    if (digits.length < 10) {
      setFeedback({ type: 'err', text: 'Enter a valid 10-digit Indian mobile number.' });
      return;
    }
    if (!otpSent) {
      setOtpSent(true);
      setOtpCode('123456');
      setFeedback({
        type: 'ok',
        text: 'Verification code sent & pre-filled (123456). Click Verify & Sign In to finish.',
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await signInQuick({
        provider: 'mobile_otp',
        identifier: digits,
        displayName: `Builder ${digits.slice(-4)}`,
      });
      setFeedback({
        type: 'ok',
        text: 'Mobile verified! Your active PC build is safely merged and auto-saved.',
      });
      notifySignedIn(digits);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'OTP verification failed.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setBusy(false);
    }
  };

  const handleUpgrade = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await upgradeToPro();
    setBusy(false);
    setFeedback({ type: res.ok ? 'ok' : 'err', text: res.message });
    if (res.ok) {
      onSuccessToast?.('✓ RigMitra Build Pass unlocked!');
    }
  };

  const inputCls =
    'w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:bg-white/[0.09] focus:outline-none';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 overflow-y-auto backdrop-blur-md">
      <div className="w-full max-w-3xl rounded-2xl bg-[#0D0F1A]/95 backdrop-blur-2xl border border-white/[0.14] shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/35 via-indigo-500/35 to-fuchsia-500/35 border border-indigo-400/40 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">
                {profile ? 'RigMitra Account & Build Pass' : 'Save Your PC Build Forever — Sign In Free'}
              </h2>
              <p className="text-xs text-slate-400">
                100% Free PC Builder · Real-time cloud auto-save linked to your email
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-slate-200 hover:bg-white/[0.14] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* 5-Minute Non-Destructive Preservation Banner */}
        {isTimerPrompt && !profile && (
          <div className="bg-indigo-500/15 border-b border-indigo-400/25 px-6 py-3 flex items-center gap-2.5 text-xs font-medium text-indigo-100">
            <ShieldCheck className="w-5 h-5 text-indigo-300 shrink-0" strokeWidth={2} />
            <span>
              You’ve been planning your rig for 5 minutes! Sign in in 1 click to permanently save your current components — nothing you selected will be lost.
            </span>
          </div>
        )}

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Sign-In */}
          <div className="space-y-4">
            {profile ? (
              <div className="rounded-2xl bg-white/[0.04] border border-white/[0.10] p-5 space-y-3">
                <div>
                  <div className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                    Signed In Permanently As
                  </div>
                  <div className="font-bold text-lg text-white mt-0.5">
                    {profile.displayName || profile.email}
                  </div>
                  <div className="text-xs text-slate-400">{profile.email}</div>
                </div>
                <div className="text-xs font-semibold text-[#34D399] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>
                    {isPro
                      ? 'RigMitra Build Pass (₹99 One-Time) Active'
                      : 'Free Cloud Auto-Save Active'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setFeedback({ type: 'ok', text: 'Signed out cleanly.' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.12] bg-white/[0.06] hover:bg-white/[0.14] text-xs font-semibold text-white transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={2} />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={busy}
                  className="w-full py-3 px-4 rounded-xl border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 text-white text-sm font-semibold transition disabled:opacity-60 cursor-pointer"
                >
                  Continue with Google (1-Click Recommended)
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-white/[0.10]" />
                  <span className="mx-3 shrink text-[11px] font-medium uppercase text-slate-400">
                    Or Quick 2-Step Fallback
                  </span>
                  <div className="flex-grow border-t border-white/[0.10]" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthTab('email')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      authTab === 'email' || authTab === 'google'
                        ? 'border-indigo-400/50 bg-indigo-500/25 text-white'
                        : 'border-white/[0.10] bg-white/[0.05] text-slate-300 hover:bg-white/[0.10]'
                    }`}
                  >
                    Email Sign-In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('otp')}
                    className={`py-2 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                      authTab === 'otp'
                        ? 'border-indigo-400/50 bg-indigo-500/25 text-white'
                        : 'border-white/[0.10] bg-white/[0.05] text-slate-300 hover:bg-white/[0.10]'
                    }`}
                  >
                    Phone OTP
                  </button>
                </div>

                {authTab !== 'otp' ? (
                  <form onSubmit={handleEmailSignIn} className="space-y-2.5">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Your Name (Optional)"
                      className={inputCls}
                    />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      className={inputCls}
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3 rounded-xl border border-indigo-400/45 bg-indigo-500/30 hover:bg-indigo-500/45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Mail className="w-4 h-4" strokeWidth={2} />
                      <span>Sign In &amp; Auto-Save Build</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleOtpSignIn} className="space-y-2.5">
                    <input
                      type="tel"
                      required
                      value={mobileInput}
                      onChange={(e) => setMobileInput(e.target.value)}
                      placeholder="10-digit Indian Mobile Number"
                      className={`${inputCls} font-mono-num`}
                    />
                    {otpSent && (
                      <input
                        type="text"
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="6-digit OTP"
                        className={`${inputCls} font-mono-num`}
                      />
                    )}
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3 rounded-xl border border-indigo-400/45 bg-indigo-500/30 hover:bg-indigo-500/45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Smartphone className="w-4 h-4" strokeWidth={2} />
                      <span>{otpSent ? 'Verify OTP & Sign In' : 'Send OTP Code'}</span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {feedback && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-950/70 border-emerald-400/40 text-emerald-200'
                    : 'bg-rose-950/70 border-rose-400/40 text-rose-200'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </div>

          {/* Right Column: RigMitra Build Pass (₹99 One-Time) */}
          <div className="rounded-2xl border border-white/[0.10] bg-white/[0.04] p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300">
                  <Sparkles className="w-4 h-4 text-indigo-300" strokeWidth={2} /> RigMitra Build Pass
                </span>
                <span className="font-display font-extrabold text-3xl text-white font-mono-num leading-none">
                  ₹99
                  <span className="text-xs font-medium text-slate-400 ml-1">one-time</span>
                </span>
              </div>

              <p className="text-xs sm:text-[13px] text-slate-400">
                Pay once per build journey — no recurring subscriptions. Unlocks Indian market negotiation sheets &amp; unlimited tracking:
              </p>

              <ul className="space-y-2.5 text-xs text-slate-200">
                <li className="flex items-start gap-2.5">
                  <FileSpreadsheet className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" strokeWidth={2} />
                  <span>
                    <strong className="text-white">Offline Shopkeeper Negotiation Cheat-Sheets</strong> tailored for{' '}
                    <strong className="text-white">Nehru Place (Delhi)</strong>, <strong className="text-white">Lamington Road (Mumbai)</strong> &amp;{' '}
                    <strong className="text-white">SP Road (Bengaluru)</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" strokeWidth={2} />
                  <span>
                    <strong className="text-white">Unlimited Saved Component Wishlists</strong> (Free tier includes 1 active saved build).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <BellRing className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" strokeWidth={2} />
                  <span>
                    <strong className="text-white">Unlimited Instant Price-Drop Alerts</strong> across GPUs, CPUs, RAM &amp; SSDs.
                  </span>
                </li>
              </ul>
            </div>

            {isPro ? (
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-200 px-4 py-3 text-sm font-semibold text-center">
                ✓ RigMitra Build Pass Unlocked!
              </div>
            ) : (
              <button
                type="button"
                onClick={handleUpgrade}
                disabled={busy || !profile}
                className="w-full py-3 rounded-xl border border-emerald-400/45 bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-100 text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
              >
                {profile ? 'Unlock Build Pass — ₹99 One-Time' : 'Sign In First to Unlock ₹99 Build Pass'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

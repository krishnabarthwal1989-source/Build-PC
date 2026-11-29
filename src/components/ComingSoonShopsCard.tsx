import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  ThumbsUp,
  UserCheck,
  X,
} from 'lucide-react';
import { FeatureVoteStats, LanguageCode } from '../types/pc.ts';
import { safeFetchJson } from '../lib/safeFetchJson.ts';
import { useAuth } from '../context/AuthContext.tsx';

const LOCAL_SHOP_VOTED_KEY = 'rigmitra_shop_voted';
const LOCAL_VOTER_TOKEN_KEY = 'rigmitra_shop_voter_token_v1';

function getOrCreateVoterToken(): string {
  try {
    let existing = localStorage.getItem(LOCAL_VOTER_TOKEN_KEY);
    if (!existing) {
      existing =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(LOCAL_VOTER_TOKEN_KEY, existing);
    }
    return existing;
  } catch {
    return '';
  }
}

interface Props {
  language: LanguageCode;
  onNotifyToast?: (msg: string) => void;
  onVoteUpdated?: () => void;
  compactTeaser?: boolean;
}

type ModalStep = 'step1_role' | 'step2_owner' | 'step3_list' | 'step4_form' | 'done';

export const ComingSoonShopsCard: React.FC<Props> = ({
  language,
  onNotifyToast,
  onVoteUpdated,
  compactTeaser = false,
}) => {
  const { profile, getAuthHeaders, refreshSession } = useAuth();
  const [stats, setStats] = useState<FeatureVoteStats>({
    totalVotes: 0,
    buyerVotes: 0,
    shopkeeperVotes: 0,
    interestedShops: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [localVoted, setLocalVoted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_SHOP_VOTED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [serverVoted, setServerVoted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<ModalStep>('step1_role');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [formError, setFormError] = useState('');

  // Step 4 Lead Capture Form fields
  const [shopName, setShopName] = useState('');
  const [cityMarket, setCityMarket] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  const hasAlreadyVoted = Boolean(localVoted || serverVoted || profile?.hasVotedShopFeature === true);

  const markVotedLocally = () => {
    setLocalVoted(true);
    setServerVoted(true);
    try {
      localStorage.setItem(LOCAL_SHOP_VOTED_KEY, 'true');
    } catch {
      // ignore
    }
  };

  const loadVotes = async () => {
    setLoadingStats(true);
    try {
      const voterToken = getOrCreateVoterToken();
      const authHeaders = await getAuthHeaders();
      const res = await safeFetchJson<{ stats: FeatureVoteStats; hasVoted?: boolean }>(
        `/api/coming-soon/votes?voterToken=${encodeURIComponent(voterToken)}`,
        {
          headers: {
            ...authHeaders,
            ...(voterToken ? { 'x-voter-token': voterToken } : {}),
          },
        }
      );
      if (res.ok && res.data?.stats) {
        setStats(res.data.stats);
        if (res.data.hasVoted) {
          markVotedLocally();
        }
      }
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    loadVotes();
  }, [profile?.id, profile?.hasVotedShopFeature]);

  const openVotingModal = () => {
    if (hasAlreadyVoted) {
      onNotifyToast?.('✓ You already voted for Verified Local PC Shops!');
      return;
    }
    setStep('step1_role');
    setConfirmationMessage('');
    setFormError('');
    setShopName('');
    setCityMarket('');
    setContactInfo('');
    setModalOpen(true);
  };

  const recordVoteAndFinish = async (
    payload: { voterRole: 'pc_buyer' | 'shopkeeper'; ownsPcShop?: boolean | null; wantsListing?: boolean | null },
    message: string
  ) => {
    if (hasAlreadyVoted) {
      setModalOpen(false);
      onNotifyToast?.('✓ You already voted!');
      return;
    }
    setSubmitting(true);
    setFormError('');
    const voterToken = getOrCreateVoterToken();
    const authHeaders = await getAuthHeaders();
    const res = await safeFetchJson<{
      success: boolean;
      alreadyVoted?: boolean;
      stats: FeatureVoteStats;
    }>('/api/coming-soon/vote', {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
        ...(voterToken ? { 'x-voter-token': voterToken } : {}),
      },
      body: JSON.stringify({ ...payload, voterToken }),
    });
    setSubmitting(false);

    if (res.data?.stats) {
      setStats(res.data.stats);
      onVoteUpdated?.();
    }

    if (res.status === 409 || res.data?.alreadyVoted) {
      markVotedLocally();
      setConfirmationMessage('✓ You already voted for Verified Local PC Shops. Only 1 vote per person is counted.');
      setStep('done');
      onNotifyToast?.('✓ You already voted!');
      return;
    }

    if (res.ok) {
      markVotedLocally();
      await refreshSession();
      setConfirmationMessage(message);
      setStep('done');
      onNotifyToast?.('✓ Vote recorded!');
    } else {
      setFormError(res.error || 'Could not record your vote. Please try again.');
    }
  };

  const submitShopkeeperLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasAlreadyVoted) {
      setModalOpen(false);
      onNotifyToast?.('✓ You already voted!');
      return;
    }
    if (!shopName.trim() || !cityMarket.trim() || !contactInfo.trim()) {
      setFormError('Please fill in your Shop Name, City / Market, and Phone Number or Email.');
      return;
    }
    setSubmitting(true);
    setFormError('');
    const voterToken = getOrCreateVoterToken();
    const authHeaders = await getAuthHeaders();
    const res = await safeFetchJson<{
      success: boolean;
      alreadyVoted?: boolean;
      stats: FeatureVoteStats;
    }>('/api/coming-soon/lead', {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
        ...(voterToken ? { 'x-voter-token': voterToken } : {}),
      },
      body: JSON.stringify({
        shopName: shopName.trim(),
        cityMarket: cityMarket.trim(),
        contactInfo: contactInfo.trim(),
        voterToken,
      }),
    });
    setSubmitting(false);
    if (res.data?.stats) {
      setStats(res.data.stats);
      onVoteUpdated?.();
    }
    if (res.status === 409 || res.data?.alreadyVoted) {
      markVotedLocally();
      setConfirmationMessage('✓ You already voted for Verified Local PC Shops.');
      setStep('done');
      onNotifyToast?.('✓ You already voted!');
      return;
    }
    if (!res.ok) {
      setFormError(res.error || 'Could not save your details. Please try again.');
      return;
    }
    markVotedLocally();
    await refreshSession();
    setConfirmationMessage(
      "Thanks! We've saved your details. We will contact you soon and are working to bring this feature to RigMitra shortly."
    );
    setStep('done');
    onNotifyToast?.('✓ Shop details saved!');
  };

  return (
    <section className="space-y-6">
      {compactTeaser ? (
        /* Compact Dark-Glass Accordion/Teaser Card for Builder & Parts views */
        <button
          type="button"
          disabled={hasAlreadyVoted}
          onClick={openVotingModal}
          className={`w-full text-left cosmic-glass rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition group no-print ${
            hasAlreadyVoted
              ? 'opacity-90 cursor-not-allowed'
              : 'hover:border-indigo-400/35 cursor-pointer'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-fuchsia-500/25 to-indigo-500/30 border border-fuchsia-400/30 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-fuchsia-200" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display font-bold text-base text-white">
                  Coming Soon: Verified Local PC Shops
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/[0.07] border border-white/[0.12] text-[11px] font-semibold text-indigo-200 font-mono-num">
                  {loadingStats
                    ? '—'
                    : stats.totalVotes === 0
                    ? '0 votes'
                    : `${stats.totalVotes.toLocaleString('en-IN')} ${stats.totalVotes === 1 ? 'vote' : 'votes'}`}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 truncate">
                {hasAlreadyVoted
                  ? 'Thanks! Your vote is locked in (strictly 1 vote per person).'
                  : stats.totalVotes === 0
                  ? '0 votes so far — be the first to vote for GST-verified local stores in your city!'
                  : 'Vote as a PC Buyer or register your hardware shop for early launch access.'}
              </p>
            </div>
          </div>

          {hasAlreadyVoted ? (
            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-xs font-semibold shrink-0 self-start sm:self-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" strokeWidth={2} />
              <span>✓ You already voted</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-400/20 group-hover:bg-indigo-400/30 border border-indigo-300/30 text-indigo-100 text-xs font-semibold shrink-0 self-start sm:self-center transition">
              <ThumbsUp className="w-4 h-4" strokeWidth={2} />
              <span>Vote / Register</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          )}
        </button>
      ) : (
        /* Full Coming Soon Page Card */
        <div className="cosmic-glass rounded-2xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-fuchsia-200">
                <Sparkles className="h-4 w-4 text-fuchsia-300" strokeWidth={2} />
                <span>Coming Soon on RigMitra</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight tracking-tight">
                Coming Soon: Verified Local PC Shops
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300 max-w-2xl">
                {language === 'hinglish'
                  ? 'Hum India ke har city aur local IT hub (jaise Nehru Place, Lamington Road, SP Road, CTC, Ritchie Street) ke verified, GST-billed PC hardware stores ka transparent directory la rahe hain — taaki aapko bina part-swap darr ke trusted local shop mil sake.'
                  : 'We are building a transparent directory of verified, GST-billed local PC hardware stores across Indian IT markets (Nehru Place, Lamington Road, SP Road, CTC, Ritchie Street & tier-2 cities) so builders can compare offline quotes with confidence.'}
              </p>

              {/* Feature Highlights Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-white/[0.09] bg-white/[0.04] p-4 flex flex-col justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 mb-2">
                    <ShieldCheck className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <div className="text-sm font-semibold text-white">18% GST Invoice Verified</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Only stores committing to official serial-numbered GST billing.
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.09] bg-white/[0.04] p-4 flex flex-col justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-[#34D399] mb-2">
                    <MapPin className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <div className="text-sm font-semibold text-white">City-Wise Market Coverage</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Prioritizing cities with the highest community builder votes first.
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.09] bg-white/[0.04] p-4 flex flex-col justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/30 text-fuchsia-300 mb-2">
                    <Store className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <div className="text-sm font-semibold text-white">Shopkeeper Early Access</div>
                  <p className="text-xs text-slate-400 mt-1">
                    PC shop owners can register now for launch onboarding.
                  </p>
                </div>
              </div>
            </div>

            {/* Live Vote Counter + Primary CTA Panel */}
            <div className="lg:col-span-4 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-2 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 mx-auto">
                  <ThumbsUp className="h-5 w-5" strokeWidth={2} />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Live Community Demand
                </p>
                <div className="text-4xl font-display font-extrabold text-white font-mono-num leading-none">
                  {loadingStats ? '—' : stats.totalVotes.toLocaleString('en-IN')}
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-300">
                  {!loadingStats && stats.totalVotes === 0
                    ? '0 votes so far — be the first to vote!'
                    : 'Total Votes Recorded'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="rounded-xl border border-white/[0.09] bg-black/25 p-3">
                  <div className="text-xl font-extrabold text-indigo-300 font-mono-num">{stats.buyerVotes}</div>
                  <div className="text-[11px] font-medium text-slate-400">PC Buyers</div>
                </div>
                <div className="rounded-xl border border-white/[0.09] bg-black/25 p-3">
                  <div className="text-xl font-extrabold text-[#34D399] font-mono-num">{stats.interestedShops}</div>
                  <div className="text-[11px] font-medium text-slate-400">Shops Interested</div>
                </div>
              </div>

              <button
                type="button"
                disabled={hasAlreadyVoted}
                onClick={openVotingModal}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition ${
                  hasAlreadyVoted
                    ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-100 cursor-not-allowed'
                    : 'border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 text-white shadow-[0_0_24px_rgba(99,102,241,0.3)] cursor-pointer'
                }`}
              >
                {hasAlreadyVoted ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" strokeWidth={2} />
                    <span>✓ You already voted</span>
                  </>
                ) : (
                  <>
                    <ThumbsUp className="h-4 w-4" strokeWidth={2} />
                    <span>Vote for this feature</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-Step Interactive Voting & Shopkeeper Lead Capture Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Vote for Verified Local PC Shops"
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/[0.14] bg-[#0D0F1A]/95 backdrop-blur-2xl p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/20 text-indigo-200">
                  <Store className="h-5 w-5" strokeWidth={2} />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                    Verified Local PC Shops
                  </span>
                  <h2 className="text-lg font-display font-extrabold text-white">
                    {step === 'step1_role' && 'Step 1 of 4 · Tell Us About You'}
                    {step === 'step2_owner' && 'Step 2 of 4 · Shop Ownership'}
                    {step === 'step3_list' && 'Step 3 of 4 · Launch Directory'}
                    {step === 'step4_form' && 'Step 4 of 4 · Register Your Shop'}
                    {step === 'done' && 'Thank You!'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] text-slate-200 hover:bg-white/[0.14] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* STEP 1 */}
            {step === 'step1_role' && (
              <div className="space-y-4">
                <p className="text-base font-semibold text-white">
                  Are you a PC buyer or a shopkeeper?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      recordVoteAndFinish(
                        { voterRole: 'pc_buyer' },
                        'Thanks for your feedback! Your vote helps us bring trusted local stores to your city faster.'
                      )
                    }
                    className="rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-indigo-500/25 hover:border-indigo-400/50 p-4 text-left text-white transition cursor-pointer flex flex-col gap-2"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-indigo-400/30 bg-indigo-500/20 text-indigo-200">
                      <UserCheck className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span className="text-base font-bold">PC Buyer</span>
                    <span className="text-xs text-slate-400">
                      I want to buy parts &amp; compare local shop quotes.
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep('step2_owner')}
                    className="rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-emerald-500/20 hover:border-emerald-400/50 p-4 text-left text-white transition cursor-pointer flex flex-col gap-2"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/20 text-[#34D399]">
                      <Store className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <span className="text-base font-bold">Shopkeeper</span>
                    <span className="text-xs text-slate-400">
                      I work in or run a computer hardware retail store.
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 'step2_owner' && (
              <div className="space-y-4">
                <p className="text-base font-semibold text-white">
                  Do you own or manage a PC building shop?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep('step3_list')}
                    className="rounded-xl border border-indigo-400/45 bg-indigo-500/30 hover:bg-indigo-500/45 px-4 py-3.5 text-sm font-semibold text-white transition cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      recordVoteAndFinish(
                        { voterRole: 'shopkeeper', ownsPcShop: false },
                        'Thanks for voting! This directory is exclusively for PC hardware stores.'
                      )
                    }
                    className="rounded-xl border border-white/[0.12] bg-white/[0.06] hover:bg-white/[0.14] px-4 py-3.5 text-sm font-semibold text-slate-200 transition cursor-pointer"
                  >
                    No
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 'step3_list' && (
              <div className="space-y-4">
                <p className="text-base font-semibold text-white">
                  Would you like to list your shop on RigMitra when this feature launches?
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep('step4_form')}
                    className="rounded-xl border border-emerald-400/45 bg-emerald-500/25 hover:bg-emerald-500/35 px-4 py-3.5 text-sm font-semibold text-emerald-100 transition cursor-pointer"
                  >
                    Yes, List My Shop
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      recordVoteAndFinish(
                        { voterRole: 'shopkeeper', ownsPcShop: true, wantsListing: false },
                        'No problem—thanks for your vote!'
                      )
                    }
                    className="rounded-xl border border-white/[0.12] bg-white/[0.06] hover:bg-white/[0.14] px-4 py-3.5 text-sm font-semibold text-slate-200 transition cursor-pointer"
                  >
                    No
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: 3-Field Lead Capture Form */}
            {step === 'step4_form' && (
              <form onSubmit={submitShopkeeperLead} className="space-y-4">
                <p className="text-xs sm:text-sm text-slate-400">
                  Leave your store details below so our onboarding team can notify you first when Verified Local PC Shops launches.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      1. Shop Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="e.g., Shree Krishna Computers"
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      2. City / Market *
                    </label>
                    <input
                      type="text"
                      required
                      value={cityMarket}
                      onChange={(e) => setCityMarket(e.target.value)}
                      placeholder="e.g., Nehru Place, Delhi / Lamington Road, Mumbai"
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      3. Phone Number or Email *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="e.g., +91 98XXXXXXXX or owner@shopname.in"
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none"
                    />
                  </div>
                </div>

                {formError && (
                  <div className="rounded-xl border border-rose-400/40 bg-rose-950/60 p-3 text-xs font-semibold text-rose-200">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl border border-indigo-400/45 bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 px-5 py-3 text-sm font-semibold text-white transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving Details...' : 'Submit Shop Details'}
                </button>
              </form>
            )}

            {/* STEP 5 / CONFIRMATION */}
            {step === 'done' && (
              <div className="space-y-4 text-center py-2">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-[#34D399] mx-auto">
                  <CheckCircle2 className="h-7 w-7" strokeWidth={2} />
                </div>
                <p className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                  {confirmationMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-full rounded-xl border border-white/[0.14] bg-white/[0.10] hover:bg-white/[0.18] px-5 py-3 text-sm font-semibold text-white transition cursor-pointer"
                >
                  Done &amp; Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

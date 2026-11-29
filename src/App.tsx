import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, CheckCircle2, Share2, Sparkles, Zap } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import {
  BuildPreferences,
  CachedComponentPriceRecord,
  ComponentSlotKey,
  FeatureVoteStats,
  FutureUpgradeRecommendation,
  LanguageCode,
  MarketNewsItem,
  OverBudgetAlertState,
  SavedBuildRecord,
  SponsorBannerRecord,
  UserPriceAlertRecord,
} from './types/pc.ts';
import {
  autoAdjustBuildToFitBudget,
  DEFAULT_PREFERENCES,
  generateOptimizedBuild,
} from './data/hardwareCatalog.ts';
import { SEED_MARKET_NEWS } from './data/seedNews.ts';
import { formatINR, SUPPORTED_LANGUAGES, UI_TRANSLATIONS } from './data/i18n.ts';
import { safeFetchJson } from './lib/safeFetchJson.ts';
import { CosmicBackground } from './components/CosmicBackground.tsx';
import { NavTabId, TopBar } from './components/TopBar.tsx';
import { PcBuddyInlineCard } from './components/PcBuddyInlineCard.tsx';
import { UseAndBudgetView } from './components/UseAndBudgetView.tsx';
import { BuildAndPricesView } from './components/BuildAndPricesView.tsx';
import { ComingSoonShopsCard } from './components/ComingSoonShopsCard.tsx';
import { PriceRadarBoard } from './components/PriceRadarBoard.tsx';
import { ShopkeeperAndProView, ShopkeeperSubTab } from './components/ShopkeeperAndProView.tsx';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import { ChatMessage, PcBuddyChatDrawer } from './components/PcBuddyChatDrawer.tsx';
import { AuthProModal } from './components/AuthProModal.tsx';
import { NotificationBellDrawer } from './components/NotificationBellDrawer.tsx';
import { SafetyNoticeBanner } from './components/SafetyNoticeBanner.tsx';

const LOCAL_ALERTS_CACHE_KEY = 'rigmitra_price_alerts_v2';
const LOCAL_LANG_KEY = 'rigmitra_language_v1';
const LOCAL_PENDING_BUILD_KEY = 'rigmitra_pending_build_v1';
const FIVE_MINUTES_SECONDS = 300;

function isValidLang(val: string | null): val is LanguageCode {
  return Boolean(val && SUPPORTED_LANGUAGES.some((l) => l.code === val));
}

function parseSharedBuildFromUrl(): {
  prefsPatch?: Partial<BuildPreferences>;
  swaps?: Partial<Record<ComponentSlotKey, string>>;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const uc = params.get('uc');
    const b = params.get('b');
    const sw = params.get('sw');
    if (!uc && !b && !sw) return null;

    const prefsPatch: Partial<BuildPreferences> = {};
    if (uc) {
      const ids = uc
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (ids.length > 0) {
        prefsPatch.useCaseIds = ids;
        prefsPatch.useCaseId = ids[0];
      }
    }
    if (b) {
      const parsedBudget = Number(b);
      if (Number.isFinite(parsedBudget) && parsedBudget >= 25000 && parsedBudget <= 600000) {
        prefsPatch.budgetInr = Math.round(parsedBudget / 5000) * 5000;
      }
    }

    const swaps: Partial<Record<ComponentSlotKey, string>> = {};
    if (sw) {
      sw.split(',').forEach((pair) => {
        const [slot, partId] = pair.split(':');
        if (slot && partId) {
          swaps[slot as ComponentSlotKey] = partId;
        }
      });
    }

    return { prefsPatch, swaps };
  } catch {
    return null;
  }
}

function loadPendingLocalState(): {
  preferences?: BuildPreferences;
  swappedParts?: Partial<Record<ComponentSlotKey, string>>;
  language?: LanguageCode;
  hasLocalChanges?: boolean;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_PENDING_BUILD_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function RigMitraAppShell() {
  const { isSignedIn, profile, getAuthHeaders } = useAuth();

  // Persisted 9-language state (defaults to Hinglish)
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_LANG_KEY);
      if (isValidLang(saved)) return saved;
    } catch {
      // ignore
    }
    return 'hinglish';
  });

  const [activeTab, setActiveTab] = useState<NavTabId>('use_budget');
  const [activeRailSlot, setActiveRailSlot] = useState<ComponentSlotKey | null>(null);
  const [shopkeeperSubTab, setShopkeeperSubTab] = useState<ShopkeeperSubTab>('checklist');
  const [adminOpen, setAdminOpen] = useState(false);

  // Initialize preferences & swaps from URL share link or saved pending build
  const [preferences, setPreferences] = useState<BuildPreferences>(() => {
    const shared = parseSharedBuildFromUrl();
    if (shared?.prefsPatch) {
      return { ...DEFAULT_PREFERENCES, ...shared.prefsPatch };
    }
    const local = loadPendingLocalState();
    if (local?.preferences) {
      return {
        ...DEFAULT_PREFERENCES,
        ...local.preferences,
        useCaseIds:
          Array.isArray(local.preferences.useCaseIds) && local.preferences.useCaseIds.length > 0
            ? local.preferences.useCaseIds
            : [local.preferences.useCaseId || DEFAULT_PREFERENCES.useCaseId],
      };
    }
    return DEFAULT_PREFERENCES;
  });

  const [swappedParts, setSwappedParts] = useState<Partial<Record<ComponentSlotKey, string>>>(() => {
    const shared = parseSharedBuildFromUrl();
    if (shared?.swaps) return shared.swaps;
    const local = loadPendingLocalState();
    return local?.swappedParts || {};
  });

  // Cached 20-source prices, Admin sponsor banners, market news & real live Coming Soon vote count
  const [cachedPrices, setCachedPrices] = useState<CachedComponentPriceRecord[]>([]);
  const [sponsorBanners, setSponsorBanners] = useState<SponsorBannerRecord[]>([]);
  const [newsItems, setNewsItems] = useState<MarketNewsItem[]>(SEED_MARKET_NEWS);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(new Date().toISOString());
  const [comingSoonVotes, setComingSoonVotes] = useState<number>(0);

  // User saved wishlists & price alerts
  const [savedBuilds, setSavedBuilds] = useState<SavedBuildRecord[]>([]);
  const [alerts, setAlerts] = useState<UserPriceAlertRecord[]>(() => {
    try {
      const cached = localStorage.getItem(LOCAL_ALERTS_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {
      // ignore
    }
    return [];
  });

  // Modals, drawers, AI chat history, feedback & guardrails
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [autoTriggeredAuth, setAutoTriggeredAuth] = useState(false);
  const [bellDrawerOpen, setBellDrawerOpen] = useState(false);
  const [buddyDrawerOpen, setBuddyDrawerOpen] = useState(false);
  const [pendingBuddyQuestion, setPendingBuddyQuestion] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[] | undefined>(undefined);
  const [savingBuild, setSavingBuild] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [overBudgetAlert, setOverBudgetAlert] = useState<OverBudgetAlertState | null>(null);
  const [highlightSummaryCard, setHighlightSummaryCard] = useState(false);
  const [lastHighlightedSlot, setLastHighlightedSlot] = useState<ComponentSlotKey | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Permanent Email-Linked Cloud Auto-Save state
  const [cloudSaveStatus, setCloudSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const cloudHydratedRef = useRef(false);
  const hasUserEditedLocallyRef = useRef(false);
  const hasAutoPromptedAuthRef = useRef(false);
  const activeSecondsRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Hide mobile floating & sticky bottom bars automatically whenever typing / mobile keyboard opens
  useEffect(() => {
    let blurTimer: ReturnType<typeof setTimeout> | null = null;

    const isTextEntryElement = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName.toLowerCase();
      if (tag === 'textarea') return true;
      if (el.isContentEditable) return true;
      if (tag === 'input') {
        const type = (el.getAttribute('type') || 'text').toLowerCase();
        return !['checkbox', 'radio', 'range', 'button', 'submit', 'reset', 'file', 'color'].includes(type);
      }
      return false;
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isTextEntryElement(e.target)) {
        if (blurTimer) clearTimeout(blurTimer);
        setIsInputFocused(true);
      }
    };

    const handleFocusOut = () => {
      if (blurTimer) clearTimeout(blurTimer);
      blurTimer = setTimeout(() => {
        if (!isTextEntryElement(document.activeElement)) {
          setIsInputFocused(false);
        }
      }, 120);
    };

    const handleViewportResize = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      if (window.innerWidth < 1280) {
        const keyboardOpen = window.innerHeight - vv.height > 150;
        if (keyboardOpen) {
          setIsInputFocused(true);
        } else if (!isTextEntryElement(document.activeElement)) {
          setIsInputFocused(false);
        }
      }
    };

    window.addEventListener('focusin', handleFocusIn);
    window.addEventListener('focusout', handleFocusOut);
    window.visualViewport?.addEventListener('resize', handleViewportResize);

    return () => {
      if (blurTimer) clearTimeout(blurTimer);
      window.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('focusout', handleFocusOut);
      window.visualViewport?.removeEventListener('resize', handleViewportResize);
    };
  }, []);

  const setLanguage = useCallback(
    (nextLang: LanguageCode) => {
      setLanguageState(nextLang);
      hasUserEditedLocallyRef.current = true;
      try {
        localStorage.setItem(LOCAL_LANG_KEY, nextLang);
      } catch {
        // ignore
      }
      const label = SUPPORTED_LANGUAGES.find((l) => l.code === nextLang)?.nativeLabel || nextLang;
      showToast(`✓ Language switched to ${label}`);
    },
    [showToast]
  );

  // If URL had shared build params, open Build & Prices immediately & show toast
  useEffect(() => {
    const shared = parseSharedBuildFromUrl();
    if (shared) {
      setActiveTab('build_prices');
      showToast('✓ Loaded shared RigMitra build');
    }
  }, [showToast]);

  // Fast sub-50ms initial hydration of cached prices, sponsors, market news, and honest live vote count
  const refreshLiveVoteCount = useCallback(() => {
    safeFetchJson<{ stats?: FeatureVoteStats; totalVotes?: number }>('/api/coming-soon/votes').then((res) => {
      const total = res.data?.stats?.totalVotes ?? res.data?.totalVotes;
      if (res.ok && typeof total === 'number') {
        setComingSoonVotes(total);
      }
    });
  }, []);

  useEffect(() => {
    safeFetchJson<{ prices?: CachedComponentPriceRecord[] }>('/api/cache/prices').then((res) => {
      if (res.ok && Array.isArray(res.data?.prices)) {
        setCachedPrices(res.data.prices);
      }
    });
    safeFetchJson<{ banners?: SponsorBannerRecord[] }>('/api/sponsors').then((res) => {
      if (res.ok && Array.isArray(res.data?.banners)) {
        setSponsorBanners(res.data.banners);
      }
    });
    safeFetchJson<{ items?: MarketNewsItem[]; lastRefreshedAt?: string }>('/api/news').then((res) => {
      if (res.ok && res.data?.items?.length) {
        setNewsItems(res.data.items);
        if (res.data.lastRefreshedAt) setLastRefreshedAt(res.data.lastRefreshedAt);
      }
    });
    refreshLiveVoteCount();
  }, [refreshLiveVoteCount]);

  // Build fast price lookup map from cached Cloud SQL prices
  const cachedPriceMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cachedPrices) {
      if (item.partId && Number.isFinite(item.onlinePriceInr) && item.onlinePriceInr > 0) {
        map[item.partId] = item.onlinePriceInr;
      }
    }
    return map;
  }, [cachedPrices]);

  // Live recalculated build whenever preferences, swaps, or cached prices change
  const currentBuild = useMemo(
    () => generateOptimizedBuild(preferences, '', swappedParts, cachedPriceMap),
    [preferences, swappedParts, cachedPriceMap]
  );

  // Save active build to localStorage continuously so 5-minute Sign-In never loses progress
  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_PENDING_BUILD_KEY,
        JSON.stringify({
          preferences,
          swappedParts,
          language,
          hasLocalChanges: hasUserEditedLocallyRef.current,
          updatedAt: Date.now(),
        })
      );
    } catch {
      // ignore
    }
  }, [preferences, swappedParts, language]);

  // Mirror alerts locally
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ALERTS_CACHE_KEY, JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  // 5-MINUTE (300 SECONDS) ACTIVE-TIME AUTO SIGN-IN MODAL (NO 1-DAY GUEST PASS)
  useEffect(() => {
    if (isSignedIn) {
      activeSecondsRef.current = 0;
      setAutoTriggeredAuth(false);
      return;
    }
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (hasAutoPromptedAuthRef.current || authModalOpen) return;
      activeSecondsRef.current += 1;
      if (activeSecondsRef.current >= FIVE_MINUTES_SECONDS) {
        hasAutoPromptedAuthRef.current = true;
        try {
          localStorage.setItem(
            LOCAL_PENDING_BUILD_KEY,
            JSON.stringify({
              preferences,
              swappedParts,
              language,
              hasLocalChanges: true,
              updatedAt: Date.now(),
            })
          );
        } catch {
          // ignore
        }
        setAutoTriggeredAuth(true);
        setAuthModalOpen(true);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isSignedIn, authModalOpen, preferences, swappedParts, language]);

  // Load saved builds, price alerts & cloud auto-saved state on sign-in
  const refreshUserCollections = useCallback(async () => {
    if (!isSignedIn) return;
    try {
      const headers = await getAuthHeaders();
      const [buildsRes, alertsRes, cloudRes] = await Promise.all([
        safeFetchJson<{ builds?: SavedBuildRecord[] }>('/api/builds', { headers }),
        safeFetchJson<{ alerts?: UserPriceAlertRecord[] }>('/api/alerts', { headers }),
        safeFetchJson<{
          state?: {
            preferences?: BuildPreferences | null;
            swappedParts?: Partial<Record<ComponentSlotKey, string>> | null;
            language?: string | null;
            chatHistory?: ChatMessage[] | null;
          } | null;
        }>('/api/user/cloud-state', { headers }),
      ]);

      if (buildsRes.ok && buildsRes.data?.builds) {
        setSavedBuilds(buildsRes.data.builds);
      }
      if (alertsRes.ok && alertsRes.data?.alerts) {
        setAlerts(alertsRes.data.alerts);
      }
      if (cloudRes.ok && cloudRes.data?.state && !cloudHydratedRef.current) {
        const cloudState = cloudRes.data.state;
        const sharedUrl = parseSharedBuildFromUrl();
        if (!hasUserEditedLocallyRef.current && !sharedUrl) {
          if (cloudState.preferences) {
            setPreferences({
              ...DEFAULT_PREFERENCES,
              ...cloudState.preferences,
              useCaseIds:
                Array.isArray(cloudState.preferences.useCaseIds) &&
                cloudState.preferences.useCaseIds.length > 0
                  ? cloudState.preferences.useCaseIds
                  : [cloudState.preferences.useCaseId || DEFAULT_PREFERENCES.useCaseId],
            });
          }
          if (cloudState.swappedParts) {
            setSwappedParts(cloudState.swappedParts);
          }
          if (cloudState.language && isValidLang(cloudState.language)) {
            setLanguageState(cloudState.language);
          }
        }
        if (Array.isArray(cloudState.chatHistory) && cloudState.chatHistory.length > 0) {
          setChatHistory(cloudState.chatHistory);
        }
      }
      cloudHydratedRef.current = true;
      setCloudSaveStatus('saved');
    } catch {
      // ignore
    }
  }, [isSignedIn, getAuthHeaders]);

  useEffect(() => {
    if (!isSignedIn) {
      cloudHydratedRef.current = false;
      setCloudSaveStatus('idle');
      return;
    }
    refreshUserCollections();
  }, [isSignedIn, profile?.id, refreshUserCollections]);

  // Debounced 1-second Permanent Email-Linked Real-Time Cloud Auto-Save + Emerald Glass Toast
  useEffect(() => {
    if (!isSignedIn || !cloudHydratedRef.current) return;
    setCloudSaveStatus('saving');
    const timer = setTimeout(async () => {
      try {
        const headers = await getAuthHeaders();
        const res = await safeFetchJson('/api/user/cloud-state', {
          method: 'PUT',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            preferences,
            swappedParts,
            language,
            chatHistory: chatHistory || [],
          }),
        });
        if (res.ok) {
          setCloudSaveStatus('saved');
          if (profile?.email) {
            showToast(`✓ Build and AI Chat Auto-saved to ${profile.email}`);
          }
        }
      } catch {
        // silent fallback
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [isSignedIn, preferences, swappedParts, language, chatHistory, getAuthHeaders, profile?.email, showToast]);

  const pulseSummaryHighlight = useCallback(() => {
    setHighlightSummaryCard(true);
    setTimeout(() => setHighlightSummaryCard(false), 1800);
  }, []);

  // Smart Budget Guardrail for preference toggles / upgrades / multi-select changes
  const handleUpdatePreferences = useCallback(
    (patch: Partial<BuildPreferences>, guardedLabel?: string) => {
      hasUserEditedLocallyRef.current = true;
      const nextPrefs: BuildPreferences = { ...preferences, ...patch };
      const shouldResetSwaps = Boolean(
        patch.useCaseId || patch.useCaseIds || patch.budgetInr || patch.cpuBrand || patch.gpuBrand
      );
      const nextSwaps = shouldResetSwaps ? {} : swappedParts;

      if (guardedLabel) {
        const candidateBuild = generateOptimizedBuild(nextPrefs, '', nextSwaps, cachedPriceMap);
        if (candidateBuild.totalOnlinePrice > nextPrefs.budgetInr) {
          const overage = candidateBuild.totalOnlinePrice - nextPrefs.budgetInr;
          const suggestedBudget = Math.ceil(candidateBuild.totalOnlinePrice / 5000) * 5000;
          setOverBudgetAlert({
            triggerLabel: guardedLabel,
            targetBudgetInr: nextPrefs.budgetInr,
            projectedTotalInr: candidateBuild.totalOnlinePrice,
            overageInr: overage,
            suggestedBudgetInr: suggestedBudget,
            pendingPrefsPatch: patch,
          });
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }

      setOverBudgetAlert(null);
      setPreferences(nextPrefs);
      if (shouldResetSwaps) {
        setSwappedParts({});
      }
      pulseSummaryHighlight();
      if (!isSignedIn) {
        showToast('✓ RigMitra build updated');
      }
    },
    [preferences, swappedParts, cachedPriceMap, pulseSummaryHighlight, showToast, isSignedIn]
  );

  // Smart Budget Guardrail for swapping an individual part in Build & Prices
  const handleSwapSlotPart = useCallback(
    (slot: ComponentSlotKey, partId: string, label?: string) => {
      hasUserEditedLocallyRef.current = true;
      const candidateSwaps = { ...swappedParts, [slot]: partId };
      const candidateBuild = generateOptimizedBuild(preferences, '', candidateSwaps, cachedPriceMap);

      if (candidateBuild.totalOnlinePrice > preferences.budgetInr) {
        const overage = candidateBuild.totalOnlinePrice - preferences.budgetInr;
        const suggestedBudget = Math.ceil(candidateBuild.totalOnlinePrice / 5000) * 5000;
        setOverBudgetAlert({
          triggerLabel: label || slot.toUpperCase(),
          offendingSlot: slot,
          targetBudgetInr: preferences.budgetInr,
          projectedTotalInr: candidateBuild.totalOnlinePrice,
          overageInr: overage,
          suggestedBudgetInr: suggestedBudget,
          pendingSwap: { slot, partId },
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setOverBudgetAlert(null);
      setSwappedParts(candidateSwaps);
      setLastHighlightedSlot(slot);
      setTimeout(() => setLastHighlightedSlot(null), 2000);
      showToast(`✓ Swapped ${label || slot}`);
    },
    [preferences, swappedParts, cachedPriceMap, showToast]
  );

  // Smart Budget Guardrail for applying Future-Proofing & Upgrade Path suggestion
  const handleApplyFutureUpgrade = useCallback(
    (upgrade: FutureUpgradeRecommendation) => {
      hasUserEditedLocallyRef.current = true;
      if (upgrade.applyAction.type === 'swap_slot') {
        handleSwapSlotPart(
          upgrade.applyAction.slot,
          upgrade.applyAction.partId,
          upgrade.futurePick.name
        );
        return;
      }
      if (upgrade.applyAction.type === 'upgrade_platform_am5') {
        handleUpdatePreferences(upgrade.applyAction.patchPreferences, upgrade.title);
      }
    },
    [handleSwapSlotPart, handleUpdatePreferences]
  );

  // Over-Budget Recovery 1: Raise Budget & Apply Pending Selection
  const handleIncreaseBudgetForOverrun = useCallback(() => {
    if (!overBudgetAlert) return;
    hasUserEditedLocallyRef.current = true;
    const nextPrefs: BuildPreferences = {
      ...preferences,
      ...(overBudgetAlert.pendingPrefsPatch || {}),
      budgetInr: overBudgetAlert.suggestedBudgetInr,
    };
    const nextSwaps = overBudgetAlert.pendingSwap
      ? { ...swappedParts, [overBudgetAlert.pendingSwap.slot]: overBudgetAlert.pendingSwap.partId }
      : swappedParts;

    setPreferences(nextPrefs);
    setSwappedParts(nextSwaps);
    if (overBudgetAlert.pendingSwap) {
      setLastHighlightedSlot(overBudgetAlert.pendingSwap.slot);
      setTimeout(() => setLastHighlightedSlot(null), 2000);
    }
    setOverBudgetAlert(null);
    pulseSummaryHighlight();
    showToast(`✓ Budget raised to ${formatINR(nextPrefs.budgetInr)} & applied!`);
  }, [overBudgetAlert, preferences, swappedParts, pulseSummaryHighlight, showToast]);

  // Over-Budget Recovery 2: Auto-Adjust Other Parts to Keep Target Budget
  const handleAutoAdjustForOverrun = useCallback(() => {
    if (!overBudgetAlert) return;
    hasUserEditedLocallyRef.current = true;
    const adjusted = autoAdjustBuildToFitBudget(
      preferences,
      swappedParts,
      overBudgetAlert.pendingPrefsPatch,
      overBudgetAlert.pendingSwap,
      '',
      cachedPriceMap
    );

    if (adjusted.fitsBudget) {
      setPreferences(adjusted.prefs);
      setSwappedParts(adjusted.swaps);
      setOverBudgetAlert(null);
      pulseSummaryHighlight();
      showToast(
        adjusted.adjustmentsApplied.length > 0
          ? `✓ Auto-adjusted (${adjusted.adjustmentsApplied[0]})`
          : '✓ Auto-adjusted other parts to fit your budget!'
      );
    } else {
      const stillOver = adjusted.build.totalOnlinePrice - preferences.budgetInr;
      const newSuggested = Math.ceil(adjusted.build.totalOnlinePrice / 5000) * 5000;
      setOverBudgetAlert({
        ...overBudgetAlert,
        projectedTotalInr: adjusted.build.totalOnlinePrice,
        overageInr: Math.max(0, stillOver),
        suggestedBudgetInr: newSuggested,
        autoAdjustNote:
          'Even after trimming non-essential extras, this part needs a higher budget floor to stay safe & compatible. Tap the red button to raise budget cleanly.',
      });
    }
  }, [overBudgetAlert, preferences, swappedParts, cachedPriceMap, pulseSummaryHighlight, showToast]);

  // 1-Click Share Build (copies formatted summary + direct shareable URL)
  const handleShareBuild = useCallback(async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set(
        'uc',
        (preferences.useCaseIds?.length ? preferences.useCaseIds : [preferences.useCaseId]).join(',')
      );
      url.searchParams.set('b', String(preferences.budgetInr));
      const swapEntries = Object.entries(swappedParts).filter(([, v]) => Boolean(v));
      if (swapEntries.length > 0) {
        url.searchParams.set('sw', swapEntries.map(([k, v]) => `${k}:${v}`).join(','));
      } else {
        url.searchParams.delete('sw');
      }

      const partLines = currentBuild.components
        .filter((c) => c.partId !== 'not-needed-secondary')
        .map((c, idx) => `${idx + 1}. ${c.slotLabel}: ${c.name} (${formatINR(c.onlineBestPrice)})`);

      const summary = [
        `RigMitra PC Build — ${currentBuild.title}`,
        `Total Online: ${formatINR(currentBuild.totalOnlinePrice)} | Offline Est: ${formatINR(
          currentBuild.totalOfflineLow
        )}–${formatINR(currentBuild.totalOfflineHigh)} | Load: ${currentBuild.totalWattage}W`,
        '',
        ...partLines,
        '',
        `Open & Customize: ${url.toString()}`,
      ].join('\n');

      await navigator.clipboard.writeText(summary);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2200);
      showToast('✓ Build summary & link copied!');
    } catch {
      showToast('✓ Build summary ready — copy URL from address bar');
    }
  }, [preferences, swappedParts, currentBuild, showToast]);

  const handleSaveBuild = async () => {
    if (!isSignedIn) {
      setAutoTriggeredAuth(false);
      setAuthModalOpen(true);
      return;
    }
    setSavingBuild(true);
    try {
      const headers = await getAuthHeaders();
      const res = await safeFetchJson<{ error?: string; code?: string }>('/api/builds', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: currentBuild.title,
          useCaseId: currentBuild.useCase.id,
          budgetInr: currentBuild.preferences.budgetInr,
          totalOnlinePrice: currentBuild.totalOnlinePrice,
          totalOfflineLow: currentBuild.totalOfflineLow,
          totalOfflineHigh: currentBuild.totalOfflineHigh,
          wattage: currentBuild.totalWattage,
          language,
          preferences: currentBuild.preferences,
          buildPayload: currentBuild,
        }),
      });
      if (!res.ok) {
        if (res.data?.code === 'PRO_LIMIT_REACHED') {
          showToast('Free includes 1 saved wishlist — unlock RigMitra Build Pass (₹99 one-time)!');
          setAuthModalOpen(true);
        } else {
          showToast(res.error || 'Could not save build');
        }
        return;
      }
      showToast(`✓ Build and AI Chat Auto-saved to ${profile?.email || 'your account'}`);
      await refreshUserCollections();
    } finally {
      setSavingBuild(false);
    }
  };

  const handleDeleteBuild = async (id: number) => {
    const headers = await getAuthHeaders();
    const res = await safeFetchJson(`/api/builds/${id}`, { method: 'DELETE', headers });
    if (res.ok) {
      setSavedBuilds((prev) => prev.filter((b) => b.id !== id));
      showToast('✓ Saved build removed');
    }
  };

  const handleCreateAlert = async (payload: {
    componentSku: string;
    partName: string;
    category: string;
    targetPriceInr: number;
    currentBestPriceInr: number;
    storeName: string;
    notifyPush: boolean;
    notifyEmail: boolean;
    contactEmail: string;
  }) => {
    const headers = await getAuthHeaders();
    const res = await safeFetchJson<{ alert?: UserPriceAlertRecord; error?: string; code?: string }>(
      '/api/alerts',
      {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) {
      if (res.data?.code === 'PRO_ALERT_LIMIT') {
        setAuthModalOpen(true);
      }
      return { ok: false, error: res.data?.error || res.error, code: res.data?.code };
    }
    if (res.data?.alert) {
      setAlerts((prev) => [res.data!.alert!, ...prev]);
    }
    showToast('✓ Target price alert saved!');
    return { ok: true };
  };

  const handleCheckDrop = async (alertId: number) => {
    const headers = await getAuthHeaders();
    const res = await safeFetchJson<{ alert?: UserPriceAlertRecord }>(
      `/api/alerts/${alertId}/check-drop`,
      { method: 'POST', headers }
    );
    if (res.ok && res.data?.alert) {
      const triggeredAlert = res.data.alert;
      setAlerts((prev) => prev.map((a) => (a.id === alertId ? triggeredAlert : a)));
      showToast(`✓ Price Drop Triggered: ${triggeredAlert.partName}!`);
    }
  };

  const handleDeleteAlert = async (alertId: number) => {
    const headers = await getAuthHeaders();
    const res = await safeFetchJson(`/api/alerts/${alertId}`, { method: 'DELETE', headers });
    if (res.ok) {
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
      showToast('✓ Price alert removed');
    }
  };

  const handleRefreshNewsLive = async () => {
    const res = await safeFetchJson<{
      items?: MarketNewsItem[];
      groundingSources?: Array<{ title: string; uri: string }>;
      error?: string;
    }>('/api/news/refresh', { method: 'POST' });
    if (!res.ok) throw new Error(res.data?.error || res.error || 'Refresh failed');
    if (res.data?.items) {
      setNewsItems(res.data.items);
      setLastRefreshedAt(new Date().toISOString());
    }
    showToast('✓ Market Radar refreshed');
    return { groundingSources: res.data?.groundingSources || [] };
  };

  const handleSelectTab = (tab: NavTabId) => {
    setAdminOpen(false);
    setActiveRailSlot(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToSlot = (slot: ComponentSlotKey) => {
    setAdminOpen(false);
    setActiveRailSlot(slot);
    setActiveTab('build_prices');
    setLastHighlightedSlot(slot);
    setTimeout(() => {
      const el = document.getElementById(`slot-${slot}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 90);
    setTimeout(() => setLastHighlightedSlot(null), 2200);
  };

  const handleShow10ComponentsToShopkeeper = () => {
    setAdminOpen(false);
    setActiveRailSlot(null);
    setShopkeeperSubTab('checklist');
    setActiveTab('shopkeeper_care');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('✓ 10-Component Shopkeeper Slip ready!');
  };

  const topSponsorBanner = useMemo(
    () => sponsorBanners.find((b) => b.placement === 'top_builder' && b.active) || null,
    [sponsorBanners]
  );
  const sidebarSponsorBanner = useMemo(
    () => sponsorBanners.find((b) => b.placement === 'build_sidebar' && b.active) || null,
    [sponsorBanners]
  );

  const unreadBellCount = alerts.filter((a) => a.status === 'triggered').length;
  const t = UI_TRANSLATIONS[language];

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative bg-transparent">
      {/* Full-Screen Animated Cosmic Aurora & Twinkling Starfield (fixed inset-0 z-0) */}
      <CosmicBackground />

      <div className="relative z-10 flex-1 flex flex-col bg-transparent">
        <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        activeRailSlot={activeRailSlot}
        onJumpToSlot={handleJumpToSlot}
        comingSoonVotes={comingSoonVotes}
        language={language}
        onChangeLanguage={setLanguage}
        onOpenAuthModal={() => {
          setAutoTriggeredAuth(false);
          setAuthModalOpen(true);
        }}
        onOpenBellDrawer={() => setBellDrawerOpen(true)}
        onOpenAdmin={() => {
          setAdminOpen((prev) => !prev);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        adminOpen={adminOpen}
        unreadBellCount={unreadBellCount}
        cloudSaveStatus={cloudSaveStatus}
        hideMobileBottomNav={isInputFocused}
      />

      {/* Main Content offset cleanly for Desktop Left Vertical Glass Rail (xl:pl-20) */}
      <div className="flex-1 xl:pl-20 flex flex-col bg-transparent">
        <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-5 pb-44 xl:pb-36 space-y-6">
          {adminOpen ? (
            <AdminDashboardView
              onClose={() => setAdminOpen(false)}
              onPricesUpdated={(updated) => setCachedPrices(updated)}
              onSponsorsUpdated={(updated) => setSponsorBanners(updated)}
              onNotifyToast={showToast}
            />
          ) : (
            <>
              {/* Inline & Expandable PC Buddy AI Card at top of Builder & Parts workspaces */}
              {(activeTab === 'use_budget' || activeTab === 'build_prices') && (
                <PcBuddyInlineCard
                  language={language}
                  build={currentBuild}
                  chatHistory={chatHistory}
                  onHistoryChange={(msgs) => setChatHistory(msgs)}
                  onOpenFullDrawer={() => setBuddyDrawerOpen(true)}
                  onNotifyToast={showToast}
                />
              )}

              {activeTab === 'use_budget' && (
                <UseAndBudgetView
                  language={language}
                  preferences={preferences}
                  build={currentBuild}
                  topSponsorBanner={topSponsorBanner}
                  overBudgetAlert={overBudgetAlert}
                  onIncreaseBudgetForOverrun={handleIncreaseBudgetForOverrun}
                  onAutoAdjustForOverrun={handleAutoAdjustForOverrun}
                  onDismissOverBudget={() => setOverBudgetAlert(null)}
                  onUpdatePreferences={handleUpdatePreferences}
                  onResetPreferences={() => {
                    hasUserEditedLocallyRef.current = true;
                    setPreferences(DEFAULT_PREFERENCES);
                    setSwappedParts({});
                    setOverBudgetAlert(null);
                    pulseSummaryHighlight();
                    showToast('✓ Preferences reset to default');
                  }}
                  onRefreshBuild={() => {
                    pulseSummaryHighlight();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    showToast('✓ Refreshed 10-component build');
                  }}
                  onGoToBuild={() => {
                    setActiveTab('build_prices');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    showToast('✓ Viewing your 10-part build');
                  }}
                  onShow10ComponentsToShopkeeper={handleShow10ComponentsToShopkeeper}
                  onAskBuddy={(q) => {
                    if (q) setPendingBuddyQuestion(q);
                    setBuddyDrawerOpen(true);
                  }}
                  highlightSummaryCard={highlightSummaryCard}
                />
              )}

              {activeTab === 'build_prices' && (
                <BuildAndPricesView
                  language={language}
                  build={currentBuild}
                  sidebarSponsorBanner={sidebarSponsorBanner}
                  overBudgetAlert={overBudgetAlert}
                  onIncreaseBudgetForOverrun={handleIncreaseBudgetForOverrun}
                  onAutoAdjustForOverrun={handleAutoAdjustForOverrun}
                  onDismissOverBudget={() => setOverBudgetAlert(null)}
                  onUpdatePreferences={handleUpdatePreferences}
                  onSwapSlotPart={handleSwapSlotPart}
                  onApplyFutureUpgrade={handleApplyFutureUpgrade}
                  onClearSwaps={() => {
                    setSwappedParts({});
                    setOverBudgetAlert(null);
                    showToast('✓ Reset to RigMitra primary picks');
                  }}
                  hasCustomSwaps={Object.keys(swappedParts).length > 0}
                  onSaveBuild={handleSaveBuild}
                  savingBuild={savingBuild}
                  onShareBuild={handleShareBuild}
                  onCreateAlert={handleCreateAlert}
                  onOpenAuthModal={() => {
                    setAutoTriggeredAuth(false);
                    setAuthModalOpen(true);
                  }}
                  onGoToShopkeeper={handleShow10ComponentsToShopkeeper}
                  onGoToUseBudget={() => handleSelectTab('use_budget')}
                  onStatusNotify={showToast}
                  lastHighlightedSlot={lastHighlightedSlot}
                />
              )}

              {activeTab === 'nearby_shops' && (
                <ComingSoonShopsCard
                  language={language}
                  onNotifyToast={showToast}
                  onVoteUpdated={refreshLiveVoteCount}
                />
              )}

              {activeTab === 'news_radar' && (
                <PriceRadarBoard
                  language={language}
                  newsItems={newsItems}
                  lastRefreshedAt={lastRefreshedAt}
                  onRefreshLive={handleRefreshNewsLive}
                  onOpenAuthModal={() => {
                    setAutoTriggeredAuth(false);
                    setAuthModalOpen(true);
                  }}
                  onStatusNotify={showToast}
                />
              )}

              {activeTab === 'shopkeeper_care' && (
                <ShopkeeperAndProView
                  key={shopkeeperSubTab}
                  language={language}
                  build={currentBuild}
                  initialSubTab={shopkeeperSubTab}
                  savedBuilds={savedBuilds}
                  alerts={alerts}
                  onLoadBuild={(loadedPrefs) => {
                    hasUserEditedLocallyRef.current = true;
                    setPreferences({
                      ...DEFAULT_PREFERENCES,
                      ...loadedPrefs,
                      useCaseIds:
                        Array.isArray(loadedPrefs.useCaseIds) && loadedPrefs.useCaseIds.length > 0
                          ? loadedPrefs.useCaseIds
                          : [loadedPrefs.useCaseId || DEFAULT_PREFERENCES.useCaseId],
                    });
                    setSwappedParts({});
                    setOverBudgetAlert(null);
                    setActiveTab('build_prices');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    showToast('✓ Loaded saved build into workspace');
                  }}
                  onDeleteBuild={handleDeleteBuild}
                  onDeleteAlert={handleDeleteAlert}
                  onOpenAuthModal={() => {
                    setAutoTriggeredAuth(false);
                    setAuthModalOpen(true);
                  }}
                  onOpenBellDrawer={() => setBellDrawerOpen(true)}
                  onNotifyToast={showToast}
                />
              )}

              {/* Compact Coming Soon Accordion Card on Builder & Parts views so users can discover & vote anytime */}
              {(activeTab === 'use_budget' || activeTab === 'build_prices') && (
                <ComingSoonShopsCard
                  language={language}
                  onNotifyToast={showToast}
                  onVoteUpdated={refreshLiveVoteCount}
                  compactTeaser
                />
              )}
            </>
          )}

          {/* Compact Global Footer */}
          <footer className="pt-5 border-t border-white/[0.08] space-y-4 no-print">
            <SafetyNoticeBanner language={language} compact />
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                RigMitra · Informational Indian PC Hardware Guide · No Escrow / No Direct Part Sales
              </span>
              <span>
                Need help? Open{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAdminOpen(false);
                    setShopkeeperSubTab('care');
                    setActiveTab('shopkeeper_care');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-indigo-300 hover:text-white font-semibold underline cursor-pointer"
                >
                  PC Care AI
                </button>{' '}
                or visit{' '}
                <a
                  href="https://consumerhelpline.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-slate-200 hover:text-indigo-300"
                >
                  consumerhelpline.gov.in (1915)
                </a>
              </span>
            </div>
          </footer>
        </main>
      </div>

      {/* FLOATING BOTTOM GLASS SUMMARY PILL (Hidden while typing / keyboard open) */}
      {!adminOpen && !isInputFocused && (
        <div className="fixed bottom-[68px] xl:bottom-5 left-3 right-3 xl:left-1/2 xl:right-auto xl:-translate-x-1/2 xl:ml-10 z-20 xl:w-auto xl:min-w-[440px] max-w-xl mx-auto no-print">
          <div className="bg-[#12131F]/80 backdrop-blur-xl border border-white/[0.12] ring-1 ring-inset ring-white/[0.06] rounded-2xl shadow-2xl px-4 py-2.5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleSelectTab('build_prices')}
              className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 leading-none">
                  {t.onlineEstimate}
                </div>
                <div className="text-xl sm:text-2xl leading-tight font-extrabold font-mono-num text-white">
                  {formatINR(currentBuild.totalOnlinePrice)}
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/25 text-xs font-bold font-mono-num text-amber-200 shrink-0">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400/30" strokeWidth={2.2} />
                <span>{currentBuild.totalWattage} W</span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleShareBuild}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-400/20 hover:bg-indigo-400/30 border border-indigo-300/30 text-indigo-100 text-xs font-semibold shrink-0 transition cursor-pointer"
            >
              {shareCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" strokeWidth={2.4} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" strokeWidth={2} />
                  <span>Share Build</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Floating Emerald Glass Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-40 xl:bottom-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-950/80 backdrop-blur-xl border border-emerald-400/40 shadow-[0_0_25px_rgba(16,185,129,0.25)] text-emerald-100 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 max-w-[92vw] no-print"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={2.2} />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Subtle Corner AI Trigger (Translucent Sparkle Button; Hidden while typing on mobile; z-20 below modals) */}
      {!isInputFocused && (
        <button
          type="button"
          onClick={() => setBuddyDrawerOpen(true)}
          aria-label="Open PC Buddy AI"
          title="Chat with PC Buddy AI"
          className="fixed bottom-36 right-4 xl:bottom-6 xl:right-6 z-20 w-12 h-12 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] backdrop-blur-md border border-white/[0.15] shadow-[0_8px_28px_rgba(0,0,0,0.45)] flex items-center justify-center text-indigo-200 hover:text-white transition cursor-pointer no-print"
        >
          <Sparkles className="w-5 h-5" strokeWidth={2} />
        </button>
      )}

      {/* Drawers & Modals */}
      <PcBuddyChatDrawer
        open={buddyDrawerOpen}
        onClose={() => setBuddyDrawerOpen(false)}
        language={language}
        build={currentBuild}
        pendingQuestion={pendingBuddyQuestion}
        onClearPendingQuestion={() => setPendingBuddyQuestion(null)}
        initialHistory={chatHistory}
        onHistoryChange={(msgs) => setChatHistory(msgs)}
      />

      <NotificationBellDrawer
        open={bellDrawerOpen}
        onClose={() => setBellDrawerOpen(false)}
        alerts={alerts}
        onRefreshAlerts={refreshUserCollections}
        onCheckDrop={handleCheckDrop}
        onDeleteAlert={handleDeleteAlert}
        onOpenProModal={() => {
          setAutoTriggeredAuth(false);
          setAuthModalOpen(true);
        }}
      />

      <AuthProModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setAutoTriggeredAuth(false);
        }}
        autoTriggeredAfterFiveMin={autoTriggeredAuth}
        onSuccessToast={showToast}
      />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RigMitraAppShell />
    </AuthProvider>
  );
}

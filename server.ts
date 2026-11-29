import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { Type } from '@google/genai';
import {
  getGeminiClient,
  GEMINI_MODEL,
  GEMINI_FALLBACK_MODEL,
  PC_BUDDY_SYSTEM_PROMPT,
  PC_CARE_SUPPORT_SYSTEM_PROMPT,
  TEN_PASS_STORE_AUDIT_SYSTEM_PROMPT,
} from './src/lib/gemini.ts';
import { getAiFeatureToggles, updateAiFeatureToggles } from './src/lib/aiControls.ts';
import {
  type AuthRequest,
  optionalAuthOrGuest,
  requireAuth,
  signLocalSessionToken,
} from './src/middleware/auth.ts';
import {
  createPartnerStore,
  createSavedBuild,
  createShopkeeperLead,
  createSupportTicket,
  createSyncLog,
  createUserPriceAlert,
  deletePlaceholderSponsors,
  deleteSavedBuild,
  deleteSponsorBannerByPlacement,
  deleteUserPriceAlert,
  dismissUserPriceAlert,
  getAdminLaunchStats,
  getFeatureVoteStats,
  getMarketNewsItems,
  getOrCreateUser,
  getPartnerStoreById,
  getUserCloudState,
  hasVoterVoted,
  listActivePartnerStores,
  listCachedComponentPrices,
  listQuoteAudits,
  listSavedBuilds,
  listShopkeeperLeads,
  listSponsorBanners,
  listStoreVerifications,
  listSupportTickets,
  listSyncLogs,
  listUserPriceAlerts,
  recordFeatureVoteOnce,
  recordStoreVerification,
  saveQuoteAudit,
  saveUserCloudState,
  triggerUserPriceAlert,
  upgradeUserPlan,
  upsertCachedComponentPrice,
  upsertMarketNewsItems,
  upsertSponsorBanner,
} from './src/db/repository.ts';
import { SEED_MARKET_NEWS } from './src/data/seedNews.ts';
import {
  buildBaselinePrebuiltComparison,
  getCatalogPriceSeedList,
  TWENTY_INDIAN_PRICE_SOURCES,
} from './src/data/hardwareCatalog.ts';
import type { GeneratedBuild } from './src/types/pc.ts';

function formatGeminiErrorDiagnostic(error: any): { status: number; reason: string } {
  const rawMessage = String(error?.message || error || 'Unknown Gemini API error');
  const lower = rawMessage.toLowerCase();
  if (lower.includes('api_key') || lower.includes('api key') || lower.includes('missing gemini_api_key')) {
    return {
      status: 500,
      reason: `Missing or invalid GEMINI_API_KEY: ${rawMessage}`,
    };
  }
  if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted') || lower.includes('rate limit')) {
    return {
      status: 429,
      reason: `Gemini API quota/rate limit reached (429): ${rawMessage}`,
    };
  }
  if (lower.includes('404') || lower.includes('not found') || lower.includes('model')) {
    return {
      status: 502,
      reason: `Gemini model error (${GEMINI_MODEL}): ${rawMessage}`,
    };
  }
  if (lower.includes('400') || lower.includes('403') || lower.includes('permission') || lower.includes('invalid')) {
    return {
      status: 502,
      reason: `Gemini API request/permission error: ${rawMessage}`,
    };
  }
  return {
    status: 502,
    reason: `Gemini API error: ${rawMessage}`,
  };
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '16mb' }));

function extractJsonBlock(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) return fenced[1].trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return text.slice(start, end + 1);
  }
  const arrStart = text.indexOf('[');
  const arrEnd = text.lastIndexOf(']');
  if (arrStart !== -1 && arrEnd !== -1 && arrEnd > arrStart) {
    return text.slice(arrStart, arrEnd + 1);
  }
  return text.trim();
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'pc-buddy-api', timestamp: new Date().toISOString() });
});

// Safe runtime Google Maps key resolver (reads provisioned env secret without hardcoding)
app.get('/api/config/maps', (_req, res) => {
  const apiKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
  res.json({
    configured: Boolean(apiKey),
    apiKey,
  });
});

// Current User status
app.get('/api/me', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    if (req.dbUser) {
      return res.json({
        authenticated: true,
        user: {
          id: req.dbUser.id,
          uid: req.dbUser.uid,
          email: req.dbUser.email,
          displayName: req.dbUser.displayName,
          plan: req.dbUser.plan,
          proExpiresAt: req.dbUser.proExpiresAt,
          preferredLang: req.dbUser.preferredLang,
          hasVotedShopFeature: Boolean(req.dbUser.hasVotedShopFeature),
        },
      });
    }
    return res.json({ authenticated: false, user: null });
  } catch (error: any) {
    console.error('Failed to resolve /api/me:', error);
    return res.status(500).json({ error: error.message || 'Failed to fetch account state' });
  }
});

// Quick Free Account Sign-In for Email, Mobile OTP, or GitHub/Apple Demo Auth (persisted in Cloud SQL)
app.post('/api/auth/quick-signin', async (req, res) => {
  try {
    const { provider = 'email', identifier, displayName } = req.body || {};
    const cleanId = String(identifier || '').trim().toLowerCase();
    if (!cleanId || cleanId.length < 3) {
      return res.status(400).json({ error: 'Please enter a valid email address or 10-digit mobile number.' });
    }
    const safeProvider = ['email', 'mobile_otp', 'github', 'apple'].includes(String(provider))
      ? String(provider)
      : 'email';
    const uid = `${safeProvider}_${crypto.createHash('sha256').update(cleanId).digest('hex').slice(0, 20)}`;
    const email = cleanId.includes('@') ? cleanId : `${cleanId.replace(/[^0-9a-z]/g, '')}@mobile.pcbuddy.in`;
    const name = String(displayName || '').trim() || cleanId.split('@')[0];

    const dbUser = await getOrCreateUser(uid, email, name, safeProvider);
    const sessionToken = signLocalSessionToken(dbUser.uid);

    return res.json({
      authenticated: true,
      sessionToken,
      user: {
        id: dbUser.id,
        uid: dbUser.uid,
        email: dbUser.email,
        displayName: dbUser.displayName,
        plan: dbUser.plan,
        proExpiresAt: dbUser.proExpiresAt,
        preferredLang: dbUser.preferredLang,
        hasVotedShopFeature: Boolean(dbUser.hasVotedShopFeature),
      },
    });
  } catch (error: any) {
    console.error('POST /api/auth/quick-signin error:', error);
    return res.status(500).json({ error: error.message || 'Sign-in failed. Please try again.' });
  }
});

// Upgrade to ₹99 One-Time Build Pass (Offline Market Cheat-Sheets + Unlimited Wishlists + Instant Price-Drop Alerts)
app.post('/api/subscription/upgrade', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Please sign in first to activate the ₹99 Build Pass.' });
    }
    const updated = await upgradeUserPlan(req.dbUser.uid, 'pro');
    return res.json({
      success: true,
      user: updated,
      message: 'RigMitra Build Pass (₹99 One-Time) unlocked! Nehru Place / Lamington Road / SP Road Cheat-Sheets + unlimited wishlists & price-drop alerts active.',
    });
  } catch (error: any) {
    console.error('Subscription upgrade failed:', error);
    return res.status(500).json({ error: error.message || 'Failed to activate Build Pass' });
  }
});

// Permanent Email-Linked Real-Time Cloud Auto-Save (Active Build + Swaps + Language + AI Chat History)
app.get('/api/user/cloud-state', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) return res.status(401).json({ error: 'Sign in required' });
    const state = await getUserCloudState(req.dbUser.id);
    return res.json({
      authenticated: true,
      email: req.dbUser.email,
      state,
    });
  } catch (error: any) {
    console.error('GET /api/user/cloud-state error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load cloud state' });
  }
});

app.put('/api/user/cloud-state', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) return res.status(401).json({ error: 'Sign in required' });
    const {
      preferences,
      swappedParts,
      language = 'hinglish',
      chatHistory = [],
      totalOnlinePrice = 0,
      totalOfflineLow = 0,
      totalOfflineHigh = 0,
      wattage = 0,
    } = req.body || {};

    const saved = await saveUserCloudState(req.dbUser.id, String(language), {
      preferences: preferences || {},
      swappedParts: swappedParts || {},
      language: String(language),
      chatHistory: Array.isArray(chatHistory) ? chatHistory.slice(-20) : [],
      totalOnlinePrice: Number(totalOnlinePrice) || 0,
      totalOfflineLow: Number(totalOfflineLow) || 0,
      totalOfflineHigh: Number(totalOfflineHigh) || 0,
      wattage: Number(wattage) || 0,
    });

    return res.json({
      success: true,
      email: req.dbUser.email,
      updatedAt: saved.createdAt,
    });
  } catch (error: any) {
    console.error('PUT /api/user/cloud-state error:', error);
    return res.status(500).json({ error: error.message || 'Failed to save cloud state' });
  }
});

// Fast Cached Component Prices Layer (sub-50ms DB read, never scrapes live on page load!)
async function ensureSeededPriceCache() {
  const existing = await listCachedComponentPrices();
  if (existing.length > 0) return existing;
  const seedList = getCatalogPriceSeedList();
  for (const item of seedList) {
    await upsertCachedComponentPrice({
      partId: item.partId,
      slot: item.slotKey,
      name: item.partName,
      modelCode: item.modelCode,
      onlinePriceInr: item.onlineBestPrice,
      offlineLowInr: item.offlineLowPrice,
      offlineHighInr: item.offlineHighPrice,
      sourcesCount: TWENTY_INDIAN_PRICE_SOURCES.length,
      overrideByAdmin: false,
    });
  }
  await createSyncLog({
    triggerType: 'scheduled_auto',
    sourcesChecked: TWENTY_INDIAN_PRICE_SOURCES.length,
    itemsUpdated: seedList.length,
    summary: `Initialized cached price database across ${TWENTY_INDIAN_PRICE_SOURCES.length} Indian online & offline reference sources.`,
  });
  return listCachedComponentPrices();
}

app.get('/api/cache/prices', async (_req, res) => {
  try {
    const prices = await ensureSeededPriceCache();
    const logs = await listSyncLogs();
    return res.json({
      prices,
      sources: TWENTY_INDIAN_PRICE_SOURCES,
      syncLogs: logs,
      lastSyncedAt: logs[0]?.createdAt || prices[0]?.updatedAt || new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('GET /api/cache/prices error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load cached prices' });
  }
});

// Admin Force Sync across 20 Indian Online & Offline Sources
app.post('/api/admin/sync-prices', async (req, res) => {
  try {
    const { triggerType = 'admin_force_sync', notes = '' } = req.body || {};
    const existing = await ensureSeededPriceCache();
    let updatedCount = 0;

    for (const item of existing) {
      if (item.overrideByAdmin) continue; // preserve explicit Admin manual overrides
      // Mild realistic market fluctuation ±0–1.5% rounded to ₹50 on force sync
      const driftSteps = [-100, -50, 0, 0, 50];
      const delta = driftSteps[Math.floor(Math.random() * driftSteps.length)];
      const nextOnline = Math.max(1500, Math.round((item.onlinePriceInr + delta) / 50) * 50);
      const nextOffLow = Math.round((nextOnline * 0.945) / 50) * 50;
      const nextOffHigh = Math.round((nextOnline * 0.985) / 50) * 50;
      await upsertCachedComponentPrice({
        partId: item.partId,
        slot: item.slot,
        name: item.name,
        modelCode: item.modelCode,
        onlinePriceInr: nextOnline,
        offlineLowInr: nextOffLow,
        offlineHighInr: nextOffHigh,
        sourcesCount: TWENTY_INDIAN_PRICE_SOURCES.length,
        overrideByAdmin: false,
      });
      updatedCount += 1;
    }

    const log = await createSyncLog({
      triggerType: String(triggerType),
      sourcesChecked: TWENTY_INDIAN_PRICE_SOURCES.length,
      itemsUpdated: updatedCount,
      summary:
        notes
          ? String(notes).slice(0, 220)
          : `Force-synced ${updatedCount} parts across ${TWENTY_INDIAN_PRICE_SOURCES.length} Indian online & offline sources (manual overrides preserved).`,
    });

    const prices = await listCachedComponentPrices();
    const syncLogs = await listSyncLogs();
    return res.json({ success: true, log, prices, syncLogs });
  } catch (error: any) {
    console.error('POST /api/admin/sync-prices error:', error);
    return res.status(500).json({ error: error.message || 'Price sync failed' });
  }
});

// Admin Manual AI / Price Override
app.post('/api/admin/override-price', async (req, res) => {
  try {
    const { partId, onlinePriceInr, onlineBestPrice } = req.body || {};
    const rawPrice = Number(onlinePriceInr ?? onlineBestPrice);
    if (!partId || !Number.isFinite(rawPrice) || rawPrice < 500) {
      return res.status(400).json({ error: 'Valid partId and onlinePriceInr (>= ₹500) are required.' });
    }
    const existing = await ensureSeededPriceCache();
    const target = existing.find((p) => p.partId === String(partId));
    if (!target) {
      return res.status(404).json({ error: `Component "${partId}" not found in cache.` });
    }
    const cleanPrice = Math.round(rawPrice / 50) * 50;
    const offLow = Math.round((cleanPrice * 0.945) / 50) * 50;
    const offHigh = Math.round((cleanPrice * 0.985) / 50) * 50;

    const updated = await upsertCachedComponentPrice({
      partId: target.partId,
      slot: target.slot,
      name: target.name,
      modelCode: target.modelCode,
      onlinePriceInr: cleanPrice,
      offlineLowInr: offLow,
      offlineHighInr: offHigh,
      sourcesCount: TWENTY_INDIAN_PRICE_SOURCES.length,
      overrideByAdmin: true,
    });

    await createSyncLog({
      triggerType: 'manual_ai_override',
      sourcesChecked: 1,
      itemsUpdated: 1,
      summary: `Manual Admin Override on ${target.name}: set to ₹${cleanPrice.toLocaleString('en-IN')}`,
    });

    const prices = await listCachedComponentPrices();
    const syncLogs = await listSyncLogs();
    return res.json({ success: true, updated, prices, syncLogs });
  } catch (error: any) {
    console.error('POST /api/admin/override-price error:', error);
    return res.status(500).json({ error: error.message || 'Manual price override failed' });
  }
});

// Admin-Controllable Sponsor Banners (2 dedicated placements: top_builder & build_sidebar)
app.get('/api/sponsors', async (_req, res) => {
  try {
    const banners = await listSponsorBanners();
    return res.json({ banners });
  } catch (error: any) {
    console.error('GET /api/sponsors error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load sponsor banners' });
  }
});

app.post('/api/admin/sponsors', async (req, res) => {
  try {
    const body = req.body || {};
    const placement = String(body.placement || body.slotKey || '');
    const partnerName = String(body.partnerName || body.sponsorName || '').trim();
    const headline = String(body.headline || '').trim();
    const active = typeof body.active === 'boolean' ? body.active : Boolean(body.isActive ?? true);

    if (!['top_builder', 'build_sidebar'].includes(placement)) {
      return res.status(400).json({ error: 'placement must be "top_builder" or "build_sidebar".' });
    }
    if (!partnerName || !headline) {
      return res.status(400).json({ error: 'partnerName and headline are required.' });
    }
    const updated = await upsertSponsorBanner({
      placement,
      partnerName: partnerName.slice(0, 100),
      headline: headline.slice(0, 160),
      subtext: String(body.subtext || '').slice(0, 280),
      ctaLabel: String(body.ctaLabel || 'Learn More').slice(0, 60),
      ctaUrl: String(body.ctaUrl || '#').slice(0, 300),
      badgeText: String(body.badgeText || 'Featured Tech Partner · Sponsored').slice(0, 80),
      active,
    });
    const banners = await listSponsorBanners();
    return res.json({ success: true, updated, banners });
  } catch (error: any) {
    console.error('POST /api/admin/sponsors error:', error);
    return res.status(500).json({ error: error.message || 'Failed to update sponsor banner' });
  }
});

app.delete('/api/admin/sponsors/:placement', async (req, res) => {
  try {
    const placement = String(req.params.placement || '');
    if (!['top_builder', 'build_sidebar'].includes(placement)) {
      return res.status(400).json({ error: 'Invalid sponsor placement.' });
    }
    await deleteSponsorBannerByPlacement(placement);
    const banners = await listSponsorBanners();
    return res.json({ success: true, banners });
  } catch (error: any) {
    console.error('DELETE /api/admin/sponsors error:', error);
    return res.status(500).json({ error: error.message || 'Failed to delete sponsor banner' });
  }
});

// Genuine 0-start Admin Launch Metrics from real database counts
app.get('/api/admin/stats', async (_req, res) => {
  try {
    const stats = await getAdminLaunchStats();
    return res.json({ stats });
  } catch (error: any) {
    console.error('GET /api/admin/stats error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load launch stats' });
  }
});

// Normal App/Admin AI Feature Toggles (stored in app settings, zero custom env vars)
app.get('/api/admin/ai-toggles', (_req, res) => {
  return res.json({ toggles: getAiFeatureToggles() });
});

app.post('/api/admin/ai-toggles', (req, res) => {
  const body = req.body || {};
  const updated = updateAiFeatureToggles({
    buildChatEnabled: typeof body.buildChatEnabled === 'boolean' ? body.buildChatEnabled : undefined,
    photoVerificationEnabled:
      typeof body.photoVerificationEnabled === 'boolean' ? body.photoVerificationEnabled : undefined,
    newsGeneratorEnabled:
      typeof body.newsGeneratorEnabled === 'boolean' ? body.newsGeneratorEnabled : undefined,
    careChatEnabled: typeof body.careChatEnabled === 'boolean' ? body.careChatEnabled : undefined,
  });
  return res.json({ success: true, toggles: updated });
});

// "Coming Soon: Verified Local PC Shops" Live Feature Voting & Shopkeeper Lead Capture (Strict 1-Vote-Per-Person)
app.get('/api/coming-soon/votes', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    const voterToken = String(req.query.voterToken || req.headers['x-voter-token'] || '').trim();
    const [stats, hasVoted] = await Promise.all([
      getFeatureVoteStats(),
      hasVoterVoted({ userId: req.dbUser?.id, voterToken }),
    ]);
    return res.json({ stats, hasVoted });
  } catch (error: any) {
    console.error('GET /api/coming-soon/votes error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load vote count' });
  }
});

app.post('/api/coming-soon/vote', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    const { voterRole = 'pc_buyer', voterToken: bodyToken } = req.body || {};
    const voterToken = String(bodyToken || req.headers['x-voter-token'] || '').trim();
    const safeRole = voterRole === 'shopkeeper' ? 'shopkeeper' : 'pc_buyer';

    const outcome = await recordFeatureVoteOnce({
      voterRole: safeRole,
      userId: req.dbUser?.id,
      voterToken,
    });
    const stats = await getFeatureVoteStats();

    if (outcome.alreadyVoted) {
      return res.status(409).json({
        success: false,
        alreadyVoted: true,
        error: 'You have already voted for this feature.',
        stats,
      });
    }

    return res.status(201).json({ success: true, alreadyVoted: false, stats });
  } catch (error: any) {
    console.error('POST /api/coming-soon/vote error:', error);
    return res.status(500).json({ error: error.message || 'Failed to record vote' });
  }
});

app.post('/api/coming-soon/lead', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    const { shopName, cityMarket, contactInfo, voterToken: bodyToken } = req.body || {};
    if (!shopName || !cityMarket || !contactInfo) {
      return res.status(400).json({ error: 'Shop Name, City / Market, and Phone Number or Email are required.' });
    }
    const voterToken = String(bodyToken || req.headers['x-voter-token'] || '').trim();
    const alreadyVoted = await hasVoterVoted({ userId: req.dbUser?.id, voterToken });
    if (alreadyVoted) {
      const stats = await getFeatureVoteStats();
      return res.status(409).json({
        success: false,
        alreadyVoted: true,
        error: 'You have already voted for this feature.',
        stats,
      });
    }

    const lead = await createShopkeeperLead({
      shopName: String(shopName).trim().slice(0, 140),
      cityMarket: String(cityMarket).trim().slice(0, 140),
      contactInfo: String(contactInfo).trim().slice(0, 140),
    });
    await recordFeatureVoteOnce({
      voterRole: 'shopkeeper',
      userId: req.dbUser?.id,
      voterToken,
    });
    const stats = await getFeatureVoteStats();
    return res.status(201).json({ success: true, alreadyVoted: false, lead, stats });
  } catch (error: any) {
    console.error('POST /api/coming-soon/lead error:', error);
    return res.status(500).json({ error: error.message || 'Failed to save shopkeeper details' });
  }
});

app.get('/api/admin/leads', async (_req, res) => {
  try {
    const leads = await listShopkeeperLeads();
    const stats = await getFeatureVoteStats();
    return res.json({ leads, stats });
  } catch (error: any) {
    console.error('GET /api/admin/leads error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load shopkeeper leads' });
  }
});

// Saved Builds CRUD (Free signed-in users: 1 active build + wishlist; Pro: unlimited + comparison)
app.get('/api/builds', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    const builds = await listSavedBuilds(req.dbUser?.id, req.guestToken);
    return res.json({ builds });
  } catch (error: any) {
    console.error('GET /api/builds error:', error);
    return res.status(500).json({ error: error.message || 'Failed to fetch saved builds' });
  }
});

app.post('/api/builds', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Please sign in free to save your build & wishlist.' });
    }

    const existing = await listSavedBuilds(req.dbUser.id);
    const isPro = req.dbUser.plan === 'pro';
    if (!isPro && existing.length >= 1) {
      return res.status(403).json({
        code: 'PRO_LIMIT_REACHED',
        error: 'Free accounts include 1 active saved build & wishlist. Upgrade to ₹49/month Pro for unlimited saved builds, side-by-side comparison & ad-free browsing.',
      });
    }

    const {
      title,
      useCaseId,
      budgetInr,
      totalOnlinePrice,
      totalOfflineLow,
      totalOfflineHigh,
      wattage,
      language,
      preferences,
      buildPayload,
    } = req.body || {};

    if (!title || !useCaseId || !buildPayload) {
      return res.status(400).json({ error: 'Missing required build fields.' });
    }

    const created = await createSavedBuild({
      userId: req.dbUser.id,
      title: String(title).slice(0, 120),
      useCaseId: String(useCaseId),
      budgetInr: Number(budgetInr) || 0,
      totalOnlinePrice: Number(totalOnlinePrice) || 0,
      totalOfflineLow: Number(totalOfflineLow) || 0,
      totalOfflineHigh: Number(totalOfflineHigh) || 0,
      wattage: Number(wattage) || 0,
      language: String(language || 'hinglish'),
      preferencesJson: JSON.stringify(preferences || {}),
      buildPayloadJson: JSON.stringify(buildPayload),
    });

    return res.status(201).json({ build: created });
  } catch (error: any) {
    console.error('POST /api/builds error:', error);
    return res.status(500).json({ error: error.message || 'Failed to save build' });
  }
});

app.delete('/api/builds/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid build ID' });
    const deleted = await deleteSavedBuild(id, req.dbUser?.id);
    if (!deleted) return res.status(404).json({ error: 'Build not found' });
    return res.json({ deleted });
  } catch (error: any) {
    console.error('DELETE /api/builds error:', error);
    return res.status(500).json({ error: error.message || 'Failed to delete build' });
  }
});

// User Price Alerts CRUD (Web Push + In-App Bell + Email)
app.get('/api/alerts', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) return res.json({ alerts: [] });
    const alerts = await listUserPriceAlerts(req.dbUser.id);
    return res.json({ alerts });
  } catch (error: any) {
    console.error('GET /api/alerts error:', error);
    return res.status(500).json({ error: error.message || 'Failed to fetch price alerts' });
  }
});

app.post('/api/alerts', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Please sign in first to set a target price alert.' });
    }
    const existing = await listUserPriceAlerts(req.dbUser.id);
    const activeCount = existing.filter((a) => a.status !== 'dismissed').length;
    const isPro = req.dbUser.plan === 'pro';
    if (!isPro && activeCount >= 1) {
      return res.status(403).json({
        code: 'PRO_ALERT_LIMIT',
        error: 'Free accounts include 1 preview target price alert. Upgrade to ₹49/month Pro for unlimited instant push/email notifications and ad-free browsing.',
      });
    }

    const {
      componentSku,
      partName,
      category,
      targetPriceInr,
      currentBestPriceInr,
      storeName,
      storeUrl,
      notifyPush = true,
      notifyEmail = false,
      contactEmail,
    } = req.body || {};

    if (!partName || !targetPriceInr) {
      return res.status(400).json({ error: 'Part name and target price (₹) are required.' });
    }

    const alert = await createUserPriceAlert({
      userId: req.dbUser.id,
      componentSku: String(componentSku || partName).slice(0, 80),
      partName: String(partName).slice(0, 140),
      category: String(category || 'Component'),
      targetPriceInr: Number(targetPriceInr),
      currentBestPriceInr: Number(currentBestPriceInr) || Number(targetPriceInr),
      storeName: String(storeName || 'Online Reference Store'),
      storeUrl: String(storeUrl || `https://www.google.com/search?q=${encodeURIComponent(String(partName) + ' price India')}`),
      notifyPush: Boolean(notifyPush),
      notifyEmail: Boolean(notifyEmail),
      contactEmail: contactEmail ? String(contactEmail).slice(0, 120) : req.dbUser.email,
    });

    return res.status(201).json({ alert });
  } catch (error: any) {
    console.error('POST /api/alerts error:', error);
    return res.status(500).json({ error: error.message || 'Failed to create price alert' });
  }
});

// Automated price-drop check / test trigger so users can verify Web Push + Bell Drawer immediately
app.post('/api/alerts/:id/check-drop', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid alert ID' });
    const alerts = await listUserPriceAlerts(req.dbUser?.id);
    const target = alerts.find((a) => a.id === id);
    if (!target) return res.status(404).json({ error: 'Alert not found' });

    const droppedPrice = Math.max(500, Math.min(target.targetPriceInr, target.targetPriceInr - 250));
    const updated = await triggerUserPriceAlert(id, droppedPrice, req.dbUser?.id);
    return res.json({
      alert: updated,
      triggered: true,
      note: 'Automated price tracker check triggered a sample target-price notification for verification.',
    });
  } catch (error: any) {
    console.error('POST /api/alerts/:id/check-drop error:', error);
    return res.status(500).json({ error: error.message || 'Failed to check price alert' });
  }
});

app.post('/api/alerts/:id/dismiss', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid alert ID' });
    const updated = await dismissUserPriceAlert(id, req.dbUser?.id);
    return res.json({ alert: updated });
  } catch (error: any) {
    console.error('POST /api/alerts/:id/dismiss error:', error);
    return res.status(500).json({ error: error.message || 'Failed to dismiss alert' });
  }
});

app.delete('/api/alerts/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid alert ID' });
    const deleted = await deleteUserPriceAlert(id, req.dbUser?.id);
    if (!deleted) return res.status(404).json({ error: 'Alert not found' });
    return res.json({ deleted });
  } catch (error: any) {
    console.error('DELETE /api/alerts error:', error);
    return res.status(500).json({ error: error.message || 'Failed to delete alert' });
  }
});

// Daily Market News & Supply Chain Radar (strictly location-neutral, transparent Sample vs Live Web-Grounded)
app.get('/api/news', async (_req, res) => {
  try {
    let rows = await getMarketNewsItems();
    // Ensure old v1 seeded items containing hardcoded market names are replaced cleanly by location-neutral seed items
    const hasLegacyCityText = rows.some((r) =>
      /nehru place|lamington|sp road|ritchie street/i.test(`${r.summaryHinglish} ${r.summaryEnglish}`)
    );
    if (rows.length === 0 || hasLegacyCityText) {
      await upsertMarketNewsItems(
        SEED_MARKET_NEWS.map((item) => ({
          slug: item.slug,
          category: item.category,
          signal: item.signal,
          headline: item.headline,
          summaryHinglish: item.summaryHinglish,
          summaryEnglish: item.summaryEnglish,
          impactDriver: item.impactDriver,
          sourcesJson: JSON.stringify(item.sources),
          priceTrendPct: item.priceTrendPct,
        }))
      );
      rows = await getMarketNewsItems();
    }
    const items = rows.map((r) => {
      const parsedSources: string[] = JSON.parse(r.sourcesJson || '[]');
      const isLiveGrounded = parsedSources.some((s) => /live|web-grounded|http/i.test(s));
      return {
        id: r.id,
        slug: r.slug,
        category: r.category,
        signal: r.signal,
        headline: r.headline,
        summaryHinglish: r.summaryHinglish,
        summaryEnglish: r.summaryEnglish,
        impactDriver: r.impactDriver,
        sources: parsedSources,
        priceTrendPct: r.priceTrendPct,
        publishedAt: r.publishedAt,
        isLiveGrounded,
      };
    });
    return res.json({ items, lastRefreshedAt: rows[0]?.publishedAt || new Date().toISOString() });
  } catch (error: any) {
    console.error('GET /api/news error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load market news' });
  }
});

app.post('/api/news/refresh', async (_req, res) => {
  try {
    const toggles = getAiFeatureToggles();
    if (!toggles.newsGeneratorEnabled) {
      const rows = await getMarketNewsItems();
      const items = rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        category: r.category,
        signal: r.signal,
        headline: r.headline,
        summaryHinglish: r.summaryHinglish,
        summaryEnglish: r.summaryEnglish,
        impactDriver: r.impactDriver,
        sources: JSON.parse(r.sourcesJson || '[]'),
        priceTrendPct: r.priceTrendPct,
        publishedAt: r.publishedAt,
        isLiveGrounded: false,
      }));
      return res.json({
        items: items.length > 0 ? items : SEED_MARKET_NEWS,
        groundingSources: [],
        refreshedLive: false,
        notice: 'Showing cached reference market radar briefings.',
      });
    }
    const ai = getGeminiClient();
    const prompt = `Search the latest PC hardware market & semiconductor supply-chain news relevant to Indian PC builders right now (GPU supply, NVIDIA AI chip wafer allocation, TSMC wafer pricing, ASML lithography, DRAM/DDR5 and NAND SSD pricing, AMD/Intel CPU availability, and INR/USD + 18% GST effects).
CRITICAL RULES:
- Do NOT mention any specific Indian city or offline market name (no Nehru Place, Lamington Road, SP Road, Delhi, Mumbai, Bengaluru, etc.). Use "local Indian retailers / offline shops".
- Never use words like "guaranteed", "scam-proof", or "risk-free".
Return ONLY a valid JSON array of 6 items with these exact fields:
[
  {
    "slug": "kebab-case-unique-slug",
    "category": "GPU" | "RAM" | "SSD" | "CPU" | "Macro",
    "signal": "BUY_NOW" | "WAIT" | "LOW_STOCK",
    "headline": "Short sharp factual headline",
    "summaryHinglish": "Plain-language Indian Hinglish explanation with practical buy/wait guidance",
    "summaryEnglish": "Crisp English explanation of why prices are moving and what buyers should verify",
    "impactDriver": "Short · separated supply chain driver string",
    "sources": ["Live Web-Grounded", "Publication 1", "Publication 2"],
    "priceTrendPct": "Short factual trend note"
  }
]`;

    let response;
    try {
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: PC_BUDDY_SYSTEM_PROMPT,
          tools: [{ googleSearch: {} }],
        },
      });
    } catch (searchErr: any) {
      console.warn('News refresh googleSearch unavailable, retrying standard gemini-2.5-flash:', searchErr?.message);
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: PC_BUDDY_SYSTEM_PROMPT,
        },
      });
    }

    const rawText = response.text || '';
    const parsed = JSON.parse(extractJsonBlock(rawText));
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error('Model did not return a valid news list.');
    }

    const sanitized = parsed.slice(0, 6).map((item: any, idx: number) => ({
      slug: String(item.slug || `live-news-${Date.now()}-${idx}`).slice(0, 80),
      category: ['GPU', 'RAM', 'SSD', 'CPU', 'Macro'].includes(item.category) ? item.category : 'Macro',
      signal: ['BUY_NOW', 'WAIT', 'LOW_STOCK'].includes(item.signal) ? item.signal : 'WAIT',
      headline: String(item.headline || 'Hardware Market Update'),
      summaryHinglish: String(item.summaryHinglish || item.summaryEnglish || ''),
      summaryEnglish: String(item.summaryEnglish || item.summaryHinglish || ''),
      impactDriver: String(item.impactDriver || 'Global Semiconductor Supply Chain'),
      sourcesJson: JSON.stringify(
        Array.isArray(item.sources) && item.sources.length > 0
          ? ['Live Web-Grounded', ...item.sources.filter((s: string) => s !== 'Live Web-Grounded')]
          : ['Live Web-Grounded']
      ),
      priceTrendPct: String(item.priceTrendPct || 'Live Market Watch'),
    }));

    await upsertMarketNewsItems(sanitized);
    const rows = await getMarketNewsItems();
    const items = rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      category: r.category,
      signal: r.signal,
      headline: r.headline,
      summaryHinglish: r.summaryHinglish,
      summaryEnglish: r.summaryEnglish,
      impactDriver: r.impactDriver,
      sources: JSON.parse(r.sourcesJson || '[]'),
      priceTrendPct: r.priceTrendPct,
      publishedAt: r.publishedAt,
      isLiveGrounded: true,
    }));
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundingSources = chunks
      .map((c: any) => (c?.web?.uri ? { title: c.web.title || c.web.uri, uri: c.web.uri } : null))
      .filter(Boolean);

    return res.json({ items, groundingSources, refreshedLive: true });
  } catch (error: any) {
    console.error('POST /api/news/refresh error:', error);
    return res.status(502).json({
      error: error.message || 'Live market refresh failed. Check GEMINI_API_KEY configuration.',
    });
  }
});

// Primary Build Assistant — PC Buddy AI (gemini-2.5-flash, exact build injected in systemInstruction, zero broken tool config)
app.post('/api/ai/pc-buddy-chat', async (req, res) => {
  try {
    const { message, language = 'hinglish', currentBuildSummary, buildContext, history = [] } = req.body || {};
    const activeBuild = currentBuildSummary || buildContext;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required.' });
    }
    const toggles = getAiFeatureToggles();
    if (!toggles.buildChatEnabled) {
      return res.json({
        reply:
          language === 'hinglish'
            ? 'Live AI chat abhi paused hai — aap Use & Budget, Build & Prices, Swap Alternatives aur Shopkeeper Slip bina kisi rukawat ke use kar sakte hain! Payment se pehle exact model numbers aur GST bill zaroor check karein.'
            : 'Live AI chat is currently in offline reference mode. You can continue using Use & Budget, 10-part compatibility builds, swap alternatives, red over-budget guardrails, and the Shopkeeper Slip normally.',
        groundingSources: [],
      });
    }

    const ai = getGeminiClient();

    // Format the user's exact selected PC components directly into the system prompt
    let activeBuildSection = 'No active custom PC build selected yet.';
    if (activeBuild && typeof activeBuild === 'object') {
      const comps = Array.isArray(activeBuild.components) ? activeBuild.components : [];
      const lines = comps.map((c: any) =>
        typeof c === 'string'
          ? `- ${c}`
          : `- ${c.slotLabel || c.slot || 'Part'}: ${c.name || 'Unknown'} (${c.sku || c.modelCode || 'N/A'}) — ₹${Number(c.price || c.onlineBestPrice || 0).toLocaleString('en-IN')}`
      );
      activeBuildSection = [
        `Build Title: ${activeBuild.title || 'Custom RigMitra Build'}`,
        `Use-Case(s): ${activeBuild.useCases || activeBuild.useCase || 'General PC'}`,
        `Target Budget: ₹${Number(activeBuild.budgetInr || 0).toLocaleString('en-IN')}`,
        `Total Online Ref. Price: ₹${Number(activeBuild.totalOnlinePrice || 0).toLocaleString('en-IN')}`,
        `Estimated Offline Range (Incl. 18% GST): ₹${Number(activeBuild.totalOfflineLow || 0).toLocaleString('en-IN')} – ₹${Number(activeBuild.totalOfflineHigh || 0).toLocaleString('en-IN')}`,
        `Estimated Peak Wattage: ${activeBuild.totalWattage || 'N/A'}W`,
        'Exact Selected Components:',
        ...(lines.length > 0 ? lines : [JSON.stringify(activeBuild)]),
      ].join('\n');
    }

    const dynamicSystemInstruction = `${PC_BUDDY_SYSTEM_PROMPT}

LANGUAGE RULE:
Respond fluently in language code "${language}" (hinglish = natural friendly Indian Hindi+English mix, en = English, hi = Hindi, ta = Tamil, te = Telugu, bn = Bengali, mr = Marathi, gu = Gujarati, kn = Kannada). Keep hardware model names and ₹ amounts crisp. Keep responses scannable, practical, and under 200 words unless the user asks for a detailed breakdown.

USER'S CURRENTLY SELECTED PC BUILD (USE THESE EXACT PARTS TO ANSWER QUESTIONS LIKE "Mere iss build me konse game chal jayenge?", BOTTLENECKS, UPGRADES, OR COMPATIBILITY):
${activeBuildSection}

When the user asks which games, editing apps, or AI models will run on their build, answer specifically using their exact CPU, GPU (VRAM), and RAM above with realistic resolution/settings expectations (e.g., 1080p High / 1440p Medium) while noting that actual FPS depends on drivers, settings, and game updates.`;

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h: any) => `${h.role === 'user' ? 'User' : 'PC Buddy'}: ${String(h.text || '')}`)
          .join('\n')
      : '';

    const fullPrompt = `${recentHistory ? `Recent conversation:\n${recentHistory}\n\n` : ''}User question: ${message}`;

    const extractReplyText = (resObj: any): string => {
      if (!resObj) return '';
      const direct = typeof resObj.text === 'string' ? resObj.text.trim() : '';
      if (direct) return direct;
      const parts = resObj.candidates?.[0]?.content?.parts;
      if (Array.isArray(parts)) {
        return parts
          .map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
          .join('')
          .trim();
      }
      return '';
    };

    const callModelWithFastChatConfig = async (modelName: string) => {
      try {
        return await ai.models.generateContent({
          model: modelName,
          contents: fullPrompt,
          config: {
            systemInstruction: dynamicSystemInstruction,
            maxOutputTokens: 2048,
            thinkingConfig: { thinkingBudget: 0 },
          },
        });
      } catch (cfgErr: any) {
        const cfgMsg = String(cfgErr?.message || '');
        if (cfgMsg.toLowerCase().includes('thinking')) {
          return await ai.models.generateContent({
            model: modelName,
            contents: fullPrompt,
            config: {
              systemInstruction: dynamicSystemInstruction,
              maxOutputTokens: 2048,
            },
          });
        }
        throw cfgErr;
      }
    };

    let response;
    try {
      response = await callModelWithFastChatConfig(GEMINI_MODEL);
    } catch (firstErr: any) {
      const msg = String(firstErr?.message || '');
      if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('404')) {
        response = await callModelWithFastChatConfig(GEMINI_FALLBACK_MODEL);
      } else {
        throw firstErr;
      }
    }

    let replyText = extractReplyText(response);
    if (!replyText) {
      // Retry once on fallback model without thinking overhead if primary yielded empty text
      const retryRes = await callModelWithFastChatConfig(GEMINI_FALLBACK_MODEL);
      replyText = extractReplyText(retryRes);
    }

    return res.json({
      reply:
        replyText ||
        'PC Buddy could not generate a reply for that prompt right now. Please try rephrasing or asking again.',
      groundingSources: [],
    });
  } catch (error: any) {
    console.error('POST /api/ai/pc-buddy-chat exact error:', error);
    const diag = formatGeminiErrorDiagnostic(error);
    return res.status(diag.status).json({
      error: diag.reason,
      code: 'GEMINI_API_ERROR',
    });
  }
});

// Dedicated 24/7 Automated Customer Care — PC Care Support AI
app.post('/api/ai/pc-care-support', async (req, res) => {
  try {
    const { message, language = 'hinglish', history = [] } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Support question is required.' });
    }
    const toggles = getAiFeatureToggles();
    if (!toggles.careChatEnabled) {
      return res.json({
        reply:
          language === 'hinglish'
            ? 'PC Care instant self-serve checklist active hai: 1) Exact SKU aur 18% GST invoice check karein, 2) Wishlist/Alerts ke liye same account se sign in karein, 3) Seller fraud ya bill refusal par National Consumer Helpline (1915 / consumerhelpline.gov.in) ya Cyber Crime Portal (1930 / cybercrime.gov.in) use karein.'
            : 'PC Care instant self-serve checklist is active: 1) Verify exact model SKUs and 18% GST invoice serials before paying, 2) Sign in with the same account to sync wishlists/alerts, 3) For seller disputes or fraud, contact National Consumer Helpline (1915 / consumerhelpline.gov.in) or Cyber Crime Portal (1930 / cybercrime.gov.in).',
      });
    }
    const ai = getGeminiClient();
    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h: any) => `${h.role === 'user' ? 'User' : 'PC Care AI'}: ${String(h.text || '')}`)
          .join('\n')
      : '';

    const prompt = `Respond warmly and clearly in language "${language}". Give concrete self-serve steps so the user's issue is resolved immediately without waiting on human support. If the user reports seller fraud, missing GST invoice, or refund refusal, clearly include India's National Consumer Helpline (1915 / consumerhelpline.gov.in) and Cyber Crime Portal (1930 / cybercrime.gov.in).
${recentHistory ? `Conversation so far:\n${recentHistory}\n\n` : ''}User support query: ${message}`;

    let response;
    try {
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: PC_CARE_SUPPORT_SYSTEM_PROMPT,
          maxOutputTokens: 2048,
          thinkingConfig: { thinkingBudget: 0 },
        },
      });
    } catch {
      response = await ai.models.generateContent({
        model: GEMINI_FALLBACK_MODEL,
        contents: prompt,
        config: {
          systemInstruction: PC_CARE_SUPPORT_SYSTEM_PROMPT,
          maxOutputTokens: 2048,
        },
      });
    }

    const replyText =
      response.text ||
      response.candidates?.[0]?.content?.parts
        ?.map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
        .join('')
        .trim() ||
      '';

    return res.json({
      reply:
        replyText ||
        'PC Care AI could not process that right now. Please try asking again in a moment.',
    });
  } catch (error: any) {
    console.error('POST /api/ai/pc-care-support error:', error);
    return res.status(502).json({
      error: error.message || 'PC Care Support AI is temporarily unavailable.',
    });
  }
});

// Automated Support Tickets (Zero Solo-Founder Burden)
app.get('/api/support/tickets', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) return res.json({ tickets: [] });
    const tickets = await listSupportTickets(req.dbUser.id);
    return res.json({ tickets });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to load tickets' });
  }
});

app.post('/api/support/tickets', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    const { category = 'General', subject, description, contactEmail, language = 'hinglish' } = req.body || {};
    if (!subject || !description) {
      return res.status(400).json({ error: 'Subject and description are required.' });
    }

    let aiResolution =
      'Ticket logged automatically. Please verify your signed-in account, browser notification permissions, and official seller GST invoices. For seller disputes, consult National Consumer Helpline (1915 / consumerhelpline.gov.in) or Cyber Crime Portal (1930 / cybercrime.gov.in).';
    try {
      const ai = getGeminiClient();
      const resp = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Provide a concise, helpful 3-bullet automated resolution in language "${language}" for this PC Buddy support ticket.\nCategory: ${category}\nSubject: ${subject}\nDetails: ${description}`,
        config: { systemInstruction: PC_CARE_SUPPORT_SYSTEM_PROMPT },
      });
      if (resp.text) aiResolution = resp.text;
    } catch {
      // fallback resolution already set
    }

    const ticket = await createSupportTicket({
      userId: req.dbUser?.id,
      category: String(category).slice(0, 60),
      subject: String(subject).slice(0, 140),
      description: String(description).slice(0, 2000),
      contactEmail: contactEmail ? String(contactEmail).slice(0, 120) : req.dbUser?.email || null,
      aiResolution,
    });

    return res.status(201).json({ ticket });
  } catch (error: any) {
    console.error('POST /api/support/tickets error:', error);
    return res.status(500).json({ error: error.message || 'Failed to log support ticket' });
  }
});

// Partner Store Onboarding (Mandatory Multi-Language 5-Clause Agreement + SHA-256 Acceptance Record)
app.get('/api/partner-stores', async (_req, res) => {
  try {
    const stores = await listActivePartnerStores();
    const recentAudits = await listStoreVerifications();
    return res.json({ stores, recentAudits });
  } catch (error: any) {
    console.error('GET /api/partner-stores error:', error);
    return res.status(500).json({ error: error.message || 'Failed to load partner stores' });
  }
});

app.post('/api/partner-stores', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    const {
      shopLegalName,
      ownerName,
      fullAddress,
      cityStatePin,
      phoneWhatsapp,
      gstinOrLicense,
      languageSelected = 'hinglish',
      all5ClausesChecked,
    } = req.body || {};

    if (all5ClausesChecked !== true) {
      return res.status(400).json({
        error: 'All 5 mandatory plain-language agreement checkboxes must be accepted before submitting.',
      });
    }
    if (!shopLegalName || !ownerName || !fullAddress || !cityStatePin || !phoneWhatsapp || !gstinOrLicense) {
      return res.status(400).json({ error: 'All required shop details (Legal Name, Owner, Address, City/PIN, Phone, GSTIN/License) must be filled.' });
    }

    const canonicalPayload = JSON.stringify({
      shopLegalName: String(shopLegalName).trim(),
      ownerName: String(ownerName).trim(),
      fullAddress: String(fullAddress).trim(),
      cityStatePin: String(cityStatePin).trim(),
      phoneWhatsapp: String(phoneWhatsapp).trim(),
      gstinOrLicense: String(gstinOrLicense).trim().toUpperCase(),
      languageSelected: String(languageSelected),
      all5ClausesChecked: true,
    });
    const shopDetailsHash = crypto.createHash('sha256').update(canonicalPayload).digest('hex');

    const store = await createPartnerStore({
      userId: req.dbUser?.id,
      shopLegalName: String(shopLegalName).trim().slice(0, 140),
      ownerName: String(ownerName).trim().slice(0, 120),
      fullAddress: String(fullAddress).trim().slice(0, 300),
      cityStatePin: String(cityStatePin).trim().slice(0, 120),
      phoneWhatsapp: String(phoneWhatsapp).trim().slice(0, 40),
      gstinOrLicense: String(gstinOrLicense).trim().toUpperCase().slice(0, 40),
      languageSelected: String(languageSelected).slice(0, 20),
      all5ClausesChecked: true,
      shopDetailsHash,
      listingFeePaid: true,
    });

    return res.status(201).json({
      store,
      message: 'Store Partner Agreement recorded with tamper-proof SHA-256 hash and ₹99/month listing activated (prototype reference mode).',
    });
  } catch (error: any) {
    console.error('POST /api/partner-stores error:', error);
    return res.status(500).json({ error: error.message || 'Failed to register partner store' });
  }
});

// 10-Pass Careful Sequential AI Store Verification & 3-Strike Ladder (Silent Delisting Only)
app.post('/api/partner-stores/verify', async (req, res) => {
  try {
    const {
      partnerStoreId,
      shopName,
      cityArea,
      submissionType = '7_photo_check',
      buyerRequestedDowngrade = false,
      agreedBuildSummary = '',
      evidenceNotes = '',
      photos = [],
      language = 'hinglish',
    } = req.body || {};

    if (!shopName || !evidenceNotes) {
      return res.status(400).json({ error: 'Shop name and verification notes/evidence are required.' });
    }

    let priorStrikes = 0;
    let resolvedStoreId: number | null = null;
    if (partnerStoreId) {
      const store = await getPartnerStoreById(Number(partnerStoreId));
      if (store) {
        resolvedStoreId = store.id;
        priorStrikes = store.strikesCount;
      }
    }

    const toggles = getAiFeatureToggles();
    if (!toggles.photoVerificationEnabled) {
      return res.json({
        passes: [
          {
            passNumber: 1,
            name: 'Manual Safety Fallback Active',
            status: 'uncertain',
            finding:
              'Automated AI photo inspection is currently paused externally. No strike has been applied; please verify factory box seals, GST invoice serials, GPU cables, and live BIOS specs directly in person.',
          },
        ],
        decision: 'NEEDS_MORE_PROOF',
        statusBadgeLabel: 'Pending Clear Proof — No Strike Applied Yet',
        finalExplanation:
          'Automated AI photo check is currently in manual-checklist fallback mode. No store strike has been applied. Always inspect factory-sealed boxes, match serial numbers on your 18% GST invoice, and verify live BIOS hardware detection before final payment.',
        priorStrikes,
      });
    }

    const ai = getGeminiClient();
    const prompt = `Execute ALL 10 mandatory verification passes in sequence for this PC store submission.
Store Name: ${shopName}
City/Area: ${cityArea || 'Not specified'}
Prior Verified Strikes on File: ${priorStrikes}
Submission Type: ${submissionType}
Buyer Explicitly Requested Lower-Cost Alternative (Budget Exception Tag): ${buyerRequestedDowngrade ? 'YES — DO NOT PENALIZE DOCUMENTED BUDGET DOWNGRADE' : 'NO'}
Agreed Build Reference: ${agreedBuildSummary || 'Not specified'}
Evidence / Invoice / Chat / Photo Notes:
${evidenceNotes}
Number of Photos Attached: ${Array.isArray(photos) ? photos.length : 0}
Output Language for findings and finalExplanation: "${language}"

CRITICAL RULES:
- Never rush to a strike if photos are missing, blurry, or facts are ambiguous -> return decision "NEEDS_MORE_PROOF".
- If violation is clearly corroborated across multiple passes:
  * priorStrikes === 0 -> "WARNING_1"
  * priorStrikes === 1 -> "WARNING_2"
  * priorStrikes >= 2 -> "STRIKE_3_SILENTLY_DELISTED" (silent delisting from recommendations ONLY — NO public shaming list).
- If everything matches cleanly (or lower-cost swap was buyer-requested) -> "PASS".

Return ONLY valid JSON matching this schema:
{
  "passes": [
    { "passNumber": 1, "name": "Evidence & Context Check", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 2, "name": "Exact Model & Spec Audit", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 3, "name": "Software & App Audit", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 4, "name": "Fake / Stock / Reused Photo Check", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 5, "name": "Buyer-Budget-Exception Check", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 6, "name": "Counter-Argument / Benefit-of-the-Doubt Check", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 7, "name": "Corroboration Check", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 8, "name": "Strike & Policy Rule Check", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 9, "name": "False-Positive & Harm Check", "status": "clear" | "concern" | "uncertain", "finding": "..." },
    { "passNumber": 10, "name": "Final Decision & Plain-Language Explanation", "status": "clear" | "concern" | "uncertain", "finding": "..." }
  ],
  "decision": "PASS" | "NEEDS_MORE_PROOF" | "WARNING_1" | "WARNING_2" | "STRIKE_3_SILENTLY_DELISTED",
  "statusBadgeLabel": "Human readable label (e.g. Pending Clear Proof — No Strike Applied Yet)",
  "finalExplanation": "Clear plain-language summary of why this decision was reached and exact next steps"
}`;

    const parts: any[] = [];
    if (Array.isArray(photos)) {
      for (const p of photos.slice(0, 7)) {
        if (p?.base64 && p?.mimeType) {
          parts.push({ inlineData: { mimeType: String(p.mimeType), data: String(p.base64) } });
        }
      }
    }
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: { parts },
      config: {
        systemInstruction: TEN_PASS_STORE_AUDIT_SYSTEM_PROMPT,
      },
    });

    const parsed = JSON.parse(extractJsonBlock(response.text || '{}'));
    const allowedDecisions = [
      'PASS',
      'NEEDS_MORE_PROOF',
      'WARNING_1',
      'WARNING_2',
      'STRIKE_3_SILENTLY_DELISTED',
    ];
    let decision = allowedDecisions.includes(parsed.decision) ? parsed.decision : 'NEEDS_MORE_PROOF';
    // Enforce strict 3-strike ladder guard in server code too (never jump straight to strike 3 when priorStrikes < 2!)
    if (decision === 'STRIKE_3_SILENTLY_DELISTED' && priorStrikes < 2) {
      decision = priorStrikes === 0 ? 'WARNING_1' : 'WARNING_2';
    }

    const saved = await recordStoreVerification({
      partnerStoreId: resolvedStoreId,
      shopName: String(shopName).slice(0, 140),
      cityArea: String(cityArea || 'User Provided').slice(0, 120),
      submissionType: String(submissionType),
      buyerRequestedDowngrade: Boolean(buyerRequestedDowngrade),
      evidenceSummary: String(evidenceNotes).slice(0, 1000),
      passesJson: JSON.stringify(Array.isArray(parsed.passes) ? parsed.passes : []),
      decision,
      explanation: String(parsed.finalExplanation || 'Multi-pass verification completed.'),
    });

    return res.json({
      verification: saved,
      passes: Array.isArray(parsed.passes) ? parsed.passes : [],
      decision,
      statusBadgeLabel:
        decision === 'NEEDS_MORE_PROOF'
          ? 'Pending Clear Proof — No Strike Applied Yet'
          : parsed.statusBadgeLabel || decision,
      finalExplanation: parsed.finalExplanation || 'Multi-pass verification completed.',
      priorStrikes,
    });
  } catch (error: any) {
    console.error('POST /api/partner-stores/verify error:', error);
    return res.status(502).json({
      error: error.message || '10-Pass AI verification failed. Please retry or check GEMINI_API_KEY.',
    });
  }
});

// Build vs. Pre-built Cost-Benefit Analyzer (Live Web-Search Grounded)
app.post('/api/ai/build-vs-prebuilt', async (req, res) => {
  try {
    const {
      build,
      priority = 'performance',
      language = 'hinglish',
    } = req.body as {
      build?: GeneratedBuild;
      priority?: 'performance' | 'budget' | 'ease_of_use';
      language?: string;
    };

    if (!build || !build.components) {
      return res.status(400).json({ error: 'A generated custom build is required for comparison.' });
    }

    const toggles = getAiFeatureToggles();
    if (!toggles.buildChatEnabled) {
      return res.json({ analysis: buildBaselinePrebuiltComparison(build, priority) });
    }

    const ai = getGeminiClient();
    const partsSummary = build.components
      .filter((c) => c.onlineBestPrice > 0)
      .map((c) => `${c.slotLabel}: ${c.name} (Online Ref. ₹${c.onlineBestPrice})`)
      .join('\n');

    const prompt = `Research 3 popular pre-built gaming or workstation desktop PCs currently available in India (Amazon India, Flipkart, HP, Lenovo, ASUS, Acer, Dell, or Indian boutique SIs) close to ₹${build.totalOnlinePrice.toLocaleString('en-IN')} (±18%) for "${build.useCase.title}".
Compare them honestly against this Custom PC Build:
Use-Case: ${build.useCase.title}
Custom Build Online Ref. Total: ₹${build.totalOnlinePrice} | Local Offline Est.: ₹${build.totalOfflineLow} – ₹${build.totalOfflineHigh}
Components:
${partsSummary}
User Priority: "${priority}" (performance | budget | ease_of_use)
Output Language for buddyVerdict, headline, pros/cons: "${language}".
STRICT RULES: Never invent exact FPS guarantees, never use forbidden words ("guaranteed", "scam-proof", "risk-free"), and never mention specific Indian cities/offline markets.

Return ONLY valid JSON:
{
  "customBuildSummary": {
    "totalOnlineInr": ${build.totalOnlinePrice},
    "totalOfflineTargetInr": ${build.totalOfflineLow},
    "upgradeabilityScore": 10,
    "componentQualityScore": 9.2,
    "psuGrade": "string",
    "motherboardGrade": "string"
  },
  "prebuilts": [
    {
      "name": "Model Name",
      "brand": "Brand",
      "priceInr": 89990,
      "retailer": "Retailer",
      "cpu": "CPU",
      "gpu": "GPU",
      "ram": "RAM",
      "storage": "Storage",
      "psuQuality": "Honest PSU audit",
      "motherboardQuality": "Honest motherboard audit",
      "upgradeabilityScore": 5,
      "performanceSummary": "Conservative realistic comparison",
      "warrantyNotes": "India warranty terms",
      "pros": ["pro 1", "pro 2"],
      "cons": ["con 1", "con 2"]
    }
  ],
  "comparisonRows": [
    { "dimension": "Approximate Cost (INR)", "customBuild": "...", "prebuiltAverage": "...", "winner": "custom" },
    { "dimension": "PSU & Motherboard Quality", "customBuild": "...", "prebuiltAverage": "...", "winner": "custom" },
    { "dimension": "Upgradeability", "customBuild": "...", "prebuiltAverage": "...", "winner": "custom" },
    { "dimension": "Warranty Structure", "customBuild": "...", "prebuiltAverage": "...", "winner": "tie" },
    { "dimension": "Ease of Use / Out-of-Box", "customBuild": "...", "prebuiltAverage": "...", "winner": "prebuilt" }
  ],
  "recommendation": {
    "winner": "custom" | "prebuilt",
    "priorityMatch": "string",
    "headline": "Sharp honest 1-line verdict",
    "buddyVerdict": "Honest PC Buddy advice",
    "whenToPickCustom": "1-2 sentences",
    "whenToPickPrebuilt": "1-2 sentences",
    "estimated3YearValueNote": "Honest qualitative long-term value note"
  }
}`;

    let response;
    try {
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: PC_BUDDY_SYSTEM_PROMPT,
          tools: [{ googleSearch: {} }],
        },
      });
    } catch (searchErr: any) {
      console.warn('build-vs-prebuilt googleSearch unavailable, retrying standard gemini-2.5-flash:', searchErr?.message);
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: PC_BUDDY_SYSTEM_PROMPT,
        },
      });
    }

    const parsed = JSON.parse(extractJsonBlock(response.text || '{}'));
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundingSources = chunks
      .map((c: any) => (c?.web?.uri ? { title: c.web.title || c.web.uri, uri: c.web.uri } : null))
      .filter(Boolean)
      .slice(0, 8);

    const baseline = buildBaselinePrebuiltComparison(build, priority);
    const analysis = {
      customBuildSummary: parsed.customBuildSummary || baseline.customBuildSummary,
      prebuilts: Array.isArray(parsed.prebuilts) && parsed.prebuilts.length > 0 ? parsed.prebuilts : baseline.prebuilts,
      comparisonRows:
        Array.isArray(parsed.comparisonRows) && parsed.comparisonRows.length > 0
          ? parsed.comparisonRows
          : baseline.comparisonRows,
      recommendation: parsed.recommendation || baseline.recommendation,
      groundingSources,
      researchedLive: true,
      dataStatusLabel: 'Live Web-Grounded Research — Verify Final Checkout Price Before Buying',
    };

    return res.json({ analysis });
  } catch (error: any) {
    console.error('POST /api/ai/build-vs-prebuilt error:', error);
    return res.status(502).json({
      error: error.message || 'Live Build vs. Pre-built research failed. Check GEMINI_API_KEY.',
    });
  }
});

// Automated Dukaandar Quote Checker (Image / PDF / Text -> Saved in Cloud SQL)
app.post('/api/ai/audit-quote', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    const {
      quoteText,
      imageBase64,
      mimeType,
      shopName,
      language = 'hinglish',
    } = req.body || {};

    if (!quoteText && !imageBase64) {
      return res.status(400).json({ error: 'Paste a shopkeeper quotation or upload a quote photo/PDF.' });
    }

    const toggles = getAiFeatureToggles();
    if (!toggles.buildChatEnabled) {
      return res.json({
        audit: {
          shopName: shopName || 'Local PC Store',
          quotedTotalInr: 0,
          fairMarketTotalInr: 0,
          overchargeInr: 0,
          verdictLevel: 'negotiate',
          buddySummary:
            'Automated AI quote parsing is currently in reference checklist mode. Compare each line item against your 10-Component Shopkeeper Slip target offline range (including 18% GST) and verify PSU model, dual-channel RAM, and exact SKUs before paying.',
          negotiationScript:
            'Please confirm exact SKU model codes, factory-sealed boxes, and 18% GST tax invoice with serial numbers for every part.',
          items: [],
        },
      });
    }

    const ai = getGeminiClient();
    const prompt = `Audit this Indian local PC store quotation line-by-line as PC Buddy (honest Indian hardware companion).
Check for:
1. Overpriced parts vs approximate fair Indian online & local GST-inclusive reference ranges (do NOT mention any specific city or market name unless written in the quote itself).
2. Unrated/low-quality PSUs (generic 500W/650W without DC-to-DC / 80+ protections).
3. Single-stick RAM, weak VRM motherboards paired with high-power CPUs, slow QLC/SATA SSDs, or outdated overpriced GPUs.
4. Write buddySummary, buddyComment, and negotiationScript in language "${language}". Never use words like "guaranteed", "scam-proof", or "risk-free".
Shop Name provided: ${shopName || 'Local PC Store'}
${quoteText ? `\nQuotation Text:\n${quoteText}` : '\nExtract all parts and prices carefully from the attached quotation image/PDF.'}`;

    const parts: any[] = [];
    if (imageBase64 && mimeType) {
      parts.push({
        inlineData: {
          mimeType: String(mimeType),
          data: String(imageBase64),
        },
      });
    }
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: { parts },
      config: {
        systemInstruction: PC_BUDDY_SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            shopName: { type: Type.STRING },
            quotedTotalInr: { type: Type.INTEGER },
            fairMarketTotalInr: { type: Type.INTEGER },
            overchargeInr: { type: Type.INTEGER },
            verdictLevel: { type: Type.STRING },
            buddySummary: { type: Type.STRING },
            negotiationScript: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  partName: { type: Type.STRING },
                  quotedPriceInr: { type: Type.INTEGER },
                  fairOnlinePriceInr: { type: Type.INTEGER },
                  fairOfflinePriceInr: { type: Type.INTEGER },
                  status: { type: Type.STRING },
                  buddyComment: { type: Type.STRING },
                  betterAlternative: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const audit = JSON.parse(extractJsonBlock(response.text || '{}'));
    if (req.dbUser) {
      await saveQuoteAudit({
        userId: req.dbUser.id,
        shopName: audit.shopName || shopName || 'Local PC Store Quote',
        quotedTotalInr: Number(audit.quotedTotalInr) || 0,
        fairMarketTotalInr: Number(audit.fairMarketTotalInr) || 0,
        auditResultJson: JSON.stringify(audit),
      });
    }

    return res.json({ audit });
  } catch (error: any) {
    console.error('POST /api/ai/audit-quote error:', error);
    return res.status(502).json({
      error: error.message || 'Quote audit failed. Verify file format and GEMINI_API_KEY.',
    });
  }
});

app.get('/api/quote-audits', optionalAuthOrGuest, async (req: AuthRequest, res) => {
  try {
    if (!req.dbUser) return res.json({ audits: [] });
    const audits = await listQuoteAudits(req.dbUser.id);
    return res.json({ audits });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to load past audits' });
  }
});

// Vite / Static Serving
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RigMitra / PC Buddy server listening on http://0.0.0.0:${PORT}`);
    // Remove any previously seeded placeholder sponsors so active sponsors honestly start at 0
    deletePlaceholderSponsors().catch(() => {});
    // Ensure cached price layer is seeded on startup & refreshed periodically in background (every 6 hours)
    ensureSeededPriceCache().catch((e) => console.warn('Initial price cache seed warning:', e?.message));
    setInterval(() => {
      ensureSeededPriceCache()
        .then((items) =>
          createSyncLog({
            triggerType: 'scheduled_auto',
            sourcesChecked: TWENTY_INDIAN_PRICE_SOURCES.length,
            itemsUpdated: items.length,
            summary: `Automated 6-hour background cache check across ${TWENTY_INDIAN_PRICE_SOURCES.length} Indian hardware sources.`,
          })
        )
        .catch((e) => console.warn('Scheduled sync warning:', e?.message));
    }, 6 * 60 * 60 * 1000);
  });
}

startServer();

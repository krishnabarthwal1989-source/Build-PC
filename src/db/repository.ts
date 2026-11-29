import { desc, eq, and, ne } from 'drizzle-orm';
import { db } from './index.ts';
import {
  users,
  savedBuilds,
  priceAlerts,
  userPriceAlerts,
  supportTickets,
  partnerStores,
  storeVerifications,
  marketNews,
  quoteAudits,
  cachedComponentPrices,
  syncLogs,
  sponsorBanners,
  featureVotes,
  shopkeeperLeads,
} from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null,
  authProvider = 'google'
) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
        authProvider,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to sync user account. Please try again later.', {
      cause: error,
    });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const result = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    return null;
  }
}

export async function upgradeUserPlan(uid: string, plan: 'free' | 'pro') {
  try {
    const now = new Date();
    const proExpiresAt =
      plan === 'pro' ? new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) : null;

    const result = await db
      .update(users)
      .set({
        plan,
        proExpiresAt,
      })
      .where(eq(users.uid, uid))
      .returning();

    return result[0] || null;
  } catch (error) {
    console.error('Database query failed in upgradeUserPlan:', error);
    throw new Error('Failed to update subscription status.', { cause: error });
  }
}

export async function listSavedBuilds(userId?: number, guestToken?: string) {
  try {
    if (userId) {
      return await db
        .select()
        .from(savedBuilds)
        .where(and(eq(savedBuilds.userId, userId), ne(savedBuilds.useCaseId, '__cloud_sync__')))
        .orderBy(desc(savedBuilds.createdAt));
    }
    if (guestToken) {
      return await db
        .select()
        .from(savedBuilds)
        .where(and(eq(savedBuilds.guestToken, guestToken), ne(savedBuilds.useCaseId, '__cloud_sync__')))
        .orderBy(desc(savedBuilds.createdAt));
    }
    return [];
  } catch (error) {
    console.error('Database query failed in listSavedBuilds:', error);
    throw new Error('Failed to load saved builds.', { cause: error });
  }
}

export async function createSavedBuild(input: {
  userId?: number;
  guestToken?: string;
  title: string;
  useCaseId: string;
  budgetInr: number;
  totalOnlinePrice: number;
  totalOfflineLow: number;
  totalOfflineHigh: number;
  wattage: number;
  language: string;
  preferencesJson: string;
  buildPayloadJson: string;
}) {
  try {
    const result = await db.insert(savedBuilds).values(input).returning();
    return result[0];
  } catch (error) {
    console.error('Database query failed in createSavedBuild:', error);
    throw new Error('Failed to save your PC build.', { cause: error });
  }
}

export async function deleteSavedBuild(id: number, userId?: number, guestToken?: string) {
  try {
    if (userId) {
      const deleted = await db
        .delete(savedBuilds)
        .where(and(eq(savedBuilds.id, id), eq(savedBuilds.userId, userId)))
        .returning();
      return deleted[0] || null;
    }
    if (guestToken) {
      const deleted = await db
        .delete(savedBuilds)
        .where(and(eq(savedBuilds.id, id), eq(savedBuilds.guestToken, guestToken)))
        .returning();
      return deleted[0] || null;
    }
    return null;
  } catch (error) {
    console.error('Database query failed in deleteSavedBuild:', error);
    throw new Error('Failed to delete saved build.', { cause: error });
  }
}

// Unified user_price_alerts repository (Web Push + In-App Bell + Email)
export async function listUserPriceAlerts(userId?: number, guestToken?: string) {
  try {
    if (userId) {
      return await db
        .select()
        .from(userPriceAlerts)
        .where(eq(userPriceAlerts.userId, userId))
        .orderBy(desc(userPriceAlerts.createdAt));
    }
    if (guestToken) {
      return await db
        .select()
        .from(userPriceAlerts)
        .where(eq(userPriceAlerts.guestToken, guestToken))
        .orderBy(desc(userPriceAlerts.createdAt));
    }
    return [];
  } catch (error) {
    console.error('Database query failed in listUserPriceAlerts:', error);
    throw new Error('Failed to load price alerts.', { cause: error });
  }
}

export async function createUserPriceAlert(input: {
  userId?: number;
  guestToken?: string;
  componentSku: string;
  partName: string;
  category: string;
  targetPriceInr: number;
  currentBestPriceInr: number;
  storeName?: string;
  storeUrl?: string;
  notifyPush?: boolean;
  notifyEmail?: boolean;
  contactEmail?: string | null;
}) {
  try {
    const result = await db
      .insert(userPriceAlerts)
      .values({
        userId: input.userId,
        guestToken: input.guestToken,
        componentSku: input.componentSku,
        partName: input.partName,
        category: input.category,
        targetPriceInr: input.targetPriceInr,
        currentBestPriceInr: input.currentBestPriceInr,
        storeName: input.storeName || 'Online Reference Store',
        storeUrl: input.storeUrl || 'https://www.google.com/search?q=pc+parts+india',
        notifyPush: input.notifyPush ?? true,
        notifyEmail: input.notifyEmail ?? false,
        contactEmail: input.contactEmail || null,
        status: 'active',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database query failed in createUserPriceAlert:', error);
    throw new Error('Failed to create target price alert.', { cause: error });
  }
}

export async function triggerUserPriceAlert(
  id: number,
  triggeredPriceInr: number,
  userId?: number,
  guestToken?: string
) {
  try {
    const condition = userId
      ? and(eq(userPriceAlerts.id, id), eq(userPriceAlerts.userId, userId))
      : guestToken
      ? and(eq(userPriceAlerts.id, id), eq(userPriceAlerts.guestToken, guestToken))
      : null;

    if (!condition) return null;

    const updated = await db
      .update(userPriceAlerts)
      .set({
        status: 'triggered',
        triggeredPriceInr,
        triggeredAt: new Date(),
      })
      .where(condition)
      .returning();

    return updated[0] || null;
  } catch (error) {
    console.error('Database query failed in triggerUserPriceAlert:', error);
    throw new Error('Failed to update price alert.', { cause: error });
  }
}

export async function dismissUserPriceAlert(id: number, userId?: number, guestToken?: string) {
  try {
    const condition = userId
      ? and(eq(userPriceAlerts.id, id), eq(userPriceAlerts.userId, userId))
      : guestToken
      ? and(eq(userPriceAlerts.id, id), eq(userPriceAlerts.guestToken, guestToken))
      : null;

    if (!condition) return null;

    const updated = await db
      .update(userPriceAlerts)
      .set({ status: 'dismissed' })
      .where(condition)
      .returning();

    return updated[0] || null;
  } catch (error) {
    console.error('Database query failed in dismissUserPriceAlert:', error);
    throw new Error('Failed to dismiss price alert.', { cause: error });
  }
}

export async function deleteUserPriceAlert(id: number, userId?: number, guestToken?: string) {
  try {
    if (userId) {
      const deleted = await db
        .delete(userPriceAlerts)
        .where(and(eq(userPriceAlerts.id, id), eq(userPriceAlerts.userId, userId)))
        .returning();
      return deleted[0] || null;
    }
    if (guestToken) {
      const deleted = await db
        .delete(userPriceAlerts)
        .where(and(eq(userPriceAlerts.id, id), eq(userPriceAlerts.guestToken, guestToken)))
        .returning();
      return deleted[0] || null;
    }
    return null;
  } catch (error) {
    console.error('Database query failed in deleteUserPriceAlert:', error);
    throw new Error('Failed to delete price alert.', { cause: error });
  }
}

// Automated Support Tickets for PC Care Support AI
export async function listSupportTickets(userId?: number, guestToken?: string) {
  try {
    if (userId) {
      return await db
        .select()
        .from(supportTickets)
        .where(eq(supportTickets.userId, userId))
        .orderBy(desc(supportTickets.createdAt));
    }
    if (guestToken) {
      return await db
        .select()
        .from(supportTickets)
        .where(eq(supportTickets.guestToken, guestToken))
        .orderBy(desc(supportTickets.createdAt));
    }
    return [];
  } catch (error) {
    console.error('Database query failed in listSupportTickets:', error);
    throw new Error('Failed to load support tickets.', { cause: error });
  }
}

export async function createSupportTicket(input: {
  userId?: number;
  guestToken?: string;
  category: string;
  subject: string;
  description: string;
  contactEmail?: string | null;
  aiResolution?: string | null;
}) {
  try {
    const result = await db
      .insert(supportTickets)
      .values({
        userId: input.userId,
        guestToken: input.guestToken,
        category: input.category,
        subject: input.subject,
        description: input.description,
        contactEmail: input.contactEmail || null,
        status: input.aiResolution ? 'auto_resolved' : 'logged',
        aiResolution: input.aiResolution || null,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database query failed in createSupportTicket:', error);
    throw new Error('Failed to save support ticket.', { cause: error });
  }
}

export async function getMarketNewsItems() {
  try {
    return await db
      .select()
      .from(marketNews)
      .orderBy(desc(marketNews.publishedAt));
  } catch (error) {
    console.error('Database query failed in getMarketNewsItems:', error);
    throw new Error('Failed to fetch market news.', { cause: error });
  }
}

export async function clearAndSeedMarketNews(
  items: Array<{
    slug: string;
    category: string;
    signal: string;
    headline: string;
    summaryHinglish: string;
    summaryEnglish: string;
    impactDriver: string;
    sourcesJson: string;
    priceTrendPct: string;
  }>
) {
  try {
    return await upsertMarketNewsItems(items);
  } catch (error) {
    console.error('Database query failed in clearAndSeedMarketNews:', error);
    throw new Error('Failed to seed market news.', { cause: error });
  }
}

export async function upsertMarketNewsItems(
  items: Array<{
    slug: string;
    category: string;
    signal: string;
    headline: string;
    summaryHinglish: string;
    summaryEnglish: string;
    impactDriver: string;
    sourcesJson: string;
    priceTrendPct: string;
  }>
) {
  try {
    const results = [];
    for (const item of items) {
      const inserted = await db
        .insert(marketNews)
        .values({
          ...item,
          publishedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: marketNews.slug,
          set: {
            category: item.category,
            signal: item.signal,
            headline: item.headline,
            summaryHinglish: item.summaryHinglish,
            summaryEnglish: item.summaryEnglish,
            impactDriver: item.impactDriver,
            sourcesJson: item.sourcesJson,
            priceTrendPct: item.priceTrendPct,
            publishedAt: new Date(),
          },
        })
        .returning();
      if (inserted[0]) results.push(inserted[0]);
    }
    return results;
  } catch (error) {
    console.error('Database query failed in upsertMarketNewsItems:', error);
    throw new Error('Failed to update market news cache.', { cause: error });
  }
}

export async function saveQuoteAudit(input: {
  userId?: number;
  guestToken?: string;
  shopName?: string;
  quotedTotalInr?: number;
  fairMarketTotalInr?: number;
  auditResultJson: string;
}) {
  try {
    const result = await db.insert(quoteAudits).values(input).returning();
    return result[0];
  } catch (error) {
    console.error('Database query failed in saveQuoteAudit:', error);
    throw new Error('Failed to save quote audit.', { cause: error });
  }
}

export async function listQuoteAudits(userId?: number, guestToken?: string) {
  try {
    if (userId) {
      return await db
        .select()
        .from(quoteAudits)
        .where(eq(quoteAudits.userId, userId))
        .orderBy(desc(quoteAudits.createdAt));
    }
    if (guestToken) {
      return await db
        .select()
        .from(quoteAudits)
        .where(eq(quoteAudits.guestToken, guestToken))
        .orderBy(desc(quoteAudits.createdAt));
    }
    return [];
  } catch (error) {
    console.error('Database query failed in listQuoteAudits:', error);
    throw new Error('Failed to load quote audits.', { cause: error });
  }
}

// Partner Stores & 10-Pass Verification Audit Trail (Silent Delisting Only)
export async function listActivePartnerStores() {
  try {
    const all = await db
      .select()
      .from(partnerStores)
      .orderBy(desc(partnerStores.createdAt));
    // Strictly hide silently delisted stores from public/active recommendations
    return all.filter((s) => s.status !== 'delisted');
  } catch (error) {
    console.error('Database query failed in listActivePartnerStores:', error);
    throw new Error('Failed to load partner stores.', { cause: error });
  }
}

export async function getPartnerStoreById(id: number) {
  try {
    const rows = await db
      .select()
      .from(partnerStores)
      .where(eq(partnerStores.id, id))
      .limit(1);
    return rows[0] || null;
  } catch (error) {
    console.error('Database query failed in getPartnerStoreById:', error);
    return null;
  }
}

export async function createPartnerStore(input: {
  userId?: number;
  shopLegalName: string;
  ownerName: string;
  fullAddress: string;
  cityStatePin: string;
  phoneWhatsapp: string;
  gstinOrLicense: string;
  languageSelected: string;
  all5ClausesChecked: boolean;
  shopDetailsHash: string;
  listingFeePaid: boolean;
}) {
  try {
    const result = await db
      .insert(partnerStores)
      .values({
        userId: input.userId,
        shopLegalName: input.shopLegalName,
        ownerName: input.ownerName,
        fullAddress: input.fullAddress,
        cityStatePin: input.cityStatePin,
        phoneWhatsapp: input.phoneWhatsapp,
        gstinOrLicense: input.gstinOrLicense,
        languageSelected: input.languageSelected,
        all5ClausesChecked: input.all5ClausesChecked,
        shopDetailsHash: input.shopDetailsHash,
        listingFeePaid: input.listingFeePaid,
        strikesCount: 0,
        status: 'active',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database query failed in createPartnerStore:', error);
    throw new Error('Failed to register partner store.', { cause: error });
  }
}

export async function recordStoreVerification(input: {
  partnerStoreId?: number | null;
  shopName: string;
  cityArea: string;
  submissionType: string;
  buyerRequestedDowngrade: boolean;
  evidenceSummary: string;
  passesJson: string;
  decision: string;
  explanation: string;
}) {
  try {
    const inserted = await db
      .insert(storeVerifications)
      .values({
        partnerStoreId: input.partnerStoreId || null,
        shopName: input.shopName,
        cityArea: input.cityArea,
        submissionType: input.submissionType,
        buyerRequestedDowngrade: input.buyerRequestedDowngrade,
        evidenceSummary: input.evidenceSummary,
        passesJson: input.passesJson,
        decision: input.decision,
        explanation: input.explanation,
      })
      .returning();

    // Update store strike count silently if tied to a registered partner store
    if (input.partnerStoreId) {
      const store = await getPartnerStoreById(input.partnerStoreId);
      if (store) {
        let nextStrikes = store.strikesCount;
        let nextStatus = store.status;
        if (input.decision === 'WARNING_1') {
          nextStrikes = Math.max(1, store.strikesCount + 1);
          nextStatus = 'warning_1';
        } else if (input.decision === 'WARNING_2') {
          nextStrikes = Math.max(2, store.strikesCount + 1);
          nextStatus = 'warning_2';
        } else if (input.decision === 'STRIKE_3_SILENTLY_DELISTED') {
          nextStrikes = 3;
          nextStatus = 'delisted'; // Silently hidden from recommendations — never publicly shamed
        }
        await db
          .update(partnerStores)
          .set({
            strikesCount: nextStrikes,
            status: nextStatus,
            lastAuditSummary: input.explanation.slice(0, 400),
          })
          .where(eq(partnerStores.id, store.id));
      }
    }

    return inserted[0];
  } catch (error) {
    console.error('Database query failed in recordStoreVerification:', error);
    throw new Error('Failed to record verification audit.', { cause: error });
  }
}

export async function listStoreVerifications() {
  try {
    return await db
      .select()
      .from(storeVerifications)
      .orderBy(desc(storeVerifications.createdAt))
      .limit(20);
  } catch (error) {
    console.error('Database query failed in listStoreVerifications:', error);
    return [];
  }
}

// Permanent Email-Linked Cloud Auto-Save (stored per authenticated userId in Cloud SQL)
export async function getUserCloudState(userId: number) {
  try {
    const rows = await db
      .select()
      .from(savedBuilds)
      .where(and(eq(savedBuilds.userId, userId), eq(savedBuilds.useCaseId, '__cloud_sync__')))
      .orderBy(desc(savedBuilds.createdAt))
      .limit(1);
    if (!rows[0]) return null;
    try {
      return JSON.parse(rows[0].buildPayloadJson);
    } catch {
      return null;
    }
  } catch (error) {
    console.error('Database query failed in getUserCloudState:', error);
    return null;
  }
}

export async function saveUserCloudState(
  userId: number,
  language: string,
  statePayload: Record<string, any>
) {
  try {
    const existing = await db
      .select()
      .from(savedBuilds)
      .where(and(eq(savedBuilds.userId, userId), eq(savedBuilds.useCaseId, '__cloud_sync__')))
      .limit(1);

    const serialized = JSON.stringify({
      ...statePayload,
      syncedAt: new Date().toISOString(),
    });

    await db
      .update(users)
      .set({ preferredLang: language })
      .where(eq(users.id, userId));

    if (existing[0]) {
      const updated = await db
        .update(savedBuilds)
        .set({
          language,
          preferencesJson: JSON.stringify(statePayload.preferences || {}),
          buildPayloadJson: serialized,
          createdAt: new Date(),
        })
        .where(eq(savedBuilds.id, existing[0].id))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(savedBuilds)
      .values({
        userId,
        title: '__RigMitra_Cloud_Sync__',
        useCaseId: '__cloud_sync__',
        budgetInr: Number(statePayload.preferences?.budgetInr) || 85000,
        totalOnlinePrice: 0,
        totalOfflineLow: 0,
        totalOfflineHigh: 0,
        wattage: 0,
        language,
        preferencesJson: JSON.stringify(statePayload.preferences || {}),
        buildPayloadJson: serialized,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in saveUserCloudState:', error);
    throw new Error('Failed to sync account state to cloud.', { cause: error });
  }
}

// Fast Cached Component Prices & Background Sync Engine
export async function listCachedComponentPrices() {
  try {
    return await db
      .select()
      .from(cachedComponentPrices)
      .orderBy(cachedComponentPrices.slot, cachedComponentPrices.onlinePriceInr);
  } catch (error) {
    console.error('Database query failed in listCachedComponentPrices:', error);
    return [];
  }
}

export async function upsertCachedComponentPrice(input: {
  partId: string;
  slot: string;
  name: string;
  modelCode: string;
  onlinePriceInr: number;
  offlineLowInr: number;
  offlineHighInr: number;
  sourcesCount?: number;
  overrideByAdmin?: boolean;
}) {
  const result = await db
    .insert(cachedComponentPrices)
    .values({
      partId: input.partId,
      slot: input.slot,
      name: input.name,
      modelCode: input.modelCode,
      onlinePriceInr: input.onlinePriceInr,
      offlineLowInr: input.offlineLowInr,
      offlineHighInr: input.offlineHighInr,
      sourcesCount: input.sourcesCount ?? 20,
      overrideByAdmin: input.overrideByAdmin ?? false,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: cachedComponentPrices.partId,
      set: {
        onlinePriceInr: input.onlinePriceInr,
        offlineLowInr: input.offlineLowInr,
        offlineHighInr: input.offlineHighInr,
        sourcesCount: input.sourcesCount ?? 20,
        overrideByAdmin: input.overrideByAdmin ?? false,
        updatedAt: new Date(),
      },
    })
    .returning();
  return result[0];
}

export async function createSyncLog(input: {
  triggerType: string;
  sourcesChecked: number;
  itemsUpdated: number;
  summary: string;
}) {
  const result = await db.insert(syncLogs).values(input).returning();
  return result[0];
}

export async function listSyncLogs() {
  try {
    return await db.select().from(syncLogs).orderBy(desc(syncLogs.createdAt)).limit(15);
  } catch {
    return [];
  }
}

// Company & App Sponsor Banner Slots (Starts completely empty until Admin adds real sponsors)
export async function listSponsorBanners() {
  try {
    return await db.select().from(sponsorBanners);
  } catch (error) {
    console.error('Database query failed in listSponsorBanners:', error);
    return [];
  }
}

export async function deletePlaceholderSponsors() {
  try {
    await db
      .delete(sponsorBanners)
      .where(eq(sponsorBanners.partnerName, 'MSI India Hardware Partner'));
    await db
      .delete(sponsorBanners)
      .where(eq(sponsorBanners.partnerName, 'DeepCool India Cooling'));
  } catch {
    // ignore cleanup error
  }
}

export async function deleteSponsorBannerByPlacement(placement: string) {
  try {
    await db.delete(sponsorBanners).where(eq(sponsorBanners.placement, placement));
    return true;
  } catch (error) {
    console.error('Database query failed in deleteSponsorBannerByPlacement:', error);
    return false;
  }
}

export async function upsertSponsorBanner(input: {
  placement: string;
  partnerName: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  ctaUrl: string;
  badgeText?: string;
  active: boolean;
}) {
  const result = await db
    .insert(sponsorBanners)
    .values({
      placement: input.placement,
      partnerName: input.partnerName,
      headline: input.headline,
      subtext: input.subtext,
      ctaLabel: input.ctaLabel,
      ctaUrl: input.ctaUrl,
      badgeText: input.badgeText || 'Featured Tech Partner · Sponsored',
      active: input.active,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: sponsorBanners.placement,
      set: {
        partnerName: input.partnerName,
        headline: input.headline,
        subtext: input.subtext,
        ctaLabel: input.ctaLabel,
        ctaUrl: input.ctaUrl,
        badgeText: input.badgeText || 'Featured Tech Partner · Sponsored',
        active: input.active,
        updatedAt: new Date(),
      },
    })
    .returning();
  return result[0];
}

// Coming Soon: Verified Local PC Shops Voting & Shopkeeper Lead Capture (Strict 1-Vote-Per-Person)
export async function hasVoterVoted(opts: { userId?: number | null; voterToken?: string | null }) {
  try {
    if (opts.userId) {
      const userRows = await db
        .select({ hasVotedShopFeature: users.hasVotedShopFeature })
        .from(users)
        .where(eq(users.id, opts.userId))
        .limit(1);
      if (userRows[0]?.hasVotedShopFeature) return true;

      const byUserKey = await db
        .select({ id: featureVotes.id })
        .from(featureVotes)
        .where(eq(featureVotes.voterKey, `user:${opts.userId}`))
        .limit(1);
      if (byUserKey.length > 0) return true;
    }

    const cleanToken = String(opts.voterToken || '').trim();
    if (cleanToken) {
      const byBrowserKey = await db
        .select({ id: featureVotes.id })
        .from(featureVotes)
        .where(eq(featureVotes.voterKey, `browser:${cleanToken}`))
        .limit(1);
      if (byBrowserKey.length > 0) return true;
    }

    return false;
  } catch {
    return false;
  }
}

export async function recordFeatureVoteOnce(opts: {
  voterRole: string;
  userId?: number | null;
  voterToken?: string | null;
}): Promise<{ recorded: boolean; alreadyVoted: boolean }> {
  const already = await hasVoterVoted({ userId: opts.userId, voterToken: opts.voterToken });
  if (already) {
    if (opts.userId) {
      await db
        .update(users)
        .set({ hasVotedShopFeature: true })
        .where(eq(users.id, opts.userId));
    }
    return { recorded: false, alreadyVoted: true };
  }

  const cleanToken = String(opts.voterToken || '').trim();
  const voterKey = opts.userId
    ? `user:${opts.userId}`
    : cleanToken
    ? `browser:${cleanToken}`
    : null;

  const inserted = await db
    .insert(featureVotes)
    .values({
      voterRole: opts.voterRole,
      voterKey,
    })
    .onConflictDoNothing({ target: featureVotes.voterKey })
    .returning();

  if (opts.userId) {
    await db
      .update(users)
      .set({ hasVotedShopFeature: true })
      .where(eq(users.id, opts.userId));
  }

  if (inserted.length === 0) {
    return { recorded: false, alreadyVoted: true };
  }

  return { recorded: true, alreadyVoted: false };
}

export async function recordFeatureVote(voterRole: string) {
  const result = await db.insert(featureVotes).values({ voterRole }).returning();
  return result[0];
}

export async function getFeatureVoteStats() {
  try {
    const votes = await db.select().from(featureVotes);
    const leads = await db.select().from(shopkeeperLeads);
    const pcBuyers = votes.filter((v) => v.voterRole === 'pc_buyer').length;
    const shopkeepers = votes.filter((v) => v.voterRole !== 'pc_buyer').length;
    return {
      totalVotes: votes.length,
      buyerVotes: pcBuyers,
      shopkeeperVotes: shopkeepers,
      interestedShops: leads.length,
      pcBuyers,
      shopkeepers,
      shopkeeperLeadsCount: leads.length,
    };
  } catch {
    return {
      totalVotes: 0,
      buyerVotes: 0,
      shopkeeperVotes: 0,
      interestedShops: 0,
      pcBuyers: 0,
      shopkeepers: 0,
      shopkeeperLeadsCount: 0,
    };
  }
}

export async function createShopkeeperLead(input: {
  shopName: string;
  cityMarket: string;
  contactInfo: string;
}) {
  const result = await db.insert(shopkeeperLeads).values(input).returning();
  return result[0];
}

export async function listShopkeeperLeads() {
  try {
    return await db.select().from(shopkeeperLeads).orderBy(desc(shopkeeperLeads.createdAt));
  } catch {
    return [];
  }
}

// Genuine real-time database counts for Admin Launch Overview (all start honestly at 0)
export async function getAdminLaunchStats() {
  try {
    const [allUsers, allBuilds, allVotes, allSponsors, allLeads] = await Promise.all([
      db.select().from(users),
      db.select().from(savedBuilds),
      db.select().from(featureVotes),
      db.select().from(sponsorBanners),
      db.select().from(shopkeeperLeads),
    ]);
    const realBuilds = allBuilds.filter(
      (b) => b.useCaseId !== '__cloud_sync__' && b.useCaseId !== '__cloud_auto_state__'
    );
    const buildPassesSold = allUsers.filter((u) => u.plan === 'pro').length;
    const activeSponsors = allSponsors.filter((s) => s.active).length;
    return {
      totalUsers: allUsers.length,
      activeBuilds: realBuilds.length,
      shopkeeperFeatureVotes: allVotes.length,
      buildPassesSold,
      activeSponsors,
      totalRevenueInr: buildPassesSold * 99,
      shopkeeperLeadsCount: allLeads.length,
    };
  } catch (error) {
    console.error('Database query failed in getAdminLaunchStats:', error);
    return {
      totalUsers: 0,
      activeBuilds: 0,
      shopkeeperFeatureVotes: 0,
      buildPassesSold: 0,
      activeSponsors: 0,
      totalRevenueInr: 0,
      shopkeeperLeadsCount: 0,
    };
  }
}

// Keep legacy exports safely aliased if referenced
export const listPriceAlerts = listUserPriceAlerts;
export const createPriceAlert = priceAlerts;

import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  authProvider: text('auth_provider').notNull().default('google'),
  plan: text('plan').notNull().default('free'), // 'free' | 'pro'
  proExpiresAt: timestamp('pro_expires_at'),
  guestTrialStartedAt: timestamp('guest_trial_started_at'),
  preferredLang: text('preferred_lang').notNull().default('hinglish'),
  hasVotedShopFeature: boolean('has_voted_shop_feature').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedBuilds = pgTable('saved_builds', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  guestToken: text('guest_token'),
  title: text('title').notNull(),
  useCaseId: text('use_case_id').notNull(),
  budgetInr: integer('budget_inr').notNull(),
  totalOnlinePrice: integer('total_online_price').notNull(),
  totalOfflineLow: integer('total_offline_low').notNull(),
  totalOfflineHigh: integer('total_offline_high').notNull(),
  wattage: integer('wattage').notNull(),
  language: text('language').notNull().default('hinglish'),
  preferencesJson: text('preferences_json').notNull(),
  buildPayloadJson: text('build_payload_json').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const priceAlerts = pgTable('price_alerts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  guestToken: text('guest_token'),
  partName: text('part_name').notNull(),
  category: text('category').notNull(),
  targetPriceInr: integer('target_price_inr').notNull(),
  currentBestPriceInr: integer('current_best_price_inr').notNull(),
  channel: text('channel').notNull().default('push'),
  contactHandle: text('contact_handle').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userPriceAlerts = pgTable('user_price_alerts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  guestToken: text('guest_token'),
  componentSku: text('component_sku').notNull(),
  partName: text('part_name').notNull(),
  category: text('category').notNull(),
  targetPriceInr: integer('target_price_inr').notNull(),
  currentBestPriceInr: integer('current_best_price_inr').notNull(),
  storeName: text('store_name').notNull().default('Online Reference Store'),
  storeUrl: text('store_url').notNull().default('https://www.google.com/search?q=pc+parts+india'),
  notifyPush: boolean('notify_push').notNull().default(true),
  notifyEmail: boolean('notify_email').notNull().default(false),
  contactEmail: text('contact_email'),
  status: text('status').notNull().default('active'), // 'active' | 'triggered' | 'dismissed'
  triggeredPriceInr: integer('triggered_price_inr'),
  triggeredAt: timestamp('triggered_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const supportTickets = pgTable('support_tickets', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  guestToken: text('guest_token'),
  category: text('category').notNull(),
  subject: text('subject').notNull(),
  description: text('description').notNull(),
  contactEmail: text('contact_email'),
  status: text('status').notNull().default('auto_resolved'),
  aiResolution: text('ai_resolution'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const partnerStores = pgTable('partner_stores', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  shopLegalName: text('shop_legal_name').notNull(),
  ownerName: text('owner_name').notNull(),
  fullAddress: text('full_address').notNull(),
  cityStatePin: text('city_state_pin').notNull(),
  phoneWhatsapp: text('phone_whatsapp').notNull(),
  gstinOrLicense: text('gstin_or_license').notNull(),
  languageSelected: text('language_selected').notNull().default('hinglish'),
  all5ClausesChecked: boolean('all_5_clauses_checked').notNull().default(true),
  shopDetailsHash: text('shop_details_hash').notNull(),
  acceptedAt: timestamp('accepted_at').defaultNow().notNull(),
  listingFeePaid: boolean('listing_fee_paid').notNull().default(false),
  strikesCount: integer('strikes_count').notNull().default(0),
  status: text('status').notNull().default('active'), // 'active' | 'warning_1' | 'warning_2' | 'removed_3_strike'
  lastAuditSummary: text('last_audit_summary'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const storeVerifications = pgTable('store_verifications', {
  id: serial('id').primaryKey(),
  partnerStoreId: integer('partner_store_id').references(() => partnerStores.id),
  shopName: text('shop_name').notNull(),
  cityArea: text('city_area').notNull(),
  submissionType: text('submission_type').notNull().default('7_photo_check'), // '7_photo_check' | 'buyer_dispute'
  buyerRequestedDowngrade: boolean('buyer_requested_downgrade').notNull().default(false),
  evidenceSummary: text('evidence_summary').notNull(),
  passesJson: text('passes_json').notNull(),
  decision: text('decision').notNull(), // 'PASS' | 'NEEDS_MORE_PROOF' | 'WARNING_1' | 'WARNING_2' | 'STRIKE_3_REMOVED_AND_LISTED'
  explanation: text('explanation').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const marketNews = pgTable('market_news', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  category: text('category').notNull(), // 'GPU' | 'RAM' | 'SSD' | 'CPU' | 'Macro'
  signal: text('signal').notNull(), // 'BUY_NOW' | 'WAIT' | 'LOW_STOCK'
  headline: text('headline').notNull(),
  summaryHinglish: text('summary_hinglish').notNull(),
  summaryEnglish: text('summary_english').notNull(),
  impactDriver: text('impact_driver').notNull(),
  sourcesJson: text('sources_json').notNull(),
  priceTrendPct: text('price_trend_pct').notNull(),
  publishedAt: timestamp('published_at').defaultNow().notNull(),
});

export const quoteAudits = pgTable('quote_audits', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  guestToken: text('guest_token'),
  shopName: text('shop_name'),
  quotedTotalInr: integer('quoted_total_inr'),
  fairMarketTotalInr: integer('fair_market_total_inr'),
  auditResultJson: text('audit_result_json').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cachedComponentPrices = pgTable('cached_component_prices', {
  id: serial('id').primaryKey(),
  partId: text('part_id').notNull().unique(),
  slot: text('slot').notNull(),
  name: text('name').notNull(),
  modelCode: text('model_code').notNull(),
  onlinePriceInr: integer('online_price_inr').notNull(),
  offlineLowInr: integer('offline_low_inr').notNull(),
  offlineHighInr: integer('offline_high_inr').notNull(),
  sourcesCount: integer('sources_count').notNull().default(20),
  overrideByAdmin: boolean('override_by_admin').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const syncLogs = pgTable('sync_logs', {
  id: serial('id').primaryKey(),
  triggerType: text('trigger_type').notNull().default('scheduled'), // 'scheduled' | 'manual_force' | 'manual_override'
  sourcesChecked: integer('sources_checked').notNull().default(20),
  itemsUpdated: integer('items_updated').notNull().default(0),
  summary: text('summary').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const sponsorBanners = pgTable('sponsor_banners', {
  id: serial('id').primaryKey(),
  placement: text('placement').notNull().unique(), // 'top_builder' | 'build_sidebar'
  partnerName: text('partner_name').notNull(),
  headline: text('headline').notNull(),
  subtext: text('subtext').notNull(),
  ctaLabel: text('cta_label').notNull(),
  ctaUrl: text('cta_url').notNull(),
  badgeText: text('badge_text').notNull().default('Featured Tech Partner'),
  active: boolean('active').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const featureVotes = pgTable('feature_votes', {
  id: serial('id').primaryKey(),
  voterRole: text('voter_role').notNull(), // 'pc_buyer' | 'shopkeeper_non_owner' | 'shopkeeper_declined' | 'shopkeeper_lead'
  voterKey: text('voter_key').unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const shopkeeperLeads = pgTable('shopkeeper_leads', {
  id: serial('id').primaryKey(),
  shopName: text('shop_name').notNull(),
  cityMarket: text('city_market').notNull(),
  contactInfo: text('contact_info').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  savedBuilds: many(savedBuilds),
  priceAlerts: many(priceAlerts),
  userPriceAlerts: many(userPriceAlerts),
  supportTickets: many(supportTickets),
  partnerStores: many(partnerStores),
  quoteAudits: many(quoteAudits),
}));

export const savedBuildsRelations = relations(savedBuilds, ({ one }) => ({
  owner: one(users, {
    fields: [savedBuilds.userId],
    references: [users.id],
  }),
}));

export const priceAlertsRelations = relations(priceAlerts, ({ one }) => ({
  owner: one(users, {
    fields: [priceAlerts.userId],
    references: [users.id],
  }),
}));

export const userPriceAlertsRelations = relations(userPriceAlerts, ({ one }) => ({
  owner: one(users, {
    fields: [userPriceAlerts.userId],
    references: [users.id],
  }),
}));

export const supportTicketsRelations = relations(supportTickets, ({ one }) => ({
  owner: one(users, {
    fields: [supportTickets.userId],
    references: [users.id],
  }),
}));

export const partnerStoresRelations = relations(partnerStores, ({ one, many }) => ({
  owner: one(users, {
    fields: [partnerStores.userId],
    references: [users.id],
  }),
  verifications: many(storeVerifications),
}));

export const storeVerificationsRelations = relations(storeVerifications, ({ one }) => ({
  store: one(partnerStores, {
    fields: [storeVerifications.partnerStoreId],
    references: [partnerStores.id],
  }),
}));

export const quoteAuditsRelations = relations(quoteAudits, ({ one }) => ({
  owner: one(users, {
    fields: [quoteAudits.userId],
    references: [users.id],
  }),
}));

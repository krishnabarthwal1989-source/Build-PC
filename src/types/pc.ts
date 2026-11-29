export type LanguageCode =
  | 'hinglish'
  | 'en'
  | 'hi'
  | 'ta'
  | 'te'
  | 'kn'
  | 'bn'
  | 'mr'
  | 'gu';

export type AestheticChoice = 'stealth_black' | 'all_white' | 'minimalist_office' | 'full_rgb';
export type CabinetSize = 'full_tower' | 'mid_tower' | 'micro_atx' | 'mini_itx';
export type NoisePreference = 'ultra_silent' | 'max_airflow';
export type StoragePriority = 'fast_nvme' | 'bulk_hdd_ssd';
export type RamCapacity = 16 | 32 | 64 | 128;
export type GpuBrandPref = 'nvidia' | 'amd' | 'best_value';
export type CpuBrandPref = 'amd' | 'intel' | 'no_preference';
export type BuyingMode = 'online' | 'offline' | 'hybrid';
export type OsChoice = 'win11_trial' | 'win11_licensed';

export type ComponentSlotKey =
  | 'cpu'
  | 'motherboard'
  | 'gpu'
  | 'ram'
  | 'primarySsd'
  | 'secondaryStorage'
  | 'psu'
  | 'cabinet'
  | 'cooler'
  | 'peripherals';

export interface BuildPreferences {
  useCaseId: string;
  useCaseIds: string[];
  budgetInr: number;
  includeMonitor: boolean;
  includePeripherals: boolean;
  wifiBluetooth: boolean;
  aesthetic: AestheticChoice;
  cabinetSize: CabinetSize;
  futureUpgradability: boolean;
  noisePreference: NoisePreference;
  includeUps: boolean;
  storagePriority: StoragePriority;
  ramCapacityGb: RamCapacity;
  gpuBrand: GpuBrandPref;
  cpuBrand: CpuBrandPref;
  buyingMode: BuyingMode;
  osChoice: OsChoice;
  allowPreOwnedGpu: boolean;
  performanceVsSavings: number; // 0 = Maximum Savings, 100 = Maximum Performance
  alreadyOwnedSlots: ComponentSlotKey[];
}

export interface UseCaseProfile {
  id: string;
  title: string;
  shortTitle: string;
  category: 'Gaming' | 'Creator' | 'Tech & AI' | 'Work & Home';
  description: string;
  iconName: string;
  gpuWeight: number;
  cpuWeight: number;
  ramRecommendedGb: RamCapacity;
  prefersNvidia: boolean;
  targetProfile: string;
  buddyNoteHinglish: string;
  buddyNoteEnglish: string;
}

export interface RetailerPrice {
  store: string;
  priceInr: number;
  type: 'online' | 'offline_estimate';
  statusLabel: string;
}

export interface ComponentGalleryItem {
  label: string;
  src: string;
  caption: string;
}

export interface ComponentAlternative {
  id: string;
  name: string;
  modelCode: string;
  brand: string;
  specs: string[];
  wattage: number;
  onlineBestPrice: number;
  offlineLowPrice: number;
  offlineHighPrice: number;
  note: string;
  psuTier?: string;
  socket?: string;
  ramType?: 'DDR4' | 'DDR5';
  vramGb?: number;
}

export interface SelectedComponent {
  slot: ComponentSlotKey;
  slotLabel: string;
  partId: string;
  name: string;
  modelCode: string;
  brand: string;
  specs: string[];
  /** Official rated draw for power-consuming parts only (0 for Motherboard, Cabinet, Monitor/Peripherals) */
  ratedTdpWatts: number | null;
  estimatedDrawWatts: number;
  onlineBestPrice: number;
  offlineLowPrice: number;
  offlineHighPrice: number;
  isOwnedByUser?: boolean;
  isExtraNonTower?: boolean;
  retailers: RetailerPrice[];
  gallery: ComponentGalleryItem[];
  alternatives: ComponentAlternative[];
  whereItHelpsHinglish: string;
  whereItHelpsEnglish: string;
  costSavingHackHinglish: string;
  costSavingHackEnglish: string;
  psuTier?: string;
  socket?: string;
  ramType?: 'DDR4' | 'DDR5';
  vramGb?: number;
  isPreOwnedOption?: boolean;
  preOwnedWarning?: string;
  dataStatus: 'Sample / Reference Estimate — Verify Live Price Before Buying';
  referenceSources: string[];
}

export interface BuddyIntervention {
  id: string;
  severity: 'tip' | 'warning' | 'save';
  title: string;
  messageHinglish: string;
  messageEnglish: string;
  savingsInr?: number;
  fixActionLabel?: string;
  patchPreferences?: Partial<BuildPreferences>;
}

export interface RealisticAssessment {
  tierLabel: string;
  canDoHinglish: string[];
  canDoEnglish: string[];
  strugglesWithHinglish: string[];
  strugglesWithEnglish: string[];
  honestSummaryHinglish: string;
  honestSummaryEnglish: string;
  mandatoryDisclaimer: string;
}

export interface ShopkeeperChecklist {
  locationLabel: string;
  locationIsUserSelected: boolean;
  marketTip: string;
  targetTotalWithGstLow: number;
  targetTotalWithGstHigh: number;
  gstNote: string;
  exactModelList: Array<{
    slot: string;
    model: string;
    sku: string;
    targetOffline: string;
    owned?: boolean;
    optionalNotNeeded?: boolean;
  }>;
  bargainingScripts: string[];
  mandatoryChecks: string[];
  partSwapTraps: string[];
}

export interface FutureUpgradeRecommendation {
  id: string;
  focusArea: 'platform_am5' | 'gpu_vram' | 'psu_atx3' | 'mobo_vrm' | 'ssd_dram';
  title: string;
  currentPick: {
    slot: ComponentSlotKey;
    label: string;
    name: string;
    modelCode: string;
    specsSummary: string;
    priceInr: number;
  };
  futurePick: {
    slot: ComponentSlotKey;
    partId?: string;
    label: string;
    name: string;
    modelCode: string;
    specsSummary: string;
    priceInr: number;
    retailers: RetailerPrice[];
  };
  priceDeltaInr: number;
  whySavesMoneyHinglish: string;
  whySavesMoneyEnglish: string;
  applyAction:
    | { type: 'swap_slot'; slot: ComponentSlotKey; partId: string }
    | { type: 'upgrade_platform_am5'; patchPreferences: Partial<BuildPreferences> };
}

export interface GeneratedBuild {
  id: string;
  title: string;
  useCase: UseCaseProfile;
  selectedUseCases: UseCaseProfile[];
  preferences: BuildPreferences;
  components: SelectedComponent[];
  towerSubtotalOnline: number;
  extrasSubtotalOnline: number;
  ownedDeductionOnline: number;
  totalOnlinePrice: number;
  totalOfflineLow: number;
  totalOfflineHigh: number;
  budgetDeltaInr: number;
  estimatedSavingsOffline: number;
  totalWattage: number;
  recommendedPsuWattage: number;
  balanceLabel: string;
  balanceNote: string;
  compatibilityPassed: boolean;
  compatibilityNotes: string[];
  referenceSourcesList: string[];
  interventions: BuddyIntervention[];
  realisticAssessment: RealisticAssessment;
  checklist: ShopkeeperChecklist;
  futureUpgradeOption: FutureUpgradeRecommendation | null;
}

export interface PrebuiltCandidate {
  name: string;
  brand: string;
  priceInr: number;
  retailer: string;
  cpu: string;
  gpu: string;
  ram: string;
  storage: string;
  psuQuality: string;
  motherboardQuality: string;
  upgradeabilityScore: number;
  performanceSummary: string;
  warrantyNotes: string;
  pros: string[];
  cons: string[];
}

export interface BuildVsPrebuiltAnalysis {
  customBuildSummary: {
    totalOnlineInr: number;
    totalOfflineTargetInr: number;
    upgradeabilityScore: number;
    componentQualityScore: number;
    psuGrade: string;
    motherboardGrade: string;
  };
  prebuilts: PrebuiltCandidate[];
  comparisonRows: Array<{
    dimension: string;
    customBuild: string;
    prebuiltAverage: string;
    winner: 'custom' | 'prebuilt' | 'tie';
  }>;
  recommendation: {
    winner: 'custom' | 'prebuilt';
    priorityMatch: string;
    headline: string;
    buddyVerdict: string;
    whenToPickPrebuilt: string;
    whenToPickCustom: string;
    estimated3YearValueNote: string;
  };
  groundingSources: Array<{ title: string; uri: string }>;
  researchedLive: boolean;
  dataStatusLabel: string;
}

export interface MarketNewsItem {
  id?: number;
  slug: string;
  category: 'GPU' | 'RAM' | 'SSD' | 'CPU' | 'Macro';
  signal: 'BUY_NOW' | 'WAIT' | 'LOW_STOCK';
  headline: string;
  summaryHinglish: string;
  summaryEnglish: string;
  impactDriver: string;
  sources: string[];
  priceTrendPct: string;
  publishedAt: string;
  isLiveGrounded?: boolean;
}

export interface QuoteAuditItem {
  partName: string;
  quotedPriceInr: number;
  fairOnlinePriceInr: number;
  fairOfflinePriceInr: number;
  status: 'fair' | 'overpriced' | 'red_flag' | 'swap_trap';
  buddyComment: string;
  betterAlternative?: string;
}

export interface QuoteAuditResult {
  shopName: string;
  quotedTotalInr: number;
  fairMarketTotalInr: number;
  overchargeInr: number;
  verdictLevel: 'great_deal' | 'negotiate' | 'walk_away';
  buddySummary: string;
  items: QuoteAuditItem[];
  negotiationScript: string;
}

export interface SavedBuildRecord {
  id: number;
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
  createdAt: string;
}

export interface UserPriceAlertRecord {
  id: number;
  componentSku: string;
  partName: string;
  category: string;
  targetPriceInr: number;
  currentBestPriceInr: number;
  storeName: string;
  storeUrl: string;
  notifyPush: boolean;
  notifyEmail: boolean;
  contactEmail: string | null;
  status: 'active' | 'triggered' | 'dismissed';
  triggeredPriceInr: number | null;
  triggeredAt: string | null;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: number;
  category: string;
  subject: string;
  description: string;
  contactEmail: string | null;
  status: string;
  aiResolution: string | null;
  createdAt: string;
}

export interface SponsorBannerRecord {
  id?: number;
  placement: 'top_builder' | 'build_sidebar';
  partnerName: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  ctaUrl: string;
  badgeText: string;
  active: boolean;
  updatedAt?: string;
}

export interface CachedComponentPriceRecord {
  id?: number;
  partId: string;
  slot: string;
  name: string;
  modelCode: string;
  onlinePriceInr: number;
  offlineLowInr: number;
  offlineHighInr: number;
  sourcesCount: number;
  overrideByAdmin: boolean;
  updatedAt?: string;
}

export interface SyncLogRecord {
  id: number;
  triggerType: string;
  sourcesChecked: number;
  itemsUpdated: number;
  summary: string;
  createdAt: string;
}

export interface FeatureVoteStats {
  totalVotes: number;
  buyerVotes: number;
  shopkeeperVotes: number;
  interestedShops: number;
  pcBuyers?: number;
  shopkeepers?: number;
  shopkeeperLeadsCount?: number;
}

export interface ShopkeeperLeadRecord {
  id: number;
  shopName: string;
  cityMarket: string;
  contactInfo: string;
  createdAt: string;
}

export interface OverBudgetAlertState {
  triggerLabel: string;
  offendingSlot?: ComponentSlotKey;
  targetBudgetInr: number;
  projectedTotalInr: number;
  overageInr: number;
  suggestedBudgetInr: number;
  pendingPrefsPatch?: Partial<BuildPreferences>;
  pendingSwap?: { slot: ComponentSlotKey; partId: string };
  autoAdjustNote?: string;
}



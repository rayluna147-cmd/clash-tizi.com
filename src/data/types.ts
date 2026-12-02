export type DataStatus = 'verified' | 'documented' | 'partial' | 'pending';

export type CompatibilityStatus =
  | '已核验支持'
  | '资料显示支持'
  | '部分支持'
  | '不支持'
  | '待核验';

export type BillingCycle = 'monthly' | 'quarterly' | 'yearly' | 'lifetime';

export type TrafficPeriod = 'monthly_reset' | 'one_time_total' | 'yearly_total';

export interface BrandSpeedReport {
  region: string;
  peakLatencyMs: number | null;
  note: string;
  source: string;
  testedAt: string;
}

export interface BrandRecord {
  brandId: string;
  archiveNo: string;
  brandName: string;
  englishName: string;
  slug: string;
  monogram: string;
  accentColor: string;
  logo: string;
  cover: string;
  tagline: string;
  introduction: string;
  registrationUrl: string;
  promotionUrl: string;
  officialWebsite: string;
  operationInfo: {
    foundedYear: string;
    positioning: string;
    targetUsers: string[];
    trialPolicy: string;
  };
  pricing: {
    startingMonthlyCny: number;
    startingYearlyCny: number | null;
    hasLifetimePlan: boolean;
    currency: 'CNY';
  };
  traffic: {
    minMonthlyGb: number;
    maxMonthlyGb: number;
    hasOneTimePack: boolean;
  };
  billingCycle: BillingCycle[];
  planDescription: string;
  protocolSupport: string[];
  clientCompatibility: string[];
  subscriptionFormats: string[];
  networkRoutes: string[];
  nodeRegions: string[];
  streamingInfo: {
    netflix: string;
    youtube: string;
    disneyPlus: string;
  };
  aiCompatibility: {
    chatgpt: string;
    claude: string;
    gemini: string;
  };
  speedReports: BrandSpeedReport[];
  advantages: string[];
  limitations: string[];
  scenarios: ('budget' | 'value' | 'stable' | 'beginner' | 'ai' | 'streaming' | 'multi-device' | 'heavy-traffic')[];
  scores: {
    priceValue: number;
    trafficFlexibility: number;
    compatibility: number;
    routeDocs: number;
    dataCompleteness: number;
  };
  sourceType: '品牌公开资料' | '编辑实测与公开资料' | '第三方整理待二次核验';
  sourceReference: string;
  updatedAt: string;
  dataStatus: DataStatus;
  changelog: { date: string; note: string }[];
}

export interface PlanRecord {
  planId: string;
  brandId: string;
  brandName: string;
  brandSlug: string;
  planName: string;
  price: number;
  currency: 'CNY';
  billingCycle: BillingCycle;
  trafficAmountGb: number;
  trafficPeriod: TrafficPeriod;
  deviceLimit: string;
  speedLimit: string;
  routeTag: string;
  description: string;
  discountCode?: string;
  discountNote?: string;
  source: string;
  updatedAt: string;
}

export interface CompatibilityRecord {
  brandId: string;
  brandName: string;
  brandSlug: string;
  clientName: string;
  clientSlug: string;
  clientVersion: string;
  coreName: string;
  subscriptionFormat: string;
  protocolSupport: string[];
  compatibilityStatus: CompatibilityStatus;
  notes: string;
  source: string;
  verifiedAt: string;
}

export interface PromotionSlot {
  slotId: string;
  brandSlug: string;
  label: string;
  disclosure: string;
  ctaText: string;
  ctaUrl: string;
  couponCode?: string;
  couponDesc?: string;
  priority: number;
  enabled: boolean;
}

export interface PromotionConfig {
  primaryPromotedBrandSlug: string;
  secondaryPromotedBrandSlugs: string[];
  globalDisclosure: string;
  slots: Record<string, PromotionSlot>;
}

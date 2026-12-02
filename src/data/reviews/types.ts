export interface BrandLongformSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BrandFaqItem {
  q: string;
  a: string;
}

export interface BrandLongformContent {
  slug: string;
  /** Used on /brands/[slug]/ — comprehensive brand background & positioning */
  dossierIntro: string[];
  /** Used on /brands/[slug]/ — practical route, AI & streaming notes */
  networkAndAiNotes: string[];
  /** Used on /brands/[slug]/ — step-by-step client import & Rule/TUN tips */
  clientSetupTips: string[];
  /** Used on /brands/[slug]/ — who should buy vs who should skip */
  fitMatrix: {
    recommendedFor: string[];
    notRecommendedFor: string[];
  };
  /** Used on /reviews/[slug]/ — full multi-chapter magazine review (~4500-6000 CJK chars) */
  reviewSections: BrandLongformSection[];
  /** Shared brand-specific FAQs */
  faqs: BrandFaqItem[];
}

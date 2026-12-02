import type { PromotionConfig } from '../types';

/**
 * 独立商业推广配置文件
 * 所有主推品牌、推广链接与优惠码统一在此维护。
 */
export const promotionConfig: PromotionConfig = {
  primaryPromotedBrandSlug: 'guangnianti',
  secondaryPromotedBrandSlugs: ['jilianyun', 'kuaili'],
  globalDisclosure:
    '商业合作披露：CLASH TIZI 梯子档案局的部分注册入口包含推广合作链接与优惠码。推广展位均明确标注「推广合作」，评测与排序严格结合月付单价、流量配额、晚高峰可用性与日常实测体感给出。',
  slots: {
    homeHeroPartner: {
      slotId: 'home-hero-partner',
      brandSlug: 'guangnianti',
      label: '排名第 1 // 主推档案',
      disclosure: '推广合作展示位（使用优惠码 GNT80 可享折扣，最终结算价以官网为准）',
      ctaText: '查看光年梯档案与注册入口',
      ctaUrl: '/brands/guangnianti/',
      couponCode: 'GNT80',
      couponDesc: '光年梯专属优惠码（打折前 ¥18/月 · 120G）',
      priority: 1,
      enabled: true,
    },
    brandDirectoryHighlight: {
      slotId: 'brand-directory-highlight',
      brandSlug: 'guangnianti',
      label: '综合榜首推荐',
      disclosure: '推广合作',
      ctaText: '前往光年梯注册',
      ctaUrl: 'https://gnt001.gntvipaff.cc/#/?code=FRrxGbbY',
      couponCode: 'GNT80',
      couponDesc: '结算页输入 GNT80 享折上优惠',
      priority: 1,
      enabled: true,
    },
    articleSidebarSponsor: {
      slotId: 'article-sidebar-sponsor',
      brandSlug: 'guangnianti',
      label: '榜首档案 // 优惠码 GNT80',
      disclosure: '推广合作',
      ctaText: '查看光年梯完整测评',
      ctaUrl: '/reviews/guangnianti/',
      couponCode: 'GNT80',
      priority: 1,
      enabled: true,
    },
  },
};

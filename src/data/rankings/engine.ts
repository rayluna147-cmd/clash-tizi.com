import { brands } from '../brands';
import { plans, getCostPerGb, getMonthlyEquivalentPrice } from '../plans';
import type { BrandRecord, PlanRecord } from '../types';

export interface RankedBrand {
  rank: number;
  brand: BrandRecord;
  compositeScore: number;
  highlightMetric: string;
  rationale: string;
}

export interface RankedPlan {
  rank: number;
  plan: PlanRecord;
  monthlyEquivalent: number;
  costPerGb: number;
  score: number;
}

export const RANKING_WEIGHTS = {
  overall: {
    priceValue: 0.25,
    trafficFlexibility: 0.2,
    compatibility: 0.25,
    routeDocs: 0.2,
    dataCompleteness: 0.1,
  },
  value: {
    priceValue: 0.45,
    trafficFlexibility: 0.25,
    compatibility: 0.15,
    routeDocs: 0.1,
    dataCompleteness: 0.05,
  },
  beginner: {
    priceValue: 0.3,
    trafficFlexibility: 0.25,
    compatibility: 0.3,
    routeDocs: 0.05,
    dataCompleteness: 0.1,
  },
} as const;

/**
 * 客观综合评分计算：严格按公开权重计算，不引入商业推广加权。
 */
export function computeCompositeScore(
  brand: BrandRecord,
  mode: keyof typeof RANKING_WEIGHTS = 'overall'
): number {
  const w = RANKING_WEIGHTS[mode];
  const raw =
    brand.scores.priceValue * w.priceValue +
    brand.scores.trafficFlexibility * w.trafficFlexibility +
    brand.scores.compatibility * w.compatibility +
    brand.scores.routeDocs * w.routeDocs +
    brand.scores.dataCompleteness * w.dataCompleteness;
  return Number(raw.toFixed(2));
}

export function getOverallRanking(): RankedBrand[] {
  return [...brands]
    .map((brand) => ({
      brand,
      compositeScore: computeCompositeScore(brand, 'overall'),
    }))
    .sort((a, b) => b.compositeScore - a.compositeScore)
    .map((item, idx) => ({
      rank: idx + 1,
      brand: item.brand,
      compositeScore: item.compositeScore,
      highlightMetric: `月付 ¥${item.brand.pricing.startingMonthlyCny} 起 / ${item.brand.networkRoutes[0]}`,
      rationale: item.brand.tagline,
    }));
}

export function getValueRanking(): RankedBrand[] {
  return [...brands]
    .map((brand) => ({
      brand,
      compositeScore: computeCompositeScore(brand, 'value'),
    }))
    .sort((a, b) => b.compositeScore - a.compositeScore)
    .map((item, idx) => ({
      rank: idx + 1,
      brand: item.brand,
      compositeScore: item.compositeScore,
      highlightMetric: `月付 ¥${item.brand.pricing.startingMonthlyCny} 起 · 流量 ${item.brand.traffic.minMonthlyGb}GB+`,
      rationale: item.brand.advantages[0] ?? item.brand.tagline,
    }));
}

export function getPlanRankingByCycle(
  cycle: 'monthly' | 'yearly' | 'lifetime'
): RankedPlan[] {
  return plans
    .filter((p) => p.billingCycle === cycle)
    .map((plan) => {
      const monthlyEquivalent = getMonthlyEquivalentPrice(plan);
      const costPerGb = getCostPerGb(plan);
      // 越低的单 GB 成本与合理价格得分越高（0-10 分制参考）
      const score = Number(
        Math.max(5.5, Math.min(9.8, 10 - costPerGb * 6.5)).toFixed(2)
      );
      return { plan, monthlyEquivalent, costPerGb, score };
    })
    .sort((a, b) => a.costPerGb - b.costPerGb)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export function getTrafficRanking(): RankedPlan[] {
  return plans
    .filter((p) => p.billingCycle === 'monthly' && p.trafficAmountGb >= 250)
    .map((plan) => {
      const monthlyEquivalent = getMonthlyEquivalentPrice(plan);
      const costPerGb = getCostPerGb(plan);
      const score = Number(
        Math.max(6.0, Math.min(9.8, 10 - costPerGb * 12)).toFixed(2)
      );
      return { plan, monthlyEquivalent, costPerGb, score };
    })
    .sort((a, b) => b.plan.trafficAmountGb - a.plan.trafficAmountGb || a.costPerGb - b.costPerGb)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));
}

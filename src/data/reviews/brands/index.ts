import type { BrandLongformContent } from '../types';
import { guangniantiLongform } from './guangnianti';
import { jilianyunLongform } from './jilianyun';
import { kuailiLongform } from './kuaili';
import { sujieLongform } from './sujie';
import { bianyuanLongform } from './bianyuan';
import { kexinyunLongform } from './kexinyun';

export const brandLongformMap: Record<string, BrandLongformContent> = {
  guangnianti: guangniantiLongform,
  jilianyun: jilianyunLongform,
  kuaili: kuailiLongform,
  sujie: sujieLongform,
  bianyuan: bianyuanLongform,
  kexinyun: kexinyunLongform,
};

export function getBrandLongform(slug: string): BrandLongformContent | undefined {
  return brandLongformMap[slug];
}

import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_NAME } from '../utils/seo';

export async function GET(context: APIContext) {
  const articles = await getCollection('articles', ({ data }) => !data.draft);
  const sorted = articles.sort((a, b) => b.data.updatedDate.getTime() - a.data.updatedDate.getTime());

  return rss({
    title: SITE_NAME,
    description: 'Clash 梯子推荐、机场品牌数据库、套餐价格排行榜与兼容性深度专题更新订阅。',
    site: context.site ?? 'https://clash-tizi.com',
    items: sorted.map((entry) => {
      const slug = entry.id.split('/').pop()!.replace(/\.(md|mdx)$/, '');
      return {
        title: entry.data.title,
        pubDate: entry.data.pubDate,
        description: entry.data.description,
        link: `/${entry.data.category}/${slug}/`,
      };
    }),
    customData: '<language>zh-cn</language>',
  });
}

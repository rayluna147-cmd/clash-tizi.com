import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.enum(['guide', 'network', 'wiki', 'reviews', 'recommend']),
  sectionLabel: z.string().default('深度档案'),
  tags: z.array(z.string()).default([]),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date(),
  author: z.string().default('CLASH TIZI 编辑部'),
  cover: z.string().default('/images/brand-cover-atlas.svg'),
  coverAlt: z.string().default('CLASH TIZI 梯子档案局专题封面'),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  keywords: z.array(z.string()).default([]),
  coreQuestion: z.string().optional(),
  directAnswer: z.string().optional(),
  keyFacts: z.array(z.string()).default([]),
  relatedArticles: z.array(z.string()).default([]),
  relatedBrands: z.array(z.string()).default([]),
  sources: z.array(z.string()).default([]),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: articleSchema,
});

export const collections = { articles };

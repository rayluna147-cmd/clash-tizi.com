import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://clash-tizi.com',
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/404') &&
        !page.includes('/search/') &&
        !page.includes('?'),
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date('2026-12-02T00:00:00.000Z'),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
});

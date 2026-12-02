export const SITE_URL = 'https://clash-tizi.com';
export const SITE_NAME = 'CLASH TIZI｜Clash 梯子指南';
export const SITE_BRAND_CN = 'Clash 梯子指南';
export const SITE_BRAND_EN = 'CLASH TIZI';
export const SITE_SLOGAN = '机场怎么选，先把套餐和兼容性看清楚。';

export function buildCanonical(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withSlash = clean.endsWith('/') || clean.includes('.') ? clean : `${clean}/`;
  return new URL(withSlash, SITE_URL).toString();
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    alternateName: [SITE_BRAND_CN, SITE_BRAND_EN],
    url: SITE_URL,
    logo: `${SITE_URL}/logos/clash-tizi-logo.svg`,
    slogan: SITE_SLOGAN,
    description:
      'CLASH TIZI 梯子档案局是独立的中文 Clash 梯子推荐、机场品牌数据库、套餐价格排行榜与订阅兼容性查询平台。',
  };
}

export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'zh-CN',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/search/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : buildCanonical(item.url),
    })),
  };
}

export function buildItemListSchema(
  name: string,
  items: { name: string; url: string; description?: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: item.url.startsWith('http') ? item.url : buildCanonical(item.url),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function buildArticleSchema(opts: {
  title: string;
  description: string;
  url: string;
  pubDate: string;
  updatedDate: string;
  author?: string;
  image?: string;
  keywords?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    mainEntityOfPage: buildCanonical(opts.url),
    datePublished: opts.pubDate,
    dateModified: opts.updatedDate,
    inLanguage: 'zh-CN',
    author: {
      '@type': 'Organization',
      name: opts.author ?? 'CLASH TIZI 编辑部',
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logos/clash-tizi-logo.svg`,
      },
    },
    image: opts.image
      ? opts.image.startsWith('http')
        ? opts.image
        : `${SITE_URL}${opts.image}`
      : `${SITE_URL}/images/brand-cover-atlas.svg`,
    ...(opts.keywords?.length ? { keywords: opts.keywords.join(', ') } : {}),
  };
}

export function buildFaqSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}

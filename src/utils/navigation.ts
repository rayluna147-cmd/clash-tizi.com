export interface NavItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: '首页', href: '/' },
  { label: '机场推荐', href: '/recommend/' },
  { label: '品牌', href: '/brands/' },
  { label: '评测', href: '/reviews/' },
  { label: '套餐', href: '/compare/' },
  { label: 'AI工具', href: '/ai/' },
  { label: '知识与指南', href: '/guide/' },
];

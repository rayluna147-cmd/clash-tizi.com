# AGENTS.md — Clash Tizi（clash-tizi.com）项目开发与维护准则（V5.0）

后续迭代、新增品牌或扩展内容前，请先阅读本文件、`docs/REFERENCE-DESIGN-ANALYSIS.md` 与 `docs/PROJECT-STATUS.md`。

## 1. 品牌与视觉规范（Independent Editorial V5.0 — Atelier Studio × Disegno）
- 品牌字标：`Clash Tizi.`（纯衬线字标，禁止恢复方框 T 图标）。
- 严格遵守 `src/styles/tokens.css` 色彩体系：
  - 主背景 `#F2EFE4`（象牙纸色）、浅辅助背景 `#F9F7EF`
  - 主文字 `#292920`（暖墨黑）、次级文字 `#77776A`
  - 细线分隔 `#C8C5B8`、灰橄榄点缀色 `#59634D`
- 字体体系：英文衬线 `Cormorant Garamond`（常规+斜体）+ 中文衬线 `Noto Serif SC`（思源宋体，常规/中等字重 400–500，严禁大面积 `font-weight: 800/900`）+ 正文 `Noto Sans SC`。
- 严禁回退到左右两栏卡片 Hero、圆角白底卡片堆叠、大面积阴影、胶囊标签堆叠、黑色科技风或 AI 模板化营销文案。

## 2. 数据与商业隔离准则
- 品牌档案维护在 `src/data/brands/index.ts`，套餐价目维护在 `src/data/plans/index.ts`，人文测评维护在 `src/data/reviews/index.ts`，兼容性记录维护在 `src/data/compatibility/index.ts`。
- 商业推广配置集中在 `src/data/promotions/config.ts`，所有外链规范标注 `rel="nofollow sponsored"`。

## 3. 内容、SEO 与部署准则
- 正式域名统一为 `https://clash-tizi.com`（HTTPS、非 www、带尾斜杠 Canonical）。
- 保持纯静态 Astro SSG + `wrangler.jsonc` 静态资源托管（`not_found_handling: "404-page"`），不安装 SSR Adapter。
- 修改代码后必须运行 `npm run check` 与 `npm run build` 验证通过。

# CLASH TIZI®｜梯子档案局 (`clash-tizi.com`)

> **选择有依据，比较有数据。**  
> **FIND YOUR ROUTE. KNOW YOUR CHOICE.**

CLASH TIZI® 是一个基于 **Astro 5 + TypeScript + Pagefind** 构建的中文 Clash 梯子推荐、机场品牌数据库、套餐价格排行榜、订阅兼容性查询与深度评测平台，采用原创 **TIZI FIELD ATLAS（工业编辑设计 × 实验性网页 × 数字档案地图）** 视觉系统。

## 核心特性

- **TIZI FIELD ATLAS 大胆视觉系统**：深炭黑 (`#171717`)、档案纸白 (`#F3EFE5`)、信号荧光黄绿 (`#E9FF52`) 与警示橙红 (`#FF603D`) 交替叙事，抛弃千篇一律的科技蓝白圆角模板。
- **结构化品牌与套餐数据库**：品牌、套餐、兼容性核验记录与商业推广配置完全解耦（`src/data/`）。
- **客观排行榜与商业推广隔离**：主推品牌（默认：光速云）由 `src/data/promotions/config.ts` 独立管理并标注「推广合作」，客观排行榜严格执行 `src/data/rankings/engine.ts` 五维公式。
- **真实可交互选型工具**：
  - 套餐成本与流量计算器（区分月付重置 / 年付累计 / 一次性不限时流量口径）
  - 多品牌 2–4 列横向参数对比矩阵
  - 五层交互式兼容性地图（品牌 → 订阅格式 → 客户端 → Mihomo 内核 → 协议）
  - Pagefind 静态全文搜索 + `Ctrl+K` 快捷检索弹层
- **Bing SEO / GEO / AEO 基础设施**：统一 HTTPS 非 www Canonical、JSON-LD 结构化数据、XML & HTML Sitemap、`robots.txt`、`rss.xml`、`llms.txt` 与独立 IndexNow 手动提交脚本。
- **纯静态 Cloudflare Workers 部署**：使用 `wrangler.jsonc` 静态资源模式（`assets.directory: "./dist"` + `not_found_handling: "404-page"`），无需强行引入 SSR Adapter。

## 本地开发与构建

```bash
npm install
npm run dev      # 本地预览 http://localhost:4321
npm run check    # TypeScript 与 Astro 模板类型检查
npm run build    # 构建 dist/ 并生成 Pagefind 全文索引
npm run preview  # 预览生产构建产物
```

## 项目导航

- 后续 AI 协作开发规范：[`AGENTS.md`](./AGENTS.md)
- 当前进度与文件清单：[`docs/PROJECT-STATUS.md`](./docs/PROJECT-STATUS.md)
- GitHub + Cloudflare Workers 部署指南：[`DEPLOY.md`](./DEPLOY.md)
- IndexNow 提交脚本说明：[`scripts/indexnow/README.md`](./scripts/indexnow/README.md)

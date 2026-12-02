# SITE-ARCHITECTURE.md — 信息架构与 URL 规范

- 一级导航：首页 / 梯子推荐 / 排行榜 / 品牌档案 / 深度评测 / 套餐对比 / 兼容性 / 线路知识 / 选购指南
- 全部路由采用统一 HTTPS、非 www、尾斜杠规范地址。
- 静态生成（SSG），构建产物输出至 ./dist，由 Cloudflare Workers Static Assets 托管。

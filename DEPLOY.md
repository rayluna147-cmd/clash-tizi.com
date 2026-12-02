# DEPLOY.md — GitHub + Cloudflare Workers 静态资源部署指南

正式主域名：`https://clash-tizi.com`  
生产分支：`main`  
部署架构：**Astro SSG 纯静态构建 + Cloudflare Workers Static Assets (`wrangler.jsonc`)**

> 重要提示：本项目为纯静态站点，**不需要**安装 `@astrojs/cloudflare` SSR Adapter。请务必使用 `wrangler.jsonc` 的 `assets` 静态资源托管模式。

---

## 1. GitHub 仓库创建与代码推送

```bash
git init
git branch -M main
git add .
git commit -m "feat: initialize CLASH TIZI v2.0 TIZI FIELD ATLAS platform"
git remote add origin https://github.com/<你的用户名>/clash-tizi.com.git
git push -u origin main
```

## 2. 验证 `wrangler.jsonc` 配置

仓库根目录已内置符合 Cloudflare Workers Static Assets 规范的 `wrangler.jsonc`：

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "clash-tizi",
  "compatibility_date": "2026-12-02",
  "assets": {
    "directory": "./dist",
    "html_handling": "auto-trailing-slash",
    "not_found_handling": "404-page"
  }
}
```

- `directory`: 指向 Astro + Pagefind 最终构建目录 `./dist`。
- `html_handling`: `"auto-trailing-slash"` 与 `astro.config.mjs` 的 `trailingSlash: 'always'` 保持一致。
- `not_found_handling`: `"404-page"` 确保缺失路由返回真正的 **HTTP 404** 状态码并展示 `dist/404.html`，避免 Soft 404。

## 3. Cloudflare Workers Builds（GitHub 持续部署）

1. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Workers** → **Connect to Git**。
2. 授权 GitHub 并选择 `clash-tizi.com` 仓库，生产分支选择 `main`。
3. 填写构建与部署命令：
   - **Build command**: `npm run build`（自动执行 `astro build && npx pagefind --site dist`）
   - **Deploy command**: `npx wrangler deploy`
   - **Node.js 版本**：建议环境变量设置 `NODE_VERSION=22` 或 `24`。
4. 点击 **Save and Deploy** 触发首次构建。

## 4. 绑定自定义域名与 HTTPS

1. 在该 Worker 项目的 **Settings → Domains & Routes → Add → Custom Domain** 中添加：`clash-tizi.com`。
2. 确保 `clash-tizi.com` 的 DNS 托管在 Cloudflare（或按指引添加 CNAME/Route）。
3. 若需将 `www.clash-tizi.com` 规范跳转到非 www：在 Cloudflare **Rules → Redirect Rules** 添加 301 永久重定向：`https://www.clash-tizi.com/*` → `https://clash-tizi.com/$1`。
4. **SSL/TLS** 模式设为 **Full (strict)**，开启 **Always Use HTTPS**。

## 5. 关于旧域名 `clash-tizi.cc` 的处理规范

- 在确认 `clash-tizi.cc` 域名所有权及历史已收录 URL 清单前，**不要**草率修改 DNS 或上线重复内容。
- 核对历史 URL 后，通过 Cloudflare Bulk Redirects 规划 **逐 URL 301 重定向** 到 `clash-tizi.com` 对应页面，严禁 `.cc` 与 `.com` 长期同时展示相同内容。

## 6. 预览、回滚与日志检查

- **PR 预览**：Workers Builds 默认对非 `main` 分支的 Pull Request 生成独立预览 URL（注意预览域名不得提交至 Bing Sitemap）。
- **快速回滚**：在 Worker 控制台 **Deployments** 列表中点击历史健康版本右侧 **Rollback to this deployment** 即可秒级回滚。
- **日志检查**：在 **Observability / Logs** 中可实时排查 404 请求与静态资源命中状态。

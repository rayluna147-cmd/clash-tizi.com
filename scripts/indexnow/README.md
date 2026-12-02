# IndexNow 手动提交工具说明（CLASH TIZI）

本工具严格遵循 IndexNow 官方协议，用于在新页面发布、核心榜单更新或页面删除（返回 404/410）时，手动向 Bing 等支持 IndexNow 的搜索引擎推送变更。

## 1. 生成密钥与验证文件

1. 生成一个 32 位十六进制随机密钥（例如使用 PowerShell：`[guid]::NewGuid().ToString("N")`）。
2. 在项目根目录 `public/` 下新建文件 `public/<你的密钥>.txt`，文件内容仅包含 `<你的密钥>` 本身（UTF-8 无 BOM）。
3. 部署上线后，确认 `https://clash-tizi.com/<你的密钥>.txt` 返回 HTTP 200 且内容与文件名一致。

## 2. 执行手动提交

### 预演检查（Dry Run，不发送网络请求）
```powershell
$env:INDEXNOW_KEY="你的密钥"
.\scripts\indexnow\submit.ps1 -DryRun
```

### 正式提交（PowerShell / BAT / Node）
```powershell
$env:INDEXNOW_KEY="你的密钥"
.\scripts\indexnow\submit.ps1 -File scripts/indexnow/urls.txt
```
或：
```cmd
set INDEXNOW_KEY=你的密钥
scripts\indexnow\submit.bat
```
或单条提交：
```bash
node scripts/indexnow/submit.mjs --key 你的密钥 --url https://clash-tizi.com/brands/guangsuyun/
```

## 3. 最佳实践
- 默认不自动全站重复提交，仅在内容发生实质性新增、修订或删除时推送对应 URL。
- 每次提交结果会记录在 `scripts/indexnow/logs/indexnow-YYYY-MM-DD.log`（已被 `.gitignore` 忽略）。

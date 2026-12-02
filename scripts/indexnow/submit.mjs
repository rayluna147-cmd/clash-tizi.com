#!/usr/bin/env node
/**
 * CLASH TIZI® — IndexNow 手动提交脚本（Node.js）
 * 规范：
 * - 默认手动执行，不自动重复提交全站 URL。
 * - 自动校验域名（https://clash-tizi.com）、去重、检查验证文件，并写入日志。
 *
 * 用法：
 *   set INDEXNOW_KEY=你的32位密钥
 *   node scripts/indexnow/submit.mjs --file scripts/indexnow/urls.txt
 *   node scripts/indexnow/submit.mjs --url https://clash-tizi.com/brands/guangsuyun/
 *   node scripts/indexnow/submit.mjs --dry-run --file scripts/indexnow/urls.txt
 */

import fs from 'node:fs';
import path from 'node:path';

const HOST = 'clash-tizi.com';
const ORIGIN = `https://${HOST}`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const LOG_DIR = path.resolve('scripts/indexnow/logs');

function parseArgs(argv) {
  const args = { urls: [], file: '', dryRun: false, key: process.env.INDEXNOW_KEY || '' };
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur === '--dry-run') args.dryRun = true;
    else if (cur === '--url' && argv[i + 1]) args.urls.push(argv[++i]);
    else if (cur === '--file' && argv[i + 1]) args.file = argv[++i];
    else if (cur === '--key' && argv[i + 1]) args.key = argv[++i];
  }
  return args;
}

function loadUrls(args) {
  const raw = [...args.urls];
  if (args.file) {
    const content = fs.readFileSync(path.resolve(args.file), 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) raw.push(trimmed);
    }
  }
  const seen = new Set();
  const valid = [];
  const invalid = [];

  for (const item of raw) {
    try {
      const u = new URL(item);
      if (u.protocol !== 'https:' || u.hostname !== HOST) {
        invalid.push(`${item} (域名或协议不匹配 ${ORIGIN})`);
        continue;
      }
      const normalized = u.toString();
      if (!seen.has(normalized)) {
        seen.add(normalized);
        valid.push(normalized);
      }
    } catch {
      invalid.push(`${item} (非法 URL)`);
    }
  }
  return { valid, invalid };
}

function writeLog(entry) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
  const dateStr = new Date().toISOString().slice(0, 10);
  const logFile = path.join(LOG_DIR, `indexnow-${dateStr}.log`);
  fs.appendFileSync(logFile, JSON.stringify(entry) + '\n', 'utf8');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { valid, invalid } = loadUrls(args);

  if (invalid.length) {
    console.warn('[IndexNow] 已跳过无效 URL:');
    invalid.forEach((x) => console.warn('  -', x));
  }

  if (!valid.length) {
    console.error('[IndexNow] 没有可提交的有效 URL。请使用 --url 或 --file 提供 URL。');
    process.exit(1);
  }

  if (!args.key || !/^[a-zA-Z0-9-]{8,128}$/.test(args.key)) {
    console.error('[IndexNow] 缺少合法的 INDEXNOW_KEY。请设置环境变量 INDEXNOW_KEY 或传入 --key，并确保 public/<KEY>.txt 已部署。');
    process.exit(1);
  }

  const keyFile = path.resolve('public', `${args.key}.txt`);
  const keyFileExists = fs.existsSync(keyFile);
  if (!keyFileExists) {
    console.warn(`[IndexNow] 警告：本地未检测到 public/${args.key}.txt，请确认线上 ${ORIGIN}/${args.key}.txt 可公网访问。`);
  }

  const payload = {
    host: HOST,
    key: args.key,
    keyLocation: `${ORIGIN}/${args.key}.txt`,
    urlList: valid,
  };

  if (args.dryRun) {
    console.log('[IndexNow] DRY-RUN 模式，将提交以下载荷（未实际发送）：');
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    const record = {
      timestamp: new Date().toISOString(),
      status: res.status,
      ok: res.ok,
      count: valid.length,
      urls: valid,
      response: text,
    };
    writeLog(record);

    if (res.ok) {
      console.log(`[IndexNow] 提交成功 (HTTP ${res.status})，共 ${valid.length} 条 URL。日志已写入 scripts/indexnow/logs/`);
    } else {
      console.error(`[IndexNow] 提交失败 (HTTP ${res.status}): ${text}`);
      process.exit(1);
    }
  } catch (err) {
    writeLog({ timestamp: new Date().toISOString(), error: String(err), urls: valid });
    console.error('[IndexNow] 网络请求异常:', err);
    process.exit(1);
  }
}

main();

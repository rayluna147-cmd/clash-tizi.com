#!/usr/bin/env node
/**
 * 无阻塞自动提交并推送到 GitHub（绕过 Windows GCM GUI 弹窗，使用 credential.store）
 * 用法：
 *   node scripts/git-push.mjs "feat(content): publish weekly article"
 */
import { execFileSync } from 'node:child_process';

const commitMessage = process.argv[2] || `chore(content): auto-update ${new Date().toISOString().slice(0, 10)}`;

const env = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  GCM_INTERACTIVE: 'never',
};

function runGit(args) {
  return execFileSync('git', args, { env, encoding: 'utf8', stdio: 'pipe' }).trim();
}

const status = runGit(['status', '--porcelain']);
if (!status) {
  console.log('[git-push] 工作区无改动，跳过提交。');
} else {
  runGit(['add', '-A']);
  console.log('[git-push] 已暂存改动，正在提交...');
  console.log(runGit(['commit', '-m', commitMessage]));
}

console.log('[git-push] 正在无阻塞推送至 origin/main ...');
const pushOut = execFileSync(
  'git',
  ['-c', 'credential.helper=', '-c', 'credential.helper=store', 'push', 'origin', 'main'],
  { env, encoding: 'utf8', stdio: 'pipe' }
);
if (pushOut.trim()) console.log(pushOut.trim());
console.log('[git-push] 推送完成 ✅');

param(
  [string]$File = "scripts/indexnow/urls.txt",
  [string]$Key = $env:INDEXNOW_KEY,
  [switch]$DryRun
)

if (-not $Key) {
  Write-Error "请先设置环境变量 INDEXNOW_KEY 或通过 -Key 参数传入 IndexNow 密钥。"
  exit 1
}

$cmdArgs = @("scripts/indexnow/submit.mjs", "--file", $File, "--key", $Key)
if ($DryRun) {
  $cmdArgs += "--dry-run"
}

node @cmdArgs

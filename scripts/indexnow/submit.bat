@echo off
chcp 65001 >nul
if "%INDEXNOW_KEY%"=="" (
  echo [ERROR] 请先设置环境变量 INDEXNOW_KEY，例如: set INDEXNOW_KEY=your-32-char-key
  exit /b 1
)
node scripts\indexnow\submit.mjs --file scripts\indexnow\urls.txt --key %INDEXNOW_KEY% %*

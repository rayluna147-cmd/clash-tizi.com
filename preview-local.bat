@echo off
chcp 65001 >nul
echo 正在启动 CLASH TIZI 本地预览服务器 (http://localhost:4321)...
start "" http://localhost:4321/
npm run preview

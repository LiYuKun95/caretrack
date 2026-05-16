@echo off
chcp 65001 >nul
echo ========================================
echo   CareTrack 自动部署
echo ========================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999

echo 正在连接服务器...
echo -267^<=EGHZco | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% mkdir -p caretrack && cd caretrack"

echo.
echo 创建目录结构...
echo -267^<=EGHZco | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% mkdir -p caretrack/data/postgres caretrack/data/redis caretrack/data/openwebui caretrack/data/n8n"

echo.
echo 上传部署脚本...
echo -267^<=EGHZco | cmd /c "scp -o StrictHostKeyChecking=no e:\AI\caretrack\scripts\one_click_deploy.sh %USER%@%SERVER%:caretrack/"

echo.
echo 执行部署脚本...
echo -267^<=EGHZco | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd caretrack ^&^& chmod +x one_click_deploy.sh ^&^& ./one_click_deploy.sh"

echo.
echo ========================================
echo   部署完成
echo ========================================
echo.
echo 访问地址:
echo   OpenWebUI: http://192.168.100.120:3000
echo   n8n:       http://192.168.100.120:5678
echo.
pause

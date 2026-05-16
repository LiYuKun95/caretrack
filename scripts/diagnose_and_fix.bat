@echo off
chcp 65001 >nul
echo ========================================
echo   CareTrack 服务器诊断与修复
echo ========================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999
set PASS=-267^<=EGHZco

echo [1] 检查服务器连通性...
ping -n 2 %SERVER% >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ 服务器不可达，请检查网络连接
    pause
    exit /b 1
)
echo ✓ 服务器可达
echo.

echo [2] 检查 SSH 服务...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 %USER%@%SERVER% whoami" | findstr /i "%USER%" >nul
if %errorlevel% neq 0 (
    echo ✗ SSH 连接失败
    echo.
    echo 可能原因:
    echo   1. 密码错误
    echo   2. 用户名错误
    echo   3. SSH 服务未运行
    echo.
    echo 请手动检查:
    echo   ssh %USER%@%SERVER%
    pause
    exit /b 1
)
echo ✓ SSH 连接正常
echo.

echo [3] 检查 Docker 服务状态...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% docker ps -a" > %TEMP%\docker_status.txt
type %TEMP%\docker_status.txt | findstr "caretrack"
if %errorlevel% neq 0 (
    echo.
    echo ⚠ 未找到 CareTrack 相关容器
    echo.
    echo 正在检查 Docker 是否安装...
    echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% docker --version"
    
    echo.
    echo 是否需要部署 CareTrack? (Y/N)
    set /p deploy=
    if /i "%deploy%"=="Y" goto DEPLOY
    exit /b 0
)

echo ✓ Docker 容器存在
echo.

echo [4] 检查端口状态...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% docker ps --format 'table {{.Names}}\t{{.Status}}'" 
echo.

echo [5] 检查容器运行状态...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% docker ps --filter 'name=caretrack' --format 'table {{.Names}}\t{{.Status}}'"

echo.
echo [6] 测试端口连通性...
echo.
echo 检查端口 3000 (OpenWebUI)...
powershell -Command "Test-NetConnection -ComputerName %SERVER% -Port 3000 -InformationLevel Quiet"
if %errorlevel% equ 0 (
    echo ✓ 端口 3000 开放
) else (
    echo ✗ 端口 3000 未开放
)

echo.
echo 检查端口 5678 (n8n)...
powershell -Command "Test-NetConnection -ComputerName %SERVER% -Port 5678 -InformationLevel Quiet"
if %errorlevel% equ 0 (
    echo ✓ 端口 5678 开放
) else (
    echo ✗ 端口 5678 未开放
)

echo.
echo ========================================
echo   诊断完成
echo ========================================
echo.
echo 常见问题解决方案:
echo.
echo 1. 如果容器未运行:
echo    ssh %USER%@%SERVER%
echo    cd ~/caretrack
echo    docker compose up -d
echo.
echo 2. 如果容器已停止:
echo    docker compose restart
echo.
echo 3. 查看日志:
echo    docker logs caretrack-n8n
echo    docker logs caretrack-openwebui
echo.
echo 4. 完整重建:
echo    docker compose down
echo    docker compose up -d
echo.
pause
exit /b 0

:DEPLOY
echo.
echo ========================================
echo   开始部署 CareTrack
echo ========================================
echo.

echo [7] 创建项目目录...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% mkdir -p ~/caretrack"

echo.
echo [8] 上传配置文件...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: caretrack-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: caretrack
      POSTGRES_PASSWORD: caretrack123
      POSTGRES_DB: caretrack
    ports:
      - \"5433:5432\"
    volumes:
      - ./data/postgres:/var/lib/postgresql/data
    networks:
      - caretrack-network

  redis:
    image: redis:7-alpine
    container_name: caretrack-redis
    restart: unless-stopped
    ports:
      - \"6380:6379\"
    volumes:
      - ./data/redis:/data
    networks:
      - caretrack-network

  openwebui:
    image: ghcr.io/open-webui/open-webui:main
    container_name: caretrack-openwebui
    restart: unless-stopped
    ports:
      - \"3000:8080\"
    environment:
      - WEBUI_NAME=CareTrack
      - WEBUI_URL=http://192.168.100.120:3000
      - DATABASE_URL=postgresql://caretrack:caretrack123@postgres:5432/caretrack
    volumes:
      - ./data/openwebui:/app/backend/data
    depends_on:
      - postgres
    networks:
      - caretrack-network

  n8n:
    image: n8nio/n8n:latest
    container_name: caretrack-n8n
    restart: unless-stopped
    ports:
      - \"5678:5678\"
    environment:
      - N8N_HOST=0.0.0.0
      - N8N_PORT=5678
      - N8N_PROTOCOL=http
      - NODE_ENV=production
      - WEBHOOK_URL=http://192.168.100.120:5678/
      - GENERIC_TIMEZONE=Asia/Shanghai
      - N8N_SECURE_COOKIE=false
      - N8N_DISABLE_PRODUCTION_MAIN_PROMPT=true
    volumes:
      - ./data/n8n:/home/node/.n8n
    depends_on:
      - postgres
      - redis
    networks:
      - caretrack-network

networks:
  caretrack-network:
    driver: bridge
EOF"

echo.
echo [9] 创建数据目录并启动服务...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && mkdir -p data/postgres data/redis data/openwebui data/n8n && docker compose down && docker compose up -d"

echo.
echo [10] 等待服务启动...
timeout /t 30 /nobreak >nul

echo.
echo ========================================
echo   部署完成，检查状态
echo ========================================
echo.

echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && docker ps -a"

echo.
echo ========================================
echo   访问地址
echo ========================================
echo.
echo OpenWebUI: http://%SERVER%:3000
echo n8n:       http://%SERVER%:5678
echo.
echo ========================================
pause

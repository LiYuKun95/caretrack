@echo off
chcp 65001 >nul
echo ========================================
echo   CareTrack 部署脚本
echo ========================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999
set PASS=-267^<=EGHZco

echo [1/5] 创建项目目录...
echo %PASS% | ssh -o StrictHostKeyChecking=no %USER%@%SERVER% "mkdir -p caretrack && cd caretrack && pwd"

echo.
echo [2/5] 上传 docker-compose.yml...
echo %PASS% | ssh -o StrictHostKeyChecking=no %USER%@%SERVER% "cd caretrack && cat > docker-compose.yml << 'ENDOFFILE'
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
ENDOFFILE"

echo.
echo [3/5] 停止现有容器...
echo %PASS% | ssh -o StrictHostKeyChecking=no %USER%@%SERVER% "cd caretrack && docker compose down 2>nul"

echo.
echo [4/5] 启动所有服务...
echo %PASS% | ssh -o StrictHostKeyChecking=no %USER%@%SERVER% "cd caretrack && mkdir -p data && docker compose up -d"

echo.
echo [5/5] 等待服务启动并检查状态...
echo %PASS% | ssh -o StrictHostKeyChecking=no %USER%@%SERVER% "sleep 30 && cd caretrack && docker ps -a"

echo.
echo ========================================
echo   部署完成！
echo ========================================
echo.
echo 访问地址:
echo   OpenWebUI: http://192.168.100.120:3000
echo   n8n:       http://192.168.100.120:5678
echo.
pause

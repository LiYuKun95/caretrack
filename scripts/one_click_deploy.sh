#!/bin/bash
# CareTrack 一键部署脚本
# 服务器: 192.168.100.120
# 用户: liyukun1999

echo "========================================"
echo "  CareTrack 自动部署"
echo "========================================"
echo ""

cd /home/liyukun1999/caretrack

echo "[1/6] 创建 docker-compose.yml..."
cat > docker-compose.yml << 'EOF'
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
      - "5433:5432"
    volumes:
      - ./data/postgres:/var/lib/postgresql/data
    networks:
      - caretrack-network

  redis:
    image: redis:7-alpine
    container_name: caretrack-redis
    restart: unless-stopped
    ports:
      - "6380:6379"
    volumes:
      - ./data/redis:/data
    networks:
      - caretrack-network

  openwebui:
    image: ghcr.io/open-webui/open-webui:main
    container_name: caretrack-openwebui
    restart: unless-stopped
    ports:
      - "3000:8080"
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
      - "5678:5678"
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
EOF

echo "[2/6] 创建数据目录..."
mkdir -p data/postgres data/redis data/openwebui data/n8n

echo "[3/6] 停止现有容器..."
docker compose down 2>/dev/null

echo "[4/6] 启动所有服务..."
docker compose up -d

echo "[5/6] 等待服务启动 (30秒)..."
sleep 30

echo "[6/6] 检查服务状态..."
echo ""
echo "========================================"
echo "容器状态:"
docker ps -a
echo ""
echo "========================================"
echo "n8n 日志 (最后20行):"
docker logs caretrack-n8n --tail 20
echo ""
echo "========================================"
echo "OpenWebUI 日志 (最后20行):"
docker logs caretrack-openwebui --tail 20
echo ""
echo "========================================"
echo "  部署完成!"
echo "========================================"
echo ""
echo "访问地址:"
echo "  OpenWebUI: http://192.168.100.120:3000"
echo "  n8n:       http://192.168.100.120:5678"
echo ""
echo "n8n 安全 cookie 已关闭"
echo "========================================"

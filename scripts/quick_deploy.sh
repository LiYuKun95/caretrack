#!/bin/bash
# CareTrack 部署脚本 - 解决 n8n 安全 cookie 问题

echo "==================================="
echo "  CareTrack 部署脚本"
echo "==================================="
echo ""

# 切换到项目目录
cd /home/administrator/caretrack

echo "1. 检查当前容器状态..."
docker ps -a
echo ""

echo "2. 停止现有容器..."
docker compose down
echo ""

echo "3. 更新 docker-compose.yml 配置..."
cat > docker-compose.yml << 'ENDOFFILE'
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: caretrack-postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-caretrack}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-caretrack}
      POSTGRES_DB: ${POSTGRES_DB:-caretrack}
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
      - WEBUI_URL=http://192.168.100.145:3000
      - DATABASE_URL=postgresql://${POSTGRES_USER:-caretrack}:${POSTGRES_PASSWORD:-caretrack}@postgres:5432/${POSTGRES_DB:-caretrack}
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
      - WEBHOOK_URL=http://192.168.100.145:5678/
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
ENDOFFILE

echo "配置文件已更新"
echo ""

echo "4. 重新构建并启动所有服务..."
docker compose up -d --build
echo ""

echo "5. 等待服务启动 (30秒)..."
sleep 30

echo ""
echo "==================================="
echo "  部署结果检查"
echo "==================================="
echo ""

echo "容器状态:"
docker ps -a

echo ""
echo "n8n 服务日志 (最近20行):"
docker logs caretrack-n8n --tail 20

echo ""
echo "OpenWebUI 服务日志 (最近20行):"
docker logs caretrack-openwebui --tail 20

echo ""
echo "==================================="
echo "  访问地址"
echo "==================================="
echo "OpenWebUI: http://192.168.100.145:3000"
echo "n8n:       http://192.168.100.145:5678"
echo ""
echo "PostgreSQL: localhost:5433"
echo "Redis:      localhost:6380"
echo ""
echo "==================================="
echo "  常用命令"
echo "==================================="
echo "查看所有日志: docker compose logs -f"
echo "查看n8n日志: docker logs -f caretrack-n8n"
echo "重启所有服务: docker compose restart"
echo "停止所有服务: docker compose down"
echo "==================================="

#!/bin/bash
# CareTrack 部署脚本

echo "=== CareTrack 部署脚本 ==="
echo ""

# 切换到项目目录
cd /home/administrator/caretrack

# 检查目录
if [ ! -d "caretrack" ]; then
    echo "错误: 未找到 caretrack 目录"
    exit 1
fi

echo "1. 检查当前容器状态..."
docker ps -a

echo ""
echo "2. 停止现有容器..."
docker compose down

echo ""
echo "3. 更新 docker-compose.yml (关闭 n8n 安全 cookie)..."
cat > docker-compose.yml << 'EOF'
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
      - WEBUI_URL=http://localhost:3000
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
EOF

echo "4. 启动所有服务..."
docker compose up -d

echo ""
echo "5. 等待服务启动..."
sleep 10

echo ""
echo "6. 检查容器状态..."
docker ps -a

echo ""
echo "=== 部署完成 ==="
echo "访问地址:"
echo "  - OpenWebUI: http://192.168.100.145:3000"
echo "  - n8n: http://192.168.100.145:5678"
echo ""
echo "查看日志:"
echo "  - docker compose logs -f"

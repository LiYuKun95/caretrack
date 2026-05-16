#!/bin/bash
# CareTrack 完整修复脚本
# 解决容器运行但服务无法访问的问题

echo "========================================"
echo "  CareTrack 完整修复"
echo "========================================"
echo ""

cd ~/caretrack

echo "[1/7] 停止所有容器..."
docker compose down
echo ""

echo "[2/7] 备份旧配置..."
if [ -f docker-compose.yml ]; then
    cp docker-compose.yml docker-compose.yml.bak.$(date +%Y%m%d_%H%M%S)
fi
echo ""

echo "[3/7] 更新 docker-compose.yml (修复端口绑定)..."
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
      - "0.0.0.0:5433:5432"
    volumes:
      - ./data/postgres:/var/lib/postgresql/data
    networks:
      - caretrack-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U caretrack"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: caretrack-redis
    restart: unless-stopped
    ports:
      - "0.0.0.0:6380:6379"
    volumes:
      - ./data/redis:/data
    networks:
      - caretrack-network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  openwebui:
    image: ghcr.io/open-webui/open-webui:main
    container_name: caretrack-openwebui
    restart: unless-stopped
    ports:
      - "0.0.0.0:3000:8080"
    environment:
      - WEBUI_NAME=CareTrack
      - WEBUI_URL=http://192.168.100.120:3000
      - OLLAMA_BASE_URL=http://localhost:11434
      - DATABASE_URL=postgresql://caretrack:caretrack123@postgres:5432/caretrack
    volumes:
      - ./data/openwebui:/app/backend/data
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - caretrack-network

  n8n:
    image: n8nio/n8n:latest
    container_name: caretrack-n8n
    restart: unless-stopped
    ports:
      - "0.0.0.0:5678:5678"
    environment:
      - N8N_HOST=0.0.0.0
      - N8N_PORT=5678
      - N8N_PROTOCOL=http
      - NODE_ENV=production
      - WEBHOOK_URL=http://192.168.100.120:5678/
      - GENERIC_TIMEZONE=Asia/Shanghai
      - N8N_SECURE_COOKIE=false
      - N8N_DISABLE_PRODUCTION_MAIN_PROMPT=true
      - EXECUTIONS_DATA_PRUNE=true
      - EXECUTIONS_DATA_MAX_AGE=168
    volumes:
      - ./data/n8n:/home/node/.n8n
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - caretrack-network

networks:
  caretrack-network:
    driver: bridge
EOF
echo "✓ 配置文件已更新"
echo ""

echo "[4/7] 创建数据目录..."
mkdir -p data/postgres data/redis data/openwebui data/n8n
echo "✓ 目录已创建"
echo ""

echo "[5/7] 清理旧容器和镜像..."
docker compose down --rmi all 2>/dev/null
docker system prune -f 2>/dev/null
echo ""

echo "[6/7] 重新构建并启动所有服务..."
docker compose up -d --build
echo ""

echo "[7/7] 等待服务启动 (60秒)..."
for i in {1..12}; do
    echo -n "."
    sleep 5
done
echo ""
echo ""

echo "========================================"
echo "  检查服务状态"
echo "========================================"
echo ""

echo "容器状态:"
docker ps -a --filter "name=caretrack"

echo ""
echo "端口绑定:"
docker inspect --format='{{.Name}} - {{range $p, $conf := .NetworkSettings.Ports}}{{$p}} -> {{range $conf}}{{.HostIp}}:{{.HostPort}} {{end}}{{end}}' caretrack-n8n caretrack-openwebui

echo ""
echo "========================================"
echo "  服务日志"
echo "========================================"
echo ""

echo "--- n8n 日志 ---"
docker logs caretrack-n8n --tail 20

echo ""
echo "--- OpenWebUI 日志 ---"
docker logs caretrack-openwebui --tail 20

echo ""
echo "========================================"
echo "  访问地址"
echo "========================================"
echo ""
echo "OpenWebUI: http://192.168.100.120:3000"
echo "n8n:       http://192.168.100.120:5678"
echo ""
echo "========================================"
echo "  如果仍然无法访问"
echo "========================================"
echo ""
echo "1. 检查防火墙:"
echo "   sudo firewall-cmd --list-all"
echo "   sudo iptables -L -n | grep -E '3000|5678'"
echo ""
echo "2. 开放防火墙端口:"
echo "   sudo firewall-cmd --permanent --add-port=3000/tcp"
echo "   sudo firewall-cmd --permanent --add-port=5678/tcp"
echo "   sudo firewall-cmd --reload"
echo ""
echo "3. 或使用 ufw:"
echo "   sudo ufw allow 3000/tcp"
echo "   sudo ufw allow 5678/tcp"
echo ""
echo "4. 检查端口是否被占用:"
echo "   sudo netstat -tlnp | grep -E '3000|5678'"
echo ""
echo "5. 检查 docker0 网桥:"
echo "   ip addr show docker0"
echo ""
echo "========================================"

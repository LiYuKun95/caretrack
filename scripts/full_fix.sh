#!/bin/bash
# CareTrack 问题分析与全面修复脚本

clear
echo "================================================================================"
echo "                   CareTrack 问题分析与全面修复 v1.0"
echo "================================================================================"
echo ""

PROJECT_DIR="$HOME/caretrack"
SERVER_IP="192.168.100.120"

# 检查是否在正确目录
if [ ! -d "$PROJECT_DIR" ]; then
    echo "[ERROR] $PROJECT_DIR 目录不存在!"
    mkdir -p $PROJECT_DIR
fi
cd $PROJECT_DIR

echo "第1步: 备份现有配置"
echo "================================================================================"
if [ -f docker-compose.yml ]; then
    cp docker-compose.yml docker-compose.yml.backup.$(date +%Y%m%d_%H%M%S)
    echo "[OK] 已备份"
fi
echo ""

echo "第2步: 停止所有容器"
echo "================================================================================"
docker compose down 2>/dev/null
docker stop $(docker ps -aq --filter name=caretrack) 2>/dev/null
docker rm $(docker ps -aq --filter name=caretrack) 2>/dev/null
echo "[OK] 容器已停止"
echo ""

echo "第3步: 检查Docker状态"
echo "================================================================================"
if ! docker info &>/dev/null; then
    echo "[ERROR] Docker未运行!"
    echo "尝试启动Docker..."
    if command -v systemctl &>/dev/null; then
        sudo systemctl start docker
        sudo systemctl enable docker
    fi
    sleep 5
    if ! docker info &>/dev/null; then
        echo "[FAIL] Docker启动失败"
        exit 1
    fi
fi
echo "[OK] Docker运行正常"
echo ""

echo "第4步: 创建正确的docker-compose.yml"
echo "================================================================================"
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
echo "[OK] docker-compose.yml已创建"
echo ""

echo "第5步: 创建数据目录"
echo "================================================================================"
mkdir -p data/postgres data/redis data/openwebui data/n8n
chmod -R 777 data 2>/dev/null
echo "[OK] 数据目录已创建"
echo ""

echo "第6步: 清理Docker网络和卷"
echo "================================================================================"
docker network rm caretrack-network 2>/dev/null
docker volume prune -f 2>/dev/null
echo "[OK] 清理完成"
echo ""

echo "第7步: 启动所有服务"
echo "================================================================================"
docker compose up -d --build
echo ""
echo "[OK] 服务启动中，请等待..."
sleep 45

echo ""
echo "第8步: 检查防火墙配置"
echo "================================================================================"
if command -v firewall-cmd &>/dev/null; then
    if sudo firewall-cmd --state >/dev/null 2>&1; then
        echo "检测到firewalld正在运行，开放端口..."
        sudo firewall-cmd --permanent --add-port=3000/tcp
        sudo firewall-cmd --permanent --add-port=5678/tcp
        sudo firewall-cmd --permanent --add-port=5433/tcp
        sudo firewall-cmd --permanent --add-port=6380/tcp
        sudo firewall-cmd --reload
        echo "[OK] 防火墙端口已开放"
    fi
elif command -v ufw &>/dev/null; then
    sudo ufw allow 3000/tcp
    sudo ufw allow 5678/tcp
    sudo ufw allow 5433/tcp
    sudo ufw allow 6380/tcp
    echo "[OK] ufw端口已开放"
fi
echo ""

echo "第9步: 检查iptables规则"
echo "================================================================================"
if command -v iptables &>/dev/null; then
    sudo iptables -I INPUT -p tcp --dport 3000 -j ACCEPT 2>/dev/null
    sudo iptables -I INPUT -p tcp --dport 5678 -j ACCEPT 2>/dev/null
    sudo iptables -I INPUT -p tcp --dport 5433 -j ACCEPT 2>/dev/null
    sudo iptables -I INPUT -p tcp --dport 6380 -j ACCEPT 2>/dev/null
    echo "[OK] iptables规则已添加"
fi
echo ""

echo "第10步: 检查Docker网络设置"
echo "================================================================================"
if ! docker network ls --format '{{.Name}}' | grep -q "caretrack-network"; then
    echo "创建caretrack-network..."
    docker network create caretrack-network
fi
docker network ls --filter name=caretrack
echo ""

echo "第11步: 验证服务状态"
echo "================================================================================"
echo ""
echo "容器状态:"
docker ps -a --filter "name=caretrack" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "端口绑定详情:"
for container in caretrack-n8n caretrack-openwebui caretrack-postgres caretrack-redis; do
    if docker inspect $container &>/dev/null; then
        echo "$container:"
        docker inspect -f '{{range $p, $conf := .NetworkSettings.Ports}}  {{$p}} -> {{range $conf}}{{.HostIp}}:{{.HostPort}} {{end}}{{"\n"}}{{end}}' $container
    fi
done
echo ""

echo "本地访问测试:"
if command -v curl &>/dev/null; then
    echo "n8n (localhost:5678):"
    curl -s -o /dev/null -w "  HTTP状态: %{http_code}\n" http://localhost:5678 2>/dev/null
    echo ""
    echo "OpenWebUI (localhost:3000):"
    curl -s -o /dev/null -w "  HTTP状态: %{http_code}\n" http://localhost:3000 2>/dev/null
fi
echo ""

echo "n8n日志(最后20行):"
docker logs caretrack-n8n --tail 20 2>&1
echo ""

echo "OpenWebUI日志(最后20行):"
docker logs caretrack-openwebui --tail 20 2>&1
echo ""

echo "================================================================================"
echo "                                 修复完成!"
echo "================================================================================"
echo ""
echo "访问地址:"
echo "  OpenWebUI: http://${SERVER_IP}:3000"
echo "  n8n:       http://${SERVER_IP}:5678"
echo ""
echo "如果仍无法访问，请尝试:"
echo "  1. 重启服务器: sudo reboot"
echo "  2. 检查服务器本地浏览器访问是否正常"
echo "  3. 检查物理网络连接"
echo ""
echo "调试命令:"
echo "  docker logs -f caretrack-n8n"
echo "  docker logs -f caretrack-openwebui"
echo "  docker ps"
echo "  netstat -tlnp"
echo "  curl http://localhost:5678"
echo ""

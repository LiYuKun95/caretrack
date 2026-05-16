#!/bin/bash
# CareTrack 服务器诊断与自动修复
# 服务器: 192.168.100.120

SERVER="192.168.100.120"
USER="liyukun1999"

echo "========================================"
echo "  CareTrack 服务器诊断"
echo "========================================"
echo ""

# 1. 检查服务器连通性
echo "[1/5] 检查服务器连通性..."
if ping -c 2 $SERVER > /dev/null 2>&1; then
    echo "✓ 服务器可达"
else
    echo "✗ 服务器不可达"
    exit 1
fi

# 2. 检查 SSH 连接
echo ""
echo "[2/5] 测试 SSH 连接..."
ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 $USER@$SERVER "echo OK" | grep OK > /dev/null
if [ $? -eq 0 ]; then
    echo "✓ SSH 连接正常"
else
    echo "✗ SSH 连接失败"
    echo "请检查密码是否正确"
    exit 1
fi

# 3. 检查 Docker 状态
echo ""
echo "[3/5] 检查 Docker 状态..."
echo "$PASSPHRASE\n" | ssh -o StrictHostKeyChecking=no $USER@$SERVER "docker ps -a 2>/dev/null || echo 'Docker 未运行'"

# 4. 检查容器是否运行
echo ""
echo "[4/5] 检查 CareTrack 容器..."
CONTAINER_COUNT=$(ssh -o StrictHostKeyChecking=no $USER@$SERVER "docker ps --filter 'name=caretrack' -q 2>/dev/null | wc -l")

if [ "$CONTAINER_COUNT" -gt 0 ]; then
    echo "✓ 找到 $CONTAINER_COUNT 个 CareTrack 容器正在运行"
else
    echo "⚠ 未找到正在运行的 CareTrack 容器"
    echo ""
    echo "[4.5] 检查是否存在容器..."
    ssh -o StrictHostKeyChecking=no $USER@$SERVER "docker ps -a --filter 'name=caretrack'"
    
    echo ""
    echo "是否需要重新部署? (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        echo ""
        echo "开始重新部署..."
        
        # 创建项目目录
        ssh -o StrictHostKeyChecking=no $USER@$SERVER "mkdir -p ~/caretrack"
        
        # 创建 docker-compose.yml
        ssh -o StrictHostKeyChecking=no $USER@$SERVER "cd ~/caretrack && cat > docker-compose.yml << 'EOF'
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
        
        # 创建数据目录并启动
        ssh -o StrictHostKeyChecking=no $USER@$SERVER "cd ~/caretrack && mkdir -p data/postgres data/redis data/openwebui data/n8n && docker compose down && docker compose up -d"
        
        echo ""
        echo "等待服务启动 (30秒)..."
        sleep 30
        
        # 检查状态
        echo ""
        echo "========================================"
        echo "  部署后容器状态"
        echo "========================================"
        ssh -o StrictHostKeyChecking=no $USER@$SERVER "docker ps -a"
    fi
fi

# 5. 最终检查
echo ""
echo "[5/5] 最终状态检查..."
echo ""
echo "容器运行状态:"
ssh -o StrictHostKeyChecking=no $USER@$SERVER "docker ps --filter 'name=caretrack'"

echo ""
echo "========================================"
echo "  诊断完成"
echo "========================================"
echo ""
echo "访问地址:"
echo "  OpenWebUI: http://$SERVER:3000"
echo "  n8n:       http://$SERVER:5678"
echo ""

# CareTrack 远程部署指南

## 服务器信息
- **IP**: 192.168.100.120
- **用户**: xsb-user
- **SSH Key**: ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIPJeqcQVs/+qF8D9cK0gAa8RFqdYna+k++ecriMcZxLg

## 部署前检查清单

### 1. 网络连通性测试
```bash
# 本地 Windows 执行
ping 192.168.100.120

# 如果使用 Tailscale VPN
tailscale status
```

### 2. SSH 连接测试
```bash
ssh xsb-user@192.168.100.120 "echo OK && whoami"
```

### 3. 服务器环境检查
```bash
ssh xsb-user@192.168.100.120 << 'ENDSSH'
echo "=== 系统信息 ==="
uname -a
echo ""

echo "=== Docker 版本 ==="
docker --version
docker compose version
echo ""

echo "=== 磁盘空间 ==="
df -h /
echo ""

echo "=== 内存 ==="
free -h
ENDSSH
```

## 快速部署步骤

### 方法 1: 复制粘贴命令

```bash
# SSH 连接
ssh xsb-user@192.168.100.120

# 创建目录
mkdir -p ~/caretrack && cd ~/caretrack

# 复制 docker-compose.yml 内容（见下方）

# 创建数据目录
mkdir -p data/postgres data/redis data/openwebui data/n8n

# 启动服务
docker compose up -d

# 查看状态
docker ps -a
```

### 方法 2: 使用部署脚本

```bash
# 在服务器上下载部署脚本
curl -o deploy.sh https://your-server/scripts/deploy.sh
chmod +x deploy.sh
./deploy.sh
```

## docker-compose.yml 内容

```yaml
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
```

## 部署后验证

### 检查容器状态
```bash
docker ps -a
```

### 查看日志
```bash
docker logs caretrack-postgres --tail 20
docker logs caretrack-redis --tail 20
docker logs caretrack-openwebui --tail 20
docker logs caretrack-n8n --tail 20
```

### 检查端口
```bash
ss -tlnp | grep -E '5433|6380|3000|5678'
```

## 访问服务

| 服务 | 地址 | 默认凭据 |
|------|------|----------|
| OpenWebUI | http://192.168.100.120:3000 | 首次访问创建管理员账户 |
| n8n | http://192.168.100.120:5678 | 首次访问创建管理员账户 |
| PostgreSQL | 192.168.100.120:5433 | caretrack / caretrack123 |
| Redis | 192.168.100.120:6380 | 无需密码 |

## 常见问题

### 1. Docker 镜像拉取失败
```bash
# 使用代理（如果需要）
export HTTP_PROXY=http://your-proxy:port
export HTTPS_PROXY=http://your-proxy:port

# 或配置 Docker 镜像加速器
```

### 2. 端口被占用
```bash
# 检查端口占用
ss -tlnp | grep 3000

# 停止占用进程或修改 docker-compose.yml 端口
```

### 3. 权限问题
```bash
# 将用户加入 docker 组
sudo usermod -aG docker $USER
# 重新登录生效
```

## 后续部署 (CareTrack Backend)

Phase 1-6 完成后的后端部署：

```bash
# 在项目目录添加 backend 服务
cat >> docker-compose.yml << 'EOF'

  backend:
    build: ./backend
    container_name: caretrack-backend
    restart: unless-stopped
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
      - POSTGRES_HOST=postgres
      - POSTGRES_PORT=5432
      - POSTGRES_USER=caretrack
      - POSTGRES_PASSWORD=caretrack123
      - POSTGRES_DB=caretrack
    depends_on:
      - postgres
    networks:
      - caretrack-network
EOF

# 重新启动
docker compose up -d backend
```

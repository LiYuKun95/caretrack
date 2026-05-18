# CareTrack 远程部署脚本
# 目标服务器: 192.168.100.120
# 用户: xsb-user

param(
    [string]$Server = "192.168.100.120",
    [string]$User = "xsb-user"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CareTrack 远程部署脚本" -ForegroundColor Cyan
Write-Host "  $(Get-Date)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: 测试 SSH 连接
Write-Host "[1/7] 测试 SSH 连接..." -ForegroundColor Yellow
$sshTest = ssh -o ConnectTimeout=10 -o StrictHostKeyChecking=no ${User}@${Server} "echo 'OK' && uname -a" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "错误: 无法连接到 $Server" -ForegroundColor Red
    Write-Host "请确保:" -ForegroundColor Yellow
    Write-Host "  1. 服务器已开机" -ForegroundColor Yellow
    Write-Host "  2. SSH 服务已启动" -ForegroundColor Yellow
    Write-Host "  3. 网络可达 (ping $Server)" -ForegroundColor Yellow
    exit 1
}
Write-Host "SSH 连接成功!" -ForegroundColor Green
Write-Host $sshTest

# Step 2: 创建项目目录
Write-Host "`n[2/7] 创建项目目录..." -ForegroundColor Yellow
ssh $User@$Server "mkdir -p ~/caretrack && cd ~/caretrack && pwd"

# Step 3: 上传 docker-compose.yml
Write-Host "`n[3/7] 上传 docker-compose.yml..." -ForegroundColor Yellow
$composeContent = @"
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
      - WEBUI_URL=http://${Server}:3000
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
      - WEBHOOK_URL=http://${Server}:5678/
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
"@

ssh $User@$Server "cat > ~/caretrack/docker-compose.yml << 'COMPOSE_EOF'
$composeContent
COMPOSE_EOF"

# Step 4: 创建数据目录
Write-Host "`n[4/7] 创建数据目录..." -ForegroundColor Yellow
ssh $User@$Server "cd ~/caretrack && mkdir -p data/postgres data/redis data/openwebui data/n8n && ls -la data/"

# Step 5: 检查 Docker
Write-Host "`n[5/7] 检查 Docker 安装..." -ForegroundColor Yellow
ssh $User@$Server "docker --version && docker compose version"

# Step 6: 停止旧容器
Write-Host "`n[6/7] 停止旧容器..." -ForegroundColor Yellow
ssh $User@$Server "cd ~/caretrack && docker compose down 2>/dev/null || true"

# Step 7: 启动服务
Write-Host "`n[7/7] 启动所有服务..." -ForegroundColor Yellow
ssh $User@$Server "cd ~/caretrack && docker compose up -d"

# 等待启动
Start-Sleep -Seconds 30

# 显示状态
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  部署完成 - 服务状态" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
ssh $User@$Server "docker ps -a"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  访问地址" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "OpenWebUI: http://${Server}:3000" -ForegroundColor Green
Write-Host "n8n:       http://${Server}:5678" -ForegroundColor Green
Write-Host "PostgreSQL: ${Server}:5433" -ForegroundColor Green
Write-Host "Redis:     ${Server}:6380" -ForegroundColor Green

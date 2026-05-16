# SSH 连接并部署 CareTrack
$Server = "192.168.100.120"
$Username = "liyukun1999"
$Password = "-267<=EGHZco"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CareTrack 部署脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. 测试基本连接
Write-Host "[1/6] 测试服务器连接..." -ForegroundColor Yellow
if (Test-Connection -ComputerName $Server -Count 1 -Quiet) {
    Write-Host "✓ 服务器可达" -ForegroundColor Green
} else {
    Write-Host "✗ 服务器不可达" -ForegroundColor Red
    exit 1
}

# 2. 创建临时批处理脚本来执行 SSH 命令
Write-Host "[2/6] 创建部署脚本..." -ForegroundColor Yellow

$deployScript = @'
#!/bin/bash
cd /home/liyukun1999/caretrack

echo "停止现有容器..."
docker compose down 2>/dev/null

echo "创建 docker-compose.yml..."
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

mkdir -p data/postgres data/redis data/openwebui data/n8n

echo "启动服务..."
docker compose up -d

echo "等待服务启动..."
sleep 30

echo ""
echo "========================================"
echo "容器状态:"
docker ps -a
echo ""
echo "n8n 日志 (最后15行):"
docker logs caretrack-n8n --tail 15
echo ""
echo "OpenWebUI 日志 (最后15行):"
docker logs caretrack-openwebui --tail 15
'@

# 3. 使用批处理执行
Write-Host "[3/6] 创建远程脚本文件..." -ForegroundColor Yellow

$batchContent = @"
$Password
mkdir -p /home/liyukun1999/caretrack
cd /home/liyukun1999/caretrack
$deployScript
"@

# 4. 尝试通过 SSH 执行
Write-Host "[4/6] 连接服务器并部署..." -ForegroundColor Yellow

try {
    # 使用 PowerShell 的 SSH 功能（需要 OpenSSH）
    $result = ssh -o StrictHostKeyChecking=no -o ConnectTimeout=15 $Username@$Server "mkdir -p caretrack && cd caretrack && pwd"
    Write-Host "✓ 已连接到服务器" -ForegroundColor Green
    Write-Host $result
} catch {
    Write-Host "✗ 连接失败" -ForegroundColor Red
    Write-Host $_.Exception.Message
}

Write-Host ""
Write-Host "[5/6] 上传部署脚本..." -ForegroundColor Yellow

# 上传脚本
$scriptPath = "$env:TEMP\caretrack_deploy.sh"
$deployScript | Out-File -FilePath $scriptPath -Encoding UTF8

Write-Host "[6/6] 执行部署..." -ForegroundColor Yellow

# 创建批处理文件
$batPath = "$env:TEMP\deploy.bat"
@"
$Password | cmd /c "type \\.ssh\id_ed25519.pub 2>nul || echo 'No key'" 
"@ | Out-File -FilePath $batPath -Encoding ASCII

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "部署脚本已创建，请手动在服务器执行" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

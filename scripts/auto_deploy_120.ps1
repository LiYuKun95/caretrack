# CareTrack 自动部署脚本
# 使用密码认证连接 SSH

$params = @{
    ComputerName = "192.168.100.120"
    Credential = New-Object System.Management.Automation.PSCredential("liyukun1999", (ConvertTo-SecureString "-267<=EGHZco" -AsPlainText -Force))
    ScriptBlock = {
        param($caretrackPath, $composeContent)
        
        Write-Host "========================================"
        Write-Host "开始部署 CareTrack"
        Write-Host "========================================"
        Write-Host ""
        
        # 创建目录
        Write-Host "[1/6] 创建项目目录..."
        New-Item -ItemType Directory -Force -Path $caretrackPath | Out-Null
        Set-Location $caretrackPath
        Write-Host "目录: $caretrackPath"
        
        # 创建 docker-compose.yml
        Write-Host ""
        Write-Host "[2/6] 创建 docker-compose.yml..."
        $composeContent | Out-File -FilePath "docker-compose.yml" -Encoding UTF8
        Write-Host "配置文件已创建"
        
        # 停止现有容器
        Write-Host ""
        Write-Host "[3/6] 停止现有容器..."
        docker compose down 2>$null
        Write-Host "已完成"
        
        # 创建数据目录
        Write-Host ""
        Write-Host "[4/6] 创建数据目录..."
        New-Item -ItemType Directory -Force -Path "data/postgres" | Out-Null
        New-Item -ItemType Directory -Force -Path "data/redis" | Out-Null
        New-Item -ItemType Directory -Force -Path "data/openwebui" | Out-Null
        New-Item -ItemType Directory -Force -Path "data/n8n" | Out-Null
        Write-Host "数据目录已创建"
        
        # 启动服务
        Write-Host ""
        Write-Host "[5/6] 启动所有服务..."
        docker compose up -d
        Write-Host "服务已启动"
        
        # 等待并检查状态
        Write-Host ""
        Write-Host "[6/6] 检查服务状态..."
        Start-Sleep -Seconds 30
        
        Write-Host ""
        Write-Host "========================================"
        Write-Host "容器状态:"
        Write-Host "========================================"
        docker ps -a
        
        Write-Host ""
        Write-Host "========================================"
        Write-Host "服务日志:"
        Write-Host "========================================"
        Write-Host ""
        Write-Host "--- n8n (最后20行) ---"
        docker logs caretrack-n8n --tail 20
        Write-Host ""
        Write-Host "--- OpenWebUI (最后20行) ---"
        docker logs caretrack-openwebui --tail 20
        
        Write-Host ""
        Write-Host "========================================"
        Write-Host "部署完成!"
        Write-Host "========================================"
        Write-Host ""
        Write-Host "访问地址:"
        Write-Host "  OpenWebUI: http://192.168.100.120:3000"
        Write-Host "  n8n:       http://192.168.100.120:5678"
        Write-Host ""
    }
    ArgumentList = @(
        "/home/liyukun1999/caretrack",
        @"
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
"@
    )
}

try {
    Invoke-Command @params
} catch {
    Write-Host "错误: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "请确保:"
    Write-Host "1. 服务器已安装 Docker"
    Write-Host "2. 用户有 docker 权限"
    Write-Host "3. 网络连接正常"
}

@echo off
chcp 65001 >nul
echo ========================================
echo   CareTrack 完整修复脚本
echo ========================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999
set PASS=-267^<=EGHZco

echo [1/5] 连接到服务器并检查当前状态...
echo.
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && docker ps -a --filter 'name=caretrack'"

echo.
echo [2/5] 检查端口绑定状态...
echo.
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && docker inspect --format='{{.Name}}: {{range $p, $conf := .NetworkSettings.Ports}}{{$p}} -> {{range $conf}}{{.HostIp}}:{{.HostPort}} {{end}}{{end}}' caretrack-n8n caretrack-openwebui"

echo.
echo [3/5] 检查防火墙状态...
echo.
echo 检查 firewalld...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% sudo firewall-cmd --list-all 2>/dev/null || echo 'firewalld 未运行'"
echo.
echo 检查 ufw...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% sudo ufw status 2>/dev/null || echo 'ufw 未运行'"
echo.
echo 检查端口占用...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% sudo netstat -tlnp 2>/dev/null | grep -E '3000|5678' || echo '端口未被占用'"

echo.
echo [4/5] 执行完整修复...
echo.

echo 停止现有容器...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && docker compose down"

echo.
echo 备份旧配置...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && cp docker-compose.yml docker-compose.yml.bak 2>/dev/null"

echo.
echo 更新配置文件 (添加 0.0.0.0 绑定)...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && cat > docker-compose.yml << 'ENDOFFILE'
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
      - \"0.0.0.0:5433:5432\"
    volumes:
      - ./data/postgres:/var/lib/postgresql/data
    networks:
      - caretrack-network
    healthcheck:
      test: [\"CMD-SHELL\", \"pg_isready -U caretrack\"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: caretrack-redis
    restart: unless-stopped
    ports:
      - \"0.0.0.0:6380:6379\"
    volumes:
      - ./data/redis:/data
    networks:
      - caretrack-network
    healthcheck:
      test: [\"CMD\", \"redis-cli\", \"ping\"]
      interval: 10s
      timeout: 5s
      retries: 5

  openwebui:
    image: ghcr.io/open-webui/open-webui:main
    container_name: caretrack-openwebui
    restart: unless-stopped
    ports:
      - \"0.0.0.0:3000:8080\"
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
      - \"0.0.0.0:5678:5678\"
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
ENDOFFILE"

echo.
echo 创建目录...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% mkdir -p ~/caretrack/data"

echo.
echo 启动服务...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && docker compose up -d"

echo.
echo [5/5] 等待服务启动并检查状态...
echo 等待 45 秒...
timeout /t 45 /nobreak >nul

echo.
echo 检查容器状态...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cd ~/caretrack && docker ps -a --filter 'name=caretrack'"

echo.
echo 检查端口绑定...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% docker inspect --format='{{.Name}}: {{range $p, $conf := .NetworkSettings.Ports}}{{$p}} -> {{range $conf}}{{.HostIp}}:{{.HostPort}} {{end}}{{end}}' caretrack-n8n caretrack-openwebui"

echo.
echo 检查 n8n 日志...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% docker logs caretrack-n8n --tail 15"

echo.
echo 检查 OpenWebUI 日志...
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% docker logs caretrack-openwebui --tail 15"

echo.
echo ========================================
echo   修复完成
echo ========================================
echo.
echo 访问地址:
echo   OpenWebUI: http://%SERVER%:3000
echo   n8n:       http://%SERVER%:5678
echo.
echo 关键修复:
echo   1. 端口绑定改为 0.0.0.0 (允许外部访问)
echo   2. 添加了健康检查
echo   3. n8n 安全 cookie 已关闭
echo.
echo 如果仍然无法访问，请检查防火墙:
echo   ssh %USER%@%SERVER%
echo   sudo firewall-cmd --permanent --add-port=3000/tcp
echo   sudo firewall-cmd --permanent --add-port=5678/tcp
echo   sudo firewall-cmd --reload
echo.
pause

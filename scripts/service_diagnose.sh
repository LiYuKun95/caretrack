#!/bin/bash
# CareTrack 服务诊断脚本
# 服务器: 192.168.100.120

echo "========================================"
echo "  CareTrack 服务诊断"
echo "========================================"
echo ""

cd ~/caretrack

echo "[1/6] 检查容器运行状态..."
echo "----------------------------------------"
docker ps -a --filter "name=caretrack" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "[2/6] 检查容器端口绑定..."
echo "----------------------------------------"
docker ps --filter "name=caretrack" --format "{{.Names}}:" 
docker inspect --format='{{.Name}} - {{range $p, $conf := .NetworkSettings.Ports}}{{$p}} -> {{range $conf}}{{.HostIp}}:{{.HostPort}} {{end}}{{end}}' $(docker ps -aq --filter "name=caretrack") 2>/dev/null | grep -v "^$"
echo ""

echo "[3/6] 检查 PostgreSQL 日志..."
echo "----------------------------------------"
docker logs caretrack-postgres --tail 15 2>&1
echo ""

echo "[4/6] 检查 Redis 日志..."
echo "----------------------------------------"
docker logs caretrack-redis --tail 10 2>&1
echo ""

echo "[5/6] 检查 n8n 日志..."
echo "----------------------------------------"
docker logs caretrack-n8n --tail 30 2>&1
echo ""

echo "[6/6] 检查 OpenWebUI 日志..."
echo "----------------------------------------"
docker logs caretrack-openwebui --tail 30 2>&1
echo ""

echo "========================================"
echo "  快速修复命令"
echo "========================================"
echo ""
echo "1. 检查端口是否被占用:"
echo "   sudo netstat -tlnp | grep -E '3000|5678'"
echo ""
echo "2. 检查防火墙:"
echo "   sudo firewall-cmd --list-all"
echo "   或"
echo "   sudo ufw status"
echo ""
echo "3. 如果需要开放端口:"
echo "   sudo firewall-cmd --permanent --add-port=3000/tcp"
echo "   sudo firewall-cmd --permanent --add-port=5678/tcp"
echo "   sudo firewall-cmd --reload"
echo ""
echo "4. 重启所有服务:"
echo "   docker compose restart"
echo ""
echo "5. 完全重建:"
echo "   docker compose down -v"
echo "   docker compose up -d"
echo ""
echo "6. 检查 docker-compose.yml 配置:"
echo "   cat docker-compose.yml"
echo ""

#!/bin/bash
# CareTrack 自动部署脚本

echo "=========================================="
echo "  CareTrack 自动部署脚本"
echo "=========================================="
echo ""

cd ~

echo "[1/6] 创建数据目录..."
mkdir -p ~/data/postgres ~/data/redis ~/data/n8n ~/data/openwebui
echo "✓ 数据目录创建完成"
echo ""

echo "[2/6] 拉取 Docker 镜像..."
echo "正在拉取 n8n..."
docker pull n8nio/n8n:latest
echo "✓ n8n 拉取完成"
echo ""

echo "正在拉取 OpenWebUI..."
docker pull ghcr.io/open-webui/open-webui:main
echo "✓ OpenWebUI 拉取完成"
echo ""

echo "[3/6] 验证镜像..."
docker images | grep -E '(n8n|openwebui|postgres|redis)'
echo ""

echo "[4/6] 启动 CareTrack 服务..."
docker compose up -d
echo "✓ CareTrack 服务启动完成"
echo ""

echo "[5/6] 检查服务状态..."
docker ps
echo ""

echo "[6/6] 验证服务..."
sleep 5
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "=========================================="
echo "  部署完成！"
echo "=========================================="
echo ""
echo "访问地址："
echo "  - n8n 工作流: http://192.168.100.120:5678"
echo "  - OpenWebUI: http://192.168.100.120:3000"
echo "  - Portainer: https://192.168.100.120:9443"
echo ""

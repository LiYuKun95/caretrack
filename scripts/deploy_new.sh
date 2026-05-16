#!/bin/bash
# CareTrack 自动部署脚本

LOG_FILE=~/deploy.log

echo "========================================"  | tee -a $LOG_FILE
echo "  CareTrack 自动部署脚本"  | tee -a $LOG_FILE
echo "  开始时间: $(date)"  | tee -a $LOG_FILE
echo "========================================"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

cd ~

echo "[1/5] 创建数据目录..."  | tee -a $LOG_FILE
mkdir -p ~/data/postgres ~/data/redis ~/data/n8n ~/data/openwebui
echo "✓ 数据目录创建完成"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "[2/5] 拉取 PostgreSQL 镜像..."  | tee -a $LOG_FILE
docker pull postgres:15-alpine 2>&1 | tee -a $LOG_FILE
echo "✓ PostgreSQL 拉取完成"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "[3/5] 拉取 Redis 镜像..."  | tee -a $LOG_FILE
docker pull redis:7-alpine 2>&1 | tee -a $LOG_FILE
echo "✓ Redis 拉取完成"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "[4/5] 拉取 n8n 镜像..."  | tee -a $LOG_FILE
docker pull n8nio/n8n:latest 2>&1 | tee -a $LOG_FILE
echo "✓ n8n 拉取完成"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "[5/5] 拉取 OpenWebUI 镜像..."  | tee -a $LOG_FILE
docker pull ghcr.io/open-webui/open-webui:main 2>&1 | tee -a $LOG_FILE
echo "✓ OpenWebUI 拉取完成"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "========================================"  | tee -a $LOG_FILE
echo "  所有镜像拉取完成"  | tee -a $LOG_FILE
echo "========================================"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "验证镜像..."  | tee -a $LOG_FILE
docker images | grep -E '(postgres|redis|n8n|openwebui)' | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "启动 CareTrack 服务..."  | tee -a $LOG_FILE
docker compose up -d 2>&1 | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

sleep 10

echo "服务状态:"  | tee -a $LOG_FILE
docker ps | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE

echo "========================================"  | tee -a $LOG_FILE
echo "  部署完成！"  | tee -a $LOG_FILE
echo "  结束时间: $(date)"  | tee -a $LOG_FILE
echo "========================================"  | tee -a $LOG_FILE
echo ""  | tee -a $LOG_FILE
echo "访问地址："  | tee -a $LOG_FILE
echo "  - n8n: http://192.168.100.145:5678"  | tee -a $LOG_FILE
echo "  - OpenWebUI: http://192.168.100.145:3000"  | tee -a $LOG_FILE

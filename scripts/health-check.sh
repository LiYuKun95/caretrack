#!/bin/bash
# CareTrack 服务健康检查脚本

echo "=== CareTrack 服务健康检查 ==="
echo ""

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装"
    exit 1
else
    echo "✅ Docker 已安装"
fi

# 检查 Docker Compose
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose 未安装"
    exit 1
else
    echo "✅ Docker Compose 已安装"
fi

echo ""
echo "=== 检查环境变量 ==="

if [ ! -f .env ]; then
    echo "⚠️  未找到 .env 文件，正在从 .env.example 创建..."
    cp .env.example .env
    echo "✅ 已创建 .env 文件"
else
    echo "✅ .env 文件存在"
fi

echo ""
echo "=== 检查数据目录 ==="

mkdir -p data/postgres
mkdir -p data/redis
mkdir -p data/openwebui
mkdir -p data/n8n

echo "✅ 数据目录已创建"

echo ""
echo "健康检查完成！"
echo "运行 'docker-compose up -d' 来启动服务"

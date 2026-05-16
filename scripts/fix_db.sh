#!/bin/bash

# 修复PostgreSQL密码并重启OpenWebUI

echo "1. 正在修改数据库密码..."
docker exec -u postgres caretrack-postgres psql -c "ALTER USER caretrack WITH PASSWORD 'caretrack';"

echo ""
echo "2. 正在重启OpenWebUI..."
docker restart caretrack-openwebui

echo ""
echo "3. 等待30秒..."
sleep 30

echo ""
echo "4. 检查容器状态..."
docker ps

echo ""
echo "5. 查看OpenWebUI最新日志..."
docker logs --tail 30 caretrack-openwebui

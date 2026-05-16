@echo off
REM CareTrack 服务健康检查脚本 (Windows 版本)

echo === CareTrack 服务健康检查 ===
echo.

REM 检查 Docker
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker 未安装
    exit /b 1
) else (
    echo ✅ Docker 已安装
)

REM 检查 Docker Compose
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    docker compose version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Docker Compose 未安装
        exit /b 1
    )
)
echo ✅ Docker Compose 已安装

echo.
echo === 检查环境变量 ===

if not exist .env (
    echo ⚠️  未找到 .env 文件，正在从 .env.example 创建...
    copy .env.example .env
    echo ✅ 已创建 .env 文件
) else (
    echo ✅ .env 文件存在
)

echo.
echo === 检查数据目录 ===

if not exist data\postgres mkdir data\postgres
if not exist data\redis mkdir data\redis
if not exist data\openwebui mkdir data\openwebui
if not exist data\n8n mkdir data\n8n

echo ✅ 数据目录已创建

echo.
echo 健康检查完成！
echo 运行 'docker-compose up -d' 来启动服务

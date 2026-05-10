#!/bin/bash

echo "============================================"
echo "  教育活�动跟踪系统 - 快速启动"
echo "============================================"
echo ""

echo "[1/3] 检查Python版本..."
python3 --version
if [ $? -ne 0 ]; then
    echo "错误: 未找到Python，请先安装 Python 3.10 或更高版本"
    read -p "按 Enter 键退出..."
    exit 1
fi

echo ""
echo "[2/3] 安装依赖..."
pip3 install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "错误: 依赖安装失败"
    read -p "按 Enter 键退出..."
    exit 1
fi

echo ""
echo "[3/3] 启动服务..."
echo ""
echo "系统将在 http://127.0.0.1:8000 启动"
echo "按 Ctrl+C 停止服务"
echo ""

python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000

read -p "按 Enter 键退出..."

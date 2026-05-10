@echo off
chcp 65001 >nul
echo ============================================
echo   教育活�动跟踪系统 - 快速启动
echo ============================================
echo.

echo [1/3] 检查Python版本...
python --version
if errorlevel 1 (
    echo 错误: 未找到Python，请先安装 Python 3.10 或更高版本
    pause
    exit /b 1
)

echo.
echo [2/3] 安装依赖...
pip install -r requirements.txt
if errorlevel 1 (
    echo 错误: 依赖安装失败
    pause
    exit /b 1
)

echo.
echo [3/3] 启动服务...
echo.
echo 系统将在 http://127.0.0.1:8000 启动
echo 按 Ctrl+C 停止服务
echo.
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

pause

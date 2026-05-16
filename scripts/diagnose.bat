@echo off
chcp 65001 >nul
echo ========================================
echo   CareTrack 服务器诊断工具
echo ========================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999

echo [诊断 1] 测试服务器连通性...
ping -n 3 %SERVER% >nul
if %errorlevel% equ 0 (
    echo ✓ 服务器可达
) else (
    echo ✗ 服务器不可达
    echo.
    echo 可能原因:
    echo   1. 服务器已关机
    echo   2. 网络连接断开
    echo   3. 防火墙阻止了 ICMP
    echo.
    echo 解决方案:
    echo   1. 检查服务器是否开机
    echo   2. 检查网络连接
    echo   3. 检查防火墙设置
    pause
    exit /b 1
)

echo.
echo [诊断 2] 测试 SSH 端口 (22)...
echo -267^<=EGHZco | cmd /c "ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 %USER%@%SERVER% echo SSH_OK" | findstr SSH_OK >nul
if %errorlevel% equ 0 (
    echo ✓ SSH 服务正常
) else (
    echo ✗ SSH 服务可能有问题
    echo.
    echo 可能原因:
    echo   1. SSH 服务未运行
    echo   2. 密码错误
    echo   3. SSH 配置问题
    echo.
    echo 解决方案:
    echo   1. 在服务器上运行: sudo systemctl status sshd
    echo   2. 确认密码是否正确
)

echo.
echo [诊断 3] 测试 OpenWebUI 端口 (3000)...
powershell -Command "Test-NetConnection -ComputerName %SERVER% -Port 3000 -InformationLevel Quiet" >nul
if %errorlevel% equ 0 (
    echo ✓ OpenWebUI 端口开放
) else (
    echo ✗ OpenWebUI 端口未开放
    echo.
    echo 可能原因:
    echo   1. Docker 容器未运行
    echo   2. 防火墙阻止了端口
    echo   3. 服务未启动
    echo.
    echo 解决方案:
    echo   1. SSH 连接到服务器后运行: docker ps -a
    echo   2. 检查容器状态
    echo   3. 重启容器: docker compose restart
)

echo.
echo [诊断 4] 测试 n8n 端口 (5678)...
powershell -Command "Test-NetConnection -ComputerName %SERVER% -Port 5678 -InformationLevel Quiet" >nul
if %errorlevel% equ 0 (
    echo ✓ n8n 端口开放
) else (
    echo ✗ n8n 端口未开放
    echo.
    echo 可能原因:
    echo   1. n8n 容器未运行
    echo   2. 防火墙阻止了端口
    echo   3. 配置问题
    echo.
    echo 解决方案:
    echo   1. SSH 连接到服务器后运行: docker ps -a
    echo   2. 检查 caretrack-n8n 容器状态
    echo   3. 查看日志: docker logs caretrack-n8n
)

echo.
echo ========================================
echo   诊断完成
echo ========================================
echo.
echo 如果需要重新部署，请:
echo 1. SSH 连接到服务器: ssh %USER%@%SERVER%
echo 2. 进入项目目录: cd ~/caretrack
echo 3. 启动服务: docker compose up -d
echo.
pause

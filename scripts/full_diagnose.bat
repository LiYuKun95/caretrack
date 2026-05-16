@echo off
chcp 65001 >nul
title CareTrack 全面诊断 v1.0
color 0A
echo ================================================================================
echo                        CareTrack 全面系统诊断
echo ================================================================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999
set PASS=-267^<=EGHZco
set LOCAL_IP=192.168.100.130

echo [诊断 1] 本地网络信息
echo ================================================================================
echo 本地IP地址: %LOCAL_IP%
echo 目标服务器: %SERVER%
echo.
ipconfig | findstr "IPv4"
echo.

echo [诊断 2] 服务器连通性测试
echo ================================================================================
ping -n 4 %SERVER%
if %errorlevel% equ 0 (
    echo [OK] 服务器网络可达
) else (
    echo [FAIL] 服务器网络不可达！
    echo 可能原因:
    echo   1. 服务器未开机
    echo   2. 网络连接断开
    echo   3. 防火墙阻止了ICMP
    goto ERROR_EXIT
)
echo.

echo [诊断 3] 所有端口连通性检查
echo ================================================================================
echo 正在检查常见服务端口...
echo.
echo  端口 22 (SSH)   - 远程登录端口
echo  端口 3000       - OpenWebUI
echo  端口 5678       - n8n
echo  端口 5433       - PostgreSQL
echo  端口 6380       - Redis
echo.

for %%p in (22 3000 5678 5433 6380) do (
    echo 正在检查端口 %%p ...
    powershell -Command "if (Test-NetConnection -ComputerName %SERVER% -Port %%p -InformationLevel Quiet -WarningAction SilentlyContinue) {Write-Host '  端口 %%p - [OK]' -ForegroundColor Green} else {Write-Host '  端口 %%p - [FAIL]' -ForegroundColor Red}"
)
echo.

echo [诊断 4] 测试浏览器直接访问
echo ================================================================================
echo 正在测试通过浏览器访问...
echo.
echo 尝试打开 OpenWebUI 页面...
start "" "http://%SERVER%:3000"
echo 尝试打开 n8n 页面...
start "" "http://%SERVER%:5678"
echo.

echo [诊断 5] DNS解析和ARP检查
echo ================================================================================
echo 检查ARP表...
arp -a | findstr "%SERVER%"
if %errorlevel% equ 0 (
    echo [OK] 服务器ARP记录存在
) else (
    echo [WARN] 服务器ARP记录不存在（可能刚重启网络）
)
echo.

echo [诊断 6] 测试Windows防火墙
echo ================================================================================
echo 检查本地防火墙状态...
netsh advfirewall show allprofiles state
echo.

echo ================================================================================
echo                  本地诊断完成 - 准备连接服务器
echo ================================================================================
echo.
echo 正在连接到服务器进行远程诊断...
echo.

REM 执行远程诊断
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% bash -s" < "%~dp0server_diagnose.sh"
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] SSH连接失败，请检查:
    echo   1. 用户名和密码是否正确
    echo   2. 服务器SSH服务是否运行
    goto ERROR_EXIT
)

echo.
echo ================================================================================
echo                            诊断完成
echo ================================================================================
echo.
echo 可能的问题总结:
echo.
echo 问题 1: 端口 3000/5678 未开放
echo   解决方案: 检查服务器防火墙或docker-compose.yml配置
echo.
echo 问题 2: Docker端口绑定问题
echo   解决方案: 确保端口绑定到 0.0.0.0
echo.
echo 问题 3: 容器没有正确启动
echo   解决方案: 检查docker logs
echo.
goto :EOF

:ERROR_EXIT
echo.
echo ================================================================================
echo                            诊断失败
echo ================================================================================
echo.
:EOF
pause

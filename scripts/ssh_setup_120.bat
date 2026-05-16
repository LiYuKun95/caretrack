@echo off
REM SSH 免密访问配置脚本
REM 目标: 192.168.100.120
REM 用户: liyukun1999

echo ==========================================
echo   SSH 免密访问配置
echo ==========================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999

REM 读取公钥
set PUBKEY=
for /f "delims=" %%i in ('type "%USERPROFILE%\.ssh\id_ed25519.pub"') do set PUBKEY=%%i

echo 配置 SSH 免密访问到 %USER%@%SERVER%...
echo.

REM 尝试连接并添加公钥
echo 正在复制公钥到远程服务器...
echo 需要输入密码: 123456

ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL %USER%@%SERVER% "mkdir -p .ssh && chmod 700 .ssh && echo %PUBKEY% >> .ssh/authorized_keys && chmod 600 .ssh/authorized_keys"

if %errorlevel% equ 0 (
    echo.
    echo ✓ 公钥已成功复制!
    echo.
    echo 测试免密连接...
    ssh -o StrictHostKeyChecking=no %USER%@%SERVER% "hostname && whoami"
) else (
    echo.
    echo ✗ 配置失败，请手动复制公钥
)

echo.
echo ==========================================
echo 配置完成！
echo 测试命令: ssh %USER%@%SERVER%
echo ==========================================
pause

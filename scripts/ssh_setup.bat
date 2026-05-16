@echo off
REM CareTrack SSH 免密配置脚本
REM 使用方法：双击运行此脚本

echo ========================================
echo   CareTrack SSH 免密配置工具
echo ========================================
echo.

REM 获取公钥
echo [步骤 1/2] 获取本地 SSH 公钥...
for /f "delims=" %%i in ('type "%USERPROFILE%\.ssh\id_ed25519.pub"') do set PUBKEY=%%i
echo 公钥: %PUBKEY%
echo.

REM 在服务器创建目录和文件
echo [步骤 2/2] 配置服务器...
echo.
echo 请在下方输入服务器密码: xsb654321
echo.
echo 需要手动复制以下命令到服务器终端执行:
echo.
echo ========================================
echo mkdir -p ^~/^ .ssh
echo echo %PUBKEY% ^>^> ^~/^ .ssh/authorized_keys
echo chmod 600 ^~/^ .ssh/authorized_keys
echo cat ^~/^ .ssh/authorized_keys
echo ========================================
echo.
echo 或者复制此完整命令:
echo.
echo mkdir -p ~/.ssh && echo %PUBKEY% ^>^> ~/.ssh/authorized_keys ^&^& chmod 600 ~/.ssh/authorized_keys
echo.
echo ========================================
echo 配置完成后，按任意键测试连接...
echo ========================================
pause > nul

REM 测试连接
ssh -o StrictHostKeyChecking=no xsb-user@100.112.67.31 "echo SSH 免密登录成功！ && whoami && uname -a"

echo.
echo 按任意键退出...
pause > nul

@echo off
chcp 65001 >nul
title CareTrack 一键诊断与修复
color 0B

echo.
echo ================================================================================
echo                    CareTrack 一键诊断与修复系统
echo ================================================================================
echo.

set SERVER=192.168.100.120
set USER=liyukun1999
set PASS=-267^<=EGHZco
set SCRIPT_DIR=%~dp0

echo [信息] 正在准备诊断和修复...
echo.
echo 步骤 1/4: 上传诊断脚本到服务器
echo --------------------------------------------------------------------------------
(
echo #!/bin/bash
echo cd /tmp
echo cat ^> /tmp/server_diagnose.sh ^<^< 'ENDOFFILE'
type "%SCRIPT_DIR%server_diagnose.sh"
echo ENDOFFILE
echo chmod +x /tmp/server_diagnose.sh
) > "%TEMP%\upload_diag.sh"

echo %PASS% | cmd /c "scp -o StrictHostKeyChecking=no \"%SCRIPT_DIR%server_diagnose.sh\" %USER%@%SERVER%:/tmp/"
if %errorlevel% neq 0 (
    echo [错误] SCP上传失败，尝试其他方法...
    echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cat > /tmp/server_diagnose.sh" < "%SCRIPT_DIR%server_diagnose.sh"
)
echo.
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% chmod +x /tmp/server_diagnose.sh"

echo.
echo 步骤 2/4: 上传修复脚本到服务器
echo --------------------------------------------------------------------------------
echo %PASS% | cmd /c "scp -o StrictHostKeyChecking=no \"%SCRIPT_DIR%full_fix.sh\" %USER%@%SERVER%:/tmp/"
if %errorlevel% neq 0 (
    echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% cat > /tmp/full_fix.sh" < "%SCRIPT_DIR%full_fix.sh"
)
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% chmod +x /tmp/full_fix.sh"

echo.
echo 步骤 3/4: 运行服务器端诊断
echo --------------------------------------------------------------------------------
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% /tmp/server_diagnose.sh"

echo.
echo 步骤 4/4: 执行完整修复
echo --------------------------------------------------------------------------------
echo.
choice /C YN /M "是否执行完整修复？这将重启所有容器并重新配置"
if errorlevel 2 (
    echo.
    echo 用户取消修复。
    goto END
)

echo.
echo 正在执行完整修复...
echo 请稍候，这可能需要几分钟...
echo.
echo %PASS% | cmd /c "ssh -o StrictHostKeyChecking=no %USER%@%SERVER% /tmp/full_fix.sh"

echo.
echo ================================================================================
echo                               所有操作完成!
echo ================================================================================
echo.
echo 现在请尝试访问:
echo   OpenWebUI: http://%SERVER%:3000
echo   n8n:       http://%SERVER%:5678
echo.
echo 如果仍然无法访问，请检查:
echo   1. 服务器本地浏览器访问是否正常
echo   2. 物理网络连接
echo   3. 浏览器控制台错误信息
echo.

:END
pause

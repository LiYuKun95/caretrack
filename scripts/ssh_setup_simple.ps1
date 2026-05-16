# CareTrack SSH 免密配置脚本
# 使用方法：在 PowerShell 中运行此脚本

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CareTrack SSH 免密配置工具" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 步骤 1: 获取公钥
Write-Host "[步骤 1]" -ForegroundColor Yellow
Write-Host "获取本地 SSH 公钥..."
$pubkey = Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub"
Write-Host "公钥: $pubkey" -ForegroundColor Green
Write-Host ""

# 步骤 2: 生成服务器命令
Write-Host "[步骤 2]" -ForegroundColor Yellow
Write-Host "生成的服务器命令：" -ForegroundColor Green
$cmd = "mkdir -p ~/.ssh && echo '$pubkey' >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys && echo '配置成功' && cat ~/.ssh/authorized_keys"
Write-Host $cmd -ForegroundColor Cyan
Write-Host ""

# 步骤 3: 复制命令到剪贴板
$cmd | clip.exe
Write-Host "[✓] 命令已复制到剪贴板" -ForegroundColor Green
Write-Host ""

# 步骤 4: 打开服务器连接
Write-Host "[步骤 3]" -ForegroundColor Yellow
Write-Host "正在连接到 xsb-server..." -ForegroundColor Green
Write-Host "请在服务器终端粘贴命令并按回车" -ForegroundColor Yellow
Write-Host "提示：密码是 xsb654321" -ForegroundColor Yellow
Write-Host ""

# 打开 SSH 连接
Start-Process "ssh" -ArgumentList "-o StrictHostKeyChecking=no xsb-user@100.112.67.31"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "操作说明：" -ForegroundColor Cyan
Write-Host "1. 服务器终端已打开" -ForegroundColor White
Write-Host "2. 输入密码: xsb654321" -ForegroundColor White
Write-Host "3. 按 Ctrl+V 粘贴命令并回车" -ForegroundColor White
Write-Host "4. 配置成功后测试免密连接" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan

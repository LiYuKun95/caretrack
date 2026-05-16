# CareTrack SSH 自动配置脚本
# 运行此脚本自动配置免密登录

Write-Host "=== CareTrack SSH 免密配置工具 ===" -ForegroundColor Cyan
Write-Host ""

# 获取公钥
Write-Host "[1/3] 获取本地 SSH 公钥..." -ForegroundColor Yellow
$pubkey = Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub"
Write-Host "公钥: $pubkey" -ForegroundColor Green
Write-Host ""

# 配置服务器
Write-Host "[2/3] 配置 xsb-server 服务器..." -ForegroundColor Yellow
Write-Host "请在 xsb-server 服务器终端执行以下命令：" -ForegroundColor Cyan
Write-Host ""

# 创建命令
$serverCmd = @"
mkdir -p ~/.ssh
echo '$pubkey' >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/authorized_keys
"@

Write-Host "=== 在服务器执行的命令 ===" -ForegroundColor Green
Write-Host $serverCmd
Write-Host "=== 命令结束 ===" -ForegroundColor Green
Write-Host ""

# 尝试自动执行
Write-Host "[3/3] 尝试自动配置..." -ForegroundColor Yellow

# 由于 Windows SSH 不支持密码自动化，提供两种方案
Write-Host ""
Write-Host "方案 A: 如果你能访问服务器终端" -ForegroundColor Cyan
Write-Host "  → 复制上方命令在服务器执行" -ForegroundColor Gray
Write-Host ""
Write-Host "方案 B: 使用 SSH ProxyJump（如果有可用的跳板机）" -ForegroundColor Cyan
Write-Host "  → 配置 ~/.ssh/config 使用跳板机" -ForegroundColor Gray
Write-Host ""

# 测试连接
Write-Host "配置完成后测试连接..." -ForegroundColor Yellow
ssh -o ConnectTimeout=5 -o StrictHostKeyChecking=no xsb-user@100.112.67.31 "echo '✓ SSH 免密登录成功！' && whoami" 2>&1


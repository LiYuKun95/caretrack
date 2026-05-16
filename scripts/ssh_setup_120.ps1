# SSH 快速设置脚本
# 目标服务器: 192.168.100.120
# 用户名: liyukun1999
# 密码: 123456 (请确认密码)

$Server = "192.168.100.120"
$Username = "liyukun1999"
$Password = "123456"
$SSHKey = "~/.ssh/id_ed25519"

Write-Host "==================================="
Write-Host "SSH 免密访问配置脚本"
Write-Host "==================================="
Write-Host ""

# 1. 测试 SSH 连接
Write-Host "1. 测试 SSH 连接..."
$testResult = ssh -o ConnectTimeout=10 -o StrictHostKeyChecking=no -o BatchMode=yes $Username@$Server "echo success" 2>&1

if ($testResult -match "success") {
    Write-Host "✓ SSH 连接成功（密钥认证）" -ForegroundColor Green
} else {
    Write-Host "✗ 需要配置密码认证..." -ForegroundColor Yellow
    
    # 2. 读取公钥
    Write-Host "2. 读取公钥..."
    $pubKey = Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub" -Raw
    Write-Host "公钥内容: $pubKey"
    
    # 3. 尝试通过 SSH 命令创建授权文件
    Write-Host "3. 复制公钥到远程服务器..."
    
    # 使用批处理文件方式
    $batchScript = @"
echo $Password | ssh -o StrictHostKeyChecking=no $Username@$Server "mkdir -p ~/.ssh && chmod 700 ~/.ssh && echo '$pubKey' >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
"@
    
    Write-Host "执行: $batchScript"
    Invoke-Expression $batchScript
    
    # 4. 测试免密连接
    Write-Host "4. 测试免密连接..."
    $result = ssh -o ConnectTimeout=10 -o StrictHostKeyChecking=no -o BatchMode=yes $Username@$Server "hostname && whoami && echo 'SSH 免密访问配置成功!'"
    
    if ($result) {
        Write-Host $result
        Write-Host ""
        Write-Host "✓ SSH 免密访问配置成功!" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "==================================="
Write-Host "测试命令: ssh $Username@$Server"
Write-Host "==================================="

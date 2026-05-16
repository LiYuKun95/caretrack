$pubkey = Get-Content "$env:USERPROFILE\.ssh\id_ed25519.pub"
$cmd = "mkdir -p ~/.ssh && echo '$pubkey' >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
$cmd | clip.exe
Write-Host "命令已复制到剪贴板：$cmd"
Write-Host ""
Write-Host "请在 xsb-server 服务器终端执行以下操作："
Write-Host "1. 输入密码: xsb654321"
Write-Host "2. 粘贴命令并回车"
Write-Host ""
Write-Host "按回车键打开服务器 SSH 连接..."
Read-Host
ssh -o StrictHostKeyChecking=no xsb-user@100.112.67.31

#!/bin/bash
# CareTrack 服务器全面诊断脚本

clear
echo "================================================================================"
echo "                   CareTrack 服务器全面诊断 v1.0"
echo "================================================================================"
echo ""
echo "服务器信息:"
echo "  主机名: $(hostname)"
echo "  操作系统: $(cat /etc/os-release | grep PRETTY_NAME | cut -d'"' -f2 2>/dev/null || uname -s)"
echo "  当前时间: $(date)"
echo "  本地IP: $(ip -4 addr show scope global | grep inet | awk '{print $2}' | head -n1)"
echo ""

echo "================================================================================"
echo "[诊断 1] 网络配置检查"
echo "================================================================================"
echo ""
echo "IP地址:"
ip -4 addr show | grep inet
echo ""
echo "路由表:"
ip route show
echo ""
echo "网络接口状态:"
ip link show
echo ""

echo "================================================================================"
echo "[诊断 2] 系统资源检查"
echo "================================================================================"
echo ""
echo "CPU使用率:"
top -bn1 | head -5
echo ""
echo "内存使用:"
free -h
echo ""
echo "磁盘空间:"
df -h
echo ""
echo "Docker状态:"
if systemctl is-active --quiet docker; then
    echo "  Docker服务: [OK] 运行中"
else
    echo "  Docker服务: [FAIL] 未运行"
fi
echo ""

echo "================================================================================"
echo "[诊断 3] Docker容器检查"
echo "================================================================================"
echo ""
echo "所有Docker容器:"
docker ps -a --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""
echo "正在运行的容器:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "================================================================================"
echo "[诊断 4] CareTrack项目检查"
echo "================================================================================"
echo ""
PROJECT_DIR="$HOME/caretrack"
if [ -d "$PROJECT_DIR" ]; then
    echo "项目目录: $PROJECT_DIR"
    cd "$PROJECT_DIR"
    echo ""
    echo "目录内容:"
    ls -la
    echo ""
    echo "docker-compose.yml 内容:"
    cat docker-compose.yml 2>/dev/null || echo "[WARN] docker-compose.yml 文件不存在!"
else
    echo "[WARN] $PROJECT_DIR 目录不存在!"
fi
echo ""

echo "================================================================================"
echo "[诊断 5] 容器详细信息"
echo "================================================================================"
echo ""
CONTAINERS=("caretrack-postgres" "caretrack-redis" "caretrack-openwebui" "caretrack-n8n")

for container in "${CONTAINERS[@]}"; do
    echo "--- 检查容器: $container ---"
    if docker ps -a --format '{{.Names}}' | grep -q "^${container}$"; then
        echo "  状态: $(docker inspect -f '{{.State.Status}}' $container)"
        echo "  端口绑定:"
        docker inspect -f '{{range $p, $conf := .NetworkSettings.Ports}}  {{$p}} -> {{range $conf}}{{.HostIp}}:{{.HostPort}} {{end}}{{"\n"}}{{end}}' $container
        echo "  网络模式: $(docker inspect -f '{{.HostConfig.NetworkMode}}' $container)"
        echo "  日志 (最后20行):"
        docker logs $container --tail 20 2>&1
    else
        echo "  容器不存在!"
    fi
    echo ""
done

echo "================================================================================"
echo "[诊断 6] 端口监听检查"
echo "================================================================================"
echo ""
echo "系统监听端口:"
if command -v netstat &>/dev/null; then
    sudo netstat -tlnp
elif command -v ss &>/dev/null; then
    ss -tlnp
else
    echo "[WARN] netstat或ss命令不可用"
fi
echo ""
echo "检查关键端口 (3000, 5678, 5433, 6380):"
for port in 3000 5678 5433 6380; do
    if ss -tuln 2>/dev/null | grep -q ":$port " || netstat -tuln 2>/dev/null | grep -q ":$port "; then
        echo "  端口 $port: [LISTENING]"
    else
        echo "  端口 $port: [NOT LISTENING]"
    fi
done
echo ""

echo "================================================================================"
echo "[诊断 7] 防火墙检查"
echo "================================================================================"
echo ""
echo "检查 firewalld:"
if command -v firewall-cmd &>/dev/null; then
    if sudo firewall-cmd --state >/dev/null 2>&1; then
        echo "  firewalld: [RUNNING]"
        sudo firewall-cmd --list-all
    else
        echo "  firewalld: [NOT RUNNING]"
    fi
else
    echo "  firewalld: [NOT INSTALLED]"
fi
echo ""
echo "检查 ufw:"
if command -v ufw &>/dev/null; then
    sudo ufw status verbose
else
    echo "  ufw: [NOT INSTALLED]"
fi
echo ""
echo "检查 iptables:"
echo "  当前规则:"
sudo iptables -L -n -v 2>/dev/null | head -20
echo ""

echo "================================================================================"
echo "[诊断 8] Docker网络检查"
echo "================================================================================"
echo ""
echo "Docker网络列表:"
docker network ls
echo ""
echo "CareTrack网络详情:"
if docker network ls --format '{{.Name}}' | grep -q "caretrack"; then
    docker network inspect caretrack-network 2>/dev/null || docker network ls
else
    echo "  [WARN] caretrack-network 不存在"
fi
echo ""

echo "================================================================================"
echo "[诊断 9] 本地访问测试"
echo "================================================================================"
echo ""
echo "测试本地访问 OpenWebUI (localhost:3000):"
if command -v curl &>/dev/null; then
    curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 2>/dev/null || echo "  [FAIL] 无法连接"
    echo ""
    echo "测试本地访问 n8n (localhost:5678):"
    curl -s -o /dev/null -w "%{http_code}" http://localhost:5678 2>/dev/null || echo "  [FAIL] 无法连接"
else
    echo "  [WARN] curl 未安装"
fi
echo ""

echo "================================================================================"
echo "[诊断 10] Docker Compose状态"
echo "================================================================================"
echo ""
if [ -d "$PROJECT_DIR" ] && [ -f "$PROJECT_DIR/docker-compose.yml" ]; then
    cd "$PROJECT_DIR"
    echo "docker compose ps 输出:"
    docker compose ps
    echo ""
    echo "docker compose config 输出:"
    docker compose config
fi
echo ""

echo "================================================================================"
echo "                         诊断完成 - 总结"
echo "================================================================================"
echo ""
echo "快速修复命令:"
echo ""
echo "1. 如果容器没运行:"
echo "   cd $PROJECT_DIR"
echo "   docker compose up -d"
echo ""
echo "2. 如果端口绑定问题:"
echo "   编辑 docker-compose.yml，将端口改为 0.0.0.0:5678:5678 格式"
echo ""
echo "3. 如果防火墙阻止:"
echo "   sudo firewall-cmd --permanent --add-port=3000/tcp"
echo "   sudo firewall-cmd --permanent --add-port=5678/tcp"
echo "   sudo firewall-cmd --reload"
echo ""
echo "4. 查看详细日志:"
echo "   docker logs -f caretrack-n8n"
echo "   docker logs -f caretrack-openwebui"
echo ""
echo "5. 完全重建:"
echo "   docker compose down -v"
echo "   docker compose up -d --build"
echo ""
echo "================================================================================"

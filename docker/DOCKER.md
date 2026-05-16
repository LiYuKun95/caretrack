
# Docker 部署指南 | Docker Deployment Guide

---

## 前置条件 | Prerequisites

- Docker 20.10+
- Docker Compose 2.0+

---

## 快速开始 | Quick Start

### 1. 克隆项目 | Clone the Repository

```bash
git clone https://github.com/LiYuKun95/caretrack.git
cd caretrack
```

### 2. 配置环境变量 | Configure Environment Variables

复制示例配置文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，根据需要修改配置。

### 3. 启动服务 | Start Services

```bash
docker-compose up -d
```

### 4. 访问服务 | Access Services

- OpenWebUI: http://localhost:3000
- n8n: http://localhost:5678
- PostgreSQL: localhost:5432

---

## 服务说明 | Services

### PostgreSQL
- **端口**: 5432
- **用途**: 主数据库
- **数据持久化**: `./data/postgres`

### Redis
- **端口**: 6379
- **用途**: 缓存和消息队列
- **数据持久化**: `./data/redis`

### OpenWebUI
- **端口**: 3000
- **用途**: Web 界面
- **依赖**: PostgreSQL

### n8n
- **端口**: 5678
- **用途**: 工作流引擎
- **数据持久化**: `./data/n8n`

### Ollama (可选)
- **端口**: 11434
- **用途**: 本地 LLM 服务
- **数据持久化**: `./data/ollama`

---

## 配置说明 | Configuration

### 环境变量 | Environment Variables

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| POSTGRES_USER | PostgreSQL 用户名 | caretrack |
| POSTGRES_PASSWORD | PostgreSQL 密码 | caretrack |
| POSTGRES_DB | PostgreSQL 数据库名 | caretrack |
| N8N_HOST | n8n 主机 | localhost |
| N8N_PORT | n8n 端口 | 5678 |

---

## 数据持久化 | Data Persistence

所有数据存储在 `./data/` 目录下：

```
data/
├── postgres/   # PostgreSQL 数据
├── redis/      # Redis 数据
├── n8n/        # n8n 数据
└── ollama/     # Ollama 数据 (可选)
```

---

## 常用命令 | Common Commands

### 查看日志 | View Logs

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f postgres
```

### 停止服务 | Stop Services

```bash
docker-compose stop
```

### 启动服务 | Start Services

```bash
docker-compose start
```

### 重启服务 | Restart Services

```bash
docker-compose restart
```

### 删除服务 | Remove Services

```bash
# 删除容器，保留数据
docker-compose down

# 删除容器和数据
docker-compose down -v
```

---

## 升级 | Upgrades

```bash
# 拉取最新镜像
docker-compose pull

# 重启服务
docker-compose up -d
```

---

## 故障排查 | Troubleshooting

### 端口被占用 | Port Already in Use

修改 `docker-compose.yml` 中的端口映射。

### 数据目录权限问题 | Permission Issues

确保 `./data/` 目录有正确的权限。

### 服务无法启动 | Service Won't Start

查看日志以获取详细错误信息：

```bash
docker-compose logs &lt;service-name&gt;
```


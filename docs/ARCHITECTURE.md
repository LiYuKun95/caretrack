
# 系统架构 | Architecture

---

## 整体架构 | Overall Architecture

CareTrack 采用模块化、可扩展的架构设计，以下是系统的整体结构：

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Client Layer                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │
│  │   Web UI     │  │  WeChat Bot  │  │   Mobile     │  │   API 端    │ │
│  │ (OpenWebUI)  │  │  (Wechaty)   │  │     App      │  │   调用      │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                             API Gateway                                 │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
            ┌───────────────────────┼───────────────────────┐
            ▼                       ▼                       ▼
┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│    Modules Layer     │  │   Workflow Layer     │  │     AI Layer         │
├──────────────────────┤  ├──────────────────────┤  ├──────────────────────┤
│  /modules/wechat     │  │  n8n Workflow Engine │  │  LLM Integration     │
│  /modules/ai         │  │  Task Orchestration  │  │  AI Agents           │
│  /modules/workflow   │  │  Automation Flows    │  │  Analytics Engine    │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘
            │                       │                       │
            └───────────────────────┼───────────────────────┘
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                             Data Layer                                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐     │
│  │   PostgreSQL     │  │      Redis       │  │   Object Storage │     │
│  │   (Primary DB)   │  │   (Cache/Queue)  │  │   (Files/Assets) │     │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 目录结构 | Directory Structure

```
caretrack/
├── README.md
├── LICENSE
├── docker-compose.yml
├── docs/
│   ├── ROADMAP.md
│   ├── CONTRIBUTING.md
│   ├── ARCHITECTURE.md
│   ├── WECHAT.md
│   └── DOCKER.md
├── docker/
│   └── (Docker 相关配置)
└── modules/
    ├── wechat/
    │   └── (微信模块代码)
    ├── ai/
    │   └── (AI 模块代码)
    └── workflow/
        └── (工作流模块代码)
```

---

## 核心模块 | Core Modules

### 1. WeChat Module (/modules/wechat)
负责微信生态集成，包括：
- Wechaty 机器人
- 消息处理
- 家校沟通

### 2. AI Module (/modules/ai)
负责 AI 相关功能，包括：
- LLM 集成
- 智能分析
- AI Agent

### 3. Workflow Module (/modules/workflow)
负责工作流编排，包括：
- 自动化流程
- 任务调度
- n8n 集成

---

## 技术栈 | Tech Stack

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | OpenWebUI | Web 界面 |
| 工作流 | n8n | 自动化工作流引擎 |
| 数据库 | PostgreSQL | 主数据库 |
| 缓存/队列 | Redis | 缓存和消息队列 |
| AI | OpenAI / Ollama | LLM 服务 |
| 微信 | Wechaty | 微信机器人 |
| 部署 | Docker + Docker Compose | 容器化部署 |

---

## 设计原则 | Design Principles

1. **模块化 | Modular**：各功能模块独立，易于扩展和维护
2. **开源标准 | Open Standards**：遵循开源最佳实践
3. **可扩展 | Extensible**：架构支持未来功能扩展
4. **低成本 | Low Cost**：优先使用开源工具和免费服务
5. **长期主义 | Long-termism**：设计考虑长期可持续发展


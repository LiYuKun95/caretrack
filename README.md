
# CareTrack

<p align="center">
  <strong>长期成长支持系统 · Long-Term Growth Support System</strong>
</p>

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](http://makeapullrequest.com)
[![GitHub stars](https://img.shields.io/github/stars/LiYuKun95/caretrack?style=social)](https://github.com/LiYuKun95/caretrack/stargazers)

</div>

---

## 项目介绍 | Project Introduction

**中文**

CareTrack 是一个面向长期成长支持系统（Long-Term Growth Support System）的开源公益项目。我们的目标是利用 AI、自动化与开放技术，帮助特殊教育家庭、支持者、教师与长期照护场景，建立长期、低成本、可持续的支持基础设施。

**English**

CareTrack is an open-source public welfare project for Long-Term Growth Support Systems. Our goal is to leverage AI, automation, and open technologies to help special education families, supporters, teachers, and long-term care scenarios build long-term, low-cost, and sustainable support infrastructure.

---

## 项目愿景 | Vision

**中文**

- 让每一个需要长期照护和成长支持的家庭都能获得平等的技术支持
- 构建开放、协作、可持续的特殊教育与长期照护生态
- 用技术降低长期照护的门槛与成本

**English**

- Empower every family in need of long-term care and growth support with equal access to technology
- Build an open, collaborative, and sustainable ecosystem for special education and long-term care
- Reduce the barriers and costs of long-term care through technology

---

## 核心功能 | Core Features

### 🏠 家庭支持 | Family Support
- 成长数据追踪与记录
- 个性化支持计划管理
- 家庭资源库

### 🤖 AI 工作流 | AI Workflow
- 智能数据分析
- 自动化任务编排
- AI 辅助决策

### 📱 微信生态 | WeChat Ecosystem
- 便捷的家庭沟通渠道
- 家校协同平台
- 实时通知与提醒

### 🔧 开放基础设施 | Open Infrastructure
- 模块化设计
- 可扩展架构
- 开源标准化

---

## 技术架构 | Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        Web UI                          │
│                    (OpenWebUI)                         │
├─────────────────────────────────────────────────────────┤
│                    API Gateway                         │
├──────────────────────┬──────────────────────────────────┤
│   Modules            │   Workflows                      │
│  ┌────────────────┐  │  ┌───────────────────────────┐  │
│  │  /wechat       │  │  │  n8n Workflow Engine      │  │
│  │  /ai           │  │  └───────────────────────────┘  │
│  │  /workflow     │  │                                 │
│  └────────────────┘  │  ┌───────────────────────────┐  │
│                      │  │  AI Agent & LLM Integration│  │
├──────────────────────┴──────────────────────────────────┤
│                    Data Layer                          │
│              PostgreSQL + Redis                        │
└─────────────────────────────────────────────────────────┘
```

---

## Docker 部署 | Docker Deployment

### Quick Start

```bash
git clone https://github.com/LiYuKun95/caretrack.git
cd caretrack
docker-compose up -d
```

For detailed instructions, see [DOCKER.md](docker/DOCKER.md).

---

## 微信生态规划 | WeChat Ecosystem Plan

我们计划深度集成微信生态，包括：

- Wechaty 机器人接入
- 微信公众号/小程序
- 企业微信协同
- 家校沟通自动化

详细方案请参考 [WECHAT.md](docs/WECHAT.md)。

---

## Roadmap

### Phase 1: Foundation (Current)
- [x] 项目开源标准化
- [x] 基础架构设计
- [ ] Docker 部署方案
- [ ] 核心模块框架

### Phase 2: Core Features
- [ ] 成长数据追踪
- [ ] AI 工作流引擎
- [ ] 基础数据分析

### Phase 3: WeChat Integration
- [ ] Wechaty 机器人
- [ ] 家校协同平台
- [ ] 实时通知系统

### Phase 4: AI Enhancement
- [ ] LLM 集成
- [ ] 智能分析
- [ ] 个性化推荐

详细路线图请参考 [ROADMAP.md](docs/ROADMAP.md)。

---

## 社区参与 | Community Contribution

我们欢迎所有形式的贡献！无论是代码、文档、还是想法。

请参考 [CONTRIBUTING.md](docs/CONTRIBUTING.md) 了解如何参与。

---

## 开源协议 | License

MIT License - See [LICENSE](LICENSE) for details.

---

## 致谢 | Acknowledgments

感谢所有为这个项目做出贡献的人，以及所有在特殊教育和长期照护领域默默付出的人们。

---

<p align="center">
  <em>用爱和技术，让每一个生命都能绽放光彩</em>
</p>


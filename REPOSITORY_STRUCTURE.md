# CareTrack Repository Structure

## Project Repository Directory Tree

---

## Repository Root

```
caretrack/
|
├── .github/                      # GitHub configuration and community files
├── .vscode/                      # VSCode workspace settings
├── .gitignore                    # Git ignore patterns
├── LICENSE                       # AGPL-3.0 License
├── README.md                     # Project README (English)
├── README_zh.md                  # Project README (Chinese)
├── ROADMAP.md                    # Project roadmap
├── CONTRIBUTING.md               # Contribution guidelines
├── SECURITY.md                   # Security policy
├── CODE_OF_CONDUCT.md            # Community code of conduct
|
├── docs/                        # Project documentation
├── backend/                     # Backend application code
├── frontend/                    # Frontend application code
├── database/                    # Database schemas and migrations
├── docker/                     # Docker configuration files
├── scripts/                     # Utility and deployment scripts
└── tests/                      # Test suites
```

---

## 1. `.github/` - GitHub Configuration

**English**: GitHub workflows, issue templates, and pull request templates.

**中文**: GitHub 工作流、议题模板和拉取请求模板。

```
.github/
│
├── workflows/                   # GitHub Actions CI/CD workflows
│   ├── ci.yml                   # Continuous integration workflow
│   ├── cd.yml                   # Continuous deployment workflow
│   └── codeql-analysis.yml      # Code security analysis
│
├── ISSUE_TEMPLATE/               # Issue templates
│   ├── bug_report.md             # Bug report template
│   ├── feature_request.md        # Feature request template
│   └── question.md               # Question template
│
├── PULL_REQUEST_TEMPLATE.md      # Pull request template
└── FUNDING.yml                  # Funding and sponsorship links
```

---

## 2. `docs/` - Documentation

**English**: Comprehensive project documentation in multiple languages.

**中文**: 多语言的项目文档。

```
docs/
│
├── en/                         # English documentation
│   ├── index.md                # Documentation index
│   ├── getting-started.md       # Getting started guide
│   ├── installation.md         # Installation instructions
│   ├── configuration.md        # Configuration guide
│   ├── deployment.md          # Deployment documentation
│   ├── api-reference.md       # API documentation
│   ├── architecture.md         # System architecture
│   ├── data-model.md          # Data model documentation
│   ├── troubleshooting.md      # Troubleshooting guide
│   └── faq.md                 # Frequently asked questions
│
├── zh/                        # Chinese documentation
│   ├── index.md                # 文档索引
│   ├── getting-started.md       # 入门指南
│   ├── installation.md         # 安装说明
│   ├── configuration.md        # 配置指南
│   ├── deployment.md          # 部署文档
│   ├── api-reference.md       # API 参考文档
│   ├── architecture.md         # 系统架构
│   ├── data-model.md          # 数据模型文档
│   ├── troubleshooting.md      # 故障排除指南
│   └── faq.md                 # 常见问题
│
├── templates/                   # Documentation templates
│   ├── user-guide-template.md
│   └── api-doc-template.md
│
└── diagrams/                   # Architecture and flow diagrams
    ├── architecture-overview.svg
    ├── data-model-diagram.svg
    ├── workflow-diagrams/
    └── sequence-diagrams/
```

---

## 3. `backend/` - Backend Application

**English**: FastAPI-based backend application with business logic and API endpoints.

**中文**: 基于 FastAPI 的后端应用程序，包含业务逻辑和 API 端点。

```
backend/
│
├── app/                       # Main application package
│   ├── __init__.py           # Application initialization
│   ├── main.py               # FastAPI application entry point
│   ├── config.py             # Application configuration
│   ├── database.py            # Database connection and session
│   ├── models/               # SQLAlchemy ORM models
│   │   ├── __init__.py
│   │   ├── profile.py         # Profile model
│   │   ├── user.py            # User model
│   │   ├── role.py            # Role model
│   │   ├── daily_record.py     # Daily record model
│   │   ├── activity.py         # Activity model
│   │   ├── template.py         # Template model
│   │   ├── report.py           # Report model
│   │   ├── analysis.py         # Analysis model
│   │   ├── handover.py         # Handover model
│   │   └── media.py            # Media model
│   │
│   ├── schemas/              # Pydantic request/response schemas
│   │   ├── __init__.py
│   │   ├── profile.py
│   │   ├── user.py
│   │   ├── daily_record.py
│   │   ├── activity.py
│   │   ├── template.py
│   │   ├── report.py
│   │   ├── analysis.py
│   │   └── handover.py
│   │
│   ├── api/                  # API route handlers
│   │   ├── __init__.py
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── profiles.py     # Profile endpoints
│   │   │   ├── users.py        # User endpoints
│   │   │   ├── daily_records.py # Daily record endpoints
│   │   │   ├── activities.py    # Activity endpoints
│   │   │   ├── templates.py     # Template endpoints
│   │   │   ├── reports.py       # Report endpoints
│   │   │   ├── analysis.py      # Analysis endpoints
│   │   │   ├── handover.py      # Handover endpoints
│   │   │   └── media.py         # Media endpoints
│   │   └── dependencies.py      # API dependencies
│   │
│   ├── services/             # Business logic layer
│   │   ├── __init__.py
│   │   ├── profile_service.py
│   │   ├── record_service.py
│   │   ├── activity_service.py
│   │   ├── analysis_service.py
│   │   ├── handover_service.py
│   │   └── report_service.py
│   │
│   ├── core/                # Core utilities and helpers
│   │   ├── __init__.py
│   │   ├── security.py        # Security utilities
│   │   ├── permissions.py      # Permission handling
│   │   ├── logging.py         # Logging configuration
│   │   └── exceptions.py      # Custom exceptions
│   │
│   └── utils/               # General utilities
│       ├── __init__.py
│       ├── date_utils.py
│       └── validators.py
│
├── tests/                    # Backend tests
│   ├── __init__.py
│   ├── conftest.py           # Pytest fixtures
│   ├── test_profiles.py
│   ├── test_daily_records.py
│   ├── test_activities.py
│   ├── test_analysis.py
│   └── test_api/
│
├── alembic/                  # Database migrations
│   ├── alembic.ini
│   ├── env.py
│   ├── script.py.mako
│   └── versions/
│
├── requirements.txt          # Python dependencies
├── requirements-dev.txt      # Development dependencies
├── requirements-test.txt     # Test dependencies
└── pyproject.toml           # Python project configuration
```

---

## 4. `frontend/` - Frontend Application

**English**: Web-based frontend application for user interaction.

**中文**: 用于用户交互的 Web 前端应用程序。

```
frontend/
│
├── src/                      # Source code
│   ├── __init__.py
│   ├── main.py              # Application entry point
│   ├── app.py               # Main application logic
│   │
│   ├── components/          # Reusable UI components
│   │   ├── __init__.py
│   │   ├── common/          # Common components
│   │   │   ├── Button.py
│   │   │   ├── Input.py
│   │   │   ├── Modal.py
│   │   │   └── Card.py
│   │   │
│   │   ├── profiles/         # Profile components
│   │   │   ├── ProfileList.py
│   │   │   ├── ProfileDetail.py
│   │   │   └── ProfileForm.py
│   │   │
│   │   ├── records/          # Daily record components
│   │   │   ├── RecordList.py
│   │   │   ├── RecordForm.py
│   │   │   ├── RecordCalendar.py
│   │   │   └── EntryEditor.py
│   │   │
│   │   ├── activities/       # Activity components
│   │   │   ├── ActivityList.py
│   │   │   └── ActivityForm.py
│   │   │
│   │   ├── analysis/         # Analysis components
│   │   │   ├── Dashboard.py
│   │   │   ├── ScoreCard.py
│   │   │   └── TrendChart.py
│   │   │
│   │   └── handover/         # Handover components
│   │       ├── HandoverBuilder.py
│   │       └── HandoverPreview.py
│   │
│   ├── pages/               # Page components
│   │   ├── __init__.py
│   │   ├── HomePage.py
│   │   ├── DashboardPage.py
│   │   ├── ProfilesPage.py
│   │   ├── DailyRecordsPage.py
│   │   ├── ActivitiesPage.py
│   │   ├── TemplatesPage.py
│   │   ├── ReportsPage.py
│   │   ├── AnalysisPage.py
│   │   ├── HandoverPage.py
│   │   └── SettingsPage.py
│   │
│   ├── services/            # API service layer
│   │   ├── __init__.py
│   │   ├── api_client.py     # HTTP client
│   │   ├── profile_service.py
│   │   ├── record_service.py
│   │   ├── activity_service.py
│   │   └── auth_service.py
│   │
│   ├── stores/             # State management
│   │   ├── __init__.py
│   │   ├── auth_store.py
│   │   ├── profile_store.py
│   │   └── record_store.py
│   │
│   ├── utils/             # Frontend utilities
│   │   ├── __init__.py
│   │   ├── date_utils.py
│   │   ├── validators.py
│   │   └── formatters.py
│   │
│   ├── styles/            # Styling
│   │   ├── __init__.py
│   │   ├── global.css
│   │   ├── variables.css
│   │   └── components/
│   │
│   └── i18n/              # Internationalization
│       ├── __init__.py
│       ├── en.json
│       └── zh.json
│
├── public/                  # Static public assets
│   ├── index.html
│   ├── favicon.ico
│   └── images/
│
├── tests/                  # Frontend tests
│   ├── __init__.py
│   ├── test_components/
│   └── test_pages/
│
├── package.json            # Node.js dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

---

## 5. `database/` - Database Configuration

**English**: Database schemas, migrations, and documentation.

**中文**: 数据库架构、迁移脚本和相关文档。

```
database/
│
├── schemas/                # Database schema definitions
│   ├── profiles.sql        # Profile table schema
│   ├── users.sql           # User table schema
│   ├── roles.sql          # Role table schema
│   ├── daily_records.sql   # Daily record table schema
│   ├── activities.sql      # Activity table schema
│   ├── templates.sql       # Template table schema
│   ├── reports.sql         # Report table schema
│   ├── analysis_results.sql # Analysis result table schema
│   ├── handovers.sql      # Handover table schema
│   ├── media.sql          # Media table schema
│   └── relationships.sql   # Foreign key relationships
│
├── migrations/            # Database migration scripts
│   ├── V1__initial_schema.sql
│   ├── V2__add_profiles.sql
│   ├── V3__add_analysis.sql
│   └── current_version.txt
│
├── seed_data/            # Initial seed data
│   ├── roles.sql         # Default roles
│   ├── admin_user.sql    # Default admin user
│   └── sample_templates.sql # Sample templates
│
├── diagrams/             # Database diagrams
│   ├── er_diagram.svg    # Entity-relationship diagram
│   └── schema_overview.svg
│
├── documentation/        # Database documentation
│   ├── data_dictionary.md # Complete data dictionary
│   ├── relationships.md   # Table relationship documentation
│   └── naming_conventions.md
│
└── database_design.md    # Database design document
```

---

## 6. `docker/` - Docker Configuration

**English**: Containerization configuration for easy deployment.

**中文**: 用于简化部署的容器化配置。

```
docker/
│
├── Dockerfile             # Main application Dockerfile
├── Dockerfile.backend     # Backend-specific Dockerfile
├── Dockerfile.frontend    # Frontend-specific Dockerfile
│
├── docker-compose.yml     # Main docker-compose configuration
├── docker-compose.dev.yml  # Development environment
├── docker-compose.prod.yml # Production environment
│
├── nginx/
│   ├── nginx.conf         # Nginx configuration
│   └── ssl/               # SSL certificates (gitignored)
│
└── redis/
    └── redis.conf         # Redis configuration
```

---

## 7. `scripts/` - Utility Scripts

**English**: Deployment, maintenance, and utility scripts.

**中文**: 部署、维护和实用工具脚本。

```
scripts/
│
├── deployment/           # Deployment scripts
│   ├── deploy.sh         # Main deployment script
│   ├── deploy-backend.sh # Backend deployment
│   ├── deploy-frontend.sh # Frontend deployment
│   └── rollback.sh        # Rollback script
│
├── maintenance/          # Maintenance scripts
│   ├── backup.sh         # Database backup
│   ├── restore.sh        # Database restore
│   ├── migrate.sh        # Run migrations
│   └── seed.sh           # Seed database
│
├── development/          # Development helper scripts
│   ├── setup-dev.sh      # Development environment setup
│   ├── run-tests.sh      # Run test suite
│   ├── lint.sh           # Run linters
│   └── format.sh         # Code formatting
│
└── utils/               # General utility scripts
    ├── generate-api-key.py
    ├── create-admin.py
    └── export-data.py
```

---

## 8. `tests/` - Test Suites

**English**: Comprehensive test suites for quality assurance.

**中文**: 用于质量保证的综合测试套件。

```
tests/
│
├── unit/                 # Unit tests
│   ├── __init__.py
│   ├── test_profiles.py
│   ├── test_records.py
│   ├── test_activities.py
│   ├── test_analysis.py
│   └── test_services.py
│
├── integration/         # Integration tests
│   ├── __init__.py
│   ├── test_api_profiles.py
│   ├── test_api_records.py
│   ├── test_api_activities.py
│   └── test_api_handover.py
│
├── e2e/                 # End-to-end tests
│   ├── __init__.py
│   ├── test_profile_workflow.py
│   ├── test_record_workflow.py
│   └── test_handover_workflow.py
│
├── fixtures/            # Test fixtures and data
│   ├── __init__.py
│   ├── profiles.json
│   ├── records.json
│   └── activities.json
│
└── conftest.py         # Pytest configuration
```

---

## 9. Configuration Files

### `.vscode/`

**English**: VSCode workspace settings for consistent development environment.

**中文**: VSCode 工作区设置，确保一致的开发和维护流程。

```
.vscode/
├── settings.json         # Workspace settings
├── extensions.json       # Recommended extensions
└── launch.json          # Debug configurations
```

---

## File Descriptions Summary

| File/Directory | English Description | Chinese Description |
|----------------|---------------------|---------------------|
| `.github/` | GitHub configuration and community files | GitHub 配置和社区文件 |
| `docs/` | Multi-language project documentation | 多语言项目文档 |
| `backend/` | FastAPI backend application | FastAPI 后端应用程序 |
| `frontend/` | Web frontend application | Web 前端应用程序 |
| `database/` | Database schemas and migrations | 数据库架构和迁移 |
| `docker/` | Docker and containerization configs | Docker 和容器化配置 |
| `scripts/` | Deployment and utility scripts | 部署和实用脚本 |
| `tests/` | Comprehensive test suites | 综合测试套件 |
| `LICENSE` | AGPL-3.0 open source license | AGPL-3.0 开源许可证 |
| `README.md` | Project introduction (English) | 项目介绍（英文） |
| `ROADMAP.md` | Project roadmap | 项目路线图 |
| `CONTRIBUTING.md` | Contribution guidelines | 贡献指南 |
| `SECURITY.md` | Security policy | 安全策略 |
| `CODE_OF_CONDUCT.md` | Community code of conduct | 社区行为准则 |

---

## Quick Reference

| Command | Description |
|---------|-------------|
| `cd docs/en && ls` | View English documentation |
| `cd docs/zh && ls` | View Chinese documentation |
| `cd backend && cat requirements.txt` | View backend dependencies |
| `cd frontend && cat package.json` | View frontend dependencies |
| `cd docker && cat docker-compose.yml` | View Docker configuration |

---

*This repository structure follows enterprise open-source best practices and supports long-term scalable development.*

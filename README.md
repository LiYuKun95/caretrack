# CareTrack

**Structured Data Management Platform for Neurodivergent Children**

---

## 1. Introduction

CareTrack is an open-source platform designed to support the long-term documentation and continuity of care for neurodivergent children, including those with autism spectrum conditions, ADHD, language disorders, or emotional regulation challenges.

The platform provides structured tools for caregivers, educators, and families to maintain comprehensive records that follow children through school transitions, caregiver changes, and long-term developmental tracking.

CareTrack is built with privacy as a foundational principle. All data remains under the control of authorized caregivers and professionals.

---

## 2. Why This Project Exists

Children with neurodivergent profiles often experience significant disruptions when transitioning between caregivers, schools, or support systems. Common challenges include:

- **Fragmented Records**: Important behavioral patterns, triggers, and successful interventions are lost between transitions
- **Caregiver Handover**: New teachers or therapists spend months rebuilding understanding that previous caregivers spent years developing
- **Support Continuity**: Without structured documentation, children may experience regression during transitions
- **Pattern Recognition**: Subtle but important behavioral or emotional trends are difficult to identify without systematic tracking

CareTrack addresses these challenges by providing structured tools that preserve institutional knowledge and support smooth transitions.

---

## 3. Core Design Principles

### 3.1 Long-term Continuity

The system is architected around the principle that data should follow the child, not the institution. Records accumulate over years and remain accessible during transitions.

### 3.2 Profile-Centric Architecture

All data is organized around individual profiles. Each profile represents one child, and all records, observations, and assessments link to this central profile.

### 3.3 Structured Flexibility

The system balances structured data collection with flexibility. Caregivers can adapt templates and tracking methods to individual needs while maintaining queryable consistency.

### 3.4 Privacy by Design

Data storage and access controls are designed to ensure sensitive information remains private. The system does not collect or transmit data to external services without explicit consent.

### 3.5 Human Oversight

All analysis and pattern detection serves as input for human decision-making. The system supports professional judgment rather than replacing it.

---

## 4. Features

### 4.1 Profile Management

- Individual child profiles with configurable demographic and support information
- Long-term data persistence across institutional transitions
- Role-based access control for caregivers, educators, and professionals

### 4.2 Structured Daily Records

- Customizable daily tracking with multiple entry types:
  - Session observations
  - Behavioral incidents
  - Emotional state tracking
  - Social interaction records
- Support for both quantitative (ratings, counts) and qualitative (notes, descriptions) data
- Auto-save and manual save options for data integrity

### 4.3 Template System

- Reusable templates for consistent documentation
- Block-based template construction
- Support for common assessment frameworks

### 4.4 Activity Tracking

- Structured activity logging with timing and status
- Link activities to daily records or track independently
- Duration and completion tracking

### 4.5 Calendar Integration

- Date-based record organization
- Visual calendar views for pattern identification
- Date selection for report generation

### 4.6 Report Generation

- Summary reports from selected date ranges
- Editable report content
- Shareable read-only links for authorized recipients

### 4.7 Analysis Framework

The system includes a rule-based analysis framework for identifying:

**Attention Patterns**

- Focus duration tracking
- Distraction frequency
- Task completion rates

**Emotional Indicators**

- Self-reported or observed emotional states
- Mood stability over time
- Response to challenges

**Behavioral Trends**

- Activity diversity
- Time management patterns
- Adaptation to routine changes

**Important**: This analysis framework identifies potential patterns. It does not provide diagnoses or clinical recommendations.

### 4.8 Handover Support

- Comprehensive handover packages for caregiver transitions
- Structured summary generation for new educators or therapists
- Historical record preservation

### 4.9 Media Resources

- Secure storage for images, documents, and reference materials
- Organized folder structure
- Private storage with access controls

---

## 5. Privacy and Security

### 5.1 Data Storage

- Local-first architecture: data can be stored entirely on-premises
- SQLite database with optional encryption
- No mandatory cloud services or external data transmission

### 5.2 Access Control

- Role-based permissions (admin, educator, caregiver, viewer)
- Profile-specific access controls
- User-profile-role relationships for fine-grained permissions

### 5.3 Privacy Principles

- Sensitive information can be marked with restricted visibility
- Shareable reports use read-only links with optional expiration
- Data export remains under user control

### 5.4 Security Considerations

- Authentication required for system access
- Session management for active sessions
- Audit logging for data access (configurable)

---

## 6. System Philosophy

### 6.1 What CareTrack Is

CareTrack is a structured documentation and continuity support tool. It helps caregivers and educators maintain organized, accessible records that support:

- Long-term pattern recognition
- Smooth caregiver transitions
- Consistent support delivery
- Informed decision-making

### 6.2 What CareTrack Is Not

CareTrack is not:

- A medical diagnosis system
- An AI therapy platform
- An automated clinical assessment tool
- A replacement for professional judgment

### 6.3 Appropriate Use Cases

CareTrack is appropriate for:

- Educators tracking classroom observations
- Caregivers documenting home-based support
- Transition teams preparing handover documentation
- Support coordinators maintaining continuity records

### 6.4 Limitations

The system does not replace:

- Clinical assessment by qualified professionals
- Direct therapeutic intervention
- Professional judgment in care decisions

---

## 7. Current Project Status

CareTrack is currently in active development.

### Implemented Features

- Core profile management
- Daily record system with multiple entry types
- Activity tracking
- Basic template system
- Report generation framework
- Preliminary analysis scoring
- SQLite database with full schema

### In Development

- Enhanced analysis algorithms
- Improved frontend interface
- Expanded template library
- Handover package automation
- Media management enhancements

### Planned Features

- Multi-user authentication improvements
- Data export formats (JSON, PDF)
- Calendar visualization enhancements
- Trend analysis refinements
- Mobile interface

---

## 8. Roadmap Summary

### Phase 1: Foundation (Current)

- Core database architecture
- Basic CRUD operations
- Initial frontend interface
- Essential documentation

### Phase 2: Enhanced Analysis

- Improved pattern detection algorithms
- Risk indicator framework
- Trend visualization tools
- Customizable scoring parameters

### Phase 3: Collaboration Tools

- Multi-user real-time editing
- Enhanced handover automation
- Integration templates for common assessment tools
- Improved sharing mechanisms

### Phase 4: Ecosystem

- API for third-party integrations
- Plugin architecture for extensions
- Community-contributed templates
- Internationalization support

---

## 9. Open Source License

CareTrack is released under the **GNU Affero General Public License v3.0 (AGPL-3.0)**.

This means you are free to:

- Use this software for any purpose
- Study how the software works and adapt it to your needs
- Redistribute copies to help others
- Improve the software and release your improvements

Under the following conditions:

- Any modifications to the software must be distributed under the same license
- If you operate the software as a networked service, you must make the source code available to users

For full license terms, see the LICENSE file or visit: https://www.gnu.org/licenses/agpl-3.0.html

---

## 10. Contributing

We welcome contributions from educators, developers, caregivers, and advocates.

### How to Contribute

1. Fork the repository
2. Create a feature branch for your contribution
3. Make your changes with appropriate documentation
4. Submit a pull request with a clear description of the changes

### Areas for Contribution

- **Documentation**: Improve guides, tutorials, and examples
- **Code**: Backend improvements, frontend enhancements, bug fixes
- **Templates**: Share effective tracking templates and frameworks
- **Testing**: Report issues and help verify fixes
- **Feedback**: Share use cases and suggest improvements

### Code Standards

- Follow existing code style and conventions
- Include appropriate tests for new functionality
- Update documentation for any user-facing changes

---

## 11. Disclaimer

CareTrack is an open-source tool designed to support documentation and continuity of care. It is not a medical device and has not been reviewed or approved by regulatory bodies such as the FDA.

### Important Limitations

1. **Not Diagnostic**: The system does not provide medical diagnoses. All assessments, observations, and recommendations should be made by qualified professionals.

2. **Not Therapeutic**: CareTrack does not provide therapeutic interventions. It is a documentation tool only.

3. **Human Oversight Required**: All data analysis, pattern detection, and recommendations generated by the system require review and interpretation by qualified caregivers or professionals.

4. **No Guarantees**: While the system is designed with privacy and security in mind, no software system can guarantee absolute data protection. Users should implement appropriate security practices for their environment.

5. **Professional Judgment**: The system supports but does not replace professional judgment. Care decisions should always involve qualified professionals and consider individual circumstances.

By using CareTrack, you acknowledge that:

- The system is a documentation tool, not a clinical instrument
- All significant care decisions should involve qualified professionals
- You are responsible for appropriate use of the system in your context
- Data security depends on proper deployment and configuration

---

## 12. Contact and Support

For questions, issues, or feature requests, please use the GitHub issues page.

For collaboration inquiries, please contact through GitHub.

---

---

# Chinese Version / 中文版

---

# CareTrack

**神经多样性儿童结构化数据管理平台**

---

## 1. 项目简介

CareTrack 是一个开源平台，旨在为神经多样性儿童（包括自闭症谱系障碍、多动症、语言障碍或情绪调节障碍儿童）提供长期护理记录和延续性支持。

该平台为照护者、教育工作者和家庭提供结构化工具，以维护全面的记录，确保儿童在学校转学、照护者变更和长期发育跟踪过程中信息的连续性。

CareTrack 以隐私为基本原则构建。所有数据均处于授权照护者和专业人员的控制之下。

---

## 2. 项目缘起

具有神经多样性特征的儿童在照护者、学校或支持系统之间转换时，往往会面临重大中断。常见挑战包括：

- **记录碎片化**：重要的行为模式、触发因素和成功干预措施在转换过程中丢失
- **照护者交接**：新老师或治疗师需要花费数月时间重建前任照护者多年积累的理解
- **支持连续性**：没有结构化文档，儿童在转换期间可能会出现退步
- **模式识别**：如果没有系统跟踪，很难识别细微但重要的行为或情绪趋势

CareTrack 通过提供结构化工具来解决这些挑战，保留机构知识并支持顺利转换。

---

## 3. 核心设计原则

### 3.1 长期连续性

系统围绕数据应跟随儿童而非机构的原则构建。记录跨越多年积累，在转换期间保持可访问性。

### 3.2 以档案为中心

所有数据围绕个人档案组织。每个档案代表一个儿童，所有记录、观察和评估都链接到这个中心档案。

### 3.3 结构化灵活性

系统在结构化数据收集与灵活性之间取得平衡。照护者可以调整模板和跟踪方法以满足个人需求，同时保持可查询的一致性。

### 3.4 隐私设计

数据存储和访问控制的设计确保敏感信息保持私密。系统不收集或传输数据到外部服务，除非获得明确同意。

### 3.5 人工监督

所有分析和模式检测都作为人类决策的输入。系统支持专业判断而非取代专业判断。

---

## 4. 功能特性

### 4.1 档案管理

- 可配置人口统计和支持信息的个人儿童档案
- 跨机构转换的长期数据持久性
- 照护者、教育工作者和专业人员的基于角色的访问控制

### 4.2 结构化日常记录

- 可定制的日常跟踪，具有多种条目类型：
  - 课程观察
  - 行为事件
  - 情绪状态跟踪
  - 社交互动记录
- 支持定量（评分、计数）和定性（备注、描述）数据
- 自动保存和手动保存选项，确保数据完整性

### 4.3 模板系统

- 适用于一致文档记录的可重用模板
- 基于模块的模板构建
- 支持常见评估框架

### 4.4 活动跟踪

- 具有时间和状态的結構化活动日志
- 将活动链接到日常记录或独立跟踪
- 持续时间和完成跟踪

### 4.5 日历集成

- 基于日期的记录组织
- 用于模式识别的可视化日历视图
- 用于报告生成的日期选择

### 4.6 报告生成

- 从选定日期范围生成的摘要报告
- 可编辑的报告内容
- 用于授权接收者的可共享只读链接

### 4.7 分析框架

系统包括用于识别的基于规则的框架：

**注意力模式**

- 专注持续时间跟踪
- 分心频率
- 任务完成率

**情绪指标**

- 自我报告或观察到的情绪状态
- 一段时间内的情绪稳定性
- 对挑战的反应

**行为趋势**

- 活动多样性
- 时间管理模式
- 对常规变化的适应

**重要提示**：此分析框架用于识别潜在模式，不提供诊断或临床建议。

### 4.8 交接支持

- 用于照护者转换的全面交接包
- 用于新教育工作者或治疗师的结构化摘要生成
- 历史记录保存

### 4.9 媒体资源

- 用于图像、文档和参考资料的安全存储
- 有组织的文件夹结构
- 具有访问控制的私人存储

---

## 5. 隐私与安全

### 5.1 数据存储

- 本地优先架构：数据可以完全存储在本地
- 可选加密的 SQLite 数据库
- 无强制的云服务或外部数据传输

### 5.2 访问控制

- 基于角色的权限（管理员、教育者、照护者、查看者）
- 特定档案的访问控制
- 用于细粒度权限的用户-档案-角色关系

### 5.3 隐私原则

- 敏感信息可标记为受限可见性
- 可共享报告使用具有可选过期时间的只读链接
- 数据导出保持在用户控制之下

### 5.4 安全考虑

- 需要身份验证才能访问系统
- 活动会话的会话管理
- 数据访问的审计日志（可配置）

---

## 6. 系统理念

### 6.1 CareTrack 是什么

CareTrack 是一个结构化文档和连续性支持工具。它帮助照护者和教育工作者维护有组织、可访问的记录，以支持：

- 长期模式识别
- 顺利的照护者转换
- 一致的支持交付
- 明智的决策

### 6.2 CareTrack 不是什么

CareTrack 不是：

- 医学诊断系统
- AI 治疗平台
- 自动临床评估工具
- 专业判断的替代品

### 6.3 适当的使用场景

CareTrack 适用于：

- 跟踪课堂观察的教育工作者
- 记录家庭支持的照护者
- 准备交接文档的转换团队
- 维护连续性记录的支持协调员

### 6.4 局限性

该系统不能替代：

- 合格专业人员的临床评估
- 直接治疗干预
- 护理决策中的专业判断

---

## 7. 当前项目状态

CareTrack 目前处于积极开发状态。

### 已实现功能

- 核心档案管理
- 具有多种条目类型的日常记录系统
- 活动跟踪
- 基础模板系统
- 报告生成框架
- 初步分析评分
- 具有完整架构的 SQLite 数据库

### 开发中

- 增强的分析算法
- 改进的前端界面
- 扩展的模板库
- 交接包自动化
- 媒体管理增强

### 计划功能

- 多用户身份验证改进
- 数据导出格式（JSON、PDF）
- 日历可视化增强
- 趋势分析优化
- 移动界面

---

## 8. 路线图摘要

### 第一阶段：基础（当前）

- 核心数据库架构
- 基本 CRUD 操作
- 初始前端界面
- 基本文档

### 第二阶段：增强分析

- 改进的模式检测算法
- 风险指标框架
- 趋势可视化工具
- 可定制的评分参数

### 第三阶段：协作工具

- 多用户实时编辑
- 增强的交接自动化
- 常见评估工具的集成模板
- 改进的共享机制

### 第四阶段：生态系统

- 第三方集成 API
- 扩展插件架构
- 社区贡献的模板
- 国际化支持

---

## 9. 开源许可

CareTrack 根据 **GNU Affero 通用公共许可证 v3.0 (AGPL-3.0)** 发布。

这意味着您可以自由地：

- 以任何目的使用本软件
- 学习软件如何工作并根据您的需要进行调整
- 分发副本以帮助他人
- 改进软件并发布您的改进

在以下条件下：

- 对软件的任何修改必须以相同的许可证分发
- 如果您将软件作为网络服务运营，则必须向用户提供源代码

有关完整许可条款，请参阅 LICENSE 文件或访问：https://www.gnu.org/licenses/agpl-3.0.html

---

## 10. 贡献

我们欢迎来自教育工作者、开发者、照护者和倡导者的贡献。

### 如何贡献

1. Fork 仓库
2. 为您的贡献创建功能分支
3. 使用适当的文档进行更改
4. 提交带有清晰更改描述的拉取请求

### 贡献领域

- **文档**：改进指南、教程和示例
- **代码**：后端改进、前端增强、错误修复
- **模板**：分享有效的跟踪模板和框架
- **测试**：报告问题并帮助验证修复
- **反馈**：分享使用案例并提出改进建议

### 代码标准

- 遵循现有代码风格和约定
- 为新功能包含适当的测试
- 为任何面向用户的更改更新文档

---

## 11. 免责声明

CareTrack 是一个开源工具，旨在支持文档记录和护理连续性。它不是医疗器械，未经 FDA 等监管机构审查或批准。

### 重要限制

1. **非诊断性**：系统不提供医学诊断。所有评估、观察和建议应由合格专业人员做出。

2. **非治疗性**：CareTrack 不提供治疗干预。它只是一个文档工具。

3. **需要人工监督**：系统生成的所有数据分析、模式检测和建议都需要由合格照护者或专业人员审查和解释。

4. **无保证**：虽然系统设计考虑隐私和安全，但没有软件系统能保证绝对的数据保护。用户应为其环境实施适当的安全实践。

5. **专业判断**：系统支持但不能取代专业判断。护理决策应始终涉及合格专业人员并考虑个人情况。

使用 CareTrack 即表示您承认：

- 该系统是一个文档工具，而非临床仪器
- 所有重大护理决策都应涉及合格专业人员
- 您对在您的环境中适当使用系统负责
- 数据安全取决于正确的部署和配置

---

## 12. 联系与支持

如有问题、问题或功能请求，请使用 GitHub issues 页面。

如需合作咨询，请通过 GitHub 联系。

---

*CareTrack - Structured Continuity for Every Child*

*CareTrack - 为每个儿童的 структурированная преемственность для каждого ребенка*

-- =============================================
-- CareTrack 成长数据追踪系统数据库设计
-- Phase 2: 核心业务功能
-- =============================================

-- =============================================
-- 1. 儿童档案表 (children)
-- 核心表：存储特殊儿童的基本信息
-- =============================================
CREATE TABLE IF NOT EXISTS children (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    name VARCHAR(100) NOT NULL,
    nickname VARCHAR(100),
    gender VARCHAR(20),
    date_of_birth DATE,
    age INTEGER,
    -- 诊断信息
    diagnosis_type VARCHAR(100),           -- 自闭症/ADHD/其他
    diagnosis_date DATE,
    diagnosis_detail TEXT,
    severity_level VARCHAR(50),            -- 轻度/中度/重度
    -- 教育信息
    education_level VARCHAR(100),
    school_name VARCHAR(255),
    class_name VARCHAR(100),
    teacher_id UUID,
    -- 家庭信息
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    primary_guardian_id UUID,
    -- 状态
    status VARCHAR(50) DEFAULT 'active',   -- active/inactive/graduated
    -- 头像和备注
    avatar_url VARCHAR(500),
    notes TEXT,
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID,
    deleted_at TIMESTAMP
);

-- =============================================
-- 2. 监护人表 (guardians)
-- 存储家庭成员/监护人信息
-- =============================================
CREATE TABLE IF NOT EXISTS guardians (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    name VARCHAR(100) NOT NULL,
    relationship VARCHAR(50) NOT NULL,      -- 父亲/母亲/祖父/祖母/其他
    phone VARCHAR(50),
    email VARCHAR(255),
    wechat_id VARCHAR(100),
    -- 工作信息
    occupation VARCHAR(100),
    workplace VARCHAR(255),
    -- 权限
    is_primary BOOLEAN DEFAULT FALSE,       -- 是否主要联系人
    can_view_reports BOOLEAN DEFAULT TRUE,
    can_edit_records BOOLEAN DEFAULT FALSE,
    -- 关联
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    child_id UUID REFERENCES children(id) ON DELETE CASCADE,
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 3. 成长记录表 (growth_records)
-- 记录儿童的日常成长数据
-- =============================================
CREATE TABLE IF NOT EXISTS growth_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    record_date DATE NOT NULL,
    record_type VARCHAR(50) NOT NULL,       -- daily/weekly/monthly/incident
    -- 记录内容
    title VARCHAR(255) NOT NULL,
    description TEXT,
    -- 情绪与行为
    mood_level INTEGER CHECK (mood_level >= 1 AND mood_level <= 5),
    mood_emoji VARCHAR(10),
    behavior_notes TEXT,
    -- 睡眠
    sleep_hours DECIMAL(4,1),
    sleep_quality VARCHAR(50),
    -- 饮食
    appetite_level VARCHAR(50),
    dietary_notes TEXT,
    -- 训练/干预
    training_minutes INTEGER,
    training_type VARCHAR(100),
    training_notes TEXT,
    -- 社交
    social_interaction TEXT,
    peer_interaction VARCHAR(50),
    -- 技能进展
    skill_progress JSONB,                  -- {"communication": "improved", "motor": "stable"}
    -- 触发事件
    trigger_events TEXT,
    -- 记录人
    recorded_by UUID REFERENCES members(id),
    -- 来源
    source VARCHAR(50) DEFAULT 'manual',   -- manual/n8n/sensor
    -- 附件
    attachments JSONB,                     -- [{"type": "image", "url": "..."}]
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 4. 评估领域表 (assessment_areas)
-- 定义可评估的能力领域
-- =============================================
CREATE TABLE IF NOT EXISTS assessment_areas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 领域信息
    code VARCHAR(50) NOT NULL UNIQUE,      -- ASC-001, ADHD-002
    name VARCHAR(100) NOT NULL,
    name_en VARCHAR(100),
    category VARCHAR(100),                  -- 沟通/社交/行为/运动/认知
    -- 描述
    description TEXT,
    -- 评估标准
    assessment_method TEXT,
    scoring_type VARCHAR(50),              -- numeric/percentage/level
    min_score INTEGER DEFAULT 0,
    max_score INTEGER DEFAULT 100,
    -- 适用年龄范围
    min_age_months INTEGER DEFAULT 0,
    max_age_months INTEGER DEFAULT 216,
    -- 状态
    is_active BOOLEAN DEFAULT TRUE,
    -- 排序
    display_order INTEGER DEFAULT 0,
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 5. 评估记录表 (assessments)
-- 存储正式的评估结果
-- =============================================
CREATE TABLE IF NOT EXISTS assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    assessment_area_id UUID REFERENCES assessment_areas(id),
    -- 评估信息
    assessment_date DATE NOT NULL,
    assessor_id UUID REFERENCES members(id),
    assessor_name VARCHAR(100),
    assessment_type VARCHAR(50),           -- formal/informal/self-report
    -- 评估工具
    tool_name VARCHAR(100),                -- CARS/Vineland/其他标准化量表
    tool_version VARCHAR(50),
    -- 评分
    raw_score DECIMAL(10,2),
    standard_score DECIMAL(10,2),
    percentile_rank DECIMAL(10,2),
    level VARCHAR(50),                     -- 正常/临界/异常
    -- 详细评估
    observations TEXT,
    strengths TEXT,
    areas_for_improvement TEXT,
    recommendations TEXT,
    -- 信心指数
    confidence_level INTEGER CHECK (confidence_level >= 1 AND confidence_level <= 5),
    -- 环境信息
    environment VARCHAR(100),              -- 学校/家庭/机构
    conditions TEXT,                        -- 评估时的条件/状态
    -- 关联
    previous_assessment_id UUID REFERENCES assessments(id),
    next_review_date DATE,
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 6. 里程碑/目标表 (milestones)
-- 存储成长里程碑和个人目标
-- =============================================
CREATE TABLE IF NOT EXISTS milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    -- 目标类型
    milestone_type VARCHAR(50) NOT NULL,  -- developmental/treatment/education/life
    category VARCHAR(100),                  -- 沟通/社交/生活自理/运动
    -- 目标设定
    target_date DATE,
    target_description TEXT,
    success_criteria TEXT,
    -- 进度跟踪
    status VARCHAR(50) DEFAULT 'active',   -- active/achieved/paused/cancelled
    progress_percent INTEGER DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
    current_level TEXT,
    -- 奖励
    reward VARCHAR(255),
    achieved_date DATE,
    achievement_notes TEXT,
    -- 关联
    assessment_id UUID REFERENCES assessments(id),
    -- 负责人
    assigned_to UUID REFERENCES members(id),
    created_by UUID REFERENCES members(id),
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    achieved_at TIMESTAMP
);

-- =============================================
-- 7. 支持计划表 (support_plans)
-- 个性化支持计划
-- =============================================
CREATE TABLE IF NOT EXISTS support_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    plan_name VARCHAR(255) NOT NULL,
    plan_type VARCHAR(50),                 -- IEP/IFSP/behavior/therapy
    -- 计划周期
    start_date DATE NOT NULL,
    end_date DATE,
    review_date DATE,
    -- 计划内容
    goals JSONB NOT NULL,                 -- 目标列表
    interventions JSONB,                  -- 干预措施
    accommodations JSONB,                 -- 便利条件
    modifications JSONB,                   -- 修改
    -- 资源需求
    resources_needed TEXT,
    budget DECIMAL(12,2),
    staff_requirements TEXT,
    -- 参与人员
    team_members JSONB,                   -- [{"member_id": "...", "role": "...", "responsibilities": "..."}]
    parent_approval BOOLEAN DEFAULT FALSE,
    parent_approval_date DATE,
    -- 状态
    status VARCHAR(50) DEFAULT 'draft',   -- draft/pending/approved/active/expired
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    approved_at TIMESTAMP
);

-- =============================================
-- 8. 成长趋势表 (growth_trends)
-- 存储聚合的成长趋势数据
-- =============================================
CREATE TABLE IF NOT EXISTS growth_trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    trend_type VARCHAR(50) NOT NULL,      -- mood/behavior/skill/overall
    -- 时间范围
    period_type VARCHAR(20) NOT NULL,      -- weekly/monthly/quarterly
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    -- 趋势数据
    avg_value DECIMAL(10,2),
    min_value DECIMAL(10,2),
    max_value DECIMAL(10,2),
    trend_direction VARCHAR(20),          -- improving/stable/declining
    change_percent DECIMAL(10,2),
    -- 趋势分析
    analysis_notes TEXT,
    alerts JSONB,                         -- 预警信息
    -- 时间戳
    calculated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 9. 预约表 (appointments)
-- 治疗/评估预约
-- =============================================
CREATE TABLE IF NOT EXISTS appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    appointment_type VARCHAR(50) NOT NULL, -- therapy/assessment/consultation/review
    title VARCHAR(255) NOT NULL,
    description TEXT,
    -- 时间
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME,
    duration_minutes INTEGER,
    -- 地点/方式
    location VARCHAR(255),
    location_type VARCHAR(50),            -- in-person/online/hybrid
    meeting_link VARCHAR(500),
    -- 参与人员
    therapist_id UUID REFERENCES members(id),
    therapist_name VARCHAR(100),
    attendees JSONB,                      -- [{"name": "...", "role": "...", "attended": true}]
    -- 状态
    status VARCHAR(50) DEFAULT 'scheduled', -- scheduled/confirmed/completed/cancelled/no-show
    attendance_marked BOOLEAN,
    -- 预约详情
    session_notes TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    next_appointment_id UUID REFERENCES appointments(id),
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 10. 媒体资源表 (media_resources)
-- 存储成长记录相关的媒体文件
-- =============================================
CREATE TABLE IF NOT EXISTS media_resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    child_id UUID NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    resource_type VARCHAR(50) NOT NULL,  -- photo/video/audio/document
    title VARCHAR(255),
    description TEXT,
    -- 文件信息
    file_url VARCHAR(500) NOT NULL,
    file_name VARCHAR(255),
    file_size BIGINT,
    mime_type VARCHAR(100),
    thumbnail_url VARCHAR(500),
    -- 关联
    related_record_id UUID,
    related_record_type VARCHAR(50),
    -- 元数据
    tags JSONB,                           -- ["milestone", "therapy", "school"]
    captured_at TIMESTAMP,
    location VARCHAR(255),
    -- 权限
    is_private BOOLEAN DEFAULT TRUE,
    share_with_guardians BOOLEAN DEFAULT FALSE,
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by UUID
);

-- =============================================
-- 11. 通知/提醒表 (notifications)
-- 系统通知和提醒
-- =============================================
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- 基本信息
    user_id UUID NOT NULL,
    user_type VARCHAR(50),                 -- guardian/member/admin
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    -- 类型
    notification_type VARCHAR(50) NOT NULL, -- reminder/alert/update/achievement
    -- 关联
    related_child_id UUID REFERENCES children(id),
    related_record_id UUID,
    related_record_type VARCHAR(50),
    -- 状态
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    -- 渠道
    channels JSONB,                        -- ["app", "email", "wechat"]
    -- 时间戳
    created_at TIMESTAMP DEFAULT NOW(),
    scheduled_for TIMESTAMP
);

-- =============================================
-- 创建索引（优化查询性能）
-- =============================================
CREATE INDEX IF NOT EXISTS idx_children_family_id ON children(family_id);
CREATE INDEX IF NOT EXISTS idx_children_status ON children(status);
CREATE INDEX IF NOT EXISTS idx_children_dob ON children(date_of_birth);

CREATE INDEX IF NOT EXISTS idx_guardians_child_id ON guardians(child_id);
CREATE INDEX IF NOT EXISTS idx_guardians_family_id ON guardians(family_id);

CREATE INDEX IF NOT EXISTS idx_growth_records_child_id ON growth_records(child_id);
CREATE INDEX IF NOT EXISTS idx_growth_records_date ON growth_records(record_date);
CREATE INDEX IF NOT EXISTS idx_growth_records_type ON growth_records(record_type);

CREATE INDEX IF NOT EXISTS idx_assessments_child_id ON assessments(child_id);
CREATE INDEX IF NOT EXISTS idx_assessments_area_id ON assessments(assessment_area_id);
CREATE INDEX IF NOT EXISTS idx_assessments_date ON assessments(assessment_date);

CREATE INDEX IF NOT EXISTS idx_milestones_child_id ON milestones(child_id);
CREATE INDEX IF NOT EXISTS idx_milestones_status ON milestones(status);
CREATE INDEX IF NOT EXISTS idx_milestones_type ON milestones(milestone_type);

CREATE INDEX IF NOT EXISTS idx_support_plans_child_id ON support_plans(child_id);
CREATE INDEX IF NOT EXISTS idx_support_plans_status ON support_plans(status);

CREATE INDEX IF NOT EXISTS idx_growth_trends_child_id ON growth_trends(child_id);
CREATE INDEX IF NOT EXISTS idx_growth_trends_type ON growth_trends(trend_type);

CREATE INDEX IF NOT EXISTS idx_appointments_child_id ON appointments(child_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);

CREATE INDEX IF NOT EXISTS idx_media_resources_child_id ON media_resources(child_id);
CREATE INDEX IF NOT EXISTS idx_media_resources_type ON media_resources(resource_type);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

-- =============================================
-- 创建 updated_at 自动更新触发器
-- =============================================
CREATE TRIGGER update_children_updated_at BEFORE UPDATE ON children
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_guardians_updated_at BEFORE UPDATE ON guardians
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_growth_records_updated_at BEFORE UPDATE ON growth_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_milestones_updated_at BEFORE UPDATE ON milestones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_support_plans_updated_at BEFORE UPDATE ON support_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_media_resources_updated_at BEFORE UPDATE ON media_resources
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- 插入默认评估领域数据
-- =============================================
INSERT INTO assessment_areas (code, name, name_en, category, description, scoring_type, min_score, max_score) VALUES
-- 自闭症核心领域
('ASC-001', '社交情感互动', 'Social Emotional Interaction', '社交', '评估社交情感互动能力', 'percentage', 0, 100),
('ASC-002', '沟通能力', 'Communication', '沟通', '评估语言和非语言沟通能力', 'percentage', 0, 100),
('ASC-003', '行为灵活性', 'Behavioral Flexibility', '行为', '评估兴趣和行为模式灵活性', 'percentage', 0, 100),
('ASC-004', '感官反应', 'Sensory Response', '感知', '评估感官处理的敏感性和反应', 'level', 1, 5),
-- ADHD 核心领域
('ADHD-001', '注意力', 'Attention', '认知', '评估持续注意和选择性注意能力', 'percentage', 0, 100),
('ADHD-002', '冲动控制', 'Impulse Control', '行为', '评估冲动行为控制能力', 'percentage', 0, 100),
('ADHD-003', '活动水平', 'Activity Level', '运动', '评估活动水平和动作控制', 'level', 1, 5),
-- 通用发展领域
('DEV-001', '语言发展', 'Language Development', '沟通', '评估语言理解和表达能力', 'percentage', 0, 100),
('DEV-002', '精细运动', 'Fine Motor', '运动', '评估手部精细动作能力', 'level', 1, 5),
('DEV-003', '粗大运动', 'Gross Motor', '运动', '评估大肌肉群运动能力', 'level', 1, 5),
('DEV-004', '生活自理', 'Daily Living', '生活', '评估日常生活自理能力', 'percentage', 0, 100),
('DEV-005', '认知能力', 'Cognitive Ability', '认知', '评估认知和学习能力', 'percentage', 0, 100),
('DEV-006', '情绪调节', 'Emotional Regulation', '情感', '评估情绪识别和调节能力', 'percentage', 0, 100)
ON CONFLICT (code) DO NOTHING;

-- =============================================
-- 注释
-- =============================================
COMMENT ON TABLE children IS '儿童档案表 - 存储特殊儿童的基本信息和诊断信息';
COMMENT ON TABLE guardians IS '监护人表 - 存储家庭成员和监护人信息';
COMMENT ON TABLE growth_records IS '成长记录表 - 记录日常成长数据、情绪行为表现';
COMMENT ON TABLE assessment_areas IS '评估领域表 - 定义可评估的能力领域和评分标准';
COMMENT ON TABLE assessments IS '评估记录表 - 存储正式评估的结果和观察';
COMMENT ON TABLE milestones IS '里程碑表 - 存储成长目标和个人里程碑';
COMMENT ON TABLE support_plans IS '支持计划表 - 个性化教育和支持计划';
COMMENT ON TABLE growth_trends IS '成长趋势表 - 聚合的成长趋势分析数据';
COMMENT ON TABLE appointments IS '预约表 - 治疗和评估预约管理';
COMMENT ON TABLE media_resources IS '媒体资源表 - 成长记录相关的照片、视频等';
COMMENT ON TABLE notifications IS '通知表 - 系统通知和提醒';

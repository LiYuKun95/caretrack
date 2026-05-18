-- =============================================
-- CareTrack 数据库初始化脚本
-- =============================================

-- 启用 uuid-ossp 扩展（用于生成UUID）
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. 家庭信息表
-- =============================================
CREATE TABLE IF NOT EXISTS families (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    contact_info JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 2. 关爱计划表
-- =============================================
CREATE TABLE IF NOT EXISTS care_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    plan_data JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 3. 成员表
-- =============================================
CREATE TABLE IF NOT EXISTS members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100),
    contact_info JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 4. 任务表
-- =============================================
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    care_plan_id UUID REFERENCES care_plans(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    priority VARCHAR(20) DEFAULT 'medium',
    due_date TIMESTAMP,
    assigned_to UUID REFERENCES members(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 5. 事件记录表
-- =============================================
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID REFERENCES families(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- =============================================
-- 创建索引（优化查询性能）
-- =============================================
CREATE INDEX IF NOT EXISTS idx_care_plans_family_id ON care_plans(family_id);
CREATE INDEX IF NOT EXISTS idx_care_plans_status ON care_plans(status);
CREATE INDEX IF NOT EXISTS idx_members_family_id ON members(family_id);
CREATE INDEX IF NOT EXISTS idx_tasks_care_plan_id ON tasks(care_plan_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_events_family_id ON events(family_id);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(event_type);

-- =============================================
-- 创建 updated_at 自动更新触发器
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_families_updated_at BEFORE UPDATE ON families
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_care_plans_updated_at BEFORE UPDATE ON care_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- 插入初始数据（示例数据）
-- =============================================
-- 可以在此添加一些示例数据用于测试


-- =============================================
-- Phase 4: 行为分析引擎 (Behavior Intelligence Engine)
-- =============================================

-- 游戏配置表（扩展现有结构）
CREATE TABLE IF NOT EXISTS game_configs (
    id SERIAL PRIMARY KEY,
    game_type VARCHAR(50) UNIQUE NOT NULL,
    game_name VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL,
    description TEXT,
    risk_thresholds JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 游戏会话表（扩展现有结构）
CREATE TABLE IF NOT EXISTS game_sessions (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    game_type VARCHAR(50) NOT NULL,
    game_name VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL,
    score JSONB NOT NULL,
    metrics JSONB NOT NULL,
    risk_flags JSONB DEFAULT '[]',
    duration_ms INTEGER,
    completed BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 行为评分表
CREATE TABLE IF NOT EXISTS behavior_scores (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    attention_score DECIMAL(5,2) DEFAULT 0,
    emotion_stability DECIMAL(5,2) DEFAULT 0,
    social_adaptation DECIMAL(5,2) DEFAULT 0,
    cognitive_score DECIMAL(5,2) DEFAULT 0,
    overall_score DECIMAL(5,2) DEFAULT 0,
    score_details JSONB DEFAULT '{}',
    computed_from JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 风险评估表
CREATE TABLE IF NOT EXISTS risk_assessments (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    risk_score DECIMAL(5,2) DEFAULT 0,
    risk_flags JSONB DEFAULT '[]',
    attention_decline BOOLEAN DEFAULT false,
    emotional_instability BOOLEAN DEFAULT false,
    social_withdrawal BOOLEAN DEFAULT false,
    impulsivity_risk BOOLEAN DEFAULT false,
    description TEXT,
    recommendations JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 分析历史记录表
CREATE TABLE IF NOT EXISTS analysis_history (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    analysis_type VARCHAR(50) NOT NULL,
    input_data JSONB DEFAULT '{}',
    output_data JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_game_configs_type ON game_configs(game_type);
CREATE INDEX IF NOT EXISTS idx_game_configs_category ON game_configs(category);
CREATE INDEX IF NOT EXISTS idx_game_sessions_child_id ON game_sessions(child_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_type ON game_sessions(game_type);
CREATE INDEX IF NOT EXISTS idx_game_sessions_created ON game_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_behavior_scores_child_id ON behavior_scores(child_id);
CREATE INDEX IF NOT EXISTS idx_behavior_scores_created ON behavior_scores(created_at);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_child_id ON risk_assessments(child_id);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_level ON risk_assessments(risk_level);
CREATE INDEX IF NOT EXISTS idx_analysis_history_child_id ON analysis_history(child_id);

-- 初始化游戏配置数据
INSERT INTO game_configs (game_type, game_name, category, description, risk_thresholds) VALUES
('focus_click_test', '专注点击测试', 'attention', '测试儿童视觉注意力和快速反应能力', '{"reactionTimeThreshold": 800, "accuracyThreshold": 70}'),
('sustained_attention', '持续注意力测试', 'attention', '评估长时间持续注意的能力', '{"missRateThreshold": 30, "varianceThreshold": 200}'),
('emotion_picker', '情绪选择器', 'emotion', '记录日常情绪状态', '{"consecutiveThreshold": 3}'),
('emotion_recognition', '情绪识别测试', 'emotion', '测试识别他人情绪的能力', '{"accuracyThreshold": 60}'),
('social_decision', '社交决策测试', 'social', '评估社交场景中的决策能力', '{"prosocialChoiceThreshold": 50}'),
('cooperation_test', '合作测试', 'social', '评估合作与协调能力', '{"cooperationScoreThreshold": 50, "conflictCountThreshold": 5}'),
('memory_match', '记忆配对', 'cognitive', '测试工作记忆能力', '{"attemptsPerCardThreshold": 3, "timePerCardThreshold": 5000}'),
('pattern_recognition', '模式识别', 'cognitive', '测试模式识别和推理能力', '{"accuracyThreshold": 60, "responseTimeThreshold": 3000}'),
('go_nogo', '冲动控制测试', 'behavior', '评估冲动控制和抑制能力', '{"commissionErrorThreshold": 20, "omissionErrorThreshold": 15}'),
('stress_response', '压力反应测试', 'behavior', '评估压力情境下的反应', '{"stressScoreThreshold": 70, "anxietyIndicatorThreshold": 50}')
ON CONFLICT (game_type) DO NOTHING;

-- =============================================
-- Phase 5: AI 工作流引擎 (AI Workflow Engine V1)
-- =============================================

-- AI 工作流事件表
CREATE TABLE IF NOT EXISTS ai_workflow_events (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    trigger_source VARCHAR(50) DEFAULT 'rule_engine',
    payload JSONB DEFAULT '{}',
    processing_status VARCHAR(20) DEFAULT 'pending',
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    processed_at TIMESTAMP
);

-- AI 决策表
CREATE TABLE IF NOT EXISTS ai_decisions (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    event_id INTEGER REFERENCES ai_workflow_events(id),
    risk_level VARCHAR(20) NOT NULL,
    risk_score DECIMAL(5,2) DEFAULT 0,
    reasons JSONB DEFAULT '[]',
    ai_summary TEXT,
    recommendations JSONB DEFAULT '[]',
    action_type VARCHAR(50) DEFAULT 'observation',
    output_data JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_workflow_events_child_id ON ai_workflow_events(child_id);
CREATE INDEX IF NOT EXISTS idx_workflow_events_type ON ai_workflow_events(event_type);
CREATE INDEX IF NOT EXISTS idx_workflow_events_status ON ai_workflow_events(processing_status);
CREATE INDEX IF NOT EXISTS idx_ai_decisions_child_id ON ai_decisions(child_id);
CREATE INDEX IF NOT EXISTS idx_ai_decisions_event_id ON ai_decisions(event_id);
CREATE INDEX IF NOT EXISTS idx_ai_decisions_level ON ai_decisions(risk_level);

-- =============================================
-- Phase 6: ERIS 环境与风险智能系统 (Environment & Risk Intelligence System)
-- =============================================

-- 家庭环境上下文表
CREATE TABLE IF NOT EXISTS family_contexts (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    family_status VARCHAR(50) DEFAULT 'stable',
    guardian_type VARCHAR(50),
    conflict_level INTEGER DEFAULT 0 CHECK (conflict_level >= 0 AND conflict_level <= 10),
    parent_contact_frequency VARCHAR(20) DEFAULT 'daily',
    recent_family_change BOOLEAN DEFAULT false,
    family_change_type VARCHAR(100),
    financial_stress_level INTEGER DEFAULT 0 CHECK (financial_stress_level >= 0 AND financial_stress_level <= 10),
    support_network_score INTEGER DEFAULT 50 CHECK (support_network_score >= 0 AND support_network_score <= 100),
    notes TEXT,
    recorded_by UUID,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 环境变化记录表
CREATE TABLE IF NOT EXISTS environment_changes (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    change_type VARCHAR(50) NOT NULL,
    change_category VARCHAR(30) DEFAULT 'other',
    change_subtype VARCHAR(100),
    days_since_change INTEGER DEFAULT 0,
    impact_level VARCHAR(20) DEFAULT 'moderate',
    transition_status VARCHAR(30) DEFAULT 'in_progress',
    support_provided JSONB DEFAULT '[]',
    adjustment_notes TEXT,
    recorded_by UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 社交上下文表
CREATE TABLE IF NOT EXISTS social_contexts (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    peer_interaction_score INTEGER DEFAULT 50 CHECK (peer_interaction_score >= 0 AND peer_interaction_score <= 100),
    friendship_stability VARCHAR(20) DEFAULT 'stable',
    friend_count INTEGER DEFAULT 0,
    social_withdrawal BOOLEAN DEFAULT false,
    social_withdrawal_onset DATE,
    isolation_risk_level VARCHAR(20) DEFAULT 'low',
    bullying_experience BOOLEAN DEFAULT false,
    bullying_types JSONB DEFAULT '[]',
    peer_support_available BOOLEAN DEFAULT true,
    group_activity_participation INTEGER DEFAULT 0,
    social_preference VARCHAR(30) DEFAULT 'mixed',
    notes TEXT,
    recorded_by UUID,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 情绪安全感记录表
CREATE TABLE IF NOT EXISTS emotional_safety_records (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    safety_score INTEGER DEFAULT 70 CHECK (safety_score >= 0 AND safety_score <= 100),
    home_safety_rating INTEGER DEFAULT 70 CHECK (home_safety_rating >= 0 AND home_safety_rating <= 100),
    school_safety_rating INTEGER DEFAULT 70 CHECK (school_safety_rating >= 0 AND school_safety_rating <= 100),
    emotional_security_level VARCHAR(20) DEFAULT 'secure',
    trust_in_caregivers VARCHAR(20) DEFAULT 'trusting',
    anxiety_triggers JSONB DEFAULT '[]',
    coping_strategies JSONB DEFAULT '[]',
    stress_response VARCHAR(30) DEFAULT 'adaptive',
    notes TEXT,
    recorded_by UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 综合生态风险评估表（升级版）
CREATE TABLE IF NOT EXISTS ecological_risk_assessments (
    id SERIAL PRIMARY KEY,
    child_id UUID NOT NULL,
    family_stress_risk DECIMAL(5,2) DEFAULT 0,
    environment_transition_risk DECIMAL(5,2) DEFAULT 0,
    social_isolation_risk DECIMAL(5,2) DEFAULT 0,
    emotional_breakdown_risk DECIMAL(5,2) DEFAULT 0,
    overall_ecological_risk DECIMAL(5,2) DEFAULT 0,
    risk_context JSONB DEFAULT '{}',
    protective_factors JSONB DEFAULT '[]',
    vulnerability_factors JSONB DEFAULT '[]',
    ecological_summary TEXT,
    integrated_recommendations JSONB DEFAULT '[]',
    assessment_level VARCHAR(20) DEFAULT 'standard',
    assessed_by UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_family_contexts_child_id ON family_contexts(child_id);
CREATE INDEX IF NOT EXISTS idx_family_contexts_status ON family_contexts(family_status);
CREATE INDEX IF NOT EXISTS idx_environment_changes_child_id ON environment_changes(child_id);
CREATE INDEX IF NOT EXISTS idx_environment_changes_type ON environment_changes(change_type);
CREATE INDEX IF NOT EXISTS idx_social_contexts_child_id ON social_contexts(child_id);
CREATE INDEX IF NOT EXISTS idx_emotional_safety_child_id ON emotional_safety_records(child_id);
CREATE INDEX IF NOT EXISTS idx_ecological_risk_child_id ON ecological_risk_assessments(child_id);
CREATE INDEX IF NOT EXISTS idx_ecological_risk_level ON ecological_risk_assessments(overall_ecological_risk);

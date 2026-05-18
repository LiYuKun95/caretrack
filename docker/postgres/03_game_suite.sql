-- CareTrack Game Suite V1 - 游戏数据采集系统
-- 统一数据结构，支持行为分析、风险识别、AI模型训练

-- 游戏会话表
CREATE TABLE IF NOT EXISTS game_sessions (
    id SERIAL PRIMARY KEY,
    child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    game_type VARCHAR(50) NOT NULL,           -- 游戏类型标识
    game_name VARCHAR(100) NOT NULL,          -- 游戏显示名称
    category VARCHAR(30) NOT NULL,            -- 分类: attention/emotion/social/cognitive/behavior
    score JSONB NOT NULL,                      -- 游戏得分（各游戏自定义结构）
    metrics JSONB NOT NULL,                   -- 详细指标数据
    risk_flags JSONB DEFAULT '[]',           -- 风险标记数组
    duration_ms INTEGER,                      -- 游戏时长（毫秒）
    completed BOOLEAN DEFAULT true,            -- 是否完成
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_game_sessions_child_id ON game_sessions(child_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_game_type ON game_sessions(game_type);
CREATE INDEX IF NOT EXISTS idx_game_sessions_category ON game_sessions(category);
CREATE INDEX IF NOT EXISTS idx_game_sessions_created_at ON game_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_game_sessions_risk_flags ON game_sessions USING GIN(risk_flags);

-- 游戏配置表（定义所有标准游戏）
CREATE TABLE IF NOT EXISTS game_configs (
    id SERIAL PRIMARY KEY,
    game_type VARCHAR(50) UNIQUE NOT NULL,
    game_name VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL,
    description TEXT,
    instructions TEXT,
    config JSONB NOT NULL,                   -- 游戏特定配置
    risk_thresholds JSONB DEFAULT '{}',      -- 风险阈值配置
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 插入标准游戏配置
INSERT INTO game_configs (game_type, game_name, category, description, instructions, config, risk_thresholds) VALUES
-- 🧠 注意力类
('focus_click_test', '专注点击测试', 'attention',
 '测试儿童快速识别和点击目标的能力',
 '当看到目标出现时，尽快点击它。避免点击干扰项。',
 '{"targetDuration": 2000, "interferenceCount": 10, "targetCount": 15, "interferenceDuration": 500}',
 '{"reactionTimeThreshold": 800, "accuracyThreshold": 0.7}'),

('sustained_attention', '持续注意力测试', 'attention',
 '评估儿童长时间保持注意力的能力',
 '持续关注屏幕中心的目标。每当目标变化时尽快反应。',
 '{"sessionDuration": 60000, "targetInterval": 3000, "maxTargets": 20}',
 '{"missRateThreshold": 0.3, "varianceThreshold": 500}'),

-- 😊 情绪类
('emotion_picker', '情绪选择器', 'emotion',
 '让儿童选择自己当前的情绪状态',
 '请选择你现在感觉怎么样？你可以描述图片中小朋友的感受。',
 '{"emotionOptions": ["happy", "sad", "angry", "scared", "calm", "excited"], "imageSet": "faces_basic"}',
 '{"autoFlagEmotions": ["sad", "angry", "scared"], "consecutiveThreshold": 2}'),

('emotion_recognition', '情绪识别测试', 'emotion',
 '测试儿童识别他人情绪的能力',
 '看图片中小朋友的表情，猜猜他们现在感觉怎么样。',
 '{"trialCount": 12, "emotions": ["happy", "sad", "angry", "scared", "surprised", "neutral"], "responseTimeout": 5000}',
 '{"accuracyThreshold": 0.6}'),

-- 👥 社交类
('social_decision', '社交决策测试', 'social',
 '评估儿童在社交情境中的决策能力',
 '看看图片中发生了什么，你觉得应该怎么做？',
 '{"scenarioCount": 8, "scenarioTypes": ["sharing", "helping", "waiting", "taking_turns"], "responseOptions": 4}',
 '{"prosocialChoiceThreshold": 0.5}'),

('cooperation_test', '合作测试', 'social',
 '评估儿童与他人合作的能力',
 '和虚拟伙伴一起完成拼图。点击正确的部分来合作。',
 '{"puzzleSize": 4, "maxMoves": 20, "partnerReliability": 0.7}',
 '{"cooperationScoreThreshold": 0.5, "conflictCountThreshold": 3}'),

-- 🧩 认知类
('memory_match', '记忆配对', 'cognitive',
 '测试儿童的工作记忆和短期记忆能力',
 '记住卡片的位置，翻开两张相同的卡片配对。',
 '{"cardCount": 12, "maxAttempts": 24, "cardTypes": "emoji"}',
 '{"attemptsPerCardThreshold": 3, "timePerCardThreshold": 5000}'),

('pattern_recognition', '模式识别', 'cognitive',
 '测试儿童识别和预测模式的能力',
 '找出图形的规律，预测下一个应该是什么。',
 '{"patternLength": 4, "patternCount": 10, "difficultyLevels": ["easy", "medium", "hard"]}',
 '{"accuracyThreshold": 0.7, "responseTimeThreshold": 5000}'),

-- ⚡ 行为类
('go_nogo', '冲动控制测试', 'behavior',
 '评估儿童的冲动控制能力（Go/No-Go范式）',
 '当看到"开始"信号时点击，看到"停止"信号时不点击。',
 '{"goTrials": 30, "nogoTrials": 10, "signalDuration": 500, "isi": [1000, 2000, 3000]}',
 '{"commissionErrorThreshold": 0.3, "omissionErrorThreshold": 0.2}'),

('stress_response', '压力反应测试', 'behavior',
 '评估儿童在压力情境下的反应',
 '这是一个限时任务。尽量又快又准地完成。',
 '{"taskDuration": 30000, "difficultyProgression": true, "errorPenalty": true}',
 '{"stressScoreThreshold": 0.7, "anxietyIndicatorThreshold": 0.5}')
ON CONFLICT (game_type) DO NOTHING;

COMMENT ON TABLE game_sessions IS 'CareTrack Game Suite V1 - 统一游戏数据存储';
COMMENT ON TABLE game_configs IS '游戏配置表 - 定义所有标准游戏模块';

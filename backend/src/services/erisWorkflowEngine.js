/**
 * CareTrack ERIS 工作流引擎
 * Environment & Risk Intelligence System - Main Engine
 * 
 * 核心功能：
 * 1. 整合行为数据与环境上下文
 * 2. 执行综合生态风险评估
 * 3. 生成多种报告格式
 * 4. 提供决策支持
 */

const ContextCollector = require('./contextCollector');
const EcologicalRiskAssessor = require('./ecologicalRiskAssessor');
const ERISReportGenerator = require('./erisReportGenerator');
const BehaviorAnalysisEngine = require('./behaviorAnalysisEngine');
const { Pool } = require('pg');

class ERISWorkflowEngine {
  constructor() {
    this.contextCollector = new ContextCollector();
    this.ecologicalAssessor = new EcologicalRiskAssessor();
    this.reportGenerator = new ERISReportGenerator();
    this.behaviorAnalyzer = new BehaviorAnalysisEngine();
  }

  /**
   * 初始化数据库连接
   */
  async initPool() {
    if (!this.pool) {
      this.pool = new Pool({
        host: process.env.DB_HOST || '10.8.0.202',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'caretrack',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres'
      });
    }
    return this.pool;
  }

  /**
   * 执行完整的 ERIS 评估
   * @param {UUID} childId - 儿童ID
   * @param {Object} options - 选项
   * @returns {Object} 评估结果
   */
  async runAssessment(childId, options = {}) {
    const pool = await this.initPool();
    
    try {
      // 步骤 1: 收集环境上下文
      const context = await this.contextCollector.collectFullContext(childId);

      // 步骤 2: 收集行为数据
      const behaviorData = await this.collectBehaviorData(pool, childId);

      // 步骤 3: 执行生态风险评估
      const assessment = await this.ecologicalAssessor.assessEcologicalRisk(
        childId,
        behaviorData
      );

      // 步骤 4: 保存评估结果
      const savedAssessment = await this.saveEcologicalAssessment(pool, childId, assessment);

      // 步骤 5: 生成报告
      const reports = this.generateReports(assessment, context, {});

      return {
        success: true,
        assessment_id: savedAssessment.id,
        child_id: childId,
        assessment: assessment,
        reports: reports,
        context: context,
        behavior_data: behaviorData ? {
          hasData: true,
          summary: this.summarizeBehaviorData(behaviorData)
        } : { hasData: false },
        executed_at: new Date().toISOString()
      };

    } catch (error) {
      console.error('ERIS assessment error:', error);
      throw error;
    }
  }

  /**
   * 收集行为数据
   */
  async collectBehaviorData(pool, childId) {
    const client = await pool.connect();
    
    try {
      // 获取最近的游戏会话
      const sessionsResult = await client.query(
        `SELECT * FROM game_sessions 
         WHERE child_id = $1 
         AND created_at > NOW() - INTERVAL '30 days'
         ORDER BY created_at DESC`,
        [childId]
      );

      if (sessionsResult.rows.length === 0) {
        return null;
      }

      // 获取当前行为评分
      const scoreResult = await client.query(
        `SELECT * FROM behavior_scores 
         WHERE child_id = $1 
         ORDER BY created_at DESC LIMIT 1`,
        [childId]
      );

      // 获取风险评估
      const riskResult = await client.query(
        `SELECT * FROM risk_assessments 
         WHERE child_id = $1 
         ORDER BY created_at DESC LIMIT 1`,
        [childId]
      );

      const sessions = sessionsResult.rows;
      const currentScore = scoreResult.rows[0];
      const riskAssessment = riskResult.rows[0];

      // 如果没有评分，计算
      let scores = currentScore;
      if (!scores && sessions.length > 0) {
        scores = this.behaviorAnalyzer.computeBehaviorScores(sessions);
      }

      // 整理行为数据
      const behaviorData = {
        sessions: sessions,
        currentScore: scores,
        riskAssessment: riskAssessment,
        hasSocialData: sessions.some(s => s.category === 'social'),
        overall_score: scores?.overall_score || 0,
        hasRiskIndicators: riskAssessment?.risk_flags?.length > 0,
        riskIndicators: riskAssessment?.risk_flags?.map(f => f.type) || [],
        impulsivity_risk: riskAssessment?.impulsivity_risk || false,
        emotional_instability: riskAssessment?.emotional_instability || false,
        social_withdrawal: riskAssessment?.social_withdrawal || false,
        attention_decline: riskAssessment?.attention_decline || false,
        highStressResponse: sessions.some(s => 
          s.game_type === 'stress_response' && 
          (s.metrics?.stressScore > 70 || s.metrics?.anxietyIndicator > 50)
        )
      };

      return behaviorData;

    } finally {
      client.release();
    }
  }

  /**
   * 总结行为数据
   */
  summarizeBehaviorData(behaviorData) {
    if (!behaviorData) return null;

    return {
      sessionCount: behaviorData.sessions?.length || 0,
      overallScore: behaviorData.overall_score,
      attentionScore: behaviorData.currentScore?.attention_score,
      emotionScore: behaviorData.currentScore?.emotion_stability,
      socialScore: behaviorData.currentScore?.social_adaptation,
      cognitiveScore: behaviorData.currentScore?.cognitive_score,
      riskIndicators: behaviorData.riskIndicators,
      latestAssessment: behaviorData.riskAssessment?.risk_level
    };
  }

  /**
   * 保存生态风险评估
   */
  async saveEcologicalAssessment(pool, childId, assessment) {
    const client = await pool.connect();

    try {
      const result = await client.query(
        `INSERT INTO ecological_risk_assessments 
         (child_id, family_stress_risk, environment_transition_risk, 
          social_isolation_risk, emotional_breakdown_risk, overall_ecological_risk,
          risk_context, protective_factors, vulnerability_factors,
          ecological_summary, integrated_recommendations, assessment_level)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING *`,
        [
          childId,
          assessment.assessment.family_stress_risk.score,
          assessment.assessment.environment_transition_risk.score,
          assessment.assessment.social_isolation_risk.score,
          assessment.assessment.emotional_breakdown_risk.score,
          assessment.assessment.overall_ecological_risk,
          JSON.stringify(assessment.risk_context),
          JSON.stringify(assessment.protective_factors),
          JSON.stringify(assessment.vulnerability_factors),
          assessment.ecological_summary,
          JSON.stringify(assessment.integrated_recommendations),
          assessment.assessment_level
        ]
      );

      return result.rows[0];
    } finally {
      client.release();
    }
  }

  /**
   * 生成报告
   */
  generateReports(assessment, context, childInfo) {
    return {
      full_report: this.reportGenerator.generateFullReport(assessment, context, childInfo),
      parent_report: this.reportGenerator.generateParentFriendlyReport(assessment, childInfo),
      risk_alert: this.generateRiskAlert(assessment)
    };
  }

  /**
   * 生成风险警报
   */
  generateRiskAlert(assessment) {
    const { assessment: riskAssessment } = assessment;

    const alertLevels = {
      low: { level: 'info', icon: '✅', urgency: 'low' },
      medium: { level: 'warning', icon: '⚠️', urgency: 'medium' },
      high: { level: 'urgent', icon: '🚨', urgency: 'high' }
    };

    const alertInfo = alertLevels[riskAssessment.risk_level.code] || alertLevels.low;

    return {
      alert_id: `eris_alert_${Date.now()}`,
      alert_level: alertInfo.level,
      urgency: alertInfo.urgency,
      icon: alertInfo.icon,
      title: `${alertInfo.icon} ${riskAssessment.risk_level.label}评估报告`,
      risk_level: riskAssessment.risk_level.code,
      risk_score: riskAssessment.overall_ecological_risk,
      primary_concern: assessment.risk_context.primary_risk,
      risk_interactions: assessment.risk_context.risk_interaction,
      recommended_action: this.getRecommendedAction(riskAssessment.risk_level.code),
      requires_follow_up: riskAssessment.risk_level.code !== 'low',
      created_at: new Date().toISOString()
    };
  }

  /**
   * 获取建议行动
   */
  getRecommendedAction(riskLevel) {
    const actions = {
      high: '立即与专业人员联系，制定紧急干预计划。',
      medium: '在近期与专业人员讨论，考虑进行深入评估。',
      low: '继续常规监测，保持当前支持。'
    };
    return actions[riskLevel] || actions.low;
  }

  /**
   * 获取儿童评估历史
   */
  async getAssessmentHistory(childId, options = {}) {
    const pool = await this.initPool();
    const { limit = 10, offset = 0 } = options;

    const client = await pool.connect();

    try {
      const result = await client.query(
        `SELECT * FROM ecological_risk_assessments 
         WHERE child_id = $1 
         ORDER BY created_at DESC 
         LIMIT $2 OFFSET $3`,
        [childId, limit, offset]
      );

      return result.rows.map(row => ({
        ...row,
        risk_context: typeof row.risk_context === 'string' 
          ? JSON.parse(row.risk_context) 
          : row.risk_context,
        protective_factors: typeof row.protective_factors === 'string'
          ? JSON.parse(row.protective_factors)
          : row.protective_factors,
        vulnerability_factors: typeof row.vulnerability_factors === 'string'
          ? JSON.parse(row.vulnerability_factors)
          : row.vulnerability_factors,
        integrated_recommendations: typeof row.integrated_recommendations === 'string'
          ? JSON.parse(row.integrated_recommendations)
          : row.integrated_recommendations
      }));
    } finally {
      client.release();
    }
  }

  /**
   * 获取最新评估
   */
  async getLatestAssessment(childId) {
    const history = await this.getAssessmentHistory(childId, { limit: 1 });
    return history.length > 0 ? history[0] : null;
  }

  /**
   * 保存上下文数据
   */
  async saveContextData(pool, childId, contextType, data, recordedBy = null) {
    switch (contextType) {
      case 'family':
        return await this.contextCollector.saveFamilyContext(pool, childId, data, recordedBy);
      case 'environment':
        return await this.contextCollector.saveEnvironmentChange(pool, childId, data, recordedBy);
      case 'social':
        return await this.contextCollector.saveSocialContext(pool, childId, data, recordedBy);
      case 'emotional':
        return await this.contextCollector.saveEmotionalSafety(pool, childId, data, recordedBy);
      default:
        throw new Error(`Unknown context type: ${contextType}`);
    }
  }

  /**
   * 获取上下文数据
   */
  async getContextData(childId, contextType = null) {
    const pool = await this.initPool();
    const client = await pool.connect();

    try {
      if (contextType) {
        return await this.getSpecificContext(client, childId, contextType);
      }
      return await this.contextCollector.collectFullContext(childId);
    } finally {
      client.release();
    }
  }

  /**
   * 获取特定上下文
   */
  async getSpecificContext(client, childId, contextType) {
    const queries = {
      family: () => client.query(
        'SELECT * FROM family_contexts WHERE child_id = $1 ORDER BY created_at DESC LIMIT 1',
        [childId]
      ),
      environment: () => client.query(
        'SELECT * FROM environment_changes WHERE child_id = $1 ORDER BY created_at DESC LIMIT 10',
        [childId]
      ),
      social: () => client.query(
        'SELECT * FROM social_contexts WHERE child_id = $1 ORDER BY created_at DESC LIMIT 1',
        [childId]
      ),
      emotional: () => client.query(
        'SELECT * FROM emotional_safety_records WHERE child_id = $1 ORDER BY created_at DESC LIMIT 1',
        [childId]
      )
    };

    const result = await queries[contextType]();
    return result.rows;
  }

  /**
   * 获取趋势数据
   */
  async getTrendData(childId, days = 90) {
    const pool = await this.initPool();
    const client = await pool.connect();

    try {
      const result = await client.query(
        `SELECT * FROM ecological_risk_assessments 
         WHERE child_id = $1 
         AND created_at > NOW() - INTERVAL '${days} days'
         ORDER BY created_at ASC`,
        [childId]
      );

      return {
        assessments: result.rows,
        trend_summary: this.calculateTrendSummary(result.rows)
      };
    } finally {
      client.release();
    }
  }

  /**
   * 计算趋势摘要
   */
  calculateTrendSummary(assessments) {
    if (assessments.length < 2) {
      return { trend: 'insufficient_data', message: '数据不足，无法分析趋势' };
    }

    const first = assessments[0];
    const last = assessments[assessments.length - 1];

    const overallChange = last.overall_ecological_risk - first.overall_ecological_risk;

    let trend = 'stable';
    let direction = '';

    if (overallChange < -5) {
      trend = 'improving';
      direction = '改善中';
    } else if (overallChange > 5) {
      trend = 'worsening';
      direction = '需要关注';
    } else {
      direction = '保持稳定';
    }

    return {
      trend,
      direction,
      overall_change: Math.round(overallChange * 10) / 10,
      assessment_count: assessments.length,
      period_start: first.created_at,
      period_end: last.created_at
    };
  }
}

module.exports = ERISWorkflowEngine;

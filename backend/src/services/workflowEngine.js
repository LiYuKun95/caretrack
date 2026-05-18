/**
 * CareTrack AI 工作流引擎
 * AI Workflow Engine V1
 * 
 * 核心功能：
 * 1. 事件驱动的行为分析
 * 2. 规则引擎风险评估
 * 3. AI 解释层生成报告
 * 4. 家长报告和风险预警
 */

const EventTrigger = require('./eventTrigger');
const RuleEngine = require('./ruleEngine');
const AIInterpreter = require('./aiInterpreter');
const { Pool } = require('pg');

class WorkflowEngine {
  constructor() {
    this.eventTrigger = new EventTrigger();
    this.ruleEngine = new RuleEngine();
    this.aiInterpreter = new AIInterpreter();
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
   * 执行完整工作流
   * @param {UUID} childId - 儿童ID
   * @param {Object} options - 选项
   * @returns {Object} 工作流结果
   */
  async runWorkflow(childId, options = {}) {
    const pool = await this.initPool();
    
    try {
      // 步骤 1: 获取行为数据
      const behaviorData = await this.gatherBehaviorData(pool, childId);
      
      if (!behaviorData.sessions || behaviorData.sessions.length === 0) {
        return {
          success: false,
          message: '没有足够的游戏数据进行工作流分析',
          child_id: childId
        };
      }

      // 步骤 2: 事件触发检测
      const triggeredEvents = this.eventTrigger.detectTriggers(
        behaviorData.currentScores,
        behaviorData.sessions,
        behaviorData.historicalScores
      );

      // 步骤 3: 保存工作流事件
      const workflowEvents = this.eventTrigger.createWorkflowEvents(childId, triggeredEvents);
      const savedEvents = await this.eventTrigger.saveWorkflowEvents(pool, workflowEvents);

      // 步骤 4: 应用规则引擎
      const ruleResult = this.ruleEngine.applyRules(
        savedEvents.map(e => ({
          event_type: e.event_type,
          payload: { severity: workflowEvents.find(w => w.event_type === e.event_type)?.payload?.severity || 'low' }
        })),
        behaviorData.currentScores
      );

      // 步骤 5: 生成 AI 解释
      const aiSummary = this.aiInterpreter.generateSummary(
        ruleResult,
        behaviorData.currentScores,
        behaviorData.childInfo
      );

      // 步骤 6: 生成决策
      const decision = await this.createAIDecision(pool, childId, savedEvents, ruleResult, aiSummary);

      // 步骤 7: 更新事件状态
      await this.updateEventStatus(pool, savedEvents, decision.id);

      // 步骤 8: 生成输出
      const outputs = this.generateOutputs(aiSummary, decision, behaviorData.childInfo);

      return {
        success: true,
        workflow_id: decision.id,
        child_id: childId,
        events: savedEvents,
        rule_result: ruleResult,
        ai_summary: aiSummary,
        decision: decision,
        outputs: outputs,
        executed_at: new Date().toISOString()
      };

    } catch (error) {
      console.error('Workflow execution error:', error);
      throw error;
    }
  }

  /**
   * 收集行为数据
   */
  async gatherBehaviorData(pool, childId) {
    const client = await pool.connect();
    
    try {
      // 获取儿童信息
      const childResult = await client.query(
        'SELECT * FROM children WHERE id = $1',
        [childId]
      );
      const childInfo = childResult.rows[0] || {};

      // 获取游戏会话（最近30天）
      const sessionsResult = await client.query(
        `SELECT * FROM game_sessions 
         WHERE child_id = $1 
         AND created_at > NOW() - INTERVAL '30 days'
         ORDER BY created_at DESC`,
        [childId]
      );
      const sessions = sessionsResult.rows;

      // 获取当前行为评分
      const currentScoreResult = await client.query(
        `SELECT * FROM behavior_scores 
         WHERE child_id = $1 
         ORDER BY created_at DESC LIMIT 1`,
        [childId]
      );
      const currentScores = currentScoreResult.rows[0] || {
        attention_score: 0,
        emotion_stability: 0,
        social_adaptation: 0,
        cognitive_score: 0,
        overall_score: 0
      };

      // 如果没有评分，从会话计算
      if (currentScores.attention_score === 0 && sessions.length > 0) {
        const BehaviorAnalysisEngine = require('./behaviorAnalysisEngine');
        const analyzer = new BehaviorAnalysisEngine();
        currentScores = analyzer.computeBehaviorScores(sessions);
      }

      // 获取历史评分
      const historicalResult = await client.query(
        `SELECT * FROM behavior_scores 
         WHERE child_id = $1 
         ORDER BY created_at DESC LIMIT 10`,
        [childId]
      );
      const historicalScores = historicalResult.rows;

      return {
        childInfo,
        sessions,
        currentScores,
        historicalScores
      };
    } finally {
      client.release();
    }
  }

  /**
   * 创建 AI 决策
   */
  async createAIDecision(pool, childId, events, ruleResult, aiSummary) {
    const client = await pool.connect();
    
    try {
      const reasons = this.ruleEngine.generateReasons(ruleResult.triggered_rules || []);
      const recommendations = this.aiInterpreter.generateRecommendations(ruleResult.triggered_rules || []);
      const actionType = this.ruleEngine.determineActionType(ruleResult);

      const result = await client.query(
        `INSERT INTO ai_decisions 
         (child_id, event_id, risk_level, risk_score, reasons, ai_summary, recommendations, action_type, output_data)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          childId,
          events.length > 0 ? events[0].id : null,
          ruleResult.risk_level,
          ruleResult.total_risk_score,
          JSON.stringify(reasons),
          JSON.stringify(aiSummary),
          JSON.stringify(recommendations),
          actionType,
          JSON.stringify({
            triggered_events: events.map(e => e.event_type),
            risk_indicators: ruleResult.risk_indicators,
            severity_breakdown: ruleResult.severity_breakdown
          })
        ]
      );

      return result.rows[0];
    } finally {
      client.release();
    }
  }

  /**
   * 更新事件状态
   */
  async updateEventStatus(pool, events, decisionId) {
    if (!events || events.length === 0) return;

    const client = await pool.connect();
    try {
      for (const event of events) {
        await client.query(
          `UPDATE ai_workflow_events 
           SET processing_status = 'completed', processed_at = NOW()
           WHERE id = $1`,
          [event.id]
        );
      }
    } finally {
      client.release();
    }
  }

  /**
   * 生成输出
   */
  generateOutputs(aiSummary, decision, childInfo) {
    const outputs = {
      parent_report: this.aiInterpreter.generateParentReport(aiSummary, childInfo),
      risk_alert: this.aiInterpreter.generateRiskAlert(aiSummary),
      recommendations: this.aiInterpreter.generateRecommendations(
        decision.output_data?.triggered_events?.map(type => ({
          event_type: type,
          severity: 'medium'
        })) || []
      )
    };

    return outputs;
  }

  /**
   * 手动触发工作流
   * @param {UUID} childId - 儿童ID
   * @param {Array} events - 预定义事件列表
   * @returns {Object} 工作流结果
   */
  async triggerWorkflow(childId, events = []) {
    const pool = await this.initPool();

    try {
      // 保存预定义事件
      const savedEvents = [];
      if (events.length > 0) {
        const client = await pool.connect();
        try {
          for (const event of events) {
            const result = await client.query(
              `INSERT INTO ai_workflow_events 
               (child_id, event_type, trigger_source, payload, processing_status)
               VALUES ($1, $2, $3, $4, $5)
               RETURNING *`,
              [
                childId,
                event.event_type,
                'manual_trigger',
                JSON.stringify(event.payload || {}),
                'pending'
              ]
            );
            savedEvents.push(result.rows[0]);
          }
        } finally {
          client.release();
        }
      }

      // 收集数据并执行工作流
      const behaviorData = await this.gatherBehaviorData(pool, childId);

      // 应用规则引擎
      const ruleResult = this.ruleEngine.applyRules(
        savedEvents.map(e => ({
          event_type: e.event_type,
          payload: e.payload
        })),
        behaviorData.currentScores
      );

      // 生成 AI 解释
      const aiSummary = this.aiInterpreter.generateSummary(
        ruleResult,
        behaviorData.currentScores,
        behaviorData.childInfo
      );

      // 创建决策
      const decision = await this.createAIDecision(pool, childId, savedEvents, ruleResult, aiSummary);

      // 生成输出
      const outputs = this.generateOutputs(aiSummary, decision, behaviorData.childInfo);

      return {
        success: true,
        workflow_id: decision.id,
        child_id: childId,
        events: savedEvents,
        decision: decision,
        outputs: outputs,
        executed_at: new Date().toISOString()
      };

    } catch (error) {
      console.error('Manual trigger error:', error);
      throw error;
    }
  }

  /**
   * 获取儿童 AI 决策历史
   * @param {UUID} childId - 儿童ID
   * @param {Object} options - 选项
   * @returns {Array} 决策历史
   */
  async getDecisionHistory(childId, options = {}) {
    const pool = await this.initPool();
    const { limit = 10, offset = 0 } = options;

    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT d.*, e.event_type, e.created_at as event_time
         FROM ai_decisions d
         LEFT JOIN ai_workflow_events e ON d.event_id = e.id
         WHERE d.child_id = $1
         ORDER BY d.created_at DESC
         LIMIT $2 OFFSET $3`,
        [childId, limit, offset]
      );

      return result.rows.map(row => ({
        ...row,
        reasons: typeof row.reasons === 'string' ? JSON.parse(row.reasons) : row.reasons,
        recommendations: typeof row.recommendations === 'string' ? JSON.parse(row.recommendations) : row.recommendations,
        ai_summary: typeof row.ai_summary === 'string' ? JSON.parse(row.ai_summary) : row.ai_summary
      }));
    } finally {
      client.release();
    }
  }

  /**
   * 获取最新决策
   * @param {UUID} childId - 儿童ID
   * @returns {Object} 最新决策
   */
  async getLatestDecision(childId) {
    const history = await this.getDecisionHistory(childId, { limit: 1 });
    return history.length > 0 ? history[0] : null;
  }

  /**
   * 获取儿童工作流事件历史
   * @param {UUID} childId - 儿童ID
   * @param {Object} options - 选项
   * @returns {Array} 事件历史
   */
  async getEventHistory(childId, options = {}) {
    const pool = await this.initPool();
    const { limit = 20, status } = options;

    const client = await pool.connect();
    try {
      let query = `SELECT * FROM ai_workflow_events WHERE child_id = $1`;
      const params = [childId];

      if (status) {
        query += ` AND processing_status = $2`;
        params.push(status);
      }

      query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
      params.push(limit);

      const result = await client.query(query, params);

      return result.rows.map(row => ({
        ...row,
        payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload
      }));
    } finally {
      client.release();
    }
  }

  /**
   * 获取统计数据
   * @param {UUID} childId - 儿童ID
   * @returns {Object} 统计信息
   */
  async getStatistics(childId) {
    const pool = await this.initPool();
    const client = await pool.connect();

    try {
      // 事件统计
      const eventStats = await client.query(
        `SELECT event_type, processing_status, COUNT(*) as count
         FROM ai_workflow_events
         WHERE child_id = $1
         GROUP BY event_type, processing_status`,
        [childId]
      );

      // 决策统计
      const decisionStats = await client.query(
        `SELECT risk_level, action_type, COUNT(*) as count
         FROM ai_decisions
         WHERE child_id = $1
         GROUP BY risk_level, action_type`,
        [childId]
      );

      // 最近30天趋势
      const trendStats = await client.query(
        `SELECT DATE(created_at) as date, 
                COUNT(*) as decisions,
                AVG(risk_score) as avg_risk_score
         FROM ai_decisions
         WHERE child_id = $1 AND created_at > NOW() - INTERVAL '30 days'
         GROUP BY DATE(created_at)
         ORDER BY date DESC`,
        [childId]
      );

      return {
        event_stats: eventStats.rows,
        decision_stats: decisionStats.rows,
        trend: trendStats.rows,
        generated_at: new Date().toISOString()
      };
    } finally {
      client.release();
    }
  }
}

module.exports = WorkflowEngine;

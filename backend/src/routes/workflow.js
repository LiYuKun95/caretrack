/**
 * CareTrack AI 工作流 API 路由
 * AI Workflow Engine V1
 * 
 * API 端点：
 * POST /api/workflow/trigger - 触发工作流
 * POST /api/workflow/run/:childId - 运行完整工作流
 * GET /api/workflow/decision/:childId - 获取 AI 决策
 * GET /api/workflow/events/:childId - 获取工作流事件
 * GET /api/workflow/statistics/:childId - 获取统计数据
 */

const express = require('express');
const router = express.Router();
const WorkflowEngine = require('../services/workflowEngine');

const workflowEngine = new WorkflowEngine();

/**
 * POST /api/workflow/trigger
 * 手动触发工作流事件
 */
router.post('/trigger', async (req, res) => {
  try {
    const { child_id, events } = req.body;

    if (!child_id) {
      return res.status(400).json({
        error: 'child_id is required'
      });
    }

    if (!events || !Array.isArray(events) || events.length === 0) {
      return res.status(400).json({
        error: 'events array is required and must not be empty'
      });
    }

    const result = await workflowEngine.triggerWorkflow(child_id, events);

    res.json({
      success: true,
      message: '工作流已触发',
      workflow_id: result.workflow_id,
      events_triggered: events.length,
      risk_level: result.decision.risk_level,
      risk_score: result.decision.risk_score
    });

  } catch (error) {
    console.error('Workflow trigger error:', error);
    res.status(500).json({
      error: '工作流触发失败',
      message: error.message
    });
  }
});

/**
 * POST /api/workflow/run/:childId
 * 运行完整的 AI 工作流
 */
router.post('/run/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const options = req.body || {};

    const result = await workflowEngine.runWorkflow(childId, options);

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json({
      success: true,
      message: '工作流执行完成',
      workflow_id: result.workflow_id,
      summary: {
        events_detected: result.events.length,
        risk_level: result.rule_result.risk_level,
        risk_score: result.rule_result.total_risk_score,
        triggered_rules: result.rule_result.triggered_rules.map(r => r.event_type),
        action_type: result.decision.action_type
      },
      outputs: {
        has_parent_report: !!result.outputs.parent_report,
        has_risk_alert: !!result.outputs.risk_alert,
        recommendation_count: result.outputs.recommendations?.length || 0
      },
      executed_at: result.executed_at
    });

  } catch (error) {
    console.error('Workflow run error:', error);
    res.status(500).json({
      error: '工作流执行失败',
      message: error.message
    });
  }
});

/**
 * GET /api/workflow/decision/:childId
 * 获取 AI 决策结果
 */
router.get('/decision/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { latest, limit = 10, offset = 0 } = req.query;

    let decisions;

    if (latest === 'true') {
      // 获取最新决策
      const latestDecision = await workflowEngine.getLatestDecision(childId);
      decisions = latestDecision ? [latestDecision] : [];
    } else {
      // 获取决策历史
      decisions = await workflowEngine.getDecisionHistory(childId, {
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
    }

    if (decisions.length === 0) {
      return res.json({
        success: true,
        data: [],
        message: '暂无决策记录'
      });
    }

    // 格式化响应
    const formattedDecisions = decisions.map(d => ({
      id: d.id,
      child_id: d.child_id,
      risk_level: d.risk_level,
      risk_score: parseFloat(d.risk_score),
      action_type: d.action_type,
      event_type: d.event_type,
      reasons: d.reasons,
      ai_summary: d.ai_summary,
      recommendations: d.recommendations,
      created_at: d.created_at
    }));

    res.json({
      success: true,
      count: formattedDecisions.length,
      data: latest === 'true' ? formattedDecisions[0] : formattedDecisions
    });

  } catch (error) {
    console.error('Get decision error:', error);
    res.status(500).json({
      error: '获取决策失败',
      message: error.message
    });
  }
});

/**
 * GET /api/workflow/decision/:childId/report
 * 获取家长报告
 */
router.get('/decision/:childId/report', async (req, res) => {
  try {
    const { childId } = req.params;

    const latestDecision = await workflowEngine.getLatestDecision(childId);

    if (!latestDecision) {
      return res.status(404).json({
        error: 'No decision found'
      });
    }

    // 生成完整报告
    const report = workflowEngine.aiInterpreter.generateParentReport(
      latestDecision.ai_summary,
      {}
    );

    res.json({
      success: true,
      report: report
    });

  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({
      error: '获取报告失败',
      message: error.message
    });
  }
});

/**
 * GET /api/workflow/decision/:childId/alert
 * 获取风险预警
 */
router.get('/decision/:childId/alert', async (req, res) => {
  try {
    const { childId } = req.params;

    const latestDecision = await workflowEngine.getLatestDecision(childId);

    if (!latestDecision) {
      return res.status(404).json({
        error: 'No decision found'
      });
    }

    // 生成风险预警
    const alert = workflowEngine.aiInterpreter.generateRiskAlert(
      latestDecision.ai_summary
    );

    res.json({
      success: true,
      alert: alert
    });

  } catch (error) {
    console.error('Get alert error:', error);
    res.status(500).json({
      error: '获取预警失败',
      message: error.message
    });
  }
});

/**
 * GET /api/workflow/events/:childId
 * 获取工作流事件历史
 */
router.get('/events/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { limit = 20, status } = req.query;

    const events = await workflowEngine.getEventHistory(childId, {
      limit: parseInt(limit),
      status
    });

    const formattedEvents = events.map(e => ({
      id: e.id,
      child_id: e.child_id,
      event_type: e.event_type,
      trigger_source: e.trigger_source,
      severity: e.payload?.severity,
      processing_status: e.processing_status,
      created_at: e.created_at,
      processed_at: e.processed_at
    }));

    res.json({
      success: true,
      count: formattedEvents.length,
      data: formattedEvents
    });

  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      error: '获取事件失败',
      message: error.message
    });
  }
});

/**
 * GET /api/workflow/statistics/:childId
 * 获取工作流统计信息
 */
router.get('/statistics/:childId', async (req, res) => {
  try {
    const { childId } = req.params;

    const stats = await workflowEngine.getStatistics(childId);

    // 格式化统计信息
    const eventStats = {};
    stats.event_stats.forEach(s => {
      if (!eventStats[s.event_type]) {
        eventStats[s.event_type] = {};
      }
      eventStats[s.event_type][s.processing_status] = parseInt(s.count);
    });

    const decisionStats = {
      by_risk_level: {},
      by_action_type: {}
    };
    stats.decision_stats.forEach(s => {
      decisionStats.by_risk_level[s.risk_level] = parseInt(s.count);
      decisionStats.by_action_type[s.action_type] = parseInt(s.count);
    });

    res.json({
      success: true,
      statistics: {
        event_triggers: eventStats,
        decisions: decisionStats,
        trend: stats.trend,
        generated_at: stats.generated_at
      }
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      error: '获取统计失败',
      message: error.message
    });
  }
});

/**
 * POST /api/workflow/analyze
 * 分析并生成报告（便捷端点）
 */
router.post('/analyze', async (req, res) => {
  try {
    const { child_id } = req.body;

    if (!child_id) {
      return res.status(400).json({
        error: 'child_id is required'
      });
    }

    // 运行工作流
    const result = await workflowEngine.runWorkflow(child_id);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // 返回完整报告
    res.json({
      success: true,
      workflow_id: result.workflow_id,
      child_id: child_id,
      risk_assessment: {
        level: result.rule_result.risk_level,
        score: result.rule_result.total_risk_score,
        color: result.rule_result.risk_level_color
      },
      summary: result.ai_summary.summary,
      key_findings: result.ai_summary.key_findings,
      recommendations: result.outputs.recommendations,
      parent_report: result.outputs.parent_report,
      risk_alert: result.outputs.risk_alert,
      executed_at: result.executed_at
    });

  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({
      error: '分析失败',
      message: error.message
    });
  }
});

module.exports = router;

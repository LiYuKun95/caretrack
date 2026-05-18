/**
 * CareTrack ERIS API 路由
 * Environment & Risk Intelligence System
 * 
 * API 端点：
 * POST /api/eris/assess - 执行完整评估
 * GET /api/eris/assessment/:childId - 获取评估结果
 * GET /api/eris/assessment/:childId/report - 获取完整报告
 * GET /api/eris/assessment/:childId/parent-report - 获取家长报告
 * GET /api/eris/assessment/:childId/history - 获取评估历史
 * GET /api/eris/assessment/:childId/trend - 获取趋势数据
 * POST /api/eris/context/:childId - 保存上下文数据
 * GET /api/eris/context/:childId - 获取上下文数据
 */

const express = require('express');
const router = express.Router();
const ERISWorkflowEngine = require('../services/erisWorkflowEngine');
const ContextCollector = require('../services/contextCollector');

const erisEngine = new ERISWorkflowEngine();
const contextCollector = new ContextCollector();

/**
 * POST /api/eris/assess
 * 执行完整的 ERIS 评估
 */
router.post('/assess', async (req, res) => {
  try {
    const { child_id } = req.body;

    if (!child_id) {
      return res.status(400).json({
        error: 'child_id is required'
      });
    }

    const result = await erisEngine.runAssessment(child_id);

    res.json({
      success: true,
      assessment_id: result.assessment_id,
      child_id: child_id,
      summary: {
        overall_risk_level: result.assessment.assessment.risk_level.code,
        overall_risk_score: result.assessment.assessment.overall_ecological_risk,
        assessment_level: result.assessment.assessment_level,
        primary_concern: result.assessment.risk_context.primary_risk
      },
      reports: {
        has_full_report: !!result.reports.full_report,
        has_parent_report: !!result.reports.parent_report,
        has_risk_alert: !!result.reports.risk_alert
      },
      executed_at: result.executed_at
    });

  } catch (error) {
    console.error('ERIS assess error:', error);
    res.status(500).json({
      error: '评估执行失败',
      message: error.message
    });
  }
});

/**
 * GET /api/eris/assessment/:childId
 * 获取评估结果
 */
router.get('/assessment/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { latest } = req.query;

    let assessment;

    if (latest === 'true') {
      assessment = await erisEngine.getLatestAssessment(childId);
    } else {
      // 获取完整评估
      const result = await erisEngine.runAssessment(childId);
      assessment = result.assessment;
    }

    if (!assessment) {
      return res.status(404).json({
        error: 'No assessment found'
      });
    }

    res.json({
      success: true,
      assessment: assessment
    });

  } catch (error) {
    console.error('Get assessment error:', error);
    res.status(500).json({
      error: '获取评估失败',
      message: error.message
    });
  }
});

/**
 * GET /api/eris/assessment/:childId/report
 * 获取完整报告
 */
router.get('/assessment/:childId/report', async (req, res) => {
  try {
    const { childId } = req.params;

    const result = await erisEngine.runAssessment(childId);

    res.json({
      success: true,
      report: result.reports.full_report,
      assessment_id: result.assessment_id,
      generated_at: new Date().toISOString()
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
 * GET /api/eris/assessment/:childId/parent-report
 * 获取家长友好报告
 */
router.get('/assessment/:childId/parent-report', async (req, res) => {
  try {
    const { childId } = req.params;

    const result = await erisEngine.runAssessment(childId);

    res.json({
      success: true,
      report: result.reports.parent_report
    });

  } catch (error) {
    console.error('Get parent report error:', error);
    res.status(500).json({
      error: '获取家长报告失败',
      message: error.message
    });
  }
});

/**
 * GET /api/eris/assessment/:childId/alert
 * 获取风险警报
 */
router.get('/assessment/:childId/alert', async (req, res) => {
  try {
    const { childId } = req.params;

    const result = await erisEngine.runAssessment(childId);

    res.json({
      success: true,
      alert: result.reports.risk_alert
    });

  } catch (error) {
    console.error('Get alert error:', error);
    res.status(500).json({
      error: '获取风险警报失败',
      message: error.message
    });
  }
});

/**
 * GET /api/eris/assessment/:childId/history
 * 获取评估历史
 */
router.get('/assessment/:childId/history', async (req, res) => {
  try {
    const { childId } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    const history = await erisEngine.getAssessmentHistory(childId, {
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      count: history.length,
      data: history
    });

  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      error: '获取历史失败',
      message: error.message
    });
  }
});

/**
 * GET /api/eris/assessment/:childId/trend
 * 获取趋势数据
 */
router.get('/assessment/:childId/trend', async (req, res) => {
  try {
    const { childId } = req.params;
    const { days = 90 } = req.query;

    const trendData = await erisEngine.getTrendData(childId, parseInt(days));

    res.json({
      success: true,
      trend: trendData.trend_summary,
      assessments: trendData.assessments.map(a => ({
        id: a.id,
        overall_risk: a.overall_ecological_risk,
        family_stress: a.family_stress_risk,
        environment_transition: a.environment_transition_risk,
        social_isolation: a.social_isolation_risk,
        emotional_breakdown: a.emotional_breakdown_risk,
        created_at: a.created_at
      }))
    });

  } catch (error) {
    console.error('Get trend error:', error);
    res.status(500).json({
      error: '获取趋势失败',
      message: error.message
    });
  }
});

/**
 * POST /api/eris/context/:childId
 * 保存上下文数据
 */
router.post('/context/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { context_type, data } = req.body;

    if (!context_type || !data) {
      return res.status(400).json({
        error: 'context_type and data are required'
      });
    }

    const validTypes = ['family', 'environment', 'social', 'emotional'];
    if (!validTypes.includes(context_type)) {
      return res.status(400).json({
        error: `Invalid context_type. Must be one of: ${validTypes.join(', ')}`
      });
    }

    const pool = await erisEngine.initPool();
    const saved = await erisEngine.saveContextData(pool, childId, context_type, data);

    res.json({
      success: true,
      message: `${context_type} context saved`,
      data: saved
    });

  } catch (error) {
    console.error('Save context error:', error);
    res.status(500).json({
      error: '保存上下文失败',
      message: error.message
    });
  }
});

/**
 * GET /api/eris/context/:childId
 * 获取上下文数据
 */
router.get('/context/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { type } = req.query;

    const context = await erisEngine.getContextData(childId, type);

    res.json({
      success: true,
      context: context
    });

  } catch (error) {
    console.error('Get context error:', error);
    res.status(500).json({
      error: '获取上下文失败',
      message: error.message
    });
  }
});

/**
 * GET /api/eris/radar/:childId
 * 获取雷达图数据
 */
router.get('/radar/:childId', async (req, res) => {
  try {
    const { childId } = req.params;

    const result = await erisEngine.runAssessment(childId);

    const radarData = result.reports.full_report?.radarData;

    res.json({
      success: true,
      radar: radarData
    });

  } catch (error) {
    console.error('Get radar error:', error);
    res.status(500).json({
      error: '获取雷达图数据失败',
      message: error.message
    });
  }
});

module.exports = router;

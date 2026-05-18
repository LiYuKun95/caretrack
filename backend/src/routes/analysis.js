/**
 * CareTrack 行为分析 API
 * Behavior Intelligence Engine V1
 * 
 * 端点：
 * POST /api/analysis/compute - 计算行为评分和风险评估
 * GET /api/analysis/:childId - 获取分析结果
 * GET /api/analysis/:childId/history - 获取分析历史
 * GET /api/analysis/:childId/trends - 获取趋势分析
 * GET /api/risk/:childId - 获取风险评估
 * GET /api/risk/:childId/history - 获取风险历史
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const BehaviorAnalysisEngine = require('../services/behaviorAnalysisEngine');

const engine = new BehaviorAnalysisEngine();

/**
 * POST /api/analysis/compute
 * 计算指定儿童的行为评分和风险评估
 */
router.post('/compute', async (req, res) => {
  try {
    const { child_id, force_recompute = false } = req.body;

    if (!child_id) {
      return res.status(400).json({ error: '缺少必填字段: child_id' });
    }

    // 验证儿童是否存在
    const childCheck = await db.query(
      'SELECT id, name FROM children WHERE id = $1',
      [child_id]
    );

    if (childCheck.rows.length === 0) {
      return res.status(404).json({ error: '儿童不存在: ' + child_id });
    }

    // 获取最近的游戏会话（最近30天内）
    const sessionsQuery = `
      SELECT * FROM game_sessions
      WHERE child_id = $1
        AND created_at >= NOW() - INTERVAL '30 days'
      ORDER BY created_at DESC
    `;
    const sessionsResult = await db.query(sessionsQuery, [child_id]);
    const sessions = sessionsResult.rows;

    if (sessions.length === 0) {
      return res.status(200).json({
        message: '暂无游戏数据，无法进行分析',
        child_id: child_id,
        child_name: childCheck.rows[0].name,
        sessions_count: 0
      });
    }

    // 获取历史评分（用于趋势分析）
    const historyQuery = `
      SELECT * FROM behavior_scores
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT 10
    `;
    const historyResult = await db.query(historyQuery, [child_id]);
    const historicalScores = historyResult.rows;

    // 计算行为评分
    const behaviorScores = engine.computeBehaviorScores(sessions);

    // 风险评估
    const riskAssessment = engine.assessRisks(
      child_id,
      sessions,
      behaviorScores,
      historicalScores
    );

    // 保存行为评分
    const scoreInsertQuery = `
      INSERT INTO behavior_scores
        (child_id, attention_score, emotion_stability, social_adaptation, cognitive_score, overall_score, score_details, computed_from)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
    `;
    const scoreResult = await db.query(scoreInsertQuery, [
      child_id,
      behaviorScores.attention_score,
      behaviorScores.emotion_stability,
      behaviorScores.social_adaptation,
      behaviorScores.cognitive_score,
      behaviorScores.overall_score,
      JSON.stringify(behaviorScores.score_details),
      JSON.stringify(behaviorScores.computed_from)
    ]);

    // 保存风险评估
    const riskInsertQuery = `
      INSERT INTO risk_assessments
        (child_id, risk_level, risk_score, risk_flags, attention_decline, emotional_instability, social_withdrawal, impulsivity_risk, description, recommendations)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id
    `;
    const riskResult = await db.query(riskInsertQuery, [
      child_id,
      riskAssessment.risk_level,
      riskAssessment.risk_score,
      JSON.stringify(riskAssessment.risk_flags),
      riskAssessment.attention_decline,
      riskAssessment.emotional_instability,
      riskAssessment.social_withdrawal,
      riskAssessment.impulsivity_risk,
      riskAssessment.description,
      JSON.stringify(riskAssessment.recommendations)
    ]);

    // 保存分析历史
    await db.query(`
      INSERT INTO analysis_history (child_id, analysis_type, input_data, output_data)
      VALUES ($1, $2, $3, $4)
    `, [
      child_id,
      'full_analysis',
      JSON.stringify({ sessions_count: sessions.length }),
      JSON.stringify({ scores: behaviorScores, risk: riskAssessment })
    ]);

    res.status(201).json({
      success: true,
      child_id: child_id,
      child_name: childCheck.rows[0].name,
      sessions_analyzed: sessions.length,
      behavior_scores: behaviorScores,
      risk_assessment: riskAssessment,
      analysis_id: {
        scores: scoreResult.rows[0].id,
        risk: riskResult.rows[0].id
      }
    });

  } catch (error) {
    console.error('行为分析计算错误:', error);
    res.status(500).json({ error: '服务器错误: ' + error.message });
  }
});

/**
 * GET /api/analysis/:childId
 * 获取指定儿童的最新分析结果
 */
router.get('/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { include_history = 'false' } = req.query;

    // 获取儿童信息
    const childResult = await db.query(
      'SELECT id, name, created_at FROM children WHERE id = $1',
      [childId]
    );

    if (childResult.rows.length === 0) {
      return res.status(404).json({ error: '儿童不存在' });
    }

    // 获取最新评分
    const latestScore = await db.query(`
      SELECT * FROM behavior_scores
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `, [childId]);

    // 获取最新风险评估
    const latestRisk = await db.query(`
      SELECT * FROM risk_assessments
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `, [childId]);

    // 获取游戏统计
    const gameStats = await db.query(`
      SELECT 
        category,
        COUNT(*) as sessions,
        AVG((score->>'total')::float) as avg_score,
        MAX(created_at) as last_session
      FROM game_sessions
      WHERE child_id = $1
      GROUP BY category
    `, [childId]);

    const response = {
      child: {
        id: childResult.rows[0].id,
        name: childResult.rows[0].name,
        registered_at: childResult.rows[0].created_at
      },
      latest_analysis: latestScore.rows.length > 0 ? {
        scores: latestScore.rows[0],
        risk: latestRisk.rows[0] || null
      } : null,
      game_stats: gameStats.rows,
      summary: {
        total_sessions: gameStats.rows.reduce((sum, r) => sum + parseInt(r.sessions), 0),
        categories_active: gameStats.rows.length
      }
    };

    // 如果需要，包含历史数据
    if (include_history === 'true') {
      const scoreHistory = await db.query(`
        SELECT * FROM behavior_scores
        WHERE child_id = $1
        ORDER BY created_at DESC
        LIMIT 30
      `, [childId]);

      const riskHistory = await db.query(`
        SELECT * FROM risk_assessments
        WHERE child_id = $1
        ORDER BY created_at DESC
        LIMIT 30
      `, [childId]);

      response.history = {
        scores: scoreHistory.rows,
        risks: riskHistory.rows
      };

      // 计算趋势
      if (scoreHistory.rows.length >= 2) {
        response.trends = engine.analyzeTrends(scoreHistory.rows);
      }
    }

    res.json(response);

  } catch (error) {
    console.error('获取分析结果错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/analysis/:childId/history
 * 获取分析历史
 */
router.get('/:childId/history', async (req, res) => {
  try {
    const { childId } = req.params;
    const { limit = 30 } = req.query;

    // 获取评分历史
    const scoreHistory = await db.query(`
      SELECT * FROM behavior_scores
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `, [childId, parseInt(limit)]);

    // 获取风险历史
    const riskHistory = await db.query(`
      SELECT * FROM risk_assessments
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `, [childId, parseInt(limit)]);

    // 合并历史数据
    const mergedHistory = [];
    let scoreIndex = 0;
    let riskIndex = 0;

    while (scoreIndex < scoreHistory.rows.length || riskIndex < riskHistory.rows.length) {
      const score = scoreHistory.rows[scoreIndex];
      const risk = riskHistory.rows[riskIndex];

      if (!score) {
        mergedHistory.push({ risk: risk });
        riskIndex++;
      } else if (!risk) {
        mergedHistory.push({ scores: score });
        scoreIndex++;
      } else {
        const scoreTime = new Date(score.created_at).getTime();
        const riskTime = new Date(risk.created_at).getTime();

        if (scoreTime >= riskTime) {
          mergedHistory.push({ scores: score, created_at: score.created_at });
          scoreIndex++;
        } else {
          mergedHistory.push({ risk: risk, created_at: risk.created_at });
          riskIndex++;
        }
      }
    }

    res.json({
      child_id: childId,
      history: mergedHistory,
      summary: {
        scores_count: scoreHistory.rows.length,
        risks_count: riskHistory.rows.length
      }
    });

  } catch (error) {
    console.error('获取分析历史错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/analysis/:childId/trends
 * 获取趋势分析
 */
router.get('/:childId/trends', async (req, res) => {
  try {
    const { childId } = req.params;
    const { period = '30' } = req.query;

    // 获取指定时间段内的评分历史
    const historyQuery = `
      SELECT * FROM behavior_scores
      WHERE child_id = $1
        AND created_at >= NOW() - INTERVAL '${parseInt(period)} days'
      ORDER BY created_at ASC
    `;
    const historyResult = await db.query(historyQuery, [childId]);

    if (historyResult.rows.length < 2) {
      return res.status(200).json({
        child_id: childId,
        period_days: parseInt(period),
        has_trend: false,
        message: '数据不足，无法进行趋势分析',
        data_points: historyResult.rows.length
      });
    }

    // 计算趋势
    const trends = engine.analyzeTrends(historyResult.rows);

    res.json({
      child_id: childId,
      period_days: parseInt(period),
      data_points: historyResult.rows.length,
      trends: trends,
      raw_data: historyResult.rows.map(r => ({
        date: r.created_at,
        attention: r.attention_score,
        emotion: r.emotion_stability,
        social: r.social_adaptation,
        cognitive: r.cognitive_score,
        overall: r.overall_score
      }))
    });

  } catch (error) {
    console.error('获取趋势分析错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/risk/:childId
 * 获取指定儿童的最新风险评估
 */
router.get('/:childId', async (req, res) => {
  try {
    const { childId } = req.params;

    // 获取儿童信息
    const childResult = await db.query(
      'SELECT id, name FROM children WHERE id = $1',
      [childId]
    );

    if (childResult.rows.length === 0) {
      return res.status(404).json({ error: '儿童不存在' });
    }

    // 获取最新风险评估
    const latestRisk = await db.query(`
      SELECT * FROM risk_assessments
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `, [childId]);

    // 获取相关游戏会话的风险标记
    const recentRisks = await db.query(`
      SELECT 
        game_type,
        risk_flags,
        created_at
      FROM game_sessions
      WHERE child_id = $1
        AND jsonb_array_length(risk_flags) > 0
        AND created_at >= NOW() - INTERVAL '7 days'
      ORDER BY created_at DESC
    `, [childId]);

    // 汇总风险类型
    const riskTypeSummary = {};
    recentRisks.rows.forEach(session => {
      (session.risk_flags || []).forEach(flag => {
        const type = flag.type || 'unknown';
        if (!riskTypeSummary[type]) {
          riskTypeSummary[type] = { count: 0, latest: session.created_at };
        }
        riskTypeSummary[type].count++;
      });
    });

    res.json({
      child_id: childId,
      child_name: childResult.rows[0].name,
      latest_assessment: latestRisk.rows[0] || null,
      recent_game_risks: recentRisks.rows,
      risk_type_summary: riskTypeSummary
    });

  } catch (error) {
    console.error('获取风险评估错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * GET /api/risk/:childId/history
 * 获取风险历史
 */
router.get('/:childId/history', async (req, res) => {
  try {
    const { childId } = req.params;
    const { limit = 30 } = req.query;

    const result = await db.query(`
      SELECT * FROM risk_assessments
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `, [childId, parseInt(limit)]);

    // 统计风险等级分布
    const levelDistribution = {
      low: 0,
      medium: 0,
      high: 0
    };

    result.rows.forEach(r => {
      if (r.risk_level in levelDistribution) {
        levelDistribution[r.risk_level]++;
      }
    });

    res.json({
      child_id: childId,
      history: result.rows,
      level_distribution: levelDistribution,
      summary: {
        total_assessments: result.rows.length,
        current_level: result.rows[0]?.risk_level || 'unknown'
      }
    });

  } catch (error) {
    console.error('获取风险历史错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

/**
 * POST /api/analysis/batch
 * 批量分析多个儿童
 */
router.post('/batch', async (req, res) => {
  try {
    const { child_ids, force_recompute = false } = req.body;

    if (!child_ids || !Array.isArray(child_ids) || child_ids.length === 0) {
      return res.status(400).json({ error: '请提供有效的儿童ID数组' });
    }

    const results = [];

    for (const childId of child_ids) {
      try {
        // 获取儿童信息
        const childResult = await db.query(
          'SELECT id, name FROM children WHERE id = $1',
          [childId]
        );

        if (childResult.rows.length === 0) {
          results.push({
            child_id: childId,
            success: false,
            error: '儿童不存在'
          });
          continue;
        }

        // 获取最近的游戏会话
        const sessionsResult = await db.query(`
          SELECT * FROM game_sessions
          WHERE child_id = $1
            AND created_at >= NOW() - INTERVAL '30 days'
          ORDER BY created_at DESC
        `, [childId]);

        if (sessionsResult.rows.length === 0) {
          results.push({
            child_id: childId,
            child_name: childResult.rows[0].name,
            success: true,
            message: '暂无数据'
          });
          continue;
        }

        // 获取历史评分
        const historyResult = await db.query(`
          SELECT * FROM behavior_scores
          WHERE child_id = $1
          ORDER BY created_at DESC
          LIMIT 10
        `, [childId]);

        // 计算评分
        const behaviorScores = engine.computeBehaviorScores(sessionsResult.rows);
        const riskAssessment = engine.assessRisks(
          childId,
          sessionsResult.rows,
          behaviorScores,
          historyResult.rows
        );

        results.push({
          child_id: childId,
          child_name: childResult.rows[0].name,
          success: true,
          sessions_analyzed: sessionsResult.rows.length,
          risk_level: riskAssessment.risk_level,
          overall_score: behaviorScores.overall_score,
          risk_flags: riskAssessment.risk_flags
        });

      } catch (childError) {
        results.push({
          child_id: childId,
          success: false,
          error: childError.message
        });
      }
    }

    res.json({
      total: child_ids.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      results: results
    });

  } catch (error) {
    console.error('批量分析错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;

/**
 * CareTrack Game Suite V1 - 游戏 API
 * 统一接口处理所有小游戏数据提交
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 风险评估辅助函数
function evaluateRiskFlags(gameType, score, metrics, thresholds) {
  const flags = [];
  
  switch (gameType) {
    case 'focus_click_test':
      if (metrics.avgReactionTime > thresholds.reactionTimeThreshold) {
        flags.push({ type: 'attention_deficit', level: 'warning', message: '反应时间较长' });
      }
      if (metrics.accuracy < thresholds.accuracyThreshold) {
        flags.push({ type: 'focus_issue', level: 'warning', message: '准确率偏低' });
      }
      break;
      
    case 'sustained_attention':
      if (metrics.missRate > thresholds.missRateThreshold) {
        flags.push({ type: 'attention_fluctuation', level: 'warning', message: '注意力波动较大' });
      }
      if (metrics.reactionVariance > thresholds.varianceThreshold) {
        flags.push({ type: 'inconsistent_attention', level: 'notice', message: '注意力不一致' });
      }
      break;
      
    case 'emotion_picker':
      const negativeEmotions = ['sad', 'angry', 'scared'];
      const consecutiveNegative = metrics.consecutiveNegativeCount || 0;
      if (consecutiveNegative >= thresholds.consecutiveThreshold) {
        flags.push({ type: 'mood_concern', level: 'warning', message: '持续负面情绪' });
      }
      if (negativeEmotions.includes(metrics.lastEmotion)) {
        flags.push({ type: 'current_negative_mood', level: 'notice', message: '当前情绪偏负面' });
      }
      break;
      
    case 'emotion_recognition':
      if (metrics.accuracy < thresholds.accuracyThreshold) {
        flags.push({ type: 'emotion_recognition_difficulty', level: 'warning', message: '情绪识别能力偏低' });
      }
      break;
      
    case 'social_decision':
      if (metrics.prosocialScore < thresholds.prosocialChoiceThreshold) {
        flags.push({ type: 'social_skills_concern', level: 'warning', message: '社交决策偏向消极' });
      }
      break;
      
    case 'cooperation_test':
      if (metrics.cooperationScore < thresholds.cooperationScoreThreshold) {
        flags.push({ type: 'cooperation_difficulty', level: 'warning', message: '合作能力有待提升' });
      }
      if (metrics.conflictCount > thresholds.conflictCountThreshold) {
        flags.push({ type: 'high_conflict_behavior', level: 'warning', message: '冲突行为较多' });
      }
      break;
      
    case 'memory_match':
      if (metrics.avgAttemptsPerCard > thresholds.attemptsPerCardThreshold) {
        flags.push({ type: 'memory_difficulty', level: 'warning', message: '记忆能力偏弱' });
      }
      if (metrics.avgTimePerCard > thresholds.timePerCardThreshold) {
        flags.push({ type: 'slow_processing', level: 'notice', message: '信息处理较慢' });
      }
      break;
      
    case 'pattern_recognition':
      if (metrics.accuracy < thresholds.accuracyThreshold) {
        flags.push({ type: 'pattern_difficulty', level: 'warning', message: '模式识别能力偏低' });
      }
      if (metrics.avgResponseTime > thresholds.responseTimeThreshold) {
        flags.push({ type: 'slow_reasoning', level: 'notice', message: '推理速度较慢' });
      }
      break;
      
    case 'go_nogo':
      if (metrics.commissionErrorRate > thresholds.commissionErrorThreshold) {
        flags.push({ type: 'impulsivity', level: 'warning', message: '冲动控制困难' });
      }
      if (metrics.omissionErrorRate > thresholds.omissionErrorThreshold) {
        flags.push({ type: 'response_inhibition', level: 'notice', message: '反应抑制问题' });
      }
      break;
      
    case 'stress_response':
      if (metrics.stressScore > thresholds.stressScoreThreshold) {
        flags.push({ type: 'high_stress', level: 'warning', message: '压力反应较大' });
      }
      if (metrics.anxietyIndicator > thresholds.anxietyIndicatorThreshold) {
        flags.push({ type: 'anxiety_indicator', level: 'warning', message: '焦虑倾向' });
      }
      break;
  }
  
  // 通用高风险检测
  if (metrics.completed === false) {
    flags.push({ type: 'incomplete_session', level: 'notice', message: '游戏未完成' });
  }
  
  return flags;
}

// POST /api/games/submit - 统一游戏数据提交
router.post('/submit', async (req, res) => {
  try {
    const { child_id, game_type, score, metrics, risk_flags = [] } = req.body;
    
    // 验证必填字段
    if (!child_id || !game_type || !score || !metrics) {
      return res.status(400).json({ 
        error: '缺少必填字段: child_id, game_type, score, metrics' 
      });
    }
    
    // 获取游戏配置
    const configResult = await db.query(
      'SELECT * FROM game_configs WHERE game_type = $1 AND is_active = true',
      [game_type]
    );
    
    if (configResult.rows.length === 0) {
      return res.status(404).json({ error: '游戏类型不存在: ' + game_type });
    }
    
    const gameConfig = configResult.rows[0];
    const thresholds = gameConfig.risk_thresholds;
    
    // 自动评估风险标记
    const autoRiskFlags = evaluateRiskFlags(game_type, score, metrics, thresholds);
    const combinedRiskFlags = [...risk_flags, ...autoRiskFlags];
    
    // 写入游戏会话
    const result = await db.query(
      `INSERT INTO game_sessions 
       (child_id, game_type, game_name, category, score, metrics, risk_flags, duration_ms, completed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        child_id,
        game_type,
        gameConfig.game_name,
        gameConfig.category,
        JSON.stringify(score),
        JSON.stringify(metrics),
        JSON.stringify(combinedRiskFlags),
        metrics.duration_ms || null,
        metrics.completed !== false
      ]
    );
    
    res.status(201).json({
      success: true,
      message: '游戏数据保存成功',
      session_id: result.rows[0].id,
      risk_flags: combinedRiskFlags,
      summary: {
        total_score: score.total || score.finalScore || 0,
        risk_count: combinedRiskFlags.length,
        has_warnings: combinedRiskFlags.some(f => f.level === 'warning')
      }
    });
    
  } catch (error) {
    console.error('游戏数据保存错误:', error);
    res.status(500).json({ error: '服务器错误: ' + error.message });
  }
});

// GET /api/games/configs - 获取所有游戏配置
router.get('/configs', async (req, res) => {
  try {
    const { category } = req.query;
    
    let query = 'SELECT * FROM game_configs WHERE is_active = true';
    const params = [];
    
    if (category) {
      query += ' AND category = $1';
      params.push(category);
    }
    
    query += ' ORDER BY category, game_name';
    
    const result = await db.query(query, params);
    
    res.json({
      games: result.rows,
      categories: ['attention', 'emotion', 'social', 'cognitive', 'behavior']
    });
    
  } catch (error) {
    console.error('获取游戏配置错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// GET /api/games/history/:childId - 获取儿童游戏历史
router.get('/history/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    const { category, game_type, limit = 20 } = req.query;
    
    let query = `
      SELECT gs.*, gc.description 
      FROM game_sessions gs
      LEFT JOIN game_configs gc ON gs.game_type = gc.game_type
      WHERE gs.child_id = $1
    `;
    const params = [childId];
    let paramIndex = 2;
    
    if (category) {
      query += ` AND gs.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    if (game_type) {
      query += ` AND gs.game_type = $${paramIndex}`;
      params.push(game_type);
      paramIndex++;
    }
    
    query += ` ORDER BY gs.created_at DESC LIMIT $${paramIndex}`;
    params.push(parseInt(limit));
    
    const result = await db.query(query, params);
    
    res.json({
      sessions: result.rows,
      total: result.rows.length
    });
    
  } catch (error) {
    console.error('获取游戏历史错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// GET /api/games/stats/:childId - 获取游戏统计
router.get('/stats/:childId', async (req, res) => {
  try {
    const { childId } = req.params;
    
    // 各分类统计
    const categoryStats = await db.query(`
      SELECT 
        category,
        COUNT(*) as total_sessions,
        AVG((score->>'total')::float) as avg_score,
        COUNT(CASE WHEN jsonb_array_length(risk_flags) > 0 THEN 1 END) as sessions_with_flags
      FROM game_sessions
      WHERE child_id = $1
      GROUP BY category
    `, [childId]);
    
    // 风险标记统计
    const riskStats = await db.query(`
      SELECT 
        risk_flags->>'type' as risk_type,
        COUNT(*) as count
      FROM game_sessions,
           jsonb_array_elements(risk_flags) as risk_flag
      WHERE child_id = $1
        AND jsonb_typeof(risk_flags) = 'array'
        AND jsonb_array_length(risk_flags) > 0
      GROUP BY risk_flags->>'type'
      ORDER BY count DESC
      LIMIT 10
    `, [childId]);
    
    // 最近活动
    const recentActivity = await db.query(`
      SELECT 
        game_type,
        game_name,
        category,
        created_at,
        (score->>'total')::float as score,
        jsonb_array_length(risk_flags) as flag_count
      FROM game_sessions
      WHERE child_id = $1
      ORDER BY created_at DESC
      LIMIT 5
    `, [childId]);
    
    res.json({
      category_stats: categoryStats.rows,
      risk_stats: riskStats.rows,
      recent_activity: recentActivity.rows,
      summary: {
        total_sessions: categoryStats.rows.reduce((sum, row) => sum + parseInt(row.total_sessions), 0),
        categories_active: categoryStats.rows.length
      }
    });
    
  } catch (error) {
    console.error('获取游戏统计错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// DELETE /api/games/session/:sessionId - 删除游戏会话
router.delete('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const result = await db.query(
      'DELETE FROM game_sessions WHERE id = $1 RETURNING id',
      [sessionId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '会话不存在' });
    }
    
    res.json({ success: true, message: '会话已删除' });
    
  } catch (error) {
    console.error('删除游戏会话错误:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router;

/**
 * 成长记录 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有成长记录
router.get('/', async (req, res) => {
  try {
    const { child_id, record_type, start_date, end_date, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT gr.*, c.name as child_name
      FROM growth_records gr
      JOIN children c ON gr.child_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;
    
    if (child_id) {
      query += ` AND gr.child_id = $${paramIndex}`;
      params.push(child_id);
      paramIndex++;
    }
    
    if (record_type) {
      query += ` AND gr.record_type = $${paramIndex}`;
      params.push(record_type);
      paramIndex++;
    }
    
    if (start_date) {
      query += ` AND gr.record_date >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }
    
    if (end_date) {
      query += ` AND gr.record_date <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }
    
    query += ` ORDER BY gr.record_date DESC, gr.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
    
    const result = await db.query(query, params);
    
    res.json({
      data: result.rows,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Error fetching growth records:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个成长记录
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT gr.*, c.name as child_name, m.name as recorded_by_name
      FROM growth_records gr
      JOIN children c ON gr.child_id = c.id
      LEFT JOIN members m ON gr.recorded_by = m.id
      WHERE gr.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '成长记录不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching growth record:', error);
    res.status(500).json({ error: error.message });
  }
});

// 创建成长记录
router.post('/', async (req, res) => {
  try {
    const {
      child_id, record_date, record_type, title, description,
      mood_level, mood_emoji, behavior_notes,
      sleep_hours, sleep_quality,
      appetite_level, dietary_notes,
      training_minutes, training_type, training_notes,
      social_interaction, peer_interaction,
      skill_progress, trigger_events, source, attachments
    } = req.body;
    
    const result = await db.query(`
      INSERT INTO growth_records (
        child_id, record_date, record_type, title, description,
        mood_level, mood_emoji, behavior_notes,
        sleep_hours, sleep_quality,
        appetite_level, dietary_notes,
        training_minutes, training_type, training_notes,
        social_interaction, peer_interaction,
        skill_progress, trigger_events, source, attachments
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
      RETURNING *
    `, [
      child_id, record_date, record_type, title, description,
      mood_level, mood_emoji, behavior_notes,
      sleep_hours, sleep_quality,
      appetite_level, dietary_notes,
      training_minutes, training_type, training_notes,
      social_interaction, peer_interaction,
      JSON.stringify(skill_progress), trigger_events, source || 'manual', JSON.stringify(attachments)
    ]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating growth record:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新成长记录
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    
    // 动态构建更新语句
    const allowedFields = [
      'title', 'description', 'record_type', 'record_date',
      'mood_level', 'mood_emoji', 'behavior_notes',
      'sleep_hours', 'sleep_quality',
      'appetite_level', 'dietary_notes',
      'training_minutes', 'training_type', 'training_notes',
      'social_interaction', 'peer_interaction',
      'skill_progress', 'trigger_events', 'attachments'
    ];
    
    const updates = [];
    const params = [];
    let paramIndex = 1;
    
    for (const field of allowedFields) {
      if (fields[field] !== undefined) {
        updates.push(`${field} = $${paramIndex}`);
        params.push(field === 'skill_progress' || field === 'attachments' 
          ? JSON.stringify(fields[field]) 
          : fields[field]);
        paramIndex++;
      }
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: '没有可更新的字段' });
    }
    
    updates.push(`updated_at = NOW()`);
    params.push(id);
    
    const result = await db.query(`
      UPDATE growth_records SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '成长记录不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating growth record:', error);
    res.status(500).json({ error: error.message });
  }
});

// 删除成长记录
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(
      'DELETE FROM growth_records WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '成长记录不存在' });
    }
    
    res.json({ message: '成长记录已删除', id });
  } catch (error) {
    console.error('Error deleting growth record:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取儿童的成长趋势
router.get('/child/:childId/trends', async (req, res) => {
  try {
    const { childId } = req.params;
    const { period = 'weekly', days = 90 } = req.query;
    
    let interval;
    switch (period) {
      case 'daily': interval = '1 day'; break;
      case 'weekly': interval = '7 days'; break;
      case 'monthly': interval = '1 month'; break;
      default: interval = '7 days';
    }
    
    // 情绪趋势
    const moodTrend = await db.query(`
      SELECT 
        DATE_TRUNC('day', record_date) as date,
        AVG(mood_level) as avg_mood,
        COUNT(*) as record_count
      FROM growth_records
      WHERE child_id = $1 
        AND record_date >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY DATE_TRUNC('day', record_date)
      ORDER BY date
    `, [childId]);
    
    // 训练时长趋势
    const trainingTrend = await db.query(`
      SELECT 
        DATE_TRUNC('day', record_date) as date,
        SUM(COALESCE(training_minutes, 0)) as total_minutes
      FROM growth_records
      WHERE child_id = $1 
        AND record_date >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY DATE_TRUNC('day', record_date)
      ORDER BY date
    `, [childId]);
    
    res.json({
      moodTrend: moodTrend.rows,
      trainingTrend: trainingTrend.rows,
      period,
      days: parseInt(days)
    });
  } catch (error) {
    console.error('Error fetching trends:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

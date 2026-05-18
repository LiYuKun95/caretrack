/**
 * 里程碑 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有里程碑
router.get('/', async (req, res) => {
  try {
    const { child_id, status, milestone_type, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT m.*, c.name as child_name
      FROM milestones m
      JOIN children c ON m.child_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;
    
    if (child_id) {
      query += ` AND m.child_id = $${paramIndex}`;
      params.push(child_id);
      paramIndex++;
    }
    
    if (status) {
      query += ` AND m.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (milestone_type) {
      query += ` AND m.milestone_type = $${paramIndex}`;
      params.push(milestone_type);
      paramIndex++;
    }
    
    query += ` ORDER BY m.target_date ASC NULLS LAST, m.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
    
    const result = await db.query(query, params);
    res.json({ data: result.rows, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Error fetching milestones:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个里程碑
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT m.*, c.name as child_name, 
             a.name as assigned_to_name, c2.name as created_by_name
      FROM milestones m
      JOIN children c ON m.child_id = c.id
      LEFT JOIN members a ON m.assigned_to = a.id
      LEFT JOIN members c2 ON m.created_by = c2.id
      WHERE m.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '里程碑不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching milestone:', error);
    res.status(500).json({ error: error.message });
  }
});

// 创建里程碑
router.post('/', async (req, res) => {
  try {
    const {
      child_id, title, description, milestone_type, category,
      target_date, target_description, success_criteria,
      reward, assessment_id, assigned_to, created_by
    } = req.body;
    
    const result = await db.query(`
      INSERT INTO milestones (
        child_id, title, description, milestone_type, category,
        target_date, target_description, success_criteria,
        reward, assessment_id, assigned_to, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [
      child_id, title, description, milestone_type, category,
      target_date, target_description, success_criteria,
      reward, assessment_id, assigned_to, created_by
    ]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating milestone:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新里程碑进度
router.patch('/:id/progress', async (req, res) => {
  try {
    const { id } = req.params;
    const { progress_percent, current_level, status, achievement_notes } = req.body;
    
    const updates = ['progress_percent = COALESCE($1, progress_percent)', 'current_level = COALESCE($2, current_level)'];
    const params = [progress_percent, current_level];
    let paramIndex = 3;
    
    // 如果状态变更为 achieved，记录达成时间和备注
    if (status === 'achieved') {
      updates.push(`status = 'achieved'`);
      updates.push(`achieved_date = CURRENT_DATE`);
      updates.push(`achieved_at = NOW()`);
      if (achievement_notes) {
        updates.push(`achievement_notes = $${paramIndex}`);
        params.push(achievement_notes);
        paramIndex++;
      }
    } else if (status) {
      updates.push(`status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }
    
    updates.push('updated_at = NOW()');
    params.push(id);
    
    const result = await db.query(`
      UPDATE milestones SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '里程碑不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating milestone progress:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新里程碑
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    
    const allowedFields = [
      'title', 'description', 'milestone_type', 'category',
      'target_date', 'target_description', 'success_criteria',
      'progress_percent', 'current_level', 'status', 'reward',
      'achievement_notes', 'achieved_date', 'assessment_id', 'assigned_to'
    ];
    
    const updates = [];
    const params = [];
    let paramIndex = 1;
    
    for (const field of allowedFields) {
      if (fields[field] !== undefined) {
        updates.push(`${field} = $${paramIndex}`);
        params.push(fields[field]);
        paramIndex++;
      }
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: '没有可更新的字段' });
    }
    
    updates.push('updated_at = NOW()');
    params.push(id);
    
    const result = await db.query(`
      UPDATE milestones SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '里程碑不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating milestone:', error);
    res.status(500).json({ error: error.message });
  }
});

// 删除里程碑
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(
      'DELETE FROM milestones WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '里程碑不存在' });
    }
    
    res.json({ message: '里程碑已删除', id });
  } catch (error) {
    console.error('Error deleting milestone:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

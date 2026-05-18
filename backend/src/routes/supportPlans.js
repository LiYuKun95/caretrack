/**
 * 支持计划 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有支持计划
router.get('/', async (req, res) => {
  try {
    const { child_id, status, plan_type } = req.query;
    
    let query = `
      SELECT sp.*, c.name as child_name
      FROM support_plans sp
      JOIN children c ON sp.child_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;
    
    if (child_id) {
      query += ` AND sp.child_id = $${paramIndex}`;
      params.push(child_id);
      paramIndex++;
    }
    
    if (status) {
      query += ` AND sp.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (plan_type) {
      query += ` AND sp.plan_type = $${paramIndex}`;
      params.push(plan_type);
      paramIndex++;
    }
    
    query += ' ORDER BY sp.start_date DESC';
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching support plans:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个支持计划
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT sp.*, c.name as child_name
      FROM support_plans sp
      JOIN children c ON sp.child_id = c.id
      WHERE sp.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '支持计划不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching support plan:', error);
    res.status(500).json({ error: error.message });
  }
});

// 创建支持计划
router.post('/', async (req, res) => {
  try {
    const {
      child_id, plan_name, plan_type,
      start_date, end_date, review_date,
      goals, interventions, accommodations, modifications,
      resources_needed, budget, staff_requirements,
      team_members, parent_approval, parent_approval_date
    } = req.body;
    
    const result = await db.query(`
      INSERT INTO support_plans (
        child_id, plan_name, plan_type,
        start_date, end_date, review_date,
        goals, interventions, accommodations, modifications,
        resources_needed, budget, staff_requirements,
        team_members, parent_approval, parent_approval_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *
    `, [
      child_id, plan_name, plan_type,
      start_date, end_date, review_date,
      JSON.stringify(goals), JSON.stringify(interventions), 
      JSON.stringify(accommodations), JSON.stringify(modifications),
      resources_needed, budget, staff_requirements,
      JSON.stringify(team_members), parent_approval || false, parent_approval_date
    ]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating support plan:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新支持计划
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    
    const allowedFields = [
      'plan_name', 'plan_type', 'start_date', 'end_date', 'review_date',
      'goals', 'interventions', 'accommodations', 'modifications',
      'resources_needed', 'budget', 'staff_requirements',
      'team_members', 'parent_approval', 'parent_approval_date', 'status'
    ];
    
    const updates = [];
    const params = [];
    let paramIndex = 1;
    
    for (const field of allowedFields) {
      if (fields[field] !== undefined) {
        updates.push(`${field} = $${paramIndex}`);
        if (['goals', 'interventions', 'accommodations', 'modifications', 'team_members'].includes(field)) {
          params.push(JSON.stringify(fields[field]));
        } else {
          params.push(fields[field]);
        }
        paramIndex++;
      }
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: '没有可更新的字段' });
    }
    
    updates.push('updated_at = NOW()');
    params.push(id);
    
    const result = await db.query(`
      UPDATE support_plans SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '支持计划不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating support plan:', error);
    res.status(500).json({ error: error.message });
  }
});

// 删除支持计划
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(
      'DELETE FROM support_plans WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '支持计划不存在' });
    }
    
    res.json({ message: '支持计划已删除', id });
  } catch (error) {
    console.error('Error deleting support plan:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

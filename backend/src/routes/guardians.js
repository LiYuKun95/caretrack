/**
 * 监护人 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有监护人
router.get('/', async (req, res) => {
  try {
    const { child_id, family_id } = req.query;
    
    let query = 'SELECT * FROM guardians WHERE 1=1';
    const params = [];
    let paramIndex = 1;
    
    if (child_id) {
      query += ` AND child_id = $${paramIndex}`;
      params.push(child_id);
      paramIndex++;
    }
    
    if (family_id) {
      query += ` AND family_id = $${paramIndex}`;
      params.push(family_id);
      paramIndex++;
    }
    
    query += ' ORDER BY is_primary DESC, created_at';
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching guardians:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个监护人
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT g.*, c.name as child_name, f.name as family_name
      FROM guardians g
      LEFT JOIN children c ON g.child_id = c.id
      LEFT JOIN families f ON g.family_id = f.id
      WHERE g.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '监护人不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching guardian:', error);
    res.status(500).json({ error: error.message });
  }
});

// 创建监护人
router.post('/', async (req, res) => {
  try {
    const {
      name, relationship, phone, email, wechat_id,
      occupation, workplace, is_primary,
      can_view_reports, can_edit_records,
      family_id, child_id
    } = req.body;
    
    const result = await db.query(`
      INSERT INTO guardians (
        name, relationship, phone, email, wechat_id,
        occupation, workplace, is_primary,
        can_view_reports, can_edit_records,
        family_id, child_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [
      name, relationship, phone, email, wechat_id,
      occupation, workplace, is_primary || false,
      can_view_reports !== false, can_edit_records || false,
      family_id, child_id
    ]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating guardian:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新监护人
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    
    const allowedFields = [
      'name', 'relationship', 'phone', 'email', 'wechat_id',
      'occupation', 'workplace', 'is_primary',
      'can_view_reports', 'can_edit_records'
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
      UPDATE guardians SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '监护人不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating guardian:', error);
    res.status(500).json({ error: error.message });
  }
});

// 删除监护人
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(
      'DELETE FROM guardians WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '监护人不存在' });
    }
    
    res.json({ message: '监护人已删除', id });
  } catch (error) {
    console.error('Error deleting guardian:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

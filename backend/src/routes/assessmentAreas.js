/**
 * 评估领域 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有评估领域
router.get('/', async (req, res) => {
  try {
    const { category, is_active = true } = req.query;
    
    let query = 'SELECT * FROM assessment_areas WHERE 1=1';
    const params = [];
    let paramIndex = 1;
    
    if (is_active !== undefined) {
      query += ` AND is_active = $${paramIndex}`;
      params.push(is_active === 'true');
      paramIndex++;
    }
    
    if (category) {
      query += ` AND category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }
    
    query += ' ORDER BY display_order, code';
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching assessment areas:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个评估领域
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(
      'SELECT * FROM assessment_areas WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '评估领域不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching assessment area:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取评估领域分类
router.get('/categories/list', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT DISTINCT category, COUNT(*) as count
      FROM assessment_areas
      WHERE is_active = true
      GROUP BY category
      ORDER BY category
    `);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

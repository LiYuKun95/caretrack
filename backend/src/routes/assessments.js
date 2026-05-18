/**
 * 评估记录 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有评估记录
router.get('/', async (req, res) => {
  try {
    const { child_id, assessment_area_id, start_date, end_date, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT a.*, 
             c.name as child_name,
             aa.name as area_name, aa.category
      FROM assessments a
      JOIN children c ON a.child_id = c.id
      LEFT JOIN assessment_areas aa ON a.assessment_area_id = aa.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;
    
    if (child_id) {
      query += ` AND a.child_id = $${paramIndex}`;
      params.push(child_id);
      paramIndex++;
    }
    
    if (assessment_area_id) {
      query += ` AND a.assessment_area_id = $${paramIndex}`;
      params.push(assessment_area_id);
      paramIndex++;
    }
    
    if (start_date) {
      query += ` AND a.assessment_date >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }
    
    if (end_date) {
      query += ` AND a.assessment_date <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }
    
    query += ` ORDER BY a.assessment_date DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
    
    const result = await db.query(query, params);
    res.json({ data: result.rows, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Error fetching assessments:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个评估记录
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT a.*, 
             c.name as child_name,
             aa.name as area_name, aa.category, aa.scoring_type, aa.min_score, aa.max_score,
             m.name as assessor_name
      FROM assessments a
      JOIN children c ON a.child_id = c.id
      LEFT JOIN assessment_areas aa ON a.assessment_area_id = aa.id
      LEFT JOIN members m ON a.assessor_id = m.id
      WHERE a.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '评估记录不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching assessment:', error);
    res.status(500).json({ error: error.message });
  }
});

// 创建评估记录
router.post('/', async (req, res) => {
  try {
    const {
      child_id, assessment_area_id, assessment_date, assessor_id, assessor_name,
      assessment_type, tool_name, tool_version,
      raw_score, standard_score, percentile_rank, level,
      observations, strengths, areas_for_improvement, recommendations,
      confidence_level, environment, conditions,
      previous_assessment_id, next_review_date
    } = req.body;
    
    const result = await db.query(`
      INSERT INTO assessments (
        child_id, assessment_area_id, assessment_date, assessor_id, assessor_name,
        assessment_type, tool_name, tool_version,
        raw_score, standard_score, percentile_rank, level,
        observations, strengths, areas_for_improvement, recommendations,
        confidence_level, environment, conditions,
        previous_assessment_id, next_review_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
      RETURNING *
    `, [
      child_id, assessment_area_id, assessment_date, assessor_id, assessor_name,
      assessment_type, tool_name, tool_version,
      raw_score, standard_score, percentile_rank, level,
      observations, strengths, areas_for_improvement, recommendations,
      confidence_level, environment, conditions,
      previous_assessment_id, next_review_date
    ]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating assessment:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新评估记录
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    
    const allowedFields = [
      'assessment_date', 'assessor_id', 'assessor_name', 'assessment_type',
      'tool_name', 'tool_version', 'raw_score', 'standard_score', 'percentile_rank', 'level',
      'observations', 'strengths', 'areas_for_improvement', 'recommendations',
      'confidence_level', 'environment', 'conditions', 'next_review_date'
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
      UPDATE assessments SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '评估记录不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating assessment:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取儿童的评估历史（按领域分组）
router.get('/child/:childId/history', async (req, res) => {
  try {
    const { childId } = req.params;
    
    const result = await db.query(`
      SELECT 
        aa.id as area_id, aa.code, aa.name as area_name, aa.category,
        a.id, a.assessment_date, a.raw_score, a.standard_score, a.percentile_rank, a.level,
        a.assessor_name, a.tool_name,
        ROW_NUMBER() OVER (PARTITION BY aa.id ORDER BY a.assessment_date DESC) as rn
      FROM assessments a
      JOIN assessment_areas aa ON a.assessment_area_id = aa.id
      WHERE a.child_id = $1
      ORDER BY aa.category, aa.name, a.assessment_date DESC
    `, [childId]);
    
    // 按领域分组
    const grouped = {};
    for (const row of result.rows) {
      if (!grouped[row.area_id]) {
        grouped[row.area_id] = {
          area_id: row.area_id,
          code: row.code,
          area_name: row.area_name,
          category: row.category,
          assessments: []
        };
      }
      grouped[row.area_id].assessments.push({
        id: row.id,
        assessment_date: row.assessment_date,
        raw_score: row.raw_score,
        standard_score: row.standard_score,
        percentile_rank: row.percentile_rank,
        level: row.level,
        assessor_name: row.assessor_name,
        tool_name: row.tool_name
      });
    }
    
    res.json(Object.values(grouped));
  } catch (error) {
    console.error('Error fetching assessment history:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

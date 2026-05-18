/**
 * 儿童档案 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有儿童档案
router.get('/', async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT c.*, 
             f.name as family_name,
             (SELECT COUNT(*) FROM growth_records WHERE child_id = c.id) as record_count,
             (SELECT COUNT(*) FROM milestones WHERE child_id = c.id AND status = 'achieved') as achieved_milestones
      FROM children c
      LEFT JOIN families f ON c.family_id = f.id
      WHERE c.deleted_at IS NULL
    `;
    const params = [];
    let paramIndex = 1;
    
    if (status) {
      query += ` AND c.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (search) {
      query += ` AND (c.name ILIKE $${paramIndex} OR c.nickname ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    query += ` ORDER BY c.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
    
    const result = await db.query(query, params);
    
    // 获取总数
    let countQuery = 'SELECT COUNT(*) FROM children WHERE deleted_at IS NULL';
    if (status) {
      countQuery += ` AND status = $1`;
    }
    const countResult = await db.query(countQuery, status ? [status] : []);
    
    res.json({
      data: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(countResult.rows[0].count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching children:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个儿童档案
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT c.*, 
             f.name as family_name,
             g.name as guardian_name,
             g.phone as guardian_phone
      FROM children c
      LEFT JOIN families f ON c.family_id = f.id
      LEFT JOIN guardians g ON c.primary_guardian_id = g.id
      WHERE c.id = $1 AND c.deleted_at IS NULL
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '儿童档案不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching child:', error);
    res.status(500).json({ error: error.message });
  }
});

// 创建儿童档案
router.post('/', async (req, res) => {
  try {
    const {
      name, nickname, gender, date_of_birth, age,
      diagnosis_type, diagnosis_date, diagnosis_detail, severity_level,
      education_level, school_name, class_name,
      family_id, notes, avatar_url
    } = req.body;
    
    const result = await db.query(`
      INSERT INTO children (
        name, nickname, gender, date_of_birth, age,
        diagnosis_type, diagnosis_date, diagnosis_detail, severity_level,
        education_level, school_name, class_name,
        family_id, notes, avatar_url, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, 'active')
      RETURNING *
    `, [
      name, nickname, gender, date_of_birth, age,
      diagnosis_type, diagnosis_date, diagnosis_detail, severity_level,
      education_level, school_name, class_name,
      family_id, notes, avatar_url
    ]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating child:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新儿童档案
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name, nickname, gender, date_of_birth, age,
      diagnosis_type, diagnosis_date, diagnosis_detail, severity_level,
      education_level, school_name, class_name, teacher_id,
      family_id, primary_guardian_id, status, notes, avatar_url
    } = req.body;
    
    const result = await db.query(`
      UPDATE children SET
        name = COALESCE($1, name),
        nickname = COALESCE($2, nickname),
        gender = COALESCE($3, gender),
        date_of_birth = COALESCE($4, date_of_birth),
        age = COALESCE($5, age),
        diagnosis_type = COALESCE($6, diagnosis_type),
        diagnosis_date = COALESCE($7, diagnosis_date),
        diagnosis_detail = COALESCE($8, diagnosis_detail),
        severity_level = COALESCE($9, severity_level),
        education_level = COALESCE($10, education_level),
        school_name = COALESCE($11, school_name),
        class_name = COALESCE($12, class_name),
        teacher_id = COALESCE($13, teacher_id),
        family_id = COALESCE($14, family_id),
        primary_guardian_id = COALESCE($15, primary_guardian_id),
        status = COALESCE($16, status),
        notes = COALESCE($17, notes),
        avatar_url = COALESCE($18, avatar_url),
        updated_at = NOW()
      WHERE id = $19 AND deleted_at IS NULL
      RETURNING *
    `, [
      name, nickname, gender, date_of_birth, age,
      diagnosis_type, diagnosis_date, diagnosis_detail, severity_level,
      education_level, school_name, class_name, teacher_id,
      family_id, primary_guardian_id, status, notes, avatar_url, id
    ]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '儿童档案不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating child:', error);
    res.status(500).json({ error: error.message });
  }
});

// 删除儿童档案 (软删除)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      UPDATE children SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING id
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '儿童档案不存在' });
    }
    
    res.json({ message: '儿童档案已删除', id });
  } catch (error) {
    console.error('Error deleting child:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取儿童统计信息
router.get('/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    
    // 获取成长记录统计
    const recordsStats = await db.query(`
      SELECT 
        COUNT(*) as total_records,
        COUNT(DISTINCT record_date) as record_days,
        AVG(mood_level) as avg_mood,
        SUM(training_minutes) as total_training_minutes
      FROM growth_records WHERE child_id = $1
    `, [id]);
    
    // 获取里程碑统计
    const milestonesStats = await db.query(`
      SELECT 
        COUNT(*) as total_milestones,
        COUNT(*) FILTER (WHERE status = 'achieved') as achieved,
        COUNT(*) FILTER (WHERE status = 'active') as active,
        AVG(progress_percent) as avg_progress
      FROM milestones WHERE child_id = $1
    `, [id]);
    
    // 获取评估统计
    const assessmentsStats = await db.query(`
      SELECT COUNT(*) as total_assessments,
             COUNT(DISTINCT assessment_area_id) as areas_assessed
      FROM assessments WHERE child_id = $1
    `, [id]);
    
    // 获取即将到来的预约
    const upcomingAppointments = await db.query(`
      SELECT id, title, appointment_date, start_time, appointment_type
      FROM appointments 
      WHERE child_id = $1 AND appointment_date >= CURRENT_DATE AND status IN ('scheduled', 'confirmed')
      ORDER BY appointment_date ASC LIMIT 5
    `, [id]);
    
    res.json({
      records: recordsStats.rows[0],
      milestones: milestonesStats.rows[0],
      assessments: assessmentsStats.rows[0],
      upcomingAppointments: upcomingAppointments.rows
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

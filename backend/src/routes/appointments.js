/**
 * 预约 API 路由
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有预约
router.get('/', async (req, res) => {
  try {
    const { child_id, status, start_date, end_date, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT a.*, c.name as child_name
      FROM appointments a
      JOIN children c ON a.child_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;
    
    if (child_id) {
      query += ` AND a.child_id = $${paramIndex}`;
      params.push(child_id);
      paramIndex++;
    }
    
    if (status) {
      query += ` AND a.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (start_date) {
      query += ` AND a.appointment_date >= $${paramIndex}`;
      params.push(start_date);
      paramIndex++;
    }
    
    if (end_date) {
      query += ` AND a.appointment_date <= $${paramIndex}`;
      params.push(end_date);
      paramIndex++;
    }
    
    query += ` ORDER BY a.appointment_date DESC, a.start_time DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);
    
    const result = await db.query(query, params);
    res.json({ data: result.rows, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取即将到来的预约
router.get('/upcoming', async (req, res) => {
  try {
    const { days = 7 } = req.query;
    
    const result = await db.query(`
      SELECT a.*, c.name as child_name
      FROM appointments a
      JOIN children c ON a.child_id = c.id
      WHERE a.appointment_date >= CURRENT_DATE
        AND a.appointment_date <= CURRENT_DATE + INTERVAL '${parseInt(days)} days'
        AND a.status IN ('scheduled', 'confirmed')
      ORDER BY a.appointment_date, a.start_time
    `);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching upcoming appointments:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取单个预约
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(`
      SELECT a.*, c.name as child_name,
             m.name as therapist_name
      FROM appointments a
      JOIN children c ON a.child_id = c.id
      LEFT JOIN members m ON a.therapist_id = m.id
      WHERE a.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '预约不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({ error: error.message });
  }
});

// 创建预约
router.post('/', async (req, res) => {
  try {
    const {
      child_id, appointment_type, title, description,
      appointment_date, start_time, end_time, duration_minutes,
      location, location_type, meeting_link,
      therapist_id, therapist_name, attendees
    } = req.body;
    
    const result = await db.query(`
      INSERT INTO appointments (
        child_id, appointment_type, title, description,
        appointment_date, start_time, end_time, duration_minutes,
        location, location_type, meeting_link,
        therapist_id, therapist_name, attendees
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `, [
      child_id, appointment_type, title, description,
      appointment_date, start_time, end_time, duration_minutes,
      location, location_type, meeting_link,
      therapist_id, therapist_name, JSON.stringify(attendees)
    ]);
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新预约状态
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, attendance_marked, session_notes, follow_up_required } = req.body;
    
    const updates = [];
    const params = [];
    let paramIndex = 1;
    
    if (status) {
      updates.push(`status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    }
    
    if (attendance_marked !== undefined) {
      updates.push(`attendance_marked = $${paramIndex}`);
      params.push(attendance_marked);
      paramIndex++;
    }
    
    if (session_notes !== undefined) {
      updates.push(`session_notes = $${paramIndex}`);
      params.push(session_notes);
      paramIndex++;
    }
    
    if (follow_up_required !== undefined) {
      updates.push(`follow_up_required = $${paramIndex}`);
      params.push(follow_up_required);
      paramIndex++;
    }
    
    updates.push('updated_at = NOW()');
    params.push(id);
    
    const result = await db.query(`
      UPDATE appointments SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '预约不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ error: error.message });
  }
});

// 更新预约
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    
    const allowedFields = [
      'title', 'description', 'appointment_type',
      'appointment_date', 'start_time', 'end_time', 'duration_minutes',
      'location', 'location_type', 'meeting_link',
      'therapist_id', 'therapist_name', 'attendees',
      'session_notes', 'follow_up_required'
    ];
    
    const updates = [];
    const params = [];
    let paramIndex = 1;
    
    for (const field of allowedFields) {
      if (fields[field] !== undefined) {
        updates.push(`${field} = $${paramIndex}`);
        if (field === 'attendees') {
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
      UPDATE appointments SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `, params);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '预约不存在' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ error: error.message });
  }
});

// 删除预约
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db.query(
      'DELETE FROM appointments WHERE id = $1 RETURNING id',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '预约不存在' });
    }
    
    res.json({ message: '预约已删除', id });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

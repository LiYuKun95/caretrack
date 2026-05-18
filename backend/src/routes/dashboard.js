/**
 * 仪表盘 API 路由
 * 提供统计和概览数据
 */

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取仪表盘概览
router.get('/overview', async (req, res) => {
  try {
    // 儿童统计
    const childrenStats = await db.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'active') as active,
        COUNT(*) FILTER (WHERE diagnosis_type = '自闭症') as autism,
        COUNT(*) FILTER (WHERE diagnosis_type = 'ADHD') as adhd
      FROM children WHERE deleted_at IS NULL
    `);
    
    // 今日记录统计
    const todayRecords = await db.query(`
      SELECT COUNT(*) as today_records,
             COUNT(DISTINCT child_id) as children_with_records
      FROM growth_records 
      WHERE record_date = CURRENT_DATE
    `);
    
    // 待达成里程碑
    const activeMilestones = await db.query(`
      SELECT COUNT(*) as active_milestones,
             COUNT(*) FILTER (WHERE target_date < CURRENT_DATE) as overdue_milestones
      FROM milestones WHERE status = 'active'
    `);
    
    // 即将到来的预约
    const upcomingAppointments = await db.query(`
      SELECT COUNT(*) as upcoming
      FROM appointments
      WHERE appointment_date >= CURRENT_DATE
        AND appointment_date <= CURRENT_DATE + INTERVAL '7 days'
        AND status IN ('scheduled', 'confirmed')
    `);
    
    // 待审核支持计划
    const pendingPlans = await db.query(`
      SELECT COUNT(*) as pending
      FROM support_plans WHERE status = 'pending'
    `);
    
    res.json({
      children: childrenStats.rows[0],
      todayRecords: todayRecords.rows[0],
      activeMilestones: activeMilestones.rows[0],
      upcomingAppointments: upcomingAppointments.rows[0],
      pendingPlans: pendingPlans.rows[0],
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching dashboard overview:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取近期活动
router.get('/recent-activity', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    // 最近7天的成长记录
    const recentRecords = await db.query(`
      SELECT 'growth_record' as type, id, title, record_date as activity_date,
             child_id, '记录' as activity_type
      FROM growth_records
      WHERE record_date >= CURRENT_DATE - INTERVAL '7 days'
      UNION ALL
      SELECT 'milestone' as type, id, title, achieved_date as activity_date,
             child_id, '达成里程碑' as activity_type
      FROM milestones
      WHERE status = 'achieved' AND achieved_at >= CURRENT_DATE - INTERVAL '7 days'
      UNION ALL
      SELECT 'appointment' as type, id, title, appointment_date as activity_date,
             child_id, '预约' as activity_type
      FROM appointments
      WHERE appointment_date >= CURRENT_DATE - INTERVAL '7 days'
      ORDER BY activity_date DESC
      LIMIT $1
    `, [limit]);
    
    res.json(recentRecords.rows);
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取里程碑概览
router.get('/milestones-overview', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT 
        milestone_type,
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'achieved') as achieved,
        COUNT(*) FILTER (WHERE status = 'active') as active,
        COUNT(*) FILTER (WHERE status = 'active' AND target_date < CURRENT_DATE) as overdue,
        ROUND(AVG(progress_percent) FILTER (WHERE status = 'active'), 1) as avg_progress
      FROM milestones
      GROUP BY milestone_type
      ORDER BY milestone_type
    `);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching milestones overview:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取评估统计
router.get('/assessments-overview', async (req, res) => {
  try {
    // 按领域统计评估次数
    const byArea = await db.query(`
      SELECT 
        aa.name, aa.category,
        COUNT(*) as assessment_count,
        COUNT(DISTINCT a.child_id) as children_count,
        AVG(a.raw_score) as avg_score
      FROM assessments a
      JOIN assessment_areas aa ON a.assessment_area_id = aa.id
      GROUP BY aa.id, aa.name, aa.category
      ORDER BY assessment_count DESC
    `);
    
    // 最近评估
    const recentAssessments = await db.query(`
      SELECT a.*, c.name as child_name, aa.name as area_name
      FROM assessments a
      JOIN children c ON a.child_id = c.id
      JOIN assessment_areas aa ON a.assessment_area_id = aa.id
      ORDER BY a.assessment_date DESC
      LIMIT 10
    `);
    
    res.json({
      byArea: byArea.rows,
      recentAssessments: recentAssessments.rows
    });
  } catch (error) {
    console.error('Error fetching assessments overview:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取儿童列表（简短信息，用于下拉选择）
router.get('/children-list', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT id, name, nickname, date_of_birth, diagnosis_type, status
      FROM children
      WHERE deleted_at IS NULL AND status = 'active'
      ORDER BY name
    `);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching children list:', error);
    res.status(500).json({ error: error.message });
  }
});

// 获取成长趋势汇总
router.get('/growth-summary', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    // 每日情绪平均
    const moodTrend = await db.query(`
      SELECT 
        record_date,
        AVG(mood_level) as avg_mood,
        COUNT(*) as record_count
      FROM growth_records
      WHERE record_date >= CURRENT_DATE - INTERVAL '${parseInt(days)} days'
      GROUP BY record_date
      ORDER BY record_date
    `);
    
    // 每周训练时长
    const trainingTrend = await db.query(`
      SELECT 
        DATE_TRUNC('week', record_date) as week,
        SUM(COALESCE(training_minutes, 0)) as total_minutes,
        COUNT(DISTINCT child_id) as children_count
      FROM growth_records
      WHERE record_date >= CURRENT_DATE - INTERVAL '${parseInt(days)} days'
      GROUP BY DATE_TRUNC('week', record_date)
      ORDER BY week
    `);
    
    res.json({
      moodTrend: moodTrend.rows,
      trainingTrend: trainingTrend.rows,
      days: parseInt(days)
    });
  } catch (error) {
    console.error('Error fetching growth summary:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

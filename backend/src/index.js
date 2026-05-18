/**
 * CareTrack 后端 API 主入口
 * 成长数据追踪系统 - Phase 2 核心功能
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// 导入路由
const authRoutes = require('./routes/auth');
const childrenRoutes = require('./routes/children');
const guardiansRoutes = require('./routes/guardians');
const growthRecordsRoutes = require('./routes/growthRecords');
const assessmentsRoutes = require('./routes/assessments');
const milestonesRoutes = require('./routes/milestones');
const supportPlansRoutes = require('./routes/supportPlans');
const appointmentsRoutes = require('./routes/appointments');
const assessmentAreasRoutes = require('./routes/assessmentAreas');
const dashboardRoutes = require('./routes/dashboard');
const gamesRoutes = require('./routes/games');
const analysisRoutes = require('./routes/analysis');
const workflowRoutes = require('./routes/workflow');
const erisRoutes = require('./routes/eris');

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(helmet());
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/children', childrenRoutes);
app.use('/api/guardians', guardiansRoutes);
app.use('/api/growth-records', growthRecordsRoutes);
app.use('/api/assessments', assessmentsRoutes);
app.use('/api/milestones', milestonesRoutes);
app.use('/api/support-plans', supportPlansRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/assessment-areas', assessmentAreasRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/games', gamesRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/risk', analysisRoutes);
app.use('/api/workflow', workflowRoutes);
app.use('/api/eris', erisRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    service: 'CareTrack API - Growth Tracking System'
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   CareTrack API Server                                  ║
║   成长数据追踪系统 - Phase 2                             ║
║                                                          ║
║   Server running on: http://0.0.0.0:${PORT}                 ║
║   Health check: http://0.0.0.0:${PORT}/api/health          ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;

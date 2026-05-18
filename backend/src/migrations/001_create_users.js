/**
 * 数据库迁移: 创建 users 表
 * CareTrack 用户认证系统
 */

const db = require('../config/database');

async function migrate() {
  console.log('开始迁移: 创建 users 表...');

  try {
    // 创建 users 表
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        full_name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ users 表创建成功');

    // 创建索引
    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
    `);

    console.log('✅ 索引创建成功');

    console.log('迁移完成!');
  } catch (error) {
    console.error('迁移失败:', error);
    throw error;
  }
}

// 运行迁移
if (require.main === module) {
  migrate()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = migrate;

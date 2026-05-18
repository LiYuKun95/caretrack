/**
 * CareTrack ERIS 上下文收集器
 * Environment & Risk Intelligence System - Context Collector
 * 
 * 核心功能：
 * 1. 收集家庭环境上下文
 * 2. 收集环境变化数据
 * 3. 收集社交上下文
 * 4. 收集情绪安全感数据
 */

const { Pool } = require('pg');

class ContextCollector {
  constructor() {
    // 风险阈值配置
    this.riskThresholds = {
      family: {
        conflictLevel: { low: 3, medium: 6, high: 8 },
        financialStress: { low: 3, medium: 6, high: 8 },
        supportNetwork: { low: 30, medium: 50, high: 70 } // 反向（越低越危险）
      },
      environment: {
        daysSinceChange: { low: 30, medium: 60, high: 90 },
        impactLevel: { low: 'minor', medium: 'moderate', high: 'major' }
      },
      social: {
        peerInteraction: { low: 30, medium: 50, high: 70 },
        isolationRisk: { low: 'low', medium: 'moderate', high: 'high' }
      },
      emotional: {
        safetyScore: { low: 40, medium: 60, high: 80 }, // 反向（越低越危险）
        anxietyLevel: { low: 30, medium: 50, high: 70 }
      }
    };
  }

  /**
   * 初始化数据库连接
   */
  initPool() {
    if (!this.pool) {
      this.pool = new Pool({
        host: process.env.DB_HOST || '10.8.0.202',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'caretrack',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres'
      });
    }
    return this.pool;
  }

  /**
   * 收集完整的上下文数据
   * @param {UUID} childId - 儿童ID
   * @returns {Object} 完整上下文数据
   */
  async collectFullContext(childId) {
    const pool = this.initPool();
    const client = await pool.connect();

    try {
      const [familyContext, environmentChanges, socialContext, emotionalSafety] = await Promise.all([
        this.getFamilyContext(client, childId),
        this.getEnvironmentChanges(client, childId),
        this.getSocialContext(client, childId),
        this.getEmotionalSafety(client, childId)
      ]);

      return {
        child_id: childId,
        family: familyContext,
        environment: environmentChanges,
        social: socialContext,
        emotional: emotionalSafety,
        collected_at: new Date().toISOString()
      };
    } finally {
      client.release();
    }
  }

  /**
   * 获取家庭上下文
   */
  async getFamilyContext(client, childId) {
    const result = await client.query(
      `SELECT * FROM family_contexts 
       WHERE child_id = $1 
       ORDER BY created_at DESC LIMIT 1`,
      [childId]
    );

    const context = result.rows[0] || {
      family_status: 'unknown',
      conflict_level: 0,
      parent_contact_frequency: 'unknown',
      recent_family_change: false,
      financial_stress_level: 0,
      support_network_score: 50
    };

    // 计算家庭风险分数
    context.riskScore = this.calculateFamilyRisk(context);
    context.riskLevel = this.getFamilyRiskLevel(context.riskScore);

    return context;
  }

  /**
   * 获取环境变化数据
   */
  async getEnvironmentChanges(client, childId) {
    const result = await client.query(
      `SELECT * FROM environment_changes 
       WHERE child_id = $1 
       ORDER BY created_at DESC LIMIT 10`,
      [childId]
    );

    const changes = result.rows;

    // 计算环境适应状态
    const adaptationStatus = this.calculateAdaptationStatus(changes);

    return {
      recent_changes: changes,
      total_changes: changes.length,
      recent_change_types: changes.map(c => c.change_type),
      adaptation_status: adaptationStatus.status,
      adaptation_score: adaptationStatus.score,
      risk_score: this.calculateEnvironmentRisk(changes),
      days_since_last_change: changes.length > 0 ? changes[0].days_since_change : 0
    };
  }

  /**
   * 获取社交上下文
   */
  async getSocialContext(client, childId) {
    const result = await client.query(
      `SELECT * FROM social_contexts 
       WHERE child_id = $1 
       ORDER BY created_at DESC LIMIT 1`,
      [childId]
    );

    const context = result.rows[0] || {
      peer_interaction_score: 50,
      friendship_stability: 'unknown',
      friend_count: 0,
      social_withdrawal: false,
      isolation_risk_level: 'unknown',
      bullying_experience: false,
      group_activity_participation: 0
    };

    // 计算社交风险
    context.riskScore = this.calculateSocialRisk(context);
    context.riskLevel = this.getSocialRiskLevel(context.riskScore);

    return context;
  }

  /**
   * 获取情绪安全感数据
   */
  async getEmotionalSafety(client, childId) {
    const result = await client.query(
      `SELECT * FROM emotional_safety_records 
       WHERE child_id = $1 
       ORDER BY created_at DESC LIMIT 1`,
      [childId]
    );

    const record = result.rows[0] || {
      safety_score: 70,
      home_safety_rating: 70,
      school_safety_rating: 70,
      emotional_security_level: 'unknown',
      trust_in_caregivers: 'unknown',
      stress_response: 'unknown'
    };

    // 计算情绪安全风险
    record.riskScore = this.calculateEmotionalRisk(record);
    record.riskLevel = this.getEmotionalRiskLevel(record.riskScore);

    return record;
  }

  /**
   * 计算家庭风险分数
   */
  calculateFamilyRisk(context) {
    let score = 0;

    // 冲突水平 (0-10) → 0-30分
    score += Math.min(30, context.conflict_level * 3);

    // 经济压力 (0-10) → 0-25分
    score += Math.min(25, context.financial_stress_level * 2.5);

    // 支持网络 (0-100) → 反向 0-25分
    if (context.support_network_score < 50) {
      score += (50 - context.support_network_score) * 0.5;
    }

    // 最近家庭变化
    if (context.recent_family_change) {
      score += 10;
    }

    // 家庭状态
    if (context.family_status === 'divorced') score += 5;
    if (context.family_status === 'separated') score += 3;

    return Math.min(100, Math.round(score * 10) / 10);
  }

  /**
   * 获取家庭风险等级
   */
  getFamilyRiskLevel(score) {
    if (score >= 50) return 'high';
    if (score >= 25) return 'medium';
    return 'low';
  }

  /**
   * 计算环境适应状态
   */
  calculateAdaptationStatus(changes) {
    if (changes.length === 0) {
      return { status: 'stable', score: 100 };
    }

    let totalScore = 100;
    let adjustmentCount = 0;

    changes.forEach(change => {
      // 影响越大，减分越多
      const impactPenalty = {
        'minor': 5,
        'moderate': 15,
        'major': 25
      };

      totalScore -= impactPenalty[change.impact_level] || 10;

      // 过渡期内的变化扣分更多
      if (change.transition_status === 'in_progress') {
        totalScore -= 5;
        adjustmentCount++;
      }

      // 最近的变化影响更大
      if (change.days_since_change < 30) {
        totalScore -= 5;
      }
    });

    // 多个过渡同时进行，额外扣分
    if (adjustmentCount > 1) {
      totalScore -= adjustmentCount * 5;
    }

    const finalScore = Math.max(0, totalScore);

    let status = 'stable';
    if (finalScore < 40) status = 'struggling';
    else if (finalScore < 70) status = 'adapting';

    return { status, score: finalScore };
  }

  /**
   * 计算环境风险
   */
  calculateEnvironmentRisk(changesOrContext) {
    // 兼容两种输入格式
    const changes = changesOrContext.recent_changes || changesOrContext || [];
    
    if (!Array.isArray(changes)) {
      return 0;
    }

    if (changes.length === 0) return 0;

    let riskScore = 0;

    changes.forEach(change => {
      // 根据变化类型计算风险
      const typeRisk = {
        'school_change': 25,
        'city_change': 30,
        'family_split': 35,
        'family_moving': 20,
        'teacher_change': 15,
        'other': 10
      };

      riskScore += typeRisk[change.change_type] || 10;

      // 过渡状态增加风险
      if (change.transition_status === 'in_progress') {
        riskScore += 10;
      }

      // 新近变化风险更高
      if (change.days_since_change < 30) {
        riskScore += 10;
      }
    });

    return Math.min(100, riskScore);
  }

  /**
   * 计算社交风险
   */
  calculateSocialRisk(context) {
    let score = 0;

    // 同伴互动分数 (反向)
    if (context.peer_interaction_score < 50) {
      score += (50 - context.peer_interaction_score) * 1.5;
    }

    // 友谊稳定性
    if (context.friendship_stability === 'declining') score += 20;
    if (context.friendship_stability === 'unstable') score += 15;

    // 社交退缩
    if (context.social_withdrawal) {
      score += 25;
      // 退缩持续时间
      if (context.social_withdrawal_onset) {
        const daysSince = Math.floor(
          (Date.now() - new Date(context.social_withdrawal_onset).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysSince > 30) score += 10;
      }
    }

    // 隔离风险
    if (context.isolation_risk_level === 'high') score += 25;
    if (context.isolation_risk_level === 'moderate') score += 15;

    // 欺凌经历
    if (context.bullying_experience) {
      score += 30;
      if (context.bullying_types && context.bullying_types.length > 0) {
        score += context.bullying_types.length * 5;
      }
    }

    // 群体活动参与度低
    if (context.group_activity_participation === 0) score += 10;
    if (context.group_activity_participation < 3) score += 5;

    return Math.min(100, Math.round(score * 10) / 10);
  }

  /**
   * 获取社交风险等级
   */
  getSocialRiskLevel(score) {
    if (score >= 50) return 'high';
    if (score >= 25) return 'medium';
    return 'low';
  }

  /**
   * 计算情绪安全风险
   */
  calculateEmotionalRisk(record) {
    let score = 0;

    // 安全评分 (反向)
    if (record.safety_score < 70) {
      score += (70 - record.safety_score) * 1.5;
    }

    // 家庭安全感 (反向)
    if (record.home_safety_rating < 70) {
      score += (70 - record.home_safety_rating) * 1.2;
    }

    // 学校安全感 (反向)
    if (record.school_safety_rating < 70) {
      score += (70 - record.school_safety_rating) * 1.2;
    }

    // 情绪安全水平
    if (record.emotional_security_level === 'insecure') score += 25;
    if (record.emotional_security_level === 'anxious') score += 15;

    // 照护者信任
    if (record.trust_in_caregivers === 'distrustful') score += 20;
    if (record.trust_in_caregivers === 'uncertain') score += 10;

    // 压力应对
    if (record.stress_response === 'maladaptive') score += 20;
    if (record.stress_response === 'variable') score += 10;

    return Math.min(100, Math.round(score * 10) / 10);
  }

  /**
   * 获取情绪风险等级
   */
  getEmotionalRiskLevel(score) {
    if (score >= 50) return 'high';
    if (score >= 25) return 'medium';
    return 'low';
  }

  /**
   * 保存家庭上下文
   */
  async saveFamilyContext(pool, childId, data, recordedBy = null) {
    const result = await pool.query(
      `INSERT INTO family_contexts 
       (child_id, family_status, guardian_type, conflict_level, parent_contact_frequency,
        recent_family_change, family_change_type, financial_stress_level, support_network_score,
        notes, recorded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        childId,
        data.family_status || 'stable',
        data.guardian_type || null,
        data.conflict_level || 0,
        data.parent_contact_frequency || 'daily',
        data.recent_family_change || false,
        data.family_change_type || null,
        data.financial_stress_level || 0,
        data.support_network_score || 50,
        data.notes || null,
        recordedBy
      ]
    );
    return result.rows[0];
  }

  /**
   * 保存环境变化
   */
  async saveEnvironmentChange(pool, childId, data, recordedBy = null) {
    const result = await pool.query(
      `INSERT INTO environment_changes 
       (child_id, change_type, change_category, change_subtype, days_since_change,
        impact_level, transition_status, support_provided, adjustment_notes, recorded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        childId,
        data.change_type,
        data.change_category || 'other',
        data.change_subtype || null,
        data.days_since_change || 0,
        data.impact_level || 'moderate',
        data.transition_status || 'in_progress',
        JSON.stringify(data.support_provided || []),
        data.adjustment_notes || null,
        recordedBy
      ]
    );
    return result.rows[0];
  }

  /**
   * 保存社交上下文
   */
  async saveSocialContext(pool, childId, data, recordedBy = null) {
    const result = await pool.query(
      `INSERT INTO social_contexts 
       (child_id, peer_interaction_score, friendship_stability, friend_count,
        social_withdrawal, social_withdrawal_onset, isolation_risk_level,
        bullying_experience, bullying_types, peer_support_available,
        group_activity_participation, social_preference, notes, recorded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        childId,
        data.peer_interaction_score || 50,
        data.friendship_stability || 'stable',
        data.friend_count || 0,
        data.social_withdrawal || false,
        data.social_withdrawal_onset || null,
        data.isolation_risk_level || 'low',
        data.bullying_experience || false,
        JSON.stringify(data.bullying_types || []),
        data.peer_support_available !== false,
        data.group_activity_participation || 0,
        data.social_preference || 'mixed',
        data.notes || null,
        recordedBy
      ]
    );
    return result.rows[0];
  }

  /**
   * 保存情绪安全记录
   */
  async saveEmotionalSafety(pool, childId, data, recordedBy = null) {
    const result = await pool.query(
      `INSERT INTO emotional_safety_records 
       (child_id, safety_score, home_safety_rating, school_safety_rating,
        emotional_security_level, trust_in_caregivers, anxiety_triggers,
        coping_strategies, stress_response, notes, recorded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        childId,
        data.safety_score || 70,
        data.home_safety_rating || 70,
        data.school_safety_rating || 70,
        data.emotional_security_level || 'secure',
        data.trust_in_caregivers || 'trusting',
        JSON.stringify(data.anxiety_triggers || []),
        JSON.stringify(data.coping_strategies || []),
        data.stress_response || 'adaptive',
        data.notes || null,
        recordedBy
      ]
    );
    return result.rows[0];
  }
}

module.exports = ContextCollector;

/**
 * CareTrack 事件触发器
 * Event Trigger System
 * 
 * 核心功能：
 * 1. 监听行为数据变化
 * 2. 检测触发条件
 * 3. 生成工作流事件
 */

const { Pool } = require('pg');

class EventTrigger {
  constructor() {
    // 触发条件配置
    this.triggerConditions = {
      attention_drop: {
        attention_score_threshold: 60,
        decline_rate_threshold: 0.15,
        sessions_required: 3
      },
      emotional_risk: {
        emotion_instability_threshold: 0.7,
        negative_emotion_rate: 0.4,
        sessions_required: 5
      },
      social_withdrawal: {
        social_adaptation_threshold: 50,
        prosocial_threshold: 40,
        sessions_required: 3
      },
      impulsivity_risk: {
        commission_error_threshold: 20,
        omission_error_threshold: 15
      },
      cognitive_decline: {
        cognitive_score_threshold: 50,
        accuracy_threshold: 40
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
   * 检测触发条件
   * @param {Object} behaviorScores - 行为评分数据
   * @param {Array} sessions - 游戏会话数据
   * @param {Array} historicalScores - 历史评分
   * @returns {Array} 触发的事件列表
   */
  detectTriggers(behaviorScores, sessions, historicalScores = []) {
    const triggeredEvents = [];

    // 1. 注意力下降检测
    if (this.checkAttentionDrop(behaviorScores, sessions, historicalScores)) {
      triggeredEvents.push({
        event_type: 'attention_drop',
        severity: this.calculateAttentionSeverity(behaviorScores),
        evidence: this.gatherAttentionEvidence(behaviorScores, sessions, historicalScores)
      });
    }

    // 2. 情绪风险检测
    if (this.checkEmotionalRisk(sessions)) {
      triggeredEvents.push({
        event_type: 'emotional_risk',
        severity: this.calculateEmotionalSeverity(sessions),
        evidence: this.gatherEmotionalEvidence(sessions)
      });
    }

    // 3. 社交退缩检测
    if (this.checkSocialWithdrawal(behaviorScores, sessions)) {
      triggeredEvents.push({
        event_type: 'social_withdrawal',
        severity: this.calculateSocialSeverity(behaviorScores, sessions),
        evidence: this.gatherSocialEvidence(behaviorScores, sessions)
      });
    }

    // 4. 冲动风险检测
    if (this.checkImpulsivityRisk(sessions)) {
      triggeredEvents.push({
        event_type: 'impulsivity_risk',
        severity: this.calculateImpulsivitySeverity(sessions),
        evidence: this.gatherImpulsivityEvidence(sessions)
      });
    }

    // 5. 认知下降检测
    if (this.checkCognitiveDecline(behaviorScores, sessions)) {
      triggeredEvents.push({
        event_type: 'cognitive_decline',
        severity: this.calculateCognitiveSeverity(behaviorScores, sessions),
        evidence: this.gatherCognitiveEvidence(behaviorScores, sessions)
      });
    }

    return triggeredEvents;
  }

  /**
   * 检查注意力下降
   */
  checkAttentionDrop(behaviorScores, sessions, historicalScores) {
    const condition = this.triggerConditions.attention_drop;
    
    // 检查当前分数
    if (behaviorScores.attention_score < condition.attention_score_threshold) {
      return true;
    }

    // 检查下降趋势
    if (historicalScores.length >= condition.sessions_required) {
      const recentScores = historicalScores.slice(-condition.sessions_required)
        .map(s => s.attention_score);
      const avgRecent = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
      const firstScore = historicalScores[0].attention_score;
      
      if (firstScore > 0 && (firstScore - avgRecent) / firstScore > condition.decline_rate_threshold) {
        return true;
      }
    }

    // 检查游戏表现
    const attentionSessions = sessions.filter(s => s.category === 'attention');
    if (attentionSessions.length >= condition.sessions_required) {
      const avgReactionTime = attentionSessions.reduce(
        (sum, s) => sum + (s.metrics?.avgReactionTime || s.metrics?.reaction_time || 0), 0
      ) / attentionSessions.length;
      
      if (avgReactionTime > 1000) {
        return true;
      }
    }

    return false;
  }

  /**
   * 检查情绪风险
   */
  checkEmotionalRisk(sessions) {
    const condition = this.triggerConditions.emotional_risk;
    const emotionSessions = sessions.filter(s => s.category === 'emotion');

    if (emotionSessions.length < condition.sessions_required) {
      return false;
    }

    // 检查负面情绪比例
    let totalNegative = 0;
    let totalEmotions = 0;

    emotionSessions.forEach(session => {
      const metrics = session.metrics || {};
      if (metrics.emotionHistory) {
        totalEmotions += metrics.emotionHistory.length;
        metrics.emotionHistory.forEach(e => {
          if (['sad', 'angry', 'scared', 'fear', 'anxious', 'frustrated'].includes(e)) {
            totalNegative++;
          }
        });
      }
    });

    if (totalEmotions > 0 && totalNegative / totalEmotions > condition.negative_emotion_rate) {
      return true;
    }

    return false;
  }

  /**
   * 检查社交退缩
   */
  checkSocialWithdrawal(behaviorScores, sessions) {
    const condition = this.triggerConditions.social_withdrawal;

    // 检查社交适应分数
    if (behaviorScores.social_adaptation < condition.social_adaptation_threshold) {
      return true;
    }

    // 检查亲社会行为
    const socialSessions = sessions.filter(s => s.category === 'social');
    if (socialSessions.length >= condition.sessions_required) {
      const avgProsocial = socialSessions.reduce((sum, s) => {
        const score = s.score?.prosocialScore || s.score?.prosocial_score || s.score?.total || 50;
        return sum + score;
      }, 0) / socialSessions.length;

      if (avgProsocial < condition.prosocial_threshold) {
        return true;
      }
    }

    return false;
  }

  /**
   * 检查冲动风险
   */
  checkImpulsivityRisk(sessions) {
    const condition = this.triggerConditions.impulsivity_risk;
    const behaviorSessions = sessions.filter(s => 
      s.category === 'behavior' || s.game_type === 'go_nogo'
    );

    for (const session of behaviorSessions) {
      const metrics = session.metrics || {};
      
      if (metrics.commissionErrorRate > condition.commission_error_threshold) {
        return true;
      }
      
      if (metrics.omissionErrorRate > condition.omission_error_threshold) {
        return true;
      }
    }

    return false;
  }

  /**
   * 检查认知下降
   */
  checkCognitiveDecline(behaviorScores, sessions) {
    const condition = this.triggerConditions.cognitive_decline;

    if (behaviorScores.cognitive_score < condition.cognitive_score_threshold) {
      return true;
    }

    const cognitiveSessions = sessions.filter(s => s.category === 'cognitive');
    if (cognitiveSessions.length >= 3) {
      const avgAccuracy = cognitiveSessions.reduce((sum, s) => {
        return sum + (s.score?.accuracy || s.score?.total || s.metrics?.accuracy || 50);
      }, 0) / cognitiveSessions.length;

      if (avgAccuracy < condition.accuracy_threshold) {
        return true;
      }
    }

    return false;
  }

  /**
   * 计算严重程度
   */
  calculateAttentionSeverity(behaviorScores) {
    if (behaviorScores.attention_score < 40) return 'high';
    if (behaviorScores.attention_score < 50) return 'medium';
    return 'low';
  }

  calculateEmotionalSeverity(sessions) {
    let maxNegative = 0;
    sessions.filter(s => s.category === 'emotion').forEach(session => {
      const metrics = session.metrics || {};
      if (metrics.emotionHistory) {
        const negative = metrics.emotionHistory.filter(e => 
          ['sad', 'angry', 'scared', 'fear', 'anxious'].includes(e)
        ).length;
        maxNegative = Math.max(maxNegative, negative / metrics.emotionHistory.length);
      }
    });

    if (maxNegative > 0.5) return 'high';
    if (maxNegative > 0.3) return 'medium';
    return 'low';
  }

  calculateSocialSeverity(behaviorScores, sessions) {
    if (behaviorScores.social_adaptation < 35) return 'high';
    if (behaviorScores.social_adaptation < 45) return 'medium';
    return 'low';
  }

  calculateImpulsivitySeverity(sessions) {
    const behaviorSessions = sessions.filter(s => 
      s.category === 'behavior' || s.game_type === 'go_nogo'
    );

    for (const session of behaviorSessions) {
      const metrics = session.metrics || {};
      if (metrics.commissionErrorRate > 35) return 'high';
      if (metrics.commissionErrorRate > 20) return 'medium';
    }

    return 'low';
  }

  calculateCognitiveSeverity(behaviorScores, sessions) {
    if (behaviorScores.cognitive_score < 35) return 'high';
    if (behaviorScores.cognitive_score < 45) return 'medium';
    return 'low';
  }

  /**
   * 收集证据
   */
  gatherAttentionEvidence(behaviorScores, sessions, historicalScores) {
    const evidence = {
      currentScore: behaviorScores.attention_score,
      sessionCount: sessions.filter(s => s.category === 'attention').length
    };

    if (historicalScores.length >= 2) {
      evidence.trend = 'declining';
      evidence.firstScore = historicalScores[0].attention_score;
      evidence.recentAvg = historicalScores.slice(-3).reduce((a, b) => a + b.attention_score, 0) / Math.min(3, historicalScores.length);
    }

    return evidence;
  }

  gatherEmotionalEvidence(sessions) {
    const emotionSessions = sessions.filter(s => s.category === 'emotion');
    let totalNegative = 0;
    let totalEmotions = 0;
    const emotionDistribution = {};

    emotionSessions.forEach(session => {
      const metrics = session.metrics || {};
      if (metrics.emotionHistory) {
        metrics.emotionHistory.forEach(e => {
          totalEmotions++;
          emotionDistribution[e] = (emotionDistribution[e] || 0) + 1;
        });
      }
    });

    return {
      totalEmotions,
      negativeRatio: totalEmotions > 0 ? totalNegative / totalEmotions : 0,
      distribution: emotionDistribution
    };
  }

  gatherSocialEvidence(behaviorScores, sessions) {
    const socialSessions = sessions.filter(s => s.category === 'social');
    
    return {
      socialAdaptationScore: behaviorScores.social_adaptation,
      sessionCount: socialSessions.length,
      avgProsocialScore: socialSessions.length > 0 
        ? socialSessions.reduce((sum, s) => {
            return sum + (s.score?.prosocialScore || s.score?.prosocial_score || 50);
          }, 0) / socialSessions.length
        : 50
    };
  }

  gatherImpulsivityEvidence(sessions) {
    const behaviorSessions = sessions.filter(s => 
      s.category === 'behavior' || s.game_type === 'go_nogo'
    );

    return {
      sessionCount: behaviorSessions.length,
      avgCommissionError: behaviorSessions.length > 0
        ? behaviorSessions.reduce((sum, s) => sum + (s.metrics?.commissionErrorRate || 0), 0) / behaviorSessions.length
        : 0,
      avgOmissionError: behaviorSessions.length > 0
        ? behaviorSessions.reduce((sum, s) => sum + (s.metrics?.omissionErrorRate || 0), 0) / behaviorSessions.length
        : 0
    };
  }

  gatherCognitiveEvidence(behaviorScores, sessions) {
    const cognitiveSessions = sessions.filter(s => s.category === 'cognitive');
    
    return {
      cognitiveScore: behaviorScores.cognitive_score,
      sessionCount: cognitiveSessions.length,
      avgAccuracy: cognitiveSessions.length > 0
        ? cognitiveSessions.reduce((sum, s) => {
            return sum + (s.score?.accuracy || s.metrics?.accuracy || 50);
          }, 0) / cognitiveSessions.length
        : 50
    };
  }

  /**
   * 创建工作流事件
   * @param {UUID} childId - 儿童ID
   * @param {Array} triggeredEvents - 触发的事件列表
   * @returns {Array} 工作流事件列表
   */
  createWorkflowEvents(childId, triggeredEvents) {
    return triggeredEvents.map(event => ({
      child_id: childId,
      event_type: event.event_type,
      trigger_source: 'rule_engine',
      payload: {
        severity: event.severity,
        evidence: event.evidence,
        timestamp: new Date().toISOString()
      },
      processing_status: 'pending'
    }));
  }

  /**
   * 保存工作流事件到数据库
   */
  async saveWorkflowEvents(pool, events) {
    if (!events || events.length === 0) return [];

    const client = await pool.connect();
    try {
      const savedEvents = [];
      
      for (const event of events) {
        const result = await client.query(
          `INSERT INTO ai_workflow_events 
           (child_id, event_type, trigger_source, payload, processing_status)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id, child_id, event_type, created_at`,
          [
            event.child_id,
            event.event_type,
            event.trigger_source,
            JSON.stringify(event.payload),
            event.processing_status
          ]
        );
        savedEvents.push(result.rows[0]);
      }

      return savedEvents;
    } finally {
      client.release();
    }
  }
}

module.exports = EventTrigger;

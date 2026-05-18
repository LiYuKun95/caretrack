/**
 * CareTrack 行为分析引擎
 * Behavior Intelligence Engine V1
 * 
 * 核心功能：
 * 1. 行为评分计算（Attention/Emotion/Social/Cognitive）
 * 2. 风险识别与评估
 * 3. 趋势分析
 */

class BehaviorAnalysisEngine {
  constructor() {
    // 评分权重配置
    this.weights = {
      attention: {
        reaction_time: 0.3,
        accuracy: 0.4,
        consistency: 0.3
      },
      emotion: {
        stability: 0.4,
        intensity: 0.3,
        recovery: 0.3
      },
      social: {
        prosocial: 0.4,
        cooperation: 0.3,
        response_time: 0.3
      },
      cognitive: {
        accuracy: 0.35,
        speed: 0.35,
        memory: 0.3
      }
    };

    // 风险阈值配置
    this.riskThresholds = {
      attention_decline: {
        score_threshold: 60,
        decline_rate: 0.15,
        sessions_required: 3
      },
      emotional_instability: {
        variance_threshold: 40,
        negative_emotion_rate: 0.4,
        sessions_required: 5
      },
      social_withdrawal: {
        prosocial_threshold: 40,
        avoidance_threshold: 0.3,
        sessions_required: 3
      },
      impulsivity_risk: {
        commission_error_threshold: 20, // 错误响应率超过20%视为冲动
        omission_error_threshold: 15     // 遗漏率超过15%视为冲动
      }
    };

    // 风险等级定义
    this.riskLevels = {
      low: { min: 0, max: 30, color: '#4CAF50', label: '低风险' },
      medium: { min: 30, max: 60, color: '#FF9800', label: '中风险' },
      high: { min: 60, max: 100, color: '#F44336', label: '高风险' }
    };
  }

  /**
   * 计算综合行为评分
   * @param {UUID} childId - 儿童ID
   * @param {Array} sessions - 游戏会话数据
   * @returns {Object} 行为评分结果
   */
  computeBehaviorScores(sessions) {
    if (!sessions || sessions.length === 0) {
      return {
        attention_score: 0,
        emotion_stability: 0,
        social_adaptation: 0,
        cognitive_score: 0,
        overall_score: 0,
        score_details: {},
        computed_from: []
      };
    }

    // 按类别分组会话
    const sessionsByCategory = this.groupSessionsByCategory(sessions);

    // 计算各维度评分
    const attentionScore = this.calculateAttentionScore(sessionsByCategory.attention || []);
    const emotionStability = this.calculateEmotionScore(sessionsByCategory.emotion || []);
    const socialAdaptation = this.calculateSocialScore(sessionsByCategory.social || []);
    const cognitiveScore = this.calculateCognitiveScore(sessionsByCategory.cognitive || []);

    // 计算综合评分
    const overallScore = (
      attentionScore * 0.3 +
      emotionStability * 0.25 +
      socialAdaptation * 0.25 +
      cognitiveScore * 0.2
    );

    return {
      attention_score: Math.round(attentionScore * 100) / 100,
      emotion_stability: Math.round(emotionStability * 100) / 100,
      social_adaptation: Math.round(socialAdaptation * 100) / 100,
      cognitive_score: Math.round(cognitiveScore * 100) / 100,
      overall_score: Math.round(overallScore * 100) / 100,
      score_details: {
        attention: { raw: attentionScore, weighted: attentionScore * 0.3 },
        emotion: { raw: emotionStability, weighted: emotionStability * 0.25 },
        social: { raw: socialAdaptation, weighted: socialAdaptation * 0.25 },
        cognitive: { raw: cognitiveScore, weighted: cognitiveScore * 0.2 }
      },
      computed_from: sessions.map(s => ({
        session_id: s.id,
        game_type: s.game_type,
        category: s.category,
        created_at: s.created_at
      }))
    };
  }

  /**
   * 按类别分组会话
   */
  groupSessionsByCategory(sessions) {
    const grouped = {
      attention: [],
      emotion: [],
      social: [],
      cognitive: [],
      behavior: []
    };

    sessions.forEach(session => {
      const category = session.category;
      if (grouped[category]) {
        grouped[category].push(session);
      }
    });

    return grouped;
  }

  /**
   * 计算注意力评分
   * 基于：反应时间、准确率、一致性
   */
  calculateAttentionScore(sessions) {
    if (sessions.length === 0) return 0;

    let totalScore = 0;
    let weightsTotal = 0;

    sessions.forEach(session => {
      const metrics = session.metrics || {};
      const score = session.score || {};

      // 反应时间评分（越快越好）
      const reactionTime = metrics.avgReactionTime || metrics.reaction_time || 1000;
      const reactionScore = this.scoreReactionTime(reactionTime);

      // 准确率评分
      const accuracy = score.accuracy || score.total || metrics.accuracy || 50;
      const accuracyScore = Math.min(100, accuracy);

      // 一致性评分（基于方差）
      const variance = metrics.reactionVariance || metrics.reaction_variance || 0;
      const consistencyScore = this.scoreConsistency(variance);

      // 综合注意力评分
      const sessionScore = (
        reactionScore * this.weights.attention.reaction_time +
        accuracyScore * this.weights.attention.accuracy +
        consistencyScore * this.weights.attention.consistency
      );

      totalScore += sessionScore;
      weightsTotal += 1;
    });

    return weightsTotal > 0 ? totalScore / weightsTotal : 0;
  }

    /**
     * 计算情绪稳定性评分
     * 基于：情绪波动、强度变化、恢复能力
     * 注意：高分表示更稳定
     */
    calculateEmotionScore(sessions) {
      if (sessions.length === 0) return 0;

      let totalScore = 0;
      let count = 0;

      sessions.forEach(session => {
        const metrics = session.metrics || {};
        const score = session.score || {};

        // 情绪稳定性（正面情绪比例越高越稳定）
        const positiveEmotions = ['happy', 'calm', 'excited', 'neutral'];
        let positiveCount = 0;
        let totalEmotions = 0;

        if (metrics.emotionHistory) {
          metrics.emotionHistory.forEach(e => {
            totalEmotions++;
            if (positiveEmotions.includes(e)) positiveCount++;
          });
        } else if (metrics.emotions) {
          metrics.emotions.forEach(e => {
            totalEmotions++;
            if (positiveEmotions.includes(e.emotion || e)) positiveCount++;
          });
        }

        const stabilityScore = totalEmotions > 0
          ? (positiveCount / totalEmotions) * 100
          : 70; // 默认中等稳定

        // 情绪识别准确率（高 = 好）
        const recognitionAccuracy = metrics.accuracy || score.accuracy || 50;

        // 综合情绪评分（两个指标各占50%）
        const sessionScore = (
          stabilityScore * 0.5 +
          recognitionAccuracy * 0.5
        );

        totalScore += sessionScore;
        count++;
      });

      return count > 0 ? totalScore / count : 0;
    }

  /**
   * 计算社交适应评分
   * 基于：亲社会行为、合作能力、响应时间
   */
  calculateSocialScore(sessions) {
    if (sessions.length === 0) return 0;

    let totalScore = 0;
    let count = 0;

    sessions.forEach(session => {
      const metrics = session.metrics || {};
      const score = session.score || {};

      // 亲社会分数
      const prosocialScore = score.prosocialScore || score.prosocial_score ||
        (score.total !== undefined ? score.total : 50);

      // 合作分数
      const cooperationScore = metrics.cooperationScore || score.cooperation || 50;

      // 冲突次数（越少越好）
      const conflictCount = metrics.conflictCount || 0;
      const conflictScore = Math.max(0, 100 - conflictCount * 10);

      // 综合社交评分
      const sessionScore = (
        prosocialScore * this.weights.social.prosocial +
        cooperationScore * this.weights.social.cooperation +
        conflictScore * 0.3
      );

      totalScore += sessionScore;
      count++;
    });

    return count > 0 ? totalScore / count : 0;
  }

  /**
   * 计算认知评分
   * 基于：准确率、速度、记忆
   */
  calculateCognitiveScore(sessions) {
    if (sessions.length === 0) return 0;

    let totalScore = 0;
    let count = 0;

    sessions.forEach(session => {
      const metrics = session.metrics || {};
      const score = session.score || {};

      // 准确率
      const accuracy = score.accuracy || score.total || metrics.accuracy || 50;

      // 响应时间
      const responseTime = metrics.avgResponseTime || metrics.response_time || 3000;
      const speedScore = this.scoreReactionTime(responseTime);

      // 记忆相关指标
      const attemptsPerCard = metrics.avgAttemptsPerCard || 2;
      const memoryScore = Math.max(0, 100 - (attemptsPerCard - 1) * 20);

      // 综合认知评分
      const sessionScore = (
        accuracy * this.weights.cognitive.accuracy +
        speedScore * this.weights.cognitive.speed +
        memoryScore * this.weights.cognitive.memory
      );

      totalScore += sessionScore;
      count++;
    });

    return count > 0 ? totalScore / count : 0;
  }

  /**
   * 反应时间评分（越快越好）
   */
  scoreReactionTime(ms) {
    if (ms <= 300) return 100;
    if (ms <= 500) return 90;
    if (ms <= 700) return 80;
    if (ms <= 1000) return 70;
    if (ms <= 1500) return 50;
    if (ms <= 2000) return 30;
    return 10;
  }

  /**
   * 一致性评分（方差越小越好）
   */
  scoreConsistency(variance) {
    if (variance <= 50) return 100;
    if (variance <= 100) return 90;
    if (variance <= 200) return 70;
    if (variance <= 300) return 50;
    if (variance <= 500) return 30;
    return 10;
  }

  /**
   * 风险识别与评估
   * @param {UUID} childId - 儿童ID
   * @param {Array} sessions - 游戏会话数据
   * @param {Object} currentScores - 当前行为评分
   * @param {Array} historicalScores - 历史评分（用于趋势分析）
   * @returns {Object} 风险评估结果
   */
  assessRisks(childId, sessions, currentScores, historicalScores = []) {
    const riskFlags = [];
    const riskIndicators = {};

    // 1. 注意力下降检测
    const attentionRisk = this.detectAttentionDecline(currentScores, historicalScores, sessions);
    if (attentionRisk.isRisk) {
      riskIndicators.attention_decline = true;
      riskFlags.push({
        type: 'attention_decline',
        severity: attentionRisk.severity,
        message: attentionRisk.message,
        evidence: attentionRisk.evidence
      });
    }

    // 2. 情绪不稳定检测
    const emotionRisk = this.detectEmotionalInstability(sessions);
    if (emotionRisk.isRisk) {
      riskIndicators.emotional_instability = true;
      riskFlags.push({
        type: 'emotional_instability',
        severity: emotionRisk.severity,
        message: emotionRisk.message,
        evidence: emotionRisk.evidence
      });
    }

    // 3. 社交退缩检测
    const socialRisk = this.detectSocialWithdrawal(sessions, currentScores);
    if (socialRisk.isRisk) {
      riskIndicators.social_withdrawal = true;
      riskFlags.push({
        type: 'social_withdrawal',
        severity: socialRisk.severity,
        message: socialRisk.message,
        evidence: socialRisk.evidence
      });
    }

    // 4. 冲动风险检测
    const impulsivityRisk = this.detectImpulsivityRisk(sessions);
    if (impulsivityRisk.isRisk) {
      riskIndicators.impulsivity_risk = true;
      riskFlags.push({
        type: 'impulsivity_risk',
        severity: impulsivityRisk.severity,
        message: impulsivityRisk.message,
        evidence: impulsivityRisk.evidence
      });
    }

    // 计算风险总分
    const riskScore = this.calculateRiskScore(riskFlags);

    // 确定风险等级
    const riskLevel = this.determineRiskLevel(riskScore, riskFlags);

    // 生成建议
    const recommendations = this.generateRecommendations(riskFlags, currentScores);

    return {
      child_id: childId,
      risk_level: riskLevel.label || 'low',
      risk_score: riskScore,
      risk_flags: riskFlags,
      risk_indicators: riskIndicators,
      attention_decline: riskIndicators.attention_decline || false,
      emotional_instability: riskIndicators.emotional_instability || false,
      social_withdrawal: riskIndicators.social_withdrawal || false,
      impulsivity_risk: riskIndicators.impulsivity_risk || false,
      description: this.generateRiskDescription(riskLevel, riskFlags),
      recommendations: recommendations,
      created_at: new Date().toISOString()
    };
  }

  /**
   * 检测注意力下降
   */
  detectAttentionDecline(currentScores, historicalScores, sessions) {
    const result = { isRisk: false, severity: 'low', message: '', evidence: {} };

    // 检查当前注意力分数
    if (currentScores.attention_score < this.riskThresholds.attention_decline.score_threshold) {
      result.isRisk = true;
      result.evidence.currentScore = currentScores.attention_score;
    }

    // 检查趋势（如果有历史数据）
    if (historicalScores.length >= 2) {
      const recentScores = historicalScores.slice(-3).map(s => s.attention_score);
      const avgRecent = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;

      if (historicalScores[0] && avgRecent < historicalScores[0].attention_score * (1 - this.riskThresholds.attention_decline.decline_rate)) {
        result.isRisk = true;
        result.severity = 'medium';
        result.evidence.trend = 'declining';
        result.evidence.declineRate = ((historicalScores[0].attention_score - avgRecent) / historicalScores[0].attention_score * 100).toFixed(1);
      }
    }

    // 检查相关游戏表现
    const focusSessions = sessions.filter(s => s.category === 'attention');
    const avgReactionTime = focusSessions.reduce((sum, s) => sum + (s.metrics?.avgReactionTime || 0), 0) / focusSessions.length;

    if (avgReactionTime > 1000) {
      result.isRisk = true;
      result.evidence.slowReaction = avgReactionTime.toFixed(0);
    }

    if (result.isRisk) {
      result.message = `注意力评分 ${currentScores.attention_score?.toFixed(1) || 'N/A'}，${result.evidence.trend === 'declining' ? '呈现下降趋势' : '低于正常范围'}`;
    }

    return result;
  }

  /**
   * 检测情绪不稳定
   */
  detectEmotionalInstability(sessions) {
    const result = { isRisk: false, severity: 'low', message: '', evidence: {} };

    const emotionSessions = sessions.filter(s => s.category === 'emotion');

    if (emotionSessions.length < 2) {
      return result;
    }

    // 检查负面情绪比例
    let totalNegativeEmotions = 0;
    let totalEmotions = 0;

    emotionSessions.forEach(session => {
      const metrics = session.metrics || {};
      if (metrics.emotionHistory) {
        totalEmotions += metrics.emotionHistory.length;
        metrics.emotionHistory.forEach(e => {
          if (['sad', 'angry', 'scared', 'fear', 'anxious'].includes(e)) {
            totalNegativeEmotions++;
          }
        });
      }
    });

    const negativeRate = totalEmotions > 0 ? totalNegativeEmotions / totalEmotions : 0;

    if (negativeRate > this.riskThresholds.emotional_instability.negative_emotion_rate) {
      result.isRisk = true;
      result.severity = negativeRate > 0.5 ? 'high' : 'medium';
      result.evidence.negativeRate = (negativeRate * 100).toFixed(1);
    }

    // 检查情绪波动性
    const negativeSessionRatio = emotionSessions.filter(s => {
      const flags = s.risk_flags || [];
      return flags.some(f => f.type === 'mood_concern' || f.type === 'current_negative_mood');
    }).length / emotionSessions.length;

    if (negativeSessionRatio > 0.4) {
      result.isRisk = true;
      result.severity = result.severity === 'low' ? 'medium' : result.severity;
      result.evidence.negativeSessionRatio = (negativeSessionRatio * 100).toFixed(1);
    }

    if (result.isRisk) {
      result.message = `情绪不稳定指标偏高，负面情绪占比 ${result.evidence.negativeRate || negativeRate * 100}%`;
    }

    return result;
  }

  /**
   * 检测社交退缩
   */
  detectSocialWithdrawal(sessions, currentScores) {
    const result = { isRisk: false, severity: 'low', message: '', evidence: {} };

    const socialSessions = sessions.filter(s => s.category === 'social');

    if (socialSessions.length === 0) {
      return result;
    }

    // 检查亲社会分数
    const avgProsocialScore = socialSessions.reduce((sum, s) => {
      const score = s.score?.prosocialScore || s.score?.prosocial_score || s.score?.total || 50;
      return sum + score;
    }, 0) / socialSessions.length;

    if (avgProsocialScore < this.riskThresholds.social_withdrawal.prosocial_threshold) {
      result.isRisk = true;
      result.severity = avgProsocialScore < 30 ? 'high' : 'medium';
      result.evidence.lowProsocial = avgProsocialScore.toFixed(1);
    }

    // 检查合作分数下降
    const cooperationScores = socialSessions.map(s => s.metrics?.cooperationScore || 50);
    if (cooperationScores.length >= 3) {
      const recentCooperation = cooperationScores.slice(-3).reduce((a, b) => a + b, 0) / 3;
      const earlierCooperation = cooperationScores.slice(0, Math.min(3, cooperationScores.length - 3)).reduce((a, b) => a + b, 0) / Math.min(3, cooperationScores.length - 3);

      if (earlierCooperation > 0 && recentCooperation < earlierCooperation * 0.7) {
        result.isRisk = true;
        result.severity = 'medium';
        result.evidence.cooperationDecline = true;
      }
    }

    if (result.isRisk) {
      result.message = `社交适应评分 ${avgProsocialScore.toFixed(1)}，${result.evidence.cooperationDecline ? '合作能力下降' : '亲社会行为偏少'}`;
    }

    return result;
  }

  /**
   * 检测冲动风险
   */
  detectImpulsivityRisk(sessions) {
    const result = { isRisk: false, severity: 'low', message: '', evidence: {} };

    const behaviorSessions = sessions.filter(s => s.category === 'behavior' && s.game_type === 'go_nogo');

    if (behaviorSessions.length === 0) {
      return result;
    }

    behaviorSessions.forEach(session => {
      const metrics = session.metrics || {};

      // 检查 commission error（错误响应）
      if (metrics.commissionErrorRate > this.riskThresholds.impulsivity_risk.commission_error_threshold) {
        result.isRisk = true;
        result.severity = metrics.commissionErrorRate > 35 ? 'high' : 'medium';
        result.evidence.commissionErrors = metrics.commissionErrorRate.toFixed(1);
      }

      // 检查 omission error（遗漏正确响应）
      if (metrics.omissionErrorRate > this.riskThresholds.impulsivity_risk.omission_error_threshold) {
        result.isRisk = true;
        result.severity = result.severity === 'low' ? 'medium' : result.severity;
        result.evidence.omissionErrors = metrics.omissionErrorRate.toFixed(1);
      }
    });

    // 检查压力反应
    const stressSessions = sessions.filter(s => s.game_type === 'stress_response');
    stressSessions.forEach(session => {
      const metrics = session.metrics || {};
      if (metrics.stressScore > 70 || metrics.anxietyIndicator > 50) {
        result.isRisk = true;
        result.severity = 'medium';
        result.evidence.highStress = true;
      }
    });

    if (result.isRisk) {
      result.message = `冲动控制风险：${result.evidence.commissionErrors ? `错误响应率 ${result.evidence.commissionErrors}%` : ''} ${result.evidence.highStress ? '压力反应偏高' : ''}`.trim();
    }

    return result;
  }

  /**
   * 计算风险总分
   */
  calculateRiskScore(riskFlags) {
    let totalScore = 0;

    riskFlags.forEach(flag => {
      const severityWeight = {
        'low': 10,
        'medium': 25,
        'high': 40
      };
      totalScore += severityWeight[flag.severity] || 10;
    });

    return Math.min(100, totalScore);
  }

  /**
   * 确定风险等级
   */
  determineRiskLevel(riskScore, riskFlags) {
    const highSeverityCount = riskFlags.filter(f => f.severity === 'high').length;
    const mediumSeverityCount = riskFlags.filter(f => f.severity === 'medium').length;

    // 有高风险指标直接判定为高
    if (highSeverityCount >= 2 || (highSeverityCount >= 1 && mediumSeverityCount >= 2)) {
      return this.riskLevels.high;
    }

    // 根据分数判断
    if (riskScore >= 60 || highSeverityCount >= 1) {
      return this.riskLevels.high;
    }

    if (riskScore >= 30 || mediumSeverityCount >= 1) {
      return this.riskLevels.medium;
    }

    return this.riskLevels.low;
  }

  /**
   * 生成风险描述
   */
  generateRiskDescription(riskLevel, riskFlags) {
    if (riskFlags.length === 0) {
      return '儿童行为表现正常，未发现明显风险指标。';
    }

    const descriptions = riskFlags.map(f => {
      const typeLabels = {
        'attention_decline': '注意力可能存在下降趋势',
        'emotional_instability': '情绪稳定性需关注',
        'social_withdrawal': '社交适应可能存在困难',
        'impulsivity_risk': '冲动控制可能需要干预'
      };
      return typeLabels[f.type] || f.type;
    });

    return `风险等级：${riskLevel.label}。${descriptions.join('；')}。`;
  }

  /**
   * 生成建议
   */
  generateRecommendations(riskFlags, scores) {
    const recommendations = [];

    riskFlags.forEach(flag => {
      switch (flag.type) {
        case 'attention_decline':
          recommendations.push({
            priority: 'high',
            category: 'attention',
            title: '注意力提升训练',
            suggestions: [
              '每日进行5-10分钟专注力小游戏',
              '使用番茄工作法，25分钟专注+5分钟休息',
              '减少环境干扰，创造安静的学习空间'
            ]
          });
          break;

        case 'emotional_instability':
          recommendations.push({
            priority: 'high',
            category: 'emotion',
            title: '情绪管理训练',
            suggestions: [
              '学习情绪识别和命名',
              '建立情绪表达的安全环境',
              '教授深呼吸和放松技巧'
            ]
          });
          break;

        case 'social_withdrawal':
          recommendations.push({
            priority: 'medium',
            category: 'social',
            title: '社交技能培养',
            suggestions: [
              '从一对一开始，逐渐增加社交人数',
              '使用社交故事帮助理解社交情境',
              '正向强化成功的社交互动'
            ]
          });
          break;

        case 'impulsivity_risk':
          recommendations.push({
            priority: 'medium',
            category: 'behavior',
            title: '冲动控制训练',
            suggestions: [
              'Stop-Think-Do 训练法',
              '延迟满足练习',
              '自我监控和自我奖励机制'
            ]
          });
          break;
      }
    });

    // 如果评分整体偏低但无特定风险，也给出通用建议
    if (riskFlags.length === 0 && scores.overall_score < 70) {
      recommendations.push({
        priority: 'low',
        category: 'general',
        title: '综合能力提升',
        suggestions: [
          '保持规律的游戏训练习惯',
          '关注儿童的兴趣点，增加训练趣味性',
          '定期评估，持续跟踪发展'
        ]
      });
    }

    return recommendations;
  }

  /**
   * 趋势分析
   * @param {Array} historicalScores - 历史评分数据
   * @returns {Object} 趋势分析结果
   */
  analyzeTrends(historicalScores) {
    if (historicalScores.length < 2) {
      return {
        has_trend: false,
        message: '数据不足，无法进行趋势分析'
      };
    }

    const trends = {
      attention: this.calculateTrend(historicalScores.map(s => s.attention_score)),
      emotion: this.calculateTrend(historicalScores.map(s => s.emotion_stability)),
      social: this.calculateTrend(historicalScores.map(s => s.social_adaptation)),
      cognitive: this.calculateTrend(historicalScores.map(s => s.cognitive_score)),
      overall: this.calculateTrend(historicalScores.map(s => s.overall_score))
    };

    // 计算各维度趋势
    const improving = [];
    const declining = [];
    const stable = [];

    Object.entries(trends).forEach(([dimension, trend]) => {
      if (trend.direction === 'improving') improving.push(dimension);
      else if (trend.direction === 'declining') declining.push(dimension);
      else stable.push(dimension);
    });

    return {
      has_trend: true,
      trends: trends,
      summary: {
        improving: improving,
        declining: declining,
        stable: stable
      },
      recommendations: this.generateTrendRecommendations(trends)
    };
  }

  /**
   * 计算单个维度的趋势
   */
  calculateTrend(values) {
    if (values.length < 2) {
      return { direction: 'stable', change: 0, percent: 0 };
    }

    const first = values[0];
    const last = values[values.length - 1];
    const change = last - first;
    const percent = first !== 0 ? (change / first) * 100 : 0;

    let direction = 'stable';
    if (percent > 10) direction = 'improving';
    else if (percent < -10) direction = 'declining';

    return {
      direction,
      change: Math.round(change * 100) / 100,
      percent: Math.round(percent * 10) / 10,
      values: values
    };
  }

  /**
   * 生成趋势建议
   */
  generateTrendRecommendations(trends) {
    const recommendations = [];

    if (trends.attention?.direction === 'declining') {
      recommendations.push('注意力训练需加强，建议增加专注游戏频次');
    }

    if (trends.emotion?.direction === 'declining') {
      recommendations.push('情绪稳定性下降，建议增加情绪管理训练');
    }

    if (trends.social?.direction === 'declining') {
      recommendations.push('社交能力有所下降，建议增加社交互动机会');
    }

    if (trends.overall?.direction === 'improving') {
      recommendations.push('整体表现有进步，继续保持当前训练计划');
    }

    return recommendations;
  }
}

module.exports = BehaviorAnalysisEngine;

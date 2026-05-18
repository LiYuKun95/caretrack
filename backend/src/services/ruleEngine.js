/**
 * CareTrack 规则引擎
 * Rule Engine System
 * 
 * 核心功能：
 * 1. 定义风险评估规则
 * 2. 应用规则到事件数据
 * 3. 生成风险决策
 */

class RuleEngine {
  constructor() {
    // 规则定义
    this.rules = {
      attention_drop: {
        condition: (evidence) => {
          return evidence.currentScore < 60 || evidence.trend === 'declining';
        },
        weight: 25,
        risk_indicators: ['reaction_time', 'accuracy', 'consistency']
      },
      emotional_risk: {
        condition: (evidence) => {
          return evidence.negativeRatio > 0.3 || evidence.distribution?.negative > 0.4;
        },
        weight: 30,
        risk_indicators: ['emotion_volatility', 'intensity_changes', 'recovery_time']
      },
      social_withdrawal: {
        condition: (evidence) => {
          return evidence.socialAdaptationScore < 50 || evidence.avgProsocialScore < 40;
        },
        weight: 25,
        risk_indicators: ['prosocial_behavior', 'cooperation', 'social_initiation']
      },
      impulsivity_risk: {
        condition: (evidence) => {
          return evidence.avgCommissionError > 20 || evidence.avgOmissionError > 15;
        },
        weight: 30,
        risk_indicators: ['commission_errors', 'omission_errors', 'response_inhibition']
      },
      cognitive_decline: {
        condition: (evidence) => {
          return evidence.cognitiveScore < 50 || evidence.avgAccuracy < 40;
        },
        weight: 20,
        risk_indicators: ['accuracy', 'processing_speed', 'memory']
      }
    };

    // 风险等级阈值
    this.riskLevelThresholds = {
      low: { min: 0, max: 25, color: '#4CAF50', label: '低风险', code: 'low' },
      medium: { min: 25, max: 50, color: '#FF9800', label: '中风险', code: 'medium' },
      high: { min: 50, max: 100, color: '#F44336', label: '高风险', code: 'high' }
    };

    // 事件类型到风险指标映射
    this.eventToRiskMap = {
      'attention_drop': 'attention_decline',
      'emotional_risk': 'emotional_instability',
      'social_withdrawal': 'social_withdrawal',
      'impulsivity_risk': 'impulsivity_risk',
      'cognitive_decline': 'cognitive_decline'
    };
  }

  /**
   * 应用规则到事件
   * @param {Array} events - 工作流事件列表
   * @param {Object} behaviorScores - 行为评分
   * @returns {Object} 规则评估结果
   */
  applyRules(events, behaviorScores) {
    if (!events || events.length === 0) {
      return {
        total_risk_score: 0,
        risk_level: 'low',
        triggered_rules: [],
        risk_indicators: {},
        severity_breakdown: {}
      };
    }

    const triggeredRules = [];
    const riskIndicators = {};
    const severityBreakdown = {};

    // 按事件类型分组
    const eventsByType = {};
    events.forEach(event => {
      if (!eventsByType[event.event_type]) {
        eventsByType[event.event_type] = [];
      }
      eventsByType[event.event_type].push(event);
    });

    // 应用每种事件类型的规则
    Object.keys(eventsByType).forEach(eventType => {
      const rule = this.rules[eventType];
      const typeEvents = eventsByType[eventType];
      
      if (rule) {
        // 合并该类型所有事件的证据
        const mergedEvidence = this.mergeEvidence(typeEvents, behaviorScores);
        
        if (rule.condition(mergedEvidence)) {
          // 计算该类型的风险分数
          const severity = this.calculateSeverity(typeEvents);
          const riskScore = rule.weight * this.getSeverityMultiplier(severity);

          triggeredRules.push({
            event_type: eventType,
            risk_score: riskScore,
            severity: severity,
            evidence: mergedEvidence,
            risk_indicators: rule.risk_indicators
          });

          riskIndicators[this.eventToRiskMap[eventType]] = true;
          severityBreakdown[eventType] = {
            score: riskScore,
            severity: severity
          };
        }
      }
    });

    // 计算总风险分数
    const totalRiskScore = triggeredRules.reduce((sum, rule) => sum + rule.risk_score, 0);

    // 确定风险等级
    const riskLevel = this.determineRiskLevel(totalRiskScore, triggeredRules);

    return {
      total_risk_score: Math.min(100, totalRiskScore),
      risk_level: riskLevel.code,
      risk_level_color: riskLevel.color,
      triggered_rules: triggeredRules,
      risk_indicators: riskIndicators,
      severity_breakdown: severityBreakdown,
      requires_action: totalRiskScore >= 30
    };
  }

  /**
   * 合并证据
   */
  mergeEvidence(events, behaviorScores) {
    const merged = {
      currentScore: behaviorScores?.attention_score || 0,
      negativeRatio: 0,
      distribution: {},
      socialAdaptationScore: behaviorScores?.social_adaptation || 50,
      avgProsocialScore: 50,
      avgCommissionError: 0,
      avgOmissionError: 0,
      cognitiveScore: behaviorScores?.cognitive_score || 50,
      avgAccuracy: 50,
      sessionCount: 0
    };

    events.forEach(event => {
      const payload = event.payload || {};
      const evidence = payload.evidence || {};

      // 合并证据
      if (evidence.currentScore) merged.currentScore = evidence.currentScore;
      if (evidence.negativeRatio !== undefined) merged.negativeRatio = evidence.negativeRatio;
      if (evidence.distribution) {
        Object.keys(evidence.distribution).forEach(key => {
          merged.distribution[key] = (merged.distribution[key] || 0) + evidence.distribution[key];
        });
      }
      if (evidence.avgProsocialScore) merged.avgProsocialScore = evidence.avgProsocialScore;
      if (evidence.avgCommissionError !== undefined) merged.avgCommissionError = evidence.avgCommissionError;
      if (evidence.avgOmissionError !== undefined) merged.avgOmissionError = evidence.avgOmissionError;
      if (evidence.cognitiveScore) merged.cognitiveScore = evidence.cognitiveScore;
      if (evidence.avgAccuracy) merged.avgAccuracy = evidence.avgAccuracy;
      if (evidence.sessionCount) merged.sessionCount += evidence.sessionCount;
    });

    return merged;
  }

  /**
   * 计算严重程度
   */
  calculateSeverity(events) {
    if (!events || events.length === 0) return 'low';

    const severities = events.map(e => e.payload?.severity || 'low');
    
    if (severities.includes('high')) return 'high';
    if (severities.includes('medium')) return 'medium';
    return 'low';
  }

  /**
   * 获取严重程度乘数
   */
  getSeverityMultiplier(severity) {
    const multipliers = {
      'low': 0.5,
      'medium': 1.0,
      'high': 1.5
    };
    return multipliers[severity] || 1.0;
  }

  /**
   * 确定风险等级
   */
  determineRiskLevel(totalScore, triggeredRules) {
    const highSeverityCount = triggeredRules.filter(r => r.severity === 'high').length;
    const mediumSeverityCount = triggeredRules.filter(r => r.severity === 'medium').length;

    // 多重高风险直接判定为高
    if (highSeverityCount >= 2) {
      return this.riskLevelThresholds.high;
    }

    // 高风险 + 多个中等风险
    if (highSeverityCount >= 1 && mediumSeverityCount >= 2) {
      return this.riskLevelThresholds.high;
    }

    // 根据分数判断
    if (totalScore >= 50) {
      return this.riskLevelThresholds.high;
    }

    if (totalScore >= 25) {
      return this.riskLevelThresholds.medium;
    }

    return this.riskLevelThresholds.low;
  }

  /**
   * 生成风险原因列表
   * @param {Array} triggeredRules - 触发的规则
   * @returns {Array} 原因列表
   */
  generateReasons(triggeredRules) {
    return triggeredRules.map(rule => {
      const reasonTemplates = {
        'attention_drop': {
          title: '注意力表现下降',
          description: `当前注意力评分 ${rule.evidence.currentScore?.toFixed(1) || 'N/A'}，${rule.evidence.trend === 'declining' ? '且呈下降趋势' : '低于正常范围'}`,
          metrics: ['反应时间', '准确率', '一致性']
        },
        'emotional_risk': {
          title: '情绪稳定性风险',
          description: `负面情绪比例偏高（${((rule.evidence.negativeRatio || 0) * 100).toFixed(1)}%）`,
          metrics: ['情绪波动', '强度变化', '恢复能力']
        },
        'social_withdrawal': {
          title: '社交适应困难',
          description: `社交适应评分 ${rule.evidence.socialAdaptationScore?.toFixed(1) || 'N/A'}，亲社会行为偏少`,
          metrics: ['亲社会行为', '合作能力', '社交主动性']
        },
        'impulsivity_risk': {
          title: '冲动控制风险',
          description: `错误响应率 ${(rule.evidence.avgCommissionError || 0).toFixed(1)}%，遗漏率 ${(rule.evidence.avgOmissionError || 0).toFixed(1)}%`,
          metrics: ['抑制控制', '延迟满足', '自我监控']
        },
        'cognitive_decline': {
          title: '认知能力下降',
          description: `认知评分 ${rule.evidence.cognitiveScore?.toFixed(1) || 'N/A'}，准确率 ${(rule.evidence.avgAccuracy || 0).toFixed(1)}%`,
          metrics: ['记忆', '注意力', '问题解决']
        }
      };

      const template = reasonTemplates[rule.event_type] || {
        title: rule.event_type,
        description: '检测到风险信号',
        metrics: []
      };

      return {
        type: rule.event_type,
        severity: rule.severity,
        score: rule.risk_score,
        title: template.title,
        description: template.description,
        metrics: template.metrics
      };
    });
  }

  /**
   * 确定行动类型
   * @param {Object} ruleResult - 规则评估结果
   * @returns {string} 行动类型
   */
  determineActionType(ruleResult) {
    const { risk_level, total_risk_score, triggered_rules } = ruleResult;

    if (risk_level === 'high') {
      return 'urgent_intervention';
    }

    if (risk_level === 'medium') {
      const hasHighSeverity = triggered_rules.some(r => r.severity === 'high');
      if (hasHighSeverity) {
        return 'priority_intervention';
      }
      return 'monitoring';
    }

    if (total_risk_score >= 15) {
      return 'observation';
    }

    return 'no_action';
  }

  /**
   * 验证规则配置
   */
  validateRules() {
    const errors = [];
    
    Object.keys(this.rules).forEach(eventType => {
      const rule = this.rules[eventType];
      if (!rule.condition) {
        errors.push(`Rule ${eventType}: missing condition function`);
      }
      if (typeof rule.weight !== 'number' || rule.weight <= 0) {
        errors.push(`Rule ${eventType}: invalid weight`);
      }
    });

    return {
      valid: errors.length === 0,
      errors: errors
    };
  }
}

module.exports = RuleEngine;

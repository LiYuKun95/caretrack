/**
 * CareTrack AI 解释层
 * AI Interpreter System
 * 
 * 核心功能：
 * 1. 生成自然语言分析摘要
 * 2. 创建干预建议
 * 3. 生成家长报告
 * 4. 生成风险预警
 */

class AIInterpreter {
  constructor() {
    // 干预建议模板
    this.interventionTemplates = {
      attention_drop: {
        immediate: [
          '减少环境干扰因素',
          '使用定时器辅助任务切换',
          '将大任务分解为小步骤'
        ],
        short_term: [
          '每日进行5-10分钟专注力训练游戏',
          '建立规律的学习和休息时间表',
          '使用视觉提示帮助任务转换'
        ],
        long_term: [
          '考虑专业注意力评估',
          '与学校协调特殊教育支持',
          '定期监测注意力发展趋势'
        ]
      },
      emotional_risk: {
        immediate: [
          '保持冷静和耐心的态度',
          '提供一个安全稳定的情绪环境',
          '避免过度刺激或压力情境'
        ],
        short_term: [
          '教授情绪识别和命名技巧',
          '建立情绪表达的安全空间',
          '练习深呼吸和放松技术'
        ],
        long_term: [
          '考虑情绪管理课程',
          '建立情绪日志追踪习惯',
          '咨询心理健康专业人士'
        ]
      },
      social_withdrawal: {
        immediate: [
          '尊重儿童的社交边界',
          '提供一对一的互动机会',
          '避免强迫社交场合'
        ],
        short_term: [
          '从熟悉的同伴开始互动',
          '使用社交故事辅助理解',
          '正向强化微小的社交进步'
        ],
        long_term: [
          '参与小组治疗或社交技能训练',
          '建立稳定的社交支持网络',
          '定期评估社交能力发展'
        ]
      },
      impulsivity_risk: {
        immediate: [
          '使用清晰的指令和期望',
          '提供即时的行为反馈',
          '减少冲动决策的机会'
        ],
        short_term: [
          'Stop-Think-Do 训练法',
          '延迟满足练习',
          '自我监控和记录行为'
        ],
        long_term: [
          '考虑行为治疗方案',
          '建立自我奖励机制',
          '定期评估冲动控制进展'
        ]
      },
      cognitive_decline: {
        immediate: [
          '简化任务难度和复杂度',
          '提供额外的时间和提示',
          '使用多感官教学方式'
        ],
        short_term: [
          '每日进行记忆训练游戏',
          '使用记忆辅助工具（如清单、日历）',
          '建立规律的学习习惯'
        ],
        long_term: [
          '进行全面的认知能力评估',
          '制定个性化学习计划',
          '定期监测认知能力发展'
        ]
      }
    };

    // 风险等级描述
    this.riskLevelDescriptions = {
      high: {
        icon: '🚨',
        color: '#F44336',
        label: '高风险',
        urgency: '紧急',
        action: '建议立即采取干预措施',
        timeline: '24-48小时内开始行动'
      },
      medium: {
        icon: '⚠️',
        color: '#FF9800',
        label: '中风险',
        urgency: '中等',
        action: '建议密切观察并考虑干预',
        timeline: '1-2周内开始行动'
      },
      low: {
        icon: '✅',
        color: '#4CAF50',
        label: '低风险',
        urgency: '常规',
        action: '继续常规监测',
        timeline: '每月评估一次'
      }
    };
  }

  /**
   * 生成 AI 分析摘要
   * @param {Object} ruleResult - 规则引擎结果
   * @param {Object} behaviorScores - 行为评分
   * @param {Object} childInfo - 儿童信息
   * @returns {Object} AI 分析摘要
   */
  generateSummary(ruleResult, behaviorScores, childInfo = {}) {
    const { total_risk_score, risk_level, triggered_rules, risk_indicators } = ruleResult;
    
    const riskInfo = this.riskLevelDescriptions[risk_level] || this.riskLevelDescriptions.low;

    // 生成总体评估
    let overallAssessment = this.generateOverallAssessment(behaviorScores, risk_level);

    // 生成关键发现
    const keyFindings = this.generateKeyFindings(triggered_rules);

    // 生成风险解读
    const riskInterpretation = this.generateRiskInterpretation(risk_level, triggered_rules);

    // 生成下一步建议
    const nextSteps = this.generateNextSteps(risk_level, triggered_rules);

    return {
      summary: {
        risk_level: risk_level,
        risk_score: total_risk_score,
        risk_label: riskInfo.label,
        risk_color: riskInfo.color,
        urgency: riskInfo.urgency,
        icon: riskInfo.icon,
        child_name: childInfo.name || '儿童',
        assessment: overallAssessment,
        generated_at: new Date().toISOString()
      },
      key_findings: keyFindings,
      risk_interpretation: riskInterpretation,
      next_steps: nextSteps,
      behavior_scores: {
        attention: behaviorScores.attention_score || 0,
        emotion: behaviorScores.emotion_stability || 0,
        social: behaviorScores.social_adaptation || 0,
        cognitive: behaviorScores.cognitive_score || 0,
        overall: behaviorScores.overall_score || 0
      }
    };
  }

  /**
   * 生成总体评估
   */
  generateOverallAssessment(behaviorScores, riskLevel) {
    const scores = behaviorScores || {};
    const weakestArea = this.findWeakestArea(scores);
    const strongestArea = this.findStrongestArea(scores);

    let assessment = `${riskLevel === 'high' ? '检测到多个需要关注的领域，建议立即采取干预措施。' : 
                      riskLevel === 'medium' ? '发现一些需要关注的领域，建议加强监测和适度干预。' : 
                      '整体表现正常，继续保持良好的训练习惯。'}`;

    if (weakestArea) {
      assessment += ` 其中${weakestArea.name}方面（${weakestArea.score}分）需要重点关注。`;
    }

    if (strongestArea && strongestArea.score > 70) {
      assessment += ` ${strongestArea.name}方面表现较好（${strongestArea.score}分），可作为建立自信的切入点。`;
    }

    return assessment;
  }

  /**
   * 查找最弱领域
   */
  findWeakestArea(scores) {
    const areas = [
      { name: '注意力', key: 'attention_score', weight: 0.3 },
      { name: '情绪稳定性', key: 'emotion_stability', weight: 0.25 },
      { name: '社交适应', key: 'social_adaptation', weight: 0.25 },
      { name: '认知能力', key: 'cognitive_score', weight: 0.2 }
    ];

    let weakest = null;
    let minScore = 100;

    areas.forEach(area => {
      const score = scores[area.key] || 0;
      if (score < minScore && score > 0) {
        minScore = score;
        weakest = { name: area.name, score: score.toFixed(1) };
      }
    });

    return weakest;
  }

  /**
   * 查找最强领域
   */
  findStrongestArea(scores) {
    const areas = [
      { name: '注意力', key: 'attention_score' },
      { name: '情绪稳定性', key: 'emotion_stability' },
      { name: '社交适应', key: 'social_adaptation' },
      { name: '认知能力', key: 'cognitive_score' }
    ];

    let strongest = null;
    let maxScore = 0;

    areas.forEach(area => {
      const score = scores[area.key] || 0;
      if (score > maxScore) {
        maxScore = score;
        strongest = { name: area.name, score: score.toFixed(1) };
      }
    });

    return strongest;
  }

  /**
   * 生成关键发现
   */
  generateKeyFindings(triggeredRules) {
    if (!triggeredRules || triggeredRules.length === 0) {
      return [{
        priority: 'info',
        title: '表现正常',
        description: '未检测到明显的行为风险信号',
        recommendation: '继续保持当前的训练和监测计划'
      }];
    }

    return triggeredRules.map(rule => {
      const templates = {
        'attention_drop': {
          title: '注意力表现下降',
          finding: `当前注意力评分 ${rule.evidence.currentScore?.toFixed(1) || 'N/A'}分`,
          detail: rule.evidence.trend === 'declining' ? '呈下降趋势' : '低于同龄正常范围'
        },
        'emotional_risk': {
          title: '情绪稳定性需要关注',
          finding: `负面情绪比例 ${((rule.evidence.negativeRatio || 0) * 100).toFixed(1)}%`,
          detail: '情绪波动较大，需要干预'
        },
        'social_withdrawal': {
          title: '社交适应存在困难',
          finding: `社交适应评分 ${(rule.evidence.socialAdaptationScore || 0).toFixed(1)}分`,
          detail: '亲社会行为较少'
        },
        'impulsivity_risk': {
          title: '冲动控制能力偏弱',
          finding: `错误响应率 ${(rule.evidence.avgCommissionError || 0).toFixed(1)}%`,
          detail: '抑制控制能力需要加强'
        },
        'cognitive_decline': {
          title: '认知能力有所下降',
          finding: `认知评分 ${(rule.evidence.cognitiveScore || 0).toFixed(1)}分`,
          detail: '准确率和处理速度需要提升'
        }
      };

      const template = templates[rule.event_type] || {
        title: '检测到风险信号',
        finding: '需要进一步评估',
        detail: ''
      };

      return {
        priority: rule.severity,
        title: template.title,
        description: `${template.finding}，${template.detail}`,
        recommendation: this.getRecommendationForRisk(rule.event_type, rule.severity)
      };
    });
  }

  /**
   * 获取风险建议
   */
  getRecommendationForRisk(riskType, severity) {
    const recommendations = {
      high: {
        'attention_drop': '建议进行专业注意力评估',
        'emotional_risk': '建议寻求心理支持',
        'social_withdrawal': '建议参加社交技能训练',
        'impulsivity_risk': '建议进行行为干预',
        'cognitive_decline': '建议进行全面认知评估'
      },
      medium: {
        'attention_drop': '增加专注力训练频次',
        'emotional_risk': '加强情绪管理练习',
        'social_withdrawal': '增加社交互动机会',
        'impulsivity_risk': '练习冲动控制技巧',
        'cognitive_decline': '进行认知训练'
      },
      low: {
        'attention_drop': '保持常规注意力训练',
        'emotional_risk': '继续情绪监测',
        'social_withdrawal': '鼓励参与社交活动',
        'impulsivity_risk': '持续练习自我控制',
        'cognitive_decline': '保持认知刺激活动'
      }
    };

    return recommendations[severity]?.[riskType] || '持续监测';
  }

  /**
   * 生成风险解读
   */
  generateRiskInterpretation(riskLevel, triggeredRules) {
    if (triggeredRules.length === 0) {
      return '儿童当前的行为表现处于正常范围内，建议继续保持健康的生活习惯和训练计划。';
    }

    const riskDescriptions = {
      high: '检测到较高的行为风险。建议家长和专业人员密切合作，制定并执行干预计划。',
      medium: '发现一些需要注意的行为信号。建议加强日常监测，考虑专业评估。',
      low: '存在轻微的行为波动。继续观察，定期评估。'
    };

    let interpretation = riskDescriptions[riskLevel] || riskDescriptions.low;

    if (triggeredRules.length > 1) {
      interpretation += ` 主要关注领域：${triggeredRules.map(r => {
        const names = {
          'attention_drop': '注意力',
          'emotional_risk': '情绪',
          'social_withdrawal': '社交',
          'impulsivity_risk': '冲动控制',
          'cognitive_decline': '认知'
        };
        return names[r.event_type] || r.event_type;
      }).join('、')}。`;
    }

    return interpretation;
  }

  /**
   * 生成下一步建议
   */
  generateNextSteps(riskLevel, triggeredRules) {
    const steps = [];

    // 即时行动
    if (riskLevel === 'high') {
      steps.push({
        timeline: '立即',
        action: '与专业人员讨论评估结果',
        priority: 'high'
      });
      steps.push({
        timeline: '本周',
        action: '制定个性化干预计划',
        priority: 'high'
      });
    } else if (riskLevel === 'medium') {
      steps.push({
        timeline: '本周',
        action: '增加日常监测频率',
        priority: 'medium'
      });
      steps.push({
        timeline: '两周内',
        action: '评估干预措施效果',
        priority: 'medium'
      });
    } else {
      steps.push({
        timeline: '每月',
        action: '进行常规评估',
        priority: 'low'
      });
    }

    // 基于具体风险的行动
    triggeredRules.forEach(rule => {
      const templates = this.interventionTemplates[rule.event_type];
      if (templates) {
        const timeline = rule.severity === 'high' ? 'immediate' : 
                         rule.severity === 'medium' ? 'short_term' : 'long_term';
        
        if (templates[timeline] && templates[timeline].length > 0) {
          steps.push({
            timeline: timeline === 'immediate' ? '立即' : 
                     timeline === 'short_term' ? '短期(1-4周)' : '长期(1-3月)',
            action: templates[timeline][0],
            priority: rule.severity
          });
        }
      }
    });

    return steps;
  }

  /**
   * 生成干预建议
   * @param {Array} triggeredRules - 触发的规则
   * @returns {Array} 干预建议列表
   */
  generateRecommendations(triggeredRules) {
    const recommendations = [];

    if (!triggeredRules || triggeredRules.length === 0) {
      return [{
        category: 'general',
        priority: 'low',
        title: '保持良好习惯',
        suggestions: [
          '继续规律的游戏训练',
          '保持充足的睡眠和营养',
          '定期进行能力评估'
        ]
      }];
    }

    triggeredRules.forEach(rule => {
      const templates = this.interventionTemplates[rule.event_type];
      if (templates) {
        recommendations.push({
          category: rule.event_type,
          priority: rule.severity,
          title: this.getCategoryTitle(rule.event_type),
          immediate: templates.immediate || [],
          short_term: templates.short_term || [],
          long_term: templates.long_term || []
        });
      }
    });

    return recommendations;
  }

  /**
   * 获取类别标题
   */
  getCategoryTitle(category) {
    const titles = {
      'attention_drop': '注意力提升方案',
      'emotional_risk': '情绪管理方案',
      'social_withdrawal': '社交技能培养方案',
      'impulsivity_risk': '冲动控制训练方案',
      'cognitive_decline': '认知能力提升方案'
    };
    return titles[category] || '综合提升方案';
  }

  /**
   * 生成家长报告
   * @param {Object} summary - AI 摘要
   * @param {Object} childInfo - 儿童信息
   * @returns {Object} 家长报告
   */
  generateParentReport(summary, childInfo = {}) {
    const { summary: sumData, key_findings, next_steps } = summary;

    return {
      report_type: '家长报告',
      child_name: childInfo.name || '儿童',
      report_date: new Date().toISOString().split('T')[0],
      risk_assessment: {
        level: sumData.risk_level,
        label: sumData.risk_level === 'high' ? '高风险' : 
               sumData.risk_level === 'medium' ? '中风险' : '低风险',
        score: sumData.risk_score,
        urgency: sumData.urgency
      },
      overview: sumData.assessment,
      key_findings: key_findings.map(f => ({
        area: f.title,
        description: f.description,
        recommendation: f.recommendation
      })),
      action_plan: next_steps.map(step => ({
        when: step.timeline,
        what: step.action
      })),
      behavior_breakdown: {
        attention: `${summary.behavior_scores.attention}分`,
        emotion: `${summary.behavior_scores.emotion}分`,
        social: `${summary.behavior_scores.social}分`,
        cognitive: `${summary.behavior_scores.cognitive}分`
      },
      disclaimer: '本报告基于游戏数据生成，仅供参考。如有疑问，请咨询专业医疗人员。',
      generated_by: 'CareTrack AI 工作流引擎',
      generated_at: new Date().toISOString()
    };
  }

  /**
   * 生成风险预警
   * @param {Object} summary - AI 摘要
   * @returns {Object} 风险预警
   */
  generateRiskAlert(summary) {
    const { summary: sumData, risk_interpretation } = summary;

    const riskLevelInfo = this.riskLevelDescriptions[sumData.risk_level] || this.riskLevelDescriptions.low;

    const alertLevel = {
      high: 'urgent',
      medium: 'warning',
      low: 'info'
    };

    return {
      alert_id: `alert_${Date.now()}`,
      alert_level: alertLevel[sumData.risk_level] || 'info',
      risk_level: sumData.risk_level,
      risk_label: riskLevelInfo.label,
      urgency: riskLevelInfo.urgency,
      title: this.getAlertTitle(sumData.risk_level),
      message: risk_interpretation,
      recommended_action: sumData.risk_level === 'high' 
        ? '请立即与专业人员联系，制定干预计划。'
        : sumData.risk_level === 'medium'
        ? '建议在近期进行专业评估。'
        : '继续保持常规监测。',
      timeline: riskLevelInfo.timeline,
      requires_acknowledgment: sumData.risk_level !== 'low',
      created_at: new Date().toISOString()
    };
  }

  /**
   * 获取预警标题
   */
  getAlertTitle(riskLevel) {
    const titles = {
      high: '🚨 高风险预警',
      medium: '⚠️ 中风险提示',
      low: '✅ 正常评估'
    };
    return titles[riskLevel] || '📋 评估报告';
  }
}

module.exports = AIInterpreter;

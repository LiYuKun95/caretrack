/**
 * CareTrack ERIS 报告生成器
 * Environment & Risk Intelligence System - Report Generator
 * 
 * 核心功能：
 * 1. 生成生态风险报告摘要
 * 2. 生成家长友好报告
 * 3. 生成专业评估报告
 * 4. 生成综合雷达图数据
 */

class ERISReportGenerator {
  constructor() {
    this.riskTypeLabels = {
      family_stress: '家庭压力风险',
      environment_transition: '环境过渡风险',
      social_isolation: '社交隔离风险',
      emotional_breakdown: '情绪崩溃风险'
    };

    this.riskTypeDescriptions = {
      family_stress: '评估家庭环境中的压力源、冲突水平和支持资源状况',
      environment_transition: '评估近期生活环境变化对儿童适应能力的影响',
      social_isolation: '评估儿童的社交网络、同伴关系和社交参与度',
      emotional_breakdown: '评估儿童的情绪安全感、信任关系和应对能力'
    };
  }

  /**
   * 生成完整报告
   * @param {Object} assessment - 生态风险评估结果
   * @param {Object} context - 环境上下文数据
   * @param {Object} childInfo - 儿童信息
   * @returns {Object} 完整报告
   */
  generateFullReport(assessment, context = {}, childInfo = {}) {
    return {
      summary: this.generateExecutiveSummary(assessment, childInfo),
      riskProfile: this.generateRiskProfile(assessment),
      contextAnalysis: this.generateContextAnalysis(context),
      protectiveVulnerability: this.generateProtectiveVulnerabilityAnalysis(
        assessment.protective_factors,
        assessment.vulnerability_factors
      ),
      recommendations: this.generateReportRecommendations(assessment),
      radarData: this.generateRadarChartData(assessment),
      timeline: this.generateTimelineRecommendations(assessment)
    };
  }

  /**
   * 生成执行摘要
   */
  generateExecutiveSummary(assessment, childInfo) {
    const { assessment: riskAssessment } = assessment;
    
    // 确保 risk_level 有完整的对象
    let riskLevel = riskAssessment.risk_level;
    if (!riskLevel || typeof riskLevel === 'string') {
      const code = typeof riskLevel === 'string' ? riskLevel : 'low';
      const labels = {
        low: { code: 'low', label: '低风险', color: '#4CAF50' },
        medium: { code: 'medium', label: '中风险', color: '#FF9800' },
        high: { code: 'high', label: '高风险', color: '#F44336' }
      };
      riskLevel = labels[code] || labels.low;
    }

    const levelDescriptions = {
      low: '儿童当前处于低风险状态，生态状况良好。',
      medium: '儿童存在中等风险，需要关注和适当支持。',
      high: '儿童面临较高风险，需要及时干预和综合支持。'
    };

    return {
      child_name: childInfo.name || '儿童',
      assessment_date: new Date().toISOString().split('T')[0],
      overall_risk_level: riskLevel.code,
      overall_risk_label: riskLevel.label,
      overall_risk_color: riskLevel.color,
      overall_risk_score: riskAssessment.overall_ecological_risk,
      summary: levelDescriptions[riskLevel.code],
      primary_concern: assessment.risk_context?.primary_risk || '无',
      secondary_concerns: assessment.risk_context?.secondary_risks || [],
      assessment_level: assessment.assessment_level || 'standard',
      recommendation_priority: riskLevel.code === 'high' ? 'urgent' : 
                              riskLevel.code === 'medium' ? 'moderate' : 'routine'
    };
  }

  /**
   * 生成风险画像
   */
  generateRiskProfile(assessment) {
    const { assessment: riskAssessment } = assessment;

    return {
      dimensions: [
        {
          type: 'family_stress',
          label: '家庭压力',
          score: riskAssessment.family_stress_risk.score,
          level: riskAssessment.family_stress_risk.level,
          factors: riskAssessment.family_stress_risk.contributing_factors
        },
        {
          type: 'environment_transition',
          label: '环境适应',
          score: riskAssessment.environment_transition_risk.score,
          level: riskAssessment.environment_transition_risk.level,
          factors: riskAssessment.environment_transition_risk.contributing_factors
        },
        {
          type: 'social_isolation',
          label: '社交隔离',
          score: riskAssessment.social_isolation_risk.score,
          level: riskAssessment.social_isolation_risk.level,
          factors: riskAssessment.social_isolation_risk.contributing_factors
        },
        {
          type: 'emotional_breakdown',
          label: '情绪状态',
          score: riskAssessment.emotional_breakdown_risk.score,
          level: riskAssessment.emotional_breakdown_risk.level,
          factors: riskAssessment.emotional_breakdown_risk.contributing_factors
        }
      ],
      risk_interactions: assessment.risk_context.risk_interaction
    };
  }

  /**
   * 生成上下文分析
   */
  generateContextAnalysis(context) {
    const analysis = {
      family: null,
      environment: null,
      social: null,
      emotional: null
    };

    if (context.family) {
      analysis.family = {
        status: context.family.family_status,
        conflict_level: context.family.conflict_level,
        support_network: context.family.support_network_score,
        recent_change: context.family.recent_family_change,
        financial_stress: context.family.financial_stress_level,
        status_description: this.getFamilyStatusDescription(context.family)
      };
    }

    if (context.environment) {
      analysis.environment = {
        total_changes: context.environment.total_changes,
        recent_types: context.environment.recent_change_types,
        adaptation_status: context.environment.adaptation_status,
        adaptation_score: context.environment.adaptation_score,
        days_since_change: context.environment.days_since_last_change,
        status_description: this.getEnvironmentStatusDescription(context.environment)
      };
    }

    if (context.social) {
      analysis.social = {
        peer_interaction: context.social.peer_interaction_score,
        friendship_stability: context.social.friendship_stability,
        social_withdrawal: context.social.social_withdrawal,
        isolation_risk: context.social.isolation_risk_level,
        bullying_experience: context.social.bullying_experience,
        status_description: this.getSocialStatusDescription(context.social)
      };
    }

    if (context.emotional) {
      analysis.emotional = {
        safety_score: context.emotional.safety_score,
        home_safety: context.emotional.home_safety_rating,
        school_safety: context.emotional.school_safety_rating,
        security_level: context.emotional.emotional_security_level,
        trust_level: context.emotional.trust_in_caregivers,
        stress_response: context.emotional.stress_response,
        status_description: this.getEmotionalStatusDescription(context.emotional)
      };
    }

    return analysis;
  }

  /**
   * 获取家庭状态描述
   */
  getFamilyStatusDescription(family) {
    if (family.riskScore >= 50) {
      return '家庭环境存在较大压力，需要专业支持。';
    }
    if (family.riskScore >= 25) {
      return '家庭环境有一些压力因素，建议关注。';
    }
    if (family.support_network_score >= 70) {
      return '家庭环境稳定，拥有良好的支持网络。';
    }
    return '家庭环境基本稳定。';
  }

  /**
   * 获取环境状态描述
   */
  getEnvironmentStatusDescription(environment) {
    if (environment.adaptation_status === 'struggling') {
      return '儿童在近期环境变化中适应困难，需要额外支持。';
    }
    if (environment.adaptation_status === 'adapting') {
      return '儿童正在适应环境变化，进展良好。';
    }
    if (environment.total_changes === 0) {
      return '环境稳定，无近期变化。';
    }
    return '儿童适应良好，环境变化影响可控。';
  }

  /**
   * 获取社交状态描述
   */
  getSocialStatusDescription(social) {
    if (social.bullying_experience) {
      return '儿童有被欺凌经历，需要关注和保护。';
    }
    if (social.social_withdrawal) {
      return '儿童表现出社交退缩倾向，需要社交支持。';
    }
    if (social.isolation_risk_level === 'high') {
      return '儿童社交隔离风险较高。';
    }
    if (social.peer_interaction_score >= 70) {
      return '儿童拥有良好的同伴关系和社交互动。';
    }
    return '儿童社交状态基本正常。';
  }

  /**
   * 获取情绪状态描述
   */
  getEmotionalStatusDescription(emotional) {
    if (emotional.emotional_security_level === 'insecure') {
      return '儿童情绪安全感不足，需要建立安全感。';
    }
    if (emotional.trust_in_caregivers === 'distrustful') {
      return '儿童对主要照护者缺乏信任，需要关系修复。';
    }
    if (emotional.stress_response === 'maladaptive') {
      return '儿童应对压力的方式需要改进。';
    }
    if (emotional.safety_score >= 80) {
      return '儿童情绪安全感良好，能够信任照护者。';
    }
    return '儿童情绪状态基本稳定。';
  }

  /**
   * 生成保护因素与脆弱因素分析
   */
  generateProtectiveVulnerabilityAnalysis(protectiveFactors, vulnerabilityFactors) {
    return {
      protective_factors: protectiveFactors.map(pf => ({
        category: pf.category,
        factor: pf.factor,
        description: pf.description,
        strength: pf.strength
      })),
      vulnerability_factors: vulnerabilityFactors.map(vf => ({
        category: vf.category,
        factor: vf.factor,
        description: vf.description,
        severity: vf.severity
      })),
      balance_summary: this.generateBalanceSummary(protectiveFactors, vulnerabilityFactors)
    };
  }

  /**
   * 生成平衡摘要
   */
  generateBalanceSummary(protectiveFactors, vulnerabilityFactors) {
    const highProtective = protectiveFactors.filter(p => p.strength === 'high').length;
    const highVulnerability = vulnerabilityFactors.filter(v => v.severity === 'high').length;

    if (highProtective > highVulnerability && highVulnerability <= 1) {
      return '保护因素充足，能够缓冲脆弱因素的影响。';
    }
    if (highVulnerability > highProtective) {
      return '脆弱因素较多，需要加强保护和支持。';
    }
    return '保护因素与脆弱因素基本平衡。';
  }

  /**
   * 生成报告建议
   */
  generateReportRecommendations(assessment) {
    return assessment.integrated_recommendations.map(rec => ({
      category: rec.category,
      priority: rec.priority,
      title: rec.title,
      suggestions: rec.suggestions
    }));
  }

  /**
   * 生成雷达图数据
   */
  generateRadarChartData(assessment) {
    const { assessment: riskAssessment } = assessment;

    return {
      labels: ['家庭压力', '环境适应', '社交隔离', '情绪状态'],
      datasets: [{
        label: '风险分数',
        data: [
          riskAssessment.family_stress_risk.score,
          riskAssessment.environment_transition_risk.score,
          riskAssessment.social_isolation_risk.score,
          riskAssessment.emotional_breakdown_risk.score
        ],
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
        pointBackgroundColor: [
          this.getColorForScore(riskAssessment.family_stress_risk.score),
          this.getColorForScore(riskAssessment.environment_transition_risk.score),
          this.getColorForScore(riskAssessment.social_isolation_risk.score),
          this.getColorForScore(riskAssessment.emotional_breakdown_risk.score)
        ]
      }],
      thresholds: {
        low: 25,
        medium: 50,
        high: 75
      }
    };
  }

  /**
   * 根据分数获取颜色
   */
  getColorForScore(score) {
    if (score >= 50) return '#F44336'; // 红色 - 高风险
    if (score >= 25) return '#FF9800'; // 橙色 - 中风险
    return '#4CAF50'; // 绿色 - 低风险
  }

  /**
   * 生成时间线建议
   */
  generateTimelineRecommendations(assessment) {
    const timeline = [];

    // 即时行动
    if (assessment.risk_level?.code === 'high') {
      timeline.push({
        period: '立即（24-48小时）',
        actions: [
          '通知相关专业人员',
          '制定安全保障计划',
          '联系主要照护者',
          '评估危机风险'
        ],
        priority: 'urgent'
      });
    }

    // 短期行动
    timeline.push({
      period: '短期（1-2周）',
      actions: this.getShortTermActions(assessment),
      priority: assessment.risk_level?.code === 'high' ? 'high' : 'medium'
    });

    // 中期行动
    timeline.push({
      period: '中期（1-3月）',
      actions: this.getMediumTermActions(assessment),
      priority: 'medium'
    });

    // 长期行动
    timeline.push({
      period: '长期（3-6月）',
      actions: this.getLongTermActions(assessment),
      priority: 'routine'
    });

    return timeline;
  }

  /**
   * 获取短期行动
   */
  getShortTermActions(assessment) {
    const actions = ['持续监测关键指标', '与家庭保持沟通'];

    if (assessment.protective_factors.some(p => p.category === 'family')) {
      actions.push('强化家庭保护因素');
    }

    if (assessment.protective_factors.some(p => p.category === 'social')) {
      actions.push('维护同伴支持关系');
    }

    return actions;
  }

  /**
   * 获取中期行动
   */
  getMediumTermActions(assessment) {
    const actions = ['进行专业评估', '制定个性化支持计划'];

    assessment.integrated_recommendations.forEach(rec => {
      if (rec.category && rec.suggestions) {
        actions.push(...rec.suggestions.slice(0, 2));
      }
    });

    return [...new Set(actions)];
  }

  /**
   * 获取长期行动
   */
  getLongTermActions(assessment) {
    return [
      '评估干预效果',
      '调整支持策略',
      '建立长期监测计划',
      '促进保护因素发展'
    ];
  }

  /**
   * 生成家长友好报告
   */
  generateParentFriendlyReport(assessment, childInfo = {}) {
    const { assessment: riskAssessment } = assessment;
    const summary = this.generateExecutiveSummary(assessment, childInfo);

    // 风险维度描述
    const riskDescriptions = this.generateRiskDescriptions(assessment);

    // 建议
    const suggestions = this.generateParentSuggestions(assessment);

    return {
      report_type: '家长报告',
      child_name: childInfo.name || '儿童',
      report_date: new Date().toISOString().split('T')[0],
      overview: summary.summary,
      risk_summary: {
        level: summary.overall_risk_level,
        label: summary.overall_risk_label,
        color: summary.overall_risk_color,
        score: summary.overall_risk_score
      },
      current_situation: riskDescriptions,
      what_you_can_do: suggestions,
      when_to_seek_help: this.generateWhenToSeekHelp(assessment),
      disclaimer: '本报告基于收集的环境和上下文信息生成，仅供参考。如有担忧，请咨询专业医疗或心理健康人员。',
      generated_by: 'CareTrack ERIS 系统',
      generated_at: new Date().toISOString()
    };
  }

  /**
   * 生成风险描述（家长友好）
   */
  generateRiskDescriptions(assessment) {
    const descriptions = [];
    const { assessment: riskAssessment } = assessment;

    if (riskAssessment.family_stress_risk.score >= 25) {
      descriptions.push({
        area: '家庭环境',
        status: riskAssessment.family_stress_risk.level === 'high' ? '需要关注' : '基本正常',
        detail: '我们注意到您孩子的家庭环境可能存在一些压力因素。'
      });
    }

    if (riskAssessment.environment_transition_risk.score >= 25) {
      descriptions.push({
        area: '适应情况',
        status: riskAssessment.environment_transition_risk.level === 'high' ? '需要支持' : '基本适应',
        detail: '近期的生活变化可能对您孩子产生了一些影响。'
      });
    }

    if (riskAssessment.social_isolation_risk.score >= 25) {
      descriptions.push({
        area: '社交状况',
        status: riskAssessment.social_isolation_risk.level === 'high' ? '需要关注' : '基本正常',
        detail: '我们关注到您孩子的社交情况和同伴关系。'
      });
    }

    if (riskAssessment.emotional_breakdown_risk.score >= 25) {
      descriptions.push({
        area: '情绪状态',
        status: riskAssessment.emotional_breakdown_risk.level === 'high' ? '需要支持' : '基本稳定',
        detail: '您孩子的情绪安全感和应对能力是我们关注的重点。'
      });
    }

    if (descriptions.length === 0) {
      return [{
        area: '整体状况',
        status: '良好',
        detail: '您孩子的整体生态状况良好，各方面表现正常。'
      }];
    }

    return descriptions;
  }

  /**
   * 生成家长建议
   */
  generateParentSuggestions(assessment) {
    const suggestions = [];

    assessment.integrated_recommendations.forEach(rec => {
      if (rec.suggestions && rec.suggestions.length > 0) {
        suggestions.push(...rec.suggestions.slice(0, 2));
      }
    });

    // 添加一般性建议
    if (suggestions.length === 0) {
      suggestions.push('继续保持与孩子的良好沟通');
      suggestions.push('关注孩子的情绪和行为变化');
      suggestions.push('保持规律的日常生活');
    }

    return [...new Set(suggestions)].slice(0, 6);
  }

  /**
   * 生成何时寻求帮助
   */
  generateWhenToSeekHelp(assessment) {
    if (assessment.risk_level?.code === 'high') {
      return '我们建议您尽快与专业人员讨论孩子的状况。';
    }
    if (assessment.risk_level?.code === 'medium') {
      return '如果您观察到孩子的状况没有改善或出现恶化，请寻求专业帮助。';
    }
    return '目前无需紧急干预，但如有任何担忧，请随时咨询。';
  }
}

module.exports = ERISReportGenerator;

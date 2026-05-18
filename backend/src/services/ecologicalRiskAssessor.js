/**
 * CareTrack ERIS 综合风险评估引擎
 * Environment & Risk Intelligence System - Ecological Risk Assessor
 * 
 * 核心功能：
 * 1. 整合行为数据 + 环境上下文
 * 2. 计算四大生态风险
 * 3. 识别保护因素和脆弱因素
 * 4. 生成综合风险评估报告
 */

const ContextCollector = require('./contextCollector');

class EcologicalRiskAssessor {
  constructor() {
    this.contextCollector = new ContextCollector();

    // 风险权重配置
    this.riskWeights = {
      family_stress: 0.25,
      environment_transition: 0.20,
      social_isolation: 0.25,
      emotional_breakdown: 0.30
    };

    // 风险等级阈值
    this.riskLevels = {
      low: { min: 0, max: 25, color: '#4CAF50', label: '低风险', code: 'low' },
      medium: { min: 25, max: 50, color: '#FF9800', label: '中风险', code: 'medium' },
      high: { min: 50, max: 100, color: '#F44336', label: '高风险', code: 'high' }
    };
  }

  /**
   * 执行完整的生态风险评估
   * @param {UUID} childId - 儿童ID
   * @param {Object} behaviorData - 行为数据（可选）
   * @returns {Object} 生态风险评估结果
   */
  async assessEcologicalRisk(childId, behaviorData = null) {
    // 步骤 1: 收集环境上下文
    const context = await this.contextCollector.collectFullContext(childId);

    // 步骤 2: 计算四大生态风险
    const ecologicalRisks = this.calculateEcologicalRisks(context, behaviorData);

    // 步骤 3: 计算综合风险分数
    const overallRisk = this.calculateOverallRisk(ecologicalRisks);

    // 步骤 4: 识别保护因素
    const protectiveFactors = this.identifyProtectiveFactors(context, behaviorData);

    // 步骤 5: 识别脆弱因素
    const vulnerabilityFactors = this.identifyVulnerabilityFactors(context, behaviorData);

    // 步骤 6: 生成综合摘要
    const summary = this.generateEcologicalSummary(ecologicalRisks, protectiveFactors, vulnerabilityFactors);

    // 步骤 7: 生成整合建议
    const recommendations = this.generateIntegratedRecommendations(
      ecologicalRisks,
      protectiveFactors,
      vulnerabilityFactors
    );

    return {
      child_id: childId,
      assessment: {
        family_stress_risk: ecologicalRisks.family_stress,
        environment_transition_risk: ecologicalRisks.environment_transition,
        social_isolation_risk: ecologicalRisks.social_isolation,
        emotional_breakdown_risk: ecologicalRisks.emotional_breakdown,
        overall_ecological_risk: overallRisk,
        risk_level: this.determineRiskLevel(overallRisk)
      },
      context_summary: {
        family_status: context.family?.family_status || 'unknown',
        environment_status: context.environment?.adaptation_status || 'stable',
        social_status: context.social?.friendship_stability || 'unknown',
        emotional_status: context.emotional?.emotional_security_level || 'unknown'
      },
      protective_factors: protectiveFactors,
      vulnerability_factors: vulnerabilityFactors,
      ecological_summary: summary,
      integrated_recommendations: recommendations,
      risk_context: {
        primary_risk: this.identifyPrimaryRisk(ecologicalRisks),
        secondary_risks: this.identifySecondaryRisks(ecologicalRisks),
        risk_interaction: this.analyzeRiskInteraction(ecologicalRisks)
      },
      assessment_level: this.determineAssessmentLevel(ecologicalRisks, behaviorData),
      assessed_at: new Date().toISOString()
    };
  }

  /**
   * 计算四大生态风险
   */
  calculateEcologicalRisks(context, behaviorData) {
    return {
      family_stress: this.calculateFamilyStressRisk(context, behaviorData),
      environment_transition: this.calculateEnvironmentTransitionRisk(context, behaviorData),
      social_isolation: this.calculateSocialIsolationRisk(context, behaviorData),
      emotional_breakdown: this.calculateEmotionalBreakdownRisk(context, behaviorData)
    };
  }

  /**
   * 计算家庭压力风险
   */
  calculateFamilyStressRisk(context, behaviorData) {
    let score = 0;
    const factors = [];

    // 基础家庭风险
    const familyContext = context.family || {};
    score += familyContext.riskScore || 0;
    if (familyContext.riskScore > 0) {
      factors.push({ type: 'family_context', contribution: familyContext.riskScore });
    }

    // 冲突水平
    if (familyContext.conflict_level > 5) {
      score += 15;
      factors.push({ type: 'high_conflict', contribution: 15 });
    }

    // 家庭变化
    if (familyContext.recent_family_change) {
      score += 10;
      factors.push({ type: 'recent_change', contribution: 10 });
    }

    // 支持网络薄弱
    if (familyContext.support_network_score < 30) {
      score += 15;
      factors.push({ type: 'weak_support', contribution: 15 });
    }

    // 经济压力
    if (familyContext.financial_stress_level > 6) {
      score += 10;
      factors.push({ type: 'financial_stress', contribution: 10 });
    }

    // 整合行为数据
    if (behaviorData) {
      // 冲动风险增加家庭压力评估权重
      if (behaviorData.impulsivity_risk) {
        score += 10;
        factors.push({ type: 'behavior_impulsivity', contribution: 10 });
      }

      // 情绪不稳定
      if (behaviorData.emotional_instability) {
        score += 10;
        factors.push({ type: 'behavior_emotion', contribution: 10 });
      }
    }

    return {
      score: Math.min(100, Math.round(score * 10) / 10),
      level: score >= 50 ? 'high' : score >= 25 ? 'medium' : 'low',
      contributing_factors: factors
    };
  }

  /**
   * 计算环境过渡风险
   */
  calculateEnvironmentTransitionRisk(context, behaviorData) {
    let score = 0;
    const factors = [];

    // 基础环境风险
    const envContext = context.environment || {};
    score += envContext.risk_score || 0;
    if (envContext.risk_score > 0) {
      factors.push({ type: 'environment_changes', contribution: envContext.risk_score });
    }

    // 适应状态不佳
    if (envContext.adaptation_status === 'struggling') {
      score += 25;
      factors.push({ type: 'poor_adaptation', contribution: 25 });
    } else if (envContext.adaptation_status === 'adapting') {
      score += 15;
      factors.push({ type: 'adapting', contribution: 15 });
    }

    // 最近变化（30天内）
    if (envContext.days_since_last_change < 30) {
      score += 15;
      factors.push({ type: 'recent_change', contribution: 15 });
    }

    // 多个同时变化
    if (envContext.total_changes > 2) {
      score += 15;
      factors.push({ type: 'multiple_changes', contribution: 15 });
    }

    // 整合行为数据
    if (behaviorData) {
      // 注意力下降可能与环境变化相关
      if (behaviorData.attention_decline) {
        score += 10;
        factors.push({ type: 'attention_decline_context', contribution: 10 });
      }
    }

    return {
      score: Math.min(100, Math.round(score * 10) / 10),
      level: score >= 50 ? 'high' : score >= 25 ? 'medium' : 'low',
      contributing_factors: factors
    };
  }

  /**
   * 计算社交隔离风险
   */
  calculateSocialIsolationRisk(context, behaviorData) {
    let score = 0;
    const factors = [];

    // 基础社交风险
    const socialContext = context.social || {};
    score += socialContext.riskScore || 0;
    if (socialContext.riskScore > 0) {
      factors.push({ type: 'social_context', contribution: socialContext.riskScore });
    }

    // 社交退缩
    if (socialContext.social_withdrawal) {
      score += 20;
      factors.push({ type: 'social_withdrawal', contribution: 20 });
    }

    // 高隔离风险
    if (socialContext.isolation_risk_level === 'high') {
      score += 20;
      factors.push({ type: 'high_isolation_risk', contribution: 20 });
    }

    // 欺凌经历
    if (socialContext.bullying_experience) {
      score += 25;
      factors.push({ type: 'bullying_experience', contribution: 25 });
    }

    // 同伴互动低
    if (socialContext.peer_interaction_score < 30) {
      score += 15;
      factors.push({ type: 'low_peer_interaction', contribution: 15 });
    }

    // 整合行为数据
    if (behaviorData) {
      // 行为数据中的社交退缩
      if (behaviorData.social_withdrawal) {
        score += 15;
        factors.push({ type: 'behavior_social', contribution: 15 });
      }

      // 无社交游戏数据但有社交风险 = 高风险
      if (!behaviorData.hasSocialData && socialContext.riskScore > 30) {
        score += 10;
        factors.push({ type: 'no_social_engagement', contribution: 10 });
      }
    }

    return {
      score: Math.min(100, Math.round(score * 10) / 10),
      level: score >= 50 ? 'high' : score >= 25 ? 'medium' : 'low',
      contributing_factors: factors
    };
  }

  /**
   * 计算情绪崩溃风险
   */
  calculateEmotionalBreakdownRisk(context, behaviorData) {
    let score = 0;
    const factors = [];

    // 基础情绪安全风险
    const emotionalContext = context.emotional || {};
    score += emotionalContext.riskScore || 0;
    if (emotionalContext.riskScore > 0) {
      factors.push({ type: 'emotional_safety', contribution: emotionalContext.riskScore });
    }

    // 情绪安全感低
    if (emotionalContext.safety_score < 50) {
      score += 20;
      factors.push({ type: 'low_safety', contribution: 20 });
    }

    // 情绪不安全感
    if (emotionalContext.emotional_security_level === 'insecure') {
      score += 20;
      factors.push({ type: 'emotional_insecurity', contribution: 20 });
    }

    // 不信任照护者
    if (emotionalContext.trust_in_caregivers === 'distrustful') {
      score += 15;
      factors.push({ type: 'distrust_caregivers', contribution: 15 });
    }

    // 适应不良的应对方式
    if (emotionalContext.stress_response === 'maladaptive') {
      score += 20;
      factors.push({ type: 'maladaptive_coping', contribution: 20 });
    }

    // 整合行为数据
    if (behaviorData) {
      // 情绪不稳定
      if (behaviorData.emotional_instability) {
        score += 20;
        factors.push({ type: 'behavior_emotion', contribution: 20 });
      }

      // 压力反应偏高
      if (behaviorData.highStressResponse) {
        score += 15;
        factors.push({ type: 'high_stress_response', contribution: 15 });
      }
    }

    return {
      score: Math.min(100, Math.round(score * 10) / 10),
      level: score >= 50 ? 'high' : score >= 25 ? 'medium' : 'low',
      contributing_factors: factors
    };
  }

  /**
   * 计算综合风险分数
   */
  calculateOverallRisk(ecologicalRisks) {
    const weightedSum = (
      ecologicalRisks.family_stress.score * this.riskWeights.family_stress +
      ecologicalRisks.environment_transition.score * this.riskWeights.environment_transition +
      ecologicalRisks.social_isolation.score * this.riskWeights.social_isolation +
      ecologicalRisks.emotional_breakdown.score * this.riskWeights.emotional_breakdown
    );

    return Math.round(weightedSum * 10) / 10;
  }

  /**
   * 确定风险等级
   */
  determineRiskLevel(score) {
    if (score >= 50) return this.riskLevels.high;
    if (score >= 25) return this.riskLevels.medium;
    return this.riskLevels.low;
  }

  /**
   * 识别保护因素
   */
  identifyProtectiveFactors(context, behaviorData) {
    const factors = [];

    // 家庭保护因素
    const family = context.family || {};
    if (family.support_network_score >= 70) {
      factors.push({
        category: 'family',
        factor: '强大家庭支持网络',
        description: '家庭拥有充足的社会支持资源',
        strength: 'high'
      });
    }
    if (family.conflict_level <= 3) {
      factors.push({
        category: 'family',
        factor: '低家庭冲突水平',
        description: '家庭环境和谐稳定',
        strength: 'high'
      });
    }

    // 社交保护因素
    const social = context.social || {};
    if (social.peer_support_available && social.friendship_stability === 'stable') {
      factors.push({
        category: 'social',
        factor: '稳定的友谊和同伴支持',
        description: '拥有可靠的同伴关系',
        strength: 'high'
      });
    }
    if (social.group_activity_participation >= 3) {
      factors.push({
        category: 'social',
        factor: '积极参加群体活动',
        description: '有良好的社交参与度',
        strength: 'medium'
      });
    }

    // 情绪保护因素
    const emotional = context.emotional || {};
    if (emotional.trust_in_caregivers === 'trusting') {
      factors.push({
        category: 'emotional',
        factor: '信任照护者',
        description: '与主要照护者建立信任关系',
        strength: 'high'
      });
    }
    if (emotional.stress_response === 'adaptive') {
      factors.push({
        category: 'emotional',
        factor: '适应性应对策略',
        description: '拥有有效的压力应对能力',
        strength: 'high'
      });
    }

    // 行为保护因素
    if (behaviorData) {
      if (behaviorData.overall_score >= 70) {
        factors.push({
          category: 'behavior',
          factor: '良好的综合行为表现',
          description: '在各领域表现出色',
          strength: 'medium'
        });
      }
      if (!behaviorData.hasRiskIndicators) {
        factors.push({
          category: 'behavior',
          factor: '无明显风险指标',
          description: '行为评估未发现显著问题',
          strength: 'high'
        });
      }
    }

    return factors;
  }

  /**
   * 识别脆弱因素
   */
  identifyVulnerabilityFactors(context, behaviorData) {
    const factors = [];

    // 家庭脆弱因素
    const family = context.family || {};
    if (family.support_network_score < 30) {
      factors.push({
        category: 'family',
        factor: '支持网络薄弱',
        description: '家庭缺乏足够的社会支持资源',
        severity: 'high'
      });
    }
    if (family.recent_family_change) {
      factors.push({
        category: 'family',
        factor: '近期家庭变化',
        description: `变化类型: ${family.family_change_type || '未指定'}`,
        severity: 'medium'
      });
    }

    // 环境脆弱因素
    const env = context.environment || {};
    if (env.adaptation_status === 'struggling') {
      factors.push({
        category: 'environment',
        factor: '环境适应困难',
        description: '在近期环境变化中适应困难',
        severity: 'high'
      });
    }
    if (env.total_changes > 2) {
      factors.push({
        category: 'environment',
        factor: '多重环境变化',
        description: '同时经历多个环境调整',
        severity: 'medium'
      });
    }

    // 社交脆弱因素
    const social = context.social || {};
    if (social.social_withdrawal) {
      factors.push({
        category: 'social',
        factor: '社交退缩',
        description: '表现出回避社交的倾向',
        severity: 'high'
      });
    }
    if (social.bullying_experience) {
      factors.push({
        category: 'social',
        factor: '欺凌经历',
        description: '有过被欺凌的经历',
        severity: 'high'
      });
    }

    // 情绪脆弱因素
    const emotional = context.emotional || {};
    if (emotional.emotional_security_level === 'insecure') {
      factors.push({
        category: 'emotional',
        factor: '情绪不安全感',
        description: '缺乏情绪安全感',
        severity: 'high'
      });
    }
    if (emotional.stress_response === 'maladaptive') {
      factors.push({
        category: 'emotional',
        factor: '适应不良的应对方式',
        description: '面对压力时应对方式不当',
        severity: 'high'
      });
    }

    // 行为脆弱因素
    if (behaviorData) {
      if (behaviorData.hasRiskIndicators && behaviorData.riskIndicators && behaviorData.riskIndicators.length > 0) {
        factors.push({
          category: 'behavior',
          factor: '行为风险指标',
          description: `检测到风险: ${behaviorData.riskIndicators.join(', ')}`,
          severity: 'medium'
        });
      }
    }

    return factors;
  }

  /**
   * 生成生态摘要
   */
  generateEcologicalSummary(ecologicalRisks, protectiveFactors, vulnerabilityFactors) {
    const primaryRisk = this.identifyPrimaryRisk(ecologicalRisks);
    const riskCounts = {
      high: 0,
      medium: 0,
      low: 0
    };

    Object.values(ecologicalRisks).forEach(risk => {
      riskCounts[risk.level]++;
    });

    let summary = '';

    if (riskCounts.high >= 2) {
      summary = '儿童面临多重高风险因素，需要立即综合干预。建议多专业人员协作，制定全面的支持计划。';
    } else if (riskCounts.high === 1) {
      summary = `存在${primaryRisk}风险，需要针对性干预。结合保护因素，制定个性化支持方案。`;
    } else if (riskCounts.medium >= 2) {
      summary = '存在多个中等风险领域，需要加强监测和支持。建议尽快进行专业评估。';
    } else if (riskCounts.medium === 1) {
      summary = '存在轻微风险信号，需要持续关注。建议定期复查，保持支持。';
    } else {
      summary = '儿童整体生态状况良好，保护因素充足。继续维持当前支持环境。';
    }

    // 添加脆弱因素说明
    if (vulnerabilityFactors.length > 0) {
      summary += ` 主要脆弱因素：${vulnerabilityFactors.slice(0, 3).map(f => f.factor).join('、')}。`;
    }

    // 添加保护因素说明
    if (protectiveFactors.length >= 3) {
      summary += ' 保护因素良好。';
    }

    return summary;
  }

  /**
   * 生成整合建议
   */
  generateIntegratedRecommendations(ecologicalRisks, protectiveFactors, vulnerabilityFactors) {
    const recommendations = [];

    // 基于主要风险的建议
    Object.entries(ecologicalRisks).forEach(([riskType, risk]) => {
      if (risk.level === 'high') {
        recommendations.push(...this.getHighRiskRecommendations(riskType));
      } else if (risk.level === 'medium') {
        recommendations.push(...this.getMediumRiskRecommendations(riskType));
      }
    });

    // 基于脆弱因素的建议
    vulnerabilityFactors.forEach(vf => {
      if (vf.severity === 'high') {
        recommendations.push(...this.getVulnerabilityRecommendations(vf.category));
      }
    });

    // 利用保护因素的建议
    if (protectiveFactors.length > 0) {
      recommendations.push({
        category: 'protective',
        priority: 'low',
        title: '强化保护因素',
        suggestions: protectiveFactors.map(pf => `继续支持 ${pf.factor}`)
      });
    }

    // 去重
    const uniqueRecs = [];
    const seenTitles = new Set();
    recommendations.forEach(rec => {
      if (!seenTitles.has(rec.title)) {
        seenTitles.add(rec.title);
        uniqueRecs.push(rec);
      }
    });

    return uniqueRecs;
  }

  /**
   * 高风险建议
   */
  getHighRiskRecommendations(riskType) {
    const templates = {
      family_stress: [{
        category: 'family',
        priority: 'high',
        title: '家庭压力管理',
        suggestions: [
          '进行家庭压力评估',
          '连接社区支持资源',
          '考虑家庭咨询',
          '建立家庭危机应对计划'
        ]
      }],
      environment_transition: [{
        category: 'environment',
        priority: 'high',
        title: '环境适应支持',
        suggestions: [
          '制定个性化过渡计划',
          '提供稳定的支持人员',
          '建立日常规律',
          '密切监测适应进度'
        ]
      }],
      social_isolation: [{
        category: 'social',
        priority: 'high',
        title: '社交支持干预',
        suggestions: [
          '进行社交技能评估',
          '建立一对一同伴支持',
          '考虑团体治疗',
          '解决欺凌问题（如有）'
        ]
      }],
      emotional_breakdown: [{
        category: 'emotional',
        priority: 'high',
        title: '情绪安全干预',
        suggestions: [
          '进行心理健康评估',
          '建立情绪安全计划',
          '教授情绪调节技能',
          '考虑专业心理支持'
        ]
      }]
    };
    return templates[riskType] || [];
  }

  /**
   * 中风险建议
   */
  getMediumRiskRecommendations(riskType) {
    const templates = {
      family_stress: [{
        category: 'family',
        priority: 'medium',
        title: '家庭支持强化',
        suggestions: [
          '提供家庭资源信息',
          '建立家庭支持小组',
          '定期家庭沟通'
        ]
      }],
      environment_transition: [{
        category: 'environment',
        priority: 'medium',
        title: '环境适应辅助',
        suggestions: [
          '提供适应期支持',
          '建立支持联系',
          '定期跟进评估'
        ]
      }],
      social_isolation: [{
        category: 'social',
        priority: 'medium',
        title: '社交能力培养',
        suggestions: [
          '社交技能小组',
          '增加社交机会',
          '同伴支持配对'
        ]
      }],
      emotional_breakdown: [{
        category: 'emotional',
        priority: 'medium',
        title: '情绪管理训练',
        suggestions: [
          '情绪识别训练',
          '压力管理课程',
          '定期情绪检查'
        ]
      }]
    };
    return templates[riskType] || [];
  }

  /**
   * 脆弱因素建议
   */
  getVulnerabilityRecommendations(category) {
    const templates = {
      family: [{
        category: 'family',
        priority: 'high',
        title: '家庭支持增强',
        suggestions: ['扩展家庭支持网络', '连接社区资源']
      }],
      environment: [{
        category: 'environment',
        priority: 'high',
        title: '环境适应干预',
        suggestions: ['个性化过渡支持', '稳定日常安排']
      }],
      social: [{
        category: 'social',
        priority: 'high',
        title: '社交连接建立',
        suggestions: ['建立安全社交圈', '社交技能培训']
      }],
      emotional: [{
        category: 'emotional',
        priority: 'high',
        title: '情绪安全保障',
        suggestions: ['建立情绪安全感', '信任关系修复']
      }],
      behavior: [{
        category: 'behavior',
        priority: 'medium',
        title: '行为支持',
        suggestions: ['行为功能评估', '正向行为支持计划']
      }]
    };
    return templates[category] || [];
  }

  /**
   * 识别主要风险
   */
  identifyPrimaryRisk(ecologicalRisks) {
    let maxScore = 0;
    let primaryRisk = 'family_stress';

    Object.entries(ecologicalRisks).forEach(([type, risk]) => {
      if (risk.score > maxScore) {
        maxScore = risk.score;
        primaryRisk = type;
      }
    });

    const labels = {
      family_stress: '家庭压力',
      environment_transition: '环境过渡',
      social_isolation: '社交隔离',
      emotional_breakdown: '情绪崩溃'
    };

    return labels[primaryRisk] || primaryRisk;
  }

  /**
   * 识别次要风险
   */
  identifySecondaryRisks(ecologicalRisks) {
    const sorted = Object.entries(ecologicalRisks)
      .sort((a, b) => b[1].score - a[1].score)
      .slice(1, 3);

    const labels = {
      family_stress: '家庭压力',
      environment_transition: '环境过渡',
      social_isolation: '社交隔离',
      emotional_breakdown: '情绪崩溃'
    };

    return sorted.map(([type]) => labels[type] || type);
  }

  /**
   * 分析风险交互
   */
  analyzeRiskInteraction(ecologicalRisks) {
    const interactions = [];

    // 获取分数
    const familyStress = ecologicalRisks.family_stress?.score || ecologicalRisks.family_stress_risk?.score || 0;
    const envTransition = ecologicalRisks.environment_transition?.score || ecologicalRisks.environment_transition_risk?.score || 0;
    const socialIsolation = ecologicalRisks.social_isolation?.score || ecologicalRisks.social_isolation_risk?.score || 0;
    const emotionalBreakdown = ecologicalRisks.emotional_breakdown?.score || ecologicalRisks.emotional_breakdown_risk?.score || 0;

    // 家庭压力 + 情绪崩溃
    if (familyStress > 30 && emotionalBreakdown > 30) {
      interactions.push({
        type: 'family_emotion',
        description: '家庭压力与情绪问题相互强化',
        severity: 'high'
      });
    }

    // 环境变化 + 社交隔离
    if (envTransition > 30 && socialIsolation > 30) {
      interactions.push({
        type: 'environment_social',
        description: '环境变化加剧社交隔离风险',
        severity: 'medium'
      });
    }

    // 社交隔离 + 情绪崩溃
    if (socialIsolation > 30 && emotionalBreakdown > 30) {
      interactions.push({
        type: 'social_emotion',
        description: '社交孤立与情绪问题形成恶性循环',
        severity: 'high'
      });
    }

    // 多重风险叠加
    const highRiskCount = [
      familyStress > 30 ? 1 : 0,
      envTransition > 30 ? 1 : 0,
      socialIsolation > 30 ? 1 : 0,
      emotionalBreakdown > 30 ? 1 : 0
    ].reduce((a, b) => a + b, 0);

    if (highRiskCount >= 3) {
      interactions.push({
        type: 'cascading',
        description: '多重风险形成级联效应',
        severity: 'critical'
      });
    }

    return interactions;
  }

  /**
   * 确定评估级别
   */
  determineAssessmentLevel(ecologicalRisks, behaviorData) {
    const hasHighRisk = Object.values(ecologicalRisks).some(r => r.level === 'high');
    const hasBehaviorRisk = behaviorData?.hasRiskIndicators;
    const hasCriticalInteraction = this.analyzeRiskInteraction(ecologicalRisks)
      .some(i => i.severity === 'critical');

    if (hasHighRisk || hasBehaviorRisk || hasCriticalInteraction) {
      return 'comprehensive';
    }

    const hasMediumRisk = Object.values(ecologicalRisks).some(r => r.level === 'medium');
    if (hasMediumRisk) {
      return 'focused';
    }

    return 'standard';
  }
}

module.exports = EcologicalRiskAssessor;

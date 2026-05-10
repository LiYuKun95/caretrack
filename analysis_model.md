# Analysis Model Design

## 1. Scoring Dimensions

### 1.1 Attention Dimension
| Factor | Description | Input Source | Weight |
|--------|-------------|-------------|--------|
| Focus Duration | Length of uninterrupted focus | `daily_record_entries` (session type) | 0.3 |
| Distraction Count | Number of recorded distractions | `daily_record_entries` (interaction type) | 0.25 |
| Task Completion | Percentage of tasks completed | `daily_record_entries` (all types, is_completed) | 0.25 |
| Engagement Level | Self-reported or observed engagement | `daily_record_entries` (behavior type) | 0.2 |

### 1.2 Emotion Dimension
| Factor | Description | Input Source | Weight |
|--------|-------------|-------------|--------|
| Emotional State | Recorded emotional states (positive/negative) | `daily_record_entries` (state type) | 0.4 |
| Mood Stability | Consistency of emotional states | `daily_record_entries` (state type) | 0.3 |
| Reaction to Challenges | Response to difficult tasks | `daily_record_entries` (interaction type) | 0.3 |

### 1.3 Behavior Dimension
| Factor | Description | Input Source | Weight |
|--------|-------------|-------------|--------|
| Activity Diversity | Variety of activities performed | `activities` | 0.25 |
| Time Management | Adherence to planned schedule | `activities` (start_time, end_time) | 0.3 |
| Goal Alignment | Activities aligned with profile goals | `activities` (type, title) | 0.25 |
| Adaptability | Ability to adjust to changes | `daily_record_entries` (interaction type) | 0.2 |

## 2. Score Calculation Logic

### 2.1 Individual Dimension Scores

#### Attention Score Calculation
```
Attention Score = (Focus Duration Score × 0.3) + 
                 (Distraction Score × 0.25) + 
                 (Task Completion Score × 0.25) + 
                 (Engagement Score × 0.2)
```

- **Focus Duration Score**: (Actual focus minutes / Expected focus minutes) × 100
- **Distraction Score**: (1 - (Distraction count / Total session count)) × 100
- **Task Completion Score**: (Completed tasks / Total tasks) × 100
- **Engagement Score**: Self-reported rating (0-100) or observed engagement level

#### Emotion Score Calculation
```
Emotion Score = (Emotional State Score × 0.4) + 
               (Mood Stability Score × 0.3) + 
               (Challenge Response Score × 0.3)
```

- **Emotional State Score**: (Positive emotional states / Total emotional states) × 100
- **Mood Stability Score**: (1 - Standard deviation of emotional ratings) × 100
- **Challenge Response Score**: (Positive responses to challenges / Total challenges) × 100

#### Behavior Score Calculation
```
Behavior Score = (Activity Diversity Score × 0.25) + 
                (Time Management Score × 0.3) + 
                (Goal Alignment Score × 0.25) + 
                (Adaptability Score × 0.2)
```

- **Activity Diversity Score**: (Number of unique activity types / Expected activity types) × 100
- **Time Management Score**: (On-time activities / Total activities) × 100
- **Goal Alignment Score**: (Goal-aligned activities / Total activities) × 100
- **Adaptability Score**: (Successful adaptations / Total change situations) × 100

### 2.2 Composite Score
```
Composite Score = (Attention Score × 0.4) + 
                 (Emotion Score × 0.3) + 
                 (Behavior Score × 0.3)
```

## 3. Trend Detection Logic

### 3.1 Time Periods
- **Daily**: 1-day trends
- **Weekly**: 7-day moving average
- **Monthly**: 30-day moving average

### 3.2 Trend Calculation

#### Direction Detection
```
Trend Direction = Current Period Average - Previous Period Average

If Trend Direction > 5: Positive Trend
If Trend Direction < -5: Negative Trend
Else: Stable Trend
```

#### Magnitude Detection
```
Trend Magnitude = |Current Period Average - Previous Period Average|

If Magnitude > 15: Significant Change
If Magnitude > 8: Moderate Change
Else: Minor Change
```

### 3.3 Pattern Recognition
- **Consistency**: Standard deviation of scores over time
- **Cyclicality**: Repeating patterns in daily/weekly scores
- **Threshold Crossings**: Scores crossing predefined thresholds

## 4. Recommendation Generation Logic

### 4.1 Rule-Based Recommendations

#### Attention Dimension Recommendations
- **Low Focus Duration**: "Schedule shorter, focused sessions with regular breaks"
- **High Distraction Count**: "Create a distraction-free environment and use focus tools"
- **Low Task Completion**: "Prioritize tasks and set realistic daily goals"
- **Low Engagement**: "Incorporate more interactive or interesting activities"

#### Emotion Dimension Recommendations
- **Low Emotional State**: "Include mood-boosting activities and regular breaks"
- **Low Mood Stability**: "Establish consistent routines and stress management techniques"
- **Low Challenge Response**: "Break tasks into smaller steps and celebrate progress"

#### Behavior Dimension Recommendations
- **Low Activity Diversity**: "Introduce new activity types to maintain interest"
- **Low Time Management**: "Use time-blocking and schedule planning tools"
- **Low Goal Alignment**: "Review and realign activities with profile goals"
- **Low Adaptability**: "Practice flexible planning and problem-solving techniques"

### 4.2 Trend-Based Recommendations

#### Positive Trends
- **Consistent Improvement**: "Continue current strategies and set new challenges"
- **Peak Performance**: "Document successful approaches for future reference"

#### Negative Trends
- **Gradual Decline**: "Identify recent changes and adjust routines"
- **Sudden Drop**: "Review recent events and implement immediate interventions"

### 4.3 Contextual Recommendations
- **Time of Day**: Adjust recommendations based on time-specific patterns
- **Activity Type**: Tailor suggestions to current activity categories
- **Profile Goals**: Align recommendations with long-term profile objectives

## 5. Implementation Notes

1. **Data Sources**: All calculations use data from `daily_records`, `daily_record_entries`, and `activities` tables

2. **Score Ranges**: All scores range from 0-100, where 100 is optimal

3. **Thresholds**: Predefined thresholds for each dimension:
   - Attention: 70+ (good), 40-69 (moderate), <40 (needs improvement)
   - Emotion: 70+ (positive), 40-69 (neutral), <40 (negative)
   - Behavior: 70+ (consistent), 40-69 (variable), <40 (inconsistent)

4. **Update Frequency**: Scores and trends calculated daily; recommendations generated weekly

5. **Rule Customization**: Rules can be adjusted based on individual profile characteristics and goals

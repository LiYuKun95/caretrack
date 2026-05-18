/**
 * CareTrack Game Suite V1 - 统一游戏框架
 * 所有小游戏使用此框架确保数据格式统一
 */

const API_BASE = 'http://127.0.0.1:3001/api';

// 游戏状态管理
const GameState = {
    childId: null,
    gameType: null,
    gameName: null,
    category: null,
    startTime: null,
    metrics: {},
    score: {},
    riskFlags: [],
    config: {},
    
    init(childId, gameType, gameName, category, config) {
        this.childId = childId;
        this.gameType = gameType;
        this.gameName = gameName;
        this.category = category;
        this.config = config;
        this.startTime = Date.now();
        this.metrics = {};
        this.score = {};
        this.riskFlags = [];
    },
    
    recordAction(action, data) {
        if (!this.metrics.actions) this.metrics.actions = [];
        this.metrics.actions.push({
            action,
            data,
            timestamp: Date.now() - this.startTime
        });
    },
    
    addScore(key, value) {
        this.score[key] = value;
    },
    
    addRiskFlag(type, level, message) {
        this.riskFlags.push({ type, level, message });
    },
    
    complete(success = true) {
        this.metrics.duration_ms = Date.now() - this.startTime;
        this.metrics.completed = success;
        this.metrics.total_actions = this.metrics.actions?.length || 0;
    },
    
    async submit() {
        const response = await fetch(`${API_BASE}/games/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                child_id: this.childId,
                game_type: this.gameType,
                score: this.score,
                metrics: this.metrics,
                risk_flags: this.riskFlags
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || '提交失败');
        }
        
        return await response.json();
    }
};

// 游戏 UI 组件
const GameUI = {
    // 创建统一游戏容器
    createGameContainer(title, instructions) {
        return `
            <div class="game-container">
                <div class="game-header">
                    <h2>${title}</h2>
                    <div class="game-timer" id="gameTimer">00:00</div>
                </div>
                <div class="game-instructions">${instructions}</div>
                <div class="game-area" id="gameArea"></div>
                <div class="game-controls">
                    <button class="btn-secondary" onclick="GameAPI.exitGame()">退出</button>
                </div>
            </div>
        `;
    },
    
    // 更新计时器
    updateTimer(seconds) {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        document.getElementById('gameTimer').textContent = `${mins}:${secs}`;
    },
    
    // 显示结果
    showResults(summary) {
        return `
            <div class="game-results">
                <h3>游戏完成！</h3>
                <div class="result-stats">
                    <div class="stat">
                        <span class="label">得分</span>
                        <span class="value">${summary.total_score || 0}</span>
                    </div>
                    <div class="stat">
                        <span class="label">风险标记</span>
                        <span class="value">${summary.risk_count || 0}</span>
                    </div>
                    ${summary.has_warnings ? '<div class="warning-badge">需要注意</div>' : ''}
                </div>
                <button class="btn-primary" onclick="GameAPI.backToList()">返回游戏列表</button>
            </div>
        `;
    },
    
    // 创建目标元素
    createTarget(x, y, size, type = 'target') {
        const target = document.createElement('div');
        target.className = `game-target ${type}`;
        target.style.cssText = `
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
        `;
        return target;
    },
    
    // 格式化时间
    formatTime(ms) {
        const seconds = Math.floor(ms / 1000);
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
};

// 游戏 API 接口
const GameAPI = {
    async getGames() {
        const response = await fetch(`${API_BASE}/games/configs`);
        return await response.json();
    },
    
    async getChildren() {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/children`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return await response.json();
    },
    
    async getGameHistory(childId) {
        const response = await fetch(`${API_BASE}/games/history/${childId}`);
        return await response.json();
    },
    
    async getGameStats(childId) {
        const response = await fetch(`${API_BASE}/games/stats/${childId}`);
        return await response.json();
    },
    
    exitGame() {
        window.location.href = '/games/index.html';
    },
    
    backToList() {
        window.location.href = '/games/index.html';
    },
    
    startGame(gameType) {
        const childId = localStorage.getItem('selectedChildId');
        if (!childId) {
            alert('请先选择儿童档案');
            return;
        }
        window.location.href = `/games/${gameType}.html?childId=${childId}`;
    }
};

// 游戏类别配置
const GAME_CATEGORIES = {
    attention: {
        name: '注意力',
        icon: '🧠',
        color: '#8B5CF6',
        games: ['focus_click_test', 'sustained_attention']
    },
    emotion: {
        name: '情绪',
        icon: '😊',
        color: '#F59E0B',
        games: ['emotion_picker', 'emotion_recognition']
    },
    social: {
        name: '社交',
        icon: '👥',
        color: '#10B981',
        games: ['social_decision', 'cooperation_test']
    },
    cognitive: {
        name: '认知',
        icon: '🧩',
        color: '#3B82F6',
        games: ['memory_match', 'pattern_recognition']
    },
    behavior: {
        name: '行为',
        icon: '⚡',
        color: '#EF4444',
        games: ['go_nogo', 'stress_response']
    }
};

// 游戏通用样式
const GAME_STYLES = `
<style>
.game-container {
    max-width: 800px;
    margin: 0 auto;
    padding: 20px;
}

.game-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding: 15px 20px;
    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%);
    color: white;
    border-radius: 12px;
}

.game-header h2 { margin: 0; }

.game-timer {
    font-size: 1.5rem;
    font-weight: bold;
    font-family: monospace;
}

.game-instructions {
    padding: 15px;
    background: #F3F4F6;
    border-radius: 8px;
    margin-bottom: 20px;
    color: var(--gray-700);
}

.game-area {
    min-height: 400px;
    background: white;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    position: relative;
    overflow: hidden;
}

.game-target {
    position: absolute;
    border-radius: 50%;
    cursor: pointer;
    transition: transform 0.1s;
}

.game-target:hover { transform: scale(1.1); }

.game-target.target {
    background: linear-gradient(135deg, #10B981, #059669);
}

.game-target.interference {
    background: linear-gradient(135deg, #EF4444, #DC2626);
}

.game-target.go {
    background: #22C55E;
}

.game-target.nogo {
    background: #EF4444;
}

.game-results {
    text-align: center;
    padding: 40px;
}

.result-stats {
    display: flex;
    justify-content: center;
    gap: 30px;
    margin: 30px 0;
}

.stat {
    text-align: center;
}

.stat .label {
    display: block;
    color: var(--gray-500);
    font-size: 0.875rem;
}

.stat .value {
    display: block;
    font-size: 2rem;
    font-weight: bold;
    color: var(--primary);
}

.warning-badge {
    background: #FEF3C7;
    color: #92400E;
    padding: 8px 16px;
    border-radius: 20px;
    font-weight: 500;
}

.btn-primary {
    background: var(--primary);
    color: white;
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 1rem;
}

.btn-primary:hover { background: var(--primary-dark); }

.btn-secondary {
    background: var(--gray-200);
    color: var(--gray-700);
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    cursor: pointer;
}

.btn-secondary:hover { background: var(--gray-300); }
</style>
`;

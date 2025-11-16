// Продвинутый симулятор последствий законов
class LawSimulator {
    constructor() {
        this.currentLaw = null;
        this.simulationData = {};
        this.init();
    }

    init() {
        this.setupSimulationControls();
        this.loadInitialData();
    }

    setupSimulationControls() {
        // Обработчик для слайдера периода
        const periodSlider = document.getElementById('law-period');
        if (periodSlider) {
            periodSlider.addEventListener('input', (e) => {
                this.updateSimulationForPeriod(parseInt(e.target.value));
            });
        }

        // Обработчики для дополнительных контролов симуляции
        this.setupAdditionalControls();
    }

    setupAdditionalControls() {
        // Создаем дополнительные элементы управления для симуляции
        this.createScenarioControls();
        this.createImpactMatrix();
    }

    createScenarioControls() {
        const simulatorContainer = document.querySelector('.simulator-visualization');
        if (!simulatorContainer) return;

        // Добавляем блок сценариев
        const scenariosHTML = `
            <div class="scenario-controls">
                <h4>Сценарии реализации</h4>
                <div class="scenario-options">
                    <label class="scenario-option">
                        <input type="radio" name="scenario" value="optimistic" checked>
                        <div class="scenario-content">
                            <div class="scenario-icon">📈</div>
                            <span>Оптимистичный</span>
                        </div>
                    </label>
                    <label class="scenario-option">
                        <input type="radio" name="scenario" value="realistic">
                        <div class="scenario-content">
                            <div class="scenario-icon">📊</div>
                            <span>Реалистичный</span>
                        </div>
                    </label>
                    <label class="scenario-option">
                        <input type="radio" name="scenario" value="pessimistic">
                        <div class="scenario-content">
                            <div class="scenario-icon">📉</div>
                            <span>Пессимистичный</span>
                        </div>
                    </label>
                </div>
            </div>
        `;

        const vizTabs = document.querySelector('.viz-tabs');
        if (vizTabs) {
            vizTabs.insertAdjacentHTML('afterend', scenariosHTML);
        }

        // Обработчики для сценариев
        document.querySelectorAll('input[name="scenario"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.updateSimulationScenario(e.target.value);
            });
        });
    }

    createImpactMatrix() {
        const socialTab = document.getElementById('social-tab');
        if (!socialTab) return;

        const matrixHTML = `
            <div class="impact-matrix">
                <h4>Матрица влияния на социальные группы</h4>
                <div class="matrix-grid">
                    <div class="matrix-header">Социальная группа</div>
                    <div class="matrix-header">Краткосрочный эффект</div>
                    <div class="matrix-header">Долгосрочный эффект</div>
                    <div class="matrix-header">Вероятность</div>
                    
                    <!-- Строки будут заполняться через JavaScript -->
                </div>
            </div>
        `;

        socialTab.insertAdjacentHTML('beforeend', matrixHTML);
    }

    loadInitialData() {
        // Загружаем начальные данные для симуляции
        this.simulationData = {
            periods: [1, 3, 5, 7, 10],
            scenarios: {
                optimistic: { multiplier: 1.2, risk: 0.1 },
                realistic: { multiplier: 1.0, risk: 0.3 },
                pessimistic: { multiplier: 0.8, risk: 0.6 }
            },
            socialGroups: {
                'students': { baseImpact: 15, shortTerm: 8, longTerm: 25, probability: 0.8 },
                'families': { baseImpact: 8, shortTerm: 5, longTerm: 12, probability: 0.7 },
                'seniors': { baseImpact: 0, shortTerm: 0, longTerm: 3, probability: 0.4 },
                'entrepreneurs': { baseImpact: 20, shortTerm: 12, longTerm: 35, probability: 0.9 },
                'workers': { baseImpact: 5, shortTerm: 3, longTerm: 8, probability: 0.6 }
            }
        };

        this.updateImpactMatrix();
    }

    updateImpactMatrix() {
        const matrixGrid = document.querySelector('.matrix-grid');
        if (!matrixGrid) return;

        // Очищаем существующие строки (кроме заголовков)
        const existingRows = matrixGrid.querySelectorAll('.matrix-row');
        existingRows.forEach(row => row.remove());

        // Добавляем строки для каждой социальной группы
        Object.entries(this.simulationData.socialGroups).forEach(([groupId, data]) => {
            const groupName = this.getSocialGroupName(groupId);
            const row = document.createElement('div');
            row.className = 'matrix-row';
            
            row.innerHTML = `
                <div class="matrix-cell group-name">${groupName}</div>
                <div class="matrix-cell">
                    <div class="impact-badge short-term">${data.shortTerm}%</div>
                </div>
                <div class="matrix-cell">
                    <div class="impact-badge long-term">${data.longTerm}%</div>
                </div>
                <div class="matrix-cell">
                    <div class="probability-bar">
                        <div class="probability-fill" style="width: ${data.probability * 100}%"></div>
                        <span>${Math.round(data.probability * 100)}%</span>
                    </div>
                </div>
            `;

            matrixGrid.appendChild(row);
        });
    }

    getSocialGroupName(groupId) {
        const names = {
            'students': 'Студенты',
            'families': 'Семьи с детьми',
            'seniors': 'Пенсионеры',
            'entrepreneurs': 'Предприниматели',
            'workers': 'Работники'
        };
        return names[groupId] || groupId;
    }

    updateSimulationForPeriod(period) {
        const scenario = document.querySelector('input[name="scenario"]:checked')?.value || 'realistic';
        this.calculateSimulationResults(period, scenario);
        this.updateVisualizations(period, scenario);
    }

    updateSimulationScenario(scenario) {
        const period = parseInt(document.getElementById('law-period').value);
        this.calculateSimulationResults(period, scenario);
        this.updateVisualizations(period, scenario);
    }

    calculateSimulationResults(period, scenario) {
        const scenarioData = this.simulationData.scenarios[scenario];
        
        // Расчет результатов для разных аспектов
        this.simulationResults = {
            financial: this.calculateFinancialImpact(period, scenarioData),
            social: this.calculateSocialImpact(period, scenarioData),
            economic: this.calculateEconomicImpact(period, scenarioData)
        };
    }

    calculateFinancialImpact(period, scenario) {
        const baseValues = {
            budgetRevenue: 1000, // млн руб.
            taxIncome: 500,
            investments: 300,
            expenses: 800
        };

        const growthRate = 1 + (period * 0.05 * scenario.multiplier);
        const riskFactor = 1 - (scenario.risk * period * 0.1);

        return {
            budgetRevenue: Math.round(baseValues.budgetRevenue * growthRate * riskFactor),
            taxIncome: Math.round(baseValues.taxIncome * growthRate * riskFactor),
            investments: Math.round(baseValues.investments * growthRate * (1 + scenario.risk)),
            expenses: Math.round(baseValues.expenses * growthRate)
        };
    }

    calculateSocialImpact(period, scenario) {
        const results = {};
        
        Object.entries(this.simulationData.socialGroups).forEach(([groupId, data]) => {
            const periodMultiplier = period > 5 ? data.longTerm : data.shortTerm;
            const impact = data.baseImpact * periodMultiplier * scenario.multiplier / 100;
            const riskAdjustedImpact = impact * (1 - scenario.risk);
            
            results[groupId] = {
                impact: Math.round(riskAdjustedImpact * 100) / 100,
                confidence: Math.round((1 - scenario.risk) * data.probability * 100)
            };
        });

        return results;
    }

    calculateEconomicImpact(period, scenario) {
        const baseGDP = 100; // условные единицы
        const growth = baseGDP * (1 + (period * 0.03 * scenario.multiplier));
        
        return {
            gdpGrowth: Math.round(growth - baseGDP),
            employment: Math.round(period * 2 * scenario.multiplier),
            inflation: Math.round((period * 0.5 * scenario.multiplier) * 10) / 10
        };
    }

    updateVisualizations(period, scenario) {
        this.updateFinancialCharts();
        this.updateSocialIndicators();
        this.updateEconomicMetrics();
        this.updateScenarioIndicators(scenario);
    }

    updateFinancialCharts() {
        const results = this.simulationResults.financial;
        if (!results) return;

        // Обновляем финансовые графики
        const financialIndicators = document.querySelector('.financial-indicators');
        if (!financialIndicators) {
            this.createFinancialIndicators();
        }

        // Анимированное обновление значений
        this.animateFinancialValues(results);
    }

    createFinancialIndicators() {
        const financialTab = document.getElementById('financial-tab');
        if (!financialTab) return;

        const indicatorsHTML = `
            <div class="financial-indicators">
                <h4>Ключевые финансовые показатели</h4>
                <div class="indicators-grid">
                    <div class="indicator-card">
                        <div class="indicator-icon">💰</div>
                        <div class="indicator-value" id="budget-revenue">0</div>
                        <div class="indicator-label">Доходы бюджета</div>
                    </div>
                    <div class="indicator-card">
                        <div class="indicator-icon">📊</div>
                        <div class="indicator-value" id="tax-income">0</div>
                        <div class="indicator-label">Налоговые поступления</div>
                    </div>
                    <div class="indicator-card">
                        <div class="indicator-icon">🏗️</div>
                        <div class="indicator-value" id="investments">0</div>
                        <div class="indicator-label">Инвестиции</div>
                    </div>
                    <div class="indicator-card">
                        <div class="indicator-icon">📋</div>
                        <div class="indicator-value" id="expenses">0</div>
                        <div class="indicator-label">Расходы</div>
                    </div>
                </div>
            </div>
        `;

        financialTab.insertAdjacentHTML('beforeend', indicatorsHTML);
    }

    animateFinancialValues(results) {
        const elements = {
            'budget-revenue': results.budgetRevenue,
            'tax-income': results.taxIncome,
            'investments': results.investments,
            'expenses': results.expenses
        };

        Object.entries(elements).forEach(([id, targetValue]) => {
            const element = document.getElementById(id);
            if (element) {
                const startValue = this.getStoredNumericValue(element);
                this.animateValue(element, startValue, targetValue, 1500, ' млн руб.', {
                    showPlus: false,
                    storeValue: true
                });
            }
        });
    }

    updateSocialIndicators() {
        const results = this.simulationResults.social;
        if (!results) return;

        // Обновляем индикаторы социальных групп
        Object.entries(results).forEach(([groupId, data]) => {
            const groupElement = document.querySelector(`[data-group="${groupId}"]`);
            if (groupElement) {
                const impactElement = groupElement.querySelector('.group-impact');
                if (impactElement) {
                    const startValue = this.getStoredNumericValue(impactElement);
                    this.animateValue(impactElement, startValue, data.impact, 1000, '%', {
                        showPlus: true,
                        storeValue: true
                    });
                    
                    // Обновляем цвет в зависимости от воздействия
                    impactElement.className = 'group-impact ' + 
                        (data.impact > 10 ? 'positive' : 
                         data.impact < -5 ? 'negative' : 'neutral');
                }
            }
        });
    }

    updateEconomicMetrics() {
        const results = this.simulationResults.economic;
        if (!results) return;

        // Создаем или обновляем блок экономических показателей
        this.createEconomicIndicators(results);
    }

    createEconomicIndicators(results) {
        const economicTab = document.getElementById('economic-tab');
        if (!economicTab) return;

        // Очищаем существующий контент
        economicTab.innerHTML = '';

        const economicHTML = `
            <div class="economic-metrics">
                <h4>Влияние на экономику</h4>
                <div class="metrics-grid">
                    <div class="metric-card">
                        <div class="metric-icon">📈</div>
                        <div class="metric-value" id="gdp-growth">+${results.gdpGrowth}%</div>
                        <div class="metric-label">Рост ВВП</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-icon">👥</div>
                        <div class="metric-value" id="employment">+${results.employment}K</div>
                        <div class="metric-label">Новые рабочие места</div>
                    </div>
                    <div class="metric-card">
                        <div class="metric-icon">💰</div>
                        <div class="metric-value" id="inflation">${results.inflation}%</div>
                        <div class="metric-label">Инфляция</div>
                    </div>
                </div>
                
                <div class="economic-chart">
                    <h5>Динамика ключевых показателей</h5>
                    <div class="chart-container">
                        <canvas id="economic-chart" width="400" height="200"></canvas>
                    </div>
                </div>
            </div>
        `;

        economicTab.innerHTML = economicHTML;

        // Инициализируем график
        this.initEconomicChart();
    }

    initEconomicChart() {
        const canvas = document.getElementById('economic-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Упрощенная отрисовка графика (в реальном проекте используйте Chart.js или аналоги)
        this.drawSimplifiedChart(ctx);
    }

    drawSimplifiedChart(ctx) {
        const { width, height } = ctx.canvas;
        
        // Очищаем canvas
        ctx.clearRect(0, 0, width, height);
        
        // Рисуем упрощенный график
        ctx.beginPath();
        ctx.moveTo(50, height - 50);
        ctx.lineTo(width - 50, height - 50);
        ctx.strokeStyle = '#e5e7eb';
        ctx.stroke();
        
        // Линия тренда
        ctx.beginPath();
        ctx.moveTo(50, height - 100);
        for (let i = 1; i <= 5; i++) {
            const x = 50 + (i * (width - 100) / 5);
            const y = height - 100 - (i * 20);
            ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    updateScenarioIndicators(scenario) {
        // Обновляем визуальные индикаторы выбранного сценария
        document.querySelectorAll('.scenario-option').forEach(option => {
            option.classList.remove('active');
        });

        const activeOption = document.querySelector(`[value="${scenario}"]`).closest('.scenario-option');
        if (activeOption) {
            activeOption.classList.add('active');
        }

        // Показываем индикатор риска
        this.showRiskIndicator(scenario);
    }

    showRiskIndicator(scenario) {
        const riskData = this.simulationData.scenarios[scenario];
        if (!riskData) return;

        let riskIndicator = document.querySelector('.risk-indicator');
        if (!riskIndicator) {
            riskIndicator = document.createElement('div');
            riskIndicator.className = 'risk-indicator';
            document.querySelector('.scenario-controls').appendChild(riskIndicator);
        }

        const riskLevel = riskData.risk * 100;
        riskIndicator.innerHTML = `
            <div class="risk-level">
                <span>Уровень риска: ${Math.round(riskLevel)}%</span>
                <div class="risk-bar">
                    <div class="risk-fill" style="width: ${riskLevel}%"></div>
                </div>
            </div>
        `;
    }

    animateValue(element, start, end, duration, suffix = '', options = {}) {
        const startTime = performance.now();
        const startValue = start;
        const { showPlus = true, storeValue = false } = options;
        
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // easing function
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const currentValue = startValue + (end - startValue) * easeOutCubic;
            
            const roundedValue = Math.round(currentValue);
            const needsPlus = showPlus && roundedValue > 0;
            const prefix = needsPlus ? '+' : '';
            element.textContent = `${prefix}${roundedValue}${suffix}`;
            
            if (progress < 1) {
                requestAnimationFrame(update);
            } else if (storeValue) {
                element.dataset.numericValue = end;
            }
        }
        
        requestAnimationFrame(update);
    }

    getStoredNumericValue(element) {
        if (!element) return 0;

        if (element.dataset.numericValue) {
            const stored = parseFloat(element.dataset.numericValue);
            if (!isNaN(stored)) {
                return stored;
            }
        }

        const normalized = element.textContent
            .replace(',', '.')
            .replace(/[^\d.-]/g, '');
        const parsed = parseFloat(normalized);
        return isNaN(parsed) ? 0 : parsed;
    }
}

// Дополнительные стили для симулятора
const simulatorStyles = `
    .scenario-controls {
        margin: 2rem 0;
        padding: 1.5rem;
        background: #f8fafc;
        border-radius: 12px;
    }

    .scenario-controls h4 {
        margin-bottom: 1rem;
        color: #1f2937;
    }

    .scenario-options {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
    }

    .scenario-option {
        cursor: pointer;
    }

    .scenario-option input {
        display: none;
    }

    .scenario-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        padding: 1.5rem 1rem;
        background: white;
        border: 2px solid #e5e7eb;
        border-radius: 12px;
        transition: all 0.3s ease;
        text-align: center;
    }

    .scenario-option.active .scenario-content,
    .scenario-option input:checked + .scenario-content {
        border-color: #3b82f6;
        background: rgba(59, 130, 246, 0.05);
    }

    .scenario-icon {
        font-size: 2rem;
    }

    .impact-matrix {
        margin-top: 2rem;
    }

    .impact-matrix h4 {
        margin-bottom: 1rem;
        color: #1f2937;
    }

    .matrix-grid {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr;
        gap: 1px;
        background: #e5e7eb;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        overflow: hidden;
    }

    .matrix-header {
        background: #374151;
        color: white;
        padding: 1rem;
        font-weight: 600;
        text-align: center;
    }

    .matrix-row {
        display: contents;
    }

    .matrix-cell {
        background: white;
        padding: 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .group-name {
        justify-content: flex-start;
        font-weight: 500;
    }

    .impact-badge {
        padding: 0.5rem 1rem;
        border-radius: 20px;
        font-weight: 600;
        font-size: 0.875rem;
    }

    .short-term {
        background: #fef3c7;
        color: #d97706;
    }

    .long-term {
        background: #d1fae5;
        color: #065f46;
    }

    .probability-bar {
        width: 100%;
        height: 20px;
        background: #e5e7eb;
        border-radius: 10px;
        position: relative;
        overflow: hidden;
    }

    .probability-fill {
        height: 100%;
        background: linear-gradient(90deg, #3b82f6, #10b981);
        border-radius: 10px;
        transition: width 1s ease;
    }

    .probability-bar span {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 0.75rem;
        font-weight: 600;
        color: #1f2937;
    }

    .financial-indicators {
        margin-top: 2rem;
    }

    .indicators-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
        margin-top: 1rem;
    }

    .indicator-card {
        background: white;
        padding: 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        text-align: center;
        border: 1px solid #e5e7eb;
    }

    .indicator-icon {
        font-size: 2rem;
        margin-bottom: 0.5rem;
    }

    .indicator-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
        margin-bottom: 0.5rem;
    }

    .indicator-label {
        font-size: 0.875rem;
        color: #6b7280;
    }

    .economic-metrics {
        padding: 1rem;
    }

    .metrics-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
        margin: 2rem 0;
    }

    .metric-card {
        background: white;
        padding: 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        text-align: center;
        border: 1px solid #e5e7eb;
    }

    .metric-icon {
        font-size: 2rem;
        margin-bottom: 0.5rem;
    }

    .metric-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
        margin-bottom: 0.5rem;
    }

    .metric-label {
        font-size: 0.875rem;
        color: #6b7280;
    }

    .economic-chart {
        margin-top: 2rem;
    }

    .chart-container {
        background: white;
        padding: 1rem;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
    }

    .risk-indicator {
        margin-top: 1rem;
        padding: 1rem;
        background: white;
        border-radius: 8px;
        border: 1px solid #e5e7eb;
    }

    .risk-level {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .risk-bar {
        height: 8px;
        background: #e5e7eb;
        border-radius: 4px;
        overflow: hidden;
    }

    .risk-fill {
        height: 100%;
        background: linear-gradient(90deg, #10b981, #f59e0b, #ef4444);
        border-radius: 4px;
        transition: width 0.5s ease;
    }

    .negative {
        background: #fee2e2 !important;
        color: #dc2626 !important;
    }
`;

// Добавляем стили в документ
const simulatorStyleSheet = document.createElement('style');
simulatorStyleSheet.textContent = simulatorStyles;
document.head.appendChild(simulatorStyleSheet);

// Инициализация симулятора
document.addEventListener('DOMContentLoaded', () => {
    window.lawSimulator = new LawSimulator();
});
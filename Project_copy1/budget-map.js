// Интерактивная карта бюджета Беларуси
class BudgetMap {
    constructor() {
        this.mapData = null;
        this.currentYear = '2024';
        this.currentSector = 'all';
        this.init();
    }

    async init() {
        await this.loadMapData();
        this.renderMap();
        this.setupEventListeners();
        this.updateBudgetData();
    }

    async loadMapData() {
        // Упрощенные данные по регионам Беларуси
        this.mapData = {
            type: "FeatureCollection",
            features: [
                {
                    type: "Feature",
                    properties: { name: "Минская область", code: "minsk-region" },
                    geometry: {
                        type: "Polygon",
                        coordinates: [[/* координаты региона */]]
                    }
                },
                {
                    type: "Feature",
                    properties: { name: "Гомельская область", code: "gomel-region" },
                    geometry: {
                        type: "Polygon",
                        coordinates: [[/* координаты региона */]]
                    }
                },
                {
                    type: "Feature",
                    properties: { name: "Могилевская область", code: "mogilev-region" },
                    geometry: {
                        type: "Polygon",
                        coordinates: [[/* координаты региона */]]
                    }
                },
                {
                    type: "Feature",
                    properties: { name: "Витебская область", code: "vitebsk-region" },
                    geometry: {
                        type: "Polygon",
                        coordinates: [[/* координаты региона */]]
                    }
                },
                {
                    type: "Feature",
                    properties: { name: "Гродненская область", code: "grodno-region" },
                    geometry: {
                        type: "Polygon",
                        coordinates: [[/* координаты региона */]]
                    }
                },
                {
                    type: "Feature",
                    properties: { name: "Брестская область", code: "brest-region" },
                    geometry: {
                        type: "Polygon",
                        coordinates: [[/* координаты региона */]]
                    }
                },
                {
                    type: "Feature",
                    properties: { name: "Минск", code: "minsk-city" },
                    geometry: {
                        type: "Polygon",
                        coordinates: [[/* координаты города */]]
                    }
                }
            ]
        };

        // Данные бюджета по регионам (имитация)
        this.budgetData = {
            '2024': {
                'minsk-region': { total: 2850, education: 720, healthcare: 580, infrastructure: 450, social: 650, other: 450 },
                'gomel-region': { total: 1950, education: 490, healthcare: 390, infrastructure: 310, social: 440, other: 320 },
                'mogilev-region': { total: 1650, education: 420, healthcare: 330, infrastructure: 260, social: 370, other: 270 },
                'vitebsk-region': { total: 1750, education: 440, healthcare: 350, infrastructure: 280, social: 400, other: 280 },
                'grodno-region': { total: 1850, education: 470, healthcare: 370, infrastructure: 300, social: 420, other: 290 },
                'brest-region': { total: 2050, education: 520, healthcare: 410, infrastructure: 330, social: 460, other: 330 },
                'minsk-city': { total: 4850, education: 1210, healthcare: 970, infrastructure: 780, social: 1090, other: 800 }
            },
            '2023': {
                'minsk-region': { total: 2650, education: 680, healthcare: 540, infrastructure: 420, social: 600, other: 410 },
                'gomel-region': { total: 1800, education: 450, healthcare: 360, infrastructure: 280, social: 400, other: 310 },
                'mogilev-region': { total: 1550, education: 390, healthcare: 310, infrastructure: 240, social: 340, other: 270 },
                'vitebsk-region': { total: 1650, education: 410, healthcare: 330, infrastructure: 260, social: 370, other: 280 },
                'grodno-region': { total: 1750, education: 440, healthcare: 350, infrastructure: 270, social: 390, other: 300 },
                'brest-region': { total: 1900, education: 480, healthcare: 380, infrastructure: 300, social: 420, other: 320 },
                'minsk-city': { total: 4500, education: 1120, healthcare: 900, infrastructure: 720, social: 1000, other: 760 }
            }
        };
    }

    renderMap() {
        const mapImage = document.getElementById('belarus-map-image');
        const mapOverlay = document.getElementById('map-overlay');
        if (!mapImage || !mapOverlay) return;

        // Очищаем overlay
        mapOverlay.innerHTML = '';

        // Ждем загрузки изображения
        if (mapImage.complete) {
            this.createMapOverlay(mapImage, mapOverlay);
        } else {
            mapImage.addEventListener('load', () => {
                this.createMapOverlay(mapImage, mapOverlay);
            });
        }
    }

    createMapOverlay(mapImage, mapOverlay) {
        // Позиции для информации о регионах (в процентах от размера изображения)
        const regionPositions = {
            'minsk-region': { top: '30%', left: '45%', name: 'Минская' },
            'gomel-region': { top: '65%', left: '70%', name: 'Гомельская' },
            'mogilev-region': { top: '50%', left: '75%', name: 'Могилевская' },
            'vitebsk-region': { top: '25%', left: '60%', name: 'Витебская' },
            'grodno-region': { top: '35%', left: '20%', name: 'Гродненская' },
            'brest-region': { top: '70%', left: '25%', name: 'Брестская' },
            'minsk-city': { top: '40%', left: '48%', name: 'Минск' }
        };

        // Создаем информационные блоки для каждого региона
        Object.entries(regionPositions).forEach(([regionId, position]) => {
            const budget = this.budgetData[this.currentYear]?.[regionId];
            if (!budget) return;

            const regionInfo = document.createElement('div');
            regionInfo.className = 'region-info';
            regionInfo.style.top = position.top;
            regionInfo.style.left = position.left;
            regionInfo.setAttribute('data-region', regionId);
            
            const budgetValue = this.currentSector === 'all' ? budget.total : budget[this.currentSector] || 0;
            const displayValue = this.currentSector === 'all' ? 
                `${(budgetValue / 1000).toFixed(1)} млрд` : 
                `${budgetValue} млн`;
            
            regionInfo.innerHTML = `
                <div class="region-name">${position.name}</div>
                <div class="region-budget">${displayValue} руб.</div>
            `;

            // Добавляем цвет в зависимости от бюджета
            const regionColor = this.getRegionColor(regionId);
            regionInfo.style.borderLeftColor = regionColor;
            regionInfo.style.borderLeftWidth = '4px';

            // Обработчики событий
            regionInfo.addEventListener('mouseenter', () => this.highlightRegion(regionId));
            regionInfo.addEventListener('mouseleave', () => this.unhighlightRegion());
            regionInfo.addEventListener('click', () => this.showRegionDetails({
                id: regionId,
                name: position.name + (regionId === 'minsk-city' ? '' : ' область')
            }));

            mapOverlay.appendChild(regionInfo);
        });

        // Применяем цветовое кодирование к изображению
        this.applyColorFilter(mapImage);
    }

    applyColorFilter(mapImage) {
        // Используем CSS filter для изменения цветов карты
        // В зависимости от выбранной сферы применяем разные фильтры
        const baseColor = this.getSectorBaseColor(this.currentSector);
        
        // Для упрощения используем общий filter
        // В реальном проекте можно использовать canvas для точного цветового кодирования областей
        if (this.currentSector === 'all') {
            mapImage.style.filter = 'brightness(0.95) saturate(1.1)';
        } else {
            const hsl = this.hexToHsl(baseColor);
            mapImage.style.filter = `hue-rotate(${hsl.h}deg) saturate(1.2) brightness(0.95)`;
        }
    }

    hexToHsl(hex) {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }

        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        };
    }

    highlightRegion(regionId) {
        const regionInfo = document.querySelector(`[data-region="${regionId}"]`);
        if (regionInfo) {
            regionInfo.classList.add('region-highlight');
        }
    }

    unhighlightRegion() {
        document.querySelectorAll('.region-info').forEach(el => {
            el.classList.remove('region-highlight');
        });
    }

    getRegionColor(regionId) {
        const budget = this.budgetData[this.currentYear]?.[regionId];
        if (!budget) return '#f5e8c8';

        const baseColor = this.getSectorBaseColor(this.currentSector);

        if (this.currentSector === 'all') {
            const normalized = this.normalizeRange(budget.total, 1500, 3200);
            return this.generateTint(baseColor, normalized);
        }

        const sectorValue = budget[this.currentSector] || 0;
        const share = budget.total ? sectorValue / budget.total : 0;
        const normalized = Math.min(Math.max(share / 0.35, 0), 1);

        return this.generateTint(baseColor, normalized);
    }


    showRegionDetails(region) {
        const budget = this.budgetData[this.currentYear]?.[region.id];
        if (!budget) return;

        // Создаем модальное окно с детальной информацией
        this.createRegionModal(region, budget);
    }

    createRegionModal(region, budget) {
        // Удаляем существующее модальное окно
        const existingModal = document.getElementById('region-modal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.id = 'region-modal';
        modal.className = 'region-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${region.name}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="budget-breakdown">
                        <h4>Распределение бюджета (${this.currentYear} год)</h4>
                        <div class="breakdown-chart">
                            ${Object.entries(budget)
                                .filter(([key]) => key !== 'total')
                                .map(([sector, amount]) => `
                                    <div class="breakdown-item">
                                        <span class="sector-name">${this.getSectorName(sector)}</span>
                                        <div class="breakdown-bar">
                                            <div class="bar-fill" style="width: ${(amount / budget.total * 100)}%"></div>
                                        </div>
                                        <span class="sector-amount">${amount} млн руб.</span>
                                    </div>
                                `).join('')}
                        </div>
                    </div>
                    <div class="budget-total">
                        <strong>Общий бюджет: ${budget.total} млн руб.</strong>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Анимация появления
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);

        // Обработчик закрытия
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        });

        // Закрытие по клику вне модального окна
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                setTimeout(() => modal.remove(), 300);
            }
        });
    }

    getSectorName(sector) {
        const names = {
            education: 'Образование',
            healthcare: 'Здравоохранение',
            infrastructure: 'Инфраструктура',
            social: 'Социальная защита',
            other: 'Прочие расходы'
        };
        return names[sector] || sector;
    }

    getSectorBaseColor(sector) {
        const colors = {
            all: '#c9983e',
            education: '#3b82f6',
            healthcare: '#0ea5e9',
            infrastructure: '#f59e0b',
            social: '#ef4444',
            other: '#6b7280'
        };
        return colors[sector] || '#6b7280';
    }

    generateTint(baseColor, intensity = 0.5) {
        const light = this.mixColor(baseColor, '#ffffff', 0.55);
        const dark = this.mixColor(baseColor, '#000000', 0.35);
        const clamped = Math.min(Math.max(intensity, 0), 1);
        return this.mixColor(light, dark, clamped);
    }

    normalizeRange(value, min, max) {
        if (max === min) return 0;
        const normalized = (value - min) / (max - min);
        return Math.min(Math.max(normalized, 0), 1);
    }

    mixColor(color1, color2, amount) {
        const c1 = this.hexToRgb(color1);
        const c2 = this.hexToRgb(color2);
        const ratio = Math.min(Math.max(amount, 0), 1);
        const r = Math.round(c1.r + (c2.r - c1.r) * ratio);
        const g = Math.round(c1.g + (c2.g - c1.g) * ratio);
        const b = Math.round(c1.b + (c2.b - c1.b) * ratio);
        return `rgb(${r}, ${g}, ${b})`;
    }

    hexToRgb(hex) {
        const cleaned = hex.replace('#', '');
        const bigint = parseInt(cleaned, 16);
        return {
            r: (bigint >> 16) & 255,
            g: (bigint >> 8) & 255,
            b: bigint & 255
        };
    }

    setupEventListeners() {
        // Обработчики для элементов управления
        const yearSelect = document.getElementById('budget-year');
        const sectorSelect = document.getElementById('budget-sector');

        if (yearSelect) {
            yearSelect.addEventListener('change', (e) => {
                this.currentYear = e.target.value;
                this.updateBudgetData();
            });
        }

        if (sectorSelect) {
            sectorSelect.addEventListener('change', (e) => {
                this.currentSector = e.target.value;
                this.updateBudgetData();
            });
        }
    }

    updateBudgetData() {
        // Обновляем цвета регионов на карте
        this.updateMapColors();
        
        // Обновляем легенду
        this.updateLegend();
    }

    updateMapColors() {
        // Обновляем цветовое кодирование при изменении фильтра
        const mapImage = document.getElementById('belarus-map-image');
        if (mapImage) {
            this.applyColorFilter(mapImage);
        }

        // Обновляем информацию о бюджете
        const regionInfos = document.querySelectorAll('.region-info');
        regionInfos.forEach(info => {
            const regionId = info.dataset.region;
            const budget = this.budgetData[this.currentYear]?.[regionId];
            if (!budget) return;

            const budgetValue = this.currentSector === 'all' ? budget.total : budget[this.currentSector] || 0;
            const displayValue = this.currentSector === 'all' ? 
                `${(budgetValue / 1000).toFixed(1)} млрд` : 
                `${budgetValue} млн`;
            
            const budgetEl = info.querySelector('.region-budget');
            if (budgetEl) {
                budgetEl.textContent = `${displayValue} руб.`;
            }

            // Обновляем цвет границы
            const regionColor = this.getRegionColor(regionId);
            info.style.borderLeftColor = regionColor;
        });
    }

    updateLegend() {
        const legend = document.querySelector('.legend-scale');
        if (!legend) return;

        const baseColor = this.getSectorBaseColor(this.currentSector);
        const light = this.generateTint(baseColor, 0.2);
        const mid = this.generateTint(baseColor, 0.6);
        const dark = this.generateTint(baseColor, 1);

        if (this.currentSector === 'all') {
            legend.innerHTML = `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${light}"></div>
                    <span>до 1.8 млрд руб.</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: ${mid}"></div>
                    <span>1.8–2.6 млрд руб.</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: ${dark}"></div>
                    <span>более 2.6 млрд руб.</span>
                </div>`;
        } else {
            const sectorName = this.getSectorName(this.currentSector);
            legend.innerHTML = `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${light}"></div>
                    <span>${sectorName}: &lt; 18% бюджета</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: ${mid}"></div>
                    <span>${sectorName}: 18–28%</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color" style="background: ${dark}"></div>
                    <span>${sectorName}: &gt; 28%</span>
                </div>`;
        }
    }
}

// Стили для модального окна и tooltip
const mapStyles = `
    .map-tooltip {
        position: absolute;
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        font-size: 0.875rem;
        pointer-events: none;
        z-index: 1000;
        opacity: 0;
        transition: opacity 0.3s ease;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .region-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2000;
        opacity: 0;
        transition: opacity 0.3s ease;
    }

    .region-modal.active {
        opacity: 1;
    }

    .modal-content {
        background: white;
        border-radius: 16px;
        padding: 2rem;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        transform: scale(0.8);
        transition: transform 0.3s ease;
    }

    .region-modal.active .modal-content {
        transform: scale(1);
    }

    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid #e5e7eb;
    }

    .modal-header h3 {
        margin: 0;
        color: #1f2937;
    }

    .modal-close {
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        color: #6b7280;
        transition: color 0.3s ease;
    }

    .modal-close:hover {
        color: #374151;
    }

    .breakdown-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1rem;
        padding: 0.5rem;
        border-radius: 8px;
        transition: background 0.3s ease;
    }

    .breakdown-item:hover {
        background: #f8fafc;
    }

    .sector-name {
        width: 120px;
        font-size: 0.875rem;
        color: #374151;
    }

    .breakdown-bar {
        flex: 1;
        height: 20px;
        background: #e5e7eb;
        border-radius: 10px;
        overflow: hidden;
    }

    .bar-fill {
        height: 100%;
        background: linear-gradient(90deg, #3b82f6, #10b981);
        border-radius: 10px;
        transition: width 1s ease;
    }

    .sector-amount {
        width: 100px;
        text-align: right;
        font-size: 0.875rem;
        font-weight: 600;
        color: #1f2937;
    }

    .budget-total {
        margin-top: 1.5rem;
        padding-top: 1rem;
        border-top: 1px solid #e5e7eb;
        text-align: center;
        color: #1f2937;
    }
`;

// Добавляем стили в документ
const styleSheet = document.createElement('style');
styleSheet.textContent = mapStyles;
document.head.appendChild(styleSheet);

// Инициализация карты при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.budgetMap = new BudgetMap();
});
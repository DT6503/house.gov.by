// Основной файл с общей функциональностью и анимациями
class LawPlatform {
    constructor() {
        this.currentLaw = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupScrollAnimations();
        this.setupHeaderBehavior();
        this.initializeCounters();
    }

    setupEventListeners() {
        // Навигация
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    this.scrollToSection(target);
                }
            });
        });

        // Фильтрация законопроектов
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterLaws(btn.dataset.filter);
                this.updateFilterButtons(btn);
            });
        });

        // Кнопки анализа
        document.querySelectorAll('.analyze-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const lawId = btn.dataset.law;
                this.loadLawData(lawId);
                this.scrollToSection(document.getElementById('simulator'));
            });
        });

        // Форма обратной связи
        const feedbackForm = document.getElementById('law-feedback-form');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', (e) => this.handleFeedbackSubmit(e));
        }
    }

    setupScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    
                    // Анимация счетчиков в статистике
                    if (entry.target.classList.contains('stats-grid')) {
                        this.animateCounters();
                    }
                    
                    // Анимация карточек законов
                    if (entry.target.classList.contains('law-card')) {
                        this.animateCardAppearance(entry.target);
                    }
                }
            });
        }, observerOptions);

        // Наблюдаем за всеми элементами с анимацией появления
        document.querySelectorAll('.scroll-reveal').forEach(el => {
            observer.observe(el);
        });

        // Наблюдаем за карточками законов
        document.querySelectorAll('.law-card').forEach(card => {
            observer.observe(card);
        });

        // Наблюдаем за статистикой
        const statsGrid = document.querySelector('.stats-grid');
        if (statsGrid) {
            observer.observe(statsGrid);
        }
    }

    setupHeaderBehavior() {
        let lastScrollY = window.scrollY;
        const header = document.querySelector('.main-header');

        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                header.classList.add('scrolled');
                if (window.scrollY > lastScrollY) {
                    header.classList.add('hidden');
                } else {
                    header.classList.remove('hidden');
                }
            } else {
                header.classList.remove('scrolled', 'hidden');
            }
            lastScrollY = window.scrollY;
        });
    }

    filterLaws(filter) {
        const cards = document.querySelectorAll('.law-card');
        
        cards.forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.style.display = 'block';
                // Анимация появления
                setTimeout(() => {
                    card.classList.add('visible');
                }, 100);
            } else {
                card.classList.remove('visible');
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }

    updateFilterButtons(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }

    loadLawData(lawId) {
        // Имитация загрузки данных о законе
        const lawsData = {
            'it-tax': {
                title: 'О налоговых льготах для IT-сектора',
                status: 'Второе чтение',
                description: 'Продление действия Декрета №8 "О развитии цифровой экономики" до 2030 года с сохранением льготного налогообложения для резидентов ПВТ и IT-компаний.',
                initiator: 'Совет Министров РБ',
                date: '15.01.2024',
                sphere: 'Экономика / IT',
                budget: {
                    education: 23,
                    healthcare: 19,
                    infrastructure: 16,
                    social: 17,
                    other: 25
                }
            },
            'family-support': {
                title: 'О поддержке семей с детьми',
                status: 'Принят',
                description: 'Расширение программ поддержки молодых семей и увеличение размера пособий для семей с детьми до 3 лет.',
                initiator: 'Министерство труда и соцзащиты',
                date: '10.02.2024',
                sphere: 'Социальная политика',
                budget: {
                    education: 26,
                    healthcare: 21,
                    infrastructure: 14,
                    social: 20,
                    other: 19
                }
            }
        };

        const law = lawsData[lawId];
        if (law) {
            this.currentLaw = law;
            this.updateLawDisplay(law);
            this.updateBudgetCharts(law.budget);
        }
    }

    updateLawDisplay(law) {
        // Обновляем информацию о законе
        document.getElementById('current-law-title').textContent = law.title;
        document.querySelector('.law-status').textContent = law.status;
        document.querySelector('.law-description p').textContent = law.description;
        
        // Обновляем детали
        const details = document.querySelectorAll('.detail-item');
        details[0].querySelector('.detail-value').textContent = law.initiator;
        details[1].querySelector('.detail-value').textContent = law.date;
        details[2].querySelector('.detail-value').textContent = law.sphere;
    }

    updateBudgetCharts(budgetData) {
        const currentChart = document.querySelector('.budget-chart.current');
        const projectedChart = document.querySelector('.budget-chart.projected');
        
        // Очищаем projected chart
        projectedChart.innerHTML = '';
        
        // Обновляем текущий chart
        Object.keys(budgetData).forEach(sector => {
            const value = budgetData[sector];
            const sectorElement = currentChart.querySelector(`[data-sector="${sector}"]`);
            if (sectorElement) {
                const bar = sectorElement.querySelector('.sector-bar');
                const valueDisplay = sectorElement.querySelector('.sector-value');
                
                // Анимация изменения значений
                this.animateValueChange(valueDisplay, parseInt(valueDisplay.textContent), value, '%');
                
                // Анимация изменения полосы
                setTimeout(() => {
                    bar.style.width = value + '%';
                }, 500);
            }
            
            // Создаем projected chart
            const projectedValue = value + (Math.random() * 4 - 2); // Случайное изменение ±2%
            const projectedItem = this.createBudgetItem(sector, projectedValue);
            projectedChart.appendChild(projectedItem);
        });
    }

    createBudgetItem(sector, value) {
        const item = document.createElement('div');
        item.className = 'chart-item';
        item.setAttribute('data-sector', sector);
        
        const sectorName = this.getSectorName(sector);
        const color = this.getSectorColor(sector);
        
        item.innerHTML = `
            <div class="sector-name">${sectorName}</div>
            <div class="sector-bar" style="background: linear-gradient(90deg, ${color}, ${this.lightenColor(color, 20)}); width: ${value}%"></div>
            <div class="sector-value">${value.toFixed(1)}%</div>
        `;
        
        return item;
    }

    getSectorName(sector) {
        const names = {
            education: 'Образование',
            healthcare: 'Здравоохранение',
            infrastructure: 'Инфраструктура',
            social: 'Соцзащита',
            other: 'Прочее'
        };
        return names[sector] || sector;
    }

    getSectorColor(sector) {
        const colors = {
            education: '#3b82f6',
            healthcare: '#10b981',
            infrastructure: '#f59e0b',
            social: '#ef4444',
            other: '#6b7280'
        };
        return colors[sector] || '#6b7280';
    }

    lightenColor(color, percent) {
        // Упрощенная функция для осветления цвета
        return color; // В реальной реализации нужно преобразовывать HEX/RGB
    }

    animateValueChange(element, start, end, suffix = '') {
        const duration = 1000;
        const startTime = performance.now();
        
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // easing function
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const currentValue = start + (end - start) * easeOutQuart;
            
            element.textContent = Math.round(currentValue) + suffix;
            
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        
        requestAnimationFrame(update);
    }

    animateCardAppearance(card) {
        card.classList.add('visible');
    }

    initializeCounters() {
        // Инициализация счетчиков будет запущена при появлении в viewport
        this.countersInitialized = false;
    }

    animateCounters() {
        if (this.countersInitialized) return;
        
        const counters = document.querySelectorAll('.stat-number');
        const targetValues = {
            'positive-count': 1254,
            'neutral-count': 543,
            'negative-count': 87
        };
        
        counters.forEach(counter => {
            const target = targetValues[counter.id];
            if (target) {
                this.animateCounter(counter, 0, target, 2000);
            }
        });
        
        this.countersInitialized = true;
    }

    animateCounter(element, start, end, duration) {
        let startTimestamp = null;
        
        function step(timestamp) {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            // easing function
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const value = Math.floor(start + (end - start) * easeOutCubic);
            
            element.textContent = value.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        }
        
        requestAnimationFrame(step);
    }

    scrollToSection(element) {
        const headerHeight = document.querySelector('.main-header').offsetHeight;
        const heading = element.querySelector('.section-header h2') ||
            element.querySelector('h2') ||
            element;
        const headingTop = heading.getBoundingClientRect().top + window.scrollY;
        const targetPosition = headingTop - headerHeight - 16;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }

    async handleFeedbackSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitBtn = form.querySelector('.submit-feedback');
        const formData = new FormData(form);
        const impactType = formData.get('impact');
        
        // Проверяем, что выбрано мнение
        if (!impactType) {
            alert('Пожалуйста, выберите, как закон повлияет на вас');
            return;
        }
        
        // Показываем анимацию загрузки
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Отправка...</span><div class="loading-spinner"></div>';
        
        // Имитация отправки на сервер
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Показываем успех
        submitBtn.classList.add('submit-success');
        submitBtn.innerHTML = '<span>Отправлено!</span><div class="submit-arrow">✓</div>';
        
        // Обновляем статистику на основе реального значения из формы
        this.updateFeedbackStats(impactType);
        
        // Сбрасываем форму через 2 секунды
        setTimeout(() => {
            form.reset();
            submitBtn.disabled = false;
            submitBtn.classList.remove('submit-success');
            submitBtn.innerHTML = '<span>Отправить обратную связь</span><div class="submit-arrow">→</div>';
        }, 2000);
    }

    updateFeedbackStats(impactType) {
        // Получаем элементы счетчиков
        const positiveCount = document.getElementById('positive-count');
        const neutralCount = document.getElementById('neutral-count');
        const negativeCount = document.getElementById('negative-count');
        
        const currentPositive = this.extractNumericValue(positiveCount);
        const currentNeutral = this.extractNumericValue(neutralCount);
        const currentNegative = this.extractNumericValue(negativeCount);
        
        // Увеличиваем счетчик в зависимости от выбранного типа отзыва
        if (impactType === 'positive') {
            this.animateCounter(positiveCount, currentPositive, currentPositive + 1, 1000);
        } else if (impactType === 'neutral') {
            this.animateCounter(neutralCount, currentNeutral, currentNeutral + 1, 1000);
        } else if (impactType === 'negative') {
            this.animateCounter(negativeCount, currentNegative, currentNegative + 1, 1000);
        }
    }

    extractNumericValue(element) {
        if (!element) return 0;
        const numericString = element.textContent.replace(/\D/g, '');
        return parseInt(numericString || '0', 10);
    }
}

// Инициализация платформы при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.lawPlatform = new LawPlatform();
    
    // Добавляем классы для анимаций
    document.querySelectorAll('.law-card, .stats-grid, .section-header').forEach(el => {
        el.classList.add('scroll-reveal');
    });
    
    // Инициализируем projected chart при загрузке страницы
    const projectedChart = document.querySelector('.budget-chart.projected');
    const currentChart = document.querySelector('.budget-chart.current');
    
    if (projectedChart && currentChart && projectedChart.children.length === 0) {
        // Создаем начальные данные для projected chart на основе текущего
        const currentItems = currentChart.querySelectorAll('.chart-item');
        currentItems.forEach(item => {
            const sector = item.dataset.sector;
            const currentValue = parseInt(item.dataset.value || item.querySelector('.sector-value').textContent);
            // Небольшое изменение ±2%
            const projectedValue = Math.max(0, Math.min(100, currentValue + (Math.random() * 4 - 2)));
            const projectedItem = window.lawPlatform.createBudgetItem(sector, projectedValue);
            projectedChart.appendChild(projectedItem);
        });
    }
});

// Вспомогательные функции
function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element && window.lawPlatform) {
        window.lawPlatform.scrollToSection(element);
    }
}

// Обработчики для глобальных событий
document.addEventListener('click', (e) => {
    // Обработка кликов по табам
    if (e.target.classList.contains('viz-tab')) {
        const tabId = e.target.dataset.tab;
        switchVizTab(tabId);
    }
});

// Переключение вкладок визуализации
function switchVizTab(tabId) {
    // Убираем активный класс у всех табов и панелей
    document.querySelectorAll('.viz-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.viz-pane').forEach(pane => {
        pane.classList.remove('active');
    });
    
    // Добавляем активный класс выбранному табу и панели
    const activeTab = document.querySelector(`[data-tab="${tabId}"]`);
    const activePane = document.getElementById(`${tabId}-tab`);
    
    if (activeTab && activePane) {
        activeTab.classList.add('active');
        activePane.classList.add('active');
    }
}

// Обработчик для слайдера периода
document.addEventListener('input', (e) => {
    if (e.target.id === 'law-period') {
        updatePeriodDisplay(e.target.value);
    }
});

function updatePeriodDisplay(years) {
    const display = document.getElementById('period-display');
    if (display) {
        const yearsText = getYearsText(parseInt(years));
        display.textContent = `${years} ${yearsText}`;
        
        // Обновляем визуализацию в зависимости от периода
        updateVizForPeriod(years);
    }
}

function getYearsText(years) {
    if (years === 1) return 'год';
    if (years >= 2 && years <= 4) return 'года';
    return 'лет';
}

function updateVizForPeriod(years) {
    // Здесь можно обновить визуализацию в зависимости от выбранного периода
    const multiplier = years / 5; // Базовый период - 5 лет

    document.documentElement.style.setProperty('--law-period-multiplier', multiplier.toFixed(2));

    document.dispatchEvent(new CustomEvent('platform:period-change', {
        detail: { years, multiplier }
    }));
}
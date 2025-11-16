// Аналитика и графики для платформы законов
class Analytics {
    constructor() {
        this.init();
    }

    init() {
        this.setupCharts();
        this.animateOnScroll();
    }

    setupCharts() {
        this.createSupportTrendChart();
        this.createCategoryChart();
    }

    createSupportTrendChart() {
        const canvas = document.getElementById('support-trend-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 60;

        // Данные для графика
        const data = [
            { name: 'IT-льготы', values: [45, 50, 58, 62, 65] },
            { name: 'Семьи', values: [70, 75, 80, 82, 85] },
            { name: 'Зеленая экономика', values: [55, 60, 65, 70, 72] },
            { name: 'МСП', values: [60, 65, 72, 75, 78] },
            { name: 'Защита данных', values: [80, 85, 88, 90, 91] }
        ];

        const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май'];
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

        // Очистка canvas
        ctx.clearRect(0, 0, width, height);

        // Рисуем сетку
        this.drawGrid(ctx, width, height, padding);

        // Рисуем оси
        this.drawAxes(ctx, width, height, padding, months);

        // Рисуем линии данных
        data.forEach((dataset, index) => {
            this.drawLine(ctx, dataset.values, colors[index], width, height, padding, index);
        });

        // Рисуем легенду
        this.drawLegend(ctx, data, colors, width, padding);
    }

    drawGrid(ctx, width, height, padding) {
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;

        // Горизонтальные линии
        for (let i = 0; i <= 10; i++) {
            const y = padding + (i * (height - 2 * padding) / 10);
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }
    }

    drawAxes(ctx, width, height, padding, months) {
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 2;
        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#6b7280';

        // Ось Y (проценты)
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.stroke();

        // Подписи оси Y
        for (let i = 0; i <= 10; i++) {
            const value = i * 10;
            const y = height - padding - (i * (height - 2 * padding) / 10);
            ctx.fillText(value + '%', 10, y + 4);
        }

        // Ось X (месяцы)
        ctx.beginPath();
        ctx.moveTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Подписи оси X
        const stepX = (width - 2 * padding) / (months.length - 1);
        months.forEach((month, index) => {
            const x = padding + (index * stepX);
            ctx.fillText(month, x - 15, height - padding + 20);
        });
    }

    drawLine(ctx, values, color, width, height, padding, index) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();

        const stepX = (width - 2 * padding) / (values.length - 1);
        const maxValue = 100;

        values.forEach((value, i) => {
            const x = padding + (i * stepX);
            const y = height - padding - (value / maxValue) * (height - 2 * padding);

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Рисуем точки
        ctx.fillStyle = color;
        values.forEach((value, i) => {
            const x = padding + (i * stepX);
            const y = height - padding - (value / maxValue) * (height - 2 * padding);
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    drawLegend(ctx, data, colors, width, padding) {
        const legendX = width - padding - 150;
        const legendY = padding + 20;
        const itemHeight = 20;

        ctx.font = '11px sans-serif';

        data.forEach((dataset, index) => {
            const y = legendY + (index * itemHeight);

            // Цвет линии
            ctx.fillStyle = colors[index];
            ctx.fillRect(legendX, y - 8, 15, 3);

            // Название
            ctx.fillStyle = '#374151';
            ctx.fillText(dataset.name, legendX + 20, y);
        });
    }

    createCategoryChart() {
        const canvas = document.getElementById('category-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const { width, height } = canvas;

        // Данные по категориям
        const data = [
            { name: 'Экономика', value: 3, color: '#3b82f6' },
            { name: 'Социальная сфера', value: 3, color: '#10b981' },
            { name: 'Экология', value: 2, color: '#f59e0b' },
            { name: 'Цифровизация', value: 2, color: '#8b5cf6' }
        ];

        const total = data.reduce((sum, item) => sum + item.value, 0);
        let currentAngle = -Math.PI / 2;

        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 60;

        // Рисуем круговую диаграмму
        data.forEach((item, index) => {
            const sliceAngle = (item.value / total) * Math.PI * 2;

            // Рисуем сектор
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = item.color;
            ctx.fill();
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Подпись
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
            const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);

            ctx.fillStyle = 'white';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(item.value.toString(), labelX, labelY);

            // Легенда
            const legendY = 50 + index * 30;
            ctx.fillStyle = item.color;
            ctx.fillRect(30, legendY - 10, 20, 20);

            ctx.fillStyle = '#374151';
            ctx.font = '13px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`${item.name} (${item.value})`, 60, legendY + 5);

            currentAngle += sliceAngle;
        });

        // Центральный текст
        ctx.fillStyle = '#374151';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Всего проектов', centerX, centerY - 10);
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(total.toString(), centerX, centerY + 20);
    }

    animateOnScroll() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    this.animateBars(entry.target);
                }
            });
        }, { threshold: 0.2 });

        const impactBars = document.querySelectorAll('.impact-fill');
        impactBars.forEach(bar => {
            observer.observe(bar.closest('.analytics-card'));
        });
    }

    animateBars(container) {
        const bars = container.querySelectorAll('.impact-fill');
        bars.forEach((bar, index) => {
            const width = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = width;
            }, index * 200);
        });
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.analytics = new Analytics();
});

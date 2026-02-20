class LuckyWheel {
    constructor() {
        this.canvas = document.getElementById('wheel');
        this.ctx = this.canvas.getContext('2d');
        this.spinBtn = document.getElementById('spinBtn');
        this.resultDiv = document.getElementById('result');
        this.prizesList = document.getElementById('prizesList');
        this.addPrizeBtn = document.getElementById('addPrizeBtn');
        this.resetBtn = document.getElementById('resetBtn');

        // 默认奖品
        this.defaultPrizes = [
            { name: '一等奖', color: '#e74c3c' },
            { name: '二等奖', color: '#3498db' },
            { name: '三等奖', color: '#2ecc71' },
            { name: '四等奖', color: '#f39c12' },
            { name: '五等奖', color: '#9b59b6' },
            { name: '六等奖', color: '#1abc9c' },
            { name: '七等奖', color: '#e91e63' },
            { name: '八等奖', color: '#00bcd4' }
        ];

        this.prizes = JSON.parse(localStorage.getItem('luckyWheelPrizes')) || [...this.defaultPrizes];
        this.currentRotation = 0;
        this.isSpinning = false;

        this.init();
    }

    init() {
        this.bindEvents();
        this.drawWheel();
        this.renderPrizesList();
    }

    bindEvents() {
        this.spinBtn.addEventListener('click', () => this.spin());
        this.addPrizeBtn.addEventListener('click', () => this.addPrize());
        this.resetBtn.addEventListener('click', () => this.resetPrizes());
    }

    drawWheel() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 10;
        const sliceAngle = (2 * Math.PI) / this.prizes.length;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制外圈装饰
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius + 8, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#ffd700';
        this.ctx.fill();

        // 绘制每个扇形
        this.prizes.forEach((prize, index) => {
            const startAngle = index * sliceAngle - Math.PI / 2;
            const endAngle = (index + 1) * sliceAngle - Math.PI / 2;

            // 绘制扇形
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            this.ctx.closePath();

            // 渐变填充
            const gradient = this.ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
            gradient.addColorStop(0, this.lightenColor(prize.color, 30));
            gradient.addColorStop(1, prize.color);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // 绘制文字
            this.ctx.save();
            this.ctx.translate(centerX, centerY);
            this.ctx.rotate(startAngle + sliceAngle / 2);
            this.ctx.textAlign = 'right';
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 18px "Segoe UI", sans-serif';
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            this.ctx.shadowBlur = 4;
            this.ctx.fillText(prize.name, radius - 30, 6);
            this.ctx.restore();
        });

        // 绘制中心装饰
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#ffd700';
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();

        // 中心星星
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 24px "Segoe UI", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('★', centerX, centerY);
    }

    spin() {
        if (this.isSpinning) return;

        this.isSpinning = true;
        this.spinBtn.disabled = true;
        this.resultDiv.innerHTML = '';
        this.resultDiv.classList.remove('show');

        // 计算旋转角度（至少转 5 圈 + 随机角度）
        const minSpins = 5;
        const extraRotation = Math.random() * 2 * Math.PI;
        const totalRotation = minSpins * 2 * Math.PI + extraRotation;

        // 目标角度
        const targetRotation = this.currentRotation + totalRotation;

        // 动画开始时间
        const startTime = performance.now();
        const duration = 4000; // 4 秒
        const startRotation = this.currentRotation;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // 缓动函数（ease-out）
            const easeOut = 1 - Math.pow(1 - progress, 4);

            this.currentRotation = startRotation + totalRotation * easeOut;
            this.canvas.style.transform = `rotate(${this.currentRotation}rad)`;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.isSpinning = false;
                this.spinBtn.disabled = false;
                this.showResult();
            }
        };

        requestAnimationFrame(animate);
    }

    showResult() {
        // 计算指针指向的奖品（指针在顶部，需要反向计算）
        const normalizedRotation = this.currentRotation % (2 * Math.PI);
        const sliceAngle = (2 * Math.PI) / this.prizes.length;

        // 指针在顶部（-π/2 位置），计算对应的奖品索引
        let prizeIndex = Math.floor(((2 * Math.PI - normalizedRotation + Math.PI / 2) % (2 * Math.PI)) / sliceAngle);
        prizeIndex = (prizeIndex + this.prizes.length) % this.prizes.length;

        const winner = this.prizes[prizeIndex];

        // 显示结果
        this.resultDiv.innerHTML = `
            <h2>🎊 恭喜你！🎊</h2>
            <p>获得：${winner.name}</p>
        `;
        this.resultDiv.classList.add('show');

        // 播放礼花效果
        this.createConfetti();
    }

    createConfetti() {
        const colors = ['#ffd700', '#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6'];

        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + 'vw';
                confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
                confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
                document.body.appendChild(confetti);

                // 清理
                setTimeout(() => confetti.remove(), 4000);
            }, i * 30);
        }
    }

    renderPrizesList() {
        this.prizesList.innerHTML = this.prizes.map(prize => `
            <div class="prize-item">
                <div class="prize-color" style="background: ${prize.color}"></div>
                <span class="prize-name">${prize.name}</span>
            </div>
        `).join('');
    }

    addPrize() {
        const name = prompt('请输入奖品名称：');
        if (!name || name.trim() === '') return;

        // 生成随机颜色
        const color = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

        this.prizes.push({ name: name.trim(), color });
        this.savePrizes();
        this.drawWheel();
        this.renderPrizesList();
    }

    resetPrizes() {
        if (confirm('确定要重置为默认奖品吗？')) {
            this.prizes = [...this.defaultPrizes];
            this.savePrizes();
            this.drawWheel();
            this.renderPrizesList();
        }
    }

    savePrizes() {
        localStorage.setItem('luckyWheelPrizes', JSON.stringify(this.prizes));
    }

    lightenColor(color, percent) {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new LuckyWheel();
});

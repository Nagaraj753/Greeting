const nameInput = document.getElementById('name-input');
const greetBtn = document.getElementById('greet-btn');
const greetingDisplay = document.getElementById('greeting-display');
const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d');

let animationId = null;
let particles = [];
let animationType = '';

// Resize canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const colors = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

class Particle {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.color = colors[Math.floor(Math.random() * colors.length)];

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 2;

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.radius = Math.random() * 4 + 2;
        this.opacity = 1;
        this.gravity = 0.15;
        this.life = 100;

        if (type === 'confetti') {
            this.vx = (Math.random() - 0.5) * 10;
            this.vy = Math.random() * -15 - 5;
            this.w = Math.random() * 10 + 5;
            this.h = Math.random() * 10 + 5;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 10;
        } else if (type === 'popper') {
            const spread = Math.PI / 2;
            const dir = Math.random() > 0.5 ? -Math.PI / 4 : -Math.PI * 3 / 4;
            const finalAngle = dir + (Math.random() - 0.5) * spread;
            const pSpeed = Math.random() * 15 + 10;
            this.vx = Math.cos(finalAngle) * pSpeed;
            this.vy = Math.sin(finalAngle) * pSpeed;
        } else if (type === 'burst') {
            this.vx *= 1.5;
            this.vy *= 1.5;
            this.gravity = 0.05;
            this.radius = Math.random() * 6 + 2;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.type === 'confetti') {
            this.vy += this.gravity;
            this.rotation += this.rotationSpeed;
        } else if (this.type === 'popper') {
            this.vy += this.gravity;
        } else {
            this.vy += this.gravity;
            this.radius *= 0.98;
        }

        this.life--;
        this.opacity = this.life / 100;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;

        if (this.type === 'confetti') {
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
        } else if (this.type === 'burst') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            // Glow effect
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

function startAnimation(type) {
    cancelAnimationFrame(animationId);
    particles = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    if (type === 'confetti') {
        const count = 150;
        for (let i = 0; i < count; i++) {
            particles.push(new Particle(Math.random() * canvas.width, canvas.height + 20, 'confetti'));
        }
    } else if (type === 'popper') {
        const count = 100;
        // Launch from bottom corners
        for (let i = 0; i < count / 2; i++) {
            particles.push(new Particle(0, canvas.height, 'popper'));
            particles.push(new Particle(canvas.width, canvas.height, 'popper'));
        }
    } else if (type === 'burst') {
        const count = 200;
        for (let i = 0; i < count; i++) {
            particles.push(new Particle(centerX, centerY, 'burst'));
        }
    }

    animate();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter(p => p.life > 0);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    if (particles.length > 0) {
        animationId = requestAnimationFrame(animate);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

greetBtn.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if (name === '') {
        nameInput.focus();
        nameInput.style.borderColor = '#ef4444';
        setTimeout(() => nameInput.style.borderColor = '', 1000);
        return;
    }

    // Update greeting
    greetingDisplay.textContent = `Hello ${name}!`;
    greetingDisplay.classList.remove('visible');

    // Force reflow
    void greetingDisplay.offsetWidth;

    greetingDisplay.classList.add('visible');

    // Trigger random animation
    const types = ['confetti', 'popper', 'burst'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    startAnimation(randomType);
});

// Allow Enter key to trigger
nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        greetBtn.click();
    }
});

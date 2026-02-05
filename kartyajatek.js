// ===== JÁTÉK ÁLLAPOT VÁLTOZÓK =====
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let clicks = 0;
let errors = 0;
let timer = 0;
let timerInterval = null;
let canClick = true;

// ===== KÁRTYÁK ADATAI =====
const cardValues = [
    { id: 1, alt: '1' },
    { id: 2, alt: '2' },
    { id: 3, alt: '3' },
    { id: 4, alt: '4' },
    { id: 5, alt: '5' },
    { id: 6, alt: '6' },
    { id: 7, alt: '7' },
    { id: 8, alt: '8' }
];

// ===== KONFETTI RENDSZER =====
class ConfettiParticle {
    constructor(canvas) {
        this.canvas = canvas;
        this.x = Math.random() * canvas.width;
        this.y = -10;
        this.size = Math.random() * 8 + 5;
        this.speedY = Math.random() * 3 + 2;
        this.speedX = Math.random() * 4 - 2;
        this.color = this.randomColor();
        this.rotation = Math.random() * 360;
        this.rotationSpeed = Math.random() * 10 - 5;
    }
    
    randomColor() {
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.rotation += this.rotationSpeed;
        this.speedY += 0.1;
        
        if (this.y > this.canvas.height) {
            return false;
        }
        return true;
    }
    
    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

let confettiParticles = [];
let confettiAnimationId = null;

function startConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    confettiParticles = [];
    
    for (let i = 0; i < 150; i++) {
        confettiParticles.push(new ConfettiParticle(canvas));
    }
    
    function animateConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        confettiParticles = confettiParticles.filter(particle => {
            const isActive = particle.update();
            particle.draw(ctx);
            return isActive;
        });
        
        if (confettiParticles.length > 0) {
            confettiAnimationId = requestAnimationFrame(animateConfetti);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            confettiAnimationId = null;
        }
    }
    
    animateConfetti();
}

function stopConfetti() {
    if (confettiAnimationId) {
        cancelAnimationFrame(confettiAnimationId);
        confettiAnimationId = null;
    }
    confettiParticles = [];
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

window.addEventListener('resize', () => {
    const canvas = document.getElementById('confetti-canvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// ===== JÁTÉK INICIALIZÁLÁSA =====
function initGame() {
    stopConfetti();
    
    matchedPairs = 0;
    clicks = 0;
    errors = 0;
    timer = 0;
    flippedCards = [];
    canClick = true;
    
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    updateStats();
    
    cards = [...cardValues, ...cardValues]
        .map((card, index) => ({ ...card, uniqueId: index }))
        .sort(() => Math.random() - 0.5);
    
    renderBoard();
    startTimer();
    
    document.getElementById('game-over').classList.add('hidden');
}

// ===== JÁTÉKTÁBLA KIRAJZOLÁSA =====
function renderBoard() {
    const gameBoard = document.getElementById('game-board');
    gameBoard.innerHTML = '';
    
    cards.forEach(card => {
        const cardContainer = document.createElement('div');
        cardContainer.className = 'card-container';
        cardContainer.dataset.id = card.id;
        cardContainer.dataset.uniqueId = card.uniqueId;
        
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        
        const cardBack = document.createElement('div');
        cardBack.className = 'card-back';
        
        const cardFront = document.createElement('div');
        cardFront.className = 'card-front';
        cardFront.textContent = card.alt;
        
        cardElement.appendChild(cardBack);
        cardElement.appendChild(cardFront);
        cardContainer.appendChild(cardElement);
        
        cardContainer.addEventListener('click', () => handleCardClick(cardContainer));
        
        gameBoard.appendChild(cardContainer);
    });
}

// ===== KÁRTYA KATTINTÁS KEZELÉSE =====
function handleCardClick(cardContainer) {
    if (!canClick) return;
    if (cardContainer.classList.contains('flipped')) return;
    if (cardContainer.classList.contains('matched')) return;
    if (flippedCards.length >= 2) return;
    
    cardContainer.classList.add('flipped');
    flippedCards.push(cardContainer);
    
    clicks++;
    updateStats();
    
    if (flippedCards.length === 2) {
        canClick = false;
        setTimeout(checkMatch, 1000);
    }
}

// ===== KÁRTYÁK EGYEZÉSÉNEK ELLENŐRZÉSE =====
function checkMatch() {
    const [card1, card2] = flippedCards;
    
    if (card1.dataset.id === card2.dataset.id) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        
        if (matchedPairs === cardValues.length) {
            setTimeout(endGame, 600);
        }
    } else {
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        errors++;
        updateStats();
    }
    
    flippedCards = [];
    canClick = true;
}

// ===== IDŐZÍTŐ INDÍTÁSA =====
function startTimer() {
    timerInterval = setInterval(() => {
        timer++;
        updateStats();
    }, 1000);
}

// ===== STATISZTIKÁK FRISSÍTÉSE =====
function updateStats() {
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    document.getElementById('timer').textContent = 
        `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    document.getElementById('clicks').textContent = clicks;
    document.getElementById('errors').textContent = errors;
}

// ===== JÁTÉK VÉGE =====
function endGame() {
    clearInterval(timerInterval);
    
    startConfetti();
    
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    document.getElementById('final-time').textContent = 
        `${minutes}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('final-clicks').textContent = clicks;
    document.getElementById('final-errors').textContent = errors;
    
    setTimeout(() => {
        document.getElementById('game-over').classList.remove('hidden');
    }, 1500);
}

// ===== ESEMÉNYKEZELŐK =====
document.getElementById('restart-btn').addEventListener('click', initGame);

// ===== JÁTÉK INDÍTÁSA =====
initGame();

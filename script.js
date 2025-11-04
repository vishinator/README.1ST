// Retro Gaming Website JavaScript
// Mobile-friendly interactive features with 2000s nostalgia

class RetroGamingWebsite {
    constructor() {
        this.init();
        this.setupEventListeners();
        this.initializeGames();
        this.createRetroEffects();
    }

    init() {
        // Initialize audio context for retro sounds
        this.audioContext = null;
        this.sounds = {};
        
        // Navigation state
        this.navOpen = false;
        
        // Game states
        this.snakeGame = null;
        this.memoryGame = null;
        
        console.log('🎮 RetroGamer Central initialized!');
    }

    setupEventListeners() {
        // Navigation toggle
        const navToggle = document.getElementById('nav-toggle');
        const nav = document.getElementById('nav');
        
        if (navToggle) {
            navToggle.addEventListener('click', () => this.toggleNavigation());
        }

        // Smooth scrolling for navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });

        // Hero buttons
        const startJourneyBtn = document.getElementById('start-journey');
        const playSoundBtn = document.getElementById('play-sound');
        
        if (startJourneyBtn) {
            startJourneyBtn.addEventListener('click', () => this.startJourney());
        }
        
        if (playSoundBtn) {
            playSoundBtn.addEventListener('click', () => this.playRetroSound());
        }

        // Newsletter form
        const newsletterForm = document.getElementById('newsletter-form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => this.handleNewsletterSubmit(e));
        }

        // Game controls
        const snakeStartBtn = document.getElementById('snake-start');
        const memoryStartBtn = document.getElementById('memory-start');
        
        if (snakeStartBtn) {
            snakeStartBtn.addEventListener('click', () => this.startSnakeGame());
        }
        
        if (memoryStartBtn) {
            memoryStartBtn.addEventListener('click', () => this.startMemoryGame());
        }

        // Keyboard controls for games
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // Intersection Observer for scroll animations
        this.setupScrollAnimations();

        // Touch events for mobile
        this.setupTouchEvents();
    }

    toggleNavigation() {
        const nav = document.getElementById('nav');
        const navToggle = document.getElementById('nav-toggle');
        
        this.navOpen = !this.navOpen;
        
        if (this.navOpen) {
            nav.classList.add('active');
            navToggle.classList.add('active');
        } else {
            nav.classList.remove('active');
            navToggle.classList.remove('active');
        }
    }

    handleNavClick(e) {
        const href = e.target.getAttribute('href');
        
        if (href && href.startsWith('#')) {
            e.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                // Close mobile nav
                if (this.navOpen) {
                    this.toggleNavigation();
                }
                
                // Smooth scroll
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Update active nav link
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                });
                e.target.classList.add('active');
            }
        }
    }

    startJourney() {
        this.playRetroSound('powerup');
        
        // Scroll to games section with a retro effect
        const gamesSection = document.getElementById('games');
        if (gamesSection) {
            // Add a brief flash effect
            document.body.style.background = 'rgba(0, 255, 65, 0.1)';
            setTimeout(() => {
                document.body.style.background = '';
                gamesSection.scrollIntoView({ behavior: 'smooth' });
            }, 200);
        }
    }

    async playRetroSound(type = 'beep') {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }

            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Different retro sound types
            switch (type) {
                case 'beep':
                    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
                    break;
                case 'powerup':
                    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.3);
                    break;
                case 'coin':
                    oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);
                    oscillator.frequency.setValueAtTime(1500, this.audioContext.currentTime + 0.1);
                    break;
                case 'gameover':
                    oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
                    oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5);
                    break;
            }
            
            gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
            
        } catch (error) {
            console.log('Audio not supported or blocked');
        }
    }

    handleNewsletterSubmit(e) {
        e.preventDefault();
        const email = e.target.querySelector('input[type="email"]').value;
        
        if (email) {
            this.playRetroSound('coin');
            
            // Show success message with retro styling
            const button = e.target.querySelector('button');
            const originalText = button.textContent;
            
            button.textContent = 'JOINED!';
            button.style.background = 'var(--primary-neon)';
            button.style.color = 'var(--dark-bg)';
            
            setTimeout(() => {
                button.textContent = originalText;
                button.style.background = '';
                button.style.color = '';
                e.target.reset();
            }, 2000);
        }
    }

    initializeGames() {
        this.initSnakeGame();
        this.initMemoryGame();
    }

    initSnakeGame() {
        const canvas = document.getElementById('snake-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const gridSize = 15;
        const tileCount = canvas.width / gridSize;
        
        this.snakeGame = {
            canvas,
            ctx,
            gridSize,
            tileCount,
            snake: [{ x: 10, y: 10 }],
            food: { x: 15, y: 15 },
            dx: 0,
            dy: 0,
            score: 0,
            running: false,
            gameLoop: null
        };
        
        this.drawSnakeGame();
    }

    startSnakeGame() {
        if (!this.snakeGame) return;
        
        const game = this.snakeGame;
        
        if (game.running) {
            // Reset game
            clearInterval(game.gameLoop);
            game.running = false;
        }
        
        // Reset game state
        game.snake = [{ x: 10, y: 10 }];
        game.food = this.generateSnakeFood();
        game.dx = 0;
        game.dy = 0;
        game.score = 0;
        game.running = true;
        
        this.playRetroSound('powerup');
        
        // Start game loop
        game.gameLoop = setInterval(() => {
            this.updateSnakeGame();
            this.drawSnakeGame();
        }, 150);
        
        // Update button text
        const button = document.getElementById('snake-start');
        if (button) {
            button.textContent = 'Reset Game';
        }
    }

    updateSnakeGame() {
        const game = this.snakeGame;
        if (!game.running) return;
        
        // Move snake head
        const head = { x: game.snake[0].x + game.dx, y: game.snake[0].y + game.dy };
        
        // Check wall collision
        if (head.x < 0 || head.x >= game.tileCount || head.y < 0 || head.y >= game.tileCount) {
            this.endSnakeGame();
            return;
        }
        
        // Check self collision
        if (game.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            this.endSnakeGame();
            return;
        }
        
        game.snake.unshift(head);
        
        // Check food collision
        if (head.x === game.food.x && head.y === game.food.y) {
            game.score += 10;
            game.food = this.generateSnakeFood();
            this.playRetroSound('coin');
        } else {
            game.snake.pop();
        }
    }

    drawSnakeGame() {
        const game = this.snakeGame;
        const { ctx, canvas, gridSize, snake, food } = game;
        
        // Clear canvas
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw snake
        ctx.fillStyle = '#00ff41';
        ctx.shadowColor = '#00ff41';
        ctx.shadowBlur = 10;
        
        snake.forEach((segment, index) => {
            if (index === 0) {
                // Snake head - brighter
                ctx.fillStyle = '#00ff41';
            } else {
                // Snake body - dimmer
                ctx.fillStyle = '#00cc33';
            }
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        });
        
        // Draw food
        ctx.fillStyle = '#ff0080';
        ctx.shadowColor = '#ff0080';
        ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
        
        // Reset shadow
        ctx.shadowBlur = 0;
        
        // Draw score
        ctx.fillStyle = '#00ff41';
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillText(`Score: ${game.score}`, 10, 20);
    }

    generateSnakeFood() {
        const game = this.snakeGame;
        let food;
        
        do {
            food = {
                x: Math.floor(Math.random() * game.tileCount),
                y: Math.floor(Math.random() * game.tileCount)
            };
        } while (game.snake.some(segment => segment.x === food.x && segment.y === food.y));
        
        return food;
    }

    endSnakeGame() {
        const game = this.snakeGame;
        game.running = false;
        clearInterval(game.gameLoop);
        
        this.playRetroSound('gameover');
        
        // Update button text
        const button = document.getElementById('snake-start');
        if (button) {
            button.textContent = 'Start Game';
        }
        
        // Draw game over screen
        const { ctx, canvas } = game;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#ff0080';
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
        
        ctx.fillStyle = '#00ff41';
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.fillText(`Final Score: ${game.score}`, canvas.width / 2, canvas.height / 2 + 10);
        
        ctx.textAlign = 'left';
    }

    initMemoryGame() {
        const grid = document.getElementById('memory-grid');
        if (!grid) return;
        
        this.memoryGame = {
            grid,
            cells: [],
            sequence: [],
            playerSequence: [],
            score: 0,
            level: 1,
            isPlaying: false,
            showingSequence: false
        };
        
        // Create grid cells
        for (let i = 0; i < 16; i++) {
            const cell = document.createElement('div');
            cell.className = 'memory-cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.handleMemoryCellClick(i));
            grid.appendChild(cell);
            this.memoryGame.cells.push(cell);
        }
    }

    startMemoryGame() {
        if (!this.memoryGame) return;
        
        const game = this.memoryGame;
        
        // Reset game state
        game.sequence = [];
        game.playerSequence = [];
        game.score = 0;
        game.level = 1;
        game.isPlaying = true;
        game.showingSequence = false;
        
        // Clear all cells
        game.cells.forEach(cell => {
            cell.classList.remove('active', 'revealed');
        });
        
        this.playRetroSound('powerup');
        this.updateMemoryScore();
        this.nextMemoryLevel();
    }

    nextMemoryLevel() {
        const game = this.memoryGame;
        
        // Add new random cell to sequence
        const randomIndex = Math.floor(Math.random() * 16);
        game.sequence.push(randomIndex);
        game.playerSequence = [];
        
        // Show sequence to player
        this.showMemorySequence();
    }

    async showMemorySequence() {
        const game = this.memoryGame;
        game.showingSequence = true;
        
        for (let i = 0; i < game.sequence.length; i++) {
            await this.wait(600);
            
            const cellIndex = game.sequence[i];
            const cell = game.cells[cellIndex];
            
            cell.classList.add('active');
            this.playRetroSound('beep');
            
            await this.wait(400);
            cell.classList.remove('active');
        }
        
        game.showingSequence = false;
    }

    handleMemoryCellClick(index) {
        const game = this.memoryGame;
        
        if (!game.isPlaying || game.showingSequence) return;
        
        game.playerSequence.push(index);
        
        // Visual feedback
        const cell = game.cells[index];
        cell.classList.add('revealed');
        this.playRetroSound('coin');
        
        setTimeout(() => {
            cell.classList.remove('revealed');
        }, 200);
        
        // Check if player sequence matches
        const currentStep = game.playerSequence.length - 1;
        
        if (game.playerSequence[currentStep] !== game.sequence[currentStep]) {
            // Wrong sequence
            this.endMemoryGame();
            return;
        }
        
        // Check if sequence is complete
        if (game.playerSequence.length === game.sequence.length) {
            game.score += game.level * 10;
            game.level++;
            this.updateMemoryScore();
            
            setTimeout(() => {
                this.nextMemoryLevel();
            }, 1000);
        }
    }

    endMemoryGame() {
        const game = this.memoryGame;
        game.isPlaying = false;
        
        this.playRetroSound('gameover');
        
        // Flash all cells red
        game.cells.forEach(cell => {
            cell.style.background = '#ff0080';
            cell.style.boxShadow = '0 0 10px #ff0080';
        });
        
        setTimeout(() => {
            game.cells.forEach(cell => {
                cell.style.background = '';
                cell.style.boxShadow = '';
            });
        }, 1000);
    }

    updateMemoryScore() {
        const scoreElement = document.getElementById('memory-score');
        if (scoreElement && this.memoryGame) {
            scoreElement.textContent = this.memoryGame.score;
        }
    }

    handleKeyPress(e) {
        // Snake game controls
        if (this.snakeGame && this.snakeGame.running) {
            switch (e.key) {
                case 'ArrowUp':
                    if (this.snakeGame.dy === 0) {
                        this.snakeGame.dx = 0;
                        this.snakeGame.dy = -1;
                    }
                    e.preventDefault();
                    break;
                case 'ArrowDown':
                    if (this.snakeGame.dy === 0) {
                        this.snakeGame.dx = 0;
                        this.snakeGame.dy = 1;
                    }
                    e.preventDefault();
                    break;
                case 'ArrowLeft':
                    if (this.snakeGame.dx === 0) {
                        this.snakeGame.dx = -1;
                        this.snakeGame.dy = 0;
                    }
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                    if (this.snakeGame.dx === 0) {
                        this.snakeGame.dx = 1;
                        this.snakeGame.dy = 0;
                    }
                    e.preventDefault();
                    break;
            }
        }
        
        // Close mobile nav with Escape
        if (e.key === 'Escape' && this.navOpen) {
            this.toggleNavigation();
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
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);
        
        // Observe elements for scroll animations
        document.querySelectorAll('.game-card, .review-card, .mini-game, .stat-item').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    setupTouchEvents() {
        // Touch controls for Snake game
        const canvas = document.getElementById('snake-canvas');
        if (canvas) {
            let touchStartX = 0;
            let touchStartY = 0;
            
            canvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                touchStartX = touch.clientX;
                touchStartY = touch.clientY;
            });
            
            canvas.addEventListener('touchend', (e) => {
                e.preventDefault();
                if (!this.snakeGame || !this.snakeGame.running) return;
                
                const touch = e.changedTouches[0];
                const deltaX = touch.clientX - touchStartX;
                const deltaY = touch.clientY - touchStartY;
                
                const minSwipeDistance = 30;
                
                if (Math.abs(deltaX) > Math.abs(deltaY)) {
                    // Horizontal swipe
                    if (Math.abs(deltaX) > minSwipeDistance) {
                        if (deltaX > 0 && this.snakeGame.dx === 0) {
                            // Swipe right
                            this.snakeGame.dx = 1;
                            this.snakeGame.dy = 0;
                        } else if (deltaX < 0 && this.snakeGame.dx === 0) {
                            // Swipe left
                            this.snakeGame.dx = -1;
                            this.snakeGame.dy = 0;
                        }
                    }
                } else {
                    // Vertical swipe
                    if (Math.abs(deltaY) > minSwipeDistance) {
                        if (deltaY > 0 && this.snakeGame.dy === 0) {
                            // Swipe down
                            this.snakeGame.dx = 0;
                            this.snakeGame.dy = 1;
                        } else if (deltaY < 0 && this.snakeGame.dy === 0) {
                            // Swipe up
                            this.snakeGame.dx = 0;
                            this.snakeGame.dy = -1;
                        }
                    }
                }
            });
        }
    }

    createRetroEffects() {
        // Add random glitch effects
        setInterval(() => {
            if (Math.random() < 0.1) { // 10% chance every interval
                this.createGlitchEffect();
            }
        }, 5000);
        
        // Add floating particles
        this.createFloatingParticles();
        
        // Update stats with animation
        this.animateStats();
    }

    createGlitchEffect() {
        const elements = document.querySelectorAll('.retro-glow, .section-title');
        const randomElement = elements[Math.floor(Math.random() * elements.length)];
        
        if (randomElement) {
            randomElement.style.textShadow = '2px 0 #ff0080, -2px 0 #00ff41';
            randomElement.style.transform = 'translateX(2px)';
            
            setTimeout(() => {
                randomElement.style.textShadow = '';
                randomElement.style.transform = '';
            }, 100);
        }
    }

    createFloatingParticles() {
        const particleContainer = document.createElement('div');
        particleContainer.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
        `;
        document.body.appendChild(particleContainer);
        
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                this.createParticle(particleContainer);
            }, i * 500);
        }
    }

    createParticle(container) {
        const particle = document.createElement('div');
        const size = Math.random() * 4 + 2;
        const color = ['#00ff41', '#ff0080', '#0080ff'][Math.floor(Math.random() * 3)];
        
        particle.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            border-radius: 50%;
            box-shadow: 0 0 10px ${color};
            left: ${Math.random() * 100}%;
            top: 100%;
            opacity: 0.7;
        `;
        
        container.appendChild(particle);
        
        // Animate particle
        const duration = Math.random() * 10000 + 5000;
        const drift = (Math.random() - 0.5) * 200;
        
        particle.animate([
            { transform: `translateY(0) translateX(0)`, opacity: 0.7 },
            { transform: `translateY(-100vh) translateX(${drift}px)`, opacity: 0 }
        ], {
            duration: duration,
            easing: 'linear'
        }).onfinish = () => {
            particle.remove();
            // Create new particle
            setTimeout(() => this.createParticle(container), Math.random() * 2000);
        };
    }

    animateStats() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const target = parseInt(entry.target.textContent.replace(/,/g, ''));
                    this.animateNumber(entry.target, 0, target, 2000);
                    observer.unobserve(entry.target);
                }
            });
        });
        
        statNumbers.forEach(stat => observer.observe(stat));
    }

    animateNumber(element, start, end, duration) {
        const startTime = performance.now();
        
        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const current = Math.floor(start + (end - start) * this.easeOutQuart(progress));
            element.textContent = current.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };
        
        requestAnimationFrame(updateNumber);
    }

    easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
    }

    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the website when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RetroGamingWebsite();
});

// Add some console easter eggs
console.log(`
🎮 RETROGAMER CENTRAL 🎮
========================
Welcome to the matrix, gamer!

Try these console commands:
- playSound('powerup')
- playSound('coin')
- playSound('gameover')
- startGlitch()

Built with nostalgia and JavaScript ❤️
`);

// Expose some functions to console for fun
window.playSound = (type) => {
    if (window.retroSite) {
        window.retroSite.playRetroSound(type);
    }
};

window.startGlitch = () => {
    if (window.retroSite) {
        for (let i = 0; i < 10; i++) {
            setTimeout(() => window.retroSite.createGlitchEffect(), i * 100);
        }
    }
};

// Store reference for console access
document.addEventListener('DOMContentLoaded', () => {
    window.retroSite = new RetroGamingWebsite();
});
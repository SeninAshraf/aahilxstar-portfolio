/* ==========================================================================
   Aahilxstar Portfolio Logic & Interactive Elements
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMobileNav();
    initStatsCounter();
    initVideoTabs();
    initStarGame();
    initDownloads();
    initContactForm();
});

/* ==========================================================================
   1. Navigation and Header States
   ========================================================================== */
function initNavigation() {
    const navbar = document.querySelector('.navbar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');

    // Add border shadow on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Highlight navigation link on active section
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 150)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

/* ==========================================================================
   2. Mobile Hamburger Toggle Menu
   ========================================================================== */
function initMobileNav() {
    const toggle = document.querySelector('.mobile-toggle');
    const nav = document.querySelector('.nav-links');
    const navbar = document.querySelector('.navbar');
    const links = document.querySelectorAll('.nav-links a');

    toggle.addEventListener('click', () => {
        nav.classList.toggle('active');
        navbar.classList.toggle('mobile-active');
    });

    // Close mobile nav when clicking a link
    links.forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
            navbar.classList.remove('mobile-active');
        });
    });
}

/* ==========================================================================
   3. Bouncy Stats Counters Animation (IntersectionObserver)
   ========================================================================== */
function initStatsCounter() {
    const statsSection = document.querySelector('#stats');
    const cards = document.querySelectorAll('.stat-card');
    
    if (!statsSection) return;

    const options = {
        root: null,
        threshold: 0.1,
        rootMargin: '0px'
    };

    let animated = false;

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                cards.forEach(card => {
                    const counterSpan = card.querySelector('.counter');
                    const target = parseInt(card.getAttribute('data-target'), 10);
                    animateNumber(counterSpan, target);
                });
                observer.unobserve(entry.target);
            }
        });
    }, options);

    observer.observe(statsSection);

    function animateNumber(element, target) {
        let start = 0;
        // Adjust duration based on target magnitude
        const duration = 2000; 
        const startTime = performance.now();

        function update(currentTime) {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            
            // Ease out cubic for a nice slowing-down effect
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const currentVal = Math.floor(easeProgress * target);

            // Format number with commas for readability (e.g. 15,000,000)
            element.textContent = currentVal.toLocaleString('en-US');

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = target.toLocaleString('en-US');
            }
        }

        requestAnimationFrame(update);
    }
}

/* ==========================================================================
   4. Video Grid Filter Tabs
   ========================================================================== */
function initVideoTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const cards = document.querySelectorAll('.video-card');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const category = tab.getAttribute('data-category');

            cards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');
                
                // Add scale out animation class
                card.style.transform = 'scale(0.85)';
                card.style.opacity = '0';
                
                setTimeout(() => {
                    if (category === 'all' || cardCategory === category) {
                        card.classList.remove('hidden');
                        setTimeout(() => {
                            card.style.transform = 'scale(1)';
                            card.style.opacity = '1';
                        }, 50);
                    } else {
                        card.classList.add('hidden');
                    }
                }, 200);
            });
        });
    });
}

/* ==========================================================================
   5. Star Catching Arcade Mini-Game (HTML5 Canvas & Web Audio API)
   ========================================================================== */
function initStarGame() {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const scoreVal = document.getElementById('game-score');
    const highScoreVal = document.getElementById('game-highscore');
    const levelVal = document.getElementById('game-level');
    const startOverlay = document.getElementById('game-overlay');
    const btnStart = document.getElementById('btn-start-game');

    // Load player avatar image
    const playerImg = new Image();
    playerImg.src = 'assets/avatar.jpg';

    // High Score Init
    let highScore = localStorage.getItem('starSquadHighScore') || 0;
    highScoreVal.textContent = highScore;

    // Audio Synth Setup (Web Audio API)
    let audioCtx = null;

    function playSound(type) {
        try {
            // Lazy load audio context on user action (browser security policy)
            if (!audioCtx) {
                audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            const now = audioCtx.currentTime;

            if (type === 'start') {
                // Happy chirp
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(260, now);
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
                osc.start(now);
                osc.stop(now + 0.35);
            } else if (type === 'score') {
                // Classic arcade chime
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523.25, now); // C5
                osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
                osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
                osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
                osc.start(now);
                osc.stop(now + 0.45);
            } else if (type === 'hit') {
                // Exploding game-over sound
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(180, now);
                osc.frequency.linearRampToValueAtTime(40, now + 0.6);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
                
                // Add noise band for crunchiness
                const bufferSize = audioCtx.sampleRate * 0.4;
                const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < bufferSize; i++) {
                    data[i] = Math.random() * 2 - 1;
                }
                const noise = audioCtx.createBufferSource();
                noise.buffer = buffer;
                const noiseFilter = audioCtx.createBiquadFilter();
                noiseFilter.type = 'lowpass';
                noiseFilter.frequency.value = 400;
                
                const noiseGain = audioCtx.createGain();
                noiseGain.gain.setValueAtTime(0.15, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
                
                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(audioCtx.destination);
                
                osc.start(now);
                osc.stop(now + 0.65);
                noise.start(now);
                noise.stop(now + 0.45);
            }
        } catch (e) {
            console.warn("Web Audio API disabled or blocked:", e);
        }
    }

    // Game Variables
    let isPlaying = false;
    let score = 0;
    let level = 1;
    let baseSpeed = 2.5;
    
    // Entities
    let player = {
        x: canvas.width / 2,
        y: canvas.height - 55,
        width: 60,
        height: 60,
        targetX: canvas.width / 2
    };

    let items = [];
    let particles = [];
    let gameLoopId = null;

    // Track cursor/touch coordinates
    function getMousePos(evt) {
        const rect = canvas.getBoundingClientRect();
        const root = document.documentElement;
        
        // Account for scaling when canvas style is responsive (width: 100%)
        const scaleX = canvas.width / rect.width;
        
        let clientX = 0;
        if (evt.touches && evt.touches.length > 0) {
            clientX = evt.touches[0].clientX;
        } else {
            clientX = evt.clientX;
        }
        
        return (clientX - rect.left) * scaleX;
    }

    canvas.addEventListener('mousemove', (e) => {
        if (!isPlaying) return;
        player.targetX = getMousePos(e);
    });

    canvas.addEventListener('touchmove', (e) => {
        if (!isPlaying) return;
        e.preventDefault(); // Stop scrolling while playing
        player.targetX = getMousePos(e);
    }, { passive: false });

    // Click handler to launch game
    btnStart.addEventListener('click', startGame);

    function startGame() {
        playSound('start');
        startOverlay.classList.add('hidden');
        isPlaying = true;
        score = 0;
        level = 1;
        baseSpeed = 2.5;
        items = [];
        particles = [];
        player.x = canvas.width / 2;
        player.targetX = canvas.width / 2;
        scoreVal.textContent = '0';
        levelVal.textContent = '1';

        // Loop startup
        if (gameLoopId) cancelAnimationFrame(gameLoopId);
        tick();
    }

    function spawnItem() {
        const isHazard = Math.random() < 0.35; // 35% chance to spawn cosmic rock
        const size = isHazard ? 24 + Math.random() * 12 : 25; // Rocks have random sizing
        
        items.push({
            x: Math.random() * (canvas.width - size),
            y: -size,
            size: size,
            speed: baseSpeed + Math.random() * 2.5,
            isHazard: isHazard,
            emoji: isHazard ? '☄️' : '⭐',
            rotation: 0,
            rotationSpeed: (Math.random() - 0.5) * 0.05
        });
    }

    function createExplosion(x, y, colorCount, colorArray) {
        for (let i = 0; i < colorCount; i++) {
            particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6 - 2,
                radius: 2 + Math.random() * 3,
                color: colorArray[Math.floor(Math.random() * colorArray.length)],
                alpha: 1,
                decay: 0.02 + Math.random() * 0.02
            });
        }
    }

    function gameOver() {
        playSound('hit');
        isPlaying = false;
        
        // Save high score
        if (score > highScore) {
            highScore = score;
            localStorage.setItem('starSquadHighScore', highScore);
            highScoreVal.textContent = highScore;
        }

        // Overlay Game Over Content
        startOverlay.querySelector('h3').textContent = "Mission Accomplished! 🌌";
        startOverlay.querySelector('p').innerHTML = `Super job, adventurer! You collected <strong>${score}</strong> stars before crashing! Can you beat it?`;
        startOverlay.querySelector('.overlay-rocket').textContent = '💥';
        btnStart.textContent = "Play Again 🔄";
        startOverlay.classList.remove('hidden');
    }

    // Main animation frame tick
    function tick() {
        if (!isPlaying) return;

        update();
        draw();

        gameLoopId = requestAnimationFrame(tick);
    }

    function update() {
        // Smoothly interpolate player position towards target coordinates
        player.x += (player.targetX - player.x) * 0.22;
        
        // Bound checks
        if (player.x < player.width / 2) player.x = player.width / 2;
        if (player.x > canvas.width - player.width / 2) player.x = canvas.width - player.width / 2;

        // Spawn items
        if (Math.random() < 0.035 + (level * 0.005)) {
            spawnItem();
        }

        // Update items
        for (let i = items.length - 1; i >= 0; i--) {
            const item = items[i];
            item.y += item.speed;
            item.rotation += item.rotationSpeed;

            // Collision check (Bounding Circle / Box approximation)
            const distX = Math.abs(item.x - player.x);
            const distY = Math.abs(item.y - player.y);

            // Simple box overlap detection
            if (distX < (player.width / 2 + item.size / 2) && distY < (player.height / 2 + item.size / 2)) {
                if (item.isHazard) {
                    // Explode rocket & GameOver
                    createExplosion(player.x, player.y, 40, ['#FF5A79', '#FFD166', '#FF3333', '#888888']);
                    items.splice(i, 1);
                    gameOver();
                    return;
                } else {
                    // Scored!
                    score++;
                    scoreVal.textContent = score;
                    
                    // Create star explosion
                    createExplosion(item.x, item.y, 12, ['#FFD166', '#FFE57F', '#FFF9C4', '#4CC9F0']);
                    
                    playSound('score');
                    items.splice(i, 1);

                    // Level Up Logic
                    if (score > 0 && score % 15 === 0) {
                        level++;
                        levelVal.textContent = level;
                        baseSpeed += 0.8;
                    }
                    continue;
                }
            }

            // Remove out of screen items
            if (item.y > canvas.height + 50) {
                items.splice(i, 1);
            }
        }

        // Update particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                particles.splice(i, 1);
            }
        }
    }

    function draw() {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw space backgrounds
        ctx.fillStyle = '#0c0f1d';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw background stars
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        for (let i = 0; i < 15; i++) {
            let starX = (Math.sin(i * 123) * 0.5 + 0.5) * canvas.width;
            let starY = ((Math.cos(i * 456) * 0.5 + 0.5) * canvas.height + (performance.now() * 0.02 * (1 + (i % 3)))) % canvas.height;
            ctx.fillRect(starX, starY, 2, 2);
        }

        // Draw particles
        particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Draw items
        items.forEach(item => {
            ctx.save();
            ctx.translate(item.x, item.y);
            ctx.rotate(item.rotation);
            ctx.font = `${item.size}px Fredoka`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(item.emoji, 0, 0);
            ctx.restore();
        });

        // Draw Rocket Ship (Player)
        ctx.save();
        ctx.translate(player.x, player.y);

        // Engine flame animation
        if (isPlaying) {
            ctx.fillStyle = Math.random() < 0.5 ? '#FF5A79' : '#FFD166';
            ctx.beginPath();
            ctx.moveTo(-10, 20);
            ctx.lineTo(0, 35 + Math.random() * 10);
            ctx.lineTo(10, 20);
            ctx.closePath();
            ctx.fill();
        }

        // Draw Aahil's Cartoon Avatar in a circular bubble
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, player.width / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(playerImg, -player.width / 2, -player.height / 2, player.width, player.height);
        ctx.restore();

        // Draw glowing circular border around Aahil
        ctx.strokeStyle = '#4CC9F0'; // Sky blue border
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, player.width / 2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }
}

/* ==========================================================================
   6. Coloring Page Downloads Trigger
   ========================================================================== */
function initDownloads() {
    const trigger = document.getElementById('download-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Play a sound to represent download click
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.2);

        alert("🎨 Yay! Your coloring page is downloading. Get your crayons ready! 🖍️");
    });
}

/* ==========================================================================
   7. Parent/Sponsor Contact Form Validation & Success Overlay
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const successAlert = document.getElementById('form-success');
    const btnSuccessClose = document.getElementById('btn-success-close');

    if (!form || !successAlert) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Simple validation check
        const name = document.getElementById('form-name').value.trim();
        const email = document.getElementById('form-email').value.trim();
        const topic = document.getElementById('form-topic').value;
        const msg = document.getElementById('form-message').value.trim();

        if (name === '' || email === '' || topic === '' || msg === '') {
            alert('Oops! Please fill in all fields before sending. 🚀');
            return;
        }

        // Animate the form submission transition
        successAlert.classList.remove('hidden');
        
        // Play a nice success whistle sound
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.frequency.setValueAtTime(330, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(990, audioCtx.currentTime + 0.4);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.45);
        } catch (e) {}

        // Reset the form values
        form.reset();
    });

    btnSuccessClose.addEventListener('click', () => {
        successAlert.classList.add('hidden');
    });
}

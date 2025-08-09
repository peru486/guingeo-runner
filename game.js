// Guingeo Chifle Runner - game.js
(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('scoreVal');
  const highEl = document.getElementById('highVal');
  const overlay = document.getElementById('overlay');
  const startBtn = document.getElementById('startBtn');
  const gameoverEl = document.getElementById('gameover');
  const restartBtn = document.getElementById('restartBtn');
  const qrImg = document.getElementById('qr');

  // Provisional link for QR (you can change to your real Instagram later)
  const qrLink = encodeURIComponent('https://instagram.com/guingeo');
  qrImg.src = 'https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=' + qrLink;

  // Game variables
  const W = canvas.width;
  const H = canvas.height;
  let running = false;
  let score = 0;
  let high = localStorage.getItem('guingeo_high') || 0;
  highEl.textContent = high;

  // Player
  const player = {
    x: 60,
    y: H - 60,
    w: 36,
    h: 56,
    vy: 0,
    gravity: 0.9,
    jumpPower: -14,
    grounded: true,
    draw() {
      // draw chifle (cartoon)
      ctx.save();
      ctx.translate(this.x, this.y);
      // body (vertical chifle)
      ctx.fillStyle = '#f4d18a';
      roundRect(ctx, 0, 0, this.w, this.h, 8, true, false);
      // eyes
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(10,18,4,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(26,18,4,0,Math.PI*2); ctx.fill();
      // smile
      ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(18,30,8,0,Math.PI); ctx.stroke();
      ctx.restore();
    },
    update() {
      this.vy += this.gravity;
      this.y += this.vy;
      if (this.y + this.h > H - 20) {
        this.y = H - 20 - this.h;
        this.vy = 0;
        this.grounded = true;
      } else {
        this.grounded = false;
      }
    },
    jump() {
      if (this.grounded) {
        this.vy = this.jumpPower;
        this.grounded = false;
      }
    }
  };

  // Obstacles (palmeritas)
  const obstacles = [];
  let obstacleTimer = 0;
  let obstacleInterval = 90; // frames

  function spawnObstacle() {
    const size = 28 + Math.random() * 20;
    obstacles.push({
      x: W + 20,
      y: H - 20 - size,
      w: size,
      h: size,
      speed: 5 + score * 0.01
    });
  }

  function drawPalmera(x, y, w, h) {
    // trunk
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(x + w/2 - 4, y + 8, 8, h - 8);
    // leaves (simple)
    ctx.fillStyle = '#2e8b57';
    ctx.beginPath();
    ctx.ellipse(x + w/2, y - 4, w/1.2, h/2.2, 0, 0, Math.PI*2);
    ctx.fill();
    ctx.fillStyle = '#1f6b3f';
    ctx.beginPath();
    ctx.ellipse(x + w/2, y - 6, w/2.2, h/3.4, 0, 0, Math.PI*2);
    ctx.fill();
  }

  function roundRect(ctx, x, y, w, h, r, fill, stroke) {
    if (typeof r === 'undefined') r = 5;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  // Input
  function setupInput() {
    window.addEventListener('keydown', e => {
      if (e.code === 'Space') {
        if (!running) startGame();
        player.jump();
      }
    });
    window.addEventListener('touchstart', e => {
      e.preventDefault();
      if (!running) startGame();
      player.jump();
    }, {passive:false});
    // click to jump for desktop
    canvas.addEventListener('mousedown', e => {
      if (!running) startGame();
      player.jump();
    });
  }

  function startGame() {
    running = true;
    score = 0;
    obstacles.length = 0;
    obstacleTimer = 0;
    overlay.classList.add('hidden');
    overlay.classList.remove('visible');
    gameoverEl.classList.add('hidden');
    gameoverEl.classList.remove('visible');
    loop();
  }

  function endGame() {
    running = false;
    gameoverEl.classList.remove('hidden');
    gameoverEl.classList.add('visible');
    if (score > high) {
      high = score;
      localStorage.setItem('guingeo_high', high);
      highEl.textContent = high;
    }
  }

  // Main loop
  function loop() {
    update();
    render();
    if (running) requestAnimationFrame(loop);
  }

  function update() {
    player.update();
    obstacleTimer++;
    if (obstacleTimer > obstacleInterval) {
      spawnObstacle();
      obstacleTimer = 0;
      obstacleInterval = 70 + Math.floor(Math.random() * 60);
    }
    // update obstacles
    for (let i = obstacles.length -1; i >=0; i--) {
      const ob = obstacles[i];
      ob.x -= ob.speed;
      // collision
      if (rectsIntersect(player.x, player.y, player.w, player.h, ob.x, ob.y, ob.w, ob.h)) {
        endGame();
      }
      if (ob.x + ob.w < 0) obstacles.splice(i,1);
    }
    // score
    score += 1;
    scoreEl.textContent = Math.floor(score/10);
  }

  function rectsIntersect(x1,y1,w1,h1,x2,y2,w2,h2) {
    return !(x2 > x1 + w1 || x2 + w2 < x1 || y2 > y1 + h1 || y2 + h2 < y1);
  }

  function render() {
    // clear
    ctx.clearRect(0,0,W,H);
    // ground
    ctx.fillStyle = '#f0e6d6';
    ctx.fillRect(0, H-20, W, 20);
    // score display inside canvas (small)
    ctx.fillStyle = '#444';
    ctx.font = '14px system-ui';
    ctx.fillText('Guingeo', 10, 20);

    // player
    player.draw();

    // obstacles
    for (const ob of obstacles) {
      drawPalmera(ob.x, ob.y, ob.w, ob.h);
    }
  }

  // helpers
  function showOverlay() {
    overlay.classList.remove('hidden');
    overlay.classList.add('visible');
  }

  startBtn.addEventListener('click', () => startGame());
  restartBtn.addEventListener('click', () => startGame());

  // init
  setupInput();
  showOverlay();

})();

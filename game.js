(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const W = 800;
  const H = 800;
  const COLORS = {
    bg: "#1d1d1b",
    orange: "#f0a338",
    red: "#ef4545",
    yellow: "#f7df52",
    shield: "rgba(137, 207, 240, 0.82)",
    white: "#f8f4df",
    muted: "rgba(248, 244, 223, 0.7)",
  };

  const ASSETS = {
    ship: "spaceship.png",
    alien1: "alien_1.png",
    alien2: "alien_2.png",
    alien3: "alien_3.png",
    mystery: "mystery_ship.png",
  };

  const images = {};
  const keys = new Set();
  let assetsReady = false;
  let lastFrame = 0;

  const obstacleGrid = [
    [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];

  const state = {
    mode: "menu",
    score: 0,
    lives: 3,
    level: 1,
    time: 0,
    alienDirection: 1,
    lastPlayerShot: -99,
    lastAlienShot: 0,
    alienShotInterval: 0.58,
    lastMysterySpawn: 0,
    mysterySpawnInterval: 13,
    player: null,
    playerLasers: [],
    alienLasers: [],
    aliens: [],
    obstacles: [],
    mystery: null,
    starfield: [],
  };

  function loadImage(name, src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        images[name] = img;
        resolve();
      };
      img.onerror = () => reject(new Error(`Unable to load ${src}`));
      img.src = src;
    });
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function imageForAlien(type) {
    if (type === 1) return images.alien1;
    if (type === 2) return images.alien2;
    return images.alien3;
  }

  function createStarfield() {
    state.starfield = Array.from({ length: 90 }, (_, i) => ({
      x: (i * 97) % W,
      y: (i * 193) % 720,
      size: i % 7 === 0 ? 2 : 1,
      speed: 8 + (i % 4) * 5,
      alpha: 0.22 + (i % 5) * 0.1,
    }));
  }

  function createObstacles() {
    const blockSize = 3;
    const obstacleWidth = obstacleGrid[0].length * blockSize;
    const gap = (W - 4 * obstacleWidth) / 2.8;
    const obstacles = [];

    for (let i = 0; i < 4; i += 1) {
      const ox = i * 0.8 * gap + i * obstacleWidth + 35;
      const oy = H - 200;
      const blocks = [];
      for (let row = 0; row < obstacleGrid.length; row += 1) {
        for (let column = 0; column < obstacleGrid[row].length; column += 1) {
          if (obstacleGrid[row][column] === 1) {
            blocks.push({
              x: ox + column * blockSize,
              y: oy + row * blockSize,
              w: blockSize,
              h: blockSize,
            });
          }
        }
      }
      obstacles.push({ x: ox, y: oy, blocks });
    }

    return obstacles;
  }

  function createAliens() {
    const aliens = [];
    for (let row = 0; row < 5; row += 1) {
      for (let column = 0; column < 11; column += 1) {
        const type = row === 0 ? 3 : row === 1 || row === 2 ? 2 : 1;
        const img = imageForAlien(type);
        aliens.push({
          type,
          x: 75 + column * 55,
          y: 110 + row * 55,
          w: img.width,
          h: img.height,
        });
      }
    }
    return aliens;
  }

  function spawnMystery(forceSide) {
    const img = images.mystery;
    const side = forceSide ?? (Math.random() < 0.5 ? 0 : 1);
    state.mystery = {
      alive: true,
      x: side === 0 ? 25 : W - img.width - 25,
      y: 90,
      w: img.width,
      h: img.height,
      speed: side === 0 ? 180 : -180,
    };
    state.lastMysterySpawn = state.time;
    state.mysterySpawnInterval = rand(10, 20);
  }

  function resetGame(startMode = "playing") {
    state.mode = startMode;
    state.score = 0;
    state.lives = 3;
    state.level = 1;
    state.time = 0;
    state.alienDirection = 1;
    state.lastPlayerShot = -99;
    state.lastAlienShot = 0;
    state.alienShotInterval = 0.58;
    state.lastMysterySpawn = 0;
    state.mysterySpawnInterval = rand(10, 20);
    state.playerLasers = [];
    state.alienLasers = [];
    state.obstacles = createObstacles();
    state.aliens = createAliens();
    state.player = {
      x: (W - images.ship.width) / 2,
      y: H - images.ship.width - 100,
      w: images.ship.width,
      h: images.ship.height,
      speed: 420,
    };
    spawnMystery(0);
  }

  function nextLevel() {
    state.level += 1;
    state.alienDirection = 1;
    state.playerLasers = [];
    state.alienLasers = [];
    state.aliens = createAliens();
    state.obstacles = createObstacles();
    state.alienShotInterval = Math.max(0.28, 0.58 - state.level * 0.04);
    state.player.x = (W - state.player.w) / 2;
    spawnMystery(state.level % 2);
  }

  function firePlayerLaser() {
    if (state.mode !== "playing") return;
    if (state.time - state.lastPlayerShot < 0.35) return;
    state.playerLasers.push({
      x: state.player.x + state.player.w / 2 - 2,
      y: state.player.y,
      w: 4,
      h: 15,
      speed: -420,
      active: true,
    });
    state.lastPlayerShot = state.time;
  }

  function fireAlienLaser() {
    if (state.time - state.lastAlienShot < state.alienShotInterval || state.aliens.length === 0) return;
    const alien = state.aliens[Math.floor(Math.random() * state.aliens.length)];
    state.alienLasers.push({
      x: alien.x + alien.w / 2 - 2,
      y: alien.y + alien.h,
      w: 4,
      h: 15,
      speed: 360,
      active: true,
    });
    state.lastAlienShot = state.time;
  }

  function handleControls(dt) {
    if (state.mode !== "playing") return;
    let move = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) move -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) move += 1;
    state.player.x += move * state.player.speed * dt;
    state.player.x = Math.max(25, Math.min(W - state.player.w - 25, state.player.x));

    if (keys.has("Space") || keys.has("ArrowDown")) {
      firePlayerLaser();
    }
  }

  function updateLasers(dt) {
    for (const laser of state.playerLasers) {
      laser.y += laser.speed * dt;
      if (laser.y < 25) laser.active = false;
    }
    for (const laser of state.alienLasers) {
      laser.y += laser.speed * dt;
      if (laser.y > H - 85) laser.active = false;
    }
  }

  function updateAliens(dt) {
    const alienSpeed = 60 + Math.min(90, (state.level - 1) * 8 + (55 - state.aliens.length) * 0.9);
    let shouldDrop = false;

    for (const alien of state.aliens) {
      if (state.alienDirection > 0 && alien.x + alien.w >= W - 25) shouldDrop = true;
      if (state.alienDirection < 0 && alien.x <= 25) shouldDrop = true;
    }

    if (shouldDrop) {
      state.alienDirection *= -1;
      for (const alien of state.aliens) alien.y += 12;
    }

    for (const alien of state.aliens) alien.x += state.alienDirection * alienSpeed * dt;
  }

  function updateMystery(dt) {
    if (!state.mystery?.alive && state.time - state.lastMysterySpawn > state.mysterySpawnInterval) {
      spawnMystery();
    }

    if (state.mystery?.alive) {
      state.mystery.x += state.mystery.speed * dt;
      if (state.mystery.x < 25 || state.mystery.x > W - state.mystery.w - 25) {
        state.mystery.alive = false;
      }
    }
  }

  function updateStars(dt) {
    for (const star of state.starfield) {
      star.y += star.speed * dt;
      if (star.y > 720) {
        star.y = 20;
        star.x = (star.x + 313) % W;
      }
    }
  }

  function removeLaserHitsObstacle(laser) {
    for (const obstacle of state.obstacles) {
      for (let i = obstacle.blocks.length - 1; i >= 0; i -= 1) {
        if (rectsOverlap(laser, obstacle.blocks[i])) {
          obstacle.blocks.splice(i, 1);
          laser.active = false;
          return true;
        }
      }
    }
    return false;
  }

  function handleCollisions() {
    for (const laser of state.playerLasers) {
      if (!laser.active) continue;
      for (let i = state.aliens.length - 1; i >= 0; i -= 1) {
        const alien = state.aliens[i];
        if (rectsOverlap(laser, alien)) {
          state.aliens.splice(i, 1);
          laser.active = false;
          state.score += alien.type === 1 ? 10 : alien.type === 2 ? 20 : 30;
          break;
        }
      }
      if (laser.active) removeLaserHitsObstacle(laser);
      if (laser.active && state.mystery?.alive && rectsOverlap(laser, state.mystery)) {
        state.mystery.alive = false;
        laser.active = false;
        state.score += 50;
      }
    }

    for (const laser of state.alienLasers) {
      if (!laser.active) continue;
      if (rectsOverlap(laser, state.player)) {
        laser.active = false;
        state.lives -= 1;
        if (state.lives <= 0) state.mode = "gameover";
      }
      if (laser.active) removeLaserHitsObstacle(laser);
    }

    for (const alien of state.aliens) {
      for (const obstacle of state.obstacles) {
        for (let i = obstacle.blocks.length - 1; i >= 0; i -= 1) {
          if (rectsOverlap(alien, obstacle.blocks[i])) obstacle.blocks.splice(i, 1);
        }
      }
      if (rectsOverlap(alien, state.player) || alien.y + alien.h >= state.player.y) {
        state.mode = "gameover";
      }
    }

    state.playerLasers = state.playerLasers.filter((laser) => laser.active);
    state.alienLasers = state.alienLasers.filter((laser) => laser.active);
  }

  function update(dt) {
    dt = Math.min(dt, 1 / 20);
    updateStars(dt);
    if (state.mode !== "playing") return;
    state.time += dt;
    handleControls(dt);
    updateLasers(dt);
    updateAliens(dt);
    fireAlienLaser();
    updateMystery(dt);
    handleCollisions();
    if (state.mode === "playing" && state.aliens.length === 0) nextLevel();
  }

  function drawBorder() {
    ctx.strokeStyle = COLORS.orange;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(10, 10, 780, 780, 24);
    } else {
      ctx.rect(10, 10, 780, 780);
    }
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 730);
    ctx.lineTo(780, 730);
    ctx.stroke();
  }

  function drawText(text, x, y, size = 34, color = COLORS.orange, align = "left") {
    ctx.font = `${size}px Monogram, monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function drawCenteredText(text, y, size, color = COLORS.orange) {
    drawText(text, W / 2, y, size, color, "center");
  }

  function drawBackground() {
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, W, H);
    for (const star of state.starfield) {
      ctx.globalAlpha = star.alpha;
      ctx.fillStyle = COLORS.white;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawGameObjects() {
    ctx.drawImage(images.ship, state.player.x, state.player.y);

    ctx.fillStyle = COLORS.yellow;
    for (const laser of state.playerLasers) ctx.fillRect(laser.x, laser.y, laser.w, laser.h);
    for (const laser of state.alienLasers) ctx.fillRect(laser.x, laser.y, laser.w, laser.h);

    ctx.fillStyle = COLORS.shield;
    for (const obstacle of state.obstacles) {
      for (const block of obstacle.blocks) ctx.fillRect(block.x, block.y, block.w, block.h);
    }

    for (const alien of state.aliens) {
      ctx.drawImage(imageForAlien(alien.type), alien.x, alien.y);
    }

    if (state.mystery?.alive) ctx.drawImage(images.mystery, state.mystery.x, state.mystery.y);
  }

  function drawHud() {
    drawText("SCORE", 50, 15);
    drawText(String(state.score).padStart(4, "0"), 50, 40);
    drawText(`LEVEL ${state.level}`, 570, 740, 34, state.mode === "gameover" ? COLORS.red : COLORS.orange);

    let x = 50;
    for (let i = 0; i < state.lives; i += 1) {
      ctx.drawImage(images.ship, x, 745);
      x += 50;
    }
  }

  function drawMenuOverlay() {
    if (state.mode === "playing") return;

    ctx.fillStyle = "rgba(29, 29, 27, 0.74)";
    ctx.fillRect(18, 18, 764, 704);

    if (state.mode === "menu") {
      drawCenteredText("SPACE INVADERS", 235, 72, COLORS.orange);
      drawCenteredText("PRESS ENTER", 330, 42, COLORS.white);
      drawCenteredText("ARROWS / A D TO MOVE", 392, 30, COLORS.muted);
      drawCenteredText("SPACE OR DOWN TO FIRE", 430, 30, COLORS.muted);
      drawCenteredText("P PAUSE   F FULLSCREEN", 468, 30, COLORS.muted);
    } else if (state.mode === "paused") {
      drawCenteredText("PAUSED", 310, 68, COLORS.orange);
      drawCenteredText("PRESS P TO RESUME", 392, 36, COLORS.white);
    } else if (state.mode === "gameover") {
      drawCenteredText("GAME OVER", 280, 70, COLORS.red);
      drawCenteredText(`SCORE ${state.score}`, 360, 42, COLORS.white);
      drawCenteredText("PRESS ENTER", 425, 36, COLORS.orange);
    }
  }

  function render() {
    if (!assetsReady) {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, W, H);
      drawCenteredText("LOADING", 360, 46);
      return;
    }
    drawBackground();
    drawBorder();
    drawGameObjects();
    drawHud();
    drawMenuOverlay();
  }

  function loop(now) {
    const dt = lastFrame ? (now - lastFrame) / 1000 : 1 / 60;
    lastFrame = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      canvas.requestFullscreen?.();
    }
  }

  function onKeyDown(event) {
    keys.add(event.code);

    if (["ArrowLeft", "ArrowRight", "ArrowDown", "Space"].includes(event.code)) event.preventDefault();

    if (event.code === "Enter" && (state.mode === "menu" || state.mode === "gameover")) {
      resetGame("playing");
    } else if (event.code === "KeyP") {
      if (state.mode === "playing") state.mode = "paused";
      else if (state.mode === "paused") state.mode = "playing";
    } else if (event.code === "KeyF") {
      toggleFullscreen();
    }
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function renderGameToText() {
    const payload = {
      coordinateSystem: "origin top-left, x right, y down, 800x800 canvas",
      mode: state.mode,
      score: state.score,
      lives: state.lives,
      level: state.level,
      player: state.player
        ? {
            x: Math.round(state.player.x),
            y: Math.round(state.player.y),
            w: state.player.w,
            h: state.player.h,
          }
        : null,
      aliensRemaining: state.aliens.length,
      alienDirection: state.alienDirection,
      frontAliens: state.aliens.slice(-8).map((alien) => ({
        type: alien.type,
        x: Math.round(alien.x),
        y: Math.round(alien.y),
        w: alien.w,
        h: alien.h,
      })),
      playerLasers: state.playerLasers.map((laser) => ({
        x: Math.round(laser.x),
        y: Math.round(laser.y),
      })),
      alienLasers: state.alienLasers.map((laser) => ({
        x: Math.round(laser.x),
        y: Math.round(laser.y),
      })),
      shields: state.obstacles.map((obstacle) => obstacle.blocks.length),
      mystery: state.mystery?.alive
        ? {
            x: Math.round(state.mystery.x),
            y: Math.round(state.mystery.y),
          }
        : null,
    };
    return JSON.stringify(payload);
  }

  window.render_game_to_text = renderGameToText;
  window.advanceTime = (ms) => {
    const steps = Math.max(1, Math.round(ms / (1000 / 60)));
    for (let i = 0; i < steps; i += 1) update(1 / 60);
    render();
  };

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => keys.clear());

  Promise.all(Object.entries(ASSETS).map(([name, src]) => loadImage(name, src)))
    .then(() => {
      assetsReady = true;
      createStarfield();
      resetGame("menu");
      requestAnimationFrame(loop);
    })
    .catch((error) => {
      console.error(error);
      drawCenteredText("ASSET LOAD FAILED", 350, 40, COLORS.red);
    });
})();

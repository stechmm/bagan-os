/* ==========================================================================
   BAGAN OS - RETRO ARCADE 2D SNAKE GAME
   ========================================================================== */

const SnakeGameApp = (function () {
  let timerId = null;

  function init(containerEl, params) {
    containerEl.innerHTML = `
      <div style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12px; background:#080c14;">
        <div style="width:100%; max-width:400px; display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; font-family:'JetBrains Mono', monospace; font-size:13px;">
          <span>🐍 RETRO SNAKE ARCADE</span>
          <span style="color:var(--accent-green);">SCORE: <span id="snake-score">0</span></span>
        </div>
        <canvas id="snake-canvas" width="360" height="300" style="background:#000; border:2px solid var(--accent-green); border-radius:var(--radius-sm); box-shadow:0 0 15px rgba(0,245,160,0.3);"></canvas>
        <div style="margin-top:10px; font-size:11px; color:var(--text-muted);">Use Arrow Keys (Up, Down, Left, Right) to play. Press R to restart.</div>
      </div>
    `;

    startApp(containerEl);
  }

  function startApp(containerEl) {
    const canvas = containerEl.querySelector('#snake-canvas');
    const scoreEl = containerEl.querySelector('#snake-score');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const gridSize = 15;
    const tileCountX = canvas.width / gridSize;
    const tileCountY = canvas.height / gridSize;

    let snake = [{x: 10, y: 10}];
    let food = {x: 15, y: 10};
    let dx = 1, dy = 0;
    let score = 0;
    let gameOver = false;

    function gameLoop() {
      if (gameOver) return;

      // Move Snake
      const head = {x: snake[0].x + dx, y: snake[0].y + dy};

      // Wall Collision
      if (head.x < 0 || head.x >= tileCountX || head.y < 0 || head.y >= tileCountY) {
        gameOver = true;
        renderGameOver();
        return;
      }

      // Self Collision
      for (let segment of snake) {
        if (segment.x === head.x && segment.y === head.y) {
          gameOver = true;
          renderGameOver();
          return;
        }
      }

      snake.unshift(head);

      // Eat Food
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        if (scoreEl) scoreEl.textContent = score;
        food = {
          x: Math.floor(Math.random() * tileCountX),
          y: Math.floor(Math.random() * tileCountY)
        };
      } else {
        snake.pop();
      }

      // Draw Screen
      ctx.fillStyle = "#050811";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Food
      ctx.fillStyle = "#00f2fe";
      ctx.fillRect(food.x * gridSize + 1, food.y * gridSize + 1, gridSize - 2, gridSize - 2);

      // Draw Snake
      snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? "#00f5a0" : "rgba(0, 245, 160, 0.7)";
        ctx.fillRect(seg.x * gridSize + 1, seg.y * gridSize + 1, gridSize - 2, gridSize - 2);
      });
    }

    function renderGameOver() {
      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ff5f56";
      ctx.font = "16px 'JetBrains Mono'";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 10);
      ctx.fillStyle = "#fff";
      ctx.font = "12px 'Inter'";
      ctx.fillText("Press Arrow Keys to restart", canvas.width / 2, canvas.height / 2 + 15);
    }

    function onKeyDown(e) {
      if (e.key === "ArrowUp" && dy !== 1) { dx = 0; dy = -1; }
      else if (e.key === "ArrowDown" && dy !== -1) { dx = 0; dy = 1; }
      else if (e.key === "ArrowLeft" && dx !== 1) { dx = -1; dy = 0; }
      else if (e.key === "ArrowRight" && dx !== -1) { dx = 1; dy = 0; }

      if (gameOver) {
        snake = [{x: 10, y: 10}];
        dx = 1; dy = 0;
        score = 0;
        if (scoreEl) scoreEl.textContent = "0";
        gameOver = false;
      }
    }

    window.addEventListener('keydown', onKeyDown);
    if (timerId) clearInterval(timerId);
    timerId = setInterval(gameLoop, 100);
  }

  return { init };
})();

window.SnakeGameApp = SnakeGameApp;


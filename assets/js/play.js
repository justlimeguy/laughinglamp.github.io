(() => {
  const canvas = document.querySelector("#game-canvas");
  const ctx = canvas.getContext("2d");
  const scoreOutput = document.querySelector("#score");
  const panel = document.querySelector("#start-panel");
  const panelTitle = document.querySelector("#panel-title");
  const panelCopy = document.querySelector("#panel-copy");
  const game = new URLSearchParams(location.search).get("game") || "drift";
  const settings = {
    drift: ["NEON DRIFT", "Ready?", "Collect the glowing orbs. Don't hit the dark ones.", "TAP THE GLOWING ORBS"],
    catcher: ["STAR CATCHER", "Catch a star!", "Use ← → or A and D to collect falling stars.", "MOVE WITH ← → OR A / D"],
    pong: ["PIXEL PONG", "Rally time!", "Move your paddle to keep the ball in play.", "MOVE YOUR MOUSE TO STEER"],
    hop: ["CLOUD HOP", "Ready to hop?", "Tap anywhere to hop from cloud to cloud.", "CLICK OR TAP TO HOP"],
    memory: ["TINY TACTICS", "Find the pairs!", "Reveal tiles and find each matching pair.", "CLICK TWO MATCHING TILES"]
  }[game] || ["PLAYROOM", "Ready?", "Collect the glowing orbs.", "TAP THE GLOWING ORBS"];
  document.querySelector("#game-name").textContent = settings[0];
  panelTitle.textContent = settings[1];
  panelCopy.textContent = settings[2];
  document.querySelector("#game-hint").textContent = settings[3];

  let width, height, score = 0, running = false, animation;
  let objects = [], player = { x: 0, y: 0 }, keys = {};
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!player.x) player.x = width / 2;
    player.y = height - 52;
    drawBackground();
  };
  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#17152b");
    gradient.addColorStop(1, "#101d31");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255,255,255,.55)";
    for (let i = 0; i < 54; i++) {
      const x = (i * 137 + 17) % width;
      const y = (i * 83 + 29) % height;
      ctx.globalAlpha = .25 + (i % 5) * .12;
      ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 1.5 : .8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function orb(x, y, radius, color) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,.68)";
    ctx.beginPath(); ctx.arc(x - radius * .28, y - radius * .3, radius * .22, 0, Math.PI * 2); ctx.fill();
  }
  function start() {
    score = 0;
    scoreOutput.textContent = "0";
    objects = [];
    running = true;
    player.x = width / 2;
    player.y = height - 52;
    panel.classList.add("hidden");
    cancelAnimationFrame(animation);
    tick();
  }
  function finish() {
    running = false;
    cancelAnimationFrame(animation);
    panelTitle.textContent = "Nice run!";
    panelCopy.textContent = `You scored ${score}. Fancy another go?`;
    document.querySelector("#start-button").innerHTML = "Play again <span>→</span>";
    panel.classList.remove("hidden");
  }
  function tick() {
    if (!running) return;
    drawBackground();
    if (game === "catcher") {
      if (keys.ArrowLeft || keys.a) player.x -= 5;
      if (keys.ArrowRight || keys.d) player.x += 5;
      player.x = Math.max(20, Math.min(width - 20, player.x));
      if (Math.random() < .045) objects.push({ x: Math.random() * (width - 30) + 15, y: -10, r: 8, speed: 2 + Math.random() * 2 });
      objects.forEach((item) => { item.y += item.speed; orb(item.x, item.y, item.r, "#76d7ff"); });
      objects = objects.filter((item) => {
        if (item.y > player.y - 20 && item.y < player.y + 15 && Math.abs(item.x - player.x) < 30) { score++; scoreOutput.textContent = score; return false; }
        if (item.y > height) { if (game === "catcher") finish(); return false; }
        return true;
      });
      ctx.fillStyle = "#ffcc67"; ctx.beginPath(); ctx.roundRect(player.x - 24, player.y, 48, 12, 6); ctx.fill();
    } else if (game === "pong") {
      if (!objects.length) objects.push({ x: width / 2, y: height / 2, vx: 3, vy: 3 });
      const ball = objects[0];
      ball.x += ball.vx; ball.y += ball.vy;
      const paddleX = Math.max(35, Math.min(width - 35, player.x));
      if (ball.x < 9 || ball.x > width - 9) ball.vx *= -1;
      if (ball.y < 9) ball.vy *= -1;
      if (ball.y > height - 48 && Math.abs(ball.x - paddleX) < 40 && ball.vy > 0) { ball.vy *= -1; score++; scoreOutput.textContent = score; }
      if (ball.y > height + 12) { finish(); return; }
      ctx.fillStyle = "#ffcc67"; ctx.beginPath(); ctx.roundRect(paddleX - 36, height - 34, 72, 10, 5); ctx.fill();
      orb(ball.x, ball.y, 8, "#f28eff");
    } else if (game === "hop") {
      if (!objects.length) objects.push({ x: width / 2, y: height - 55, r: 17 });
      objects[0].y -= .28;
      objects[0].x += Math.sin(Date.now() / 400) * .4;
      if (objects[0].y < -20) { finish(); return; }
      ctx.fillStyle = "#a9eaff";
      ctx.beginPath(); ctx.ellipse(objects[0].x, objects[0].y + 22, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
      orb(objects[0].x, objects[0].y, 14, "#f28eff");
    } else if (game === "memory") {
      const symbols = ["✦", "☾", "⚡", "✿", "☁", "◆", "✦", "☾", "⚡", "✿", "☁", "◆"];
      if (!objects.length) objects = symbols.sort(() => Math.random() - .5).map((value, i) => ({ value, x: (width / 4) * (i % 4) + width / 8, y: height / 2 + Math.floor(i / 4) * 55, shown: false, matched: false }));
      objects.forEach((item) => {
        ctx.fillStyle = item.shown || item.matched ? "#323356" : "#20253b";
        ctx.beginPath(); ctx.roundRect(item.x - 22, item.y - 22, 44, 44, 10); ctx.fill();
        if (item.shown || item.matched) { ctx.fillStyle = "#fff"; ctx.font = "22px sans-serif"; ctx.textAlign = "center"; ctx.fillText(item.value, item.x, item.y + 8); }
      });
    } else {
      if (Math.random() < .035) objects.push({ x: Math.random() * (width - 40) + 20, y: Math.random() * (height - 110) + 40, r: 9 + Math.random() * 8, bad: Math.random() < .28, life: 75 });
      objects = objects.filter((item) => {
        item.life--;
        orb(item.x, item.y, item.r, item.bad ? "#4c5267" : "#8a7bff");
        return item.life > 0;
      });
    }
    animation = requestAnimationFrame(tick);
  }
  function point(event) {
    const rect = canvas.getBoundingClientRect();
    player.x = event.clientX - rect.left;
    player.y = event.clientY - rect.top;
    if (!running) return;
    const hit = objects.findIndex((item) => !item.bad && Math.hypot(item.x - player.x, item.y - player.y) < (item.r || 18) + 22);
    if (game === "drift" && hit >= 0) { objects.splice(hit, 1); score++; scoreOutput.textContent = score; }
    if (game === "hop") { score++; scoreOutput.textContent = score; objects[0].y -= 30; }
    if (game === "memory") {
      const item = objects.find((card) => Math.abs(card.x - player.x) < 24 && Math.abs(card.y - player.y) < 24);
      if (item && !item.matched && !item.shown) {
        item.shown = true;
        const shown = objects.filter((card) => card.shown && !card.matched);
        if (shown.length === 2) {
          if (shown[0].value === shown[1].value) { shown.forEach((card) => { card.matched = true; }); score++; scoreOutput.textContent = score; }
          else setTimeout(() => shown.forEach((card) => { card.shown = false; }), 650);
        }
        if (objects.every((card) => card.matched)) finish();
      }
    }
  }
  canvas.addEventListener("pointerdown", point);
  canvas.addEventListener("pointermove", (event) => { if ((game === "catcher" || game === "pong") && running) point(event); });
  window.addEventListener("keydown", (event) => { keys[event.key] = true; });
  window.addEventListener("keyup", (event) => { keys[event.key] = false; });
  document.querySelector("#start-button").addEventListener("click", start);
  window.addEventListener("resize", resize);
  resize();
})();

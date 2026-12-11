(() => {
  const params = new URLSearchParams(location.search);
  const game = (window.GAMES || []).find((item) => item.id === params.get("id"));
  const frame = document.querySelector("#game-frame");
  const error = document.querySelector("#player-error");

  document.querySelector("#year").textContent = new Date().getFullYear();
  document.querySelector("#theme-toggle").addEventListener("click", () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("playroom-theme", next);
    document.querySelector("#theme-toggle").setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} theme`);
  });
  if (localStorage.getItem("playroom-theme") === "light") {
    document.documentElement.dataset.theme = "light";
    document.querySelector("#theme-toggle").setAttribute("aria-label", "Switch to dark theme");
  }
  if (!game) {
    frame.hidden = true;
    error.hidden = false;
    document.querySelector(".game-toolbar").hidden = true;
    document.querySelector(".game-description").hidden = true;
    document.querySelector(".how-to-play").hidden = true;
    document.querySelector(".game-sidebar").hidden = true;
    document.title = "Game not found — Playroom";
    return;
  }

  document.title = `${game.title} — Playroom`;
  frame.title = game.title;
  frame.src = `games/play/index.html?game=${encodeURIComponent(game.game)}`;
  document.querySelector("#game-category").textContent = game.category.toUpperCase();
  document.querySelector("#game-title").textContent = game.title;
  document.querySelector("#game-description").textContent = game.description;
  document.querySelector("#game-instructions").textContent = game.instructions;
  document.querySelector("#fullscreen-button").addEventListener("click", () => {
    if (frame.requestFullscreen) frame.requestFullscreen();
    else frame.contentWindow?.focus();
  });

  const suggestions = (window.GAMES || []).filter((item) => item.id !== game.id).slice(0, 3);
  document.querySelector("#suggested-games").innerHTML = suggestions.map((item) => `
    <a class="suggested-card" href="game.html?id=${encodeURIComponent(item.id)}">
      <span class="suggested-icon art-${item.color}" aria-hidden="true">${item.icon}</span>
      <span><strong>${item.title}</strong><small>${item.category}</small></span><span class="suggested-arrow">↗</span>
    </a>`).join("");
})();

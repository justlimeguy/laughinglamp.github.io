(() => {
  const games = window.GAMES || [];
  const categoryRoot = document.querySelector("#category-filters");
  const popularRoot = document.querySelector("#popular-games");
  const recentRoot = document.querySelector("#recent-games");
  const search = document.querySelector("#game-search");
  const emptyState = document.querySelector("#empty-state");
  let selectedCategory = "All games";

  const card = (game, compact = false) => `
    <a class="game-card${compact ? " compact-card" : ""}" href="game.html?id=${encodeURIComponent(game.id)}">
      <div class="game-art art-${game.color}">
        <span class="game-art-icon" aria-hidden="true">${game.icon}</span>
        ${game.badge ? `<span class="game-badge">${game.badge}</span>` : ""}
        <span class="card-play" aria-hidden="true">▶</span>
      </div>
      <div class="card-info"><div><h3>${game.title}</h3><span>${game.category}</span></div><span class="card-arrow" aria-hidden="true">↗</span></div>
    </a>`;

  const categories = ["All games", ...new Set(games.map((game) => game.category))];
  categoryRoot.innerHTML = categories.map((category) =>
    `<button class="category-chip${category === selectedCategory ? " selected" : ""}" type="button" data-category="${category}">${category === "All games" ? "✳ " : ""}${category}</button>`
  ).join("");

  const render = () => {
    const query = search.value.trim().toLowerCase();
    const filtered = games.filter((game) =>
      (selectedCategory === "All games" || game.category === selectedCategory) &&
      `${game.title} ${game.category}`.toLowerCase().includes(query)
    );
    popularRoot.innerHTML = filtered.map((game) => card(game)).join("");
    emptyState.hidden = filtered.length !== 0;
  };

  categoryRoot.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    selectedCategory = button.dataset.category;
    categoryRoot.querySelector(".selected")?.classList.remove("selected");
    button.classList.add("selected");
    render();
  });
  search.addEventListener("input", render);
  document.querySelector("#browse-all").addEventListener("click", () => {
    selectedCategory = "All games";
    search.value = "";
    categoryRoot.querySelector(".selected")?.classList.remove("selected");
    categoryRoot.querySelector('[data-category="All games"]').classList.add("selected");
    render();
  });
  document.querySelector("#theme-toggle").addEventListener("click", toggleTheme);
  search.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      search.focus();
    }
  });
  recentRoot.innerHTML = [...games].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4).map((game) => card(game, true)).join("");
  document.querySelector("#year").textContent = new Date().getFullYear();
  render();

  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("playroom-theme", next);
    document.querySelector("#theme-toggle").setAttribute("aria-label", `Switch to ${next === "dark" ? "light" : "dark"} theme`);
  }
  const savedTheme = localStorage.getItem("playroom-theme");
  if (savedTheme === "light") {
    document.documentElement.dataset.theme = "light";
    document.querySelector("#theme-toggle").setAttribute("aria-label", "Switch to dark theme");
  }
})();

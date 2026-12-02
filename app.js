const GAMES = [
  { id: "sudoku", group: "strategy", zh: "數獨", en: "Sudoku", code: "LOGIC · 01", file: "tools/sudoku.html", symbol: "9×9", color: "#65e4ff" },
  { id: "gomoku", group: "strategy", zh: "五子棋", en: "Gomoku", code: "BOARD · 02", file: "tools/gomoku.html", symbol: "●○", color: "#a7c8ff" },
  { id: "go", group: "strategy", zh: "圍棋", en: "Go", code: "BOARD · 03", file: "tools/go.html", symbol: "●", color: "#d7e5ff" },
  { id: "gem", group: "strategy", zh: "連連看", en: "Gem", code: "MATCH · 04", file: "tools/gem.html", symbol: "◇", color: "#a888ff" },
  { id: "emoshredder", group: "reset", zh: "情緒粉碎機", en: "Emoshredder", code: "RESET · 05", file: "tools/emoshredder.html", symbol: "//", color: "#54f0bf" }
];

const GROUP_LABELS = { strategy: "Strategy & logic", reset: "Reset room" };
const state = { game: "sudoku", loadTimer: null, resizeObserver: null };
const el = {
  strategy: document.querySelector("#strategyGames"),
  reset: document.querySelector("#resetGames"),
  directory: document.querySelector("#gameDirectory"),
  stage: document.querySelector("#gameStage"),
  frame: document.querySelector("#gameFrame"),
  loading: document.querySelector("#loadingState"),
  error: document.querySelector("#errorState"),
  retry: document.querySelector("#retryButton"),
  activeCode: document.querySelector("#activeCode"),
  activeName: document.querySelector("#activeName"),
  activeCollection: document.querySelector("#activeCollection")
};

function requestedGame() {
  const requested = new URLSearchParams(location.search).get("game");
  return GAMES.some(item => item.id === requested) ? requested : GAMES[0].id;
}

function gameLink(game) {
  const active = game.id === state.game;
  return `
    <a class="game-link ${game.group === "reset" ? "reset-link" : ""}"
      href="?game=${encodeURIComponent(game.id)}" data-game="${game.id}"
      ${active ? 'aria-current="page"' : ""} style="--game-color:${game.color}">
      <span class="game-symbol" aria-hidden="true">${game.symbol}</span>
      <span class="game-copy"><small>${game.code}</small><strong>${game.en}</strong><span>${game.zh}</span></span>
      <span class="game-action" aria-hidden="true">PLAY <b>↗</b></span>
    </a>`;
}

function renderDirectory() {
  el.strategy.innerHTML = GAMES.filter(game => game.group === "strategy").map(gameLink).join("");
  el.reset.innerHTML = GAMES.filter(game => game.group === "reset").map(gameLink).join("");
}

function updateURL(gameId, push) {
  const url = new URL(location.href);
  url.searchParams.set("game", gameId);
  history[push ? "pushState" : "replaceState"]({ game: gameId }, "", url);
}

function setStageState(mode) {
  el.loading.hidden = mode !== "loading";
  el.error.hidden = mode !== "error";
  el.frame.hidden = mode !== "ready";
  el.stage.setAttribute("aria-busy", String(mode === "loading"));
}

function disconnectFrameObserver() {
  state.resizeObserver?.disconnect();
  state.resizeObserver = null;
}

function syncFrameHeight() {
  try {
    const frameDocument = el.frame.contentDocument;
    if (!frameDocument?.documentElement || !frameDocument.body) return;
    const height = Math.max(frameDocument.documentElement.scrollHeight, frameDocument.body.scrollHeight, 760);
    el.frame.style.height = `${height}px`;
  } catch (error) {
    el.frame.style.height = "960px";
  }
}

function observeFrameSize() {
  disconnectFrameObserver();
  try {
    const frameDocument = el.frame.contentDocument;
    if (!frameDocument?.body || !("ResizeObserver" in window)) return;
    state.resizeObserver = new ResizeObserver(syncFrameHeight);
    state.resizeObserver.observe(frameDocument.body);
  } catch (error) {
    disconnectFrameObserver();
  }
}

function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function loadGame(gameId, options = {}) {
  const { push = true, moveToStage = false, force = false } = options;
  const game = GAMES.find(item => item.id === gameId) || GAMES[0];
  const sameGame = state.game === game.id;
  state.game = game.id;
  renderDirectory();
  el.activeCode.textContent = game.code;
  el.activeName.textContent = `${game.en} · ${game.zh}`;
  el.activeCollection.textContent = GROUP_LABELS[game.group];
  el.frame.title = `${game.en} ${game.zh}`;
  document.title = `${game.en}｜Fun Games`;
  updateURL(game.id, push);

  if (!sameGame || force || !el.frame.getAttribute("src")) {
    clearTimeout(state.loadTimer);
    disconnectFrameObserver();
    setStageState("loading");
    el.frame.style.height = "760px";
    const source = force ? `${game.file}?reload=${Date.now()}` : game.file;
    el.frame.setAttribute("src", source);
    state.loadTimer = setTimeout(() => setStageState("error"), 15000);
  }

  if (moveToStage) {
    el.stage.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  }
}

el.directory.addEventListener("click", event => {
  const link = event.target.closest("[data-game]");
  if (!link) return;
  event.preventDefault();
  loadGame(link.dataset.game, { push: true, moveToStage: true });
});

el.frame.addEventListener("load", () => {
  clearTimeout(state.loadTimer);
  setStageState("ready");
  syncFrameHeight();
  observeFrameSize();
});

el.frame.addEventListener("error", () => {
  clearTimeout(state.loadTimer);
  setStageState("error");
});

el.retry.addEventListener("click", () => loadGame(state.game, { push: false, force: true }));
window.addEventListener("popstate", () => loadGame(requestedGame(), { push: false }));
window.addEventListener("resize", syncFrameHeight);

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    revealObserver.unobserve(entry.target);
  });
}, { threshold: .1 });

document.querySelectorAll(".reveal").forEach(item => revealObserver.observe(item));
loadGame(requestedGame(), { push: false, force: true });

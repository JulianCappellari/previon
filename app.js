"use strict";

const icons = {
  install: '<path d="M12 3v11m-4-4 4 4 4-4M5 15v5h14v-5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  up: '<path d="M12 20V5m-6 6 6-6 6 6"/>',
  play: '<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6z" fill="currentColor" stroke="none"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  users: '<path d="M15.5 21v-2a4 4 0 0 0-4-4h-5a4 4 0 0 0-4 4v2m19 0v-2a4 4 0 0 0-3-3.9M16 3.2a4 4 0 0 1 0 7.6"/><circle cx="9" cy="7" r="4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shuffle: '<path d="M3 6h3c4 0 6 12 11 12h4m-4-4 4 4-4 4M3 18h3c1.7 0 3.1-2.1 4.4-5M15 6h6m-4-4 4 4-4 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10.5 18h3"/>',
  die: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 7.5h.01m4.49 4.5h.01m4.49 4.5h.01" stroke-width="3.5"/>'
};

const byId = id => document.getElementById(id);
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const html = value => String(value).replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const catalogById = Object.fromEntries(CATALOG.map(config => [config.id, config]));
const tableMaximum = Math.max(...CATALOG.map(config => config.max || 8));
const numberFormat = new Intl.NumberFormat("es-AR");
const amount = value => numberFormat.format(value);
const dialog = byId("dialog");
const playView = byId("game-view");
const tableKey = "previon.table.v1";
const gameStorage = PrevionPwa.installedWindow ? "localStorage" : "sessionStorage";
const sessionKey = PrevionPwa.installedWindow ? "previon.standalone.game.v1" : "previon.game.v1";
const cupKey = PrevionPwa.installedWindow ? "previon.standalone.cup.v1" : "previon.cup.v1";
const playedKey = "previon.played.v1";
const forecastKey = "previon.forecast.v1";
const carnetKey = "previon.carnet.v1";
const favKey = "previon.favs.v1";
const CUP_POINTS = [100, 75, 55, 40, 30, 20, 15, 10, 6, 4, 2, 1];
const cupPseudo = {
  id: "__cup", title: "Copa de la Previa", category: "Torneo", color: "#fedd33", min: 3, max: 12, time: "Duración variable", module: true,
  options: [
    { name: "count", legend: "Cantidad de juegos", default: 3, choices: [{ value: 3, label: "3 juegos" }, { value: 5, label: "5 juegos" }, { value: 7, label: "7 juegos" }] },
    { name: "pace", legend: "Ritmo", default: "variado", choices: [{ value: "variado", label: "Variado" }, { value: "agil", label: "Ágil" }, { value: "estrategico", label: "Estratégico" }] },
    { name: "limit", legend: "Tiempo máximo estimado", default: 0, choices: [
      { value: 0, label: "Sin límite" }, { value: 30, label: "30 min" }, { value: 45, label: "45 min" },
      { value: 60, label: "60 min" }, { value: 90, label: "90 min" }
    ] }
  ]
};
const actions = ["brief", "pass", "turn", "result", "final"];

let filter = "Todos";
let query = "";
let suggestion = null;
const suggestionHistory = new Map();
let playedInMemory = null;
let setupGame = null;
let cupDraft = null;
let timer = null;
let clockIds = [];
let playClock = null;
let table = read("localStorage", tableKey, []);
let game = read(gameStorage, sessionKey, null);
let cup = read(gameStorage, cupKey, null);
const leagueKey = "previon.league.v1", optsKey = "previon.opts.v1";
let league = read("localStorage", leagueKey, {});
let nightOpts = { antigoogle: false, previa: false, ...read("localStorage", optsKey, {}) };
if (!league || typeof league !== "object" || Array.isArray(league)) league = {};
let playing = false;

if (Previon.validatePlayers(table, 2, tableMaximum)) table = [];
if (!validSession(game)) game = null;
if (!game?.mod || !Array.isArray(cup?.games) || !cup.games.every(id => Kit.games[id]) ||
    cup.games[cup.idx] !== game.id || !Array.isArray(cup.totals) || cup.totals.length !== game.players.length ||
    (cup.currentSeed !== undefined && cup.currentSeed !== game.initialSeed) ||
    !Array.isArray(cup.history) || !Array.isArray(cup.players) || cup.players.length !== game.players.length ||
    !cup.players.every((name, i) => name === game.players[i])) cup = null;
if (game?.stage === "turn") game.stage = "pass";
if (game?.mod) game.revealed = false;

function read(storage, key, fallback) {
  try {
    const raw = window[storage].getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(storage, key, value) {
  try {
    window[storage].setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Play remains available in memory if storage is disabled or full.
    return false;
  }
}

Kit.useDrawStorage({
  read: key => read("localStorage", "previon.draw.v1." + key, null),
  write: (key, value) => write("localStorage", "previon.draw.v1." + key, value)
});

function newSeed(id) {
  return Kit.nextSeed(id, () => window.crypto.getRandomValues(new Int32Array(1))[0]);
}

function newGame(config, names, options) {
  const seed = newSeed(config.id);
  const state = config.module ? Kit.games[config.id].create(names, options, seed) :
    Previon.create(config, names, options, BANK, Kit.rng({ seed }), { kit: Kit, seed });
  if (Kit.trackDuration(config, state)) state.activeMs = 0;
  return state;
}

function validModSession(state) {
  const def = Kit.games[state.id];
  return Boolean(def) && state.v === 1 && !Previon.validatePlayers(state.players, def.min, def.max || 8) &&
    Number.isInteger(state.seed) && Array.isArray(state.scores) && state.scores.length === state.players.length &&
    typeof state.done === "boolean";
}

function validSession(state) {
  if (state?.mod) return validModSession(state);
  if (!state || state.version !== 1 || !Object.hasOwn(catalogById, state.id) || !actions.includes(state.stage)) return false;
  if (Previon.validatePlayers(state.players, catalogById[state.id].min)) return false;
  const playerCount = state.players.length;
  const rotating = ["domino", "lectura"].includes(state.id);
  if (rotating ? state.rounds !== playerCount : ![3, 5].includes(state.rounds)) return false;
  if (!Number.isInteger(state.round) || state.round < 0 || state.round >= state.rounds) return false;
  if (!Array.isArray(state.deck) || (state.id !== "futbol" &&
    (state.deck.length !== state.rounds || !state.deck.every(position => Number.isInteger(position) && BANK[state.id][position])))) return false;
  if (!Array.isArray(state.scores) || state.scores.length !== playerCount || !state.scores.every(Number.isSafeInteger)) return false;
  if (!Array.isArray(state.boosts) || state.boosts.length !== playerCount || !state.boosts.every(value => typeof value === "boolean")) return false;
  if (!Array.isArray(state.answers) || state.answers.length > playerCount || typeof state.phrase !== "string") return false;
  if (!Number.isInteger(state.clueCount) || state.clueCount < 1 || state.clueCount > 3) return false;
  if (state.id === "lectura" && (!Array.isArray(state.secrets) || state.secrets.length !== state.rounds ||
    !state.secrets.every((secret, round) => Number.isInteger(secret) && secret >= 0 && secret < BANK.lectura[state.deck[round]].options.length))) return false;
  if (["result", "final"].includes(state.stage)) {
    return Array.isArray(state.result?.deltas) && state.result.deltas.length === playerCount && state.result.deltas.every(Number.isSafeInteger);
  }
  if (state.stage === "brief") return true;
  const segments = state.id === "domino" ? ["story", "vote"] : state.id === "lectura" ? ["write", "guess"] : ["answer"];
  return segments.includes(state.segment) && Number.isInteger(state.cursor) && state.cursor >= 0 && state.cursor < Previon.turnOrder(state).length;
}

function renderIcons() {
  document.querySelectorAll("[data-icon]").forEach(node => {
    node.innerHTML = icon(node.dataset.icon);
  });
}

function isLiveGame() {
  return game && (game.mod ? Boolean(cup) || (!game.done && !forecastOutdated()) : game.stage !== "final");
}

function playedGames() {
  const entries = playedInMemory ?? read("localStorage", playedKey, []);
  return Array.isArray(entries) ? entries.filter(entry => entry && Object.hasOwn(catalogById, entry.id) &&
    Number.isInteger(entry.seed)).slice(-120) : [];
}

function savePlayed(entries) {
  const recent = entries.slice(-120);
  playedInMemory = write("localStorage", playedKey, recent) ? null : recent;
}

function canRateGame() {
  return game && Number.isInteger(game.initialSeed) && (game.mod ? game.done : game.stage === "final");
}

const isCurrentPlay = entry => entry.id === game.id && entry.seed === game.initialSeed;

function recordPlayed() {
  if (!canRateGame()) return;
  const entries = playedGames();
  if (entries.some(isCurrentPlay)) return;
  entries.push({ id: game.id, seed: game.initialSeed, ...Kit.measuredPlay(catalogById[game.id], game) });
  savePlayed(entries);
}

function ratingPanel() {
  if (!canRateGame()) return "";
  const rating = playedGames().find(isCurrentPlay)?.rating;
  return `<fieldset class="game-rating">
    <legend>¿Les gustó este juego?</legend>
    <div class="dialog-actions">
      <button class="button button-outline" type="button" data-action="rate-game" data-value="1" aria-pressed="${rating === 1}">Jugaríamos otra vez</button>
      <button class="button button-outline" type="button" data-action="rate-game" data-value="-1" aria-pressed="${rating === -1}">Preferimos otro estilo</button>
    </div>
    <p id="rating-status" class="helper" role="status">${rating === 1 || rating === -1 ? "Opinión registrada para futuras sugerencias." : "Opcional. Ayuda a elegir qué jugar después."}</p>
  </fieldset>`;
}

function rateGame(value) {
  if (!playing || !canRateGame() || (value !== "1" && value !== "-1")) return;
  const entries = playedGames();
  const entry = entries.find(isCurrentPlay);
  if (!entry) return;
  if (entry.rating === Number(value)) delete entry.rating;
  else entry.rating = Number(value);
  savePlayed(entries);
  playView.querySelectorAll('[data-action="rate-game"]').forEach(button => {
    button.setAttribute("aria-pressed", String(entry.rating === Number(button.dataset.value)));
  });
  byId("rating-status").textContent = entry.rating ? "Opinión registrada para futuras sugerencias." : "Opinión retirada.";
}

function syncPlayTime(stopping = false) {
  const now = performance.now();
  if (playClock?.state === game) Kit.bumpPlayTime(game, now - playClock.from);
  const measuring = !stopping && playing && !document.hidden && !dialog.open && Number.isFinite(game?.activeMs) && !canRateGame();
  playClock = measuring ? { state: game, from: now } : null;
}

function saveGame(stopping = false) {
  syncPlayTime(stopping);
  if (playing && game && !game.mod) Kit.showDraw(game, game.id === "futbol" ? "fechas" : "cartas", game.round);
  recordPlayed();
  if (game?.id === "prode-banda" && game.phase === "waiting") {
    const saved = read("localStorage", forecastKey, null);
    if (!game.forecastId) {
      game.forecastId = Date.now() + "-" + game.seed;
      write("localStorage", forecastKey, { ...game, paused: true, revealed: false });
    } else if (game.done && saved?.forecastId === game.forecastId && !saved.done) {
      write("localStorage", forecastKey, { forecastId: game.forecastId, done: true });
    }
  }
  write(gameStorage, sessionKey, game ? { ...game, paused: !playing } : null);
}

function parkedForecast() {
  const saved = read("localStorage", forecastKey, null);
  return saved?.id === "prode-banda" && !saved.done && saved.phase === "waiting" &&
    typeof saved.forecastId === "string" && validModSession(saved) &&
    saved.fixtures?.length === 4 && saved.picks?.length === saved.players.length ? saved : null;
}

function forecastOutdated() {
  if (game?.id !== "prode-banda" || !game.forecastId) return false;
  const saved = read("localStorage", forecastKey, null);
  return Boolean(saved && (saved.done || saved.cancelled || saved.forecastId !== game.forecastId));
}

function saveCup() {
  write(gameStorage, cupKey, cup);
}

function defaultOpts(id) {
  return Object.fromEntries((Kit.games[id].options || []).map(option => [option.name, option.default]));
}

function suggestCup(names, { count, pace, limit }, previous = []) {
  const history = playedGames();
  const estimates = Kit.playTimeEstimates(CATALOG, names.length, history);
  const plan = Kit.planCup(CATALOG, {
    size: names.length, count, pace, limit, seed: newSeed("copa-previa"), history: history.map(entry => entry.id), previous, estimates, opinions: history
  });
  cupDraft = { names, count, pace, limit, plan, proposed: previous.concat(plan?.games || []).slice(-count * 5) };
  if (!plan) {
    const minimum = Kit.minimumCupTime(CATALOG, names.length, count, estimates);
    const message = Number.isFinite(minimum) ?
      "Para " + count + " juegos y " + names.length + " personas, el recorrido más corto tiene un máximo estimado de " +
        minimum + " min. Ampliá el límite o elegí menos juegos." :
      "Faltan juegos compatibles para esta mesa.";
    showDialog("Ajustá la copa", `<p class="helper">${html(message)}</p>
      <div class="dialog-actions">${actionButton("Volver a la mesa", "cup-edit")}</div>`, cupPseudo);
    return;
  }
  const minutes = plan.minMinutes === plan.maxMinutes ? plan.minMinutes : plan.minMinutes + "–" + plan.maxMinutes;
  showDialog("Tu recorrido para la copa", `
    <p class="helper">${names.length} jugadores · ${plan.games.length} juegos · ${minutes} min estimados.
      ${limit ? "Límite de " + limit + " min. " : ""}${plan.unfamiliar} de ${plan.games.length} fuera del historial reciente.</p>
    <ol class="result-list">${plan.games.map((id, index) => {
      const { title, category, time } = catalogById[id];
      const estimate = estimates.get(id);
      const preference = plan.favorites[id] === "game" ? "Lo volverían a jugar" : plan.favorites[id] === "family" ? "Les gusta este tipo de juego" : "";
      const tags = [category, estimate ? "Tiempo ajustado" : "", preference].filter(Boolean).join(" · ");
      return `<li><span><strong>${index + 1}. ${html(title)}</strong><small>${html(tags)}</small></span><span>${html(estimate ? Kit.durationLabel(estimate) : time)}</span></li>`;
    }).join("")}</ol>
    ${isLiveGame() ? '<p class="setup-note alert">Al empezar se va a reemplazar la partida en pausa.</p>' : ""}
    <div class="dialog-actions">
      ${actionButton("Editar mesa", "cup-edit", "users", "clear")}
      ${actionButton("Otro recorrido", "cup-reroll", "shuffle", "outline")}
      ${actionButton("Empezar copa", "cup-start")}
    </div>`, cupPseudo);
}

function startCup() {
  if (!cupDraft?.plan || !dialog.open) return;
  const { names, plan: { games } } = cupDraft;
  cupDraft = null;
  dialog.close();
  cup = { players: names, games, idx: 0, totals: names.map(() => 0), history: [], awarded: -1 };
  startCupGame();
}

function startCupGame() {
  const id = cup.games[cup.idx];
  game = newGame(catalogById[id], cup.players, defaultOpts(id));
  cup.currentSeed = game.initialSeed;
  saveCup();
  play();
}

function cupRanks(scores) {
  const order = scores.map((score, seat) => ({ score, seat })).sort((a, b) => b.score - a.score);
  const points = Array(scores.length);
  order.forEach((row, index) => {
    const rank = index > 0 && row.score === order[index - 1].score ? points[order[index - 1].seat].rank : index;
    points[row.seat] = { rank, pts: CUP_POINTS[Math.min(rank, CUP_POINTS.length - 1)] };
  });
  return points;
}

function cupAdvance() {
  if (!cup || !game?.done || game.id !== cup.games[cup.idx]) return;
  if (cup.awarded !== cup.idx) {
    cupRanks(game.scores).forEach((row, seat) => { cup.totals[seat] += row.pts; });
    cup.history.push({ id: game.id, winners: cupRanks(game.scores).map((row, seat) => (row.rank === 0 ? seat : -1)).filter(seat => seat >= 0) });
    cup.awarded = cup.idx;
  }
  if (cup.idx + 1 < cup.games.length) {
    cup.idx++;
    startCupGame();
    return;
  }
  const finished = cup;
  cup = null;
  game = null;
  saveCup();
  saveGame();
  showHome();
  const order = finished.players.map((name, seat) => ({ name, total: finished.totals[seat] })).sort((a, b) => b.total - a.total);
  showDialog("Copa de la Previa: resultado final", `
    <p class="helper">${html(order[0].name)} levanta la copa${order.filter(row => row.total === order[0].total).length > 1 ? " (empatado en la punta)" : ""}.</p>
    <ol class="result-list">${order.map((row, index) => `<li${row.total === order[0].total ? ' class="winner"' : ""}><span><strong>${index + 1}. ${html(row.name)}</strong></span><span class="points">${row.total} pts</span></li>`).join("")}</ol>
    <h3>Ganadores por juego</h3>
    <ul class="result-list">${finished.history.map(entry => `<li><span><strong>${html(catalogById[entry.id].title)}</strong><small>${entry.winners.map(seat => html(finished.players[seat])).join(", ")}</small></span></li>`).join("")}</ul>
    <div class="dialog-actions"><button class="button button-dark" type="button" data-action="close">Cerrar</button></div>`, cupPseudo);
}

function setTable(names) {
  table = names;
  write("localStorage", tableKey, names);
  byId("table-count").textContent = names.length;
  byId("table-count").hidden = names.length === 0;
}

function renderCatalog() {
  const seen = new Set();
  const choices = [{ category: "Todos" }, { category: "Favoritos" }, { category: "Nuevos" }, ...CATALOG.filter(({ category }) => !seen.has(category) && seen.add(category))];
  byId("filters").innerHTML = choices.map(({ category, color }) => `
    <button type="button" class="filter" data-action="filter" data-value="${html(category)}" aria-pressed="${filter === category}">
      ${color ? `<span class="filter-dot" style="--color:${color}" aria-hidden="true"></span>` : category === "Favoritos" ? "★" : icon("grid")}
      ${html(category)}
    </button>`).join("");

  const visible = visibleGames();
  const favs = favorites();
  byId("game-grid").innerHTML = (visible.length ? "" : `<p class="empty-note">${filter === "Favoritos" && !query ? "Todavía no marcaste favoritos. Tocá la ★ de un juego para tenerlo a mano." : "No hay juegos que coincidan" + (query ? " con «" + html(query) + "»" : "") + "."}</p>`) + visible.map(config => `
    <article class="game-card" style="--color:${config.color}; --cover:${config.cover || config.color}">
      <button class="fav-button" type="button" data-action="fav" data-game="${config.id}" aria-pressed="${favs.includes(config.id)}" aria-label="Favorito: ${html(config.title)}">${favs.includes(config.id) ? "★" : "☆"}</button>
      <div class="cover">
        <img src="assets/${html(config.image)}" alt="" width="440" height="440" loading="lazy" decoding="async">
        <span class="cover-tag">${config.category}</span>
      </div>
      <div class="card-body">
        <h3>${config.title}</h3>
        <p>${config.summary}</p>
        <div class="card-footer">
          ${metadata(config)}
          <button class="card-launch" type="button" data-action="details" data-game="${config.id}" aria-label="Jugar a ${config.title}">${icon("arrow")}</button>
        </div>
      </div>
    </article>`).join("");
  byId("filter-feedback").textContent = visible.length === 1 ? "Un juego disponible" : visible.length + " juegos disponibles";
}

function favorites() {
  const saved = read("localStorage", favKey, []);
  return Array.isArray(saved) ? saved.filter(id => typeof id === "string" && Object.hasOwn(catalogById, id)) : [];
}

function toggleFavorite(id) {
  if (!Object.hasOwn(catalogById, id)) return false;
  const list = favorites();
  const on = !list.includes(id);
  write("localStorage", favKey, on ? [...list, id] : list.filter(item => item !== id));
  return on;
}

const searchKey = value => String(value).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

function visibleGames() {
  const favs = favorites();
  const words = searchKey(query).split(/\s+/).filter(Boolean);
  const list = CATALOG.filter(config => {
    if (filter === "Favoritos" ? !favs.includes(config.id) :
      filter === "Nuevos" ? !(config.recent || config.options?.some(option => option.name === "edition")) :
      filter !== "Todos" && config.category !== filter) return false;
    const haystack = searchKey(config.title + " " + config.category + " " + config.summary);
    return words.every(word => haystack.includes(word));
  });
  // Con la lista completa y sin búsqueda, los favoritos van primero (el orden interno no cambia).
  return filter === "Todos" && !words.length ? [...list.filter(c => favs.includes(c.id)), ...list.filter(c => !favs.includes(c.id))] : list;
}

function metadata(config, time = config.time) {
  return `<div class="metadata"><span>${icon("users")} ${config.min}–${config.max || 8} jugadores</span><span>${icon("clock")} ${html(time)}</span></div>`;
}

function toggleViews(toPlay) {
  playing = toPlay;
  byId("home-view").hidden = toPlay;
  byId("home-nav").hidden = toPlay;
  byId("table-button").hidden = toPlay;
  byId("site-footer").hidden = toPlay;
  byId("leave-button").hidden = !toPlay;
  playView.hidden = !toPlay;
}

function showHome(moveFocus = true) {
  stopTimer();
  toggleViews(false);
  playView.replaceChildren();
  byId("resume-slot").innerHTML = isLiveGame() ? `
    <div class="resume-card"><p>${cup ? "Copa en pausa · " : "Partida en pausa · "}${catalogById[game.id].title}</p>
      <div class="resume-actions"><button class="button button-outline" type="button" data-action="discard">Cancelar partida</button>
      <button class="button button-dark" type="button" data-action="resume">Retomar ${icon("arrow")}</button></div></div>` : "";
  if (moveFocus) {
    byId("catalog-title").focus({ preventScroll: true });
    byId("juegos").scrollIntoView();
  }
}

function play() {
  toggleViews(true);
  saveGame();
  renderPlay();
}

function showDialog(title, body, config) {
  dialog.innerHTML = `<div class="dialog-head" style="--accent:${config?.color || "var(--lemon)"}">
      <div><h2 id="dialog-title" tabindex="-1">${title}</h2>${config ? `<p>${config.category} · ${config.min}–${config.max || 8} jugadores · ${config.time}</p>` : ""}</div>
      <button class="button button-outline icon-button" type="button" data-action="close" aria-label="Cerrar">${icon("close")}</button>
    </div><div class="dialog-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  syncPlayTime();
  dialog.scrollTop = 0;
  byId("dialog-title").focus();
}

const KEY_TERMS = new RegExp([
  "«[^»]{1,60}»", String.raw`\$\s?\d[\d.,]*`,
  String.raw`\b\d+[.,]?\d*\s?(?:%|puntos?|pts|segundos?|minutos?|rondas?|fichas?|cartas?|veces|personas|turnos?|equipos?|pistas?|intentos|errores)`,
  String.raw`\b(?:ganás|ganan|gana|perdés|pierden|pierde|sumás|suman|suma|restás|restan|resta|cobrás|cobra|cobran|eliminada?|eliminado)\b`,
  String.raw`\ben (?:privado|secreto)\b`, String.raw`\ba la vez\b`, String.raw`\bempate\b`, String.raw`\bnunca\b`, String.raw`\bsolo\b`
].join("|"), "giu");

/* Convierte una regla en líneas cortas: la primera oración (o el primer tramo) en negrita y las cifras y verbos de puntaje resaltados. */
function ruleHtml(text) {
  const mark = value => html(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const sentences = String(text).split(/(?<=[.!?…])\s+(?=[«"¿¡A-ZÁÉÍÓÚÑ0-9])/u).map(part => part.trim()).filter(Boolean);
  const emphasize = value => mark(value).replace(KEY_TERMS, (match, offset, whole) =>
    whole.lastIndexOf("<", offset) > whole.lastIndexOf(">", offset) ? match : "<strong>" + match + "</strong>");
  // La idea principal va en negrita: la oración completa si es corta; si es larga, solo su primer tramo (hasta la coma).
  const lead = sentence => {
    if (sentence.split(/\s+/).length <= 12) return `<strong>${mark(sentence)}</strong>`;
    const [head, ...rest] = sentence.split(/(?<=[,:;])\s+/u);
    return rest.length && head.split(/\s+/).length <= 9 ? `<strong>${mark(head)}</strong> ${emphasize(rest.join(" "))}` : emphasize(sentence);
  };
  if (sentences.length > 1) {
    return `<span class="rule-lead">${lead(sentences[0])}</span>${sentences.slice(1).map(part => `<span class="rule-line">${emphasize(part)}</span>`).join("")}`;
  }
  const [head, ...tail] = String(text).split(/(?<=[,:;])\s+/u);
  if (tail.length && head.split(/\s+/).length <= 9 && !text.includes("**")) {
    return `<span class="rule-lead"><strong>${mark(head)}</strong></span><span class="rule-line">${emphasize(tail.join(" "))}</span>`;
  }
  return `<span class="rule-lead">${emphasize(String(text))}</span>`;
}

function showRules(config) {
  const resumable = isLiveGame() && game.id === config.id;
  const parked = config.id === "prode-banda" && !resumable && parkedForecast();
  const editions = config.options?.find(option => option.name === "edition")?.choices.slice(1);
  showDialog(config.title, `
    <ol class="rules-list">${config.rules.map(rule => `<li>${ruleHtml(rule)}</li>`).join("")}</ol>
    ${editions ? Kit.helper("Versiones en el armado de mesa · " + editions.map(({ label }) => label).join(" · ")) : ""}
    ${parked && isLiveGame() ? '<p class="helper">Retomar la fecha reemplaza la partida que tenés en pausa.</p>' : ""}
    <div class="dialog-actions">
      ${resumable ? `<button class="button button-dark" type="button" data-action="resume">Retomar partida ${icon("arrow")}</button>` : ""}
      ${resumable ? `<button class="button button-outline" type="button" data-action="discard">Cancelar partida</button>` : ""}
      ${parked ? actionButton("Retomar fecha guardada", "resume-forecast") : ""}
      <button class="button ${resumable || parked ? "button-outline" : "button-dark"}" type="button" data-action="setup" data-game="${config.id}">${resumable || parked ? "Nueva partida" : "Armar partida"} ${icon("arrow")}</button>
      ${config.id === "copa-saber-futbol" ? actionButton("Ver Carnet de Hincha", "football-history", "arrow", "outline") : ""}
    </div>`, config);
}

function playerFields(names, minimum) {
  return names.map((name, index) => `
    <div class="player-row">
      <label class="field" for="player-${index}">Jugador ${index + 1}
        <input id="player-${index}" name="player" value="${html(name)}" placeholder="Nombre" maxlength="24" autocomplete="off" required>
      </label>
      ${names.length > minimum ? `<button class="button button-outline icon-button" type="button" data-action="remove-player" data-index="${index}" aria-label="Quitar jugador ${index + 1}">${icon("minus")}</button>` : ""}
    </div>`).join("");
}

function showSetup(config, draft) {
  setupGame = config || null;
  const minimum = config?.min || 2;
  const names = (draft?.names || table).slice();
  while (names.length < minimum) names.push("");
  const rotating = ["domino", "lectura"].includes(config?.id);
  const replaceDate = config?.id === "prode-banda" && parkedForecast();
  const replace = config && (isLiveGame() || replaceDate);
  const maximum = config ? config.max || 8 : tableMaximum;

  showDialog(config ? "Armá la mesa" : "Mi mesa", `
    <form class="setup-form" id="setup-form" novalidate>
      <p class="setup-note">Cargá los nombres en el orden en que van a pasarse el celu.</p>
      <div class="player-fields" id="player-fields">${playerFields(names, minimum)}</div>
      <div><button class="button button-outline" id="add-player" type="button" data-action="add-player" ${names.length >= maximum ? "disabled" : ""}>${icon("plus")} Agregar jugador</button></div>
      ${config?.module ? config.options.map(option => choices(option.name, option.legend, option.choices, draft?.[option.name] ?? option.default, true)).join("") : ""}
      ${config && !rotating && !config.module ? choices("rounds", "Cantidad de rondas", [{ value: 3, label: "3 rondas" }, { value: 5, label: "5 rondas" }], 3, true) : ""}
      ${rotating ? '<p class="setup-note">Van a jugar una ronda por persona.</p>' : ""}
      ${replaceDate ? '<p class="setup-note alert">Al empezar se van a borrar los pronósticos de la fecha guardada.</p>' : ""}
      ${config && isLiveGame() && (!replaceDate || game.id !== "prode-banda") ? '<p class="setup-note alert">Al empezar se va a reemplazar la partida en pausa.</p>' : ""}
      <p class="error" id="dialog-error" role="alert" tabindex="-1"></p>
      <div class="dialog-actions">
        ${config && config.id !== "__cup" ? `<button class="button button-clear" type="button" data-action="details" data-game="${config.id}">Volver a las reglas</button>` : ""}
        <button class="button button-dark" type="submit">${config?.id === "__cup" ? "Ver recorrido" : config ? replace ? "Reemplazar y jugar" : "Empezar partida" : "Guardar mesa"} ${icon("arrow")}</button>
      </div>
    </form>`, config);
}

function currentNames() {
  return [...dialog.querySelectorAll('input[name="player"]')].map(input => input.value);
}

function resizeTable(action, index) {
  const names = currentNames();
  const min = setupGame?.min || 2;
  const max = setupGame ? setupGame.max || 8 : tableMaximum;
  if (action === "add-player" && names.length < max) {
    index = names.length;
    names.push("");
  } else if (action === "remove-player" && names.length > min) {
    names.splice(index, 1);
    index = Math.min(index, names.length - 1);
  } else {
    return;
  }
  byId("player-fields").innerHTML = playerFields(names, min);
  byId("add-player").disabled = names.length >= max;
  byId("dialog-error").textContent = "";
  byId("player-" + index).focus();
}

function displayError(id, message) {
  const error = byId(id);
  error.textContent = message;
  error.focus();
}

function saveSetup(form) {
  const names = currentNames().map(name => name.trim());
  const error = Previon.validatePlayers(names, setupGame?.min, setupGame ? setupGame.max || 8 : tableMaximum);
  if (error) {
    displayError("dialog-error", error);
    return;
  }
  setTable(names);
  if (!setupGame) {
    dialog.close();
    return;
  }
  if (setupGame?.id === "__cup") {
    const fields = new FormData(form);
    suggestCup(names, { count: Number(fields.get("count")) || 3, pace: fields.get("pace"), limit: Number(fields.get("limit")) || 0 });
    return;
  }
  cup = null;
  saveCup();
  if (setupGame?.module) {
    if (setupGame.id === "prode-banda") {
      const parked = parkedForecast();
      if (parked) write("localStorage", forecastKey, { forecastId: parked.forecastId, cancelled: true });
    }
    const opts = Object.fromEntries([...new FormData(form).entries()].map(([key, value]) => [key, /^-?\d+$/.test(value) ? Number(value) : value]));
    game = newGame(setupGame, names, opts);
  } else if (setupGame) {
    game = newGame(setupGame, names, Number(new FormData(form).get("rounds")));
  }
  dialog.close();
  if (setupGame) play();
}

function choices(name, legend, options, selected, inline = false) {
  return `<fieldset>
    <legend>${html(legend)}</legend>
    <div class="options${inline ? " options-inline" : ""}">
      ${options.map(({ value, label, hint }) => `
        <label class="option">
          <input type="radio" name="${name}" value="${html(value)}" ${selected === value ? "checked" : ""} required>
          <span>${html(label)}${hint ? `<small>${html(hint)}</small>` : ""}</span>
        </label>`).join("")}
    </div>
  </fieldset>`;
}

function actionButton(label, action, symbol = "arrow", style = "dark") {
  return `<button class="button button-${style}" type="button" data-action="${action}">${html(label)} ${icon(symbol)}</button>`;
}

function playHeading(title, tag, cover = false) {
  return `<div class="play-card-head">
    ${cover ? `<span class="pass-icon">${icon("phone")}</span>` : ""}
    ${tag ? `<p>${html(tag)}</p>` : ""}
    <h1 id="play-heading" tabindex="-1">${html(title)}</h1>
  </div>`;
}

function callout(label, text) {
  return `<div class="callout">${label ? `<p class="callout-label">${html(label)}</p>` : ""}<p class="message">${html(text)}</p></div>`;
}

function helper(text) {
  return `<p class="helper">${html(text)}</p>`;
}

function playForm(fields, submitLabel, extra = "") {
  return `<form id="turn-form">
    ${fields}
    <p id="turn-error" class="error" role="alert" tabindex="-1"></p>
    <div class="dialog-actions">
      ${extra}
      <button class="button button-dark" type="submit">${submitLabel} ${icon("arrow")}</button>
    </div>
  </form>`;
}

function renderMod(focus) {
  stopTimer();
  const def = Kit.games[game.id];
  const config = catalogById[game.id];
  let view;
  if (game.done) {
    const ranks = cup ? cupRanks(game.scores) : null;
    const last = cup && cup.idx + 1 >= cup.games.length;
    view = {
      title: finalTitle(), tag: cup ? "Copa de la Previa · juego " + (cup.idx + 1) + " de " + cup.games.length : "Partida terminada",
      body: `${def.final ? def.final(game) : ""}${def.unranked ? "" : Kit.ranking(game.players, game.scores, def.fmt)}${flagNote()}${toastNote(def)}${ratingPanel()}
        ${game.id === "copa-saber-futbol" ? '<div class="dialog-actions">' + actionButton("Ver Carnet de Hincha", "football-history", "arrow", "outline") + '</div>' : ""}
        ${cup ? `<h2>Puntos de copa</h2><ul class="result-list">${game.players.map((name, seat) => `<li><span><strong>${html(name)}</strong><small>Acumulado: ${cup.totals[seat] + (cup.awarded === cup.idx ? 0 : ranks[seat].pts)} pts</small></span><span class="points gain">+${ranks[seat].pts}</span></li>`).join("")}</ul>
        <div class="dialog-actions">${actionButton(last ? "Ver resultado de la copa" : "Siguiente juego de la copa", "cup-next")}</div>` :
        `<div class="dialog-actions">${actionButton("Volver a los juegos", "home", "arrow", "outline")}${actionButton("Jugar de nuevo", "replay")}${actionButton("Sugerir otro juego", "recommend-next", "shuffle", "outline")}</div>`}`
    };
  } else {
    view = def.view(game);
  }
  const cover = !game.done && view.private != null && !game.revealed;
  if (cover) {
    view = {
      title: "Pasale el celu a " + game.players[view.private], tag: view.coverTag || view.tag || "Turno privado",
      body: `<p>El siguiente turno es privado. Tocá el botón cuando tengas el celu.</p>
        <button class="button button-dark" type="button" data-g="__reveal">Ver mi turno ${icon("arrow")}</button>`
    };
  }
  const progress = view.progress;
  playView.innerHTML = `
    <div style="--accent:${config.color}">
      <div class="play-top"><p>${html(config.title)}${flagBadge()}</p><span>${progress ? html(progress.label) + " " + progress.cur + " de " + progress.total : ""}</span></div>
      ${progress ? `<div class="step-progress" aria-hidden="true">${Array.from({ length: progress.total }, (_, index) =>
        `<span class="${index < progress.cur - 1 || game.done ? "filled" : index === progress.cur - 1 ? "current" : ""}"></span>`).join("")}</div>` : ""}
      <div class="play-card ${cover ? "pass-card" : ""}">
        ${playHeading(view.title, view.tag, cover)}
        <div class="play-body ${view.wide ? "play-wide" : ""}">${view.body}</div>
      </div>
      ${game.watch && game.watch.until && !game.done ? `<span hidden data-until="${game.watch.until}" data-expire="${html(game.watch.expire)}"></span>` : ""}
    </div>`;
  if (focus) {
    byId("play-heading").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

function flagBadge() {
  const flags = game.flags || {};
  const names = Object.keys(flags);
  return nightOpts.antigoogle && names.length ? ` <span title="Salió de la app durante el juego: ${html(names.map(n => n + " (" + flags[n] + ")").join(", "))}">🚩</span>` : "";
}

function flagNote() {
  const flags = game.flags || {};
  const names = Object.keys(flags);
  if (!nightOpts.antigoogle || !names.length) return "";
  return `<p class="helper">🚩 Salieron de la app durante un turno: ${html(names.map(n => n + " (" + flags[n] + ")").join(", "))}. No se castiga solo: lo decide la mesa.</p>`;
}

function toastNote(def) {
  if (!nightOpts.previa || def.coop || def.unranked) return "";
  const low = Math.min(...game.scores);
  const names = game.players.filter((_, i) => game.scores[i] === low);
  if (names.length === game.players.length) return "";
  return `<p class="helper">🥂 Brindis opcional: ${html(names.join(", "))} levantan el vaso (con lo que tengan, el agua vale). No cambia el puntaje.</p>`;
}

function recordLeague() {
  if (!game.mod || !game.done || game.recorded) return;
  game.recorded = true;
  const def = Kit.games[game.id];
  if (def.unranked) return;
  if (game.id === "copa-saber-futbol") recordFootballCup();
  const top = Math.max(...game.scores);
  // Un empate de toda la mesa (por ejemplo, un golpe donde los atraparon a todos en cero) no es una victoria para nadie.
  const everyoneTied = game.scores.every(value => value === top);
  game.players.forEach((name, i) => {
    const win = def.coop ? Boolean(game.won) : !everyoneTied && game.scores[i] === top;
    if (!Object.hasOwn(league, name)) Object.defineProperty(league, name, {
      value: { played: 0, wins: 0, points: 0 }, enumerable: true, writable: true, configurable: true
    });
    const row = league[name];
    row.played++;
    row.points += win ? 3 : 1;
    if (win) row.wins++;
  });
  write("localStorage", leagueKey, league);
}

function footballHistory() {
  const saved = read("localStorage", carnetKey, []);
  return Array.isArray(saved) ? saved.filter(row => row && typeof row.name === "string" &&
    Number.isInteger(row.played) && row.played > 0 && Array.isArray(row.totals) &&
    row.totals.length === Kit.footballAreas.length && row.totals.every(Number.isFinite)) : [];
}

function recordFootballCup() {
  const history = footballHistory();
  game.players.forEach((name, seat) => {
    let row = history.find(entry => Kit.norm(entry.name) === Kit.norm(name));
    if (!row) { row = { name, played: 0, totals: Kit.footballAreas.map(() => 0) }; history.push(row); }
    row.played++;
    row.totals = row.totals.map((total, area) => total + 20 * game.byArea[area][seat] / game.maxima[area]);
  });
  write("localStorage", carnetKey, history);
}

function showFootballHistory() {
  const rows = footballHistory().sort((a, b) => a.name.localeCompare(b.name, "es-AR"));
  showDialog("Carnet de Hincha", `
    <p class="helper">Promedio por área de las Copas del Saber que terminaste en este navegador. Cada área vale hasta 20 puntos.</p>
    ${rows.length ? rows.map(row => `<details class="carnet-player"><summary>${html(row.name)} · ${row.played} ${row.played === 1 ? "copa" : "copas"}</summary>
      ${Kit.list(Kit.footballAreas.map((area, i) => area + " · " + amount(Math.round(row.totals[i] / row.played * 10) / 10) + "/20"))}</details>`).join("") :
      '<p>Todavía no hay Copas del Saber terminadas.</p>'}
    <div class="dialog-actions">${actionButton("Cerrar", "close", "close")}</div>`);
}

function showLeague() {
  const rows = Object.entries(league).map(([name, r]) => ({ name, ...r })).sort((a, b) => b.points - a.points || b.wins - a.wins);
  const awards = [];
  if (rows.length) awards.push("🏆 Balón de Oro: " + rows[0].name);
  if (rows.length > 1) awards.push("🧊 Pecho Frío: " + rows[rows.length - 1].name);
  const rev = rows.filter(r => r.played >= 2).sort((a, b) => b.wins / b.played - a.wins / a.played)[0];
  if (rev) awards.push("⭐ Mejor efectividad: " + rev.name + " (" + Math.round(100 * rev.wins / rev.played) + " % de victorias)");
  showDialog("Liga de la Banda y ajustes", `
    ${rows.length ? `<ol class="result-list">${rows.map((r, i) => `<li><span><strong>${i + 1}. ${html(r.name)}</strong><small>${r.played} juegos · ${r.wins} victorias</small></span><span class="points">${r.points} pts</span></li>`).join("")}</ol>
      <p class="helper">${html(awards.join(" · "))}</p>` : '<p class="helper">Todavía no hay partidas. Cada juego terminado suma 3 puntos al ganador y 1 al resto.</p>'}
    <fieldset><legend>Opciones de la noche</legend>
      <label class="option"><input type="checkbox" data-opt="antigoogle" ${nightOpts.antigoogle ? "checked" : ""}><span>Anti-Google 🚩<small>Marca a quien sale de la app durante su turno privado. No castiga solo.</small></span></label>
      <label class="option"><input type="checkbox" data-opt="previa" ${nightOpts.previa ? "checked" : ""}><span>Capa Previa 🥂<small>Sugiere un brindis opcional (agua incluida) para quien quedó último. Nunca cambia el puntaje.</small></span></label>
    </fieldset>
    <div class="dialog-actions"><button class="button button-outline" type="button" data-action="league-reset">Borrar la liga</button><button class="button button-dark" type="button" data-action="close">Cerrar</button></div>`);
}

function finalTitle() {
  const def = Kit.games[game.id];
  if (def.unranked) return "Cerraron la charla";
  const standings = Kit.standings(game.players, game.scores);
  const leaders = standings.filter(person => person.score === standings[0].score);
  if (def.coop) return game.won ? "¡Ganaron todos!" : "Perdieron todos";
  return leaders.length === 1 ? "Ganó " + leaders[0].name : "Empate en la punta";
}

function modAct(name, value, form) {
  const def = Kit.games[game.id];
  if (name === "__reveal") {
    game.revealed = true;
    if (game.watch && game.watch.ms && !game.watch.until) game.watch.until = Date.now() + game.watch.ms;
    saveGame();
    renderMod(true);
    return;
  }
  const error = forecastOutdated() ? "Esta fecha ya cambió en otra pestaña. Volvé al catálogo para retomar la guardada." : def.act(game, name, value);
  if (error) {
    const slot = form?.querySelector("[data-error]") || byId("play-error");
    if (slot) {
      slot.textContent = error;
      slot.focus();
    } else {
      showDialog("Revisá esto", `<p>${html(error)}</p><div class="dialog-actions"><button class="button button-dark" type="button" data-action="close">Entendido</button></div>`);
    }
    return;
  }
  if (game.stay) delete game.stay;
  else game.revealed = false;
  game.step++;
  recordLeague();
  saveGame();
  renderMod(true);
}

function renderPlay(focus = true, draft = "") {
  stopTimer();
  if (game.mod) {
    renderMod(focus);
    return;
  }
  const config = catalogById[game.id];
  const card = Previon.getCard(game, BANK);
  let panel;

  switch (game.stage) {
    case "brief": panel = briefPanel(card); break;
    case "pass": panel = passPanel(); break;
    case "turn": panel = turnPanel(card, draft); break;
    case "result": panel = resultPanel(card); break;
    case "final": panel = finalPanel(); break;
  }

  const roundName = game.id === "futbol" ? "Fecha" : "Ronda";
  playView.innerHTML = `
    <div style="--accent:${config.color}">
      <div class="play-top"><p>${config.title}</p><span>${roundName} ${game.round + 1} de ${game.rounds}</span></div>
      <div class="step-progress" aria-hidden="true">${Array.from({ length: game.rounds }, (_, index) =>
        `<span class="${index < game.round || game.stage === "final" ? "filled" : index === game.round ? "current" : ""}"></span>`).join("")}</div>
      <div class="play-card ${game.stage === "pass" ? "pass-card" : ""}">
        ${playHeading(panel.title, panel.tag, game.stage === "pass")}
        <div class="play-body">${panel.body}</div>
      </div>
    </div>`;

  if (focus) {
    byId("play-heading").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

function briefPanel(card) {
  let title, lead, note;
  switch (game.id) {
    case "domino":
      title = "Una historia en tres partes";
      lead = card.scene;
      note = "Narran " + Previon.storytellers(game).map(seat => game.players[seat]).join(" → ") + ". Los giros se muestran por separado. " + (Previon.roundRule(game)?.[0] || "");
      break;
    case "codigo":
      title = "Un código por descifrar";
      lead = "Tres dígitos distintos y un intento por persona.";
      note = "Cada jugador arranca con una pista y decide si pide más. El código puede empezar con cero.";
      break;
    case "subasta":
      title = "¿Cuánto confiás en tu número?";
      lead = card.question;
      note = "Cada persona elige su estimación y su margen en privado. La cifra real aparece al final.";
      break;
    case "futbol": {
      title = "Todos al punto penal";
      lead = "Cada persona patea un penal y ataja otro. Elegí pensando en los dos rivales.";
      const profile = Previon.penaltyProfile(game);
      note = profile ? profile.title + " · Atajada +" + profile.save + " · Cada tiro muestra cuánto paga." :
        Number.isInteger(game.initialSeed) ? "Gol común +1 · Gol al ángulo +2 · Atajada +2 · Una ficha doble por partido." :
          "Gol +1 · Atajada +2 · Una ficha doble por persona en todo el partido.";
      break;
    }
    case "pacto":
      title = card.title;
      lead = card.scene;
      note = "Discutan el acuerdo antes de confirmar sus decisiones en privado.";
      break;
    case "lectura": {
      title = "Una frase, " + card.options.length + " intenciones";
      lead = card.setting;
      note = game.players[Previon.seatOrder(game)[0]] + " escribe. El resto adivina qué intención le tocó.";
      break;
    }
  }
  return {
    title,
    tag: "",
    body: `${callout("", lead)}${helper(note)}
      ${game.id === "pacto" ? helper(pactScoring(card)) : ""}
      <div>${actionButton("Empezar turnos", "start-round")}</div>`
  };
}

function pactScoring(card) {
  const { cap, together, steal, penalty, rescue } = Previon.pactContract(card, game.players.length);
  return "Cumplen todos · +" + together + " por persona. Aprovechan hasta " + cap + " · +" + steal +
    " para ellos y 0 para el resto. Se pasan del cupo · " + penalty + " para quienes aprovecharon y +" + rescue + " para el resto.";
}

function passPanel() {
  return {
    title: "Pasale el celu a " + game.players[Previon.activePlayer(game)],
    tag: stageName() + " · " + (game.cursor + 1) + " de " + Previon.turnOrder(game).length,
    body: `<p>El siguiente turno es privado. Tocá el botón cuando tengas el celu.</p>${actionButton("Ver mi turno", "reveal")}`
  };
}

function stageName() {
  return { story: "Relato", vote: "Votación", write: "Pista secreta", guess: "Adivinanza" }[game.segment] || "Turno";
}

function turnPanel(card, draft) {
  const seat = Previon.activePlayer(game);
  const player = game.players[seat];
  let body;

  if (game.segment === "story") {
    body = `${callout("La escena", card.scene)}
      ${callout("Tu giro secreto", card.twists[game.cursor])}
      ${Previon.roundRule(game) ? helper(Previon.roundRule(game)[0]) : ""}
      ${helper(["Empezá la historia e incorporá el giro.", "Continuá desde donde quedó el relato.", "Dale un final a la historia e incorporá tu giro."][game.cursor])}
      <div class="timer-row">
        ${actionButton("Iniciar 20 s", "timer", "clock", "outline")}
        <output id="timer-count" aria-live="off">20 s</output>
        <span id="timer-status" role="status" class="sr-only"></span>
      </div>
      <div>${actionButton("Terminé de narrar", "story-done")}</div>`;
  } else if (game.segment === "vote") {
    const options = Previon.storytellers(game).filter(person => person !== seat)
      .map(person => ({ value: person, label: game.players[person] }));
    body = playForm(choices("vote", "¿Quién integró mejor su giro?", options), "Confirmar voto");
  } else if (game.segment === "write") {
    const secret = card.options[game.secrets[game.round]];
    const { length, end } = Previon.phraseRule(game);
    body = `${callout("La escena", card.setting)}${callout("Tu intención secreta", secret)}
      ${helper("Las otras intenciones posibles: " + card.options.filter(option => option !== secret).map(option => "«" + option + "»").join(" · ") + ".")}
      ${helper("Evitá estas palabras: " + card.banned.join(", ") + ".")}
      ${playForm(`<label class="field" for="phrase">${length} palabras${end ? " · terminá con «" + end + "»" : ""}
        <textarea id="phrase" name="phrase" rows="2" maxlength="100" required></textarea></label>
        <p class="helper" id="word-count">0 de ${length} palabras</p>`, "Guardar frase")}`;
  } else if (game.segment === "guess") {
    const options = card.options.map((label, value) => ({ label, value }));
    body = `${callout("La escena", card.setting)}<blockquote>«${html(game.phrase)}»</blockquote>
      ${playForm(choices("intent", "¿Qué quiso decir?", options), "Confirmar intención")}`;
  } else {
    switch (game.id) {
      case "codigo": body = codeForm(card, draft); break;
      case "subasta": body = auctionForm(card); break;
      case "pacto":
        body = `${callout(card.title, card.scene)}${helper(pactScoring(card))}${playForm(choices("pact", "Tu decisión", card.choices.map((label, value) => ({ label, value }))), "Confirmar en secreto")}`;
        break;
      case "futbol": body = footballForm(seat); break;
    }
  }

  return { title: player, tag: stageName(), body };
}

/* Cuántos códigos siguen siendo posibles con las pistas abiertas; con pocos, se listan para que el cálculo sea una elección y no un tanteo. */
function codeNarrowing(card) {
  const left = codeCandidates(card, game.clueCount);
  if (left.length === 1) return helper("Con estas pistas queda un solo código posible: " + left[0] + ".");
  if (left.length <= 10) return helper("Quedan " + left.length + " códigos posibles: " + left.join(" · ") + ".");
  return helper("Quedan " + left.length + " códigos posibles. Cada pista nueva descarta varios.");
}

function codeForm(card, draft) {
  const clueList = card.clues.slice(0, game.clueCount).map(clue => `<li>${html(clue)}</li>`).join("");
  const available = card.clues.length > game.clueCount;
  return `<div class="callout"><p class="callout-label">Pistas abiertas · ${game.clueCount} de ${card.clues.length}</p>
    <ol class="clues" id="clue-list" tabindex="-1">${clueList}</ol></div>
    ${codeNarrowing(card)}
    ${helper("Si acertás ahora, sumás " + Previon.codePoints(game, game.clueCount) + " " + (game.clueCount === 3 ? "punto." : "puntos."))}
    ${available ? `<div class="turn-tools">${actionButton("Pedir otra pista", "clue", "plus", "outline")}</div>` : ""}
    ${playForm(`<label class="field" for="code-guess">Tu código
      <input class="code-input" id="code-guess" name="code" value="${html(draft)}" inputmode="numeric" minlength="3" maxlength="3" pattern="[0-9]{3}" autocomplete="off" required></label>`,
      "Confirmar código", actionButton("Paso", "code-pass", "arrow", "clear"))}`;
}

function auctionForm(card) {
  const margins = Previon.auctionRisk(game).map(({ label, hit, miss }, value) => ({
    value,
    label: label + (card.margins[value] ? " ±" + amount(card.margins[value]) : " exacto"),
    hint: "+" + hit + " si entra / " + (miss ? "−" + -miss : "0") + " si queda afuera"
  }));
  return `${callout("La cifra a subastar", card.question)}${playForm(`
    <label class="field" for="estimate">Tu estimación · ${card.unit}
      <input id="estimate" name="estimate" type="number" inputmode="numeric" min="0" max="9999999" step="1" autocomplete="off" required>
    </label>${choices("risk", "Margen de error", margins, undefined, true)}`, "Confirmar apuesta")}`;
}

function footballForm(seat) {
  const { keeper, shooter } = Previon.opponents(game, seat);
  const options = labels => labels.map((label, value) => ({ label, value }));
  const boostOptions = [
    { label: "Guardarla", value: "none" }, { label: "Doblar el tiro", value: "shot" }, { label: "Doblar la atajada", value: "save" }
  ];
  const saves = options(Previon.saveLabels(game));
  const shots = options(Previon.shotLabels(game));
  const profile = Previon.penaltyProfile(game);
  if (profile) shots.forEach((option, i) => { option.hint = "Gol · +" + profile.goals[i]; });
  if (saves.length === 5) {
    const coverage = Previon.shotCoverage(game);
    saves.forEach((option, i) => { option.hint = coverage[i].map(index => shots[index].label).join(" · "); });
  }
  return playForm(`${choices("shot", "Pateás contra " + game.players[keeper], shots, undefined, true)}
    ${choices("save", "Atajás el tiro de " + game.players[shooter] + (profile ? " · +" + profile.save + " si atajás" : ""), saves, undefined, true)}
    ${helper("Izquierda y derecha se ven desde quien patea.")}
    ${game.boosts[seat] ? choices("boost", "Tu ficha doble", boostOptions, "none", true) : helper("Ya usaste tu ficha doble.")}`, "Confirmar jugadas");
}

function resultPanel(card) {
  let title, details, descriptions;
  const { deltas, detail } = game.result;

  switch (game.id) {
    case "domino":
      title = "Así votó la mesa";
      details = `<details><summary>Ver los giros secretos</summary><ul>${card.twists.map((twist, index) =>
        `<li><strong>${html(game.players[Previon.storytellers(game)[index]])}</strong> · ${html(twist)}</li>`).join("")}</ul></details>`;
      descriptions = game.answers.map(vote => "Votó a " + game.players[vote]);
      break;
    case "codigo":
      title = "El código era " + card.answer;
      details = `<ol class="clues">${card.clues.map(clue => `<li>${html(clue)}</li>`).join("")}</ol>`;
      descriptions = game.answers.map(({ guess, clues }) => guess === null ? "Pasó" : guess + " · " + clues + (clues === 1 ? " pista" : " pistas"));
      break;
    case "subasta":
      title = "La cifra era " + amount(card.answer);
      details = `<p>${html(card.why)} ${card.source ? `<a href="${html(card.source)}" target="_blank" rel="noopener noreferrer">Ver fuente</a>` : ""}</p>`;
      descriptions = game.answers.map(({ guess, risk }) => amount(guess) + " " + card.unit + " · " + Previon.risks[risk].label);
      break;
    case "pacto":
      title = detail.defectors === 0 ? "El pacto se cumplió" : detail.overload ? "Demasiados buscaron ventaja" : "La ventaja pagó";
      details = helper(detail.defectors + " de " + game.players.length + " eligieron aprovechar. El cupo era de " + (detail.cap ?? Previon.pactContract(card, game.players.length).cap) + ".");
      descriptions = game.answers.map(choice => card.choices[choice]);
      break;
    case "lectura":
      title = "La intención era…";
      details = `${callout("Respuesta", card.options[detail.secret])}<blockquote>«${html(game.phrase)}»</blockquote>`;
      descriptions = game.players.map((_, seat) => seat === detail.author ?
        "Escribió · " + detail.correct + " de " + (game.players.length - 1) + " acertaron" : card.options[game.answers[seat]]);
      break;
    case "futbol":
      title = "Volvió la pelota";
      details = `<ul class="result-list">${detail.map(({ shooter, keeper, shot, save, blocked, reward, doubled }) => `
        <li><span><strong>${html(game.players[shooter])}</strong> contra <strong>${html(game.players[keeper])}</strong>
          <small>${Previon.shotLabels(game)[shot]} / ${Previon.saveLabels(game)[save]}${doubled ? " · Ficha doble" : ""}</small></span>
          <span class="points">${blocked ? "Atajada" : "Gol"} +${reward}</span></li>`).join("")}</ul>`;
      break;
  }
  const lastRound = game.round + 1 === game.rounds;
  return {
    title, tag: "Resultado",
    body: `${details}<h2>Puntos de la ronda</h2>
      <ul class="result-list">${game.players.map((name, seat) => {
        const delta = deltas[seat];
        const className = delta > 0 ? "gain" : delta < 0 ? "loss" : "";
        return scoreRow(name, descriptions?.[seat], (delta > 0 ? "+" : "") + delta, className);
      }).join("")}</ul>
      <details><summary>Marcador acumulado</summary>${scoreboard(false)}</details>
      <div>${actionButton(lastRound ? "Ver resultado final" : game.id === "futbol" ? "Siguiente fecha" : "Siguiente ronda", "next-round")}</div>`
  };
}

function scoreRow(name, description, points, className = "", winner = false) {
  return `<li${winner ? ' class="winner"' : ""}>
    <span><strong>${html(name)}</strong>${description ? `<small>${html(description)}</small>` : ""}</span>
    <span class="points ${className}">${points} pts</span>
  </li>`;
}

function scoreboard(final) {
  const standings = Previon.standings(game);
  return `<ol class="result-list">${standings.map(({ name, score }) =>
    scoreRow(name, "", score, "", final && score === standings[0].score)).join("")}</ol>`;
}

function finalPanel() {
  const standings = Previon.standings(game);
  const leaders = standings.filter(person => person.score === standings[0].score);
  return {
    title: leaders.length === 1 ? "Ganó " + leaders[0].name : "Empate en la punta",
    tag: "Partida terminada",
    body: `${leaders.length > 1 ? helper(leaders.map(person => person.name).join(", ") + " terminaron con el mismo puntaje.") : ""}
      ${scoreboard(true)}
      ${ratingPanel()}
      <div class="dialog-actions">
        ${actionButton("Volver a los juegos", "home", "arrow", "outline")}
        ${actionButton("Jugar de nuevo", "replay")}
        ${actionButton("Sugerir otro juego", "recommend-next", "shuffle", "outline")}
      </div>`
  };
}

function saveTurn(answer) {
  const card = Previon.getCard(game, BANK);
  const error = Previon.submit(game, answer, card);
  if (error) {
    displayError("turn-error", error);
    return;
  }
  if (game.id === "codigo" && game.stage === "result") {
    const solved = game.answers.filter(entry => entry.guess === card.answer).length;
    Kit.recordSkill(game, "logica/codigo", solved, game.players.length);
  }
  advance();
}

function formAnswer(form) {
  const fields = new FormData(form);
  const choice = key => fields.has(key) ? Number(fields.get(key)) : NaN;
  if (game.segment === "vote") return choice("vote");
  if (game.segment === "write") return fields.get("phrase");
  if (game.segment === "guess") return choice("intent");
  switch (game.id) {
    case "codigo": return fields.get("code");
    case "subasta": return { guess: choice("estimate"), risk: choice("risk") };
    case "pacto": return choice("pact");
    case "futbol": return { shot: choice("shot"), save: choice("save"), boost: fields.get("boost") || "none" };
  }
}

function advance() {
  saveGame();
  renderPlay();
}

function stopTimer() {
  clockIds.forEach(clearInterval);
  clockIds = [];
  clearInterval(timer);
  timer = null;
}

function startTimer(button) {
  if (timer !== null) return;
  button.disabled = true;
  byId("timer-status").textContent = "";
  const deadline = Date.now() + 20000;
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    byId("timer-count").textContent = seconds + " s";
    if (seconds === 0) {
      stopTimer();
      byId("timer-status").textContent = "Tiempo cumplido.";
      button.disabled = false;
      button.innerHTML = "Reiniciar 20 s " + icon("clock");
    }
  };
  tick();
  timer = setInterval(tick, 200);
}

function beep() {
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    const context = new Context();
    const tone = context.createOscillator();
    tone.connect(context.destination);
    tone.frequency.value = 880;
    tone.start();
    tone.stop(context.currentTime + 0.35);
    navigator.vibrate?.(250);
  } catch {
    // Sin audio disponible, alcanza con el aviso en pantalla.
  }
}

function runClock(button) {
  if (button.dataset.running) return;
  const row = button.closest(".timer-row");
  const output = row.querySelector("output");
  const status = row.querySelector("[data-timer-status]");
  const total = Number(button.dataset.timer);
  const deadline = Date.now() + total * 1000;
  button.dataset.running = "1";
  button.disabled = true;
  const tick = () => {
    const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    output.textContent = seconds + " s";
    if (seconds === 0) {
      clearInterval(id);
      delete button.dataset.running;
      button.disabled = false;
      status.textContent = "Tiempo cumplido.";
      row.classList.add("time-up");
      beep();
    }
  };
  const id = setInterval(tick, 200);
  clockIds.push(id);
  tick();
}

function tickClocks() {
  if (!playing || !game?.mod) return;
  for (const node of document.querySelectorAll("[data-until]")) {
    const left = Math.max(0, Math.ceil((Number(node.dataset.until) - Date.now()) / 1000));
    node.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    if (left === 0 && node.dataset.expire && !node.dataset.fired) {
      node.dataset.fired = "1";
      beep();
      modAct(node.dataset.expire, node.dataset.v ?? "");
      return;
    }
  }
}

setInterval(tickClocks, 250);

function openRandom(afterGame = false) {
  const names = afterGame ? game.players : table;
  suggestion = { names, all: afterGame, limit: 0, practice: false };
  showDialog("Sorprendeme", `<div class="setup-form">
    <label class="field" for="suggestion-mode">Qué quieren hacer
      <select id="suggestion-mode">
        <option value="play">Jugar algo</option>
        <option value="practice">Practicar una habilidad</option>
      </select>
    </label>
    <label class="field" for="suggestion-limit">Tiempo disponible
      <select id="suggestion-limit">
        <option value="0">Sin límite</option>
        <option value="10">Hasta 10 min</option>
        <option value="20">Hasta 20 min</option>
        <option value="30">Hasta 30 min</option>
      </select>
    </label>
    <p id="suggestion-context" class="helper" hidden></p>
    <p id="suggestion-announcement" class="sr-only" role="status"></p>
    <div id="suggestion-result" class="setup-form"></div>
  </div>`);
  refreshSuggestion();
}

function refreshSuggestion() {
  const { names, limit, all, practice } = suggestion;
  const size = names.length;
  const category = all ? "Todos" : filter;
  const key = [category, size, limit, practice].join("/");
  const shown = suggestionHistory.get(key) || [];
  const history = playedGames();
  const estimates = Kit.playTimeEstimates(CATALOG, size, history);
  const goals = practice ? Kit.practiceGoals() : null;
  const pick = Kit.recommendGame(CATALOG, {
    size, limit, seed: newSeed("sorprendeme"), shown, history, estimates, practice: goals,
    allowed: category === "Todos" ? null : new Set(visibleGames().map(entry => entry.id))
  });
  const context = [size ? "Para " + size + " jugadores" : "", category !== "Todos" ? category : ""].filter(Boolean).join(" · ");
  const status = byId("suggestion-context");
  const announcement = byId("suggestion-announcement");
  const result = byId("suggestion-result");
  status.hidden = false;
  if (!pick) {
    status.textContent = practice ? goals.size ?
      "La práctica sugerida no encaja con la mesa, el filtro o el tiempo elegidos." : "Todavía no hay una habilidad sugerida para practicar." :
      "No hay juegos compatibles" + (context ? " con esta selección" : "") + (limit ? " en ese tiempo." : ".");
    announcement.textContent = status.textContent;
    const broaden = category !== "Todos" && (!practice || goals.size);
    result.innerHTML = `<div class="dialog-actions">
      ${broaden ? actionButton("Buscar en todo el catálogo", "recommend-all", "shuffle", "outline") : ""}
      ${practice ? actionButton("Ver sugerencias generales", "recommend-standard", "shuffle") : ""}
    </div>`;
    return;
  }
  suggestionHistory.set(key, pick.restart ? [pick.id] : [...shown, pick.id]);
  const config = catalogById[pick.id];
  const estimate = estimates.get(pick.id);
  const reasons = [];
  if (pick.training) {
    const { label, samples, accuracy } = pick.training;
    reasons.push("Entrená cómo " + label + ". La mesa registró " + Math.round(accuracy * 100) + " % de aciertos en " + samples + " rondas.");
  } else {
    if (pick.favorite === "game") reasons.push("Ya dijeron que lo volverían a jugar.");
    if (pick.favorite === "family") reasons.push("Les gustaron juegos de este estilo.");
    if (history.length && !pick.recent) reasons.push(pick.unplayed ? "Todavía no aparece en el historial." : "Quedó fuera de las últimas tres partidas.");
  }
  status.textContent = context;
  status.hidden = !context;
  announcement.textContent = "Sugerencia: " + config.title;
  result.innerHTML = `<div class="suggested-game" style="--accent:${config.color}">
    <h3>${html(config.title)}</h3>
    ${metadata(config, estimate ? Kit.durationLabel(estimate) + " estimados" : config.time)}
    <p>${html(config.summary)}</p>
    ${reasons.length ? helper(reasons.join(" ")) : ""}
    ${estimate ? helper("Tiempo ajustado con " + estimate.samples + " partidas estándar del mismo tamaño.") : ""}
  </div>
  <details class="suggestion-rules"><summary>Ver reglas</summary>
    <ol class="rules-list">${config.rules.map(rule => `<li>${html(rule)}</li>`).join("")}</ol>
  </details>
  <div class="dialog-actions">
    ${pick.hasAlternative ? actionButton("Otra sugerencia", "recommend-again", "shuffle", "outline") : ""}
    <button class="button button-dark" type="button" data-action="recommend-setup" data-game="${config.id}">Armar partida ${icon("arrow")}</button>
  </div>`;
}

function requestLeave() {
  if (!isLiveGame()) {
    showHome();
    saveGame();
    return;
  }
  const resume = PrevionPwa.installedWindow ? "Podés retomarla desde el catálogo al volver a abrir Previón." : "Podés retomar desde el catálogo en esta misma pestaña.";
  showDialog("¿Pausar la partida?", `<p>${html(resume)}</p>
    <div class="dialog-actions">
      <button class="button button-outline" type="button" data-action="close">Seguir jugando</button>
      <button class="button button-dark" type="button" data-action="pause">Pausar y salir ${icon("arrow")}</button>
    </div>`);
}

document.addEventListener("click", event => {
  const mod = event.target.closest("[data-g]:not(form)");
  if (mod && game?.mod && playing) {
    event.preventDefault();
    modAct(mod.dataset.g, mod.dataset.v ?? "");
    return;
  }
  const clock = event.target.closest("[data-timer]");
  if (clock) {
    event.preventDefault();
    runClock(clock);
    return;
  }
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;
  const config = catalogById[control.dataset.game];
  event.preventDefault();

  switch (action) {
    case "home":
      if (playing) requestLeave();
      else window.scrollTo({ top: 0, behavior: "auto" });
      break;
    case "table": showSetup(); break;
    case "close": dialog.close(); break;
    case "filter": {
      filter = control.dataset.value;
      renderCatalog();
      const selected = [...byId("filters").children].find(button => button.dataset.value === filter);
      selected.focus({ preventScroll: true });
      break;
    }
    case "details": showRules(config); break;
    case "random": openRandom(); break;
    case "recommend-next": if (canRateGame() && !cup) openRandom(true); break;
    case "rate-game": rateGame(control.dataset.value); break;
    case "recommend-again":
      refreshSuggestion();
      dialog.querySelector('[data-action="recommend-again"]')?.focus();
      break;
    case "recommend-all":
      suggestion.all = true;
      refreshSuggestion();
      byId("suggestion-limit").focus();
      break;
    case "recommend-standard":
      suggestion.practice = false;
      byId("suggestion-mode").value = "play";
      refreshSuggestion();
      byId("suggestion-mode").focus();
      break;
    case "recommend-setup": if (suggestion && config) showSetup(config, suggestion); break;
    case "cup": cupDraft = null; showSetup(cupPseudo); break;
    case "cup-edit": if (cupDraft) showSetup(cupPseudo, cupDraft); break;
    case "cup-reroll":
      if (cupDraft?.plan) suggestCup(cupDraft.names, cupDraft, cupDraft.proposed);
      break;
    case "cup-start": startCup(); break;
    case "football-history": showFootballHistory(); break;
    case "league": showLeague(); break;
    case "league-reset":
      if (window.confirm("¿Borrar toda la Liga de la Banda? No se puede deshacer.")) { league = {}; write("localStorage", leagueKey, league); showLeague(); }
      break;
    case "cup-next": cupAdvance(); break;
    case "setup": showSetup(config); break;
    case "add-player":
    case "remove-player": resizeTable(action, Number(control.dataset.index)); break;
    case "leave": requestLeave(); break;
    case "pause":
      if (game.stage === "turn") game.stage = "pass";
      if (game.mod) game.revealed = false;
      dialog.close();
      showHome();
      saveGame();
      break;
    case "resume":
      if (dialog.open) dialog.close();
      play();
      break;
    case "discard":
      showDialog(cup ? "¿Cancelar la copa?" : "¿Cancelar la partida?", `<p>${html(cup ? "Se pierde la copa en curso y sus puntos." : "Se pierde el avance de " + catalogById[game.id].title + ".")} No se puede deshacer.</p>
        <div class="dialog-actions">
          <button class="button button-outline" type="button" data-action="close">Volver</button>
          <button class="button button-dark" type="button" data-action="discard-yes">Sí, cancelar ${icon("arrow")}</button>
        </div>`);
      break;
    case "discard-yes":
      if (dialog.open) dialog.close();
      cup = null;
      game = null;
      saveCup();
      saveGame(true);
      showHome(false);
      break;
    case "fav": {
      const on = toggleFavorite(control.dataset.game);
      renderCatalog();
      byId("game-grid").querySelector(`[data-action="fav"][data-game="${control.dataset.game}"]`)?.focus({ preventScroll: true });
      byId("filter-feedback").textContent = on ? "Agregado a favoritos" : "Quitado de favoritos";
      break;
    }
    case "resume-forecast": {
      const parked = parkedForecast();
      if (!parked) { showRules(catalogById["prode-banda"]); break; }
      game = parked;
      cup = null;
      saveCup();
      dialog.close();
      play();
      break;
    }
    case "start-round": Previon.startRound(game); advance(); break;
    case "reveal": Previon.reveal(game); advance(); break;
    case "story-done": saveTurn(true); break;
    case "code-pass": saveTurn(null); break;
    case "clue": {
      const guess = byId("code-guess").value;
      Previon.askClue(game, Previon.getCard(game, BANK));
      saveGame();
      renderPlay(false, guess);
      byId("clue-list").focus();
      break;
    }
    case "timer": startTimer(control); break;
    case "next-round": Previon.nextRound(game); advance(); break;
    case "replay":
      game = newGame(catalogById[game.id], game.players, game.mod ? game.opts : game.rounds);
      advance();
      break;
  }
});

document.addEventListener("change", event => {
  if (event.target.id === "suggestion-mode") {
    suggestion.practice = event.target.value === "practice";
    refreshSuggestion();
    return;
  }
  if (event.target.id === "suggestion-limit") {
    suggestion.limit = Number(event.target.value);
    refreshSuggestion();
    return;
  }
  const box = event.target.closest("[data-opt]");
  if (!box) return;
  nightOpts[box.dataset.opt] = box.checked;
  write("localStorage", optsKey, nightOpts);
});

dialog.addEventListener("close", () => syncPlayTime());
window.addEventListener("pagehide", () => {
  if (playing && Number.isFinite(game?.activeMs)) saveGame(true);
});
window.addEventListener("pageshow", () => syncPlayTime());
document.addEventListener("visibilitychange", () => {
  if (playing && Number.isFinite(game?.activeMs)) saveGame();
  if (!document.hidden || !nightOpts.antigoogle || !game || !game.mod || game.done) return;
  let seat = null;
  try { seat = Kit.games[game.id].view(game).private; } catch { seat = null; }
  if (seat == null || !game.revealed) return;
  game.flags = game.flags || {};
  const name = game.players[seat];
  game.flags[name] = (game.flags[name] || 0) + 1;
  saveGame();
});

document.addEventListener("submit", event => {
  if (event.target.id === "setup-form") {
    event.preventDefault();
    saveSetup(event.target);
  } else if (event.target.dataset.g && game?.mod) {
    event.preventDefault();
    const data = {};
    for (const [key, value] of new FormData(event.target).entries()) {
      data[key] = key in data ? [].concat(data[key], value) : value;
    }
    modAct(event.target.dataset.g, data, event.target);
  } else if (event.target.id === "turn-form") {
    event.preventDefault();
    saveTurn(formAnswer(event.target));
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "game-search") { query = event.target.value; renderCatalog(); return; }
  if (event.target.id === "phrase") byId("word-count").textContent = Previon.wordsIn(event.target.value).length + " de " + Previon.phraseRule(game).length + " palabras";
});

renderIcons();
setTable(table);
renderCatalog();
// El banco de fútbol (≈11.000 tarjetas) tarda unos 250 ms en armarse la primera vez: se prepara en un rato libre, no al tocar «Armar partida».
(window.requestIdleCallback || (run => setTimeout(run, 2000)))(() => { try { Kit.footballPool?.(); } catch { /* sin banco: cada juego lo arma cuando lo necesita */ } });
if (game && !game.paused) {
  try {
    play();
  } catch {
    game = null;
    saveGame();
    showHome(false);
  }
} else {
  showHome(false);
}

PrevionPwa.init();

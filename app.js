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
const numberFormat = new Intl.NumberFormat("es-AR");
const amount = value => numberFormat.format(value);
const dialog = byId("dialog");
const playView = byId("game-view");
const tableKey = "previon.table.v1";
const gameStorage = PrevionPwa.installedWindow ? "localStorage" : "sessionStorage";
const sessionKey = PrevionPwa.installedWindow ? "previon.standalone.game.v1" : "previon.game.v1";
const cupKey = PrevionPwa.installedWindow ? "previon.standalone.cup.v1" : "previon.cup.v1";
const forecastKey = "previon.forecast.v1";
const carnetKey = "previon.carnet.v1";
const CUP_POINTS = [100, 75, 55, 40, 30, 20, 15, 10, 6, 4, 2, 1];
const CUP_OPENERS = ["bomba-reglas", "poligrafo-social", "interruptor"];
const CUP_MIDDLE = ["bolsa-valores", "mercado-pases", "cartel-medianoche", "subasta-tiempo", "abogado-diablo-sa", "sala-espejos"];
const CUP_CLOSERS = ["pacto-caballeros", "doble-agente"];
const cupPseudo = {
  id: "__cup", title: "Copa de la Previa", category: "Torneo", color: "#fedd33", min: 3, max: 12, time: "45–90 min", module: true,
  options: [{ name: "count", legend: "Cantidad de juegos", default: 3, choices: [{ value: 3, label: "3 juegos" }, { value: 5, label: "5 juegos" }, { value: 7, label: "7 juegos" }] }]
};
const actions = ["brief", "pass", "turn", "result", "final"];

let filter = "Todos";
let previousRandom = "";
let setupGame = null;
let timer = null;
let clockIds = [];
let table = read("localStorage", tableKey, []);
let game = read(gameStorage, sessionKey, null);
let cup = read(gameStorage, cupKey, null);
const leagueKey = "previon.league.v1", optsKey = "previon.opts.v1";
let league = read("localStorage", leagueKey, {});
let nightOpts = { antigoogle: false, previa: false, ...read("localStorage", optsKey, {}) };
if (!league || typeof league !== "object" || Array.isArray(league)) league = {};
let playing = false;

if (Previon.validatePlayers(table)) table = [];
if (!validSession(game)) game = null;
if (cup && (!game || !Array.isArray(cup.games) || !cup.games.every(id => Kit.games[id]) || !Array.isArray(cup.totals))) cup = null;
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
  } catch {
    // Play remains available in memory if storage is disabled or full.
  }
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
    !state.secrets.every(secret => [0, 1, 2].includes(secret)))) return false;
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
  return game && (game.mod ? !game.done && !forecastOutdated() : game.stage !== "final");
}

function saveGame() {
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

function cupPlan(count, size) {
  const fits = id => Kit.games[id].min <= size && (Kit.games[id].max || 8) >= size;
  const pick = (list, taken) => {
    const options = list.filter(id => fits(id) && !taken.includes(id));
    return options.length ? options[Math.floor(Math.random() * options.length)] : null;
  };
  const plan = [];
  const add = id => { if (id) plan.push(id); };
  add(pick(CUP_OPENERS, plan));
  while (plan.length < count - 1) {
    const id = pick(CUP_MIDDLE, plan) || pick(CUP_OPENERS, plan);
    if (!id) break;
    add(id);
  }
  add(pick(CUP_CLOSERS, plan) || pick(CUP_MIDDLE, plan));
  return plan;
}

function defaultOpts(id) {
  return Object.fromEntries((Kit.games[id].options || []).map(option => [option.name, option.default]));
}

function startCup(names, count) {
  const games = cupPlan(count, names.length);
  cup = { players: names, games, idx: 0, totals: names.map(() => 0), history: [], awarded: -1 };
  startCupGame();
}

function startCupGame() {
  const id = cup.games[cup.idx];
  game = Kit.games[id].create(cup.players, defaultOpts(id), (Math.random() * 2 ** 31) | 0);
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
  const choices = [{ category: "Todos" }, { category: "Nuevos" }, ...CATALOG.filter(({ category }) => !seen.has(category) && seen.add(category))];
  byId("filters").innerHTML = choices.map(({ category, color }) => `
    <button type="button" class="filter" data-action="filter" data-value="${html(category)}" aria-pressed="${filter === category}">
      ${color ? `<span class="filter-dot" style="--color:${color}" aria-hidden="true"></span>` : icon("grid")}
      ${html(category)}
    </button>`).join("");

  const visible = visibleGames();
  byId("game-grid").innerHTML = visible.map(config => `
    <article class="game-card" style="--color:${config.color}; --cover:${config.cover || config.color}">
      <div class="cover">
        ${config.glyph ? `<span class="cover-glyph" aria-hidden="true">${config.glyph}</span>` :
          `<img src="assets/${config.image}" alt="" width="440" height="440" loading="lazy">`}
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

function visibleGames() {
  return CATALOG.filter(config => filter === "Todos" ||
    (filter === "Nuevos" ? config.recent || config.options?.some(option => option.name === "edition") : config.category === filter));
}

function metadata(config) {
  return `<div class="metadata"><span>${icon("users")} ${config.min}–${config.max || 8} jugadores</span><span>${icon("clock")} ${config.time}</span></div>`;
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
    <div class="resume-card"><p>Partida en pausa · ${catalogById[game.id].title}</p>
      <button class="button button-dark" type="button" data-action="resume">Retomar ${icon("arrow")}</button></div>` : "";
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
  dialog.scrollTop = 0;
  byId("dialog-title").focus();
}

function showRules(config) {
  const resumable = isLiveGame() && game.id === config.id;
  const parked = config.id === "prode-banda" && !resumable && parkedForecast();
  const editions = config.options?.find(option => option.name === "edition")?.choices.slice(1);
  showDialog(config.title, `
    <ol class="rules-list">${config.rules.map(rule => `<li>${html(rule)}</li>`).join("")}</ol>
    ${editions ? Kit.helper("Versiones en el armado de mesa · " + editions.map(({ label }) => label).join(" · ")) : ""}
    ${parked && isLiveGame() ? '<p class="helper">Retomar la fecha reemplaza la partida que tenés en pausa.</p>' : ""}
    <div class="dialog-actions">
      ${resumable ? `<button class="button button-dark" type="button" data-action="resume">Retomar partida ${icon("arrow")}</button>` : ""}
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

function showSetup(config) {
  setupGame = config || null;
  const minimum = config?.min || 2;
  const names = table.slice();
  while (names.length < minimum) names.push("");
  const rotating = ["domino", "lectura"].includes(config?.id);
  const replaceDate = config?.id === "prode-banda" && parkedForecast();
  const replace = config && (isLiveGame() || replaceDate);
  const maximum = config?.max || 8;

  showDialog(config ? "Armá la mesa" : "Mi mesa", `
    <form class="setup-form" id="setup-form" novalidate>
      <p class="setup-note">Cargá los nombres en el orden en que van a pasarse el celu.</p>
      <div class="player-fields" id="player-fields">${playerFields(names, minimum)}</div>
      <div><button class="button button-outline" id="add-player" type="button" data-action="add-player" ${names.length >= maximum ? "disabled" : ""}>${icon("plus")} Agregar jugador</button></div>
      ${config?.module ? config.options.map(option => choices(option.name, option.legend, option.choices, option.default, true)).join("") : ""}
      ${config && !rotating && !config.module ? choices("rounds", "Cantidad de rondas", [{ value: 3, label: "3 rondas" }, { value: 5, label: "5 rondas" }], 3, true) : ""}
      ${rotating ? '<p class="setup-note">Van a jugar una ronda por persona.</p>' : ""}
      ${replaceDate ? '<p class="setup-note alert">Al empezar se van a borrar los pronósticos de la fecha guardada.</p>' : ""}
      ${config && isLiveGame() && (!replaceDate || game.id !== "prode-banda") ? '<p class="setup-note alert">Al empezar se va a reemplazar la partida en pausa.</p>' : ""}
      <p class="error" id="dialog-error" role="alert" tabindex="-1"></p>
      <div class="dialog-actions">
        ${config && config.id !== "__cup" ? `<button class="button button-clear" type="button" data-action="details" data-game="${config.id}">Volver a las reglas</button>` : ""}
        <button class="button button-dark" type="submit">${config ? replace ? "Reemplazar y jugar" : "Empezar partida" : "Guardar mesa"} ${icon("arrow")}</button>
      </div>
    </form>`, config);
}

function currentNames() {
  return [...dialog.querySelectorAll('input[name="player"]')].map(input => input.value);
}

function resizeTable(action, index) {
  const names = currentNames();
  const min = setupGame?.min || 2;
  const max = setupGame?.max || 8;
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
  const error = Previon.validatePlayers(names, setupGame?.min, setupGame?.max || 8);
  if (error) {
    displayError("dialog-error", error);
    return;
  }
  setTable(names);
  if (setupGame?.id === "__cup") {
    dialog.close();
    startCup(names, Number(new FormData(form).get("count")) || 3);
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
    game = Kit.games[setupGame.id].create(names, opts, (Math.random() * 2 ** 31) | 0);
  } else if (setupGame) {
    game = Previon.create(setupGame, names, Number(new FormData(form).get("rounds")), BANK);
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
      body: `${def.final ? def.final(game) : ""}${def.unranked ? "" : Kit.ranking(game.players, game.scores, def.fmt)}${flagNote()}${toastNote(def)}
        ${game.id === "copa-saber-futbol" ? '<div class="dialog-actions">' + actionButton("Ver Carnet de Hincha", "football-history", "arrow", "outline") + '</div>' : ""}
        ${cup ? `<h2>Puntos de copa</h2><ul class="result-list">${game.players.map((name, seat) => `<li><span><strong>${html(name)}</strong><small>Acumulado: ${cup.totals[seat] + (cup.awarded === cup.idx ? 0 : ranks[seat].pts)} pts</small></span><span class="points gain">+${ranks[seat].pts}</span></li>`).join("")}</ul>
        <div class="dialog-actions">${actionButton(last ? "Ver resultado de la copa" : "Siguiente juego de la copa", "cup-next")}</div>` :
        `<div class="dialog-actions">${actionButton("Volver a los juegos", "home", "arrow", "outline")}${actionButton("Jugar de nuevo", "replay")}</div>`}`
    };
  } else {
    view = def.view(game);
  }
  const cover = !game.done && view.private != null && !game.revealed;
  if (cover) {
    view = {
      title: "Pasale el celu a " + game.players[view.private], tag: view.tag || "Turno privado",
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
      ${game.watch && !game.done ? `<span hidden data-until="${game.watch.until}" data-expire="${html(game.watch.expire)}"></span>` : ""}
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
  game.players.forEach((name, i) => {
    const win = def.coop ? Boolean(game.won) : game.scores[i] === top;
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
      note = "Narran " + Previon.storytellers(game).map(seat => game.players[seat]).join(" → ") + ". Los giros se muestran por separado.";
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
    case "futbol":
      title = "Todos al punto penal";
      lead = "Cada persona patea un penal y ataja otro. Elegí pensando en los dos rivales.";
      note = "Gol +1 · Atajada +2 · Una ficha doble por persona en todo el partido.";
      break;
    case "pacto":
      title = card.title;
      lead = card.scene;
      note = "Discutan el acuerdo antes de confirmar sus decisiones en privado.";
      break;
    case "lectura": {
      title = "Una frase, tres intenciones";
      lead = card.setting;
      note = game.players[Previon.seatOrder(game)[0]] + " escribe. El resto adivina qué intención le tocó.";
      break;
    }
  }
  return {
    title,
    tag: "",
    body: `${callout("", lead)}${helper(note)}
      ${game.id === "pacto" ? helper("Si todos cumplen, +2. Si aprovecha hasta la mitad, +3 a quienes aprovechan. Si son mayoría, pierden 1 y el resto suma 1.") : ""}
      <div>${actionButton("Empezar turnos", "start-round")}</div>`
  };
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
    body = `${callout("La escena", card.setting)}${callout("Tu intención secreta", secret)}
      ${helper("Las otras intenciones posibles son «" + card.options.filter(option => option !== secret).join("» y «") + "».")}
      ${helper("Evitá estas palabras: " + card.banned.join(", ") + ".")}
      ${playForm(`<label class="field" for="phrase">Tu frase de seis palabras
        <textarea id="phrase" name="phrase" rows="2" maxlength="100" required></textarea></label>
        <p class="helper" id="word-count">0 de 6 palabras</p>`, "Guardar frase")}`;
  } else if (game.segment === "guess") {
    const options = card.options.map((label, value) => ({ label, value }));
    body = `${callout("La escena", card.setting)}<blockquote>«${html(game.phrase)}»</blockquote>
      ${playForm(choices("intent", "¿Qué quiso decir?", options), "Confirmar intención")}`;
  } else {
    switch (game.id) {
      case "codigo": body = codeForm(card, draft); break;
      case "subasta": body = auctionForm(card); break;
      case "pacto":
        body = `${callout(card.title, card.scene)}${playForm(choices("pact", "Tu decisión", card.choices.map((label, value) => ({ label, value }))), "Confirmar en secreto")}`;
        break;
      case "futbol": body = footballForm(seat); break;
    }
  }

  return { title: player, tag: stageName(), body };
}

function codeForm(card, draft) {
  const clueList = card.clues.slice(0, game.clueCount).map(clue => `<li>${html(clue)}</li>`).join("");
  const available = card.clues.length > game.clueCount;
  return `<div class="callout"><p class="callout-label">Pistas abiertas · ${game.clueCount} de ${card.clues.length}</p>
    <ol class="clues" id="clue-list" tabindex="-1">${clueList}</ol></div>
    ${helper("Si acertás ahora, sumás " + (4 - game.clueCount) + " " + (game.clueCount === 3 ? "punto." : "puntos."))}
    ${available ? `<div class="turn-tools">${actionButton("Pedir otra pista", "clue", "plus", "outline")}</div>` : ""}
    ${playForm(`<label class="field" for="code-guess">Tu código
      <input class="code-input" id="code-guess" name="code" value="${html(draft)}" inputmode="numeric" minlength="3" maxlength="3" pattern="[0-9]{3}" autocomplete="off" required></label>`,
      "Confirmar código", actionButton("Paso", "code-pass", "arrow", "clear"))}`;
}

function auctionForm(card) {
  const margins = Previon.risks.map(({ label, hit, miss }, value) => ({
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
  return playForm(`${choices("shot", "Pateás contra " + game.players[keeper], options(Previon.shots), undefined, true)}
    ${choices("save", "Atajás el tiro de " + game.players[shooter], options(Previon.saves), undefined, true)}
    ${helper("Izquierda y derecha se ven desde quien patea. Aguantar en el medio corta la vaselina.")}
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
      details = helper(detail.defectors + " de " + game.players.length + " eligieron aprovechar.");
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
          <small>${Previon.shots[shot]} / ${Previon.saves[save]}${doubled ? " · Ficha doble" : ""}</small></span>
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
      <div class="dialog-actions">
        ${actionButton("Volver a los juegos", "home", "arrow", "outline")}
        ${actionButton("Jugar de nuevo", "replay")}
      </div>`
  };
}

function saveTurn(answer) {
  const error = Previon.submit(game, answer, Previon.getCard(game, BANK));
  if (error) {
    displayError("turn-error", error);
    return;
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

function openRandom() {
  const visible = visibleGames();
  const others = visible.filter(config => config.id !== previousRandom);
  const candidates = others.length ? others : visible;
  const config = candidates[Math.floor(Math.random() * candidates.length)];
  previousRandom = config.id;
  showRules(config);
}

function requestLeave() {
  if (!isLiveGame()) {
    showHome();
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
    case "cup": showSetup(cupPseudo); break;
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
      game = game.mod ? Kit.games[game.id].create(game.players, game.opts, (Math.random() * 2 ** 31) | 0)
        : Previon.create(catalogById[game.id], game.players, game.rounds, BANK);
      advance();
      break;
  }
});

document.addEventListener("change", event => {
  const box = event.target.closest("[data-opt]");
  if (!box) return;
  nightOpts[box.dataset.opt] = box.checked;
  write("localStorage", optsKey, nightOpts);
});

document.addEventListener("visibilitychange", () => {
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
  if (event.target.id === "phrase") byId("word-count").textContent = Previon.wordsIn(event.target.value).length + " de 6 palabras";
});

renderIcons();
setTable(table);
renderCatalog();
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

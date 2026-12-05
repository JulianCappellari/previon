"use strict";

/*
 * Interfaz y red de la sala multidispositivo. La lógica vive en room.js.
 * Transporte: WebRTC con PeerJS (señalización pública, datos de punta a punta entre celus). Se carga sólo al abrir una sala.
 * Se apoya en los globales de app.js (html, byId, icon, showDialog, toggleViews, showHome, playHeading, playView, dialog, table).
 */
(() => {
  const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const PREFIX = "previon-";
  const SAVE_KEY = "previon.room.v1";
  let net = null;
  let peerLoader = null;

  const store = {
    get() { try { return JSON.parse(sessionStorage.getItem(SAVE_KEY)); } catch { return null; } },
    set(value) { try { value ? sessionStorage.setItem(SAVE_KEY, JSON.stringify(value)) : sessionStorage.removeItem(SAVE_KEY); } catch { /* sin almacenamiento */ } }
  };
  const HOST_KEY = "previon.room.host.v1";
  const hostStore = {
    get() { try { return JSON.parse(sessionStorage.getItem(HOST_KEY)); } catch { return null; } },
    set(value) { try { value ? sessionStorage.setItem(HOST_KEY, JSON.stringify(value)) : sessionStorage.removeItem(HOST_KEY); } catch { /* sin almacenamiento */ } }
  };
  const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), n => ALPHABET[n % ALPHABET.length]).join("");
  const randomToken = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, "0")).join("");
  const cleanCode = value => String(value || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);

  function loadScript(src, message) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error(message));
      document.head.append(script);
    });
  }

  function loadPeer() {
    if (window.Peer) return Promise.resolve();
    peerLoader ||= loadScript("vendor/peerjs.min.js", "No se pudo cargar el módulo de salas.").catch(error => { peerLoader = null; throw error; });
    return peerLoader;
  }

  /* El QR se dibuja en el celu del anfitrión con una librería local: el enlace de la sala no sale a ningún servicio. */
  function qrSvg(text) {
    if (typeof qrcode !== "function") return "";
    const code = qrcode(0, "M");
    code.addData(text);
    code.make();
    return code.createSvgTag({ cellSize: 4, margin: 8, scalable: true, alt: "Código QR para unirse a la sala", title: "QR de la sala" });
  }

  function showQr() {
    const slot = byId("room-qr");
    if (!slot || !net || !/^https?:$/.test(location.protocol)) return;
    const draw = () => { try { slot.innerHTML = qrSvg(joinLink()); } catch { slot.textContent = ""; } };
    if (typeof qrcode === "function") draw();
    else loadScript("vendor/qrcode.js", "").then(draw, () => {});
  }

  /* El HTML de los juegos lo arma el celu anfitrión: antes de mostrarlo en otro celu se descartan scripts, manejadores y enlaces peligrosos. */
  function sanitize(markup) {
    const doc = new DOMParser().parseFromString("<body>" + String(markup) + "</body>", "text/html");
    doc.querySelectorAll("script, iframe, object, embed, link, meta, style, base, form[action]").forEach(node => {
      if (node.matches("form[action]")) node.removeAttribute("action"); else node.remove();
    });
    for (const node of doc.body.querySelectorAll("*")) {
      for (const attr of [...node.attributes]) {
        const name = attr.name.toLowerCase();
        const value = attr.value.trim().toLowerCase();
        if (name.startsWith("on") || name === "data-action" || name === "data-room" || name === "srcdoc" || name === "formaction" ||
          ((name === "href" || name === "src" || name === "xlink:href") && !/^(https:\/\/|#)/.test(value))) node.removeAttribute(attr.name);
      }
      if (node.tagName === "A") { node.target = "_blank"; node.rel = "noopener noreferrer"; }
    }
    return doc.body.innerHTML;
  }

  const wakeLock = {
    handle: null,
    async on() { try { this.handle = await navigator.wakeLock?.request("screen"); } catch { /* opcional */ } },
    off() { try { this.handle?.release(); } catch { /* opcional */ } this.handle = null; }
  };
  document.addEventListener("visibilitychange", () => { if (net && document.visibilityState === "visible" && !wakeLock.handle) wakeLock.on(); });

  /* ---------- Pantallas ---------- */

  function show(card, color = "var(--lemon)") {
    toggleViews(true);
    playView.innerHTML = `<div style="--accent:${color}"><div class="play-top"><p>Sala ${html(net?.code || "")}</p><span id="room-status"></span></div><p class="sr-only" role="status" aria-live="polite" id="room-live"></p>${card}</div>`;
    byId("play-heading")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const card = (title, tag, body, extra = "") => `<div class="play-card ${extra}">${playHeading(title, tag)}<div class="play-body">${body}</div></div>`;
  const rosterHtml = (list, host) => `<ul class="room-roster">${list.map(p => `<li class="${p.connected === false ? "off" : ""}"><span class="dot"></span>${html(p.name)}${p.seat === 0 ? " <small>anfitrión</small>" : ""}${
    host && p.seat > 0 && net.logic.room.phase === "lobby" ? `<button class="link-button" type="button" data-room="kick" data-v="${p.seat}">Sacar</button>` : ""}${
    host && p.connected === false && p.seat > 0 ? `<button class="link-button" type="button" data-room="takeover" data-v="${p.seat}">Jugar por esta persona</button>` : ""}</li>`).join("")}</ul>`;

  function joinLink() { return location.origin + location.pathname + "#sala=" + net.code; }

  function gameOptions() {
    const entries = Object.keys(Kit.games).map(id => ({ id, def: Kit.games[id], cfg: catalogById[id] })).filter(e => e.cfg && e.def.min)
      .sort((a, b) => a.def.title.localeCompare(b.def.title, "es"));
    const n = net.logic.room.players.length;
    return entries.map(({ id, def }) => {
      const fits = n >= def.min && n <= (def.max || 8);
      return `<option value="${html(id)}" ${fits ? "" : "disabled"} ${net.picked === id ? "selected" : ""}>${typeof def.parallel === "function" ? "⚡ " : ""}${html(def.title)} · ${def.min}–${def.max || 8}</option>`;
    }).join("");
  }

  function renderLobbyHost() {
    const players = net.logic.roster();
    show(card("Armen la sala", "Esperando a la mesa", `
      <p class="helper">Escaneá el QR con la cámara del celu, o entrá a Previón → «Jugar en red» y escribí el código.</p>
      <div class="room-qr" id="room-qr"></div>
      <p class="helper room-or">o escribí el código</p>
      <p class="room-code" aria-label="Código de la sala">${html(net.code)}</p>
      <div class="dialog-actions"><button class="button button-outline" type="button" data-room="share">Compartir enlace</button></div>
      ${rosterHtml(players, true)}
      <label class="field" for="room-game">Juego
        <select id="room-game">${gameOptions()}</select></label>
      <p class="helper" id="room-summary">${html(catalogById[net.picked || ""]?.summary || "")}</p>
      <p class="helper">⚡ = todas las personas responden a la vez. Cada celu muestra sólo lo suyo.</p>
      <p class="error" role="alert" id="room-error" tabindex="-1"></p>
      <div class="dialog-actions"><button class="button button-dark" type="button" data-room="start">Empezar ${icon("arrow")}</button></div>`));
    showQr();
  }

  function pickedTitle() { return Kit.games[net.picked]?.title || ""; }

  function renderLobbyGuest() {
    show(card("Estás adentro", "Esperando al anfitrión", `${rosterHtml(net.roster.map((name, seat) => ({ name, seat })), false)}
      <div class="room-wait"><div class="pulse" aria-hidden="true"></div><p class="helper">${net.picked ? "El anfitrión está por empezar: " + html(net.picked) + "." : "Esperando a que el anfitrión elija el juego."}</p></div>
      <div class="dialog-actions"><button class="button button-outline" type="button" data-room="leave">Salir de la sala</button></div>`));
  }

  function standingsTitle(v) {
    if (v.unranked) return "Cerraron la charla";
    if (v.coop) return v.won ? "¡Ganaron todos!" : "Perdieron todos";
    const top = Math.max(...v.scores), leaders = v.players.filter((_, i) => v.scores[i] === top);
    return leaders.length === 1 ? "Ganó " + leaders[0] : "Empate en la punta";
  }

  function renderView(view, color, hostControls) {
    const progress = view.progress && Number.isInteger(view.progress.total) && view.progress.total > 0 && view.progress.total <= 60 ? view.progress : null;
    const bar = progress ? `<div class="step-progress" aria-hidden="true">${Array.from({ length: progress.total }, (_, i) =>
      `<span class="${i < progress.cur - 1 ? "filled" : i === progress.cur - 1 ? "current" : ""}"></span>`).join("")}</div>` : "";
    let body, title = view.title, tag = view.tag;
    if (view.kind === "final") {
      title = standingsTitle(view); tag = "Partida terminada";
      const def = Kit.games[net.gameId];
      body = sanitize(view.final || "") + (view.unranked ? "" : Kit.ranking(view.players, view.scores, def?.fmt)) +
        `<div class="dialog-actions">${hostControls ? `<button class="button button-dark" type="button" data-room="again">Elegir otro juego ${icon("arrow")}</button><button class="button button-outline" type="button" data-room="replay">Repetir este juego</button>` :
          '<p class="helper">El anfitrión puede elegir otro juego.</p>'}</div>`;
    } else if (view.kind === "wait") {
      body = `<div class="room-wait"><div class="pulse" aria-hidden="true"></div>${view.body}</div>`;
    } else {
      body = view.body;
    }
    const proxyBanner = hostControls && net.logic.roster().some(p => p.proxied) ? `<p class="room-banner">Estás jugando por: ${html(net.logic.roster().filter(p => p.proxied).map(p => p.name).join(", "))}.</p>` : "";
    const offline = hostControls ? net.logic.roster().filter(p => !p.connected && !p.proxied) : [];
    const offlineNote = offline.length ? `<p class="room-banner">Sin conexión: ${html(offline.map(p => p.name).join(", "))}. ${rosterHtml(offline, true)}</p>` : "";
    announce(view.kind === "mine" ? "Es tu turno" : view.kind === "final" ? "Terminó la partida" : "");
    show(`${bar}<div class="play-card">${playHeading(title, tag)}<div class="play-body ${view.wide ? "play-wide" : ""}">
      ${proxyBanner}${offlineNote}<p class="error" role="alert" id="room-error" tabindex="-1">${html(view.notice || "")}</p>${view.kind === "final" ? body : sanitize(body)}</div></div>
      ${view.watch?.until && view.kind !== "final" ? `<span hidden data-until="${Number(view.watch.until)}" data-expire="${html(view.watch.expire || "")}"></span>` : ""}`, color);
    if (view.kind === "final" || view.kind === "wait") return;
    byId("play-heading")?.focus({ preventScroll: true });
  }

  /* ---------- Anfitrión ---------- */

  function hostSeat() {
    const seats = net.logic.controlled("host");
    const views = seats.map(seat => [seat, net.logic.viewFor(seat)]);
    return views.find(([, v]) => v.kind === "mine") || views.find(([, v]) => v.kind === "public" || v.kind === "final") || views[0];
  }

  function viewMessage(token) {
    const { room } = net.logic;
    const seat = net.logic.controlled(token)[0];
    const view = net.logic.viewFor(seat);
    const state = room.state;
    if (state.watch?.until && !state.done) view.watch = { until: state.watch.until, expire: state.watch.expire };
    return { t: "view", seat, view, roster: net.logic.roster(), gameId: room.gameId, color: catalogById[room.gameId]?.color };
  }

  function broadcast() {
    const { room } = net.logic;
    for (const [token, conn] of net.conns) {
      if (!conn.open) continue;
      const seat = net.logic.controlled(token)[0];
      if (seat === undefined) continue;
      try {
        conn.send(room.phase === "play" ? viewMessage(token) :
          { t: "lobby", code: net.code, roster: net.logic.roster().map(p => p.name), seat, picked: pickedTitle() });
      } catch { /* la desconexión llega por el evento close */ }
    }
    hostStore.set({ code: net.code, data: net.logic.exportRoom() });
    renderHost();
  }

  function renderHost() {
    const { room } = net.logic;
    if (room.phase === "lobby") { const keep = byId("room-game")?.value; if (keep) net.picked = keep; renderLobbyHost(); return; }
    net.gameId = room.gameId;
    const [seat, view] = hostSeat();
    const state = room.state;
    if (state.watch?.until && !state.done) view.watch = { until: state.watch.until, expire: state.watch.expire };
    if (seat !== net.lastSeat || view.kind !== net.lastKind) { if (view.kind === "mine" && net.lastKind === "wait") navigator.vibrate?.(120); }
    net.lastSeat = seat; net.lastKind = view.kind;
    renderView(view, catalogById[room.gameId]?.color, true);
  }

  function hostAct(name, value) {
    const seat = hostSeat()?.[0];
    const error = net.logic.act("host", name, value);
    if (error) { setError(error); return; }
    broadcast();
    return seat;
  }

  function onHostData(conn, msg) {
    if (!msg || typeof msg !== "object") return;
    conn.__seen = Date.now();
    if (msg.t === "ping") { try { conn.send({ t: "pong" }); } catch { /* sin canal */ } return; }
    if (msg.t === "hello") {
      const token = String(msg.token || "").slice(0, 40);
      if (!token) return;
      const result = net.logic.join(token, String(msg.name || ""));
      if (result.error) { conn.send({ t: "err", text: result.error, fatal: true }); setTimeout(() => conn.close(), 400); return; }
      conn.__token = token;
      const old = net.conns.get(token);
      net.conns.set(token, conn);
      if (old && old !== conn) try { old.close(); } catch { /* ya estaba cerrada */ }
      broadcast();
    } else if (msg.t === "act" && conn.__token) {
      const error = net.logic.act(conn.__token, String(msg.name || ""), msg.value);
      if (error) { try { conn.send({ t: "err", text: error }); } catch { /* sin canal */ } return; }
      broadcast();
    }
  }

  async function createRoom(name, resume = null) {
    await loadPeer();
    const logic = PrevionRoom.createHost({
      games: Kit.games, Kit,
      sendTo() {},
      seedFor: id => Kit.nextSeed(id, () => crypto.getRandomValues(new Int32Array(1))[0])
    });
    net = { role: "host", logic, conns: new Map(), code: "", token: "host", picked: null, lastRx: Date.now() };
    if (resume) {
      if (!logic.restoreRoom(resume.data)) throw new Error("No se pudo retomar la sala guardada.");
    }
    logic.join("host", name);
    const open = attempt => new Promise((resolve, reject) => {
      const code = resume ? resume.code : randomCode();
      const peer = new Peer(PREFIX + code, { debug: 0 });
      peer.on("open", () => resolve({ peer, code }));
      peer.on("error", error => {
        peer.destroy();
        if (error.type === "unavailable-id" && attempt < (resume ? 8 : 5)) {
          setTimeout(() => open(attempt + 1).then(resolve, reject), resume ? 2000 : 0);
        } else reject(new Error(error.type === "unavailable-id" ? "La sala sigue ocupada. Probá de nuevo en unos segundos." : "No pude conectar con el servicio de salas. Revisá tu conexión."));
      });
    });
    const { peer, code } = await open(0);
    net.peer = peer; net.code = code;
    peer.on("connection", conn => {
      conn.on("data", msg => onHostData(conn, msg));
      conn.on("close", () => { if (conn.__token && net?.conns.get(conn.__token) === conn) { net.logic.disconnect(conn.__token); net.conns.delete(conn.__token); broadcast(); } });
      conn.on("error", () => {});
    });
    peer.on("disconnected", () => { try { peer.reconnect(); } catch { /* se reintenta con el próximo evento */ } });
    wakeLock.on();
    broadcast();
  }

  /* ---------- Invitado ---------- */

  function connectGuest(attempt = 0) {
    const guest = net;
    const peer = new Peer({ debug: 0 });
    guest.peer = peer;
    const fail = text => { if (net !== guest) return; setStatus(""); showJoin(text); closeNet(true); };
    const timeout = setTimeout(() => fail("No encontré la sala " + guest.code + ". Revisá el código."), 15000);
    peer.on("open", () => {
      const conn = peer.connect(PREFIX + guest.code, { reliable: true, serialization: "json" });
      guest.conn = conn;
      conn.on("open", () => {
        clearTimeout(timeout);
        guest.attempts = 0; guest.reconnecting = false; guest.lastRx = Date.now();
        conn.send({ t: "hello", token: guest.token, name: guest.name });
        setStatus("");
      });
      conn.on("data", msg => onGuestData(msg));
      conn.on("close", () => { clearTimeout(timeout); if (net === guest && !guest.left) reconnectGuest(); });
      conn.on("error", () => {});
    });
    peer.on("error", error => {
      clearTimeout(timeout);
      if (net !== guest) return;
      if (error.type === "peer-unavailable") fail("No encontré la sala " + guest.code + ". Revisá el código.");
      else if (!guest.left) reconnectGuest();
    });
  }

  function reconnectGuest() {
    const guest = net;
    if (!guest || guest.left) return;
    guest.attempts = (guest.attempts || 0) + 1;
    try { guest.peer?.destroy(); } catch { /* ya cerrado */ }
    if (guest.attempts > 20) { setStatus(""); showJoin("Se cortó la conexión con la sala."); closeNet(true); return; }
    setStatus("Reconectando…");
    setTimeout(() => { if (net === guest && !guest.left) connectGuest(); }, 1500);
  }

  function onGuestData(msg) {
    if (!msg || typeof msg !== "object" || !net) return;
    net.lastRx = Date.now();
    if (msg.t === "pong") return;
    net.pending = false;
    if (msg.t === "lobby") { net.picked = String(msg.picked || ""); net.roster = Array.isArray(msg.roster) ? msg.roster.map(String) : []; net.gameId = null; renderLobbyGuest(); }
    else if (msg.t === "view" && msg.view) {
      net.gameId = msg.gameId; net.roster = (msg.roster || []).map(p => p.name);
      if (msg.view.kind === "mine" && net.lastKind === "wait") navigator.vibrate?.(120);
      net.lastKind = msg.view.kind; net.lastMsg = msg;
      renderView(msg.view, typeof msg.color === "string" && /^#[0-9a-f]{3,8}$/i.test(msg.color) ? msg.color : undefined, false);
    } else if (msg.t === "err") {
      if (msg.fatal) { showJoin(String(msg.text || "No pude entrar a la sala.")); closeNet(true); } else setError(String(msg.text || ""));
    } else if (msg.t === "bye") { showJoin("El anfitrión cerró la sala."); closeNet(true); }
  }

  function guestAct(name, value) {
    if (net.pending) return;
    net.pending = true;
    try { net.conn.send({ t: "act", name, value }); } catch { net.pending = false; setError("Sin conexión. Reintentando…"); }
  }

  /* ---------- Compartido ---------- */

  /* Latidos: detectan celus dormidos o sin señal sin esperar al cierre de WebRTC. */
  setInterval(() => {
    if (!net || net.left) return;
    const now = Date.now();
    if (net.role === "guest") {
      if (net.conn?.open) { try { net.conn.send({ t: "ping" }); } catch { /* se reconecta abajo */ } }
      if (net.lastRx && now - net.lastRx > 14000 && !net.reconnecting) { net.reconnecting = true; reconnectGuest(); }
    } else {
      let changed = false;
      for (const [token, conn] of net.conns) {
        if (now - (conn.__seen || now) > 16000) { net.logic.disconnect(token); net.conns.delete(token); try { conn.close(); } catch { /* ya cerrada */ } changed = true; }
      }
      if (changed) broadcast();
    }
  }, 4000);

  function announce(text) {
    if (!net) return;
    if (!text) { net.announced = ""; return; }
    if (text === net.announced) return;
    net.announced = text;
    clearTimeout(net.announceTimer);
    net.announceTimer = setTimeout(() => { const node = byId("room-live"); if (node) node.textContent = text; }, 50);
  }

  function setStatus(text) { const node = byId("room-status"); if (node) node.textContent = text; }
  function setError(text) {
    if (net) net.pending = false;
    const slot = byId("room-error");
    if (slot) { slot.textContent = text; slot.focus?.({ preventScroll: true }); }
  }

  function closeNet(silent = false) {
    if (!net) return;
    const old = net;
    net = null;
    old.left = true;
    try {
      if (old.role === "host") for (const conn of old.conns.values()) { try { conn.send({ t: "bye" }); } catch { /* ya cerrada */ } }
    } catch { /* sin conexiones */ }
    try { old.conn?.close(); } catch { /* ya cerrada */ }
    setTimeout(() => { try { old.peer?.destroy(); } catch { /* ya cerrado */ } }, 300);
    wakeLock.off();
    store.set(null);
    hostStore.set(null);
    if (!silent) showHome();
  }

  function showJoin(message = "") {
    const saved = store.get();
    const startCode = cleanCode((location.hash.match(/sala=([A-Za-z]{4})/) || [])[1] || saved?.code || "");
    showDialog("Jugar en red", `
      <p>Cada persona usa su propio celu. Las respuestas privadas llegan sólo a quien corresponde y no hace falta pasar nada.</p>
      <p class="error" role="alert" tabindex="-1" id="room-join-error">${html(message)}</p>
      <label class="field" for="room-name">Tu nombre
        <input id="room-name" maxlength="20" autocomplete="nickname" value="${html(saved?.name || (typeof table !== "undefined" && table[0]) || "")}"></label>
      <label class="field" for="room-code">Código de sala (si te unís)
        <input id="room-code" maxlength="4" autocapitalize="characters" autocomplete="off" inputmode="text" value="${html(startCode)}"></label>
      ${hostStore.get() ? `<div class="room-banner">Tenés una sala abierta: <strong>${html(hostStore.get().code)}</strong>.
        <button class="button button-dark" type="button" data-room="resume">Retomar sala</button>
        <button class="link-button" type="button" data-room="forget">Descartarla</button></div>` : ""}
      <div class="dialog-actions">
        <button class="button button-outline" type="button" data-room="create">Crear sala</button>
        <button class="button button-dark" type="button" data-room="join">Unirme ${icon("arrow")}</button>
      </div>`);
  }

  async function begin(role) {
    const saved = role === "resume" ? hostStore.get() : null;
    const name = saved ? saved.data.players[0].name : PrevionRoom.tidyName(byId("room-name")?.value);
    const code = cleanCode(byId("room-code")?.value);
    const errorSlot = byId("room-join-error");
    if (!name && role !== "resume") { errorSlot.textContent = "Escribí tu nombre."; byId("room-name").focus(); return; }
    if (role === "guest" && code.length !== 4) { errorSlot.textContent = "El código tiene 4 letras."; byId("room-code").focus(); return; }
    for (const button of dialog.querySelectorAll("[data-room]")) button.disabled = true;
    errorSlot.textContent = role === "guest" ? "Buscando la sala…" : role === "resume" ? "Retomando la sala…" : "Creando la sala…";
    try {
      if (role === "host") await createRoom(name);
      else if (role === "resume") await createRoom(name, saved);
      else {
        await loadPeer();
        const saved = store.get();
        net = { role: "guest", code, name, token: saved?.code === code && saved.token ? saved.token : randomToken(), roster: [] };
        store.set({ code, name, token: net.token });
        wakeLock.on();
        show(card("Conectando…", "Sala " + code, '<div class="room-wait"><div class="pulse" aria-hidden="true"></div></div>'));
        connectGuest();
      }
      dialog.close();
      try { history.replaceState(null, "", location.pathname + location.search); } catch { /* el enlace queda en la barra */ }
    } catch (error) {
      closeNet(true);
      if (saved) hostStore.set(saved);
      showJoin(error.message || "No se pudo abrir la sala.");
    }
  }

  function startGame() { startGameWith(byId("room-game")?.value); }

  function startGameWith(id) {
    if (!id) return;
    net.picked = id;
    const def = Kit.games[id];
    const opts = Object.fromEntries((def.options || []).map(option => [option.name, option.default]));
    const error = net.logic.start(id, opts);
    if (error) { setError(error); return; }
    broadcast();
  }

  function action(name, value) { net.role === "host" ? hostAct(name, value) : guestAct(name, value); }

  document.addEventListener("click", event => {
    const roomButton = event.target.closest("[data-room]");
    if (roomButton) {
      event.preventDefault();
      const kind = roomButton.dataset.room;
      if (kind === "open") { if (net) { renderHostOrGuest(); } else showJoin(); }
      else if (kind === "create") begin("host");
      else if (kind === "resume") begin("resume");
      else if (kind === "forget") { hostStore.set(null); showJoin(); }
      else if (kind === "join") begin("guest");
      else if (kind === "start" && net?.role === "host") startGame();
      else if (kind === "replay" && net?.role === "host") { net.picked = net.logic.room.gameId; const id = net.picked; net.logic.backToLobby(); startGameWith(id); }
      else if (kind === "again" && net?.role === "host") { net.logic.backToLobby(); broadcast(); }
      else if (kind === "kick" && net?.role === "host") {
        const token = net.logic.kick(Number(roomButton.dataset.v));
        const conn = token && net.conns.get(token);
        if (conn) { try { conn.send({ t: "err", text: "El anfitrión te sacó de la sala.", fatal: true }); } catch { /* sin canal */ } net.conns.delete(token); setTimeout(() => conn.close(), 300); }
        broadcast();
      } else if (kind === "takeover" && net?.role === "host") { net.logic.takeOver(Number(roomButton.dataset.v), "host"); broadcast(); }
      else if (kind === "share" && net) {
        const data = { title: "Previón", text: "Sumate a mi sala de Previón: código " + net.code, url: joinLink() };
        (navigator.share ? navigator.share(data) : navigator.clipboard.writeText(data.url).then(() => setError("Enlace copiado."))).catch(() => {});
      } else if (kind === "leave") { dialog.close(); closeNet(); }
      return;
    }
    if (!net) return;
    const leave = event.target.closest('[data-action="leave"], [data-action="home"]');
    if (leave && playing) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showDialog("¿Salir de la sala?", `<p>${net.role === "host" ? "Se cierra la sala para todas las personas." : "Podés volver a entrar con el mismo código y nombre."}</p>
        <div class="dialog-actions"><button class="button button-outline" type="button" data-action="close">Seguir</button>
        <button class="button button-dark" type="button" data-room="leave">Salir ${icon("arrow")}</button></div>`);
      return;
    }
    const control = event.target.closest("[data-g]:not(form)");
    if (control && playView.contains(control)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      action(control.dataset.g, control.dataset.v ?? "");
    }
  }, true);

  document.addEventListener("change", event => {
    if (event.target.id !== "room-game" || net?.role !== "host") return;
    net.picked = event.target.value;
    broadcast();
  });

  document.addEventListener("submit", event => {
    if (!net || !event.target.dataset.g || !playView.contains(event.target)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const data = {};
    for (const [key, value] of new FormData(event.target).entries()) data[key] = key in data ? [].concat(data[key], value) : value;
    action(event.target.dataset.g, data);
  }, true);

  function renderHostOrGuest() {
    if (net.role === "host") renderHost();
    else if (net.lastMsg) onGuestData(net.lastMsg);
    else renderLobbyGuest();
  }

  /* Relojes: cada celu muestra la cuenta; sólo el anfitrión dispara el vencimiento. */
  setInterval(() => {
    if (!net) return;
    for (const node of playView.querySelectorAll("[data-until]")) {
      const left = Math.max(0, Math.ceil((Number(node.dataset.until) - Date.now()) / 1000));
      node.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
      if (left === 0 && node.dataset.expire && !node.dataset.fired && net.role === "host") {
        node.dataset.fired = "1";
        const error = net.logic.act("host", node.dataset.expire, "", true);
        if (!error) broadcast();
        return;
      }
    }
  }, 250);

  /* Enlace con #sala=ABCD: abre el diálogo para unirse. */
  const openFromLink = () => { if (/sala=[A-Za-z]{4}/.test(location.hash) && !net) showJoin(); };
  window.addEventListener("hashchange", openFromLink);
  setTimeout(openFromLink, 400);

  window.PrevionRoomUi = { get active() { return Boolean(net); } };
})();

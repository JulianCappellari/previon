"use strict";

/*
 * Sala multidispositivo (lógica pura, sin red ni DOM).
 * El anfitrión corre el mismo estado de `Kit.games[id]` que usa el celu compartido y es la única fuente de verdad.
 * Cada persona recibe sólo su vista: lo privado (`view.private`) llega al dueño del asiento y el resto ve «Esperando a X».
 * Si el juego declara `parallel(s)`, esa fase la responden todos a la vez y se aplica en orden de asiento al llegar la última respuesta.
 */
const PrevionRoom = (() => {
  const MAX_NAME = 20;
  const clone = value => JSON.parse(JSON.stringify(value));
  const tidyName = value => String(value ?? "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);

  function createHost({ games, Kit, sendTo, seedFor, now = () => Date.now() }) {
    const room = {
      phase: "lobby", players: [], gameId: null, state: null, submitted: new Map(), notices: {}, proxies: new Map(), version: 0
    };

    const def = () => games[room.gameId];
    const roster = () => room.players.map((p, seat) => ({ seat, name: p.name, connected: p.connected, proxied: room.proxies.has(seat) }));

    function uniqueName(name) {
      const base = tidyName(name) || "Jugador";
      let candidate = base, n = 2;
      while (room.players.some(p => Kit.norm(p.name) === Kit.norm(candidate))) candidate = base + " " + n++;
      return candidate;
    }

    function join(token, name) {
      const known = room.players.findIndex(p => p.token === token);
      if (known >= 0) {
        room.players[known].connected = true;
        room.proxies.delete(known);
        return { seat: known };
      }
      if (room.phase === "play") {
        const wanted = Kit.norm(tidyName(name));
        const seat = room.players.findIndex(p => !p.connected && Kit.norm(p.name) === wanted);
        if (seat < 0) return { error: "La partida ya empezó. Si te desconectaste, entrá con el mismo nombre." };
        room.players[seat].token = token; room.players[seat].connected = true; room.proxies.delete(seat);
        return { seat };
      }
      if (room.players.length >= 12) return { error: "La sala está llena (12 personas)." };
      room.players.push({ token, name: uniqueName(name), connected: true });
      return { seat: room.players.length - 1 };
    }

    function disconnect(token) {
      const seat = room.players.findIndex(p => p.token === token);
      if (seat < 0) return;
      if (room.phase === "lobby") room.players.splice(seat, 1);
      else room.players[seat].connected = false;
    }

    function kick(seat) {
      if (room.phase !== "lobby" || seat === 0 || !room.players[seat]) return null;
      return room.players.splice(seat, 1)[0].token;
    }

    function controlled(token) {
      return room.players.flatMap((p, seat) => p.token === token || room.proxies.get(seat) === token ? [seat] : []);
    }

    function takeOver(seat, token) {
      if (room.phase !== "play" || !room.players[seat] || room.players[seat].connected) return false;
      room.proxies.set(seat, token);
      return true;
    }

    function start(gameId, opts) {
      const game = games[gameId];
      if (!game) return "Ese juego no existe.";
      const n = room.players.length;
      if (n < game.min || n > (game.max || 8)) return game.title + " se juega con " + game.min + " a " + (game.max || 8) + " personas. Hay " + n + " en la sala.";
      room.gameId = gameId;
      room.state = game.create(room.players.map(p => p.name), opts || {}, seedFor(gameId));
      room.phase = "play"; room.submitted = new Map(); room.notices = {}; room.proxies = new Map();
      room.version++;
      return "";
    }

    function backToLobby() {
      room.phase = "lobby"; room.state = null; room.gameId = null; room.submitted = new Map(); room.notices = {}; room.proxies = new Map();
      room.players = room.players.filter(p => p.connected);
      room.version++;
    }

    /* Para cada posición del cursor, a qué asiento le toca. Sólo hay modo paralelo si es una biyección. */
    function seatByCursor(s) {
      const game = def(), n = s.players.length, map = [];
      for (let c = 0; c < n; c++) {
        const probe = clone(s); probe.cursor = c;
        const seat = game.view(probe).private;
        if (!Number.isInteger(seat) || seat < 0 || seat >= n || map.includes(seat)) return null;
        map.push(seat);
      }
      return map;
    }

    const isParallel = s => {
      const game = def();
      if (typeof game.parallel !== "function" || s.done) return false;
      try { return Boolean(game.parallel(s)) && game.view(s).private != null && seatByCursor(s) !== null; } catch { return false; }
    };

    const cursorFor = (s, seat) => seatByCursor(s).indexOf(seat);
    const pageOf = (s, seat) => { const c = clone(s); c.cursor = cursorFor(s, seat); return def().view(c); };

    const pack = page => ({ title: page.title, tag: page.tag, progress: page.progress, wide: page.wide, body: page.body });

    function viewFor(seat) {
      const s = room.state, game = def();
      if (s.done) {
        return { kind: "final", title: "Partida terminada", tag: game.title, body: "", scores: s.scores.slice(), players: s.players.slice(), final: game.final ? game.final(s) : "", unranked: Boolean(game.unranked), coop: Boolean(game.coop), won: s.won };
      }
      const notice = room.notices[seat] || "";
      if (isParallel(s)) {
        if (room.submitted.has(seat)) {
          const pending = s.players.filter((_, k) => !room.submitted.has(k));
          return { kind: "wait", title: "Respuesta enviada", tag: "Esperando al resto", body: "<p>Ya está tu respuesta.</p><ul class=\"room-roster\">" + s.players.map((name, k) =>
            "<li class=\"" + (room.submitted.has(k) ? "" : "off") + "\"><span class=\"dot\"></span>" + Kit.esc(name) + "<small>" + (room.submitted.has(k) ? "listo" : "pensando…") + "</small></li>").join("") + "</ul>", progress: game.view(s).progress, pending: pending.length };
        }
        return { kind: "mine", ...pack(pageOf(s, seat)), notice };
      }
      const page = game.view(s);
      if (page.private == null) return { kind: "public", ...pack(page), notice };
      if (page.private === seat) return { kind: "mine", ...pack(page), notice };
      return {
        kind: "wait", title: "Turno de " + s.players[page.private], tag: page.tag ? "Esperando · " + page.tag : "Esperando",
        body: "<p>" + Kit.esc(s.players[page.private]) + " está resolviendo su parte en su celu.</p>", progress: page.progress, pending: 1
      };
    }

    function applyReplay() {
      const s = room.state, game = def();
      const before = clone(s);
      const order = seatByCursor(s);
      const entries = order.map((seat, c) => [seat, c, room.submitted.get(seat)]);
      for (const [seat, c, { name, value }] of entries) {
        s.cursor = c;
        let error;
        try { error = game.act(s, name, value); } catch { error = "No se pudo aplicar tu respuesta. Mandala de nuevo."; }
        delete s.stay;
        if (error) {
          Object.keys(s).forEach(key => delete s[key]);
          Object.assign(s, before);
          room.submitted.delete(seat);
          room.notices[seat] = error;
          return;
        }
        s.step = (s.step || 0) + 1;
      }
      room.submitted = new Map(); room.notices = {};
    }

    function act(token, name, value, force = false) {
      if (room.phase !== "play" || !room.state) return "No hay una partida en curso.";
      const s = room.state, game = def();
      if (s.done) return "La partida ya terminó.";
      const seats = controlled(token);
      if (!seats.length) return "No estás en esta partida.";
      if (isParallel(s)) {
        const seat = seats.find(k => !room.submitted.has(k));
        if (seat === undefined) return "Ya enviaste tu respuesta.";
        const probe = clone(s);
        probe.cursor = cursorFor(s, seat);
        let error = "";
        try { error = game.act(probe, name, value); } catch { error = ""; /* el cierre de fase necesita las demás respuestas: la validación ya pasó */ }
        if (error) return error;
        if (probe.stay) {
          /* Paso intermedio del mismo asiento (por ejemplo elegir una prueba): se aplica ya y no cuenta como respuesta. */
          const keep = s.cursor;
          s.cursor = cursorFor(s, seat);
          game.act(s, name, value);
          delete s.stay;
          s.cursor = keep;
          room.version++;
          return "";
        }
        room.submitted.set(seat, { name, value: clone(value ?? null) });
        delete room.notices[seat];
        if (room.submitted.size === s.players.length) applyReplay();
        room.version++;
        return "";
      }
      const page = game.view(s);
      if (!force && page.private != null && !seats.includes(page.private)) return "No es tu turno.";
      const error = game.act(s, name, value);
      if (error) return error;
      delete s.stay;
      s.step = (s.step || 0) + 1;
      room.version++;
      return "";
    }

    /* Copia serializable para retomar la sala si el anfitrión recarga la página. */
    function exportRoom() {
      return clone({ phase: room.phase, gameId: room.gameId, state: room.state, players: room.players.map(p => ({ ...p, connected: false })),
        submitted: [...room.submitted.entries()], notices: room.notices });
    }

    function restoreRoom(data) {
      if (!data || !Array.isArray(data.players) || !data.players.length) return false;
      if (data.phase === "play" && (!games[data.gameId] || !data.state || data.state.players?.length !== data.players.length)) return false;
      room.phase = data.phase === "play" ? "play" : "lobby";
      room.gameId = room.phase === "play" ? data.gameId : null;
      room.state = room.phase === "play" ? data.state : null;
      room.players = data.players.map(p => ({ token: String(p.token), name: tidyName(p.name) || "Jugador", connected: false }));
      room.submitted = new Map(room.phase === "play" ? data.submitted || [] : []);
      room.notices = room.phase === "play" ? data.notices || {} : {};
      room.proxies = new Map();
      return true;
    }

    return { exportRoom, restoreRoom, room, join, disconnect, kick, start, act, viewFor, roster, controlled, takeOver, backToLobby, isParallel };
  }

  return { createHost, tidyName };
})();

if (typeof module !== "undefined") module.exports = PrevionRoom;

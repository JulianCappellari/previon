"use strict";

/*
 * Kit: infraestructura común de los juegos modulares.
 *
 * Un juego modular es un objeto registrado con Kit.register():
 *   create(players, opts, seed) -> estado (JSON puro)
 *   view(state)  -> { title, tag, body, private?: seat, progress?: {cur,total,label}, wide? }
 *   act(state, name, value) -> "" si salió bien, o un mensaje de error
 *   auto(state, rnd) -> [name, value] (solo para pruebas automáticas)
 * El estado guarda `players`, `scores` y `done`. La app se ocupa del traspaso
 * del celu (private), de guardar la partida y de mostrar el resultado final.
 */
const Kit = (() => {
  const games = {};
  const variants = {};
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

  const esc = value => String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);

  const norm = value => String(value).normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

  function rng(state) {
    return () => {
      state.seed = (state.seed + 0x6D2B79F5) | 0;
      let t = Math.imul(state.seed ^ (state.seed >>> 15), 1 | state.seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const int = (r, n) => Math.floor(r() * n);
  const pick = (list, r) => list[int(r, list.length)];

  function shuffle(list, r) {
    const copy = list.slice();
    for (let index = copy.length - 1; index > 0; index--) {
      const other = int(r, index + 1);
      [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
  }

  const sample = (list, count, r) => shuffle(list, r).slice(0, count);

  function register(def) {
    games[def.id] = def;
    CATALOG.push({
      id: def.id, title: def.title, category: def.category, color: def.color, cover: def.cover || def.color,
      min: def.min, max: def.max || 8, time: def.time, glyph: def.glyph, summary: def.summary,
      rules: def.rules, options: def.options || [], module: true, device: def.device || "", recent: Boolean(def.recent)
    });
    if (variants[def.id]) attachVariants(def.id);
  }

  function variant(id, key, label, def) {
    (variants[id] ||= []).push({ key, label, def });
    if (games[id]) attachVariants(id);
  }

  function attachVariants(id) {
    const original = games[id].original || games[id];
    const entries = variants[id];
    const selected = s => entries.find(entry => entry.key === s.variant)?.def || original;
    const options = [...(original.options || []), {
      name: "edition", legend: "Versión", default: 0,
      choices: [{ value: 0, label: "Original" }, ...entries.map((entry, i) => ({ value: i + 1, label: entry.label }))]
    }];
    games[id] = {
      ...original, original, options,
      create(players, opts, seed) {
        const entry = entries[Number(opts?.edition) - 1];
        if (!entry) return original.create(players, opts, seed);
        const state = entry.def.create(players, opts, seed);
        return { ...state, id, variant: entry.key };
      },
      view: s => selected(s).view(s),
      act: (s, name, value) => selected(s).act(s, name, value),
      auto: (s, r) => selected(s).auto(s, r),
      final: s => selected(s).final?.(s) || ""
    };
    CATALOG.find(config => config.id === id).options = options;
  }

  /* ---------- Plantillas HTML ---------- */
  const btn = (label, act, value = "", style = "dark", extra = "") =>
    `<button class="button button-${style}" type="button" data-g="${esc(act)}" data-v="${esc(value)}" ${extra}>${esc(label)} ${style === "clear" ? "" : ARROW}</button>`;

  const callout = (label, text) =>
    `<div class="callout">${label ? `<p class="callout-label">${esc(label)}</p>` : ""}<p class="message">${esc(text)}</p></div>`;

  const helper = text => `<p class="helper">${esc(text)}</p>`;
  const alert = text => `<p class="helper alert-line">${esc(text)}</p>`;

  function choices(name, legend, options, selected, inline = true) {
    return `<fieldset><legend>${esc(legend)}</legend><div class="options${inline ? " options-inline" : ""}">
      ${options.map(({ value, label, hint }) => `
        <label class="option"><input type="radio" name="${esc(name)}" value="${esc(value)}" ${selected === value ? "checked" : ""} required>
        <span>${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ""}</span></label>`).join("")}
    </div></fieldset>`;
  }

  function checks(name, legend, options) {
    return `<fieldset><legend>${esc(legend)}</legend><div class="options options-inline">
      ${options.map(({ value, label, hint }) => `
        <label class="option"><input type="checkbox" name="${esc(name)}" value="${esc(value)}">
        <span>${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ""}</span></label>`).join("")}
    </div></fieldset>`;
  }

  const field = (name, label, attrs = "") =>
    `<label class="field" for="f-${esc(name)}">${esc(label)}<input id="f-${esc(name)}" name="${esc(name)}" autocomplete="off" ${attrs}></label>`;

  const area = (name, label, attrs = "") =>
    `<label class="field" for="f-${esc(name)}">${esc(label)}<textarea id="f-${esc(name)}" name="${esc(name)}" rows="3" ${attrs}></textarea></label>`;

  const form = (act, fields, submit, extra = "") =>
    `<form data-g="${esc(act)}" class="g-form">${fields}<p class="error" role="alert" tabindex="-1" data-error></p>
      <div class="dialog-actions">${extra}<button class="button button-dark" type="submit">${esc(submit)} ${ARROW}</button></div></form>`;

  const timer = (seconds, label = "Iniciar") =>
    `<div class="timer-row"><button class="button button-outline" type="button" data-timer="${seconds}" data-label="${esc(label)}">${esc(label)} ${seconds} s</button>
      <output class="g-timer" aria-live="off">${seconds} s</output><span class="sr-only" role="status" data-timer-status></span></div>`;

  function scoreList(players, values, fmt = v => v + " pts", marks = []) {
    return `<ul class="result-list">${players.map((name, seat) => {
      const value = values[seat];
      return `<li><span><strong>${esc(name)}</strong>${marks[seat] ? `<small>${esc(marks[seat])}</small>` : ""}</span>
        <span class="points ${typeof value === "number" ? (value > 0 ? "gain" : value < 0 ? "loss" : "") : ""}">${esc(fmt(value))}</span></li>`;
    }).join("")}</ul>`;
  }

  function ranking(players, scores, fmt = v => v + " pts") {
    const order = players.map((name, seat) => ({ name, seat, score: scores[seat] })).sort((a, b) => b.score - a.score);
    return `<ol class="result-list">${order.map((row, index) => `
      <li${row.score === order[0].score ? ' class="winner"' : ""}><span><strong>${index + 1}. ${esc(row.name)}</strong></span>
      <span class="points">${esc(fmt(row.score))}</span></li>`).join("")}</ol>`;
  }

  const standings = (players, scores) => players.map((name, seat) => ({ name, seat, score: scores[seat] }))
    .sort((a, b) => b.score - a.score);

  const money = value => "$" + new Intl.NumberFormat("es-AR").format(Math.round(value * 100) / 100);

  function base(def, players, opts, seed) {
    return {
      mod: true, v: 1, id: def.id, seed: seed | 0, players: players.map(name => name.trim()), opts: opts || {},
      scores: players.map(() => 0), done: false, revealed: false, step: 0
    };
  }

  /* Rotación circular de asientos */
  const others = (count, seat) => Array.from({ length: count }, (_, i) => i).filter(i => i !== seat);

  const seats = s => s.players.map((_, i) => i);
  const labels = (names, indexes = names.map((_, i) => i)) => indexes.map(i => ({ value: i, label: names[i] }));
  const list = lines => `<ul class="panel-lines">${lines.map(line => `<li>${esc(line)}</li>`).join("")}</ul>`;
  const source = (url, label = "Ver fuente") => /^https:\/\/[a-z0-9.-]+\//i.test(url || "")
    ? `<p><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a></p>` : "";
  const pickField = (id, label, options, select = false) => ({
    id, label, options: options.map((item, index) => typeof item === "string" ? { value: index, label: item } : item), select
  });
  const numField = (id, label, min, max) => ({ id, label, min, max });
  const textField = (id, label, max = 100) => ({ id, label, max });

  function flow(meta) {
    return {
      min: 3, max: 8, time: "6–12 min", device: "1 celu que se pasa", color: "#dcccfa", recent: true, ...meta,
      create(players, opts, seed) {
        const state = base(this, players, opts, seed);
        meta.start(state);
        return state;
      },
      view(s) {
        const page = meta.screen(s);
        const footer = (page.buttons || []).map((label, index) => btn(label, "pick", index, index ? "outline" : "dark")).join("");
        const inputs = page.fields?.map(input => {
          const { id, label, options, min, max } = input;
          if (options && input.select) {
            return `<label class="field" for="f-${esc(id)}">${esc(label)}
              <select name="${esc(id)}" id="f-${esc(id)}" required><option value="">Elegí una opción</option>
              ${options.map(option => `<option value="${esc(option.value)}">${esc(option.label)}</option>`).join("")}</select></label>`;
          }
          if (options) return choices(id, label, options, undefined, options.length < 6);
          if (min !== undefined) return field(id, label, `type="number" min="${min}" max="${max}" step="1" inputmode="numeric" required`);
          return field(id, label, `maxlength="${max}" required`);
        }).join("");
        return {
          title: page.title || (page.private == null ? meta.title : s.players[page.private]),
          private: page.private, tag: page.tag, progress: page.progress, wide: page.wide,
          body: (page.body || "") + (inputs ? form("form", inputs, page.submit || "Confirmar") : "") +
            (footer ? `<div class="dialog-actions">${footer}</div>` : "")
        };
      },
      act(s, name, value) {
        if (s.done) return "La partida ya terminó.";
        if (name === "expire" && meta.expire) return meta.expire(s) || "";
        const page = meta.screen(s);
        if (name === "pick" && /^\d+$/.test(value) && page.buttons?.[Number(value)]) {
          return page.choose(Number(value)) || "";
        }
        if (name !== "form" || !page.fields || !value || typeof value !== "object") return "Esa acción no está disponible.";
        const values = {};
        for (const { id, options, min, max } of page.fields) {
          const raw = value[id];
          if (typeof raw !== "string" && typeof raw !== "number") return "Completá todas las respuestas.";
          if (options) {
            const option = options.find(candidate => String(candidate.value) === String(raw));
            if (!option) return "Elegí una opción válida.";
            values[id] = option.value;
          } else if (min !== undefined) {
            const number = Number(raw);
            if (!String(raw).trim() || !Number.isInteger(number) || number < min || number > max) {
              return "Ingresá un entero entre " + min + " y " + max + ".";
            }
            values[id] = number;
          } else {
            const string = String(raw).trim();
            if (!string || string.length > max) return "Usá entre 1 y " + max + " caracteres.";
            values[id] = string;
          }
        }
        return page.accept(values) || "";
      },
      auto(s, r) {
        const page = meta.screen(s);
        if (page.bot) return page.bot(r);
        if (!page.fields) return ["pick", "0"];
        return ["form", Object.fromEntries(page.fields.map(input => [
          input.id, input.options ? pick(input.options, r).value : input.min ?? "Una respuesta"
        ]))];
      }
    };
  }

  return {
    games, register, variant, flow, esc, norm, rng, int, pick, shuffle, sample, btn, callout, helper, alert, choices, checks,
    field, area, form, timer, scoreList, ranking, standings, money, base, others, seats, labels, list, source,
    pickField, numField, textField, ARROW
  };
})();

if (typeof module !== "undefined") module.exports = Kit;

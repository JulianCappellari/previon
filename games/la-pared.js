"use strict";

/* La Pared: cadena de compañeros de equipo con mentiras y desafíos. Sin base de datos: el grupo decide (con 30 s para googlear) si un vínculo es real. */
(() => {
  const STARTERS = ["Juan Román Riquelme", "Lionel Messi", "Diego Maradona", "Gabriel Batistuta", "Javier Zanetti", "Carlos Tevez", "Ángel Di María", "Pablo Aimar"];
  const TURNS_PER_PLAYER = 2;

  Kit.register({
    id: "la-pared", title: "La Pared", category: "Fútbol", color: "#d7f5dd", glyph: "🧱",
    min: 3, max: 10, time: "10 min", device: "1 celu que se pasa",
    summary: "Cadena de compañeros de equipo: nombrás a alguien que jugó con el anterior… y rezás para que nadie te desafíe con «¡Mentira!».",
    rules: [
      "La app da un jugador inicial. En tu turno nombrás a alguien que haya sido compañero de equipo del anterior (mismo club y época, o la Selección) y escribís el vínculo. No se puede repetir ninguno. Tenés unos 10 segundos.",
      "Cualquiera puede gritar «¡Mentira!». El grupo tiene 30 segundos para verificarlo (googlear está permitido acá) y decide. Si el vínculo es falso, toma 2 quien lo dijo. Si era verdadero, toma 2 quien desafió.",
      "Si te trabás podés inventar un vínculo creíble. Cada turno que pasa sin penalidad suma 1; cada «toma 2» resta 2 puntos (el castigo es configurable: puntos, prendas o brindis opcional)."
    ],
    fmt: v => v + " pts",

    create(players, opts, seed) {
      const s = Kit.base(this, players, opts, seed);
      const r = Kit.rng(s);
      s.chain = [Kit.pick(STARTERS, r)];
      s.links = []; s.turn = 0; s.total = players.length * TURNS_PER_PLAYER;
      s.phase = "name"; s.who = null;
      return s;
    },

    view(s) {
      const n = s.players.length, seat = s.turn % n;
      const progress = { cur: Math.min(s.turn + 1, s.total), total: s.total, label: "Pase" };
      const last = s.chain[s.chain.length - 1];
      const chain = Kit.helper("Cadena: " + s.chain.join(" → "));
      if (s.phase === "name") {
        return {
          title: s.players[seat], tag: "Tu pase", progress,
          body: `${chain}${Kit.callout("Compañero de " + last, "Nombrá a alguien que jugó con " + last + ".")}${Kit.timer(10, "Pensar")}
            ${Kit.form("name", Kit.field("p", "Jugador que nombrás") + Kit.field("l", "Vínculo (club y época, o Selección)"), "Pasar")}`
        };
      }
      const opts = [{ value: -1, label: "Nadie desafía" }, ...s.players.map((p, i) => ({ value: i, label: p + ": ¡Mentira!" })).filter(o => o.value !== seat)];
      if (s.phase === "challenge") {
        return {
          title: "¿Alguien desafía?", tag: s.players[seat] + " dijo: " + s.said.p, progress,
          body: `${chain}${Kit.callout("Vínculo declarado", s.said.p + " — " + s.said.l)}${Kit.form("challenge", Kit.choices("c", "¿Quién grita «¡Mentira!»?", opts, "-1", false), "Confirmar")}`
        };
      }
      return {
        title: "Veredicto del grupo", tag: s.players[s.challenger] + " desafió a " + s.players[seat], progress,
        body: `${Kit.callout("Vínculo", s.said.p + " — " + s.said.l)}${Kit.helper("Tienen 30 segundos para verificar.")}${Kit.timer(30, "Verificar")}
          <div>${Kit.btn("El vínculo es real", "real", "", "dark")}</div><div>${Kit.btn("Es falso", "fake", "", "outline")}</div>`
      };
    },

    act(s, name, v) {
      const n = s.players.length, seat = s.turn % n;
      const end = () => { s.turn++; s.phase = "name"; if (s.turn >= s.total) s.done = true; };
      if (s.phase === "name" && name === "name") {
        const p = (v.p || "").trim(), l = (v.l || "").trim();
        if (!p || !l) return "Escribí el jugador y el vínculo.";
        if (s.chain.some(c => Kit.norm(c) === Kit.norm(p))) return "Ese jugador ya salió en la cadena.";
        s.said = { p, l }; s.phase = "challenge";
        return "";
      }
      if (s.phase === "challenge" && name === "challenge") {
        const c = Number(v.c);
        if (!(c === -1 || (c >= 0 && c < n && c !== seat))) return "Elegí una opción válida.";
        if (c === -1) { s.scores[seat] += 1; s.chain.push(s.said.p); end(); return ""; }
        s.challenger = c; s.phase = "verdict";
        return "";
      }
      if (s.phase === "verdict" && (name === "real" || name === "fake")) {
        if (name === "real") { s.scores[s.challenger] -= 2; s.chain.push(s.said.p); }
        else s.scores[seat] -= 2;
        end();
        return "";
      }
      return "Ese paso no está disponible.";
    },

    final(s) { return Kit.helper("Cadena final: " + s.chain.join(" → ") + ". Los vínculos son declaraciones de las personas: no hay base de datos verificada."); },

    auto(s, r) {
      if (s.phase === "name") return ["name", { p: "Jugador " + s.chain.length + "-" + Kit.int(r, 999), l: "Club X " + Kit.int(r, 30) }];
      if (s.phase === "challenge") { const o = Kit.others(s.players.length, s.turn % s.players.length); return ["challenge", { c: String(r() < 0.6 ? -1 : Kit.pick(o, r)) }]; }
      return [r() < 0.5 ? "real" : "fake", ""];
    }
  });
})();

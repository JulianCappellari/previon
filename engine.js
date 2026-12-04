"use strict";

const Previon = (() => {
  const shots = ["Al palo izquierdo", "Vaselina", "Al palo derecho"];
  const saves = ["Tirarme a la izquierda", "Aguantar en el medio", "Tirarme a la derecha"];
  const expertShots = [...shots, "Fuerte al ángulo izquierdo", "Fuerte al ángulo derecho"];
  const expertSaves = [...saves, "Cubrir los tiros altos", "Cubrir los tiros bajos"];
  const expertStops = [[0, 3], [1], [2, 4], [3, 4], [0, 2]];
  const penaltyProfiles = [
    ["Pista rápida", [2, 1, 2, 1, 1]], ["Noche de vaselinas", [1, 3, 1, 2, 2]],
    ["Palo izquierdo premiado", [3, 1, 1, 1, 2]], ["Palo derecho premiado", [1, 1, 3, 2, 1]],
    ["Ángulo izquierdo premiado", [1, 2, 1, 3, 1]], ["Ángulo derecho premiado", [1, 2, 1, 1, 3]]
  ].flatMap(([title, goals]) => [1, 2, 3].flatMap(save => [null, 0, 2].map(extra => ({ title, goals, save, extra }))));
  const penaltyProfile = game => game.penalties?.[game.round];
  const risks = [
    { label: "Ajustado", hit: 5, miss: -2 },
    { label: "Medio", hit: 3, miss: -1 },
    { label: "Seguro", hit: 1, miss: 0 }
  ];
  const narratives = [
    "Una decisión del primer relato tiene una consecuencia en el tercero.",
    "Cierren recuperando un detalle que parecía accidental cuando empezó la historia.",
    "Cada narrador tiene que conservar el objetivo del personaje y cambiar su plan.",
    "Dos personajes terminan con explicaciones diferentes que encajan con lo que pasó."
  ];
  const extraRules = {
    domino: [narratives],
    codigo: [[4, 5, 6], [1, 2]],
    subasta: [[5, 6, 7], [2, 3, 4], [1, 2]],
    lectura: [[4, 5, 6], ["?", ".", "!"]]
  };
  const roundRule = game => game.roundRules?.[game.round];
  const codePoints = (game, clues) => roundRule(game) ? [roundRule(game)[0], roundRule(game)[1] + 1, 1][clues - 1] : 4 - clues;
  const auctionRisk = game => {
    const rule = roundRule(game);
    return rule ? risks.map((risk, i) => i === 0 ? { ...risk, hit: rule[0], miss: -rule[1] } :
      i === 1 ? { ...risk, miss: -rule[2] } : risk) : risks;
  };
  const phraseRule = game => {
    const [length, end] = roundRule(game) || [6, ""];
    return { length, end };
  };
  const shotCoverage = game => {
    const extra = penaltyProfile(game)?.extra;
    return expertStops.map((stops, i) => i === 1 && extra != null ? [...stops, extra] : stops);
  };

  function normalize(value) {
    return value.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
  }

  function validatePlayers(names, minimum = 2, maximum = 8) {
    if (!Array.isArray(names) || names.length < minimum || names.length > maximum) {
      return "Necesitás entre " + minimum + " y " + maximum + " jugadores.";
    }
    if (names.some(name => typeof name !== "string" || !name.trim() || name.trim().length > 24)) {
      return "Escribí un nombre de hasta 24 caracteres para cada persona.";
    }
    if (new Set(names.map(normalize)).size !== names.length) {
      return "Usá un nombre distinto para cada persona.";
    }
    return "";
  }

  function deckOrder(length, random) {
    const cards = Array.from({ length }, (_, index) => index);
    for (let index = cards.length - 1; index > 0; index--) {
      const other = Math.floor(random() * (index + 1));
      [cards[index], cards[other]] = [cards[other], cards[index]];
    }
    return cards;
  }

  function create(config, players, roundChoice, bank, random = Math.random, variation) {
    const error = validatePlayers(players, config.min);
    if (error) throw new Error(error);
    const rounds = config.id === "domino" || config.id === "lectura" ? players.length : roundChoice === 5 ? 5 : 3;
    const seeded = variation && { id: config.id, seed: variation.seed };
    const expertFilter = { pacto: card => card.contract, lectura: card => card.options.length > 3 };
    let deck = [];
    let penalties;
    if (seeded && config.id === "futbol") penalties = variation.kit.planDraw(seeded, "fechas", penaltyProfiles, rounds);
    const rules = extraRules[config.id];
    const roundRules = seeded && rules ? Array.from({ length: rounds }, () => variation.kit.scenario(seeded, "condiciones-de-ronda", rules)) : undefined;
    if (config.id !== "futbol") {
      const cards = bank[config.id];
      const filter = expertFilter[config.id];
      const indexes = cards.flatMap((card, index) => !filter || filter(card) ? [index] : []);
      const canonical = config.id === "codigo" ? new Map(cards.filter(card => card.kind !== "deduction").map(card => [card.answer, card])) : null;
      const target = canonical && seeded ? variation.kit.skillTier(seeded, "logica/codigo") : null;
      const priority = target !== null ? index => {
        const card = cards[index];
        const level = card.kind === "deduction" ? card.rules.some(rule => ["squares", "remainder", "weightedEnds"].includes(rule)) ? 3 : 2 : 1;
        return -Math.abs(target - level);
      } : undefined;
      deck = seeded ? variation.kit.planDraw(seeded, "cartas", indexes, rounds, index => canonical?.get(cards[index].answer) || cards[index], priority) :
        deckOrder(cards.length, random).slice(0, rounds);
    }
    if (config.id !== "futbol" && deck.length !== rounds) throw new Error("El mazo no alcanza para esta mesa.");
    return {
      version: 1, id: config.id, players: players.map(name => name.trim()), rounds, deck, initialSeed: variation?.seed,
      plannedDraws: seeded?.plannedDraws, penalties, roundRules,
      secrets: config.id === "lectura" ? deck.map(index => Math.floor(random() * bank.lectura[index].options.length)) : [],
      round: 0, stage: "brief", segment: "", cursor: 0, clueCount: 1, phrase: "",
      scores: players.map(() => 0), boosts: players.map(() => true), answers: [], result: null
    };
  }

  function getCard(game, bank) {
    return bank[game.id]?.[game.deck[game.round]];
  }

  function seatOrder(game) {
    return game.players.map((_, index) => (game.round + index) % game.players.length);
  }

  function storytellers(game) {
    return seatOrder(game).slice(0, 3);
  }

  function turnOrder(game) {
    if (game.segment === "story") return storytellers(game);
    if (game.segment === "write") return [seatOrder(game)[0]];
    if (game.segment === "guess") return seatOrder(game).slice(1);
    return seatOrder(game);
  }

  function activePlayer(game) {
    return turnOrder(game)[game.cursor];
  }

  function opponents(game, seat) {
    const count = game.players.length;
    const offset = 1 + game.round % (count - 1);
    return { keeper: (seat + offset) % count, shooter: (seat - offset + count) % count };
  }

  function pactContract(card, count) {
    const contract = card.contract || { ratio: 2, together: 2, steal: 3, penalty: -1, rescue: 1 };
    return { ...contract, cap: Math.max(1, Math.floor(count / contract.ratio)) };
  }

  const shotLabels = game => Number.isInteger(game.initialSeed) ? expertShots : shots;
  const saveLabels = game => Number.isInteger(game.initialSeed) ? expertSaves : saves;

  function startRound(game) {
    if (game.stage !== "brief") return;
    game.segment = { domino: "story", lectura: "write" }[game.id] || "answer";
    game.stage = "pass";
  }

  function reveal(game) {
    if (game.stage === "pass") game.stage = "turn";
  }

  function askClue(game, card) {
    if (game.stage === "turn" && game.id === "codigo" && game.clueCount < card.clues.length) {
      game.clueCount++;
    }
  }

  function wordsIn(phrase) {
    return normalize(phrase).match(/\p{L}[\p{L}\p{N}]*|\p{N}+/gu) || [];
  }

  function phraseError(phrase, card, game) {
    if (typeof phrase !== "string" || phrase.length > 100) return "Escribí una frase de hasta 100 caracteres.";
    const words = wordsIn(phrase);
    const { length, end } = phraseRule(game);
    if (words.length !== length) return "La frase tiene que tener exactamente " + length + " palabras.";
    if (end && phrase.trim().at(-1) !== end) return "Terminá la frase con «" + end + "».";
    const blocked = card.banned.find(word => words.includes(normalize(word)));
    return blocked ? "Cambiá la palabra bloqueada «" + blocked + "»." : "";
  }

  function isOption(value, size) {
    return Number.isInteger(value) && value >= 0 && value < size;
  }

  function submit(game, answer, card) {
    if (game.stage !== "turn") return "Este turno está cubierto.";
    const seat = activePlayer(game);
    const { id, segment } = game;

    if (segment === "story") {
      if (answer !== true) return "Terminá el relato para seguir.";
    } else if (segment === "vote") {
      if (seat === answer || !storytellers(game).includes(answer)) return "Elegí a otra persona que haya narrado.";
      game.answers[seat] = answer;
    } else if (segment === "write") {
      const error = phraseError(answer, card, game);
      if (error) return error;
      game.phrase = answer.trim().replace(/\s+/g, " ");
    } else if (segment === "guess") {
      if (!isOption(answer, card.options.length)) return "Elegí una intención.";
      game.answers[seat] = answer;
    } else if (id === "codigo") {
      if (answer !== null && (typeof answer !== "string" || !/^\d{3}$/.test(answer) || new Set(answer).size !== 3)) {
        return "Ingresá tres dígitos distintos.";
      }
      game.answers[seat] = { guess: answer, clues: game.clueCount };
    } else if (id === "subasta") {
      if (!Number.isSafeInteger(answer?.guess) || answer.guess < 0 || answer.guess > 9999999 || !isOption(answer.risk, risks.length)) {
        return "Ingresá un número entero entre 0 y 9.999.999 y elegí un margen.";
      }
      game.answers[seat] = { guess: answer.guess, risk: answer.risk };
    } else if (id === "pacto") {
      if (!isOption(answer, card.choices.length)) return "Elegí una de las dos opciones.";
      game.answers[seat] = answer;
    } else if (id === "futbol") {
      if (!isOption(answer?.shot, shotLabels(game).length) || !isOption(answer?.save, saveLabels(game).length)) {
        return "Elegí una forma de patear y una de atajar.";
      }
      if (!["none", "shot", "save"].includes(answer.boost) || (answer.boost !== "none" && !game.boosts[seat])) {
        return "Esa ficha doble ya se usó.";
      }
      game.answers[seat] = { shot: answer.shot, save: answer.save, boost: answer.boost };
      if (answer.boost !== "none") game.boosts[seat] = false;
    }

    game.clueCount = 1;
    game.cursor++;
    if (game.cursor < turnOrder(game).length) {
      game.stage = "pass";
    } else if (segment === "story" || segment === "write") {
      game.segment = segment === "story" ? "vote" : "guess";
      game.cursor = 0;
      game.stage = "pass";
    } else {
      resolveRound(game, card);
    }
    return "";
  }

  function resolveRound(game, card) {
    const deltas = game.players.map(() => 0);
    const answers = game.answers;
    let detail = null;

    switch (game.id) {
      case "domino":
        answers.forEach(vote => deltas[vote]++);
        break;
      case "codigo":
        answers.forEach(({ guess, clues }, seat) => {
          if (guess === card.answer) deltas[seat] = codePoints(game, clues);
        });
        break;
      case "subasta":
        answers.forEach(({ guess, risk }, seat) => {
          const award = auctionRisk(game)[risk];
          deltas[seat] = Math.abs(guess - card.answer) <= card.margins[risk] ? award.hit : award.miss;
        });
        break;
      case "pacto": {
        const defectors = answers.filter(answer => answer === 1).length;
        const contract = pactContract(card, game.players.length);
        const overload = defectors > contract.cap;
        detail = { defectors, overload, cap: contract.cap };
        answers.forEach((choice, seat) => {
          deltas[seat] = defectors === 0 ? contract.together : choice === 1 ?
            (overload ? contract.penalty : contract.steal) : (overload ? contract.rescue : 0);
        });
        break;
      }
      case "lectura": {
        const author = seatOrder(game)[0];
        const secret = game.secrets[game.round];
        let correct = 0;
        answers.forEach((answer, seat) => {
          if (answer !== secret) return;
          deltas[seat] = 2;
          correct++;
        });
        deltas[author] = correct === 0 ? 0 : correct === game.players.length - 1 ? 1 : 3;
        detail = { author, secret, correct };
        break;
      }
      case "futbol":
        detail = answers.map(({ shot, boost }, shooter) => {
          const { keeper } = opponents(game, shooter);
          const save = answers[keeper].save;
          const expert = Number.isInteger(game.initialSeed);
          const blocked = expert ? shotCoverage(game)[save].includes(shot) : shot === save;
          const doubled = blocked ? answers[keeper].boost === "save" : boost === "shot";
          const profile = penaltyProfile(game);
          const reward = (blocked ? profile?.save ?? 2 : profile?.goals[shot] ?? (expert && shot >= 3 ? 2 : 1)) * (doubled ? 2 : 1);
          deltas[blocked ? keeper : shooter] += reward;
          return { shooter, keeper, shot, save, blocked, reward, doubled };
        });
        break;
    }

    game.scores = game.scores.map((score, index) => score + deltas[index]);
    game.result = { deltas, detail };
    game.stage = "result";
  }

  function nextRound(game) {
    if (game.stage !== "result") return;
    if (game.round + 1 === game.rounds) {
      game.stage = "final";
      return;
    }
    game.round++;
    Object.assign(game, { stage: "brief", segment: "", cursor: 0, clueCount: 1, phrase: "", answers: [], result: null });
  }

  function standings(game) {
    return game.players.map((name, seat) => ({ name, seat, score: game.scores[seat] }))
      .sort((first, second) => second.score - first.score);
  }

  return {
    create, validatePlayers, getCard, seatOrder, storytellers, turnOrder, activePlayer, opponents,
    startRound, reveal, askClue, wordsIn, submit, nextRound, standings, shots, saves, shotLabels, saveLabels, pactContract, penaltyProfile,
    shotCoverage, roundRule, codePoints, auctionRisk, phraseRule, risks
  };
})();

if (typeof module !== "undefined") module.exports = Previon;

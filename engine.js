"use strict";

const Previon = (() => {
  const shots = ["Al palo izquierdo", "Vaselina", "Al palo derecho"];
  const saves = ["Tirarme a la izquierda", "Aguantar en el medio", "Tirarme a la derecha"];
  const risks = [
    { label: "Ajustado", hit: 5, miss: -2 },
    { label: "Medio", hit: 3, miss: -1 },
    { label: "Seguro", hit: 1, miss: 0 }
  ];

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

  function create(config, players, roundChoice, bank, random = Math.random) {
    const error = validatePlayers(players, config.min);
    if (error) throw new Error(error);
    const rounds = config.id === "domino" || config.id === "lectura" ? players.length : roundChoice === 5 ? 5 : 3;
    const deck = config.id === "futbol" ? [] : deckOrder(bank[config.id].length, random).slice(0, rounds);
    if (config.id !== "futbol" && deck.length !== rounds) throw new Error("El mazo no alcanza para esta mesa.");
    return {
      version: 1, id: config.id, players: players.map(name => name.trim()), rounds, deck,
      secrets: config.id === "lectura" ? Array.from({ length: rounds }, () => Math.floor(random() * 3)) : [],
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

  function phraseError(phrase, card) {
    if (typeof phrase !== "string" || phrase.length > 100) return "Escribí una frase de hasta 100 caracteres.";
    const words = wordsIn(phrase);
    if (words.length !== 6) return "La frase tiene que tener exactamente seis palabras.";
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
      const error = phraseError(answer, card);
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
      if (!isOption(answer?.shot, shots.length) || !isOption(answer?.save, saves.length)) {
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
          if (guess === card.answer) deltas[seat] = 4 - clues;
        });
        break;
      case "subasta":
        answers.forEach(({ guess, risk }, seat) => {
          const award = risks[risk];
          deltas[seat] = Math.abs(guess - card.answer) <= card.margins[risk] ? award.hit : award.miss;
        });
        break;
      case "pacto": {
        const defectors = answers.filter(answer => answer === 1).length;
        const overload = defectors > Math.floor(game.players.length / 2);
        detail = { defectors, overload };
        answers.forEach((choice, seat) => {
          deltas[seat] = defectors === 0 ? 2 : choice === 1 ? (overload ? -1 : 3) : (overload ? 1 : 0);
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
          const blocked = shot === save;
          const doubled = blocked ? answers[keeper].boost === "save" : boost === "shot";
          const reward = (blocked ? 2 : 1) * (doubled ? 2 : 1);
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
    startRound, reveal, askClue, wordsIn, submit, nextRound, standings, shots, saves, risks
  };
})();

if (typeof module !== "undefined") module.exports = Previon;

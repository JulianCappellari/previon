"use strict";

(() => {
  const levels = new WeakMap();
  const remember = (question, level, pool) => { levels.set(question, level); pool.push(question); };
  function numericalCases() {
    const allIn = [], interval = [], stocks = [], budgets = [];
    for (let group = 4; group <= 10; group++) for (let count = 3; count <= 9; count++) {
      for (const extra of [2, 5, 8]) {
        const row = extra + group;
        const total = row * count + count * (count - 1) / 2;
        const empty = group * extra;
        remember({
          q: "Un teatro tiene " + count + " filas. La primera tiene " + row + " butacas y cada fila siguiente tiene una más. Se bloquean las últimas " + extra + " butacas de la fila de atrás. ¿Cuántas quedan disponibles?",
          a: total - extra, lo: 0, hi: 250,
          src: "Las filas suman " + total + " butacas. Restá las " + extra + " bloqueadas."
        }, 2, allIn);
        const unload = extra * (group + count);
        const length = group * 5 + extra;
        const price = count + extra;
        remember([
          "Dos clubes encargan " + length + " y " + (length - group) + " metros de tela. De cada pedido se reservan " + extra + " metros para pruebas. El envío agrega el equivalente a " + price + " metros. Si cada metro cuesta entre " + count + " y " + (count + extra) + " créditos y se cobra el punto medio exacto, ¿cuántos créditos se pagan en total?",
          (2 * length - group - 2 * extra + price) * (count + extra / 2), "créditos",
          (2 * length - group - 2 * extra + price) + " metros facturados × " + (count + extra / 2) + " créditos por metro"
        ], 3, interval);
        remember({
          cat: "Logística",
          q: "En un festival llegan " + group + " grupos de " + count + " personas. Se retiran " + extra + " personas, y después entra el doble de las que se fueron. Si cada persona usa " + price + " fichas y el banco ya tiene " + empty + ", ¿cuántas fichas adicionales necesita?",
          a: (group * count + extra) * price - empty, tol: price + extra, unit: "fichas"
        }, 1, stocks);
        remember({
          cat: "Proporciones",
          q: "Un equipo vacía " + unload + " litros en " + extra + " minutos a caudal constante. Otro vacía " + count + " litros por minuto. Trabajan juntos " + row + " minutos, pero el segundo se detiene después de " + group + ". ¿Cuántos litros vacían?",
          a: (group + count) * row + count * group, tol: group + count, unit: "litros"
        }, 2, stocks);
        const valid = group * count - extra;
        remember({
          q: "Una feria tiene " + group + " puestos con " + count + " cajas cada uno. Retiran " + extra + " cajas rotas. Cada caja restante trae 6 fichas, pero " + count + " cajas traen 2 fichas menos. ¿Cuántas fichas útiles quedan?",
          a: valid * 6 - 2 * count, lo: 0, hi: 600,
          src: "Quedan " + valid + " cajas. Multiplicá por 6 y después restá " + (2 * count) + " fichas."
        }, 3, allIn);
        const time = 2 * group + extra;
        const single = count * time + extra;
        remember([
          "Una máquina entrega " + count + " paquetes por minuto durante " + time + " minutos. Una segunda trabaja la mitad del tiempo al doble de ritmo. Se descartan " + extra + " paquetes de la primera y " + group + " de la segunda. ¿Cuántos quedan?",
          2 * count * time - extra - group, "paquetes",
          "Cada máquina produce " + (count * time) + " paquetes. Se descuentan " + (extra + group) + " entre las dos."
        ], 2, interval);
        remember({
          cat: "Presupuestos",
          q: "Te cobran " + single + " créditos por una compra. Pagás primero " + extra + ". Un tercero cubre la mitad del saldo. Al resto le agregan un recargo de " + group + ". ¿Cuánto tiene que pagar tu grupo contando el adelanto?",
          a: extra + (single - extra) / 2 + group, tol: Math.max(2, Math.floor(count / 2)), unit: "créditos"
        }, 3, budgets);
      }
    }
    const market = stocks.concat(budgets);
    for (const people of [24, 30, 36, 42, 48, 54]) {
      for (const size of [4, 5, 6, 7, 8, 9]) {
        for (const rate of [2, 3, 4, 5, 6]) {
          const groups = Math.floor(people / size);
          const playing = groups * size;
          const cards = playing * rate + groups * 2;
          remember({
            q: "Un torneo acepta " + people + " inscriptos. Solo se arman mesas completas de " + size +
              ". Hay " + rate + " cartas por participante que juega y dos más por mesa. ¿Cuántas cartas hacen falta?",
            a: cards, lo: 0, hi: 400,
            src: "Hay " + groups + " mesas completas y juegan " + playing + " personas. Son " + playing +
              " × " + rate + " cartas individuales y " + groups * 2 + " para las mesas."
          }, rate > 4 ? 3 : 2, allIn);
          const single = size * rate;
          const saving = 2 * rate;
          const refund = rate * 3;
          const cost = groups * (single - saving) + (people - playing) * rate - refund;
          remember({
            q: "Compran " + people + " entradas. Cada una cuesta " + rate + " créditos, pero por cada pack completo de " +
              size + " entradas descuentan " + saving + ". Lo que sobra se compra suelto. Al final hay un reintegro único de " +
              refund + ". ¿Cuánto pagaron en total?",
            a: cost, lo: 0, hi: 350,
            src: "Se pagan " + groups + " packs a " + (single - saving) + " y " + (people - playing) +
              " entradas sueltas a " + rate + ". Después se descuentan " + refund + "."
          }, 3, allIn);
          const subtotal = people * (size * 4 + rate);
          const discount = 5 * rate;
          const fee = 5 * (size - 3);
          const afterDiscount = subtotal * (100 - discount) / 100;
          remember([
            "Una mesa compra " + people + " fichas a " + (size * 4 + rate) + " créditos por ficha. Al subtotal le hacen un " +
              discount + " % de descuento. Al monto rebajado le agregan un " + fee + " % de recargo. ¿Cuál es el total final? Redondeá a centésimos.",
            Math.round(subtotal * (100 - discount) * (100 + fee) / 100) / 100, "créditos",
            "Subtotal " + subtotal + ". La rebaja deja " + afterDiscount + ". El recargo se calcula sobre esa cifra."
          ], 3, interval);
          const confirmed = Math.min(groups, rate - 1);
          const closed = confirmed * size;
          const refunded = people - closed;
          const income = closed * (size + rate) + refunded * rate;
          remember([
            "Se cobran " + people + " reservas a " + (size + rate) + " créditos. Solo se confirman " + confirmed +
              " grupos de " + size + ". A las reservas sin confirmar les reintegran " + size + " créditos a cada una. ¿Cuánto queda recaudado?",
            income, "créditos",
            "Quedan " + closed + " reservas al precio completo y " + refunded + " que aportan " +
              rate + " créditos cada una después del reintegro."
          ], 2, interval);
          const capacity = people * size;
          const held = (size - 1) * rate;
          const bought = rate * (people - 2);
          remember({
            cat: "Inventario y merma",
            q: "El depósito tiene " + people + " cajas de " + size + " fichas. Se reservan " + held +
              " fichas para el turno siguiente y llegan " + rate + " bolsas con " + (people - 2) +
              " fichas cada una. ¿Cuántas fichas hay disponibles para usar ahora?",
            a: capacity - held + bought, tol: size + rate, unit: "fichas"
          }, 2, market);
          const first = people + 2 * rate;
          const second = 3 * people + 3 * (size - 6);
          remember({
            cat: "Abonos y consumos",
            q: "Un local ofrece dos planes para " + people + " usos. El primero cuesta " + first + " de base y " + size +
              " por uso. El segundo cuesta " + second + " de base y " + (size - 2) +
              " por uso. Si comprás el plan más barato, ¿cuántos créditos gastás contando el costo de base?",
            a: Math.min(first + people * size, second + people * (size - 2)), tol: size, unit: "créditos"
          }, 3, market);
        }
      }
    }
    return { allIn, interval, stocks: market };
  }
  const cases = numericalCases();
  Kit.numericalCases = id => cases[id];
  Kit.numericalPriority = s => {
    const level = Kit.skillTier(s, "estimacion/" + s.id);
    return question => -Math.abs((levels.get(question) || 1) - level);
  };
})();

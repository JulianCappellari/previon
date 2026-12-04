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
    return { allIn, interval, stocks: stocks.concat(budgets) };
  }
  const cases = numericalCases();
  Kit.numericalCases = id => cases[id];
  Kit.numericalPriority = s => {
    const level = Kit.skillTier(s, "estimacion/" + s.id);
    return question => -Math.abs((levels.get(question) || 1) - level);
  };
})();

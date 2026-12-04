"use strict";

(() => {
  function schedule(tasks, crews) {
    const size = tasks.length;
    if (!size || size > 8 || !Number.isInteger(crews) || crews < 1 || crews > size) return null;
    if (tasks.some(({ minutes, needs }) => !Number.isInteger(minutes) || minutes < 1 ||
        !Array.isArray(needs) || needs.some(index => !Number.isInteger(index) || index < 0 || index >= size))) return null;

    const masks = tasks.map(({ needs }) => needs.reduce((mask, index) => mask | (1 << index), 0));
    const complete = (1 << size) - 1;
    const earliest = tasks.map(() => 0);
    let ordered = 0;
    while (ordered !== complete) {
      const next = masks.findIndex((mask, index) => !(ordered & (1 << index)) && (mask & ordered) === mask);
      if (next < 0) return null;
      const task = tasks[next];
      earliest[next] = Math.max(0, ...task.needs.map(index => earliest[index])) + task.minutes;
      ordered |= 1 << next;
    }

    const memo = new Map();
    function solve(done, running) {
      if (done === complete) return { total: 0, plan: [] };
      const key = done + "/" + running.map(({ index, left }) => index + ":" + left).join(",");
      if (memo.has(key)) return memo.get(key);
      const ready = masks.flatMap((mask, index) => !(done & (1 << index)) &&
        !running.some(task => task.index === index) && (mask & done) === mask ? [index] : []);
      const free = crews - running.length;
      let best = { total: Infinity, plan: [] };

      function evaluate(start) {
        const active = running.concat(start.map(index => ({ index, left: tasks[index].minutes })));
        if (!active.length) return;
        const advance = Math.min(...active.map(({ left }) => left));
        const finished = active.filter(({ left }) => left === advance);
        const remaining = active.filter(({ left }) => left > advance)
          .map(({ index, left }) => ({ index, left: left - advance })).sort((a, b) => a.index - b.index);
        const nextDone = finished.reduce((mask, { index }) => mask | (1 << index), done);
        const rest = solve(nextDone, remaining);
        if (advance + rest.total >= best.total) return;
        best = {
          total: advance + rest.total,
          plan: start.map(index => ({ index, start: 0, end: tasks[index].minutes }))
            .concat(rest.plan.map(job => ({ index: job.index, start: job.start + advance, end: job.end + advance })))
        };
      }

      // An optimal plan can wait for a running task before filling a free crew.
      function choose(offset, start) {
        evaluate(start);
        if (start.length === free) return;
        for (let i = offset; i < ready.length; i++) choose(i + 1, [...start, ready[i]]);
      }
      choose(0, []);
      memo.set(key, best);
      return best;
    }

    return { ...solve(0, []), critical: Math.max(...earliest) };
  }

  Kit.solveSchedule = schedule;
})();

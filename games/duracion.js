(function () {
  "use strict";

  const minute = 60_000;

  function trackDuration(config, state) {
    const standard = state.mod ? (config.options || []).every(option =>
      (state.opts?.[option.name] ?? option.default) === option.default) :
      ["domino", "lectura"].includes(state.id) || state.rounds === 3;
    return standard && Boolean(Kit.gameMinutes(config));
  }

  function bumpPlayTime(state, elapsed) {
    if (Number.isFinite(state.activeMs) && Number.isFinite(elapsed) && elapsed > 0) {
      state.activeMs += Math.min(elapsed, 15 * minute);
    }
  }

  function plausibleSample(time, elapsed) {
    return Number.isFinite(elapsed) && elapsed >= Math.max(30_000, time.min * minute / 4) &&
      elapsed <= Math.min(120, time.max * 4) * minute;
  }

  function measuredPlay(config, state) {
    const time = Kit.gameMinutes(config);
    if (time && plausibleSample(time, state.activeMs)) {
      return { size: state.players.length, activeMs: Math.round(state.activeMs) };
    }
    return {};
  }

  function median(values) {
    const sorted = values.slice().sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  }

  function playTimeEstimates(catalog, size, history) {
    const samples = new Map();
    for (const row of history) {
      if (row.size !== size || !Number.isFinite(row.activeMs)) continue;
      if (!samples.has(row.id)) samples.set(row.id, []);
      samples.get(row.id).push(row.activeMs);
    }
    const estimates = new Map();
    for (const entry of catalog) {
      const base = Kit.gameMinutes(entry);
      const values = base && samples.get(entry.id)?.filter(value => plausibleSample(base, value)).slice(-8);
      if (!values || values.length < 3) continue;
      const typical = median(values) / minute;
      const deviation = median(values.map(value => Math.abs(value / minute - typical)));
      const margin = Math.max(1, typical * 0.15, deviation * 1.5);
      const weight = values.length / (values.length + 3);
      estimates.set(entry.id, {
        min: Math.max(1, Math.floor(base.min * (1 - weight) + (typical - margin) * weight)),
        max: Math.ceil(base.max * (1 - weight) + (typical + margin) * weight),
        samples: values.length
      });
    }
    return estimates;
  }

  const durationLabel = time => (time.min === time.max ? time.min : time.min + "–" + time.max) + " min";

  Object.assign(Kit, { trackDuration, bumpPlayTime, measuredPlay, playTimeEstimates, durationLabel });
})();

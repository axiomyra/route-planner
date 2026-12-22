// Finds a short round trip through many delivery stops. No libraries.
// Method: simulated annealing with 2-opt moves, then a clean-up pass until no swap makes the trip shorter.
const RoutePlanner = (() => {
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  // n made-up stops as [x, y] in km, at least `gap` km apart; stop 0 is the depot in the middle
  function city(n, seed = 1, width = 20, height = 20, gap = 1.2) {
    const r = rng(seed), stops = [[width / 2, height / 2]];
    for (let tries = 0; stops.length < n && tries < 1e5; tries++) { const p = [r() * width, r() * height]; if (stops.every(q => dist(p, q) > gap)) stops.push(p); }
    return stops;
  }
  const length = (stops, order) => order.reduce((sum, s, i) => sum + dist(stops[s], stops[order[(i + 1) % order.length]]), 0);

  // the simple rule most people would use: always drive to the closest stop left
  function nearest(stops) {
    const left = new Set(stops.keys()), order = [0]; left.delete(0);
    while (left.size) { const a = stops[order[order.length - 1]]; let best = -1; for (const i of left) if (best < 0 || dist(a, stops[i]) < dist(a, stops[best])) best = i; order.push(best); left.delete(best); }
    return order;
  }

  // how much longer the trip gets if the part from i to j is driven backwards
  function change(stops, o, i, j) { const n = o.length, a = stops[o[i - 1]], b = stops[o[i]], c = stops[o[j]], d = stops[o[(j + 1) % n]]; return dist(a, c) + dist(b, d) - dist(a, b) - dist(c, d); }
  function flip(o, i, j) { while (i < j) { const t = o[i]; o[i++] = o[j]; o[j--] = t; } }

  // returns { order, length, startLength, history }; history has `frames` snapshots of the search
  function solve(stops, { seed = 1, tries = 120000, frames = 200, order = [...stops.keys()] } = {}) {
    const r = rng(seed), n = stops.length, o = [...order], startLength = length(stops, o), history = [];
    if (n < 4) return { order: o, length: startLength, startLength, history: [{ order: o, length: startLength }] };
    let hot = startLength / n * 0.7; const cold = hot * 0.002, cool = (cold / hot) ** (1 / tries), every = Math.max(1, Math.floor(tries / frames));
    for (let k = 0; k < tries; k++, hot *= cool) {
      if (k % every === 0) history.push({ order: [...o], length: length(stops, o) });
      let i = 1 + Math.floor(r() * (n - 1)), j = 1 + Math.floor(r() * (n - 1)); if (i === j) continue; if (i > j) [i, j] = [j, i];
      const more = change(stops, o, i, j);
      if (more < 0 || r() < Math.exp(-more / hot)) flip(o, i, j); // sometimes accept a worse trip, so it doesn't get stuck
    }
    for (let better = true; better;) { better = false; for (let i = 1; i < n - 1; i++) for (let j = i + 1; j < n; j++) if (change(stops, o, i, j) < -1e-9) { flip(o, i, j); better = true; } }
    history.push({ order: [...o], length: length(stops, o) });
    return { order: o, length: length(stops, o), startLength, history };
  }
  return { city, length, nearest, solve };
})();
if (typeof module !== 'undefined') module.exports = RoutePlanner;

// node test.js
const assert = require('assert'), R = require('./route-planner.js');

// stops on a circle: the best trip is simply around the circle
{ const n = 24, stops = Array.from({ length: n }, (_, i) => { const a = (i * 7 % n) / n * Math.PI * 2; return [Math.cos(a) * 5, Math.sin(a) * 5]; });
  assert(Math.abs(R.solve(stops).length - n * 10 * Math.sin(Math.PI / n)) < 1e-9, 'did not find the best trip on a circle'); }
// eight stops: compare with every possible trip
{ const stops = R.city(8, 4); let best = Infinity; const go = (o, left) => { if (!left.length) best = Math.min(best, R.length(stops, o)); left.forEach((s, i) => go([...o, s], left.filter((_, k) => k !== i))); };
  go([0], [1, 2, 3, 4, 5, 6, 7]); assert(Math.abs(R.solve(stops).length - best) < 1e-9, 'missed the best trip of 8 stops'); }
const cross = (p, q, a, b) => { const s = (u, v, w) => Math.sign((v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])); return s(p, q, a) !== s(p, q, b) && s(a, b, p) !== s(a, b, q); };
let vsStart = 0, vsNear = 0; const runs = 10;
for (let seed = 1; seed <= runs; seed++) {
  const stops = R.city(60, seed), { order: o, length, startLength } = R.solve(stops, { seed }), n = o.length;
  assert.deepStrictEqual([...o].sort((a, b) => a - b), [...stops.keys()], 'a stop was lost or visited twice'); assert.strictEqual(o[0], 0);
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (i || j < n - 1) assert(!cross(stops[o[i]], stops[o[i + 1]], stops[o[j]], stops[o[(j + 1) % n]]), 'the route crosses itself');
  vsStart += 1 - length / startLength; vsNear += 1 - length / R.length(stops, R.nearest(stops));
}
console.log(`60 stops, ${runs} cities: ${(vsStart / runs * 100).toFixed(0)}% shorter than the order received, ${(vsNear / runs * 100).toFixed(0)}% shorter than always driving to the closest stop`);
console.log('route-planner: all tests passed');

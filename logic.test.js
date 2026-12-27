import test from 'node:test'; import assert from 'node:assert/strict'; import * as L from './logic.js';
const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const play = (k, s, shake, know) => { const g = L.start(k, rng(s)), r = rng(s + 99); while (!g.done) { let [a, b] = L.perfect(know ? g : { ...g, wind: 0 }, 0.9); a += (r() - 0.5) * shake; b += (r() - 0.5) * shake; L.shoot(g, a, b, 0.9); while (g.fly) L.step(g, 1 / 240); } return g; };
test('reading the wind wins, a shaking hand does not', () => { const o = L.PLACES.map((_, k) => { let a = 0, b = 0, w = 0; for (let s = 1; s <= 30; s++) { a += play(k, s, 0.006, true).done === 'won'; b += play(k, s, 0.07, false).done === 'won'; w += play(k, s, 0.006, false).points / 30; } return [a, b, +w.toFixed(1)]; }); console.log(JSON.stringify(o)); if (process.env.SHOW) return; for (const [a, b] of o) { assert.ok(a >= 27); assert.ok(b <= 6); } });
test('a perfect shot is in the middle', () => { for (let s = 1; s < 30; s++) { const g = play(0, s, 0, true); assert.equal(g.points, 60); } });

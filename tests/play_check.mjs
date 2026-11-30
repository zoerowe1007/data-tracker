// Checks the game rules (assets/game.js, assets/play-calc.js) on the fixture history.
//   node tests/play_check.mjs        (exit code 1 on any failure)
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
require(path.join(here, '../assets/common.js'));
require(path.join(here, '../assets/play-calc.js'));
require(path.join(here, '../assets/game.js'));
const DT = globalThis.DT, P = DT.play, G = globalThis.GameCalc;
const rows = DT.parseCSV(readFileSync(path.join(here, 'fixtures/trends_history.csv'), 'utf8')).map(DT.typed);
let n = 0;
function ok(cond, msg) { n++; assert.ok(cond, msg); }
function eq(a, b, msg) { n++; assert.deepEqual(a, b, msg); }
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// streak, levels, weeks
eq(G.streakNext({}, '2026-11-30'), { last: '2026-11-30', count: 1, best: 1 });
eq(G.streakNext({ last: '2026-11-30', count: 2, best: 2 }, '2026-11-30'), { last: '2026-11-30', count: 2, best: 2 });
eq(G.streakNext({ last: '2026-11-30', count: 2, best: 2 }, '2026-12-01'), { last: '2026-12-01', count: 3, best: 3 });
eq(G.streakNext({ last: '2026-11-30', count: 5, best: 5 }, '2026-12-03'), { last: '2026-12-03', count: 1, best: 5 });
eq(G.streakNext({ last: '2026-12-31', count: 1, best: 1 }, '2027-01-01').count, 2);
eq(G.levelFor(0).name, 'Snow Pup'); eq(G.levelFor(40).name, 'Trail Scout'); eq(G.levelFor(119).name, 'Trail Scout');
eq(G.levelFor(600).name, 'Summit Champion'); eq(G.levelFor(600).pct, 100); eq(G.levelFor(80).pct, 50);
eq(G.weekStart('2026-11-30'), '2026-11-30'); eq(G.weekStart('2026-12-06'), '2026-11-30'); eq(G.weekStart('2026-12-07'), '2026-12-07');

// daily questions: one per source, the same every time
const qs = P.dailyQuestions(rows), again = P.dailyQuestions(rows);
eq(qs.length, new Set(rows.map(r => r.source)).size); eq(qs, again);
ok(qs.every(q => q.date === P.latestDate(rows) && q.value != null), 'questions use the latest day');

// settling a pick: it needs a later day, then compares with the first later day
const q = qs[0], ser = P.seriesFor(rows, q.item_id), d0 = ser[ser.length - 3], d1 = ser[ser.length - 2];
const up = d1.value > d0.value;
const picks = [{ date: d0.date, item_id: q.item_id, base: d0.value, dir: 'up' }, { date: ser[ser.length - 1].date, item_id: q.item_id, base: 1, dir: 'up' }];
const done = P.resolvePicks(picks, rows);
eq(done.length, 1); eq(picks[0].res.date, d1.date); eq(picks[0].res.ok, d1.value === d0.value ? null : up); eq(picks[1].res, undefined);
eq(P.resolvePicks(picks, rows).length, 0, 'a settled pick is not settled twice');

// practice rounds: history up to a day, and a next day that differs
for (let s = 1; s <= 25; s++) {
  const r = P.practiceRound(rows, seeded(s));
  ok(r && r.shown.length >= 3 && r.next.date > r.shown[r.shown.length - 1].date && r.next.value !== r.shown[r.shown.length - 1].value, 'practice round ' + s);
}

// spot the mover: the answer really is the largest absolute move among the four
for (const date of P.moverDates(rows).slice(-4)) {
  const r = P.moverRound(rows, date, seeded(7));
  if (!r) continue;
  eq(r.options.length, 4);
  const best = r.options.reduce((a, b) => Math.abs(b.pct) > Math.abs(a.pct) ? b : a);
  eq(best.item_id, r.answer, 'mover answer on ' + date);
}
console.log(`all ${n} game checks pass`);

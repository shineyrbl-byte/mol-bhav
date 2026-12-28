import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, play, bill } from '../lib/engine.js';
import { newVisit, serve, ledger } from '../lib/ulta.js';
import { STALLS } from '../lib/stalls.js';
import { CUSTOMERS } from '../lib/customers.js';
import { isTu } from '../lib/talk.js';
const say = (o) => ({ kind: 'say', said: 'x', tactics: [], ...o });

test('the replay marks a mistake and offers a better line', () => {
  const s = [say({ said: 'wow, I love it', tactics: ['love'] }), say({ said: 'the colour is gone', tactics: ['flaw'] }), { kind: 'silence' }, { kind: 'pay' }].reduce((g, m) => play(g, m).state, newGame(STALLS.pappu));
  const { lines, lost } = bill(s).replay;
  assert.equal(lines.length, 4); assert.ok(lines[0].bad && lines[0].fix && lost > 0);
  assert.ok(!lines[1].bad && !lines[1].fix && lines[1].to < lines[1].from);
  assert.equal(lines[2].said, '(You said nothing)');
  for (let i = 1; i < 4; i++) assert.equal(lines[i].from, lines[i - 1].to);
});
test('paying the first price is a mistake, a clean game has none', () => {
  assert.ok(bill(play(newGame(STALLS.pappu), { kind: 'pay' }).state).replay.lines[0].fix);
  const g = play(newGame(STALLS.pappu), say({ tactics: ['flaw'] })).state;
  assert.equal(bill(g).replay.lost, 0); assert.ok(bill(g).replay.lines.every((l) => !l.fix));
});
test('a silly offer gets a sensible one, at every stall', () => {
  for (const st of Object.values(STALLS)) { const n = +bill(play(newGame(st), say({ offer: 1 })).state).replay.lines[0].fix.match(/\d+/)[0]; assert.ok(n >= st.floor * 0.6 && n < st.ask, `${st.id} ${n}`); }
});
test('selling: honest faults and big drops are marked', () => {
  const c = Object.values(CUSTOMERS)[1];
  const s = [say({ tactics: ['flaw'] }), say({ tactics: ['desperate'] })].reduce((g, m) => serve(g, m, c).state, newVisit(c));
  const { lines } = ledger(s, c).replay; assert.ok(lines.every((l) => l.fix)); assert.ok(lines.every((l) => !isTu(l.fix)));
});

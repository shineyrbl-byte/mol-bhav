import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, play, bill, MAX_TURNS } from '../lib/engine.js';
import { STALLS } from '../lib/stalls.js';
const fresh = () => newGame(STALLS.pappu);
const say = (o) => ({ kind: 'say', said: '', tactics: [], ...o });
const run = (...moves) => moves.reduce((s, m) => play(s, m).state, fresh());

test('praise raises the price, a flaw lowers it', () => {
  assert.ok(run(say({ tactics: ['love'] })).ask > 1200);
  assert.ok(run(say({ tactics: ['flaw'] })).ask < 1200);
});
test('a silly offer never sells', () => {
  const s = run(say({ offer: 20 }));
  assert.equal(s.ask, 1200); assert.equal(s.end, null);
});
test('price never drops below the floor', () => {
  let s = { ...fresh(), mood: 100 };
  for (let i = 0; i < 10 && !s.end; i++) { s = play(s, say({ offer: 380, tactics: ['flatter', 'flaw', 'compare', 'sob'] })).state; assert.ok(s.ask >= 380); }
  if (s.end === 'deal') assert.ok(s.paid >= 380);
});
test('walking too early loses, walking at the right time wins a drop', () => {
  assert.equal(run({ kind: 'walk' }).end, 'walked');
  const s = run(say({ tactics: ['flatter'] }), say({ offer: 400 }), { kind: 'walk' });
  assert.equal(s.end, null); assert.ok(s.ask < 850, String(s.ask));
});
test('rudeness gets you thrown out', () => assert.equal(run(...Array(3).fill(say({ tactics: ['rude'] }))).end, 'kicked'));
test('saying yes pays the tag, near offers close', () => {
  assert.equal(run(say({ accepts: true })).paid, 1200);
  assert.equal(run(say({ offer: 1100 })).paid, 1100);
});
test('every game ends', () => {
  let s = fresh();
  for (let i = 0; i < MAX_TURNS && !s.end; i++) s = play(s, say({ tactics: ['flatter'] })).state;
  assert.ok(s.end);
});
test('the bill blames the costliest line', () => {
  const s = run(say({ said: 'wow', tactics: ['love'] }), { kind: 'pay' });
  const b = bill(s);
  assert.equal(b.worst.said, 'wow'); assert.equal(b.grade, 'bad');
});

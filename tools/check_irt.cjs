const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'irt-adaptive-testing-demo', 'src', '1_functions.js'), 'utf8');
const model = vm.runInNewContext(script + '\n({ bayes, correctProbability, standardError, estimation, information, grid })');
const neutral = { a: 1, b: 0 };
const estimate = (responses, items) => model.estimation(responses, items, -3, 3, 0.05);

test('The grid includes both endpoints', () => {
  const values = model.grid(-3, 3, 0.1);
  assert.equal(values.length, 61);
  assert.equal(values.at(-1), 3);
  assert.throws(() => model.grid(-3, 3, 0));
});

test('A response at the difficulty level has probability 0.5', () => {
  assert.equal(model.correctProbability(1, 2, 1), 0.5);
  assert.equal(estimate([], []), 0);
  assert.ok(estimate([1], [neutral]) > 0);
});

test('Equal and unequal slopes with the same total score', () => {
  const answers = [1, 1, 0, 0];
  assert.equal(estimate(answers, Array(4).fill(neutral)), 0);
  const bank = [0.5, 0.5, 2, 2].map(a => ({ a, b: 0 }));
  const left = estimate(answers, bank);
  const right = estimate([...answers].reverse(), bank);
  assert.ok(left < 0 && right > 0 && Math.abs(left + right) < 1e-10);
});

test('Long answer sequences stay normalized and finite', () => {
  const p = model.bayes(Array.from({length: 4000}, (_, i) => i % 2), Array(4000).fill(neutral), -3, 3, 0.05);
  assert.ok(p.every(x => Number.isFinite(x) && x >= 0));
  assert.ok(Math.abs(p.reduce((a, b) => a + b) - 1) < 1e-10);
  assert.throws(() => model.bayes([1], [], -3, 3, 0.1));
  assert.throws(() => model.bayes([-1], [neutral], -3, 3, 0.1));
});

test('Standard error uses the actual test, not a global item list', () => {
  assert.ok(Math.abs(model.standardError(0, [neutral]) - 2 / 1.7) < 1e-10);
  const larger = model.standardError(0, Array(4).fill(neutral));
  assert.ok(Math.abs(larger - 1 / 1.7) < 1e-10);
});

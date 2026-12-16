// Level data sanity: every carriage has unique, in-frame differences with
// labels, and difficulty rises carriage by carriage.
import assert from 'node:assert';
import { LEVELS, W, H } from '../game/src/carriages.js';

assert.equal(LEVELS.length, 4, 'four carriages');
let total = 0;
let previous = 0;
for (const level of LEVELS) {
  assert.ok(level.diffs.length >= previous, `${level.id} is harder than the carriage before`);
  previous = level.diffs.length;
  total += level.diffs.length;
  const ids = new Set();
  for (const d of level.diffs) {
    assert.ok(!ids.has(d.id), `${level.id}/${d.id} unique`);
    ids.add(d.id);
    assert.ok(d.x >= 0 && d.x <= W && d.y >= 0 && d.y <= H, `${level.id}/${d.id} in frame`);
    assert.ok(d.r >= 20 && d.r <= 44, `${level.id}/${d.id} radius sane`);
    assert.ok(d.label.length > 8, `${level.id}/${d.id} has a label`);
  }
  assert.ok(level.time >= 120, `${level.id} gives fair time`);
  assert.equal(typeof level.paint, 'function', `${level.id} paints`);
}
assert.equal(total, 40, '40 differences across the train');
console.log('levels.test.mjs: all assertions passed, 40 differences in 4 carriages');

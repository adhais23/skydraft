import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_POOL, createSeries, commitGame, availablePool, scoreComposition, macroPlan, scoutingReport, validateDraft } from '../src/draft.mjs';
const byName = n => SAMPLE_POOL.find(p => p.name.startsWith(n));

test('fearless draft locks picks across the series', () => {
  const s = createSeries({ fearless: true });
  const g1 = commitGame(s, [byName('Pick A'), byName('Pick B')], [byName('Pick C'), byName('Pick D')]);
  assert.equal(g1.status, 'ok');
  const g2 = commitGame(s, [byName('Pick A')], [byName('Pick E')]);
  assert.equal(g2.status, 'error'); assert.match(g2.errors.join(), /Fearless/);
  assert.ok(!availablePool(s).some(p => p.name.startsWith('Pick A')));
});
test('non-fearless series allows repeats; bans and role clashes are rejected', () => {
  const s = createSeries({ fearless: false });
  assert.equal(commitGame(s, [byName('Pick A')], [byName('Pick G')]).status, 'ok');
  assert.equal(commitGame(s, [byName('Pick A')], [byName('Pick G')]).status, 'ok');
  assert.ok(validateDraft([byName('Pick C'), byName('Pick F')]).some(e => e.includes('share a role')));
  assert.ok(validateDraft([byName('Pick A')], ['Pick A (fictional)']).some(e => e.includes('banned')));
});
test('composition scoring rewards synergy and flags gaps', () => {
  const comp = [byName('Pick B'), byName('Pick F'), byName('Pick D'), byName('Pick E')];
  const s = scoreComposition(comp, [byName('Pick C')]);
  assert.ok(s.synergy >= 5); assert.ok(s.curve.late > 0);
  const noEngage = scoreComposition([byName('Pick C'), byName('Pick D')]);
  assert.ok(noEngage.gaps.some(g => g.includes('no engage')));
});
test('macro plan and scouting report are derived, not hard-coded', () => {
  const plan = macroPlan([byName('Pick D'), byName('Pick E')]);
  assert.equal(plan[0].phase, '0–14 min'); assert.ok(plan.length >= 3);
  const rep = scoutingReport('Fictional FC', [
    { picks: ['Pick A (fictional)', 'Pick B (fictional)'], result: 'W' },
    { picks: ['Pick A (fictional)'], result: 'L' }]);
  assert.equal(rep.winRate, 0.5); assert.equal(rep.comfortPicks[0].count, 2);
  assert.deepEqual(rep.banSuggestions[0], 'Pick A (fictional)');
});

// SkyDraft — Category 2 (LoL) Macro Scouting & Draft Management.
// Original archetype-based model: coaches enter their own champion names;
// no Riot artwork, names or assets are bundled. GRID data is optional and
// not required; sample data below is fictional and labelled as such.
export const ROLES = ['top', 'jungle', 'mid', 'adc', 'support'];
export const SAMPLE_POOL = [
  { name: 'Pick A (fictional)', role: 'top', tags: ['engage', 'tank'], power: { early: 6, mid: 7, late: 7 } },
  { name: 'Pick B (fictional)', role: 'jungle', tags: ['engage', 'pick'], power: { early: 8, mid: 7, late: 5 } },
  { name: 'Pick C (fictional)', role: 'mid', tags: ['poke', 'waveclear'], power: { early: 6, mid: 8, late: 8 } },
  { name: 'Pick D (fictional)', role: 'adc', tags: ['scaling', 'dps'], power: { early: 4, mid: 7, late: 10 } },
  { name: 'Pick E (fictional)', role: 'support', tags: ['peel', 'engage'], power: { early: 7, mid: 7, late: 6 } },
  { name: 'Pick F (fictional)', role: 'mid', tags: ['pick', 'burst'], power: { early: 8, mid: 8, late: 5 } },
  { name: 'Pick G (fictional)', role: 'top', tags: ['splitpush', 'scaling'], power: { early: 5, mid: 7, late: 9 } },
  { name: 'Pick H (fictional)', role: 'jungle', tags: ['peel', 'tank'], power: { early: 5, mid: 7, late: 8 } },
];
const SYNERGY = [['engage', 'burst', 3], ['peel', 'scaling', 3], ['poke', 'waveclear', 2], ['engage', 'dps', 2], ['tank', 'scaling', 2]];
const COUNTER = [['poke', 'engage', 2], ['pick', 'scaling', 2], ['splitpush', 'poke', 1]];

export function createSeries({ fearless = true } = {}) {
  return { fearless, games: [], usedInSeries: new Set() };
}

export function validateDraft(picks, bans = []) {
  const errors = [];
  const names = picks.map(p => p.name);
  if (new Set(names).size !== names.length) errors.push('duplicate pick in draft');
  for (const p of picks) if (bans.includes(p.name)) errors.push(`${p.name} is banned`);
  const roles = picks.map(p => p.role);
  if (new Set(roles).size !== roles.length) errors.push('two picks share a role');
  for (const r of roles) if (!ROLES.includes(r)) errors.push(`unknown role: ${r}`);
  return errors;
}

export function commitGame(series, bluePicks, redPicks) {
  const errors = [...validateDraft(bluePicks), ...validateDraft(redPicks)];
  const all = [...bluePicks, ...redPicks].map(p => p.name);
  if (new Set(all).size !== all.length) errors.push('same pick on both teams');
  if (series.fearless) for (const n of all) if (series.usedInSeries.has(n)) errors.push(`Fearless: ${n} already used in this series`);
  if (errors.length) return { status: 'error', errors };
  const game = { game: series.games.length + 1, blue: bluePicks.map(p => p.name), red: redPicks.map(p => p.name) };
  series.games.push(game);
  all.forEach(n => series.usedInSeries.add(n));
  return { status: 'ok', game, fearlessLocked: [...series.usedInSeries] };
}

export function availablePool(series, pool = SAMPLE_POOL, bans = []) {
  return pool.filter(p => !bans.includes(p.name) && !(series.fearless && series.usedInSeries.has(p.name)));
}

export function scoreComposition(picks, enemyPicks = []) {
  const tags = picks.flatMap(p => p.tags);
  const enemyTags = enemyPicks.flatMap(p => p.tags);
  let synergy = 0, counter = 0;
  for (const [a, b, v] of SYNERGY) if (tags.includes(a) && tags.includes(b)) synergy += v;
  for (const [a, b, v] of COUNTER) if (tags.includes(a) && enemyTags.includes(b)) counter += v;
  const curve = { early: 0, mid: 0, late: 0 };
  for (const p of picks) for (const k of Object.keys(curve)) curve[k] += p.power[k];
  const gaps = [];
  if (!tags.includes('engage')) gaps.push('no engage — team must play for picks/poke');
  if (!tags.includes('waveclear')) gaps.push('low waveclear — defend side lanes early');
  if (!tags.includes('peel') && tags.includes('scaling')) gaps.push('scaling carry without peel');
  return { synergy, counter, total: synergy + counter, curve, gaps };
}

export function macroPlan(picks, enemyPicks = []) {
  const s = scoreComposition(picks, enemyPicks);
  const strongest = Object.entries(s.curve).sort((a, b) => b[1] - a[1])[0][0];
  return [
    { phase: '0–14 min', focus: s.curve.early >= s.curve.late ? 'Contest early objectives; play through strongest lane.' : 'Trade objectives, protect scaling picks, avoid coin-flip fights.' },
    { phase: '14–25 min', focus: `Group around vision lines; your curve peaks in ${strongest} game.` },
    { phase: '25+ min', focus: s.curve.late >= 35 ? 'Play for late teamfights around your scaling core.' : 'Close before enemy scaling takes over; force Baron-side setups.' },
    ...s.gaps.map(g => ({ phase: 'risk', focus: g })),
  ];
}

export function scoutingReport(teamName, games) {
  // games: [{picks:[names], result:'W'|'L'}] — fictional/sample or coach-entered.
  const freq = new Map(); let wins = 0;
  for (const g of games) { if (g.result === 'W') wins++; for (const n of g.picks) freq.set(n, (freq.get(n) || 0) + 1); }
  const comfort = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, count]) => ({ name, count }));
  return { team: teamName, games: games.length, winRate: games.length ? +(wins / games.length).toFixed(2) : 0, comfortPicks: comfort,
    banSuggestions: comfort.slice(0, 3).map(c => c.name) };
}

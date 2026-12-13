// World generation: nine connected regions of one seeded mountain pass.
// Region 1 is the trailhead (home), region 9 holds the quest's end. Gear found
// on the way gates real danger: a rope crosses region 5's chasm, a lantern
// opens region 7's gloom, and the quest gear in region 8 settles region 9.
import { makeRng, pick } from './rng.js';

export const W = 36, H = 17;
export const REGION_NAMES = ['Trailhead', 'Pine Shelf', 'Rope Crag', 'Scree Slope',
  'The Chasm', 'Wind Steps', 'Gloom Hollow', 'Ward Cairn', 'Summit Shrine'];
export const QUESTS = [
  { id: 'relic', label: 'Recover the Sun Relic', glyph: '*', gear: 'sun ward',
    clue: 'The Sun Relic rests in region 9, the Summit Shrine. Take the sun ward from the Ward Cairn (region 8) or its light will burn you.',
    done: 'You lift the Sun Relic. It is warm as morning. Now get home — the pass will not be the one you climbed.' },
  { id: 'curse', label: 'Break the Summit Curse', glyph: '$', gear: 'iron bell',
    clue: 'The curse is knotted in region 9, the Summit Shrine. Ring the iron bell from the Ward Cairn (region 8) to loosen it, or it will knot around you.',
    done: 'The bell tolls once and the knot of the curse comes undone. Now get home — the pass will not be the one you climbed.' },
  { id: 'beast', label: 'Drive out the Summit Beast', glyph: 'B', gear: 'ash spear',
    clue: 'The beast lairs in region 9, the Summit Shrine. Carry the ash spear from the Ward Cairn (region 8); bare hands only feed it.',
    done: 'The beast breaks and flees over the ridge, howling. Now get home — the pass will not be the one you climbed.' },
];

const key = (x, y) => x + ',' + y;

export function generateRegion(seed, region, quest, changed) {
  const rng = makeRng(seed * 7919 + region * 104729 + (changed ? 555 : 0));
  const grid = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) row.push('#');
      else if (rng() < 0.11) row.push('#');            // crags
      else if (rng() < 0.06) row.push('^');            // high ground: +1 damage
      else if (rng() < 0.07) row.push(':');            // scree: slows beasts
      else if (rng() < 0.025) row.push('b');           // berries: heal 3
      else row.push('.');
    }
    grid.push(row);
  }
  const midY = Math.floor(H / 2);
  // Carve a guaranteed west-east path so every region is always crossable.
  let y = midY;
  for (let x = 1; x < W - 1; x++) {
    grid[y][x] = '.';
    if (rng() < 0.35) { y = Math.max(2, Math.min(H - 3, y + (rng() < 0.5 ? -1 : 1))); grid[y][x] = '.'; }
  }
  for (let yy = 2; yy < H - 2; yy++) { grid[yy][1] = '.'; grid[yy][W - 2] = '.'; }
  grid[midY][1] = region === 1 ? 'H' : '<';            // home / back west
  grid[midY][W - 2] = region === 9 ? '.' : '>';        // on east
  const items = [];
  const free = () => {
    for (let tries = 0; tries < 200; tries++) {
      const x = 2 + Math.floor(rng() * (W - 4)), yy = 2 + Math.floor(rng() * (H - 4));
      if (grid[yy][x] === '.') return { x, y: yy };
    }
    return { x: 3, y: midY };
  };
  if (region === 2) { const p = free(); grid[p.y][p.x] = '?'; }        // true clue sign
  if (region === 3) items.push({ ...free(), glyph: '/', name: 'rope' });
  if (region === 6) items.push({ ...free(), glyph: '(', name: 'lantern' });
  if (region === 8) items.push({ ...free(), glyph: '!', name: quest.gear });
  if (region === 5) for (let yy = 1; yy < H - 1; yy++) grid[yy][18] = '~'; // chasm: rope or stop
  if (region === 7) for (let yy = 1; yy < H - 1; yy++) { grid[yy][17] = '%'; grid[yy][18] = '%'; } // gloom
  if (changed) { // the return pass: rockfall, ice, and a rope bridge left behind
    for (let i = 0; i < 14; i++) { const p = free(); grid[p.y][p.x] = 'R'; }
    for (let yy = 1; yy < H - 1; yy++) for (let x = 1; x < W - 1; x++)
      if (grid[yy][x] === ':' && rng() < 0.7) grid[yy][x] = '=';      // scree froze to ice
    if (region === 5) grid[midY][18] = '=';                            // your rope bridge
  }
  const foes = [];
  const foeCount = region === 1 ? 0 : 1 + Math.floor(rng() * 2) + (changed ? 1 : 0);
  for (let i = 0; i < foeCount; i++) {
    const p = free();
    foes.push({ ...p, glyph: changed ? 'W' : pick(rng, ['w', 'w', 'g']),
      name: changed ? 'dire wolf' : 'wolf', hp: changed ? 6 : 4, slow: false });
  }
  let questCell = null;
  if (region === 9) { questCell = { x: W - 4, y: midY }; grid[midY][W - 4] = quest.glyph; }
  return { grid, items, foes, questCell, midY };
}
export { key };

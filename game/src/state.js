// Run state and turn rules: keyboard turns, bump combat, gear gates, and the
// tactical choices of an ordinary encounter — high ground (^) hits harder,
// scree (:) slows beasts, berries (b) heal, thrown stones (f) keep distance.
import { generateRegion, QUESTS, W, H } from './world.js';

export function newRun(seed) {
  const quest = QUESTS[Math.abs(seed) % QUESTS.length];
  const s = {
    seed, quest, region: 1, x: 2, y: 8, hp: 12, maxHp: 12, stones: 3,
    gear: [], clue: 'No clue yet. A carved sign waits somewhere east.',
    questDone: false, changed: false, over: null, turns: 0,
    log: ['The mountain calls. Cross nine regions, settle the quest, come home.'],
    world: null,
  };
  enter(s, 1, 'west');
  return s;
}

export function enter(s, region, from) {
  s.region = region;
  s.world = generateRegion(s.seed, region, s.quest, s.changed);
  s.x = from === 'west' ? 2 : W - 3;
  s.y = s.world.midY;
  say(s, `Region ${region}/9 — ${['', 'Trailhead', 'Pine Shelf', 'Rope Crag', 'Scree Slope', 'The Chasm', 'Wind Steps', 'Gloom Hollow', 'Ward Cairn', 'Summit Shrine'][region]}${s.changed ? ' (changed: rockfall and ice)' : ''}.`);
}
const say = (s, msg) => { s.log.push(msg); if (s.log.length > 6) s.log.shift(); };
const tile = (s, x, y) => (s.world.grid[y] && s.world.grid[y][x]) || '#';
const has = (s, name) => s.gear.includes(name);

export function move(s, dx, dy) {
  if (s.over) return;
  const nx = s.x + dx, ny = s.y + dy, t = tile(s, nx, ny);
  const foe = s.world.foes.find(f => f.x === nx && f.y === ny);
  if (foe) { // bump attack; high ground is the ordinary encounter's best choice
    const dmg = tile(s, s.x, s.y) === '^' ? 3 : 2;
    foe.hp -= dmg;
    say(s, `You strike the ${foe.name} for ${dmg}${dmg === 3 ? ' from high ground (^)' : ''}.`);
    if (foe.hp <= 0) { s.world.foes = s.world.foes.filter(f => f !== foe); s.stones++; say(s, `The ${foe.name} flees. +1 stone (f to throw).`); }
    return endTurn(s);
  }
  if (t === '#' || t === 'R') { say(s, t === 'R' ? 'Rockfall blocks the old way. Find another line.' : 'Solid crag.'); return; }
  if (t === '~' && !has(s, 'rope')) { say(s, 'A chasm (~). No rope, no crossing — gear gates this pass. Search region 3.'); return; }
  if (t === '%' && !has(s, 'lantern')) { say(s, 'Gloom (%) swallows the path. A lantern would open it — search region 6.'); return; }
  if (t === '=' && s.changed) say(s, 'Ice (=): you slide, careful and slow, but you cross.');
  s.x = nx; s.y = ny;
  const item = s.world.items.find(i => i.x === nx && i.y === ny);
  if (item) { s.gear.push(item.name); s.world.items = s.world.items.filter(i => i !== item); say(s, `Gear: ${item.name} (${item.glyph}). It will open a way that is shut without it.`); }
  if (t === '?') { s.clue = s.quest.clue; say(s, 'Clue sign: ' + s.quest.clue); }
  if (t === 'b') { s.hp = Math.min(s.maxHp, s.hp + 3); s.world.grid[ny][nx] = '.'; say(s, 'Berries. +3 HP.'); }
  if (t === '>' && s.region < 9) enter(s, s.region + 1, 'west');
  else if (t === '<' && s.region > 1) enter(s, s.region - 1, 'east');
  else if (t === 'H') {
    if (s.questDone) { s.over = 'won'; say(s, 'Home. The pass changed behind you, and you crossed it twice.'); }
    else say(s, 'Home is here, but the quest is not settled. East, adventurer.');
  }
  if (s.world.questCell && nx === s.world.questCell.x && ny === s.world.questCell.y && !s.questDone) {
    if (has(s, s.quest.gear)) {
      s.questDone = true; s.changed = true;
      s.world.grid[ny][nx] = '.';
      say(s, s.quest.done);
      enter(s, 9, 'east'); s.x = nx; s.y = ny; // regenerate summit as changed, keep footing
    } else {
      s.hp -= 4; say(s, `Without the ${s.quest.gear} it repels you: -4 HP. The clue told true.`);
      if (s.hp <= 0) die(s);
    }
  }
  endTurn(s);
}

export function throwStone(s) {
  if (s.over || s.stones <= 0) { if (!s.over) say(s, 'No stones left.'); return; }
  const foe = s.world.foes.slice().sort((a, b) =>
    (Math.abs(a.x - s.x) + Math.abs(a.y - s.y)) - (Math.abs(b.x - s.x) + Math.abs(b.y - s.y)))[0];
  if (!foe || Math.abs(foe.x - s.x) + Math.abs(foe.y - s.y) > 5) { say(s, 'No beast in stone range (5).'); return; }
  s.stones--; foe.hp -= 2;
  say(s, `Stone thrown: the ${foe.name} takes 2 from a safe distance.`);
  if (foe.hp <= 0) { s.world.foes = s.world.foes.filter(f => f !== foe); say(s, 'It flees, yelping.'); }
  endTurn(s);
}

function die(s) { s.over = 'dead'; say(s, 'Death ends the run. The mountain keeps its pass. Press R for a new seed.'); }

function endTurn(s) {
  if (s.over) return;
  s.turns++;
  for (const foe of s.world.foes) {
    const dist = Math.abs(foe.x - s.x) + Math.abs(foe.y - s.y);
    if (dist > 7) continue;
    if (tile(s, foe.x, foe.y) === ':') { foe.slow = !foe.slow; if (foe.slow) continue; } // scree slows
    if (dist === 1) {
      const dmg = foe.glyph === 'W' ? 3 : 2;
      s.hp -= dmg; say(s, `The ${foe.name} bites for ${dmg}. HP ${Math.max(0, s.hp)}/${s.maxHp}.`);
      if (s.hp <= 0) return die(s);
    } else {
      const dx = Math.sign(s.x - foe.x), dy = Math.sign(s.y - foe.y);
      for (const [mx, my] of [[dx, 0], [0, dy], [0, -dy], [-dx, 0]]) {
        const t = tile(s, foe.x + mx, foe.y + my);
        if (!'#R~%<>H'.includes(t) && !(foe.x + mx === s.x && foe.y + my === s.y)) { foe.x += mx; foe.y += my; break; }
      }
    }
  }
}
export { say, has };

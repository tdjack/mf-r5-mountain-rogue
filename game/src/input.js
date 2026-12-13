// Keyboard turns and the deterministic screenshot setups (?shot=...&seed=n),
// which place the real game in cover / encounter / changed-return / end states.
import { newRun, move, throwStone, enter, say } from './state.js';
import { render } from './render.js';

const els = { map: document.getElementById('map'), panel: document.getElementById('panel') };
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || 20261216;
let s = newRun(seed);

function shot(name) {
  if (name === 'play') {           // ordinary encounter at the chasm, rope in hand
    s.gear = ['rope']; s.clue = s.quest.clue; enter(s, 5, 'west');
    s.x = 14; s.y = s.world.midY; s.world.grid[s.y][s.x] = '^';
    s.world.foes = [{ x: 15, y: s.y, glyph: 'w', name: 'wolf', hp: 4, slow: false },
                    { x: 15, y: s.y + 3, glyph: 'g', name: 'goat', hp: 4, slow: false }];
    s.world.grid[s.y][15] = ':';
    say(s, 'A wolf on the scree (:), you on high ground (^): strike for 3, throw a stone (f), or cross the chasm (~) with your rope.');
  } else if (name === 'return') {  // quest done: the pass changed behind you
    s.gear = ['rope', 'lantern', s.quest.gear]; s.clue = s.quest.clue;
    s.questDone = true; s.changed = true; enter(s, 5, 'east');
    s.x = 21; s.y = s.world.midY;
    say(s, 'Return journey: rockfall (R), scree frozen to ice (=), dire wolves (W) — and your rope bridge over the chasm.');
  } else if (name === 'end') {     // run outcome
    s.gear = ['rope', 'lantern', s.quest.gear]; s.clue = s.quest.clue;
    s.questDone = true; s.changed = true; enter(s, 1, 'east');
    s.x = 2; s.y = s.world.midY; s.over = 'won'; s.turns = 214;
    say(s, 'Home. The pass changed behind you, and you crossed it twice.');
  }
}
shot(params.get('shot'));
render(s, els);

const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0] };
addEventListener('keydown', e => {
  if (e.key === 'R') { seed = (seed * 31 + 17) % 100000000; s = newRun(seed); }
  else if (e.key === 'f') throwStone(s);
  else if (e.key === '.') move(s, 0, 0);
  else if (DIRS[e.key]) { e.preventDefault(); move(s, ...DIRS[e.key]); }
  else return;
  render(s, els);
});

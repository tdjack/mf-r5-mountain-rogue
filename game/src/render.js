// Rendering: the ASCII map plus a panel that names seed, region, quest, clue
// and gear, so the whole run reads at a glance (and in a screenshot).
import { REGION_NAMES } from './world.js';

const COLORS = { '#': '#8a93a6', '.': '#3d4a5a', '^': '#ffd166', ':': '#c9a86a',
  '=': '#aee6ff', '~': '#4cc9f0', '%': '#7b6fd6', 'b': '#ef6f9c', '?': '#ffe66d',
  '>': '#8aff80', '<': '#8aff80', 'H': '#8aff80', 'R': '#b08968', '@': '#ffffff',
  'w': '#ff7b72', 'g': '#ffb86b', 'W': '#ff4d6d', 'B': '#ff4d6d', '*': '#ffe66d',
  '$': '#c77dff', '/': '#f4e3c1', '(': '#ffd166', '!': '#8aff80' };
const esc = c => c === '<' ? '&lt;' : c === '>' ? '&gt;' : c;

export function render(s, els) {
  const { grid, items, foes } = s.world;
  const at = new Map();
  for (const i of items) at.set(i.x + ',' + i.y, i.glyph);
  for (const f of foes) at.set(f.x + ',' + f.y, f.glyph);
  let html = '';
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      let c = at.get(x + ',' + y) || grid[y][x];
      if (x === s.x && y === s.y) c = '@';
      html += `<span style="color:${COLORS[c] || '#dbe4f0'}">${esc(c)}</span>`;
    }
    html += '\n';
  }
  els.map.innerHTML = html;
  const hearts = '♥'.repeat(Math.max(0, s.hp)) + '·'.repeat(Math.max(0, s.maxHp - s.hp));
  els.panel.innerHTML =
    `<h1>WHEN THE MOUNTAIN CALLS</h1><p class="sub">an ASCII roguelike · seed ${s.seed}</p>` +
    `<p class="credits">Original ASCII art &amp; code by tdjack. No external assets; no libraries.</p>` +
    `<p><b>Region ${s.region}/9</b> — ${REGION_NAMES[s.region - 1]}${s.changed ? ' · <span class="warn">pass changed</span>' : ''}</p>` +
    `<p class="strip">${REGION_NAMES.map((n, i) => i + 1 === s.region ? '[' + (i + 1) + ' @]' : ' ' + (i + 1) + ' ').join('—')} ${s.questDone ? '· return west to H' : '· quest in 9'}</p>` +
    `<p><b>Quest:</b> ${s.quest.label} ${s.questDone ? '✓ done — get home to H' : ''}</p>` +
    `<p><b>Clue:</b> ${s.clue}</p>` +
    `<p><b>Gear:</b> ${s.gear.length ? s.gear.join(', ') : 'none yet'} · <b>Stones:</b> ${s.stones} (f throws)</p>` +
    `<p><b>HP</b> <span class="hp">${hearts}</span> ${Math.max(0, s.hp)}/${s.maxHp} · turns ${s.turns}</p>` +
    `<p class="hint">Choice: fight from ^ high ground (+1 dmg), lure beasts onto : scree (slows them), ` +
    `throw a stone (f), eat b berries, or walk away. Rope crosses ~, lantern opens %.</p>` +
    `<div class="log">${s.log.map(l => `<div>${l}</div>`).join('')}</div>` +
    (s.over ? `<p class="over">${s.over === 'won' ? '★ RUN WON — quest settled, home safe.' : '† RUN ENDED — death on the pass.'} Press R for a new seed.</p>` : '') +
    `<p class="keys">Move: arrows / WASD / hjkl · f throw stone · . wait · R new seed</p>` +
    ``;
}

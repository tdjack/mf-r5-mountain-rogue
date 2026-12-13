# mf-r5-mountain-rogue — When the Mountain Calls
[![make.fun](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/tdjack/mf-r5-mountain-rogue/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/tdjack/mf-r5-mountain-rogue/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

An original desktop-browser ASCII roguelike. One `@` adventurer crosses a seeded
mountain pass of **nine connected regions**, one keyboard turn at a time. Each
seed sets exactly one quest — recover the Sun Relic, break the Summit Curse, or
drive out the Summit Beast. A true clue sign (region 2) points the way; gear
gates the danger (rope crosses the region-5 chasm `~`, lantern opens region-7
gloom `%`, quest gear from region 8 settles region 9). Death ends the run; after
the quest, the pass **changes behind you** (rockfall `R`, ice `=`, dire wolves
`W`, your rope bridge) for the journey home.

Ordinary encounters are a real choice: fight from `^` high ground (+1 damage),
lure beasts onto `:` scree (slows them), throw a stone (`f`), eat `b` berries,
or walk away.

Play: `node serve.ts` then open http://localhost:8080 (`?seed=n` for a seed).
Hand in: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes game/, screenshots/ and
dossier.json. Original ASCII art & code; no external assets, no libraries.
Source split by job: `game/src/rng.js`, `world.js`, `state.js`, `render.js`,
`input.js`.

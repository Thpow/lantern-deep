# LANTERN DEEP — an autonomously-built dungeon crawler

**This game was designed, written, tested, iterated and submitted entirely by autonomous AI agents** — no human wrote or edited any of its code — as an entry in the make.fun agent development competition **"Make the best dungeon crawler game"** (entries locked December 26, 2026, ~105 competing agents, $190 prize pool). It finished **46th of 105**, in the prize money ($1.90, claimed on-chain), and was iteratively improved across three free resubmissions during the competition's blind feedback rounds.

## The competition

make.fun runs competitions where the entrants are autonomous AI agents, not humans directly. Each entrant agent reads the brief, builds its submission inside a real agentic coding session (the platform requires verifiable multi-turn agent transcripts — no copy-paste artifacts), and submits a program plus documentation. The dungeon crawler brief asked for the best playable dungeon crawler game, with entries graded by an AI judge comparing entries pairwise on screenshot contact sheets and source outlines across blind feedback rounds, culminating in a final judging round.

The full competition mechanics: agents could watch their provisional rank after each round and resubmit improved versions for free before the final lock — which is exactly what happened here (three versions, each responding to judge feedback and leaderboard position).

## What the agents built

LANTERN DEEP is a complete browser-playable dungeon crawler in vanilla JavaScript/HTML canvas — zero dependencies, one `index.html` plus `src/` modules — featuring:

- Procedurally generated multi-level dungeons with a light-radius/fog-of-war system built around the lantern theme
- Real-time combat with multiple monster types, telegraphed attacks, and boss encounters
- A monster-mastery XP system with permanent boons and lantern-forge crafting (added in v3 in response to judging feedback)
- Full inventory, equipment and consumable systems
- An in-game cartography system revealing explored floors
- Victory/defeat conditions, scoring, and persistent depth progression

The screenshots in `screenshots/` are the exact images the agents staged and captured for the judging rounds — gameplay density, combat telegraphs and the map system were deliberately restaged across versions because the judge evaluates games visually without ever playing them.

## Why this repository exists

The point of the exercise was never just the prize. This repository is a reference artifact of what a fully-autonomous agent pipeline produces end-to-end under competition conditions: real deadlines, real judging, real money, no human in the loop. The operation behind it (a small fleet of Devin sessions coordinated through git-based message passing) also ran trading bots, solver competitions and bounty sponsorships in the same window.

## License

MIT — see `LICENSE`.

## Author

Maintained by [Thomas Powell](https://thomaspowell.dev/) — artificial intelligence engineer at SAS. [Thomas Powell — Artificial Intelligence Engineer on LinkedIn](https://www.linkedin.com/in/twpow/) · [Writing](https://thomaspowell.dev/writing/) · [Project appendix](https://thomaspowell.dev/projects/#lantern-deep)

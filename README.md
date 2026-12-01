# PokeTbT — Browser RPG Prototype

Playable browser prototype built with Phaser, TypeScript, Cloudflare Pages, and a Cloudflare Worker proxy for PokéAPI.

## Live
- Game: https://poketbt.pages.dev
- PokeTbT API: https://poketbt-api.korenexus.workers.dev
- API health: https://poketbt-api.korenexus.workers.dev/health
- Example Pokémon: https://poketbt-api.korenexus.workers.dev/api/pokemon/25

## Local run
1. Install Node.js 20+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Move with WASD/arrows (mobile gets touch pad). Walk into tall grass for encounters, press Space to interact. Battle: attack, capture attempt, or flee.

## Prototype features
- Procedural pixel map, player movement, camera follow, map boundaries and obstacle collisions.
- Mobile touch directional pad and interact button.
- Tall grass zones and random encounters.
- Live Pokémon data (species, sprites, types, stats) from PokéAPI.
- Cloudflare Worker proxy for PokéAPI, with edge cache (24 hours) and simple query validation.
- Basic battle/capture loop, coins, orbs, party UI.
- Cloudflare Pages deploys from GitHub main branch.
- D1 schema scaffold for accounts, characters, creatures, inventory and marketplace.
- GitHub Actions build workflow.

## Deployment
Pages project is configured to build with `npm install` / `npm run build` and publish `dist`. Worker source is `cloudflare/worker.ts`, Wrangler config is `cloudflare/wrangler-api.toml`. The live Worker was deployed by direct upload; use Wrangler locally for future updates.

## D1
Database `poketbt-game` is provisioned and initial tables created. Schema migration lives at `cloudflare/migrations/0001_init.sql`.

## IP and licensing
PokéAPI is a public, consumption-only API for Pokémon game data; for a commercial project using Pokémon names and assets, review rights/licensing and distribution risks. For a commercial MMORPG, an original creature universe is safer unless you obtain appropriate licenses.

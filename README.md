# PokeTbT — Browser RPG Prototype

A playable starter browser prototype built with Phaser and TypeScript, with Cloudflare Worker/D1/Durable Object scaffolding.

## Local run
1. Install Node.js 20+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Move with WASD or arrows. Walk into tall grass for random encounters; press Space to interact. In encounters, attack, attempt capture, or flee.

## Prototype features
- Procedurally drawn pixel-style map, no licensed artwork.
- Player movement and camera follow.
- Tall grass zones and random encounters.
- Original placeholder creatures Folhito, Brasafo and Aquabit.
- Basic attack/capture/flee loop, coins, capture orbs, party UI.
- Responsive web layout.

## Cloudflare scaffold
Worker at `cloudflare/worker.ts`, D1 schema at `cloudflare/migrations/0001_init.sql`, and Durable Object map-room skeleton. Set up D1 and replace the placeholder database ID in `wrangler.toml` before deploying.

## Build
`npm run build`

## IP note
For commercial release, create a distinct original creature universe and use properly licensed assets. The current prototype uses temporary emojis and drawn shapes.
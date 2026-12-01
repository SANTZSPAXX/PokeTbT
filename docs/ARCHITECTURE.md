# Architecture (initial)

## High-level components

- Browser game client (Phaser + TypeScript): input, rendering, UI, local interpolation; never authoritative for game state.
- Cloudflare Pages: deploy static client assets.
- Workers API: authentication/session, REST endpoints, validation, player commands.
- Durable Objects: realtime map instances, presence, movement fan-out and room coordination.
- D1: durable account/player data, character progression, creature ownership, inventory, quest state, market listings, transaction ledger.
- R2: versioned game assets and map bundles.
- KV: cache only non-authoritative/configuration data where useful.

## Server-authoritative rules

Clients submit intent (move, interact, attack, catch, list item). The server validates rate limits, position, cooldowns, permissions, resource costs and outcomes. All reward/ownership changes are written by backend services.

## Multiplayer model

Maps are divided into instances/rooms represented by Durable Objects. Each instance tracks connected sessions and ephemeral realtime state. Durable progression is stored in D1. WebSocket messages are versioned, validated, bounded in size and rate-limited.

## Marketplace and blockchain boundary

Game inventory and ownership ledger remain server-validated. Blockchain integration is a separate module and starts with testnet. A future escrow contract must support atomic settlement, listing cancellation, safe transfer, fees, pause/emergency controls and audit events. Avoid custodial wallets; players retain control of their keys. Legal and security review is a release gate before real-money/token transactions.

## Initial milestones

- M0: scaffold, build and deploy pipeline
- M1: tilemap, movement, collision, camera
- M2: login, character, save/load
- M3: creature encounters, capture, inventory
- M4: realtime players and chat
- M5: battle system and progression
- M6: safe player trading and marketplace
- M7: blockchain testnet prototype

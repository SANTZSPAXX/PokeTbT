# PokeTbT — MMORPG Online

> Projeto de RPG online multiplayer inspirado em MMORPGs de criaturas, com mundo persistente, captura, combate, economia entre jogadores e integração futura com blockchain.

## Visão

Construir um MMORPG acessível pelo navegador, com client web, backend autoritativo e infraestrutura Cloudflare. O jogo terá progressão, criaturas colecionáveis, exploração, PvE/PvP, guildas, eventos, mercado e uma economia de ativos negociáveis.

## Stack planejada

- **Frontend/game client:** TypeScript + Phaser (renderização 2D)
- **Web:** Cloudflare Pages
- **API/backend:** Cloudflare Workers
- **Multiplayer realtime:** WebSocket + Durable Objects (instâncias/mapas)
- **Banco principal:** Cloudflare D1
- **Cache/config:** Cloudflare KV (quando adequado)
- **Assets:** Cloudflare R2
- **Código e CI:** GitHub + GitHub Actions

## Etapas

1. Fundação: estrutura de projeto, client, movimentação, mapa e câmera.
2. Conta: autenticação, personagem e persistência.
3. Mundo: mapas, NPCs, criaturas e spawn.
4. Gameplay: captura, inventário, combate, experiência e evolução.
5. Multiplayer: estado sincronizado, chat e grupos.
6. Economia: moeda do jogo, trade seguro, loja e marketplace.
7. Blockchain: desenho de ativos, carteira e smart contracts em testnet; revisão de segurança e legal antes de valores reais.
8. Conteúdo: quests, bosses, guildas, temporadas e expansão do mundo.

## Princípios de segurança

- O servidor é a autoridade para inventário, combate, drops, moeda e transações.
- O client não pode decidir recompensas, saldo ou propriedade.
- Trade e marketplace devem ser atômicos, auditáveis e protegidos contra replay/duplicação.
- Segredos e chaves nunca devem ser enviados ao client nem commitados no Git.
- A integração blockchain começa em testnet e não deve custodiar chaves privadas dos jogadores.

## Nota de propriedade intelectual

Para distribuição comercial, o projeto deve usar criaturas, nomes, sprites, mapas, músicas e marcas originais, salvo licenças e autorizações aplicáveis. A inspiração em jogos do gênero não autoriza copiar Pokémon ou assets protegidos.

## Status

Planejamento inicial — repositório recém-criado, ainda sem implementação de gameplay.

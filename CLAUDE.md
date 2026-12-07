# RJVALS

Plataforma de torneios de esports no Discord (TypeScript + discord.js, Node 22, ESM). Código em `src/`, build em `dist/`.

- Valide com `npm run lint`, `npm run typecheck` e `npm run build`.
- O antigo site está no histórico do Git (commit `6b0a6ca`). Não há banco ainda: ele será criado do zero.
- Deploy: Oracle Cloud Always Free, via `deploy/setup.sh` (systemd).
- Nunca faça commit de `.env` nem do token do bot.

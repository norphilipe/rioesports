# RJVALS

Bot de Discord (TypeScript + discord.js, Node 22, ESM). Código em `src/`, build em `dist/`.

- Valide com `npm run lint`, `npm run typecheck` e `npm run build`.
- `legacy/` guarda módulos do antigo site para portar; não faz parte do build.
- Migrations do Supabase ficam em `supabase/migrations/` e são imutáveis depois de aplicadas.
- Nunca faça commit de `.env` nem do token do bot.

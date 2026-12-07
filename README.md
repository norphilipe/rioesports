# RJVALS

Bot de Discord para partidas customizadas de esports.

## Comandos

| Comando  | O que faz |
| -------- | --------- |
| `/fila`  | Abre uma fila no canal com botões **Entrar** e **Sair**. Quando enche (10 por padrão), sorteia dois times. |
| `/ping`  | Mostra se o bot está online. |
| `/ajuda` | Lista os comandos. |

Nesta primeira versão a fila fica em memória: se o bot reiniciar, as filas abertas somem.

## Configurar o bot no Discord

1. Em <https://discord.com/developers/applications>, abra a aplicação do RJVALS.
2. **General Information**: copie o *Application ID* (vai em `DISCORD_CLIENT_ID`).
3. **Bot**: clique em *Reset Token* e copie o token (vai em `DISCORD_TOKEN`). Guarde só no `.env` ou no painel da hospedagem. Nunca cole em chat nem faça commit.
4. **Installation** (ou **OAuth2 > URL Generator**): marque os escopos `bot` e `applications.commands`, e as permissões *View Channels*, *Send Messages* e *Embed Links*. Abra o link gerado e adicione o bot ao seu servidor.
5. No Discord, ligue *Configurações > Avançado > Modo desenvolvedor*, clique com o botão direito no servidor e use *Copiar ID* (vai em `DISCORD_GUILD_ID`).

## Rodar no seu computador

Requer Node.js 22 ou mais novo.

```bash
cp .env.example .env   # preencha os valores
npm install
npm run build
npm start
```

Ao iniciar, o bot registra os comandos sozinho. Com `DISCORD_GUILD_ID`, eles aparecem na hora nesse servidor.

Para desenvolver com recarga automática: `npm run dev`.

## Hospedar no Railway (ficar online 24h)

O Railway detecta tudo sozinho: Node 22 (por `engines` e `.node-version`), roda `npm run build` e inicia com `npm start`. Não é preciso abrir porta nem domínio.

1. Entre em <https://railway.com> com a sua conta do GitHub.
2. **New Project > Deploy from GitHub repo** e escolha este repositório.
3. No serviço criado, aba **Variables**, adicione `DISCORD_TOKEN`, `DISCORD_CLIENT_ID` e `DISCORD_GUILD_ID`.
4. Aguarde o deploy. Em **Deployments > View logs** deve aparecer `RJVALS online como ...`.
5. No Discord, digite `/ping`.

Cada merge na `main` gera um deploy novo automaticamente.

## Estrutura

- `src/`: código do bot.
- `supabase/migrations/`: banco (jogos, times, partidas, filas, rankings, punições), herdado do antigo site e que será ligado ao bot nas próximas etapas.
- `legacy/`: módulos do antigo site (FACEIT, Steam, RSI) guardados para serem portados.

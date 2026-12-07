# RJVALS

Plataforma de torneios de esports dentro do Discord.

## Comandos

| Comando  | O que faz |
| -------- | --------- |
| `/fila`  | Abre uma fila no canal com botões **Entrar** e **Sair**. Quando enche (10 por padrão), sorteia dois times. |
| `/ping`  | Mostra se o bot está online. |
| `/ajuda` | Lista os comandos. |

Nesta primeira versão a fila fica em memória: se o bot reiniciar, as filas abertas somem.

## Configurar o bot no Discord

1. Em <https://discord.com/developers/applications>, abra a aplicação RJVALS.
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

## Hospedar de graça no Oracle Cloud (Always Free)

O RJVALS roda numa máquina virtual gratuita da Oracle, ligada 24h.

### 1. Criar a conta
1. Acesse <https://www.oracle.com/cloud/free/> e clique em **Start for free**.
2. Escolha a **Home Region** mais perto (ex.: Brazil East (Sao Paulo)). Ela não pode ser trocada depois.
3. A Oracle pede um cartão só para verificar a identidade. Enquanto a conta ficar no plano **Free Tier** (não clique em *Upgrade to Pay As You Go*), recursos marcados como **Always Free** não são cobrados.

### 2. Criar a máquina virtual
1. No painel, **Compute > Instances > Create instance**.
2. **Image**: Canonical Ubuntu 24.04. **Shape**: *Change shape* > **Specialty and previous generation** > **VM.Standard.E2.1.Micro** (tem a etiqueta *Always Free-eligible*).
3. Em **Add SSH keys**, deixe *Generate a key pair for me* e clique em **Save private key** (guarde o arquivo `.key`).
4. Clique em **Create** e espere ficar **Running**. Anote o **Public IP address**.

Não é preciso abrir nenhuma porta: o bot só faz conexões de saída para o Discord.

### 3. Acessar a máquina (Windows)
No PowerShell, na pasta onde está o arquivo `.key`:

```powershell
ssh -i .\ssh-key-AAAA-MM-DD.key ubuntu@IP_PUBLICO
```

Na primeira vez, digite `yes`. Se reclamar de permissão do arquivo, use o *Cloud Shell* do próprio painel da Oracle.

### 4. Instalar e ligar o RJVALS
Já dentro da máquina, rode:

```bash
curl -fsSL https://raw.githubusercontent.com/norphilipe/rjvals/main/deploy/setup.sh | bash
```

O script instala Node 22, baixa o código, compila e pede o **DISCORD_TOKEN** (não aparece na tela), o Application ID e o ID do servidor. O token fica só na máquina, no arquivo `~/rjvals/.env`. O bot vira um serviço que reinicia sozinho se cair ou se a máquina reiniciar.

Comandos úteis na máquina:

- Ver o log: `journalctl -u rjvals -f` (saia com Ctrl+C)
- Atualizar depois de um merge na `main`: `~/rjvals/deploy/update.sh`
- Reiniciar: `sudo systemctl restart rjvals`

### Atenção
A Oracle pode **desligar** máquinas Always Free que ficam ociosas por 7 dias (uso de CPU e rede abaixo de 20%). Se o bot sumir do Discord, entre no painel e clique em **Start** na instância: o RJVALS liga sozinho junto.

## Estrutura

- `src/`: código do bot.
O banco de dados dos torneios será criado do zero numa próxima etapa.

O antigo site RIO ESPORTS continua no histórico do Git (commit `6b0a6ca`), e a primeira tentativa de integração com o Discord está no PR #131.

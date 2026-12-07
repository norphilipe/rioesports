#!/usr/bin/env bash
# Instala o RJVALS numa VM Ubuntu (ex.: Oracle Cloud Always Free).
# Uso, na VM:  curl -fsSL https://raw.githubusercontent.com/norphilipe/rjvals/main/deploy/setup.sh | bash
set -euo pipefail

REPO_URL="https://github.com/norphilipe/rjvals.git"
APP_DIR="$HOME/rjvals"
APP_USER="$(id -un)"

echo "==> Atualizando o sistema e instalando o Git"
sudo apt-get update -y
sudo apt-get install -y git curl ca-certificates

if ! command -v node >/dev/null || [[ "$(node -v)" != v22.* ]]; then
  echo "==> Instalando o Node.js 22"
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

# A VM gratuita E2.1.Micro tem só 1 GB de RAM; 2 GB de swap evitam travar no build.
if [[ "$(swapon --show --noheadings | wc -l)" -eq 0 ]]; then
  echo "==> Criando 2 GB de swap"
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

if [[ -d "$APP_DIR/.git" ]]; then
  echo "==> Atualizando o código em $APP_DIR"
  git -C "$APP_DIR" pull --ff-only
else
  echo "==> Baixando o código em $APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
fi

cd "$APP_DIR"
echo "==> Instalando dependências e compilando"
npm ci
npm run build

if [[ ! -f .env ]]; then
  echo
  echo "==> Configuração do Discord (fica só nesta VM, no arquivo $APP_DIR/.env)"
  read -rsp "Cole o DISCORD_TOKEN (não aparece na tela) e aperte Enter: " DISCORD_TOKEN </dev/tty; echo
  read -rp  "DISCORD_CLIENT_ID [1548159365213589524]: " DISCORD_CLIENT_ID </dev/tty
  read -rp  "DISCORD_GUILD_ID (ID do seu servidor): " DISCORD_GUILD_ID </dev/tty
  umask 077
  cat > .env <<ENV
DISCORD_TOKEN=${DISCORD_TOKEN}
DISCORD_CLIENT_ID=${DISCORD_CLIENT_ID:-1548159365213589524}
DISCORD_GUILD_ID=${DISCORD_GUILD_ID}
QUEUE_SIZE=10
ENV
  chmod 600 .env
fi

echo "==> Instalando o serviço (liga sozinho ao reiniciar a VM)"
sed -e "s|__USER__|$APP_USER|" -e "s|__DIR__|$APP_DIR|" deploy/rjvals.service | sudo tee /etc/systemd/system/rjvals.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable rjvals
sudo systemctl restart rjvals

sleep 5
sudo systemctl --no-pager --lines=10 status rjvals || true
echo
echo "Pronto. Para ver o log ao vivo: journalctl -u rjvals -f"

#!/usr/bin/env bash
# Atualiza o RJVALS para a versão mais nova da main e reinicia.
set -euo pipefail
cd "$HOME/rjvals"
git pull --ff-only
npm ci
npm run build
sudo systemctl restart rjvals
sudo systemctl --no-pager --lines=5 status rjvals || true

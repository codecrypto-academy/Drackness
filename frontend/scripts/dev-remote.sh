#!/usr/bin/env bash
set -euo pipefail

# This script ensures node/npm are available by fixing PATH for common installs,
# then runs `npm install` and `npm run dev -- --host 0.0.0.0 --port 3000` in the frontend folder.

ensure_path() {
  # Add common locations
  export PATH="/usr/bin:/usr/local/bin:/snap/bin:$PATH"

  # If nvm exists, load it
  if [ -d "$HOME/.nvm" ]; then
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
    [ -s "$NVM_DIR/bash_completion" ] && . "$NVM_DIR/bash_completion"
  fi
}

verify_node() {
  if ! command -v node >/dev/null 2>&1; then
    echo "node no encontrado en PATH. Intenta instalar Node.js (NodeSource/nvm/snap) o ajusta PATH." >&2
    exit 1
  fi
  if ! command -v npm >/dev/null 2>&1; then
    echo "npm no encontrado en PATH. Instala npm o habilita corepack si usas pnpm/yarn." >&2
    exit 1
  fi
  echo "Node: $(node --version) | npm: $(npm --version)"
}

main() {
  ensure_path
  verify_node
  cd "$(dirname "$0")/.." || exit 1
  npm install
  HOSTNAME=0.0.0.0 PORT=3000 npm run dev
}

main "$@"

#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

ensure_node() {
  if command -v node >/dev/null 2>&1; then
    return 0
  fi

  echo "[PulseOps] Node.js not found. Installing Node.js LTS..."

  if [[ "$OSTYPE" == "darwin"* ]] && command -v brew >/dev/null 2>&1; then
    brew install node
    return 0
  fi

  # Try fnm (Fast Node Manager) - works on macOS and Linux/Ubuntu without sudo
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL https://fnm.vercel.app/install | bash -s -- --skip-shell
    export FNM_DIR="${HOME}/.local/share/fnm"
    export PATH="${FNM_DIR}:${PATH}"
    if command -v fnm >/dev/null 2>&1; then
      eval "$(fnm env --shell bash)"
      fnm install --lts
      fnm use lts-latest
      return 0
    fi
  fi

  # Fallback for Debian / Ubuntu
  if command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update -y
    sudo apt-get install -y curl nodejs npm
    return 0
  fi

  # Fallback for Fedora / RHEL
  if command -v dnf >/dev/null 2>&1; then
    sudo dnf install -y nodejs npm
    return 0
  fi

  echo "[PulseOps] Could not auto-install Node.js. Please install Node.js LTS from https://nodejs.org and re-run ./start.sh"
  exit 1
}

ensure_node
exec node "$SCRIPT_DIR/scripts/start.mjs"

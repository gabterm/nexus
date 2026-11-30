#!/usr/bin/env bash
# Cria a pasta pessoal fictícia usada pelas capturas e pela demo (modo demo do NEXUS).
# Uso: source scripts/demo-home.sh   →   define DEMO_HOME (apagada ao sair do script que chamou)
DEMO_HOME=$(mktemp -d)
trap 'rm -rf "$DEMO_HOME"' EXIT

# ---------- Pasta pessoal de exemplo ----------
mkdir -p "$DEMO_HOME"/{Documents,Downloads,Pictures,Music,Videos,.config}
mkdir -p "$DEMO_HOME"/projects/nexus/{src/renderer,docs,scripts} "$DEMO_HOME"/projects/{site,api,dotfiles}
touch "$DEMO_HOME"/projects/nexus/{package.json,LICENSE,logo.png,manual.pdf} "$DEMO_HOME"/projects/nexus/src/{main.js,preload.js}
touch "$DEMO_HOME"/projects/nexus/src/renderer/{app.js,globe.js,keyboard.js,style.css}
touch "$DEMO_HOME"/{notes.md,todo.txt} "$DEMO_HOME"/Pictures/wallpaper.png
cat > "$DEMO_HOME/projects/nexus/README.md" <<'EOF'
# NEXUS

Sci-fi terminal with live system panels.

## Panels

- Clock, uptime and power
- CPU per core, temperature and tasks
- Memory and swap bands
- Network: status, IP, ping and traffic
- Files of the shell's current folder
- On-screen keyboard
EOF

[ -f "$HOME/.config/starship.toml" ] && cp "$HOME/.config/starship.toml" "$DEMO_HOME/.config/"
cat > "$DEMO_HOME/.bashrc" <<'EOF'
export HISTFILE=/dev/null
alias ls='eza --icons=auto --group-directories-first' 2>/dev/null
command -v starship >/dev/null && eval "$(starship init bash)" || PS1='\[\e[1;36m\]\w\[\e[0m\] ❯ '
EOF


#!/usr/bin/env bash
# Gera as capturas de tela do README em docs/screenshots/, uma por tema.
# Roda o app em modo demo: usuário, máquina, IP, processos e pasta pessoal são fictícios.
#   npm run screenshots
set -euo pipefail
cd "$(dirname "$0")/.."

OUT=docs/screenshots
mkdir -p "$OUT"
# shellcheck source=demo-home.sh
source scripts/demo-home.sh

FETCH='fastfetch -s OS:Kernel:Uptime:Packages:Shell:DE:WM:Terminal:CPU:GPU:Disk:Break:Colors'
BAT=$(command -v batcat || command -v bat || echo cat)
TREE='eza --tree --level=3 --icons=always'
command -v eza >/dev/null || TREE='find . -maxdepth 3 -not -path "*/.*"'

shot() { # tema arquivo comando [js extra] [espera ms]
    local theme=$1 file=$2 cmd=$3 extra=${4:-} wait=${5:-3500}
    echo "==> $file ($theme)"
    NEXUS_DEMO=1 NEXUS_DEMO_HOME="$DEMO_HOME" NEXUS_THEME="$theme" \
    NEXUS_SNAPSHOT="$OUT/$file" NEXUS_SNAPSHOT_DELAY=4000 \
    NEXUS_SNAPSHOT_JS="new Promise(r => { nexus.write($(printf '%s' "$cmd" | python3 -c 'import json,sys; print(json.dumps(sys.stdin.read()))') + '\r'); $extra; setTimeout(() => r('ok'), $wait); })" \
        ./node_modules/.bin/electron . >/dev/null 2>&1
}

# Mini navegador aberto na página pública do próprio repositório (única captura que acessa a internet).
WEB_JS="NexusHub.open('web');
document.getElementById('web-url').value = 'github.com/gabterm/nexus';
document.getElementById('web-form').requestSubmit()"

shot tron      nexus-tron.png      "clear && cd ~/projects/nexus && $FETCH"
shot cyberpunk nexus-cyberpunk.png "clear && cd ~/projects/nexus && $TREE"
shot ambar     nexus-ambar.png     "clear && cd ~/projects/nexus && $BAT --paging=never README.md"
shot tron      nexus-web.png       "clear && cd ~/projects/nexus" "$WEB_JS" 16000 # a página do GitHub demora para pintar

# Temas de cores complementares (faixa dos temas)
shot artico    nexus-artico.png    "clear && cd ~/projects/nexus && $FETCH"
shot toxico    nexus-toxico.png    "clear && cd ~/projects/nexus && $TREE"
shot synthwave nexus-synthwave.png "clear && cd ~/projects/nexus && $FETCH"
shot carmesim  nexus-carmesim.png  "clear && cd ~/projects/nexus && $BAT --paging=never README.md"
shot imperial  nexus-imperial.png  "clear && cd ~/projects/nexus && $TREE"
shot console   nexus-console.png   "clear && cd ~/projects/nexus && $FETCH"

# Temas de modo texto (Retro, DOS, Blueprint, Blueprint Dark) e os Teletype (HUD no papel); Blueprint Dark, Kraft e
# Carbon só entram nas faixas
shot retro          nexus-retro.png          "clear && cd ~/projects/nexus && $FETCH"
shot dos            nexus-dos.png            "clear && cd ~/projects/nexus && $TREE"
shot planta         nexus-planta.png         "clear && cd ~/projects/nexus && $FETCH"
shot planta-noturna nexus-planta-noturna.png "clear && cd ~/projects/nexus && $BAT --paging=never README.md"
shot teletipo       nexus-teletipo.png       "clear && cd ~/projects/nexus && $FETCH"
shot teletipo-kraft   nexus-teletipo-kraft.png   "clear && cd ~/projects/nexus && $TREE"
shot teletipo-carbono nexus-teletipo-carbono.png "clear && cd ~/projects/nexus && $BAT --paging=never README.md"

# Tour: tela inicial do hub (tudo fechado), visualizador de arquivos e o mini player tocando (faixa fictícia)
shot synthwave nexus-hub.png       "clear" "NexusHub.close('shell')"
shot imperial  nexus-viewer.png    "clear && cd ~/projects/nexus" "setTimeout(() => NexusViewer.open('README.md'), 1500)"
export NEXUS_DEMO_MUSIC=1
shot cyberpunk nexus-player.png "clear && cd ~/projects/nexus"
unset NEXUS_DEMO_MUSIC

echo "Pronto: $(ls "$OUT")"

# Recortes de detalhe e faixa dos temas para o tour do README
python3 scripts/details.py
# capturas que só servem de origem para os recortes e a faixa: não vão para o repositório
rm -f "$OUT"/nexus-{artico,toxico,imperial,console,planta-noturna,teletipo-kraft,teletipo-carbono,hub,viewer,player}.png

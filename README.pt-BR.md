<div align="center">

<img src="build/icon.png" width="96" height="96" alt="Ícone do NEXUS">

# NEXUS

### Seu shell dentro de uma central de comando sci-fi.

Um terminal para Linux cercado de painéis ao vivo de CPU, memória, rede e arquivos, com mini navegador e YouTube Music.<br>
Inspirado em interfaces de filme e no [eDEX-UI](https://github.com/GitSquared/edex-ui), reescrito do zero com foco
em segurança e desempenho.

![repo](https://img.shields.io/badge/Repository-nexus-black?style=for-the-badge&logo=github)
![language](https://img.shields.io/badge/Language-JavaScript-blue?style=for-the-badge&logo=javascript&logoColor=white)
![electron](https://img.shields.io/badge/Electron-45-47848F?style=for-the-badge&logo=electron&logoColor=white)
![platform](https://img.shields.io/badge/Platform-Linux-black?style=for-the-badge&logo=linux&logoColor=white)
![status](https://img.shields.io/badge/Status-Alpha-orange?style=for-the-badge)
![license](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**[English](README.md) · Português (Brasil)**

[Baixar](https://github.com/gabterm/nexus/releases/latest) ·
[Recursos](#recursos) ·
[Temas](#temas) ·
[Tour visual](#tour-visual) ·
[Instalar](#instalar) ·
[Personalização](#personalização-ricing) ·
[Segurança](#segurança-e-privacidade) ·
[Wiki](https://github.com/gabterm/nexus/wiki/In%C3%ADcio)

</div>

<p align="center">
  <img src="docs/demo.webp" width="100%" alt="Demo do NEXUS: inicialização, digitação com o teclado na tela acendendo, falha de sinal ao trocar de tema e o Web abrindo como aba no hub, ao lado do Terminal">
</p>

<p align="center">
  <a href="https://github.com/gabterm/nexus/blob/main/docs/promo-pt.mp4"><img src="docs/promo-poster-pt.jpg" width="640" alt="Assista ao trailer do NEXUS (vídeo de 18 segundos)"></a><br>
  <sub><b>Trailer</b> (18 s) · <a href="https://github.com/gabterm/nexus/blob/main/docs/promo-pt.mp4">assistir</a> · <a href="https://github.com/gabterm/nexus/raw/main/docs/promo-pt.mp4">baixar MP4</a></sub>
</p>

## Por que o NEXUS

- **É o seu terminal de verdade.** Seu `$SHELL` com prompt, aliases, `tmux` e `vim`. Os painéis ficam em volta,
  não no lugar.
- **O eDEX-UI refeito para hoje.** O eDEX popularizou os terminais sci-fi, mas foi arquivado em 2021. O NEXUS começa
  do zero, com Electron atual, interface em sandbox e sem telemetria.
- **Útil, não só bonito.** CPU por núcleo, médias de carga, memória, discos, GPU, rede completa, latência e perda de
  pacotes, tudo ao vivo e com cor quando algo sai do normal.
- **Leve na sua máquina.** O desenho é feito em lote e com taxa limitada, métricas lentas ficam em cache, nada é
  coletado com a janela minimizada e, depois de 1 minuto sem foco, o HUD desacelera: dá para deixar aberto o dia inteiro.

## Recursos

| | |
|---|---|
| **Terminal** | Seu shell via `node-pty` + [xterm.js](https://xtermjs.org/) (WebGL, cores 24 bits, Nerd Fonts) e um teclado ABNT2 na tela que acende enquanto você digita e digita no clique. |
| **Arquivos** | Um painel que segue o seu `cd`, com ícone por tipo e detalhes ao passar o mouse. Clique para abrir no visualizador (texto, imagem, PDF, hexadecimal), Shift+clique para colar o nome. |
| **Sistema** | Núcleo de CPU animado, gráfico de 60 s, barras por núcleo, médias de 1/5/15 min, frequência e temperatura; memória e swap; todos os discos; modelo e VRAM da GPU; processos que mais usam CPU. |
| **Rede** | Conexão, interface, IPv4/IPv6, gateway, DNS, latência e perda até o gateway, tráfego ao vivo e um globo com litoral real, dia e noite e relógios do mundo. |
| **Hub de apps** | O centro abre apps em abas: **Terminal**, **Web**, **Git** (stage, diff, log, commit, pull, push) e **Docker** (uso, logs, iniciar/parar/reiniciar). |
| **Mini navegador** | Em sandbox, sessão só em memória, modo escuro para qualquer site e bloqueador de anúncios e rastreadores embutido. |
| **Música** | O site oficial do YouTube Music numa janela própria, com mini player (capa, linha do tempo, controles) e anúncios silenciados e pulados. |
| **Visual** | 16 temas, abertura estilo CRT, sons de interface sintetizados, brilho, alertas que deixam os painéis vermelhos e respeito ao *reduzir movimento*. |

<details>
<summary><b>Todos os detalhes</b></summary>

**Terminal e arquivos**
- Fechar a aba Terminal só a esconde: o shell continua rodando.
- O visualizador mostra texto com números de linha, imagens, PDF (leitor do Chromium, isolado) e hexadecimal para binários.
- Com o mouse sobre um arquivo, o rodapé do painel mostra tipo, tamanho e data.

**Painéis de sistema**
- O núcleo mostra a carga, com um arco de aviso quando esquenta; a temperatura fica amarela a 70 °C e vermelha a 85 °C.
- Uso e temperatura da GPU aparecem nos drivers que expõem isso sem root (como o da NVIDIA).

**Rede e globo**
- Latência e perda de pacotes são medidas só até o seu gateway; passe o mouse no tráfego para ver o total desde o boot.
- O globo tem as luzes das cidades no lado da noite e dia e noite em tempo real, calculados pela posição do sol. Você
  aparece pelo fuso horário do sistema. Arraste para girar, role para dar zoom, duplo clique para voltar; clique numa
  cidade para fixar o relógio dela (até 4). Some em telas com menos de ~820 px de altura.

**Hub de apps**
- O **+** abre o app que estiver fechado, assim como `Ctrl+Shift+T`, `B`, `G` e `D`. Com tudo fechado aparece a tela
  inicial, com um núcleo ao vivo e um campo de endereço.
- O **Git** trabalha no repositório da pasta do shell, usa o seu `git`, faz pull só em fast-forward, pergunta antes do
  push e nunca pede senha.
- O **Docker** filtra por rodando ou por projeto do Compose, acompanha os logs do container selecionado e pergunta antes
  de parar ou reiniciar. Seu usuário precisa ter acesso ao socket do Docker.

**Mini navegador e música**
- Com a aba Web na frente, o teclado na tela digita na página. O **☾** pede aos sites a versão escura e escurece o resto.
- O bloqueador (**AdBlock**, ligado por padrão) corta pedidos a redes de anúncio e rastreadores conhecidos, esconde os
  espaços de anúncio e conta o que bloqueou, sem extensão nem download de lista de filtros.
- A música não usa chave de API nem API não oficial: o mini player lê o que o site publica sobre a faixa e aperta os
  próprios botões do site. Seu login fica numa sessão separada, usada só por essa janela.

**Alertas**
- Os painéis ficam vermelhos e aparece um aviso quando CPU, temperatura ou memória batem no limite, ou quando a rede cai.

</details>

> A interface é em inglês. O teclado na tela segue o layout ABNT2; outros layouts estão nos
> [próximos passos](#próximos-passos).

## Temas

Escolha um no menu **Theme** (cada item tem uma amostra); a paleta do terminal acompanha.

<p align="center">
  <img src="docs/screenshots/themes.png" alt="Os nove temas de HUD: Tron, Cyberpunk, Âmbar, Ártico, Tóxico, Synthwave, Carmesim, Imperial e Console"><br>
  <sub><b>Temas de HUD</b>: Tron · Cyberpunk · Âmbar · Ártico · Tóxico · Synthwave · Carmesim · Imperial · Console</sub>
</p>

<p align="center">
  <img src="docs/screenshots/themes-paper.png" alt="Os três papéis do Teletype: creme, Kraft e Carbon"><br>
  <sub><b>Temas Teletype</b>: Teletype · Teletype Kraft · Teletype Carbon</sub>
</p>

<p align="center">
  <img src="docs/screenshots/themes-text.png" alt="Os quatro temas de modo texto: Retro, DOS, Blueprint e Blueprint Dark"><br>
  <sub><b>Temas de modo texto</b>: Retro · DOS · Blueprint · Blueprint Dark</sub>
</p>

| Tema | Estilo |
|---|---|
| **Tron**, **Cyberpunk**, **Âmbar** | O visual de HUD: fios finos, fundo de pontos, aba do terminal em ângulo e teclas flutuantes, em cores suaves, de monitor. |
| **Ártico**, **Tóxico**, **Synthwave**, **Carmesim**, **Imperial** | Temas de HUD em duas cores complementares (texto e HUD numa, núcleos e moldura na outra). |
| **Console** | A tela inicial de um videogame: cartões de vidro sobre azul-noite, arquivos como blocos de app coloridos, relógio de hora e minuto, o núcleo do HUD reduzido a um anel de progresso, foco branco com anel e dicas de botão de controle no rodapé. |
| **Retro** | Um CRT de fósforo âmbar que muda o estilo de tudo: molduras em linha de caixa, barras em texto (`[####....]`), etiquetas de arquivo (`<dir>`, `<md>`), botões entre colchetes, fonte VT323, brilho, varredura e moldura curva. |
| **DOS** | Tela azul, janelas com moldura dupla e sombra e uma barra de atalhos clicável. |
| **Blueprint**, **Blueprint Dark** | Grade de prancheta, ícones só no traço, barras hachuradas, cotas e carimbo da folha, em papel azul ou quase preto. |
| **Teletype**, **Teletype Kraft**, **Teletype Carbon** | A família aconchegante, no estilo dos ricings: o HUD completo em papel contínuo com faixas, fontes arredondadas (Ubuntu Sans e JetBrains Mono), caixas macias com etiquetas, uma tinta pastel por seção e marca-texto nos títulos. Em papel creme (claro), pardo (intermediário) ou carbono (escuro). |

Quase todos os temas têm um brilho na medida das suas cores (os Teletype são tinta no papel, então não têm). Dá também
para criar o seu ou seguir o papel de parede: veja [Personalização](#personalização-ricing).

## Tour visual

<table>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/intro.webp" width="640" alt="Abertura do NEXUS: a tela liga como um CRT, o ícone se desenha e o nome é decodificado"><br>
      <sub><b>A abertura</b>: a tela liga como um CRT, o ícone se desenha, o nome é decodificado e o log de boot enche a barra (qualquer tecla pula)</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-system.png" alt="Painel de sistema: relógio, núcleo de CPU, gráfico, barras por núcleo, memória e armazenamento"><br>
      <sub><b>Sistema</b>: núcleo de CPU, histórico, barras por núcleo, médias de carga, memória, swap, discos e GPU</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-network.png" alt="Painel de rede: conexão, endereços, DNS, latência, tráfego, processos e o globo"><br>
      <sub><b>Rede</b>: endereços completos, DNS, latência e perda, tráfego ao vivo, processos e o globo interativo</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/detail-hub.png" alt="Tela inicial do hub: núcleo ao vivo com hora, CPU e memória, e cartões para abrir o Terminal ou o Web"><br>
      <sub><b>Hub de apps</b>: com tudo fechado, um núcleo ao vivo e cartões para Terminal e Web; o <b>+</b> abre o que estiver fechado</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-files.png" alt="Painel de arquivos com ícones por tipo e o mini player tocando uma faixa"><br>
      <sub><b>Arquivos e tocando agora</b>: ícones por tipo, resumo da pasta e o mini player do YouTube Music com linha do tempo</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-viewer.png" alt="Visualizador de arquivos mostrando um README com números de linha"><br>
      <sub><b>Visualizador</b>: texto com números de linha, imagens, PDF e hexadecimal para binários</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/detail-keyboard.png" alt="Teclado na tela com teclas flutuantes no tema Âmbar"><br>
      <sub><b>Teclado na tela</b>: teclas flutuantes que acendem enquanto você digita e digitam no clique</sub>
    </td>
  </tr>
</table>

### Telas completas

<table>
  <tr>
    <td><img src="docs/screenshots/nexus-tron.png" alt="NEXUS no tema Tron rodando o fastfetch"></td>
    <td><img src="docs/screenshots/nexus-web.png" alt="NEXUS com a aba Web do hub aberta neste repositório"></td>
  </tr>
  <tr>
    <td align="center"><b>Tron</b></td>
    <td align="center"><b>Mini navegador</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-cyberpunk.png" alt="NEXUS no tema Cyberpunk mostrando uma árvore de arquivos"></td>
    <td><img src="docs/screenshots/nexus-ambar.png" alt="NEXUS no tema Âmbar mostrando um README"></td>
  </tr>
  <tr>
    <td align="center"><b>Cyberpunk</b></td>
    <td align="center"><b>Âmbar</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-synthwave.png" alt="NEXUS no tema Synthwave rodando o fastfetch"></td>
    <td><img src="docs/screenshots/nexus-carmesim.png" alt="NEXUS no tema Carmesim mostrando um README"></td>
  </tr>
  <tr>
    <td align="center"><b>Synthwave</b></td>
    <td align="center"><b>Carmesim</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-retro.png" alt="NEXUS no tema Retro: CRT de fósforo âmbar com molduras em linha de caixa"></td>
    <td><img src="docs/screenshots/nexus-dos.png" alt="NEXUS no tema DOS: tela azul, janelas com moldura dupla e barra de atalhos"></td>
  </tr>
  <tr>
    <td align="center"><b>Retro</b></td>
    <td align="center"><b>DOS</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-planta.png" alt="NEXUS no tema Blueprint: grade de prancheta e ícones só no traço"></td>
    <td><img src="docs/screenshots/nexus-teletipo.png" alt="NEXUS no tema Teletype: fontes arredondadas e tintas pastel em papel creme com faixas"></td>
  </tr>
  <tr>
    <td align="center"><b>Blueprint</b></td>
    <td align="center"><b>Teletype</b></td>
  </tr>
</table>

## Instalar

### Baixar (Linux x86_64)

Pegue o `.deb` ou o AppImage mais recente em [Releases](https://github.com/gabterm/nexus/releases/latest):

```bash
# Debian/Ubuntu: instala o comando "nexus" e o atalho no menu
sudo apt install ./nexus-*-amd64.deb

# Qualquer distro: AppImage (precisa do FUSE 2; no Ubuntu: sudo apt install libfuse2t64)
chmod +x nexus-*-x86_64.AppImage && ./nexus-*-x86_64.AppImage
```

Confira os arquivos com `sha256sum -c SHA256SUMS`. No **Ubuntu 24.04+** prefira o `.deb`: ele instala o perfil
AppArmor que o sandbox do Chromium precisa, enquanto o AppImage pode ser bloqueado por essa restrição.

Para os ícones do prompt, instale uma [Nerd Font](https://www.nerdfonts.com/) (o NEXUS procura `MesloLGS NF` e
depois `JetBrains Mono`).

### Pelo código-fonte

Pré-requisitos: Linux, Node.js 20+ e um compilador C/C++ para o `node-pty`.

```bash
sudo apt install -y build-essential          # Debian/Ubuntu
git clone https://github.com/gabterm/nexus.git && cd nexus
npm install
npm run setup-pty                            # compila o node-pty para o Electron
npm start
```

<details>
<summary><b>Ubuntu 24.04+: o <code>npm start</code> aborta com "The SUID sandbox helper binary…"</b></summary>

O Ubuntu restringe os user namespaces que o sandbox do Chromium usa. Em vez de desligar o sandbox, libere só o
Electron deste projeto com um perfil AppArmor:

```bash
sudo bash scripts/apparmor-dev.sh            # para desfazer: sudo bash scripts/apparmor-dev.sh remove
```
</details>

| Comando | O que faz |
|---|---|
| `npm start` | Abre o NEXUS |
| `npm run dist` | Gera o AppImage e o `.deb` em `dist/` |
| `npm run screenshots` | Regera as capturas do README (modo demo) |
| `npm run demo` | Grava a demo animada (`docs/demo.webp` e `docs/demo.gif`) |
| `npm run icons` | Gera o ícone do app a partir de `build/icon.svg` e `build/icon-small.svg` em `build/icons/` |

## Personalização (ricing)

O NEXUS lê as configurações de arquivos, então cabe nos seus dotfiles. Na primeira execução ele cria
`~/.config/nexus/` com um `config.toml` comentado e um tema de exemplo; salve um arquivo e o NEXUS recarrega na hora.

```toml
# ~/.config/nexus/config.toml
[appearance]
theme = "wal"                  # um tema embutido, "wal" ou um arquivo de themes/ (ex.: "gruvbox")
opacity = 0.9                  # fundo translúcido para o blur do compositor (vale depois de reabrir)
font = "JetBrainsMono Nerd Font"
font_size = 14

[shot]
hide = ["ip", "user", "host"]  # também: processes, cwd
dir = "~/Pictures/rice"
```

- **Temas próprios:** um `.toml` em `~/.config/nexus/themes/` com `text`, `accent` e `bg` (e, se quiser, `hud`,
  `warn`, `alert` e as 16 cores `ansi`) aparece no menu **Theme**.
- **pywal:** o tema `wal` pega as cores de `~/.cache/wal/colors.json` (pywal, ou wallust/matugen gerando o mesmo
  arquivo): fundo e texto da paleta, a cor mais saturada como destaque e o tom mais distante dela para o HUD. Trocou
  o wallpaper, o NEXUS acompanha.
- **Print limpo:** **Shot** (ou `Ctrl+Shift+S`) esconde os seus IPs, usuário e máquina (e o que mais estiver em
  `hide`), salva um PNG em `~/Pictures/nexus` (ou em `dir`) e copia para a área de transferência. O texto do próprio
  terminal não é mexido: limpe a tela ou rode o fastfetch antes.

## Atalhos

| Tecla | Ação |
|---|---|
| `F11` | Tela cheia |
| `Ctrl+Shift+C` / `Ctrl+Shift+V` | Copiar / colar |
| `Ctrl+Shift+T` / `B` / `G` / `D` | Abrir ou trazer o Terminal / Web / Git / Docker no hub |
| `Ctrl+Shift+S` | Print limpo (esconde IPs, usuário e máquina; salva e copia um PNG) |
| `Ctrl+Shift+F12` | DevTools |
| `exit` ou `Alt+F4` | Fechar |

## Segurança e privacidade

- A interface roda com `sandbox` e `contextIsolation`, sem `nodeIntegration`, e só fala com o processo principal por
  uma ponte IPC mínima (`src/preload.js`). Uma CSP rígida bloqueia scripts e conexões externas.
- **Nenhuma chamada para a internet por conta própria.** Ping e perda de pacotes vão só até o gateway local, as fontes
  vêm embutidas e o globo não geolocaliza nada (o seu ponto vem do fuso horário do sistema). A rede só é usada quando você abre uma página no mini navegador ou
  a janela de música.
- O mini navegador é uma view separada e em sandbox: sem Node, sem acesso à ponte do app, sessão só em memória
  (cookies somem ao fechar), permissões e downloads negados, só http/https.
- A janela de música é outra view em sandbox, com sessão salva própria (para você continuar logado), separada do mini
  navegador e do app. Só navega no YouTube e no login do Google, e **Sign out** apaga essa sessão.
- Capturas e a demo rodam em **modo demo**, com usuário, máquina, rede, processos, memória e arquivos fictícios, num
  perfil temporário: nada seu vai parar numa imagem.

## Como funciona

<details>
<summary><b>Organização do código</b></summary>

```
src/
├── main.js          janela, shell (node-pty), métricas (systeminformation), modos de captura
├── web.js           mini navegador (WebContentsView isolada)
├── viewer.js        lê um arquivo da pasta atual para o visualizador
├── pdfview.js       PDF no visualizador (leitor embutido do Chromium, view isolada)
├── git.js           aba Git (roda o git na pasta do shell, caminhos validados)
├── docker.js        aba Docker (containers, uso, logs, iniciar/parar/reiniciar)
├── config.js        ~/.config/nexus: config.toml, temas em arquivo e cores do pywal, recarregados ao salvar
├── shot.js          print limpo: janela + página do Web, PNG e área de transferência
├── adblock.js       bloqueador de anúncios e rastreadores do mini navegador
├── music.js         view do YouTube Music e leitura da faixa atual
├── preload.js       ponte IPC exposta como window.nexus
└── renderer/
    ├── index.html   layout dos painéis
    ├── style.css    tokens de design, temas e grade
    ├── app.js       liga terminal, painéis, alertas e avisos
    ├── graphs.js    gráficos em canvas
    ├── globe.js     globo interativo: dia/noite, fuso, relógios do mundo (desenho em lote)
    ├── globe-data.js  máscara de terra e litoral (gerada do Natural Earth)
    ├── keyboard.js  teclado ABNT2 na tela
    ├── sound.js     sons de interface sintetizados (Web Audio)
    ├── floatwin.js  moldura das janelas flutuantes (arrastar, abrir/fechar como CRT, ordem)
    ├── hub.js       hub de apps no centro (abas, botão +, tela inicial, confirmação)
    ├── gitapp.js    aba Git
    ├── dockerapp.js aba Docker
    ├── web.js       janela do mini navegador
    ├── viewer.js    janela do visualizador de arquivos
    └── music.js     janela de música e mini player
```

</details>

## Próximos passos

- [x] Painéis de sistema e rede ao vivo, alertas e avisos
- [x] Temas, sons e animações
- [x] Pacotes `.deb` e AppImage
- [x] Janela do YouTube Music com mini player
- [ ] Explorador de arquivos: barra de caminho, busca, lista, ordenação, ocultos, menu de contexto
- [x] Seletor de temas, 16 temas, temas em arquivo e pywal
- [ ] Personalização: intensidade das cores, transparência dos painéis
- [x] Interface em inglês
- [ ] Outros layouts do teclado na tela (US, ISO)
- [ ] Abas e divisão do terminal
- [ ] Gerenciador de processos, painel de sensores, central de notificações

## Contribuir

Contribuições são bem-vindas! Veja o [CONTRIBUTING.pt-BR.md](CONTRIBUTING.pt-BR.md) e a [wiki](https://github.com/gabterm/nexus/wiki/In%C3%ADcio), com guias detalhados (uso, solução de problemas, arquitetura). Se você curtiu o NEXUS, uma ⭐
ajuda outras pessoas a encontrarem o projeto.

## Créditos

- Inspirado no [eDEX-UI](https://github.com/GitSquared/edex-ui), de Gabriel Saillard (GPL-3.0); nenhum código foi
  reaproveitado.
- Feito com [Electron](https://www.electronjs.org/), [xterm.js](https://xtermjs.org/),
  [node-pty](https://github.com/microsoft/node-pty) e [systeminformation](https://systeminformation.io/).
- Fontes [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans) e
  [JetBrains Mono](https://www.jetbrains.com/lp/mono/) e [VT323](https://fonts.google.com/specimen/VT323) via [Fontsource](https://fontsource.org/),
  sob a SIL Open Font License 1.1.
- Terra e litoral do globo do [Natural Earth](https://www.naturalearthdata.com/) (domínio público).

## Licença

[MIT](LICENSE)

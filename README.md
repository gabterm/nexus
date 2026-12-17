<div align="center">

<img src="build/icon.png" width="96" height="96" alt="NEXUS icon">

# NEXUS

### Your shell, inside a sci-fi command center.

A Linux terminal wrapped in live panels for CPU, memory, network and files, plus a mini browser and YouTube Music.<br>
Inspired by movie interfaces and [eDEX-UI](https://github.com/GitSquared/edex-ui), rebuilt from scratch with
security and performance in mind.

![repo](https://img.shields.io/badge/Repository-nexus-black?style=for-the-badge&logo=github)
![language](https://img.shields.io/badge/Language-JavaScript-blue?style=for-the-badge&logo=javascript&logoColor=white)
![electron](https://img.shields.io/badge/Electron-45-47848F?style=for-the-badge&logo=electron&logoColor=white)
![platform](https://img.shields.io/badge/Platform-Linux-black?style=for-the-badge&logo=linux&logoColor=white)
![status](https://img.shields.io/badge/Status-Alpha-orange?style=for-the-badge)
![license](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**English · [Português (Brasil)](README.pt-BR.md)**

[Download](https://github.com/gabterm/nexus/releases/latest) ·
[Features](#features) ·
[Themes](#themes) ·
[Visual tour](#visual-tour) ·
[Install](#install) ·
[Ricing](#ricing) ·
[Security](#security-and-privacy) ·
[Wiki](https://github.com/gabterm/nexus/wiki)

</div>

<p align="center">
  <img src="docs/demo.webp" width="100%" alt="NEXUS demo: boot, typing with the on-screen keyboard lighting up, a theme glitch and the Web opening as a hub tab next to the Terminal">
</p>

<p align="center">
  <a href="https://github.com/gabterm/nexus/blob/main/docs/promo-en.mp4"><img src="docs/promo-poster-en.jpg" width="640" alt="Watch the NEXUS trailer (18-second video)"></a><br>
  <sub><b>Trailer</b> (18 s) · <a href="https://github.com/gabterm/nexus/blob/main/docs/promo-en.mp4">watch</a> · <a href="https://github.com/gabterm/nexus/raw/main/docs/promo-en.mp4">download MP4</a></sub>
</p>

## Why NEXUS

- **It's your real terminal.** Your `$SHELL` with your prompt, aliases, `tmux` and `vim`. The panels sit around it,
  they don't replace it.
- **eDEX-UI, rebuilt for today.** eDEX made sci-fi terminals famous but was archived in 2021. NEXUS starts fresh on
  current Electron, with a sandboxed UI and no telemetry.
- **Useful, not just pretty.** Per-core CPU, load averages, memory, disks, GPU, full network details, latency and
  packet loss, all live and color-coded when something goes wrong.
- **Light on your machine.** Rendering is batched and throttled, slow metrics are cached, nothing is collected while
  minimized, and after a minute without focus the HUD slows down, so it can stay open all day.

## Features

| | |
|---|---|
| **Terminal** | Your shell through `node-pty` + [xterm.js](https://xtermjs.org/) (WebGL, 24-bit color, Nerd Fonts) and an on-screen ABNT2 keyboard that lights up as you type and types on click. |
| **Files** | A panel that follows your `cd`, with icons by file type and details on hover. Click to open in the built-in viewer (text, images, PDF, hex), Shift+click to paste the name. |
| **System** | CPU core gauge, 60 s chart, per-core bars, 1/5/15 min averages, frequency and temperature; memory and swap; every disk; GPU model and VRAM; top processes. |
| **Network** | Connection, interface, IPv4/IPv6, gateway, DNS, latency and loss to the gateway, live traffic, and a globe with real coastlines, day and night and world clocks. |
| **App hub** | The center hosts apps in tabs: **Terminal**, **Web**, **Git** (stage, diff, log, commit, pull, push) and **Docker** (stats, logs, start/stop/restart). |
| **Mini browser** | Sandboxed, in-memory session, dark mode for every site and a built-in ad and tracker blocker. |
| **Music** | The official YouTube Music site in its own window, with a mini player (cover, timeline, controls) and ads muted and skipped. |
| **Look and feel** | 16 themes, a CRT-style opening, synthesized UI sounds, glow, alerts that turn panels red, and *reduce motion* respected everywhere. |

<details>
<summary><b>All the details</b></summary>

**Terminal and files**
- Closing the Terminal tab only hides it: the shell keeps running.
- The file viewer shows text with line numbers, images, PDFs (Chromium's reader, isolated) and a hex view for binaries.
- Hovering a file shows its type, size and date at the bottom of the panel.

**System panels**
- The core gauge shows load, with a warning arc when it runs hot; temperature turns yellow at 70 °C and red at 85 °C.
- GPU usage and temperature appear on drivers that expose them without root (such as NVIDIA).

**Network and globe**
- Latency and packet loss are measured to your gateway only; hover the traffic for the total since boot.
- The globe has city lights on the night side and real-time day and night computed from the sun. You are placed by
  your system time zone. Drag to rotate, scroll to zoom, double-click to reset; click a city to pin its clock (up to 4).
  It hides on screens under ~820 px tall.

**App hub**
- **+** opens whichever app is closed, as do `Ctrl+Shift+T`, `B`, `G` and `D`. With everything closed you get a home
  screen with a live core and an address field.
- **Git** works on the repository of the shell's folder, uses your `git`, pulls fast-forward only, asks before pushing
  and never prompts for a password.
- **Docker** filters by running or Compose project, follows the logs of the selected container and asks before stop
  and restart. Your user needs access to the Docker socket.

**Mini browser and music**
- While the Web tab is in front, the on-screen keyboard types into the page. **☾** asks sites for their dark version
  and darkens the rest.
- The blocker (**AdBlock**, on by default) cuts requests to known ad networks and trackers, hides ad slots and counts
  what it blocked, with no extension or filter list download.
- Music needs no API key and no unofficial API: the mini player reads what the site publishes about the track and
  presses the site's own buttons. Your login lives in a separate session only that window uses.

**Alerts**
- Panels turn red and a toast appears when CPU, temperature or memory hit the limit, or when the network drops.

</details>

> The interface is in English. The on-screen keyboard follows the Brazilian ABNT2 layout; other layouts are on the
> [roadmap](#roadmap).

## Themes

Pick one from the **Theme** menu (each entry has a swatch); the terminal palette follows.

<p align="center">
  <img src="docs/screenshots/themes.png" alt="The nine HUD themes: Tron, Cyberpunk, Amber, Arctic, Toxic, Synthwave, Crimson, Imperial and Console"><br>
  <sub><b>HUD themes</b>: Tron · Cyberpunk · Amber · Arctic · Toxic · Synthwave · Crimson · Imperial · Console</sub>
</p>

<p align="center">
  <img src="docs/screenshots/themes-paper.png" alt="The three Teletype papers: cream, Kraft and Carbon"><br>
  <sub><b>Teletype themes</b>: Teletype · Teletype Kraft · Teletype Carbon</sub>
</p>

<p align="center">
  <img src="docs/screenshots/themes-text.png" alt="The four text-mode themes: Retro, DOS, Blueprint and Blueprint Dark"><br>
  <sub><b>Text-mode themes</b>: Retro · DOS · Blueprint · Blueprint Dark</sub>
</p>

| Theme | Style |
|---|---|
| **Tron**, **Cyberpunk**, **Amber** | The HUD look: thin rules, a dot-grid backdrop, an angled terminal tab and floating keys, in muted, monitor-like colors. |
| **Arctic**, **Toxic**, **Synthwave**, **Crimson**, **Imperial** | Two-tone HUD themes in complementary colors (text and HUD in one, cores and frame in the other). |
| **Console** | A game-console home screen: glass cards on a night-blue glow, files as colored app tiles, an hour-and-minute clock, the HUD core reduced to a progress ring, a white focus ring and controller button hints in the footer. |
| **Retro** | An amber-phosphor CRT that restyles everything: box-line frames, text bars (`[####....]`), file tags (`<dir>`, `<md>`), bracketed buttons, VT323 font, glow, scanlines and a curved bezel. |
| **DOS** | Blue screen, double-line windows with drop shadows and a clickable shortcut bar. |
| **Blueprint**, **Blueprint Dark** | A drafting grid, outline icons, hatched bars, dimension marks and a title block, on blue or near-black paper. |
| **Teletype**, **Teletype Kraft**, **Teletype Carbon** | The cozy, ricing-style family: the full HUD on continuous paper with bands, rounded fonts (Ubuntu Sans and JetBrains Mono), soft rounded cards with label tags, one pastel ink per section and highlighter on the titles. On cream (light), kraft (in between) or carbon (dark) paper. |

Most themes have a glow sized to their colors (the Teletype papers are ink on paper, so they have none). You can also make your own or follow your wallpaper: see [Ricing](#ricing).

## Visual tour

<table>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/intro.webp" width="640" alt="NEXUS opening: the screen switches on like a CRT, the icon draws itself and the name decodes"><br>
      <sub><b>The opening</b>: CRT switch-on, the icon draws itself, the name decodes and the boot log fills the bar (any key skips it)</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-system.png" alt="System panel: clock, CPU core gauge, CPU chart, per-core bars, memory and storage"><br>
      <sub><b>System</b>: CPU core gauge, history, per-core bars, load averages, memory, swap, disks and GPU</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-network.png" alt="Network panel: connection, addresses, DNS, latency, traffic, top processes and the globe"><br>
      <sub><b>Network</b>: full addresses, DNS, latency and loss, live traffic, top processes and the interactive globe</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/detail-hub.png" alt="The hub's home screen: a live core with the time, CPU and memory, and cards to open the Terminal or the Web"><br>
      <sub><b>App hub</b>: with everything closed, a live core and cards for Terminal and Web; <b>+</b> opens whichever is closed</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-files.png" alt="Files panel with icons by file type and the mini player playing a track"><br>
      <sub><b>Files and now playing</b>: icons by type, folder summary, and the YouTube Music mini player with timeline</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/detail-viewer.png" alt="File viewer showing a README with line numbers"><br>
      <sub><b>File viewer</b>: text with line numbers, images, PDFs and a hex view for binaries</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/detail-keyboard.png" alt="On-screen keyboard with floating keys in the Amber theme"><br>
      <sub><b>On-screen keyboard</b>: floating keys that light up as you type and type on click</sub>
    </td>
  </tr>
</table>

### Full screens

<table>
  <tr>
    <td><img src="docs/screenshots/nexus-tron.png" alt="NEXUS with the Tron theme running fastfetch"></td>
    <td><img src="docs/screenshots/nexus-web.png" alt="NEXUS with the hub's Web tab open on this repository"></td>
  </tr>
  <tr>
    <td align="center"><b>Tron</b></td>
    <td align="center"><b>Mini browser</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-cyberpunk.png" alt="NEXUS with the Cyberpunk theme showing a file tree"></td>
    <td><img src="docs/screenshots/nexus-ambar.png" alt="NEXUS with the Amber theme showing a README"></td>
  </tr>
  <tr>
    <td align="center"><b>Cyberpunk</b></td>
    <td align="center"><b>Amber</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-synthwave.png" alt="NEXUS with the Synthwave theme running fastfetch"></td>
    <td><img src="docs/screenshots/nexus-carmesim.png" alt="NEXUS with the Crimson theme showing a README"></td>
  </tr>
  <tr>
    <td align="center"><b>Synthwave</b></td>
    <td align="center"><b>Crimson</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-retro.png" alt="NEXUS with the Retro theme: amber phosphor CRT with box-line frames"></td>
    <td><img src="docs/screenshots/nexus-dos.png" alt="NEXUS with the DOS theme: blue screen, double-line windows and a shortcut bar"></td>
  </tr>
  <tr>
    <td align="center"><b>Retro</b></td>
    <td align="center"><b>DOS</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nexus-planta.png" alt="NEXUS with the Blueprint theme: drafting grid and outline icons"></td>
    <td><img src="docs/screenshots/nexus-teletipo.png" alt="NEXUS with the Teletype theme: rounded fonts and pastel inks on banded cream paper"></td>
  </tr>
  <tr>
    <td align="center"><b>Blueprint</b></td>
    <td align="center"><b>Teletype</b></td>
  </tr>
</table>

## Install

### Download (Linux x86_64)

Get the latest `.deb` or AppImage from [Releases](https://github.com/gabterm/nexus/releases/latest):

```bash
# Debian/Ubuntu: installs the "nexus" command and a menu entry
sudo apt install ./nexus-*-amd64.deb

# Any distro: AppImage (needs FUSE 2; on Ubuntu: sudo apt install libfuse2t64)
chmod +x nexus-*-x86_64.AppImage && ./nexus-*-x86_64.AppImage
```

Verify downloads with `sha256sum -c SHA256SUMS`. On **Ubuntu 24.04+** prefer the `.deb`: it installs the
AppArmor profile Chromium's sandbox needs, while the AppImage may be blocked by that restriction.

For prompt icons, install a [Nerd Font](https://www.nerdfonts.com/) (NEXUS looks for `MesloLGS NF`, then
`JetBrains Mono`).

### From source

Requirements: Linux, Node.js 20+ and a C/C++ compiler for `node-pty`.

```bash
sudo apt install -y build-essential          # Debian/Ubuntu
git clone https://github.com/gabterm/nexus.git && cd nexus
npm install
npm run setup-pty                            # builds node-pty for Electron
npm start
```

<details>
<summary><b>Ubuntu 24.04+: <code>npm start</code> aborts with "The SUID sandbox helper binary…"</b></summary>

Ubuntu restricts the user namespaces Chromium's sandbox needs. Instead of turning the sandbox off, allow it
only for this project's Electron with an AppArmor profile:

```bash
sudo bash scripts/apparmor-dev.sh            # undo: sudo bash scripts/apparmor-dev.sh remove
```
</details>

| Command | What it does |
|---|---|
| `npm start` | Runs NEXUS |
| `npm run dist` | Builds the AppImage and `.deb` into `dist/` |
| `npm run screenshots` | Regenerates the README screenshots (demo mode) |
| `npm run demo` | Records the animated demo (`docs/demo.webp` and `docs/demo.gif`) |
| `npm run icons` | Renders the app icon from `build/icon.svg` and `build/icon-small.svg` into `build/icons/` |

## Ricing

NEXUS reads its settings from files, so it fits in your dotfiles. On first run it creates `~/.config/nexus/` with a
commented `config.toml` and an example theme; save a file and NEXUS reloads it on the spot.

```toml
# ~/.config/nexus/config.toml
[appearance]
theme = "wal"                  # a built-in theme, "wal", or a file in themes/ (e.g. "gruvbox")
opacity = 0.9                  # translucent background for your compositor's blur (applies after a restart)
font = "JetBrainsMono Nerd Font"
font_size = 14

[shot]
hide = ["ip", "user", "host"]  # also: processes, cwd
dir = "~/Pictures/rice"
```

- **Your own themes:** drop a `.toml` in `~/.config/nexus/themes/` with `text`, `accent` and `bg` (plus optional
  `hud`, `warn`, `alert` and 16 `ansi` colors) and it shows up in the **Theme** menu.
- **pywal:** the `wal` theme takes its colors from `~/.cache/wal/colors.json` (pywal, or wallust/matugen writing the
  same file): background and text from the palette, the most saturated color as the accent and the farthest hue for
  the HUD. Change your wallpaper and NEXUS follows.
- **Clean screenshots:** **Shot** (or `Ctrl+Shift+S`) hides your IPs, user and host (and whatever else `hide` lists),
  saves a PNG to `~/Pictures/nexus` (or `dir`) and copies it to the clipboard. The terminal text itself is left as is,
  so clear it or run fastfetch first.

## Shortcuts

| Key | Action |
|---|---|
| `F11` | Fullscreen |
| `Ctrl+Shift+C` / `Ctrl+Shift+V` | Copy / paste |
| `Ctrl+Shift+T` / `B` / `G` / `D` | Open or bring up the Terminal / Web / Git / Docker in the hub |
| `Ctrl+Shift+S` | Clean screenshot (hides IPs, user and host; saves and copies a PNG) |
| `Ctrl+Shift+F12` | DevTools |
| `exit` or `Alt+F4` | Quit |

## Security and privacy

- The UI runs with `sandbox` and `contextIsolation`, without `nodeIntegration`, and talks to the main process only
  through a minimal IPC bridge (`src/preload.js`). A strict CSP blocks external scripts and connections.
- **No internet calls on its own.** Ping and packet loss only go to your local gateway, fonts are bundled, and the
  globe geolocates nothing (your spot comes from the system time zone). The network is only used when you open a page in the mini browser or the music window.
- The mini browser is a separate, sandboxed view: no Node, no access to the app's bridge, in-memory session
  (cookies are gone when you quit), permissions and downloads denied, http/https only.
- The music window is another sandboxed view with its own saved session (so you stay signed in), separate from the
  mini browser and the app. It only navigates to YouTube and Google sign-in, and **Sign out** erases that
  session.
- Screenshots and the demo run in **demo mode** with fake user, host, network, processes, memory and files, in a
  temporary profile, so nothing of yours ends up in an image.

## How it works

<details>
<summary><b>Source layout</b></summary>

```
src/
├── main.js          window, shell (node-pty), metrics (systeminformation), capture modes
├── web.js           mini browser (isolated WebContentsView)
├── viewer.js        reads a file of the current folder for the viewer
├── pdfview.js       PDF in the viewer (Chromium's built-in reader, isolated view)
├── git.js           Git tab backend (runs git in the shell's folder, validated paths)
├── docker.js        Docker tab backend (containers, stats, logs, start/stop/restart)
├── config.js        ~/.config/nexus: config.toml, theme files and pywal colors, reloaded on save
├── shot.js          clean screenshot: window + web page, PNG and clipboard
├── adblock.js       ad and tracker blocker for the mini browser
├── music.js         YouTube Music view and now-playing reader
├── preload.js       IPC bridge exposed as window.nexus
└── renderer/
    ├── index.html   panel layout
    ├── style.css    design tokens, themes and grid
    ├── app.js       wires terminal, panels, alerts and toasts
    ├── graphs.js    canvas charts
    ├── globe.js     interactive globe: day/night, time zone, world clocks (batched rendering)
    ├── globe-data.js  land mask and coastlines (generated from Natural Earth)
    ├── keyboard.js  on-screen ABNT2 keyboard
    ├── sound.js     synthesized UI sounds (Web Audio)
    ├── floatwin.js  floating window frame (drag, CRT open/close, stacking)
    ├── hub.js       app hub in the center (tabs, + button, home screen, confirm dialog)
    ├── gitapp.js    Git tab
    ├── dockerapp.js Docker tab
    ├── web.js       mini browser window
    ├── viewer.js    file viewer window
    └── music.js     music window and mini player
```

</details>

## Roadmap

- [x] Live system and network panels, alerts and toasts
- [x] Themes, sounds and animations
- [x] `.deb` and AppImage packages
- [x] YouTube Music window with a mini player
- [ ] File explorer: path bar, search, list view, sorting, hidden files, right-click menu
- [x] Theme picker, 16 themes, file themes and pywal
- [ ] Customization: color intensity, panel transparency
- [x] English interface
- [ ] More on-screen keyboard layouts (US, ISO)
- [ ] Terminal tabs and splits
- [ ] Process manager, sensors panel, notification center

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md), and the [wiki](https://github.com/gabterm/nexus/wiki) for detailed guides (usage, troubleshooting, architecture). If you like NEXUS, a ⭐ helps other people
find it.

## Credits

- Inspired by [eDEX-UI](https://github.com/GitSquared/edex-ui) by Gabriel Saillard (GPL-3.0); no code was reused.
- Built with [Electron](https://www.electronjs.org/), [xterm.js](https://xtermjs.org/),
  [node-pty](https://github.com/microsoft/node-pty) and
  [systeminformation](https://systeminformation.io/).
- Fonts [Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans) and
  [JetBrains Mono](https://www.jetbrains.com/lp/mono/) and [VT323](https://fonts.google.com/specimen/VT323) via
  [Fontsource](https://fontsource.org/), under the SIL Open Font License 1.1.
- Globe land and coastlines from [Natural Earth](https://www.naturalearthdata.com/) (public domain).

## License

[MIT](LICENSE)

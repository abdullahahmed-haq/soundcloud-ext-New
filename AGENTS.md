# AGENTS.md

Guide for AI agents and contributors working in this repository.

## Overview

**SoundCloud Player New** is an unofficial Manifest V3 Chrome extension that controls the
SoundCloud website and the Spotify Web Player from a toolbar popup or a separate player
window. It reads player state from the page, forwards UI/keyboard actions back into the
site's own controls, and stores all preferences locally. There is no server component.

- Zero dependencies, no build step, no bundler, no package manager, no automated tests.
- Plain JavaScript classic scripts (no ES modules in extension scripts), vanilla DOM, plain CSS.

## Setup & run

Requirements: Chrome (or Chromium) and, optionally, Node.js for syntax checks.

1. Open `chrome://extensions`, enable **Developer mode**.
2. **Load unpacked** → select this folder (the one containing `manifest.json`).
3. Open <https://soundcloud.com/> or <https://open.spotify.com/>, play a track, then click
   the extension icon (or press `Ctrl/Cmd+Shift+S`).
4. After editing, click **Reload** on the extension card; reload open SoundCloud/Spotify tabs
   if content-script changes do not appear. The background worker reloads player tabs on
   install/update.

No install, build, or test commands exist. See [docs/development.md](docs/development.md)
for the verification checklist.

## Project structure

```
manifest.json                  MV3 manifest: permissions, content scripts, commands, popup
sites.js                       Shared site registry (playerSites, isPlayerSite)
background/bg.js               Service worker: tab selection, message routing, commands
contents/
  playback-rate.js             MAIN-world script on both sites; patches HTMLMediaElement.play
  playback-rate-client.js      Isolated-world bridge for the playback-rate custom events
  player-observer.js           observePlayer(selector): DOM change push over a port
  contents.js                  SoundCloud adapter: snapshot + actions
  utils.js                     SoundCloud DOM helpers (selectors, keyboard/mouse synthesis)
  spotify.js                   Spotify adapter: snapshot + actions
ui/
  index.html                   Popup and player window (ui/index.html?window=1)
  app.js                       UI state, i18n strings, preferences, events, rendering
  style.css                    Themes (console/sleeve, light/dark, popup/window, RTL)
assets/                        Icons, audio/share SVGs, bundled fonts (Firjar, Fustat) + licenses
README.md                      User-facing install/usage notes
docs/                          Deeper reference documents (linked below)
```

## How it works (short version)

1. `ui/app.js` sends `{channel: "player", type, value, tabId}` via
   `chrome.runtime.sendMessage`.
2. `background/bg.js` picks the target tab (audible → previously selected → active →
   most recently accessed, filtered by the `service` preference) and forwards the request
   with `chrome.tabs.sendMessage`.
3. The site adapter (`contents/contents.js` or `contents/spotify.js`) handles the request
   against the page DOM and responds `{ok: true, ...}` or `{ok: false, error}`.
4. For live updates, the UI connects a port named `player-updates` to the adapter;
   `player-observer.js` reports DOM changes and the UI re-requests `request-data`.

Details: [docs/architecture.md](docs/architecture.md).

## Conventions

- 2-space indentation, semicolons, double quotes, trailing commas in multiline literals.
- `const`/`let`, small top-level functions, early returns, optional chaining (`?.`), `??`.
- No frameworks, no TypeScript, no external runtime code, no inline scripts or styles (MV3 CSP).
- Build DOM with `createElement`/`textContent`/`replaceChildren`; never use `innerHTML`.
- Content scripts in one `manifest.json` entry share an isolated-world global scope, so
  `contents.js` calls helpers defined in `utils.js` / `player-observer.js` /
  `playback-rate-client.js`. Order matters; new shared files must be added to the manifest.
- `sites.js` is loaded with `importScripts("../sites.js")` in the service worker and a
  `<script defer src="../sites.js">` tag in `ui/index.html`. Do not duplicate site metadata.
- UI strings live in `strings.en` / `strings.ar` in `ui/app.js` and are applied through
  `data-i18n` / `data-label` attributes. Every new string needs both locales.
- CSS uses custom properties and logical properties (`inline-size`, `margin-inline`, …) so
  layouts mirror in Arabic RTL. Themes are selected by `data-style`, `data-dark`, `data-view`
  on `<html>`.
- Allowed playback-rate range is 0.5–2.0. Validate user-supplied numbers in the UI and in
  the content adapter.

## Do / Don't

**Do**
- Keep the background service worker stateless across events; persist state in
  `chrome.storage.session` (`selectedTabId`) or `chrome.storage.local` (`preferences`).
- Return `true` from `chrome.runtime.onMessage` listeners that respond asynchronously, and
  respond exactly once.
- Keep both adapters' snapshots in the same shape; only Spotify adds `disabled`.
- Pass `tabId` with UI actions so the background can reject stale targets (`targetChanged`).
- Keep site-specific selectors inside that site's adapter file.
- Test changes on both SoundCloud and Spotify, light/dark, console/sleeve, and Arabic RTL.

**Don't**
- Add dependencies, bundlers, or frameworks without agreement; this is a load-unpacked extension.
- Use inline event handlers, `eval`, `new Function`, or remote scripts.
- Rename/reshape the `preferences` object or its storage keys without a migration path.
- Assume SoundCloud-only features (follow, description, timestamp shares) exist on Spotify.
- Leave hardcoded English UI text; use the strings table.
- Commit `.DS_Store` (gitignored) or generated artifacts.

## Testing

There are no automated tests. Verify with:

```sh
node --check background/bg.js sites.js contents/*.js ui/app.js
python3 -m json.tool manifest.json > /dev/null
```

Then load unpacked in Chrome and run the manual checklist in
[docs/development.md](docs/development.md).

## GitHub workflow (required)

Remote: `origin` → `https://github.com/abdullahahmed-haq/soundcloud-ext-New.git`, branch `main`.

- **Commit and push every change immediately**, one logical change per commit, with a precise
  commit message stating exactly what changed and why (so it can be traced and reverted).
- **Releases only after explicit user approval**: once a feature is complete, verified, and
  the user confirms it works, bump `manifest.json` version, tag `vX.Y.Z`, push, and publish a
  GitHub Release with the extension-only zip (`soundcloud-player-new-vX.Y.Z.zip`).
- Never force-push `main`, rewrite pushed history, or release without approval.
- Full instructions, commands, and rollback steps: [docs/github-workflow.md](docs/github-workflow.md).

## Docs

- [docs/github-workflow.md](docs/github-workflow.md) — GitHub remote, commit/push rules, release checklist, zip build, rollback.
- [docs/architecture.md](docs/architecture.md) — components, message protocol, tab selection, observer, playback-rate bridge.
- [docs/sites.md](docs/sites.md) — SoundCloud and Spotify adapters: selectors, snapshot fields, actions, differences.
- [docs/ui.md](docs/ui.md) — popup/window UI, preferences schema, i18n, theming, shortcuts, sharing.
- [docs/development.md](docs/development.md) — workflow, manual QA checklist, common tasks, troubleshooting.

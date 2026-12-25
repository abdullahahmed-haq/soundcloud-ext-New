# Architecture

## Components

| Piece | File | Runs in | Role |
| --- | --- | --- | --- |
| Site registry | `sites.js` | Service worker, popup/window | `playerSites` (name, URL pattern, home) and `isPlayerSite()` |
| Service worker | `background/bg.js` | Extension | Target-tab selection, request routing, Chrome command handling |
| Broadcast page | `ui/index.html`, `ui/app.js`, `ui/style.css` | Popup or popup window | UI, preferences, i18n, state rendering |
| Playback-rate (page) | `contents/playback-rate.js` | Page MAIN world | Owns the real `playbackRate` on media elements |
| Playback-rate (bridge) | `contents/playback-rate-client.js` | Content isolated world | `playbackRateRequest()`, `setPlaybackRate()` |
| Player observer | `contents/player-observer.js` | Content isolated world | `observePlayer()` DOM mutation push |
| SoundCloud adapter | `contents/contents.js`, `contents/utils.js` | Content isolated world | Snapshot + actions for soundcloud.com |
| Spotify adapter | `contents/spotify.js` | Content isolated world | Snapshot + actions for open.spotify.com |

## Manifest wiring

- **Permissions:** `tabs`, `clipboardWrite`, `storage`.
- **Host permissions:** `https://soundcloud.com/*`, `https://open.spotify.com/*`.
- **Content scripts**
  1. `playback-rate.js` — `world: "MAIN"`, `run_at: "document_start"`, matches SoundCloud and
     Spotify. Must run in the page world because it patches `HTMLMediaElement.prototype.play`.
  2. Isolated world, `run_at: "document_start"`, SoundCloud only:
     `playback-rate-client.js`, `player-observer.js`, `contents.js`, `utils.js`.
  3. Isolated world, default `run_at` (document_idle), Spotify only:
     `playback-rate-client.js`, `player-observer.js`, `spotify.js`.
- **Action popup:** `ui/index.html`. `ui/index.html?window=1` sets `data-view="window"` for the
  detached player window.
- **Commands:** `open`, `toggle`, `prev`, `next`, `fav`, `repeat`, `shuffle`, `mute`, `up`,
  `down`, `seekb`, `seekf`, plus `_execute_action` bound to `Ctrl/Cmd+Shift+S`.

## Storage

| Area | Key | Written by | Notes |
| --- | --- | --- | --- |
| `chrome.storage.local` | `preferences` | UI | Whole preferences object (see [ui.md](ui.md)) |
| `chrome.storage.session` | `selectedTabId` | Service worker | Last auto-selected tab id (restored across worker restarts) |

The service worker keeps no durable in-memory state; `selectionInFlight` only deduplicates
concurrent `findTarget()` calls.

## Request flow

UI → background:

```js
chrome.runtime.sendMessage({ channel: "player", type, value, tabId });
```

Background (`handle` in `background/bg.js`):

1. `findTarget()` → `selectTarget()`.
2. `type === "open"` → `openSite(target, request.value)` and return `{ok: true}`.
3. If no complete tab → `{ok: false, error: "loading" | "noTab", site}`.
4. If `request.tabId != null` and differs from the selected tab id →
   `{ok: false, error: "targetChanged", site}`.
5. Otherwise `chrome.tabs.sendMessage(selected.id, request)` and merge the reply with
   `{site, tabId}`. A rejected send returns `{ok: false, error: "unavailable", site}`.

The background ignores messages without `channel: "player"`. Its listener responds
asynchronously (`return true`).

### Target selection (`selectTarget`)

- Reads `preferences.service`. If it is `soundcloud` or `spotify`, only that site's pattern is
  queried; otherwise (`auto` or unset) both patterns are queried.
- Sorts candidates by: audible desc → matches stored `selectedTabId` → active desc →
  `lastAccessed` desc.
- `selected` = first sorted tab with `status === "complete"`; `candidate` = `selected` or the
  first tab (still loading).
- `site` = hostname of `candidate` (`open.spotify.com` → `spotify`, otherwise `soundcloud`);
  falls back to the preferred site when no tab exists.
- Persists `selectedTabId` when it changes.

Audible tabs win in `auto` mode; the stored selection breaks ties among equally ranked tabs.

### Open flow (`openSite`)

- `value` may name a site (`soundcloud` / `spotify`). If it differs from the current target
  site, candidate is re-queried for that site (active tab, else first).
- Existing candidate: focus its window and activate the tab.
- No candidate: create a tab at `preferences.startPage` for SoundCloud (validated in the UI as
  `https://soundcloud.com/...`) or the site's `home` for Spotify.

### Chrome commands

`chrome.commands.onCommand` maps `seekb`/`seekf` to `{type: "seek", value: {isForward}}` and
forwards every other command name as the request `type` (matches adapter action names).

`chrome.runtime.onInstalled` reloads all open SoundCloud/Spotify tabs on install or update.

## Messaging protocol

Request `type` values understood by both adapters:

| Type | `value` | Response |
| --- | --- | --- |
| `request-data` | — | `{ok: true, data: snapshot \| null}` |
| `set-playback-rate` | number 0.5–2 | `{ok: true, playbackRate}` or `{ok: false, error}` |
| `toggle`, `prev`, `next`, `fav`, `repeat`, `shuffle`, `mute`, `follow` | — | `{ok: true}` |
| `up`, `down` | — | `{ok: true}` (volume step) |
| `seek` | `{isForward, isDown?}` | `{ok: true}` |
| `jump` | digit `0`–`9` | `{ok: true}` |
| `settime` | percent `0`–`100` | `{ok: true}` |
| `setvolume` | percent `0`–`100` | Spotify only |

Unknown types reply `{ok: false, error: "unknown"}`. Adapter exceptions become
`{ok: false, error: "unavailable"}`.

### Snapshot shape

```js
{
  title, artist, artwork, link,          // strings; artwork is a CSS url(...) value
  playing, favorite, mute, shuffle,      // booleans
  following,                             // boolean, or "self" on SoundCloud when no follow button
  time: { current, end },                // display strings like "1:23"
  volume,                                // 0–100 integer
  repeat,                                // "none" | "all" | "one"
  progress,                              // 0–100 number
  playbackRate,                          // number or null (null = unavailable/disabled)
  disabled,                              // Spotify only: action ids that are not clickable
}
```

`request-data` may return `data: null` when no track is displayed (UI shows the "choose a
track" state).

## Live updates (`player-observer.js`)

`observePlayer(selector)` is called once per adapter page load with the player root selector
(`.playControls` on SoundCloud, `[data-testid="now-playing-bar"]` on Spotify).

- One `MutationObserver` watches the player element (subtree, childList, characterData, and a
  filtered attribute list: `aria-checked`, `aria-disabled`, `aria-label`, `aria-valuenow`,
  `class`, `disabled`, `href`, `src`, `srcset`, `style`, `title`, `value`), plus ancestor
  `childList` so player replacement is detected. Capture-phase `input`/`change` events on the
  player also count as changes.
- While the player is missing (or replaced), it watches `document` and re-attaches when the
  selector matches.
- The observer is only active while at least one port is connected.
- UI connects with `chrome.tabs.connect(tabId, {name: "player-updates"})`. Contents post the
  string `"changed"`; the UI replies `"ready"` after an 80 ms timer to pace updates. Each
  port has at most one message in flight; extra changes collapse into a single `dirty` flag.
- The UI ignores the port while hidden or on the settings view, disconnects when switching
  tabs, and otherwise relies on a 1 s polling `setInterval` as a fallback.

## Playback-rate bridge

The UI cannot touch page media directly, so rate control is split across worlds:

1. `playback-rate-client.js` (isolated world) dispatches
   `CustomEvent("sc-player:playback-rate", {detail: rate})` on `document` and waits for
   `"sc-player:playback-rate-result"` with `detail` = resolved rate. `rate = null` queries;
   a number sets it. Returns `null` when no response arrives.
2. `playback-rate.js` (MAIN world) listens for the request event:
   - Rejects details outside `0.5..2`, applies valid rates, then always answers with the
     current effective rate (`rate ?? media.playbackRate ?? defaultPlaybackRate`).
   - On Spotify, does not answer until player media has been observed.
   - Tracks media via a wrapper around `HTMLMediaElement.prototype.play` (players can use
     detached elements), plus capture-phase `play` events on Spotify.
   - SoundCloud: tracks `HTMLAudioElement`s and starts with rate `1`.
   - Spotify: tracks `HTMLMediaElement`s that are not `loop`, have no `srcObject`, have a
     source, and are not `/sounds/` app assets; starts with rate `null` (no override until
     set); re-applies the rate on `ratechange`; ignores media reporting rate `0` while
     rebuffering.

## Security notes

- No `innerHTML`, `eval`, inline scripts, or remote code. Description links from oEmbed are
  created with DOM APIs and opened with `rel="noopener noreferrer"`.
- Outbound social shares open fixed intent URLs (`twitter.com/intent/tweet`,
  `threads.net/intent/post`, `bsky.app/intent/compose`) with encoded template text.
- `startPage` is restricted to `https://soundcloud.com/...`.

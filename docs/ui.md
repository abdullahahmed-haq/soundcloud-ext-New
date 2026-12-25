# UI, preferences, and theming

`ui/index.html` + `ui/app.js` + `ui/style.css` implement both the toolbar popup and the
detached player window (`ui/index.html?window=1`, which sets `data-view="window"` on `<html>`
and hides the pop-out button). Both views share the same preferences and stay in sync through
`chrome.storage.onChanged`.

## Layout

- **Header:** brand (site name + "Player"), source menu button (native popover
  `#sourceMenu` with `auto` / `soundcloud` / `spotify` radio items), pop-out, settings.
- **Player view (`#player` → `#session`):** artwork, title/artist, open-track button,
  progress slider + times, transport (shuffle, prev, play/pause, next, repeat), secondary row
  (like, follow, mute, volume, playback-rate reset + slider, share, description), share panel
  (link field, timestamp checkbox, copy, X, Threads, Bluesky), description panel, status area.
- **Settings view (`#settings`):** language, color mode, interface style cards, and
  `<details>` sections for advanced appearance, sharing templates, player window, keyboard
  shortcuts, and about.

`showSettings(open)` toggles `hidden` on `#player`/`#settings`, moves focus, disconnects the
update port while settings are open, and refreshes on return.

## Preferences

Stored as one object under `chrome.storage.local` key `preferences`. Defaults live in
`defaults` in `ui/app.js`; loading merges stored values over defaults.

| Key | Default | Notes |
| --- | --- | --- |
| `language` | `ar` if Chrome UI language starts with `ar`, else `en` | Sets `<html lang>` and `dir` (`rtl` for Arabic) |
| `style` | `console` | `console` or `sleeve` |
| `colorMode` | `system` | `system`, `light`, `dark` |
| `fontSize` | `14` | Fallback when `sizes[style]` is unset; UI clamps 12–20 |
| `sizes` | `{}` | Per-style text size, e.g. `{console: 15}` |
| `fontFamilies` | `{}` | Per-style font: `default`, `Fustat`, `Firjar`, `system-ui` |
| `colors` | `{}` | Per `style:variant` (e.g. `console:dark`) `{accent, background}` overrides |
| `showArtwork` | `true` | Hides the artwork frame when false |
| `service` | `auto` | `auto`, `soundcloud`, `spotify`; read by the service worker |
| `startPage` | `https://soundcloud.com` | SoundCloud tab opened when none exists; must be `https://soundcloud.com/...` |
| `titleMotion` | `false` | Animates the title when track/tab changes |
| `trackTemplate` | `%title%` | Supports `%title%`, `%artist%` |
| `copyTemplate` | `%title% by %artist% %url%` | Supports `%title%`, `%artist%`, `%url%` |
| `socialTemplate` | same as copy | Used for the X button |
| `threadsTemplate` | same as copy | Used for Threads |
| `bskyTemplate` | same as copy | Used for Bluesky |
| `shortcuts` | `{}` | Per-command in-page key bindings (see below) |
| `rememberWindow` | `false` | Persists player window size |
| `allowDuplicates` | `false` | Allow more than one player window |
| `windowWidth` / `windowHeight` | unset (420×720) | Written on resize when `rememberWindow` is on |

`save(values)` merges into `prefs`, calls `apply()`, then writes the whole object. The
`storage.onChanged` listener reloads `prefs` and re-applies, so a popup and a player window
reflect each other's changes.

### Appearance rules

- `apply()` sets `lang`, `dir`, `data-style`, `data-dark`, `--size`, `--font`, colors, and
  translates `[data-i18n]` text and `[data-label]` aria-label/title pairs.
- Default fonts: `Firjar` for console, `Fustat` for sleeve (bundled in `assets/fonts`).
- Palettes for `console`/`sleeve` × `light`/`dark` are defined in `palettes` in `app.js` and
  mirrored as CSS custom properties in `style.css`. `--on` (text on accent) is chosen as
  white or black by contrast.
- Custom accent/background colors are validated before saving: body text, muted text, accent
  on background, accent on surface, and accent on `--on` must reach 4.5:1; border on
  background must reach 3:1. Invalid picks show `colorInvalid` and revert.
- `resetAppearance` clears custom colors for the active `style:variant`, resets that style's
  font to `default` and size to 14.
- Style cards are a `radiogroup`; arrow keys move focus and select the next style.

## i18n

- `strings.en` and `strings.ar` in `ui/app.js`; `t(key)` returns the active string (or the key
  if missing). `siteText(key, site)` substitutes `%site%` with the localized site name.
- HTML uses `data-i18n` for text content and `data-label` for aria-label/title.
- Some labels are intentionally fixed: "Sleeve", "Console", "Threads", "Bluesky", "X", and
  the SoundCloud/Spotify names in the source menu (`lang="en"`).
- When adding a string, add it to both locales. Note that later `Object.assign(strings.en, …)`
  / `Object.assign(strings.ar, …)` blocks extend the initial literal.

## Keyboard shortcuts

Two separate mechanisms exist:

1. **In-page shortcuts** (work while the popup/window has focus, not while typing in a field
   or while settings are open). Defaults in `shortcutDefaults`:

   | Command | Default | Action |
   | --- | --- | --- |
   | `toggle` | `Space` | Play/pause |
   | `prev` / `next` | `Shift+ArrowLeft` / `Shift+ArrowRight` | Previous / next track |
   | `seekb` / `seekf` | `ArrowLeft` / `ArrowRight` | Seek −/+ 5 s |
   | `up` / `down` | `Shift+ArrowUp` / `Shift+ArrowDown` | Volume ±10% |
   | `mute` | `KeyM` | Mute |
   | `fav` | `KeyL` | Like / save |
   | `shuffle` | `Shift+KeyS` | Shuffle |
   | `repeat` | `Shift+KeyL` | Repeat |

   Fixed extras: `KeyQ` opens the current site's tab; `Digit0`–`Digit9` jump within the track.
   Keys are matched as `[Ctrl][Alt][Shift][Meta]+<KeyboardEvent.code>`.

2. **Chrome commands** declared in `manifest.json` (`open`, `toggle`, `prev`, `next`, `fav`,
   `repeat`, `shuffle`, `mute`, `up`, `down`, `seekb`, `seekf`) are handled by the service
   worker even when the popup is closed. Only `_execute_action` has a suggested key
   (`Ctrl/Cmd+Shift+S`); users assign the rest at `chrome://extensions/shortcuts`, which the
   settings "Open shortcuts" button links to.

The settings shortcut recorder captures the next non-modifier key, rejects conflicts with
other commands ("Already assigned"), and stores `shortcuts[command]`. "Reset" clears the map.

## Sharing and description

- The share link is `data.link`, plus `#t=<current time>` on SoundCloud when "Include current
  time" is checked.
- Templates replace `%title%`, `%artist%`, `%url%` (the share link). Copy uses
  `navigator.clipboard.writeText` and shows "Copied" for 1.8 s. X/Threads/Bluesky open their
  intent URLs in new tabs.
- Description is SoundCloud-only: the button is hidden on Spotify or without a link. It
  fetches `https://soundcloud.com/oembed?format=json&url=<track link>`, renders plain text
  with clickable http(s) links (created via DOM APIs, `target="_blank"`,
  `rel="noopener noreferrer"`), and shows `emptyDescription` / `unavailable` as needed.

## Update loop

- `refresh()` coalesces concurrent refreshes (`refreshInFlight` / `refreshQueued`).
- `refreshVisible()` runs only when the document is visible and settings are closed.
- Triggers: initial load, 1 s interval, port `"changed"` messages, `visibilitychange`,
  `tabs.onUpdated` (audible/status/url changes for the followed tab or a player host),
  `tabs.onRemoved` (current/followed tab), and `service` preference changes.
- `followTab(tabId)` maintains the single `player-updates` port to the selected tab and paces
  replies with an 80 ms timer.
- `perform(type, value)` serializes actions with `actionPending`, sends `data.tabId`, refreshes,
  and shows `actionFailed` on failure except `targetChanged` (silently retried by the next
  refresh). Volume on SoundCloud is sent as repeated `up`/`down` steps of 10; Spotify uses
  `setvolume`.
- Playback-rate changes coalesce: while a `set-playback-rate` request is in flight, only the
  latest slider value is sent next.

## Accessibility and CSS conventions

- Icon buttons carry `data-label` (translated to `aria-label` + `title`); toggles use
  `aria-pressed`; panels use `aria-expanded`/`aria-controls`; the source menu uses
  `role="menu"`/`menuitemradio` with arrow/Home/End navigation and closes on Tab.
- `style.css` uses logical properties for RTL, `:focus-visible` outlines, `prefers-reduced-motion`
  fallbacks, and `forced-colors` adjustments.
- Popup width is `--popup-width: 384px`; the window view has its own responsive rules under
  `:root[data-view="window"]`.

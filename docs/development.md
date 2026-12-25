# Development guide

## Workflow

There is no build or package manager. Edit files, then:

1. Static checks:

   ```sh
   node --check background/bg.js sites.js contents/*.js ui/app.js
   python3 -m json.tool manifest.json > /dev/null
   ```

2. Reload the extension at `chrome://extensions` (Developer mode → Reload).
3. Reload any open SoundCloud/Spotify tab if content-script changes are not picked up.
   Reopen the popup; reload an open player window (`ui/index.html?window=1`).
4. Inspect logs from:
   - the extension's service worker link on `chrome://extensions`,
   - the popup/window via right-click → Inspect,
   - the SoundCloud/Spotify page DevTools console (content scripts appear under
     Sources → Content scripts; choose the extension's isolated world for adapter logs).

## Manual QA checklist

Run on both SoundCloud and Spotify unless noted.

- [ ] Popup opens, shows the current track, artwork, artist, times, and progress.
- [ ] Play/pause, previous, next, shuffle, repeat, like, mute, volume slider all affect the page.
- [ ] Progress slider seeks; `ArrowLeft`/`ArrowRight` seek ±5 s; digits jump; `Q` opens the tab.
- [ ] Playback speed slider moves 0.5×–2×, the reset button returns to 1×, and the value
      survives reopening the popup. On Spotify the slider is disabled until a track plays.
- [ ] Source menu: `Automatic` follows the audible tab; forcing SoundCloud or Spotify targets
      that site and opens its home/start page when no tab exists.
- [ ] No-tab / loading / no-track states show the right message and buttons.
- [ ] SoundCloud only: follow button (hidden for own tracks), description panel, share
      timestamp checkbox.
- [ ] Share: copy shows "Copied"; X/Threads/Bluesky open intent tabs with the template text.
- [ ] Settings: language (English/Arabic + RTL), color mode (system/light/dark), console/sleeve
      styles, text size, font family, accent/background colors with contrast rejection, reset
      appearance, title motion, show artwork, track template, start page validation.
- [ ] Shortcut recorder captures keys, rejects conflicts, resets; in-page shortcuts work when
      the player is focused and are ignored while typing in settings.
- [ ] Pop-out opens a 420×720 window; second click focuses it unless duplicates are allowed;
      "Remember window size" restores resized dimensions.
- [ ] Chrome commands assigned at `chrome://extensions/shortcuts` work with the popup closed.
- [ ] Two open views (popup + window) stay in sync when preferences change.
- [ ] Keyboard-only pass and screen-reader labels on icon buttons; reduced-motion and
      forced-colors modes remain usable.

## Common tasks

### Add a UI string

1. Add the key to `strings.en` and `strings.ar` in `ui/app.js`.
2. Use `data-i18n="key"` (text) or `data-label="key"` (aria-label/title) in `ui/index.html`,
   or `t("key")` in JS.

### Add a preference

1. Add the default to `defaults` in `ui/app.js`.
2. Add the control to `ui/index.html` (with `data-i18n`/`data-label`).
3. Add it to `valuePreferenceIds` if it is a plain `<select>`/`<input>` value saved on
   `change`; otherwise wire a listener in the `DOMContentLoaded` handler.
4. Reflect it in `apply()` if it affects rendering.
5. Document it in [ui.md](ui.md).

### Add an action

1. Handle the `type` in both `contents/contents.js` (SoundCloud) and `contents/spotify.js`
   (Spotify), responding `{ok: true}` or `{ok: false, error: "unavailable"}`.
2. Wire the UI button in `ui/app.js` (the standard transport buttons are wired by id).
3. If it should be a Chrome command, add it to `manifest.json` → `commands` and to
   `shortcutDefaults`/`shortcutLabels` if it also needs an in-page shortcut.
4. Update [architecture.md](architecture.md) and [sites.md](sites.md).

### Add a content script

Add the file to every relevant `content_scripts` entry in `manifest.json` in dependency order.
Files in the same entry share one global scope, so top-level function names must not collide
across `playback-rate-client.js`, `player-observer.js`, and the adapter.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `unavailable` status | No complete player tab, adapter threw, or content script not injected (reload tab/extension) |
| `targetChanged` | The selected tab changed between the UI action and the background lookup; next refresh retargets |
| `loading` | A matching tab exists but has not finished loading |
| Playback speed slider disabled on Spotify | No Spotify player media observed yet; start a track |
| Playback speed reverts | Site reset the rate; `playback-rate.js` re-applies on `ratechange` for Spotify |
| Buttons do nothing after a site update | DOM selectors changed; update the adapter (see [sites.md](sites.md)) |
| Old UI after editing | Reopen the popup / reload the player window |

## Constraints

- MV3 service worker can be terminated at any time; do not rely on module-level mutable state
  for correctness.
- No remote code, no inline scripts/styles, no `eval`/`new Function` (extension CSP).
- `playback-rate.js` runs in the page's MAIN world and must stay dependency-free and
  defensive (it wraps a native prototype method).
- Site DOMs are third-party and change without notice; selectors are best-effort and should
  fail gracefully with `unavailable` rather than throw.

# Site adapters

Both sites are described in `sites.js`:

| Key | Name | Pattern | Home |
| --- | --- | --- | --- |
| `soundcloud` | SoundCloud | `*://soundcloud.com/*` | `https://soundcloud.com/` |
| `spotify` | Spotify | `https://open.spotify.com/*` | `https://open.spotify.com/` |

To support another site: add an entry to `playerSites`, add its host permission and content
script entry in `manifest.json`, implement an adapter exposing the same message protocol and
snapshot shape, and extend UI site labels in `siteText()`/`updateSiteLabels()` where needed.

SoundCloud selectors were adapted from the original
[SoundCloud Player](https://github.com/roppongieki/SoundCloud-Player) (GPL-3.0).

## SoundCloud (`contents/contents.js` + `contents/utils.js`)

Runs at `document_start`. Calls `observePlayer(".playControls")`.

### Read helpers (`utils.js`)

| Function | Source |
| --- | --- |
| `getTitle()` | `a.playbackSoundBadge__titleLink[title]` |
| `getArtist()` | `a.playbackSoundBadge__lightLink[title]` |
| `getArtwork()` | `.playbackSoundBadge span.sc-artwork` inline background image, upgraded `120x120`/`50x50.` → `500x500` |
| `getLink()` | badge title link `href`, resolves relative to origin, drops `in_system_playlist` |
| `isPlaying()` | `.playControl[title] === "Pause current"` |
| `isLiked()` | `.playControls__soundBadge .sc-button-like[title] === "Unlike"` |
| `getCurrentTime()` / `getEndTime()` | timeline passed/duration `span[aria-hidden]` text |
| `getVolume()` | `.volume__sliderWrapper[aria-valuenow]` × 100, floored |
| `isMuted()` | `.volume` class contains `muted` |
| `getRepeatMode()` | `m-*` class on `button.repeatControl` (`none`/`all`/`one`) |
| `isShuffling()` | `.shuffleControl` class contains `m-shuffling` |
| `isFollowing()` | `"self"` if no follow button; else `aria-label` contains `Unfollow` |
| `getProgress()` | width ratio of `.playbackTimeline__progressBar` to `…__progressBackground` |

`utils.js` also defines keyboard/mouse synthesis helpers (`input`, `dispatchKeydown`,
`dispatchKeyup`, `setTime`) and installs `Element.prototype.attr` as a convenience wrapper.

### Actions

| Action | Implementation |
| --- | --- |
| `toggle`, `prev`, `next`, `fav`, `repeat`, `shuffle`, `mute`, `follow` | Clicks `.playControl`, `.playControls__prev`, `.playControls__next`, `.playbackSoundBadge__like`, `.repeatControl`, `.shuffleControl`, `.volume button[type="button"]`, `.playbackSoundBadge .sc-button-follow`. Missing button → `unavailable`. |
| `up` / `down` | Sends `ArrowUp` / `ArrowDown` key events (10% volume steps in the player). |
| `seek` | `ArrowLeft` / `ArrowRight` key events. `value.isDown === true` sends keydown only, `false` sends keyup only, omitted sends both (hold-to-seek from the popup slider). |
| `jump` | Digit `0`–`9` key event to jump within the current track. |
| `settime` | Validates 0–100 and `.playbackTimeline__progressWrapper`, then dispatches `mousedown` + `mouseup` at the matching x position. |
| `set-playback-rate` | Via `playbackRateRequest()`; rate applied to `<audio>` elements by `playback-rate.js`. |

`follow` is SoundCloud-only. `following === "self"` hides the follow button in the UI.

To refresh selectors after a SoundCloud redesign, update `utils.js` (reading) and the
`selectors` map in `contents.js` (actions).

## Spotify (`contents/spotify.js`)

Runs at document_idle. Calls `observePlayer('[data-testid="now-playing-bar"]')`. Everything
is scoped to the now-playing bar root (`root`), except the track link validation.

### Reading

- Widget: `[data-testid="now-playing-widget-v2"]` or `[data-testid="now-playing-widget"]`.
- Title: `context-item-link` (or first `a[href*="/track/"]`/`/episode/`), falling back to
  `context-item-info-first-row` text.
- Byline: `now-playing-widget-v2-byline`, `context-item-info-artist`, or
  `context-item-info-second-row`; falls back to joined artist/show links.
- Artwork: `img[data-testid="cover-art-image"]` or `[data-testid="cover-art-container"] img`,
  wrapped as `url("…")`.
- Link: title anchor whose path is `/(intl-xx/)?(track|episode|chapter)/<id>` on the same
  origin, normalized to origin + pathname.
- Controls are looked up by `data-testid`: `control-button-playpause`,
  `control-button-skip-back`, `control-button-skip-forward`, `control-button-shuffle`,
  `control-button-repeat`, `add-button` (like), `volume-bar-toggle-mute-button`.
- A control/slider is enabled when it exists, is not `disabled`, and `aria-disabled !== "true"`.
  Disabled action ids are reported in `snapshot.disabled` so the UI can disable its buttons.
- Playing: play/pause icon path indicates pause, or `aria-label === "Pause"`.
- Repeat: `aria-checked` `"mixed"` → `one`, `"true"` → `all`, else `none`.
- Progress/volume: `input[type="range"]` inside `[data-testid="playback-progressbar"]` and
  `[data-testid="volume-bar"]`, read via `valueAsNumber / max`. Mute = volume fraction 0.
- `following` is not provided; `favorite` comes from `add-button[aria-checked="true"]`.

### Actions

- Button actions (`toggle`, `prev`, `next`, `shuffle`, `repeat`, `fav`, `mute`) click the
  matching `data-testid` button if enabled.
- Slider actions dispatch `pointerdown` on the `progress-bar` (or background) element and
  `pointerup` on it with `bubbles: true`, at the computed x coordinate.
  - `settime`: percent / 100.
  - `jump`: digit / 10.
  - `seek`: fraction ± 5000 ms / range max.
  - `setvolume`: percent / 100.
  - `up` / `down`: fraction ± 0.1.
- `set-playback-rate` works as on SoundCloud, but the slider stays disabled until a Spotify
  track has played in the tab (see [architecture.md](architecture.md#playback-rate-bridge)).

### Differences from SoundCloud

| Feature | SoundCloud | Spotify |
| --- | --- | --- |
| Follow artist | Yes | No (hidden) |
| Track description (oEmbed) | Yes | No (hidden) |
| Share timestamp (`#t=…`) | Yes | No (hidden) |
| Direct volume set | Stepwise via key events | `setvolume` slider |
| `disabled` list in snapshot | Absent | Present |
| Playback-rate default | `1` on audio elements | Unset until user changes it |
| Content script `run_at` | `document_start` | Default (`document_idle`) |

When Spotify changes its DOM, update `buttonIds`, `sliderIds`, widget/test-id selectors, and
`snapshot()` in `spotify.js`.

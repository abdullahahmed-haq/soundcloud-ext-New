# SoundCloud Player

An unofficial Chrome extension for controlling SoundCloud and the Spotify Web Player from a popup or separate player window.

## Install

1. Open `chrome://extensions` in Chrome and enable Developer mode.
2. Select **Load unpacked** and choose this folder, the one containing `manifest.json`.
3. Open [SoundCloud](https://soundcloud.com/) or sign in to the [Spotify Web Player](https://open.spotify.com/), play a track, and open SoundCloud Player from the extensions toolbar.

Use the source menu to choose SoundCloud, Spotify, or Automatic. Automatic prioritizes a tab playing audio and keeps the previously selected tab when neither service is playing. The speed slider adjusts local playback from 0.5× to 2× on either service. Start playing a track in the Spotify Web Player to enable its speed slider. Following artists, track descriptions, and sharing with a timestamp are available for SoundCloud.

Settings offer English and Arabic, two interface styles, light and dark colors, keyboard bindings, and sharing preferences. Chrome-wide shortcuts can be assigned at `chrome://extensions/shortcuts`.

This is a separate extension with separate settings from the original installation. It uses each service's page controls, which may change when the websites update.

## Attribution

Playback integration and icon assets are adapted from [SoundCloud Player](https://github.com/roppongieki/SoundCloud-Player), licensed under GPL-3.0. See LICENSE.md. Firjar and Fustat font license notices are in assets/fonts.

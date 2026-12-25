(() => {
  observePlayer('[data-testid="now-playing-bar"]');

  const buttonIds = {
    toggle: "control-button-playpause",
    prev: "control-button-skip-back",
    next: "control-button-skip-forward",
    shuffle: "control-button-shuffle",
    repeat: "control-button-repeat",
    fav: "add-button",
    mute: "volume-bar-toggle-mute-button",
  };
  const testId = (id) => `[data-testid="${id}"]`;
  const find = (root, id) => root.querySelector(testId(id));
  const readText = (element) => element?.textContent.trim() || "";
  const enabled = (element) =>
    Boolean(
      element &&
      !element.disabled &&
      element.getAttribute("aria-disabled") !== "true",
    );

  const sliderIds = {
    progress: "playback-progressbar",
    volume: "volume-bar",
  };
  const range = (root, id) =>
    find(root, sliderIds[id])?.querySelector('input[type="range"]');
  const fraction = (input) => {
    const max = Number(input?.max);
    return max > 0 ? Math.min(1, Math.max(0, input.valueAsNumber / max)) : 0;
  };

  function trackLink(anchor) {
    const url = anchor?.href && new URL(anchor.href);
    if (
      url?.origin === location.origin &&
      /^\/(?:intl-[^/]+\/)?(?:track|episode|chapter)\/[a-z\d]+\/?$/i.test(url.pathname)
    ) {
      return url.origin + url.pathname;
    }
    return "";
  }

  function buttons(root) {
    return Object.fromEntries(
      Object.entries(buttonIds).map(([action, id]) => [action, find(root, id)]),
    );
  }

  function snapshot(root) {
    const widget = root.querySelector(
      '[data-testid="now-playing-widget-v2"], [data-testid="now-playing-widget"]',
    );
    if (!widget) return null;
    const titleLink =
      find(widget, "context-item-link") ||
      widget.querySelector('a[href*="/track/"], a[href*="/episode/"]');
    const title = readText(titleLink || find(widget, "context-item-info-first-row"));
    if (!title) return null;
    const byline =
      find(widget, "now-playing-widget-v2-byline") ||
      find(widget, "context-item-info-artist") ||
      find(widget, "context-item-info-second-row");
    const artists = widget.querySelectorAll('a[href*="/artist/"], a[href*="/show/"]');
    const image = widget.querySelector(
      'img[data-testid="cover-art-image"], [data-testid="cover-art-container"] img',
    );
    const artwork = image?.currentSrc || image?.src;
    const controls = buttons(root);
    const progress = range(root, "progress");
    const volume = range(root, "volume");
    const repeat = controls.repeat?.getAttribute("aria-checked");
    const disabled = Object.keys(controls).filter(
      (action) => !enabled(controls[action]),
    );
    if (!enabled(progress)) disabled.push("progress");
    if (!enabled(volume)) disabled.push("volume");
    return {
      title,
      artist: readText(byline) || [...artists].map(readText).join(", "),
      artwork: artwork ? `url(${JSON.stringify(artwork)})` : "",
      link: trackLink(titleLink),
      playing: Boolean(
        controls.toggle?.querySelector('path[d^="M2.7 1a"], path[d^="M5.7 3a"]') ||
          controls.toggle?.getAttribute("aria-label") === "Pause",
      ),
      favorite: controls.fav?.getAttribute("aria-checked") === "true",
      time: {
        current: readText(find(root, "playback-position")),
        end: readText(find(root, "playback-duration")),
      },
      volume: Math.round(fraction(volume) * 100),
      mute: Boolean(volume && fraction(volume) === 0),
      repeat: repeat === "mixed" ? "one" : repeat === "true" ? "all" : "none",
      shuffle: controls.shuffle?.getAttribute("aria-checked") === "true",
      progress: fraction(progress) * 100,
      playbackRate: playbackRateRequest(),
      disabled,
    };
  }

  function setSlider(root, id, value) {
    if (!enabled(range(root, id)) || !Number.isFinite(value)) return false;
    const slider = find(root, sliderIds[id]);
    const bar = find(slider, "progress-bar");
    const bounds =
      bar &&
      (find(bar, "progress-bar-background") || bar).getBoundingClientRect();
    if (!bounds?.width) return false;
    const event = {
      bubbles: true,
      button: 0,
      pointerType: "mouse",
      clientX: bounds.left + Math.min(1, Math.max(0, value)) * bounds.width,
      clientY: bounds.top + bounds.height / 2,
    };
    // Spotify starts the slider drag on the bar and ends it on the page.
    bar.dispatchEvent(new PointerEvent("pointerdown", { ...event, buttons: 1 }));
    bar.dispatchEvent(new PointerEvent("pointerup", event));
    return true;
  }

  function perform(root, { type, value }) {
    if (Object.hasOwn(buttonIds, type)) {
      const button = find(root, buttonIds[type]);
      if (!enabled(button)) return false;
      button.click();
      return true;
    }
    switch (type) {
      case "settime":
        return setSlider(root, "progress", Number(value) / 100);
      case "jump":
        return setSlider(root, "progress", Number(value) / 10);
      case "seek": {
        const progress = range(root, "progress");
        const offsetMs = value?.isForward ? 5000 : -5000;
        const target = fraction(progress) + offsetMs / Number(progress?.max);
        return setSlider(root, "progress", target);
      }
      case "setvolume":
        return setSlider(root, "volume", Number(value) / 100);
      case "up":
      case "down": {
        const step = type === "up" ? 0.1 : -0.1;
        return setSlider(root, "volume", fraction(range(root, "volume")) + step);
      }
      default:
        return false;
    }
  }

  chrome.runtime.onMessage.addListener((request, sender, respond) => {
    try {
      const root = find(document, "now-playing-bar");
      if (request.type === "request-data") {
        respond({ ok: true, data: root ? snapshot(root) : null });
        return;
      }
      if (request.type === "set-playback-rate") {
        respond(setPlaybackRate(request.value));
        return;
      }
      const ok = root && perform(root, request);
      respond(ok ? { ok: true } : { ok: false, error: "unavailable" });
    } catch {
      respond({ ok: false, error: "unavailable" });
    }
  });
})();

// SoundCloud controls and selectors are adapted from SoundCloud Player.
function isValidPlaybackRate(rate) {
  return typeof rate === "number" && rate >= 0.5 && rate <= 2;
}

function playbackRateRequest(rate = null) {
  let playbackRate = null;
  const receive = (event) => {
    if (isValidPlaybackRate(event.detail)) {
      playbackRate = event.detail;
    }
  };
  document.addEventListener("sc-player:playback-rate-result", receive, {
    once: true,
  });
  document.dispatchEvent(
    new CustomEvent("sc-player:playback-rate", { detail: rate }),
  );
  document.removeEventListener("sc-player:playback-rate-result", receive);
  return playbackRate;
}

function snapshot() {
  const title = getTitle();
  if (!title) return null;
  return {
    title,
    artist: getArtist(),
    artwork: getArtwork(),
    link: getLink(),
    playing: isPlaying(),
    favorite: isLiked(),
    time: { current: getCurrentTime(), end: getEndTime() },
    volume: getVolume(),
    mute: isMuted(),
    repeat: getRepeatMode(),
    shuffle: isShuffling(),
    following: isFollowing(),
    progress: getProgress(),
    playbackRate: playbackRateRequest(),
  };
}

chrome.runtime.onMessage.addListener((request, sender, respond) => {
  try {
    if (request.type === "request-data") {
      respond({ ok: true, data: snapshot() });
      return;
    }
    if (request.type === "set-playback-rate") {
      const rate = request.value;
      const playbackRate = isValidPlaybackRate(rate)
        ? playbackRateRequest(rate)
        : null;
      respond(
        playbackRate === null
          ? { ok: false, error: "unavailable" }
          : { ok: true, playbackRate },
      );
      return;
    }

    const selectors = {
      toggle: ".playControls__elements > button.playControl",
      prev: ".playControls__prev",
      next: ".playControls__next",
      fav: ".playbackSoundBadge__like",
      repeat: ".repeatControl",
      shuffle: ".shuffleControl",
      mute: '.volume button[type="button"]',
      follow: ".playbackSoundBadge .sc-button-follow",
    };
    if (selectors[request.type]) {
      const button = document.querySelector(selectors[request.type]);
      if (!button) {
        respond({ ok: false, error: "unavailable" });
        return;
      }
      button.click();
    } else if (request.type === "up" || request.type === "down") {
      request.type === "up" ? volumeUp() : volumeDown();
    } else if (request.type === "seek") {
      const keyCode = request.value?.isForward ? 39 : 37;
      const key = request.value?.isForward ? "ArrowRight" : "ArrowLeft";
      if (request.value?.isDown === false) dispatchKeyup(keyCode, key);
      else if (request.value?.isDown === true) dispatchKeydown(keyCode, key);
      else input(keyCode, key);
    } else if (request.type === "jump") {
      const digit = Number(request.value);
      if (!Number.isInteger(digit) || digit < 0 || digit > 9)
        throw new Error("Invalid position");
      input(48 + digit, String(digit));
    } else if (request.type === "settime") {
      const percent = Number(request.value);
      if (
        !Number.isFinite(percent) ||
        percent < 0 ||
        percent > 100 ||
        !document.querySelector(".playbackTimeline__progressWrapper")
      ) {
        throw new Error("Invalid position");
      }
      setTime(percent);
    } else {
      respond({ ok: false, error: "unknown" });
      return;
    }
    respond({ ok: true });
  } catch {
    respond({ ok: false, error: "unavailable" });
  }
});

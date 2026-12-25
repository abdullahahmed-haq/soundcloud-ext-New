(() => {
  const spotify = location.hostname === "open.spotify.com";
  let media;
  let rate = spotify ? null : 1;

  function applyRate() {
    if (!media || rate === null || media.playbackRate === rate) return;
    // Spotify temporarily sets the rate to zero while rebuffering.
    if (spotify && media.playbackRate === 0) return;
    media.playbackRate = rate;
  }

  function isSpotifyMedia(element) {
    if (
      !(element instanceof HTMLMediaElement) ||
      element.loop ||
      element.srcObject
    ) {
      return false;
    }
    const source =
      element.currentSrc ||
      element.src ||
      element.querySelector("source[src]")?.src;
    if (!source) return false;
    // Spotify also plays short sounds from its web app's asset directory.
    const appAsset =
      source.startsWith(location.origin + "/") ||
      source.startsWith("https://open.spotifycdn.com/");
    return !appAsset || !source.includes("/sounds/");
  }

  function observeMedia(element) {
    const isPlayerMedia = spotify
      ? isSpotifyMedia(element)
      : element instanceof HTMLAudioElement;
    if (!isPlayerMedia) return;
    if (media !== element) {
      media?.removeEventListener("loadedmetadata", applyRate);
      if (spotify) media?.removeEventListener("ratechange", applyRate);
      media = element;
      media.addEventListener("loadedmetadata", applyRate);
      if (spotify) media.addEventListener("ratechange", applyRate);
    }
    applyRate();
  }

  // The players can use media elements detached from the document.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    observeMedia(this);
    return Reflect.apply(play, this, args);
  };
  if (spotify) {
    document.addEventListener("play", ({ target }) => observeMedia(target), true);
  }

  document.addEventListener("sc-player:playback-rate", ({ detail }) => {
    if (spotify && !isSpotifyMedia(media)) return;
    if (detail !== null) {
      if (!Number.isFinite(detail) || detail < 0.5 || detail > 2) return;
      rate = detail;
      applyRate();
    }
    const playbackRate = rate ?? (media.playbackRate || media.defaultPlaybackRate);
    document.dispatchEvent(
      new CustomEvent("sc-player:playback-rate-result", { detail: playbackRate }),
    );
  });
})();

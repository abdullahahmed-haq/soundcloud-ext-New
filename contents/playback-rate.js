(() => {
  let audio;
  let rate = 1;

  function applyRate() {
    if (audio && audio.playbackRate !== rate) audio.playbackRate = rate;
  }

  // SoundCloud plays audio elements that are not attached to the document.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    if (this instanceof HTMLAudioElement) {
      if (audio !== this) {
        audio?.removeEventListener("loadedmetadata", applyRate);
        audio = this;
        audio.addEventListener("loadedmetadata", applyRate);
      }
      applyRate();
    }
    return Reflect.apply(play, this, args);
  };

  document.addEventListener("sc-player:playback-rate", ({ detail }) => {
    if (detail !== null) {
      if (!Number.isFinite(detail) || detail < 0.5 || detail > 2) return;
      rate = detail;
      applyRate();
    }
    document.dispatchEvent(
      new CustomEvent("sc-player:playback-rate-result", { detail: rate }),
    );
  });
})();

function playbackRateRequest(rate = null) {
  let playbackRate = null;
  const receive = (event) => {
    if (Number.isFinite(event.detail) && event.detail > 0) {
      playbackRate = event.detail;
    }
  };
  document.addEventListener("sc-player:playback-rate-result", receive, {
    once: true,
  });
  try {
    document.dispatchEvent(
      new CustomEvent("sc-player:playback-rate", { detail: rate }),
    );
    return playbackRate;
  } finally {
    document.removeEventListener("sc-player:playback-rate-result", receive);
  }
}

function setPlaybackRate(rate) {
  const playbackRate =
    Number.isFinite(rate) && rate >= 0.5 && rate <= 2
      ? playbackRateRequest(rate)
      : null;
  return playbackRate === null
    ? { ok: false, error: "unavailable" }
    : { ok: true, playbackRate };
}

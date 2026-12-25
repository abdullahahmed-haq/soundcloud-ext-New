function observePlayer(selector) {
  const subscribers = new Map();
  let player;

  function reportChange() {
    for (const [port, state] of subscribers) {
      state.dirty = true;
      sendChange(port, state);
    }
  }

  // Keep one change in flight per visible extension view.
  function sendChange(port, state) {
    if (state.waiting || !state.dirty) return;
    state.waiting = true;
    state.dirty = false;
    port.postMessage("changed");
  }

  const observer = new MutationObserver((changes) => {
    if (!player?.isConnected) {
      const next = document.querySelector(selector);
      if (next === player) return;
      attach(next);
    } else if (!changes.some(({ target }) => player.contains(target))) {
      return;
    }
    reportChange();
  });

  function attach(next) {
    observer.disconnect();
    player?.removeEventListener("input", reportChange, true);
    player?.removeEventListener("change", reportChange, true);
    player = next;
    if (!player) {
      if (subscribers.size) {
        observer.observe(document, { childList: true, subtree: true });
      }
      return;
    }
    for (let parent = player.parentNode; parent; parent = parent.parentNode) {
      observer.observe(parent, { childList: true });
    }
    observer.observe(player, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        "aria-checked",
        "aria-disabled",
        "aria-label",
        "aria-valuenow",
        "class",
        "disabled",
        "href",
        "src",
        "srcset",
        "style",
        "title",
        "value",
      ],
    });
    player.addEventListener("input", reportChange, true);
    player.addEventListener("change", reportChange, true);
  }

  chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== "player-updates") return;
    const firstSubscriber = subscribers.size === 0;
    const state = { waiting: false, dirty: true };
    subscribers.set(port, state);
    if (firstSubscriber) attach(document.querySelector(selector));
    port.onMessage.addListener(() => {
      state.waiting = false;
      sendChange(port, state);
    });
    port.onDisconnect.addListener(() => {
      subscribers.delete(port);
      if (!subscribers.size) attach(null);
    });
    sendChange(port, state);
  });
}

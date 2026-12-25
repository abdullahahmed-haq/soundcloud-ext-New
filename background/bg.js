importScripts("../sites.js");

const playerPatterns = Object.values(playerSites).map(({ pattern }) => pattern);
let selectionInFlight;

async function findTarget() {
  if (!selectionInFlight) {
    selectionInFlight = selectTarget().finally(() => {
      selectionInFlight = null;
    });
  }
  return selectionInFlight;
}

async function selectTarget() {
  const [{ selectedTabId }, { preferences }] = await Promise.all([
    chrome.storage.session.get("selectedTabId"),
    chrome.storage.local.get("preferences"),
  ]);
  const preference = preferences?.service;
  const preferredSite = isPlayerSite(preference) ? preference : null;
  const tabs = await chrome.tabs.query({
    url: preferredSite ? playerSites[preferredSite].pattern : playerPatterns,
  });
  tabs.sort(
    (a, b) =>
      Number(!!b.audible) - Number(!!a.audible) ||
      Number(b.id === selectedTabId) - Number(a.id === selectedTabId) ||
      Number(!!b.active) - Number(!!a.active) ||
      (b.lastAccessed || 0) - (a.lastAccessed || 0),
  );
  const selected = tabs.find((tab) => tab.status === "complete");
  const candidate = selected || tabs[0];
  let site = preferredSite;
  if (candidate) {
    site =
      new URL(candidate.url).hostname === "open.spotify.com"
        ? "spotify"
        : "soundcloud";
  }
  if (selected && selected.id !== selectedTabId) {
    await chrome.storage.session.set({ selectedTabId: selected.id });
  }
  return { selected, candidate, site, preferences };
}

async function openSite(target, requestedSite) {
  let { candidate, site, preferences } = target;
  if (isPlayerSite(requestedSite) && requestedSite !== site) {
    site = requestedSite;
    const tabs = await chrome.tabs.query({ url: playerSites[site].pattern });
    candidate = tabs.find((tab) => tab.active) || tabs[0];
  }
  if (candidate) {
    await chrome.windows.update(candidate.windowId, { focused: true });
    await chrome.tabs.update(candidate.id, { active: true });
  } else {
    const url =
      site === "spotify"
        ? playerSites.spotify.home
        : preferences?.startPage || playerSites.soundcloud.home;
    await chrome.tabs.create({ url });
  }
  return { ok: true };
}

async function handle(request) {
  const target = await findTarget();
  const { selected, candidate, site } = target;
  if (request.type === "open") return openSite(target, request.value);
  if (!selected) {
    return { ok: false, error: candidate ? "loading" : "noTab", site };
  }
  if (request.tabId != null && request.tabId !== selected.id) {
    return { ok: false, error: "targetChanged", site };
  }
  try {
    const response = await chrome.tabs.sendMessage(selected.id, request);
    return { ...response, site, tabId: selected.id };
  } catch {
    return { ok: false, error: "unavailable", site };
  }
}

chrome.runtime.onMessage.addListener((request, sender, respond) => {
  if (request.channel !== "player") return;
  handle(request).then(respond, () =>
    respond({ ok: false, error: "unavailable" }),
  );
  return true;
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "seekb" || command === "seekf") {
    await handle({ type: "seek", value: { isForward: command === "seekf" } });
  } else {
    await handle({ type: command });
  }
});

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install" || details.reason === "update") {
    const tabs = await chrome.tabs.query({ url: playerPatterns });
    for (const tab of tabs) {
      if (tab.id) await chrome.tabs.reload(tab.id);
    }
  }
});

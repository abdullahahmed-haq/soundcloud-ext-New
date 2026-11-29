const soundCloudPattern = "*://soundcloud.com/*";
let selectedTabId = null;
let initialized = false;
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
  if (!initialized) {
    const stored = await chrome.storage.session.get("selectedTabId");
    selectedTabId = stored.selectedTabId ?? null;
    initialized = true;
  }
  const tabs = await chrome.tabs.query({ url: soundCloudPattern });
  const ready = tabs.filter((tab) => tab.status === "complete");
  let selected = ready.find((tab) => tab.id === selectedTabId);
  if (!selected) {
    ready.sort(
      (a, b) =>
        Number(!!b.audible) - Number(!!a.audible) ||
        Number(!!b.active) - Number(!!a.active) ||
        (b.lastAccessed || 0) - (a.lastAccessed || 0),
    );
    selected = ready[0];
    selectedTabId = selected?.id ?? null;
    await chrome.storage.session.set({ selectedTabId });
  }
  return { selected, exists: tabs.length > 0 };
}

async function handle(request) {
  const { selected, exists } = await findTarget();
  if (request.type === "target") return { tab: selected ?? null, exists };
  if (!selected) return { ok: false, error: exists ? "loading" : "noTab" };
  try {
    return await chrome.tabs.sendMessage(selected.id, request);
  } catch {
    return { ok: false, error: "unavailable" };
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
  if (command === "open") {
    const { selected } = await findTarget();
    if (selected) {
      await chrome.windows.update(selected.windowId, { focused: true });
      await chrome.tabs.update(selected.id, { active: true });
    } else {
      const { preferences } = await chrome.storage.local.get("preferences");
      await chrome.tabs.create({
        url: preferences?.startPage || "https://soundcloud.com/",
      });
    }
    return;
  }
  if (command === "seekb" || command === "seekf") {
    await handle({ type: "seek", value: { isForward: command === "seekf" } });
  } else {
    await handle({ type: command });
  }
});

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install" || details.reason === "update") {
    const tabs = await chrome.tabs.query({ url: soundCloudPattern });
    for (const tab of tabs) {
      if (tab.id) await chrome.tabs.reload(tab.id);
    }
  }
});

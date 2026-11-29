const strings = {
  en: {
    playerName: "Player",
    openSoundCloud: "Open SoundCloud",
    settings: "Settings",
    popout: "Open player window",
    seek: "Seek",
    playbackRate: "Playback speed",
    resetPlaybackRate: "Reset playback speed to 1×",
    shuffle: "Shuffle",
    previous: "Previous",
    play: "Play or pause",
    next: "Next",
    repeat: "Repeat",
    like: "Like",
    follow: "Follow artist",
    mute: "Mute",
    volume: "Volume",
    share: "Share",
    description: "Description",
    shareLink: "Track link",
    includeTime: "Include current time",
    copy: "Copy link",
    back: "Back to player",
    language: "Language",
    colorMode: "Color mode",
    system: "System",
    light: "Light",
    dark: "Dark",
    appearance: "Appearance",
    chooseStyle: "Interface style",
    sleeveDesc: "Artwork-led and expressive",
    consoleDesc: "Compact and precise",
    advanced: "Advanced settings",
    fontSize: "Text size",
    showArtwork: "Show artwork",
    startPage: "SoundCloud start page",
    shortcuts: "Keyboard shortcuts",
    shortcutHelp: "Configure browser shortcuts in Chrome.",
    openShortcuts: "Open shortcuts",
    noTab: "Open SoundCloud to start listening.",
    noTrack: "Choose a track on SoundCloud.",
    unavailable: "SoundCloud is loading or unavailable.",
    retry: "Retry",
    copied: "Copied",
    emptyDescription: "No description available.",
  },
  ar: {
    playerName: "المشغّل",
    openSoundCloud: "افتح ساوند كلاود",
    settings: "الإعدادات",
    popout: "فتح المشغّل في نافذة",
    seek: "التقدم في المقطع",
    playbackRate: "سرعة التشغيل",
    resetPlaybackRate: "إعادة سرعة التشغيل إلى 1×",
    shuffle: "تشغيل عشوائي",
    previous: "السابق",
    play: "تشغيل أو إيقاف",
    next: "التالي",
    repeat: "التكرار",
    like: "إعجاب",
    follow: "متابعة الفنان",
    mute: "كتم الصوت",
    volume: "مستوى الصوت",
    share: "مشاركة",
    description: "الوصف",
    shareLink: "رابط المقطع",
    includeTime: "تضمين الوقت الحالي",
    copy: "نسخ الرابط",
    back: "العودة للمشغّل",
    language: "اللغة",
    colorMode: "وضع الألوان",
    system: "حسب النظام",
    light: "فاتح",
    dark: "داكن",
    appearance: "المظهر",
    chooseStyle: "نمط الواجهة",
    sleeveDesc: "تصميم يبرز صورة المقطع",
    consoleDesc: "تصميم عملي ومختصر",
    advanced: "إعدادات متقدمة",
    fontSize: "حجم النص",
    showArtwork: "إظهار الصورة",
    startPage: "صفحة ساوند كلاود",
    shortcuts: "اختصارات لوحة المفاتيح",
    shortcutHelp: "يمكن ضبط اختصارات المتصفح من إعدادات كروم.",
    openShortcuts: "فتح الاختصارات",
    noTab: "افتح ساوند كلاود لبدء الاستماع.",
    noTrack: "اختر مقطعاً على ساوند كلاود.",
    unavailable: "ساوند كلاود قيد التحميل أو غير متاح.",
    retry: "إعادة المحاولة",
    copied: "تم النسخ",
    emptyDescription: "لا يوجد وصف.",
  },
};
Object.assign(strings.en, {
  fontFamily: "Font family",
  styleDefault: "Style default",
  systemFont: "System font",
  accentColor: "Accent color",
  backgroundColor: "Background color",
  resetAppearance: "Reset appearance",
  titleMotion: "Animate track changes",
  colorInvalid: "Choose colors with sufficient contrast.",
  trackTemplate: "Track title format",
  sharingSettings: "Sharing templates",
  copyTemplate: "Copy template",
  socialTemplate: "X template",
  templateHelp: "Use %title%, %artist%, and %url%.",
  windowSettings: "Player window",
  rememberWindow: "Remember window size",
  allowDuplicates: "Allow multiple player windows",
  about: "About",
  unofficial: "An unofficial SoundCloud player.",
  source: "Original project source",
  pressKey: "Press a key combination",
  reset: "Reset",
  actionFailed: "The action could not be completed. Try again.",
});
Object.assign(strings.ar, {
  fontFamily: "نوع الخط",
  styleDefault: "خط النمط",
  systemFont: "خط النظام",
  accentColor: "لون التمييز",
  backgroundColor: "لون الخلفية",
  resetAppearance: "إعادة ضبط المظهر",
  titleMotion: "تحريك عنوان المقطع عند تغييره",
  colorInvalid: "اختر ألواناً واضحة بتباين كافٍ.",
  trackTemplate: "تنسيق عنوان المقطع",
  sharingSettings: "قوالب المشاركة",
  copyTemplate: "قالب النسخ",
  socialTemplate: "قالب X",
  templateHelp: "استخدم %title% و%artist% و%url%.",
  windowSettings: "نافذة المشغّل",
  rememberWindow: "تذكر حجم النافذة",
  allowDuplicates: "السماح بعدة نوافذ",
  about: "حول الإضافة",
  unofficial: "مشغّل غير رسمي لساوند كلاود.",
  source: "مصدر المشروع الأصلي",
  pressKey: "اضغط اختصار لوحة المفاتيح",
  reset: "إعادة ضبط",
  actionFailed: "تعذر تنفيذ الإجراء. حاول مجدداً.",
});
const $ = (id) => document.getElementById(id);
const playerWindow = new URLSearchParams(location.search).get("window") === "1";
if (playerWindow) document.documentElement.dataset.view = "window";
const defaults = {
  language: chrome.i18n.getUILanguage().startsWith("ar") ? "ar" : "en",
  style: "console",
  colorMode: "system",
  fontSize: 14,
  showArtwork: true,
  startPage: "https://soundcloud.com",
  fontFamilies: {},
  sizes: {},
  colors: {},
  titleMotion: false,
  rememberWindow: false,
  allowDuplicates: false,
  trackTemplate: "%title%",
  copyTemplate: "%title% by %artist% %url%",
  socialTemplate: "%title% by %artist% %url%",
  threadsTemplate: "%title% by %artist% %url%",
  bskyTemplate: "%title% by %artist% %url%",
  shortcuts: {},
};
let prefs = { ...defaults },
  data = {},
  busy = false;
const palettes = {
  console: {
    light: {
      accent: "#005d72",
      background: "#ecf3f4",
      text: "#11232c",
      on: "#ffffff",
    },
    dark: {
      accent: "#6fe0ec",
      background: "#0c171d",
      text: "#e7f4f5",
      on: "#06242c",
    },
  },
  sleeve: {
    light: {
      accent: "#9b321c",
      background: "#f7f1e7",
      text: "#221a17",
      on: "#ffffff",
    },
    dark: {
      accent: "#f29b73",
      background: "#1c1715",
      text: "#faefdf",
      on: "#29170e",
    },
  },
};
const activeVariant = () =>
  prefs.colorMode === "system"
    ? matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
    : prefs.colorMode;
const activeKey = () => prefs.style + ":" + activeVariant();
const shortcutDefaults = {
  toggle: "Space",
  prev: "Shift+ArrowLeft",
  next: "Shift+ArrowRight",
  seekb: "ArrowLeft",
  seekf: "ArrowRight",
  up: "Shift+ArrowUp",
  down: "Shift+ArrowDown",
  mute: "KeyM",
  fav: "KeyL",
  shuffle: "Shift+KeyS",
  repeat: "Shift+KeyL",
};
const shortcutLabels = {
  toggle: "play",
  prev: "previous",
  next: "next",
  seekb: "seek",
  seekf: "seek",
  up: "volume",
  down: "volume",
  mute: "mute",
  fav: "like",
  shuffle: "shuffle",
  repeat: "repeat",
};
function contrast(a, b) {
  const lum = (x) => {
    const c = x
      .slice(1)
      .match(/../g)
      .map((v) => parseInt(v, 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  };
  const v = [lum(a), lum(b)].sort((x, y) => y - x);
  return (v[0] + 0.05) / (v[1] + 0.05);
}
function applyColors() {
  const palette = palettes[prefs.style][activeVariant()];
  const custom = (prefs.colors || {})[activeKey()] || {};
  const accent = custom.accent || palette.accent,
    background = custom.background || palette.background;
  const root = document.documentElement;
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--canvas", background);
  root.style.setProperty(
    "--on",
    contrast(accent, "#ffffff") >= 4.5 ? "#ffffff" : "#000000",
  );
  $("accentColor").value = accent;
  $("backgroundColor").value = background;
}
function renderShortcuts() {
  const list = $("shortcutList");
  list.replaceChildren();
  for (const [command, defaultKey] of Object.entries(shortcutDefaults)) {
    const row = document.createElement("div");
    row.className = "shortcut-row";
    const label = document.createElement("span");
    label.textContent =
      t(shortcutLabels[command]) +
      (command === "seekb"
        ? " ←"
        : command === "seekf"
          ? " →"
          : command === "up"
            ? " +"
            : command === "down"
              ? " −"
              : "");
    const button = document.createElement("button");
    button.className = "button";
    button.textContent = (prefs.shortcuts || {})[command] || defaultKey;
    button.onclick = () => {
      button.textContent = t("pressKey");
      button.addEventListener(
        "keydown",
        async function capture(e) {
          e.preventDefault();
          e.stopPropagation();
          if (["Control", "Shift", "Alt", "Meta"].includes(e.key)) return;
          button.removeEventListener("keydown", capture);
          let key = [
            e.ctrlKey && "Ctrl",
            e.altKey && "Alt",
            e.shiftKey && "Shift",
            e.metaKey && "Meta",
            e.code,
          ]
            .filter(Boolean)
            .join("+");
          const values = { ...(prefs.shortcuts || {}) };
          for (const other of Object.keys(shortcutDefaults)) {
            if (
              other !== command &&
              (values[other] || shortcutDefaults[other]) === key
            ) {
              button.textContent = t("shortcutConflict");
              setTimeout(renderShortcuts, 1500);
              return;
            }
          }
          values[command] = key;
          await save({ shortcuts: values });
        },
        { once: false },
      );
      button.focus();
    };
    row.append(label, button);
    list.append(row);
  }
}
strings.en.shortcutConflict = "Already assigned";
strings.ar.shortcutConflict = "الاختصار مستخدم بالفعل";
const t = (k) => strings[prefs.language][k] || k;
function apply() {
  const root = document.documentElement;
  document.title = "SoundCloud · " + t("playerName");
  root.lang = prefs.language;
  root.dir = prefs.language === "ar" ? "rtl" : "ltr";
  root.dataset.style = prefs.style;
  root.dataset.dark = String(
    prefs.colorMode === "dark" ||
      (prefs.colorMode === "system" &&
        matchMedia("(prefers-color-scheme: dark)").matches),
  );
  root.style.setProperty(
    "--size",
    ((prefs.sizes || {})[prefs.style] || prefs.fontSize) + "px",
  );
  root.style.setProperty(
    "--font",
    (prefs.fontFamilies || {})[prefs.style] &&
      (prefs.fontFamilies || {})[prefs.style] !== "default"
      ? (prefs.fontFamilies || {})[prefs.style] + ",system-ui,sans-serif"
      : (prefs.style === "sleeve" ? "Fustat" : "Firjar") +
          ",system-ui,sans-serif",
  );
  applyColors();
  document
    .querySelectorAll("[data-i18n]")
    .forEach((e) => (e.textContent = t(e.dataset.i18n)));
  document.querySelectorAll("[data-label]").forEach((e) => {
    e.setAttribute("aria-label", t(e.dataset.label));
    e.title = t(e.dataset.label);
  });
  [
    "language",
    "colorMode",
    "startPage",
    "trackTemplate",
    "copyTemplate",
    "socialTemplate",
    "threadsTemplate",
    "bskyTemplate",
  ].forEach((k) => ($(k).value = prefs[k]));
  $("fontSize").value = (prefs.sizes || {})[prefs.style] || prefs.fontSize;
  $("fontFamily").value = (prefs.fontFamilies || {})[prefs.style] || "default";
  ["titleMotion", "rememberWindow", "allowDuplicates"].forEach(
    (k) => ($(k).checked = !!prefs[k]),
  );
  renderShortcuts();
  $("showArtwork").checked = prefs.showArtwork;
  $("artwork").hidden = !prefs.showArtwork;
  document
    .querySelectorAll(".style-card")
    .forEach((e) =>
      e.setAttribute("aria-checked", String(e.dataset.style === prefs.style)),
    );
}
async function save(values) {
  Object.assign(prefs, values);
  apply();
  await chrome.storage.local.set({ preferences: prefs });
}
async function tab() {
  return chrome.runtime.sendMessage({ channel: "player", type: "target" });
}
async function send(type, value) {
  try {
    return await chrome.runtime.sendMessage({ channel: "player", type, value });
  } catch {
    return { ok: false, error: "unavailable" };
  }
}
function paintRange(input) {
  const min = Number(input.min);
  const fraction = (input.valueAsNumber - min) / (Number(input.max) - min);
  input.style.setProperty("--range-value", fraction * 100 + "%");
}
function updateRange(input, value) {
  if (document.activeElement !== input) input.value = value || 0;
  paintRange(input);
}
let requestedPlaybackRate = null;
let changingPlaybackRate = false;
function paintPlaybackRate() {
  const slider = $("playbackRate");
  const reset = $("resetPlaybackRate");
  const rate = slider.valueAsNumber;
  const value = rate + "×";
  paintRange(slider);
  slider.setAttribute("aria-valuetext", value);
  reset.textContent = slider.disabled ? "—" : value;
  reset.disabled = slider.disabled || rate === 1;
}
function updatePlaybackRate() {
  const slider = $("playbackRate");
  if (changingPlaybackRate || slider.matches(":active")) return;
  slider.disabled = data.playbackRate == null;
  slider.value = data.playbackRate ?? 1;
  paintPlaybackRate();
}
async function changePlaybackRate() {
  requestedPlaybackRate = $("playbackRate").valueAsNumber;
  paintPlaybackRate();
  if (changingPlaybackRate) return;

  changingPlaybackRate = true;
  let result;
  while (requestedPlaybackRate !== null) {
    const rate = requestedPlaybackRate;
    requestedPlaybackRate = null;
    result = await send("set-playback-rate", rate);
    if (result?.ok && data.title) data.playbackRate = result.playbackRate;
  }
  changingPlaybackRate = false;
  updatePlaybackRate();
  if (!result?.ok) {
    $("status").hidden = false;
    $("status").textContent = t("actionFailed");
  }
}
function render(v) {
  if (!v) return;
  const changed = data.link !== v.link;
  Object.assign(data, v);
  if (changed) {
    $("descriptionPanel").hidden = true;
    $("descriptionButton").setAttribute("aria-expanded", "false");
  }
  $("session").hidden = false;
  if (changed && prefs.titleMotion) {
    $("title").classList.remove("motion");
    void $("title").offsetWidth;
    $("title").classList.add("motion");
  }
  const title = data.title
    ? prefs.trackTemplate
        .replaceAll("%title%", data.title)
        .replaceAll("%artist%", data.artist || "")
    : "—";
  $("titleText").textContent = title;
  $("title").title = title;
  $("artistText").textContent = data.artist || "";
  $("artist").title = data.artist || "";
  $("artist").hidden = !data.artist;
  const cover = $("cover");
  cover.style.backgroundImage = data.artwork || "";
  cover.classList.toggle("has-image", Boolean(cover.style.backgroundImage));
  $("current").textContent = data.time?.current || "0:00";
  $("duration").textContent = data.time?.end || "0:00";
  updatePlaybackRate();
  updateRange($("progress"), data.progress);
  updateRange($("volume"), data.volume);
  $("shuffle").classList.toggle("active", !!data.shuffle);
  $("repeat").classList.toggle(
    "active",
    !!data.repeat && data.repeat !== "none",
  );
  $("follow").hidden = data.following === "self";
  Object.entries({
    fav: data.favorite,
    follow: data.following === true,
    mute: data.mute,
    shuffle: data.shuffle,
  }).forEach(([id, pressed]) =>
    $(id).setAttribute("aria-pressed", String(!!pressed)),
  );
  $("repeat").setAttribute(
    "aria-label",
    t("repeat") + ": " + (data.repeat || "none"),
  );
  $("toggle").setAttribute("aria-pressed", String(!!data.playing));
  updateLink();
}
function updateLink() {
  $("link").value =
    (data.link || "") +
    ($("timestamp").checked && data.link
      ? "#t=" + (data.time?.current || "0:00")
      : "");
}
async function refresh() {
  if (busy) return;
  busy = true;
  try {
    const result = await send("request-data");
    if (result?.ok && result.data) {
      $("status").hidden = true;
      render(result.data);
    } else {
      data = {};
      $("session").hidden = true;
      const key = result?.ok
        ? "noTrack"
        : result?.error === "noTab"
          ? "noTab"
          : "unavailable";
      const status = $("status");
      const message = t(key);
      if (status.firstChild?.textContent !== message || status.hidden) {
        const button = document.createElement("button");
        button.className = "button";
        button.textContent = t(
          key === "unavailable" ? "retry" : "openSoundCloud",
        );
        button.onclick = key === "unavailable" ? refresh : openSoundCloud;
        status.replaceChildren(message, document.createElement("br"), button);
      }
      status.hidden = false;
    }
  } finally {
    busy = false;
  }
}
async function openSoundCloud() {
  const { tab: found } = await tab();
  if (found) {
    await chrome.windows.update(found.windowId, { focused: true });
    await chrome.tabs.update(found.id, { active: true });
  } else await chrome.tabs.create({ url: prefs.startPage });
}
function template(value) {
  return value
    .replaceAll("%title%", data.title || "")
    .replaceAll("%artist%", data.artist || "")
    .replaceAll("%url%", $("link").value);
}
function renderDescription(text) {
  const container = $("descriptionText");
  container.replaceChildren();
  const pieces = String(text).split(/(https?:\/\/[^\s<>]+)/g);
  for (const piece of pieces) {
    if (/^https?:\/\//i.test(piece)) {
      try {
        const url = new URL(piece);
        if (url.protocol === "http:" || url.protocol === "https:") {
          const link = document.createElement("a");
          link.href = url.href;
          link.textContent = piece;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          container.append(link);
          continue;
        }
      } catch {
        /* Render malformed URLs as text. */
      }
    }
    container.append(document.createTextNode(piece));
  }
}
let actionPending = false;
async function perform(type, value) {
  if (actionPending) return;
  actionPending = true;
  let result;
  try {
    result = await send(type, value);
    await refresh();
  } finally {
    actionPending = false;
  }
  if (!result?.ok) {
    $("status").hidden = false;
    $("status").textContent = t("actionFailed");
  }
}
document.addEventListener("DOMContentLoaded", async () => {
  prefs = {
    ...defaults,
    ...(await chrome.storage.local.get("preferences")).preferences,
  };
  apply();
  refresh();
  setInterval(() => {
    if (!document.hidden && $("settings").hidden) refresh();
  }, 1000);
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.preferences) {
      prefs = { ...defaults, ...changes.preferences.newValue };
      apply();
    }
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", apply);
  [
    "toggle",
    "prev",
    "next",
    "shuffle",
    "repeat",
    "fav",
    "follow",
    "mute",
  ].forEach(
    (id) =>
      ($(id).onclick = async () => {
        await perform(id);
      }),
  );
  [$("progress"), $("volume")].forEach((input) =>
    input.addEventListener("input", () => paintRange(input)),
  );
  $("progress").onchange = async (e) => {
    await perform("settime", Number(e.target.value));
  };
  $("playbackRate").oninput = changePlaybackRate;
  $("resetPlaybackRate").onclick = () => {
    const slider = $("playbackRate");
    slider.focus();
    slider.value = "1";
    changePlaybackRate();
  };
  $("volume").onchange = async (e) => {
    if (actionPending) return;
    actionPending = true;
    let succeeded = true;
    try {
      const delta = Number(e.target.value) - (data.volume || 0);
      for (let i = 0; i < Math.round(Math.abs(delta) / 10); i++) {
        const result = await send(delta > 0 ? "up" : "down");
        if (!result?.ok) {
          succeeded = false;
          break;
        }
      }
      await refresh();
    } finally {
      actionPending = false;
    }
    if (!succeeded) {
      $("status").hidden = false;
      $("status").textContent = t("actionFailed");
    }
  };
  $("openTrack").onclick = openSoundCloud;
  const showSettings = (open) => {
    $("player").hidden = open;
    $("settings").hidden = !open;
    $("settingsButton").setAttribute("aria-expanded", String(open));
    $(open ? "back" : "settingsButton").focus();
    if (!open) refresh();
  };
  $("settingsButton").onclick = () => showSettings($("settings").hidden);
  $("back").onclick = () => showSettings(false);
  $("popout").onclick = async () => {
    const url = chrome.runtime.getURL("ui/index.html?window=1");
    const tabs = await chrome.tabs.query({
      url: chrome.runtime.getURL("ui/index.html") + "*",
    });
    const existing = tabs.find((x) => x.url === url);
    if (existing && !prefs.allowDuplicates) {
      await chrome.windows.update(existing.windowId, { focused: true });
      return;
    }
    await chrome.windows.create({
      url,
      type: "popup",
      width: prefs.rememberWindow ? prefs.windowWidth || 420 : 420,
      height: prefs.rememberWindow ? prefs.windowHeight || 720 : 720,
    });
  };
  if (playerWindow) {
    $("popout").hidden = true;
    let timer;
    window.addEventListener("resize", () => {
      if (!prefs.rememberWindow) return;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const w = await chrome.windows.getCurrent();
        await save({ windowWidth: w.width, windowHeight: w.height });
      }, 500);
    });
  }
  [
    "language",
    "colorMode",
    "trackTemplate",
    "copyTemplate",
    "socialTemplate",
    "threadsTemplate",
    "bskyTemplate",
  ].forEach((k) => ($(k).onchange = (e) => save({ [k]: e.target.value })));
  $("startPage").onchange = (e) => {
    try {
      const u = new URL(e.target.value);
      if (u.protocol !== "https:" || u.hostname !== "soundcloud.com")
        throw Error();
      save({ startPage: u.href });
    } catch {
      e.target.value = prefs.startPage;
    }
  };
  $("fontSize").onchange = (e) =>
    save({
      sizes: {
        ...prefs.sizes,
        [prefs.style]: Math.max(12, Math.min(20, Number(e.target.value) || 14)),
      },
    });
  $("fontFamily").onchange = (e) =>
    save({
      fontFamilies: { ...prefs.fontFamilies, [prefs.style]: e.target.value },
    });
  ["titleMotion", "rememberWindow", "allowDuplicates"].forEach(
    (k) => ($(k).onchange = (e) => save({ [k]: e.target.checked })),
  );
  for (const [id, key] of [
    ["accentColor", "accent"],
    ["backgroundColor", "background"],
  ])
    $(id).onchange = (e) => {
      const palette = palettes[prefs.style][activeVariant()];
      const colors = { ...(prefs.colors || {}) };
      const entry = { ...(colors[activeKey()] || {}), [key]: e.target.value };
      const accent = entry.accent || palette.accent,
        background = entry.background || palette.background;
      const on = contrast(accent, "#ffffff") >= 4.5 ? "#ffffff" : "#000000";
      if (
        contrast(palette.text, background) < 4.5 ||
        contrast(
          getComputedStyle(document.documentElement)
            .getPropertyValue("--muted")
            .trim(),
          background,
        ) < 4.5 ||
        contrast(accent, background) < 4.5 ||
        contrast(
          accent,
          getComputedStyle(document.documentElement)
            .getPropertyValue("--surface")
            .trim(),
        ) < 4.5 ||
        contrast(
          getComputedStyle(document.documentElement)
            .getPropertyValue("--border")
            .trim(),
          background,
        ) < 3 ||
        contrast(accent, on) < 4.5
      ) {
        $("colorError").textContent = t("colorInvalid");
        applyColors();
        return;
      }
      $("colorError").textContent = "";
      colors[activeKey()] = entry;
      save({ colors });
    };
  $("resetAppearance").onclick = () => {
    const colors = { ...prefs.colors };
    delete colors[activeKey()];
    save({
      colors,
      fontFamilies: { ...prefs.fontFamilies, [prefs.style]: "default" },
      sizes: { ...prefs.sizes, [prefs.style]: 14 },
    });
  };
  $("showArtwork").onchange = (e) => save({ showArtwork: e.target.checked });
  const styleCards = [...document.querySelectorAll(".style-card")];
  styleCards.forEach((card, index) => {
    card.onclick = () => save({ style: card.dataset.style });
    card.onkeydown = (event) => {
      if (
        !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
      )
        return;
      event.preventDefault();
      const next = styleCards[(index + 1) % styleCards.length];
      next.focus();
      save({ style: next.dataset.style });
    };
  });
  $("resetShortcuts").onclick = () => save({ shortcuts: {} });
  $("shortcutsLink").onclick = () =>
    chrome.tabs.create({ url: "chrome://extensions/shortcuts" });
  $("share").onclick = () => {
    $("sharePanel").hidden = !$("sharePanel").hidden;
    $("share").setAttribute("aria-expanded", String(!$("sharePanel").hidden));
  };
  $("timestamp").onchange = updateLink;
  $("copy").onclick = async () => {
    await navigator.clipboard.writeText(template(prefs.copyTemplate));
    $("copy").textContent = t("copied");
    setTimeout(() => {
      $("copy").textContent = t("copy");
    }, 1800);
  };
  for (const [id, url] of Object.entries({
    twitter: "https://twitter.com/intent/tweet?text=",
    threads: "https://www.threads.net/intent/post?text=",
    bsky: "https://bsky.app/intent/compose?text=",
  }))
    $(id).onclick = () =>
      chrome.tabs.create({
        url:
          url +
          encodeURIComponent(
            template(
              prefs[id === "twitter" ? "socialTemplate" : id + "Template"],
            ),
          ),
      });
  document.addEventListener("keydown", (e) => {
    if (
      ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(
        document.activeElement?.tagName,
      ) ||
      e.target.isContentEditable
    )
      return;
    const key = [
      e.ctrlKey && "Ctrl",
      e.altKey && "Alt",
      e.shiftKey && "Shift",
      e.metaKey && "Meta",
      e.code,
    ]
      .filter(Boolean)
      .join("+");
    const entry = Object.entries(shortcutDefaults).find(
      ([cmd, defaultKey]) =>
        ((prefs.shortcuts || {})[cmd] || defaultKey) === key,
    );
    if (!$("settings").hidden) return;
    if (!entry && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      if (e.code === "KeyQ") {
        e.preventDefault();
        openSoundCloud();
        return;
      }
      if (/^Digit[0-9]$/.test(e.code)) {
        e.preventDefault();
        perform("jump", e.code.slice(-1));
        return;
      }
    }
    if (!entry) return;
    e.preventDefault();
    if (e.repeat) return;
    const command = entry[0];
    if (command === "seekb" || command === "seekf")
      perform("seek", { isForward: command === "seekf" });
    else perform(command);
  });
  $("descriptionButton").onclick = async () => {
    $("descriptionPanel").hidden = !$("descriptionPanel").hidden;
    $("descriptionButton").setAttribute(
      "aria-expanded",
      String(!$("descriptionPanel").hidden),
    );
    if (!$("descriptionPanel").hidden && data.link) {
      $("descriptionText").textContent = "…";
      const requestedLink = data.link;
      try {
        let response = await fetch(
          "https://soundcloud.com/oembed?format=json&url=" +
            encodeURIComponent(data.link),
        );
        if (!response.ok) throw new Error("Description unavailable");
        let item = await response.json();
        if (data.link !== requestedLink) return;
        renderDescription(item.description || t("emptyDescription"));
      } catch {
        if (data.link !== requestedLink) return;
        $("descriptionText").textContent = t("unavailable");
      }
    }
  };
});

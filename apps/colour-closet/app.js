/* =========================================================
   Colour Closet (web version): the screens
   Five tabs like the Android app: Identify, Closet, Outfits, Colour wheel, Settings.
   Everything is saved in this browser only (localStorage). Nothing is uploaded.
   ========================================================= */

/* ---------- saved data ---------- */
const STORE_KEY = "colorCloset.web.v1";
const DEFAULT_SETTINGS = { theme: "light", big: false, bold: false, motion: true, vision: "TYPICAL", splashDifference: 30,
  scale: 1, casing: "NORMAL", vibrate: true };

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && Array.isArray(saved.items)) {
      saved.settings = { ...DEFAULT_SETTINGS, ...saved.settings };
      return saved;
    }
  } catch (e) { /* nothing saved yet, or it couldn't be read */ }
  return { items: sampleItems(), settings: { ...DEFAULT_SETTINGS }, place: null, welcomed: false };
}

function saveData() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(S.data));
    return true;
  } catch (e) {
    toast("The browser's storage is full. Remove some clothes to save more.");
    return false;
  }
}

/* ---------- everything the screens need to remember ---------- */
const S = {
  tab: "identify",
  color: rgb(0x1E, 0x3A, 0x8A),      // the colour being looked at, shared by Identify and Colour wheel
  identify: { mode: "off", stream: null, frozen: false, photo: null, marker: null, canvas: null },
  view: { page: "list", id: null, filter: "all" },   // where we are inside the Closet tab
  add: null,                                        // the "Add clothes" form while it's open
  outfits: { occasion: null, useWeather: true, weather: null, status: "idle", searching: false, results: [] },
  data: loadData(),
};

const page = document.getElementById("page");
const tabbar = document.getElementById("tabbar");
const overlay = document.getElementById("overlay");
const items = () => S.data.items;
const vision = () => S.data.settings.vision;

/* ---------- small helpers ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const css = (c) => `rgb(${c.r},${c.g},${c.b})`;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function toast(message) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

function speak(text) {
  if (!("speechSynthesis" in window)) return toast("Reading aloud isn't supported in this browser.");
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Draws an image on a canvas whose longest side is at most maxSide pixels. */
function toCanvas(img, maxSide) {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * scale));
  c.height = Math.max(1, Math.round(img.naturalHeight * scale));
  c.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** The colour at one point (averaged over a small area to reduce noise), like Photos.colorAt. */
function colorAt(canvas, x, y) {
  const radius = Math.max(2, Math.floor(canvas.width / 100));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const x0 = Math.max(0, x - radius), y0 = Math.max(0, y - radius);
  const w = Math.min(canvas.width, x + radius + 1) - x0, h = Math.min(canvas.height, y + radius + 1) - y0;
  const d = ctx.getImageData(x0, y0, w, h).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  return rgb(Math.floor(r / n), Math.floor(g / n), Math.floor(b / n));
}

/** Where on the canvas a click on a (object-fit: cover) image landed. */
function pointOnImage(e, imgEl, canvas) {
  const box = imgEl.getBoundingClientRect();
  const scale = Math.max(box.width / canvas.width, box.height / canvas.height);
  const shownW = canvas.width * scale, shownH = canvas.height * scale;
  const x = (e.clientX - box.left - (box.width - shownW) / 2) / scale;
  const y = (e.clientY - box.top - (box.height - shownH) / 2) / scale;
  return {
    x: Math.round(Math.min(canvas.width - 1, Math.max(0, x))),
    y: Math.round(Math.min(canvas.height - 1, Math.max(0, y))),
    left: ((e.clientX - box.left) / box.width) * 100,
    top: ((e.clientY - box.top) / box.height) * 100,
  };
}

function pickFile(input) {
  return new Promise((resolve) => {
    input.value = "";
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };
    input.click();
  });
}

/* ---------- the app's own icons (icons.js), under the names used here ---------- */
Object.assign(ICONS, { identify: ICONS.camera, outfits: ICONS.outfit, wheel: ICONS.palette, photo: ICONS.image, speak: ICONS.volume });

const TABS = [
  ["identify", "Identify"], ["closet", "Closet"], ["outfits", "Outfits"], ["wheel", "Colour wheel"], ["settings", "Settings"],
];

/* =========================================================
   Drawing the screens
   ========================================================= */
let lastScreen = "";

function render() {
  const st = S.data.settings;
  document.body.className = [
    st.theme === "dark" ? "dark" : st.theme === "contrast" ? "contrast" : st.theme === "glass" ? "glass" : "",
    st.bold ? "bold" : "", st.motion ? "" : "still",
    st.casing === "UPPER" ? "upper" : st.casing === "LOWER" ? "lower" : "",
  ].join(" ");
  document.body.style.setProperty("--text-scale", st.scale);

  tabbar.innerHTML = TABS.map(([id, label]) => `
    <button class="tab ${S.tab === id ? "on" : ""}" data-act="tab" data-tab="${id}" aria-current="${S.tab === id}">
      <span class="ic">${ICONS[id]}</span><span>${label}</span>
    </button>`).join("");

  const screens = { identify: identifyScreen, closet: closetScreen, outfits: outfitsScreen, wheel: wheelScreen, settings: settingsScreen };
  const key = [S.tab, S.view.page, S.view.id, !!S.add, S.add?.status].join("|");
  const newScreen = key !== lastScreen;
  lastScreen = key;
  // keep sideways-scrolled rows (like the colour chips) where they were
  const scrolled = [...page.querySelectorAll(".chips.scroll")].map((el) => el.scrollLeft);
  page.innerHTML = screens[S.tab]();
  page.querySelectorAll(".chips.scroll").forEach((el, i) => { el.scrollLeft = scrolled[i] || 0; });
  // the little "rise" animation only plays when a new screen opens
  page.style.animation = "none";
  if (newScreen) {
    void page.offsetWidth;
    page.style.animation = "";
  }
  afterRender();
}

function afterRender() {
  if (S.tab === "identify") { attachCamera(); splashColor(S.color); drawSplashes(); }
  if (S.tab === "wheel") drawWheel();
  if (S.tab === "outfits" && S.outfits.useWeather && S.data.place && !S.outfits.weather && S.outfits.status === "idle") loadWeather();
}

/* ---------- shared pieces ---------- */
function colorButton(c, label) {
  return `<button class="match" data-act="pickColor" data-hex="${hex(c)}" aria-label="${esc(label)}: ${esc(colorName(c))}">
    <span class="swatch" style="background:${css(c)}"></span>${esc(label)}<br><b>${esc(colorName(c))}</b></button>`;
}

function outfitCard(outfit, i, extraReasons = []) {
  const reasons = [...extraReasons, ...outfitReasons(outfit, vision())];
  return `<div class="card">
    <h2>Outfit ${i + 1}</h2>
    <div class="outfit-pieces">
      ${outfit.items.map((it) => `<button class="piece" data-act="openItem" data-id="${it.id}">
        <img src="${esc(it.photo)}" alt="" loading="lazy">${esc(it.name)}</button>`).join("")}
    </div>
    <details class="why"><summary>Why it works</summary><ul>${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></details>
  </div>`;
}

/** Title bar with a round back button, for screens inside the closet. */
const backHeader = (act, title, extra = "") => `<div class="back-header">
  <button class="round-btn" data-act="${act}" aria-label="Back">${ICONS.arrow_back}</button>
  <h1>${esc(title)}</h1>${extra}</div>`;

const OCCASION_ICONS = { SCHOOL: "occasion_school", FORMAL: "occasion_formal", SPORT: "occasion_sport", HOME: "occasion_home" };
const WARMTH_ICONS = { LIGHT: "weather_sun", WARM: "weather_snow" };

/** All the labels for one piece, each kind in its own colour with its own icon (like the app's ItemTags). */
function itemTags(item, small = false, showPlain = false) {
  const tag = (kind, text, icon) => `<span class="tag k-${kind}">${icon}${esc(text)}</span>`;
  const names = new Set();
  const colorTags = [item.color, ...item.extraColors].filter((c) => {
    const n = colorName(c);
    return names.has(n) ? false : names.add(n);
  }).map((c) => tag("color", colorName(c), `<i class="dot" style="background:${css(c)}"></i>`));
  return `<div class="tags${small ? " small" : ""}">
    ${colorTags.join("")}
    ${tag("type", typeLabel(item), ICONS.closet)}
    ${showPlain || isBusy(item.pattern) ? tag("pattern", patternLabel(item), ICONS.pattern) : ""}
    ${[...item.occasions].sort((a, b) => Object.keys(OCCASIONS).indexOf(a) - Object.keys(OCCASIONS).indexOf(b))
      .map((o) => tag("occasion", OCCASIONS[o].label, ICONS[OCCASION_ICONS[o]])).join("")}
    ${!item.occasions.length && homeOnly(item) ? tag("occasion", "Home", ICONS.occasion_home) : ""}
    ${item.warmth ? tag("weather", WARMTH[item.warmth].label, ICONS[WARMTH_ICONS[item.warmth]]) : ""}
  </div>`;
}

/* =========================================================
   1. IDENTIFY: find out what a colour is called
   ========================================================= */
function identifyScreen() {
  const id = S.identify;
  let viewer;
  if (id.mode === "camera") {
    viewer = `<div class="viewer"><video id="camera" autoplay playsinline muted></video>
      <canvas id="crosshair" aria-hidden="true"></canvas><span class="badge">${id.frozen ? "Frozen" : "Live"}</span></div>`;
  } else if (id.mode === "photo") {
    const ratio = Math.min(2, Math.max(0.6, id.canvas.width / id.canvas.height));
    viewer = `<div class="viewer photo-wrap" style="margin-bottom:12px;aspect-ratio:${ratio.toFixed(3)}">
      <img id="identifyPhoto" class="photo-pick" src="${esc(id.photo)}" alt="Your photo. Tap a spot to hear its colour." data-act="tapIdentifyPhoto">
      ${id.marker ? `<span class="marker" style="left:${id.marker.left}%;top:${id.marker.top}%"></span>` : ""}
      <span class="badge">Tap a spot</span></div>`;
  } else {
    viewer = `<div class="viewer"><div class="empty">${ICONS.identify}<p>Camera is off</p></div></div>`;
  }

  const camButtons = id.mode === "camera"
    ? `<button class="btn" data-act="freeze">${id.frozen ? "Resume camera" : "Freeze colour"}</button>
       <button class="btn secondary" data-act="cameraOff">Turn off camera</button>`
    : `<button class="btn" data-act="cameraOn">${ICONS.identify} Turn on camera</button>`;
  const photoButton = `<button class="btn secondary" data-act="identifyPhoto">${ICONS.photo} ${id.mode === "photo" ? "Another photo" : "Choose a photo"}</button>`;

  return `
    <h1>Identify a colour</h1>
    ${viewer}
    <div class="pair">${camButtons}${id.mode === "camera" ? "" : photoButton}</div>
    <div class="row" style="margin:8px 0 14px">
      ${id.mode === "camera" ? photoButton : ""}
      <button class="btn ghost" data-act="identifySample">Try a sample photo</button>
    </div>
    <div id="identifyResult">${identifyResult()}</div>`;
}

function identifyResult() {
  const a = analyzeColor(S.color);
  const cm = a.cmyk;
  const bar = (label, value, max, color) => `<div class="bar"><span>${label}</span>
    <span class="track"><span class="fill" style="width:${(value / max) * 100}%;background:${color}"></span></span>
    <span>${Math.round(value)}</span></div>`;
  return `
    <div class="card hero">
      <canvas class="splash" aria-hidden="true"></canvas>
      <div class="hero-body">
      <div class="hero-name">${esc(a.name)}</div><div class="small">${hex(a.color)}</div>
      <div class="tags"><span class="tag">${a.lightness}</span><span class="tag">${a.saturation}</span><span class="tag">${a.temperature}</span></div>
      <p>${esc(a.description)}</p>
      <div class="row" style="margin-top:10px">
        <button class="btn secondary" data-act="speakColor">${ICONS.speak} Read aloud</button>
        <button class="btn ghost" data-act="tab" data-tab="wheel">Adjust on the colour wheel</button>
      </div>
      </div>
    </div>
    <div class="card">
      <h2>Colours that go with it</h2>
      <div class="matches">
        ${colorButton(a.complementary, "Opposite")}
        ${a.analogous.map((c) => colorButton(c, "Neighbor")).join("")}
        ${a.triadic.map((c) => colorButton(c, "Triangle")).join("")}
      </div>
    </div>
    <div class="card bars">
      <h2>What the colour is made of</h2>
      ${bar("Red", a.color.r, 255, "#E53935")}${bar("Green", a.color.g, 255, "#43A047")}${bar("Blue", a.color.b, 255, "#1E88E5")}
      <p class="small" style="margin:10px 0 2px">For printing (CMYK, %)</p>
      ${bar("Cyan", cm.c * 100, 100, "#00ACC1")}${bar("Magenta", cm.m * 100, 100, "#D81B60")}
      ${bar("Yellow", cm.y * 100, 100, "#FDD835")}${bar("Black", cm.k * 100, 100, "#424242")}
    </div>`;
}

function updateIdentifyResult() {
  const box = document.getElementById("identifyResult");
  if (box) box.innerHTML = identifyResult();
  splashColor(S.color);
  drawSplashes();
}

/* ---------- camera ---------- */
let cameraTimer = null;

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) return toast("This browser can't use the camera. Choose a photo instead.");
  try {
    S.identify.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    S.identify.mode = "camera";
    S.identify.frozen = false;
    render();
  } catch (e) {
    toast(e.name === "NotAllowedError" ? "Camera access was blocked. Allow it in the browser's address bar, or choose a photo instead."
      : e.name === "NotFoundError" ? "No camera found on this device. Choose a photo instead."
      : e.name === "NotReadableError" ? "The camera is being used by another app. Close it and try again."
      : "The camera couldn't start. Choose a photo instead.");
  }
}

function stopCamera() {
  S.identify.stream?.getTracks().forEach((t) => t.stop());
  S.identify.stream = null;
  clearInterval(cameraTimer);
  if (S.identify.mode === "camera") S.identify.mode = "off";
}

function attachCamera() {
  const video = document.getElementById("camera");
  clearInterval(cameraTimer);
  if (!video || !S.identify.stream) return;
  video.srcObject = S.identify.stream;
  requestAnimationFrame(drawCrosshair);
  const small = document.createElement("canvas");
  let lastName = colorName(S.color);
  // Read the colour in the middle circle a few times a second
  cameraTimer = setInterval(() => {
    if (S.identify.frozen || !video.videoWidth) return;
    small.width = 64;
    small.height = Math.round(64 * video.videoHeight / video.videoWidth);
    small.getContext("2d", { willReadFrequently: true }).drawImage(video, 0, 0, small.width, small.height);
    S.color = colorAt(small, 32, Math.floor(small.height / 2));
    const name = colorName(S.color);
    if (name !== lastName && S.data.settings.vibrate && navigator.vibrate) navigator.vibrate(15);   // a soft buzz when the name changes
    lastName = name;
    updateIdentifyResult();
  }, 250);
}

/** A point on the piece of clothing (not the background), to read a first colour from. */
function itemCenter(img, canvas) {
  const small = toCanvas(img, 128);
  const data = small.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, small.width, small.height).data;
  const mask = findItem(data, small.width, small.height);
  let x = small.width / 2, y = small.height / 2;
  if (mask) {
    let sx = 0, sy = 0, n = 0;
    mask.forEach((on, i) => { if (on) { sx += i % small.width; sy += Math.floor(i / small.width); n++; } });
    const cx = sx / n, cy = sy / n;
    // the item pixel nearest the middle of the item (the middle itself may be a gap)
    let best = Infinity;
    mask.forEach((on, i) => {
      if (!on) return;
      const px = i % small.width, py = Math.floor(i / small.width), d = (px - cx) ** 2 + (py - cy) ** 2;
      if (d < best) { best = d; x = px; y = py; }
    });
  }
  const k = canvas.width / small.width;
  return [Math.floor(x * k), Math.floor(y * k)];
}

async function showIdentifyPhoto(src) {
  stopCamera();
  try {
    const img = await loadImage(src);
    S.identify.canvas = toCanvas(img, 1280);
    S.identify.canvas.getContext("2d").getImageData(0, 0, 1, 1);   // check the photo can be read
    S.identify.mode = "photo";
    S.identify.photo = src;
    S.identify.marker = null;
    S.color = colorAt(S.identify.canvas, ...itemCenter(img, S.identify.canvas));
    render();
  } catch (e) {
    toast(location.protocol === "file:" && !src.startsWith("data:")
      ? "Sample photos only work when the site is online (not opened as a file). Choose your own photo instead."
      : "Couldn't open that photo. Please try another one.");
  }
}

/* =========================================================
   2. CLOSET: your clothes, adding new ones, and each piece
   ========================================================= */
function closetScreen() {
  if (S.add) return addScreen();
  const v = S.view;
  if (v.page === "detail") {
    const item = items().find((i) => i.id === v.id);
    if (item) return detailScreen(item);
    v.page = "list";
  }
  if (v.page === "outfits") return closetOutfitsScreen();
  return closetList();
}

/** Ways to sort the closet, like the app (sorting by colour goes around the colour wheel). */
const SORTS = {
  NEWEST: { label: "Newest", compare: (a, b) => b.addedAt - a.addedAt },
  COLOR: {
    label: "Colour",
    compare: (a, b) => {
      const x = toHsv(a.color), y = toHsv(b.color);
      return x.h - y.h || x.s - y.s || x.v - y.v;
    },
  },
  NAME: { label: "Name", compare: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()) },
};

function closetList() {
  const all = items();
  const hasSamples = all.some((i) => i.sample);
  const names = [...new Set(all.map((i) => colorName(i.color)))]
    .sort((a, b) => COLOR_NAMES.findIndex((n) => n.name === a) - COLOR_NAMES.findIndex((n) => n.name === b));
  if (S.view.filter !== "all" && !names.includes(S.view.filter)) S.view.filter = "all";
  const shown = all
    .filter((i) => S.view.filter === "all" || colorName(i.color) === S.view.filter)
    .sort(SORTS[S.view.sort || "COLOR"].compare);
  const card = (i) => `
      <button class="item-card" data-act="openItem" data-id="${i.id}">
        <div class="ph"><img src="${esc(i.photo)}" alt="" loading="lazy"></div>
        <div class="txt"><div class="nm"><span class="swatch tiny" style="background:${css(i.color)}"></span>${esc(i.name)}</div>
        ${itemTags(i, true)}</div>
      </button>`;

  return `
    <h1>Closet</h1>
    <p class="lead">${all.length} ${all.length === 1 ? "piece" : "pieces"}</p>
    ${hasSamples ? `<div class="notice">These are sample clothes so you can try things out. Add your own any time,
      and remove the samples when you're ready.
      <div style="margin-top:8px"><button class="btn ghost" data-act="removeSamples">Remove samples</button></div></div>` : ""}
    <div class="row" style="margin-bottom:14px">
      <button class="btn" data-act="startAdd">+ Add clothes</button>
      ${all.length ? `<button class="btn secondary" data-act="closetOutfits">Outfit ideas</button>` : ""}
    </div>
    ${all.length ? `<div class="sort-row"><b>Sort by</b>
      <div class="chips">${Object.entries(SORTS).map(([k, v]) => `<button class="chip ${(S.view.sort || "COLOR") === k ? "on" : ""}" data-act="sort" data-v="${k}">${v.label}</button>`).join("")}</div>
    </div>
    <div class="sort-row"><b>Show</b>
      <div class="menu-wrap">
        <button class="menu-btn" data-act="toggleMenu" aria-haspopup="listbox" aria-expanded="${!!S.view.menuOpen}">
          ${S.view.filter === "all" ? `<span class="dot all"></span>All colours`
            : `<span class="dot" style="background:${css(COLOR_NAMES.find((x) => x.name === S.view.filter).color)}"></span>${esc(S.view.filter)}`}
          ${ICONS.expand}</button>
        ${S.view.menuOpen ? `<div class="menu" role="listbox">
          ${["all", ...names].map((n) => `<button class="menu-item ${S.view.filter === n ? "on" : ""}" role="option" aria-selected="${S.view.filter === n}" data-act="filter" data-name="${esc(n)}">
            <span class="dot ${n === "all" ? "all" : ""}" ${n === "all" ? "" : `style="background:${css(COLOR_NAMES.find((x) => x.name === n).color)}"`}></span>
            ${n === "all" ? "All colours" : esc(n)}
            <span class="count">${n === "all" ? all.length : all.filter((i) => colorName(i.color) === n).length}</span></button>`).join("")}
        </div>` : ""}
      </div>
    </div>` : ""}
    ${shown.length ? `<div class="grid">
      <div>${shown.filter((_, n) => n % 2 === 0).map(card).join("")}</div>
      <div>${shown.filter((_, n) => n % 2 === 1).map(card).join("")}</div></div>`
    : `<div class="card"><h2>Add your first item</h2><p class="small">Take a photo of a piece of clothing, or try it with a sample photo.</p></div>`}`;
}

function closetOutfitsScreen() {
  const outfits = suggestOutfits(items(), CATEGORY_ORDER);
  return `
    ${backHeader("closetHome", "Outfit ideas")}
    ${outfits.length ? outfits.map((o, i) => outfitCard(o, i)).join("")
      : `<div class="card"><h2>No outfits yet</h2><p class="small">To make an outfit, the closet needs a top and pants or a skirt (or a dress) whose colours go together.</p></div>`}`;
}

function detailScreen(item) {
  const matches = findMatches(item, items());
  const outfits = suggestOutfits(items(), CATEGORY_ORDER, item, 4);
  const when = item.occasions.length ? item.occasions.map((o) => OCCASIONS[o].label).join(", ") : "Any occasion";
  const colors = [item.color, ...item.extraColors];
  return `
    ${backHeader("closetHome", item.name, `<button class="round-btn" data-act="deleteItem" aria-label="Delete ${esc(item.name)}">${ICONS.delete}</button>`)}
    <img class="big-photo" src="${esc(item.photo)}" alt="Photo of ${esc(item.name)}" style="margin-bottom:14px">
    <div class="card">
      <div class="row" style="margin-bottom:8px">${colors.map((c) => `<span class="row" style="gap:6px">
        <span class="swatch" style="width:34px;height:34px;border-radius:10px;background:${css(c)}"></span>${esc(colorName(c))}</span>`).join("")}</div>
      ${itemTags(item, false, true)}
      ${homeOnly(item) && !item.occasions.length ? `<p class="small">This looks like something you wear at home (from its name), so it's only paired with other home clothes.</p>` : ""}
      <div class="row" style="margin-top:8px">
        <button class="btn secondary" data-act="speakItem">${ICONS.speak} Read aloud</button>
        <button class="btn ghost" data-act="editItem">Edit details</button>
      </div>
    </div>
    <div class="card">
      <h2>Wear it with</h2>
      ${matches.length ? matches.map((m) => `
        <button class="list-row" data-act="openItem" data-id="${m.item.id}">
          <img src="${esc(m.item.photo)}" alt="">
          <span><b>${esc(m.item.name)}</b><br><span class="small">${MATCH_TYPES[m.type].label}: ${esc(MATCH_TYPES[m.type].reason)}</span>
          ${m.lowContrast ? `<br><span class="warn">Similar lightness: may blur together</span>` : ""}
          ${looksAlike(item.color, m.item.color, vision()) ? `<br><span class="warn">May look like the same colour to you</span>` : ""}</span>
        </button>`).join("")
      : `<p class="small">${items().length > 1 ? "Nothing in your closet matches by colour yet." : "Add more clothes to see what goes with this."}</p>`}
    </div>
    <h2 style="margin:18px 0 10px">Outfit ideas with this</h2>
    ${outfits.length ? outfits.map((o, i) => outfitCard(o, i)).join("") : `<div class="card"><p class="small">No complete outfit with it yet.</p></div>`}`;
}

/* ---------- adding (or editing) a piece ---------- */
function newAddForm(editItem = null) {
  return editItem
    ? {
      editId: editItem.id, photo: editItem.photo, status: "done", foundItem: true, marker: null,
      main: editItem.color, others: editItem.extraColors.map((c) => ({ color: c, on: true })),
      category: editItem.category, pattern: editItem.pattern, detected: editItem.pattern,
      occasions: [...editItem.occasions], warmth: editItem.warmth, name: editItem.name, canvas: null,
    }
    : {
      editId: null, photo: null, status: "empty", foundItem: false, marker: null, main: null, others: [],
      category: null, pattern: "SOLID", detected: "SOLID", occasions: [], warmth: null, name: "", canvas: null,
    };
}

function addScreen() {
  const f = S.add;
  const editing = !!f.editId;
  if (f.status === "empty") {
    return `
      ${backHeader("cancelAdd", "Add clothes")}
      <div class="card stack">
        <button class="btn wide" data-act="addTake">${ICONS.identify} Take a photo</button>
        <button class="btn secondary wide" data-act="addPick">${ICONS.photo} Choose from gallery</button>
        <button class="btn ghost wide" data-act="addSample">Try it with a sample photo</button>
      </div>`;
  }
  if (f.status === "working") {
    return `<h1>${editing ? "Edit details" : "Add clothes"}</h1>
      <div class="card row"><span class="spinner"></span> Finding the item and its colour…</div>`;
  }

  const autoName = `${colorName(f.main)} ${f.category ? CATEGORIES[f.category].singular : ""}`.trim();
  const draft = draftItem();
  const matches = draft ? findMatches(draft, items().filter((i) => i.id !== f.editId)) : [];
  return `
    ${backHeader("cancelAdd", editing ? "Edit details" : "Add clothes")}
    <div class="photo-wrap">
      <img id="addPhoto" class="big-photo photo-pick" src="${esc(f.photo)}" alt="Photo of the item. Tap to pick a colour." data-act="tapAddPhoto">
      ${f.marker ? `<span class="marker" style="left:${f.marker.left}%;top:${f.marker.top}%"></span>` : ""}
    </div>
    ${!editing ? `<p class="small" style="margin:-6px 0 12px">${f.foundItem
      ? `Found the item in the photo. Its colour is ${esc(colorName(f.main))}.`
      : "Couldn't separate the item from the background, so the colour is read from the middle of the photo. Tap the item to pick its colour."}
      <button class="btn ghost" data-act="addPick" style="min-height:32px">Choose another</button></p>` : ""}

    <div class="card">
      <h2>Colour</h2>
      <div class="row"><span class="swatch" style="background:${css(f.main)}"></span>
        <div><b>${esc(colorName(f.main))}</b><div class="small">${hex(f.main)}</div></div></div>
      ${f.others.length ? `<p class="small" style="margin:12px 0 4px"><b>Other colours on it</b></p>
        ${f.others.map((o, i) => `<label class="toggle-row"><input type="checkbox" data-act="toggleOther" data-i="${i}" ${o.on ? "checked" : ""}>
          <span class="swatch tiny" style="background:${css(o.color)}"></span>${esc(colorName(o.color))}</label>`).join("")}` : ""}
    </div>

    <div class="card">
      <h2>Type</h2>
      <div class="chips">${CATEGORY_ORDER.map((c) => `<button class="chip ${f.category === c ? "on" : ""}" data-act="setCategory" data-v="${c}">${CATEGORIES[c].singular}</button>`).join("")}</div>
    </div>

    <div class="card">
      <h2>Pattern</h2>
      <p class="small" style="margin-bottom:10px">${editing ? "" : `Looks like: ${PATTERNS[f.detected].label}`}</p>
      <div class="chips">${Object.keys(PATTERNS).map((p) => `<button class="chip ${f.pattern === p ? "on" : ""}" data-act="setPattern" data-v="${p}" title="${PATTERNS[p].description}">${PATTERNS[p].label}</button>`).join("")}</div>
    </div>

    <div class="card">
      <h2>When to wear it</h2>
      <div class="chips" style="margin-bottom:10px">${Object.keys(OCCASIONS).map((o) => `<button class="chip ${f.occasions.includes(o) ? "on" : ""}" data-act="toggleOccasion" data-v="${o}">${OCCASIONS[o].label}</button>`).join("")}</div>
      <div class="chips">
        <button class="chip ${!f.warmth ? "on" : ""}" data-act="setWarmth" data-v="">Any weather</button>
        ${Object.keys(WARMTH).map((w) => `<button class="chip ${f.warmth === w ? "on" : ""}" data-act="setWarmth" data-v="${w}">${WARMTH[w].label}</button>`).join("")}
      </div>
    </div>

    <div class="card field">
      <label for="itemName">Name (optional)</label>
      <input type="text" id="itemName" data-input="name" value="${esc(f.name)}" placeholder="${esc(autoName)}" maxlength="40">
    </div>

    ${draft ? `<p class="small" style="margin:0 4px 12px">${matches.length === 0 ? "Nothing in your closet goes with it yet."
      : matches.length === 1 ? "Goes with 1 item in your closet." : `Goes with ${matches.length} items in your closet.`}</p>` : ""}
    <button class="btn wide" data-act="saveItem" ${f.category ? "" : "disabled"}>${f.category ? (editing ? "Save changes" : "Save to closet") : "Choose a type to save"}</button>`;
}

/** The item as it would be saved, for counting matches before saving. */
function draftItem() {
  const f = S.add;
  if (!f || !f.category || !f.main) return null;
  return {
    id: f.editId || "draft",
    name: f.name.trim() || `${colorName(f.main)} ${CATEGORIES[f.category].singular}`,
    category: f.category,
    color: f.main,
    extraColors: f.others.filter((o) => o.on).map((o) => o.color),
    pattern: f.pattern,
    occasions: f.occasions,
    warmth: f.warmth,
    photo: f.photo,
  };
}

/** Looks at a new photo: finds the item, its colours and its pattern (like ItemScanner). */
async function scanPhoto(src) {
  S.add.status = "working";
  render();
  try {
    const img = await loadImage(src);
    const small = toCanvas(img, 256);
    const data = small.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, small.width, small.height).data;
    const mask = findItem(data, small.width, small.height);
    const found = mask ? dominantColors(data, small.width, small.height, 4, mask) : [];
    const colors = found.length ? found : dominantColors(data, small.width, small.height, 4);
    const f = S.add;
    f.foundItem = found.length > 0;
    f.main = colors[0].color;
    // Other big colours on the piece (like stripes) start switched on; small ones start off
    f.others = colors.slice(1).map((c) => ({ color: c.color, on: f.foundItem && c.share >= 0.2 }));
    f.detected = f.pattern = detectPattern(data, small.width, small.height, mask);
    f.canvas = toCanvas(img, 1280);
    // Save a smaller copy of the photo (samples keep their own file)
    f.photo = src.startsWith("data:") ? toCanvas(img, 640).toDataURL("image/jpeg", 0.82) : src;
    f.status = "done";
  } catch (e) {
    toast(location.protocol === "file:" && !src.startsWith("data:")
      ? "Sample photos only work when the site is online (not opened as a file). Choose your own photo instead."
      : "Couldn't use that photo. Please try another one.");
    S.add = newAddForm();
  }
  render();
}

function saveItem() {
  const f = S.add;
  const draft = draftItem();
  if (!draft) return;
  if (f.editId) {
    const i = items().findIndex((x) => x.id === f.editId);
    items()[i] = { ...items()[i], ...draft, id: f.editId };
  } else {
    items().push({ ...draft, id: newId(), addedAt: Date.now(), sample: false });
  }
  if (!saveData()) return;
  toast(f.editId ? "Saved." : `${draft.name} added to your closet.`);
  S.view = f.editId ? { page: "detail", id: f.editId, filter: S.view.filter } : { page: "list", id: null, filter: "all" };
  S.add = null;
  render();
}

/* =========================================================
   3. OUTFITS: ideas for today, for where you're going and the weather
   ========================================================= */
function outfitsScreen() {
  const o = S.outfits;
  const all = items();
  const weather = o.useWeather ? o.weather : null;
  const list = all.length ? recommendOutfits(all, CATEGORY_ORDER, o.occasion, weather) : [];
  return `
    <h1>Outfits for today</h1>
    ${weatherCard()}
    <div class="card">
      <h2>Where are you going?</h2>
      <div class="chips">
        <button class="chip ${!o.occasion ? "on" : ""}" data-act="setOccasion" data-v="">Anywhere</button>
        ${Object.keys(OCCASIONS).map((k) => `<button class="chip ${o.occasion === k ? "on" : ""}" data-act="setOccasion" data-v="${k}">${OCCASIONS[k].label}</button>`).join("")}
      </div>
      ${o.occasion ? `<p class="small" style="margin-top:10px">${esc(OCCASIONS[o.occasion].tip)}</p>` : ""}
    </div>
    ${!all.length ? `<div class="card"><h2>Your closet is empty</h2><p class="small">Add some clothes to your closet first, then come back for outfit ideas.</p>
        <button class="btn" data-act="tab" data-tab="closet" style="margin-top:10px">Go to my closet</button></div>`
      : list.length ? list.map((out, i) => outfitCard(out, i, fitReasons(out, o.occasion, weather))).join("")
      : `<div class="card"><h2>No ideas yet</h2><p class="small">There aren't enough pieces that go together${o.occasion ? ` for ${OCCASIONS[o.occasion].label.toLowerCase()}` : ""}${weather ? " in this weather" : ""}. Try "Anywhere", or add more clothes.</p></div>`}`;
}

function weatherCard() {
  const o = S.outfits;
  const place = S.data.place;
  const toggle = `<label class="toggle-row"><input type="checkbox" data-act="toggleWeather" ${o.useWeather ? "checked" : ""}> Pick outfits for today's weather</label>`;
  let body;
  if (o.searching || !place) {
    body = `
      <div class="field row" style="flex-wrap:nowrap">
        <input type="search" id="citySearch" placeholder="Search a city" data-enter="searchCity">
        <button class="btn secondary" data-act="searchCity">Search</button>
      </div>
      ${o.results.map((r, i) => `<button class="list-row" data-act="choosePlace" data-i="${i}" style="color:inherit;border-color:var(--weather-high)">
        ${esc(r.name)}<span class="small">${esc([r.admin1, r.country].filter(Boolean).join(", "))}</span></button>`).join("")}
      <div class="row" style="margin-top:10px">
        <button class="btn secondary" data-act="useLocation">Use my location</button>
        ${place ? `<button class="btn ghost" data-act="cancelSearch" style="color:inherit">Cancel</button>` : ""}
      </div>`;
  } else if (o.status === "loading") {
    body = `<div class="row"><span class="spinner"></span> Getting the weather for ${esc(place.name)}…</div>`;
  } else if (o.status === "error") {
    body = `<p>Couldn't get the weather. Check the internet connection.</p>
      <div class="row" style="margin-top:8px"><button class="btn secondary" data-act="refreshWeather">Try again</button>
      <button class="btn ghost" data-act="changePlace" style="color:inherit">Change place</button></div>`;
  } else if (o.weather) {
    const w = o.weather;
    body = `
      <div class="row spread"><div><div class="small">${esc(place.name)}</div><div class="temp">${Math.round(w.temperature)}°C</div></div>
        <div style="text-align:right">${esc(weatherDescription(w))}<div class="small">Feels like ${Math.round(w.feelsLike)}°C</div></div></div>
      ${weatherTips(w).map((t) => `<div class="tip">${esc(t)}</div>`).join("")}
      <div class="row" style="margin-top:10px">
        <button class="btn secondary" data-act="changePlace">Change place</button>
        <button class="btn ghost" data-act="refreshWeather" style="color:inherit">Refresh</button>
      </div>
      <p class="small" style="margin-top:8px">Weather from Open-Meteo.com</p>`;
  } else {
    body = `<div class="row"><span class="spinner"></span> Getting the weather…</div>`;
  }
  return `<div class="card weather-card"><h2>Today's weather</h2>${toggle}${o.useWeather ? body : ""}</div>`;
}

async function loadWeather() {
  const p = S.data.place;
  if (!p) return;
  S.outfits.status = "loading";
  render();
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(2)}&longitude=${p.lon.toFixed(2)}&timezone=auto` +
      "&current=temperature_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m,is_day";
    const cur = (await (await fetch(url)).json()).current;
    S.outfits.weather = {
      temperature: cur.temperature_2m, feelsLike: cur.apparent_temperature, code: cur.weather_code,
      precipitation: cur.precipitation, windSpeed: cur.wind_speed_10m, isDay: cur.is_day === 1,
    };
    S.outfits.status = "done";
  } catch (e) {
    S.outfits.status = "error";
  }
  if (S.tab === "outfits") render();
}

async function searchCity() {
  const q = document.getElementById("citySearch")?.value.trim();
  if (!q) return;
  try {
    const url = "https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=" + encodeURIComponent(q);
    S.outfits.results = (await (await fetch(url)).json()).results || [];
    if (!S.outfits.results.length) toast(`No places called "${q}".`);
  } catch (e) {
    toast("Couldn't search. Check the internet connection and try again.");
  }
  render();
}

function setPlace(place) {
  S.data.place = place;
  saveData();
  S.outfits.searching = false;
  S.outfits.results = [];
  S.outfits.weather = null;
  S.outfits.status = "idle";
  render();
}

/* =========================================================
   4. COLOUR WHEEL: fine-tune a colour
   ========================================================= */
function wheelScreen() {
  const hsv = toHsv(S.color);
  const a = analyzeColor(S.color);
  return `
    <h1>Colour wheel</h1>
    <div class="card">
      <div class="wheel-wrap"><canvas id="wheel" width="560" height="560" aria-label="Colour wheel"></canvas></div>
      <div class="result-head" id="wheelResult">${wheelResult()}</div>
    </div>
    <div class="card">
      <h2>The 3 parts of a colour</h2>
      <div class="slider"><label for="sh">Which colour</label><input id="sh" type="range" min="0" max="359" value="${Math.round(hsv.h)}" data-input="hue"><span id="vh">${Math.round(hsv.h)}°</span></div>
      <div class="slider"><label for="ss">How colourful</label><input id="ss" type="range" min="0" max="100" value="${Math.round(hsv.s * 100)}" data-input="sat"><span id="vs">${Math.round(hsv.s * 100)}%</span></div>
      <div class="slider"><label for="sv">How light</label><input id="sv" type="range" min="0" max="100" value="${Math.round(hsv.v * 100)}" data-input="val"><span id="vv">${Math.round(hsv.v * 100)}%</span></div>
    </div>
    <div class="card"><h2>Colours that go with it</h2><div class="matches" id="wheelMatches">${wheelMatches(a)}</div></div>`;
}

const wheelResult = () => `<span class="swatch big" style="background:${css(S.color)}"></span>
  <div><div class="name">${esc(colorName(S.color))}</div><div class="small">${hex(S.color)}</div></div>`;
const wheelMatches = (a) => colorButton(a.complementary, "Opposite") +
  a.analogous.map((c) => colorButton(c, "Neighbor")).join("") + a.triadic.map((c) => colorButton(c, "Triangle")).join("");

// the hue + saturation of the wheel; brightness comes from the slider
const wheelState = { h: 0, s: 0, v: 1 };

function drawWheel(fromColor = true) {
  const canvas = document.getElementById("wheel");
  if (!canvas) return;
  if (fromColor) Object.assign(wheelState, toHsv(S.color));
  const ctx = canvas.getContext("2d");
  const size = canvas.width, r = size / 2;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - r, dy = y - r, d = Math.hypot(dx, dy);
    if (d > r) continue;
    const c = fromHsv(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360, d / r, wheelState.v);
    const i = (y * size + x) * 4;
    img.data[i] = c.r; img.data[i + 1] = c.g; img.data[i + 2] = c.b; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // where the current colour is on the wheel
  const angle = wheelState.h * Math.PI / 180;
  const mx = r + Math.cos(angle) * wheelState.s * r, my = r + Math.sin(angle) * wheelState.s * r;
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#fff";
  ctx.beginPath(); ctx.arc(mx, my, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#000";
  ctx.beginPath(); ctx.arc(mx, my, 21, 0, Math.PI * 2); ctx.stroke();
}

function updateWheel() {
  S.color = fromHsv(wheelState.h, wheelState.s, wheelState.v);
  drawWheel(false);
  document.getElementById("wheelResult").innerHTML = wheelResult();
  document.getElementById("wheelMatches").innerHTML = wheelMatches(analyzeColor(S.color));
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("vh", `${Math.round(wheelState.h)}°`); set("vs", `${Math.round(wheelState.s * 100)}%`); set("vv", `${Math.round(wheelState.v * 100)}%`);
  document.getElementById("sh").value = Math.round(wheelState.h);
  document.getElementById("ss").value = Math.round(wheelState.s * 100);
}

function wheelPointer(e) {
  const canvas = e.target;
  const box = canvas.getBoundingClientRect();
  const dx = e.clientX - box.left - box.width / 2, dy = e.clientY - box.top - box.height / 2;
  wheelState.h = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
  wheelState.s = Math.min(1, Math.hypot(dx, dy) / (box.width / 2));
  updateWheel();
}

/* =========================================================
   5. SETTINGS
   ========================================================= */
const splashMeaning = (v) => `${v}: plays for ${v <= 15 ? "even small changes, like red to dark red"
  : v <= 40 ? "clear changes, like red to orange" : "only big changes, like red to blue"}`;

function settingsScreen() {
  const st = S.data.settings;
  const preview = [rgb(220, 40, 40), rgb(40, 150, 60), rgb(139, 69, 19), rgb(255, 140, 0), rgb(40, 80, 200), rgb(150, 60, 160)];
  const radio = (name, value, label, desc, extra = "") => `
    <label class="radio-row"><input type="radio" name="${name}" value="${value}" data-act="setting" data-key="${name}" ${st[name] === value ? "checked" : ""}>
      <span><b>${label}</b>${desc ? `<br><span class="small">${desc}</span>` : ""}${extra}</span></label>`;
  const check = (key, label) => `<label class="toggle-row"><input type="checkbox" data-act="settingCheck" data-key="${key}" ${st[key] ? "checked" : ""}> ${label}</label>`;
  return `
    <h1>Settings</h1>
    <button class="btn secondary wide" data-act="showWelcome" style="margin-bottom:16px">Show the welcome again</button>
    <div class="card"><h2>Preview</h2>
      <p>Navy blue goes well with white and camel.</p>
    </div>
    <div class="card"><h2>Theme</h2>
      ${radio("theme", "light", "Light", "")}${radio("theme", "dark", "Dark", "")}${radio("theme", "contrast", "High contrast", "Yellow text on black")}${radio("theme", "glass", "Frosted glass", "See-through panels over soft colours")}
    </div>
    <div class="card"><h2>Text</h2>
      <b>Size</b>
      <div class="size-row">
        <button class="btn secondary" data-act="textSize" data-step="-1" aria-label="Smaller text" ${st.scale <= 0.8 ? "disabled" : ""}><b>A−</b></button>
        <span class="size-value" id="sizeValue">${Math.round(st.scale * 100)}%</span>
        <button class="btn secondary" data-act="textSize" data-step="1" aria-label="Bigger text" ${st.scale >= 2 ? "disabled" : ""}><b style="font-size:1.35em">A+</b></button>
      </div>
      <input type="range" min="80" max="200" step="10" value="${Math.round(st.scale * 100)}" data-input="scale" aria-label="Text size">
      ${check("bold", "Bold text")}
      <b style="display:block;margin-top:10px">Letter casing</b>
      ${radio("casing", "NORMAL", "Normal", "")}${radio("casing", "UPPER", "UPPERCASE", "")}${radio("casing", "LOWER", "lowercase", "")}
    </div>
    <div class="card"><h2>Colour vision</h2>
      ${Object.entries(VISIONS).map(([k, v]) => radio("vision", k, v.label, v.description,
        `<span class="preview-row">${preview.map((c) => `<span class="swatch tiny" style="background:${css(simulateVision(c, k))}"></span>`).join("")}</span>`)).join("")}
    </div>
    <div class="card"><h2>Vibration</h2>
      ${check("vibrate", "Vibrate when the colour changes")}
    </div>
    <div class="card"><h2>Motion</h2>
      ${check("motion", "Animations")}
      ${st.motion ? `<b style="display:block;margin-top:10px">When to play the paint splash</b>
        <p id="splashText">${splashMeaning(st.splashDifference)}</p>
        <input type="range" min="5" max="80" step="5" value="${st.splashDifference}" data-input="splash" aria-label="When to play the paint splash">
        ${st.splashDifference !== 30 ? `<button class="btn secondary" data-act="resetSplash">Reset to 30</button>` : ""}` : ""}
    </div>
    <div class="card stack">
      <h2>About this web version</h2>
      <p class="small">Colour Closet is an Android app. This web version was made so you can try it right here, in the browser.
        The colour names, matching rules and outfit ideas work the same way as in the app.</p>
      <p class="small">Some things are simpler: the app uses Google ML Kit to cut the piece out of the photo and guess its type;
        here the piece is found with a simpler method that works best on a plain background, and you choose the type yourself.
        The shopping check and wish list are only in the app.</p>
      <p class="small">Your clothes are saved only in this browser. Nothing is uploaded.</p>
      <button class="btn danger" data-act="resetAll">Start over with the sample clothes</button>
      <p class="small">Sample photos from Unsplash (Unsplash License). Red polo photo by Stefanik,
        <a href="https://commons.wikimedia.org/wiki/File:Crys_polo_Ysgol_Penweddig.jpg" target="_blank" rel="noopener">Wikimedia Commons</a>,
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> (logo covered).</p>
    </div>`;
}

/* =========================================================
   Pop-ups
   ========================================================= */
function showDialog(html) {
  overlay.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}</div>`;
  overlay.hidden = false;
  overlay.querySelector("button")?.focus();
}

function closeDialog() {
  overlay.hidden = true;
  overlay.innerHTML = "";
}

function showWelcome() {
  showDialog(`
    <h1>Welcome to Colour Closet!</h1>
    <p class="small" style="margin-top:6px">This is the web version of my Android app for people who find colours hard to tell apart. Things to try:</p>
    <ul class="small">
      <li><b>Identify</b>: point your camera at something, or tap a spot on a photo, to hear the colour's name.</li>
      <li><b>Closet</b>: some sample clothes are already in it. Tap one to see what goes with it, or add your own.</li>
      <li><b>Outfits</b>: get outfit ideas for where you're going and today's weather.</li>
    </ul>
    <p class="small" style="margin-bottom:16px">Everything stays in this browser. Nothing is uploaded.</p>
    <button class="btn wide" data-act="closeWelcome">Let's go</button>`);
}

/* =========================================================
   What each button does
   ========================================================= */
const ACTIONS = {
  tab(el) {
    if (S.tab === "identify" && el.dataset.tab !== "identify") stopCamera();
    if (el.dataset.tab === "closet" && S.tab === "closet") { S.view.page = "list"; S.add = null; }
    S.tab = el.dataset.tab;
    render();
    window.scrollTo(0, 0);
  },

  // Identify
  cameraOn: startCamera,
  cameraOff() { stopCamera(); render(); },
  freeze() { S.identify.frozen = !S.identify.frozen; render(); if (S.identify.frozen) freezeEffect(); },
  async identifyPhoto() { const src = await pickFile(document.getElementById("pickPhoto")); if (src) showIdentifyPhoto(src); },
  identifySample() { showIdentifyPhoto("samples/" + SAMPLES[Math.floor(Math.random() * SAMPLES.length)].file); },
  tapIdentifyPhoto(el, e) {
    const p = pointOnImage(e, el, S.identify.canvas);
    S.color = colorAt(S.identify.canvas, p.x, p.y);
    S.identify.marker = p;
    let mark = el.parentElement.querySelector(".marker");
    if (!mark) { mark = document.createElement("span"); mark.className = "marker"; el.after(mark); }
    mark.style.left = `${p.left}%`;
    mark.style.top = `${p.top}%`;
    updateIdentifyResult();
    speak(colorName(S.color));
  },
  pickColor(el) {
    S.color = fromHex(el.dataset.hex);
    if (S.tab === "wheel") { Object.assign(wheelState, toHsv(S.color)); render(); } else updateIdentifyResult();
  },
  speakColor() { speak(analyzeColor(S.color).description); },

  // Closet
  filter(el) { S.view.filter = el.dataset.name; S.view.menuOpen = false; render(); },
  sort(el) { S.view.sort = el.dataset.v; render(); },
  toggleMenu() { S.view.menuOpen = !S.view.menuOpen; render(); },
  openItem(el) {
    stopCamera();
    S.tab = "closet";
    S.add = null;
    S.view = { ...S.view, page: "detail", id: el.dataset.id };
    render();
    window.scrollTo(0, 0);
  },
  closetHome() { S.view.page = "list"; render(); window.scrollTo(0, 0); },
  closetOutfits() { S.view.page = "outfits"; render(); window.scrollTo(0, 0); },
  removeSamples() {
    S.data.items = items().filter((i) => !i.sample);
    saveData();
    toast("Sample clothes removed.");
    render();
  },
  speakItem() {
    const item = items().find((i) => i.id === S.view.id);
    const when = item.occasions.length ? `For ${item.occasions.map((o) => OCCASIONS[o].label).join(" and ")}.` : "";
    speak(`${item.name}. ${itemSummary(item).replace("·", ",")}. ${when}`);
  },
  editItem() {
    const item = items().find((i) => i.id === S.view.id);
    S.add = newAddForm(item);
    loadImage(item.photo).then((img) => { if (S.add) S.add.canvas = toCanvas(img, 1280); }).catch(() => {});
    render();
    window.scrollTo(0, 0);
  },
  deleteItem() {
    const item = items().find((i) => i.id === S.view.id);
    showDialog(`<h2>Delete ${esc(item.name)}?</h2><p class="small" style="margin-bottom:16px">This removes it and its photo from your closet.</p>
      <div class="row"><button class="btn danger" data-act="confirmDelete">Delete</button><button class="btn secondary" data-act="closeDialog">Cancel</button></div>`);
  },
  confirmDelete() {
    S.data.items = items().filter((i) => i.id !== S.view.id);
    saveData();
    closeDialog();
    S.view.page = "list";
    render();
  },
  closeDialog,

  // Adding clothes
  startAdd() { S.add = newAddForm(); render(); window.scrollTo(0, 0); },
  cancelAdd() { S.add = null; render(); window.scrollTo(0, 0); },
  async addTake() { const src = await pickFile(document.getElementById("takePhoto")); if (src) scanPhoto(src); },
  async addPick() { const src = await pickFile(document.getElementById("pickPhoto")); if (src) { S.add = newAddForm(); scanPhoto(src); } },
  addSample() { scanPhoto(DEMO_PHOTO); },
  tapAddPhoto(el, e) {
    const f = S.add;
    if (!f.canvas) return;
    const p = pointOnImage(e, el, f.canvas);
    f.main = colorAt(f.canvas, p.x, p.y);
    f.marker = p;
    render();
  },
  toggleOther(el) { S.add.others[+el.dataset.i].on = el.checked; },
  setCategory(el) { S.add.category = el.dataset.v; render(); },
  setPattern(el) { S.add.pattern = el.dataset.v; render(); },
  toggleOccasion(el) {
    const o = el.dataset.v, list = S.add.occasions;
    S.add.occasions = list.includes(o) ? list.filter((x) => x !== o) : [...list, o];
    render();
  },
  setWarmth(el) { S.add.warmth = el.dataset.v || null; render(); },
  saveItem,

  // Outfits
  setOccasion(el) { S.outfits.occasion = el.dataset.v || null; render(); },
  toggleWeather(el) { S.outfits.useWeather = el.checked; render(); },
  searchCity,
  choosePlace(el) {
    const r = S.outfits.results[+el.dataset.i];
    setPlace({ name: r.name, lat: r.latitude, lon: r.longitude });
  },
  useLocation() {
    if (!navigator.geolocation) return toast("Couldn't find your location. Search for your city instead.");
    navigator.geolocation.getCurrentPosition(
      (pos) => setPlace({ name: "My location", lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => toast("Couldn't find your location. Search for your city instead."),
      { timeout: 10000 },
    );
  },
  changePlace() { S.outfits.searching = true; render(); },
  cancelSearch() { S.outfits.searching = false; S.outfits.results = []; render(); },
  refreshWeather() { S.outfits.weather = null; loadWeather(); },

  // Settings
  setting(el) { S.data.settings[el.dataset.key] = el.value; saveData(); render(); },
  textSize(el) {
    const st = S.data.settings;
    st.scale = Math.min(2, Math.max(0.8, Math.round((st.scale + 0.1 * el.dataset.step) * 10) / 10));
    saveData(); render();
  },
  resetSplash() { S.data.settings.splashDifference = 30; saveData(); render(); },
  settingCheck(el) { S.data.settings[el.dataset.key] = el.checked; saveData(); render(); },
  showWelcome,
  closeWelcome() { S.data.welcomed = true; saveData(); closeDialog(); },
  resetAll() {
    showDialog(`<h2>Start over?</h2><p class="small" style="margin-bottom:16px">This removes everything you added and puts the sample clothes back.</p>
      <div class="row"><button class="btn danger" data-act="confirmReset">Start over</button><button class="btn secondary" data-act="closeDialog">Cancel</button></div>`);
  },
  confirmReset() {
    S.data.items = sampleItems();
    saveData();
    closeDialog();
    toast("The sample clothes are back.");
    render();
  },
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (S.view.menuOpen && !e.target.closest(".menu-wrap")) { S.view.menuOpen = false; render(); }   // tap outside closes the menu
  if (!el || el.type === "checkbox" || el.type === "radio") return;   // those use "change" below
  ACTIONS[el.dataset.act]?.(el, e);
});

document.addEventListener("change", (e) => {
  const el = e.target;
  if ((el.type === "checkbox" || el.type === "radio") && el.dataset.act) ACTIONS[el.dataset.act]?.(el, e);
  if (el.type === "range" && (el.dataset.input === "scale" || el.dataset.input === "splash")) render();   // after letting go of a slider
});

document.addEventListener("input", (e) => {
  const el = e.target;
  const key = el.dataset.input;
  if (!key) return;
  if (key === "name") S.add.name = el.value;
  if (key === "scale") {
    S.data.settings.scale = el.value / 100;
    document.body.style.setProperty("--text-scale", S.data.settings.scale);
    document.getElementById("sizeValue").textContent = `${el.value}%`;
    saveData();
  }
  if (key === "splash") {
    S.data.settings.splashDifference = +el.value;
    document.getElementById("splashText").textContent = splashMeaning(+el.value);
    saveData();
  }     // no redraw, so typing isn't interrupted
  if (key === "hue") { wheelState.h = +el.value; updateWheel(); }
  if (key === "sat") { wheelState.s = el.value / 100; updateWheel(); }
  if (key === "val") { wheelState.v = el.value / 100; updateWheel(); }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.dataset?.enter) ACTIONS[e.target.dataset.enter]?.(e.target, e);
  if (e.key === "Escape" && !overlay.hidden) closeDialog();
});

// dragging on the colour wheel
let wheelDragging = false;
document.addEventListener("pointerdown", (e) => { if (e.target.id === "wheel") { wheelDragging = true; wheelPointer(e); } });
document.addEventListener("pointermove", (e) => { if (wheelDragging && e.target.id === "wheel") wheelPointer(e); });
document.addEventListener("pointerup", () => (wheelDragging = false));

/* ---------- start ---------- */
render();
if (!S.data.welcomed) showWelcome();

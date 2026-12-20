const room = document.getElementById("room");
const lampContainer = document.getElementById("lampContainer");
const stringPath = document.getElementById("stringPath");
const stringPaths = document.querySelectorAll(".string-svg path"); // the string + its glow
const stringHandle = document.getElementById("stringHandle");
const firefliesBox = document.getElementById("fireflies");

const STRING_LENGTH = 80;   // matches the path "M 0 0 L 0 80" and handle top (45 + 80)
const PULL_THRESHOLD = 40;  // how far down you must pull to toggle the lamp
const MAX_PULL = 90;

/* ---------- three moods ----------
   dark:  you just walked in, it's night and the lamp is off (no scrolling yet)
   night: the lamp is on (dark page + fireflies)
   day:   the lamp is off because the sun is up (cream page, no fireflies)
   The first pull goes dark → night; after that each pull swaps night ↔ day. */
let mode = "dark";

function setMode(next) {
  mode = next;
  // remember it for this visit, so About / Projects and coming back keep the same mood
  // (sessionStorage is cleared when the tab is closed, so a new visit starts at the door)
  sessionStorage.setItem("mode", next);

  room.classList.toggle("on", next === "night");
  document.body.classList.toggle("lit", next !== "dark");
  document.documentElement.classList.toggle("day", next === "day");

  if (next === "dark") {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.body.classList.add("locked");
  } else {
    document.body.classList.remove("locked");
  }
}

function toggleLamp() {
  setMode(mode === "night" ? "day" : "night");
}

/* ---------- string drawing ---------- */
function drawString(dx, dy) {
  const endX = dx;
  const endY = STRING_LENGTH + dy;
  // a slight curve so the string bends when pulled sideways
  const ctrlX = dx * 0.5;
  const ctrlY = endY * 0.5;
  const d = `M 0 0 Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;
  stringPaths.forEach((path) => path.setAttribute("d", d));
  stringHandle.style.transform = `translate(${dx}px, ${dy}px)`;
}

/* ---------- dragging the string ---------- */
let dragging = false;
let startX = 0;
let startY = 0;
let pullX = 0;
let pullY = 0;

function getScale() {
  // .lamp-container is scaled (transform: scale(1.1)), so convert screen px to local px
  return lampContainer.getBoundingClientRect().width / lampContainer.offsetWidth || 1;
}

stringHandle.addEventListener("pointerdown", (e) => {
  dragging = true;
  startX = e.clientX;
  startY = e.clientY;
  pullX = 0;
  pullY = 0;
  stringHandle.classList.add("dragging");
  stringHandle.setPointerCapture(e.pointerId);
});

stringHandle.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const scale = getScale();
  pullX = Math.max(-40, Math.min(40, (e.clientX - startX) / scale));
  pullY = Math.max(0, Math.min(MAX_PULL, (e.clientY - startY) / scale));
  drawString(pullX, pullY);
});

function endDrag() {
  if (!dragging) return;
  dragging = false;
  stringHandle.classList.remove("dragging");

  // a tiny movement counts as a click
  const isClick = Math.abs(pullX) < 3 && pullY < 3;
  if (pullY >= PULL_THRESHOLD || isClick) {
    toggleLamp();
  }
  springBack();
}

stringHandle.addEventListener("pointerup", endDrag);
stringHandle.addEventListener("pointercancel", endDrag);

// animate the string back to its resting position
function springBack() {
  const fromX = pullX;
  const fromY = pullY;
  const duration = 350;
  const start = performance.now();

  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const ease = 1 - Math.pow(1 - t, 3);
    // small bounce at the end
    const bounce = Math.sin(t * Math.PI * 2) * (1 - t) * 0.15;
    drawString(fromX * (1 - ease), fromY * (1 - ease) - fromY * bounce);
    if (t < 1 && !dragging) requestAnimationFrame(frame);
    else if (!dragging) drawString(0, 0);
  }
  requestAnimationFrame(frame);
}

// keyboard support
stringHandle.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    toggleLamp();
  }
});

/* ---------- fireflies ---------- */
function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function createFireflies(count) {
  for (let i = 0; i < count; i++) {
    const fly = document.createElement("div");
    fly.className = "firefly";
    const size = rand(2, 5);
    fly.style.width = `${size}px`;
    fly.style.height = `${size}px`;
    fly.style.left = `${rand(0, 100)}%`;
    fly.style.top = `${rand(0, 100)}%`;
    fly.style.setProperty("--duration", `${rand(8, 16)}s`);
    fly.style.setProperty("--delay", `${rand(-10, 0)}s`);
    for (let p = 1; p <= 5; p++) {
      fly.style.setProperty(`--x${p}`, `${rand(-80, 80)}px`);
      fly.style.setProperty(`--y${p}`, `${rand(-80, 80)}px`);
    }
    firefliesBox.appendChild(fly);
  }
}

createFireflies(25);
/* ---------- fade sections in as you scroll to them ---------- */
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll(".fade").forEach((el) => fadeObserver.observe(el));

/* ---------- opening: push the door, then a thought in the dark ---------- */
const doorIntro = document.getElementById("doorIntro");
const thoughts = document.querySelectorAll("#thoughts p");

function showThoughts() {
  thoughts.forEach((line, i) => setTimeout(() => line.classList.add("show"), 400 + i * 1500));
  // after the last line, point at the lamp string
  setTimeout(() => document.body.classList.add("ready"), 400 + thoughts.length * 1500);
}

function playIntro() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let finished = false;

  // "Skip intro": no door, no thoughts in the dark, straight to the lamp on at night
  function skip() {
    if (finished || doorIntro.classList.contains("turn")) return;
    finished = true;
    skipBtn.remove();
    document.removeEventListener("keydown", onEsc);
    doorIntro.classList.add("gone");
    setTimeout(() => doorIntro.remove(), 700);
    setMode("night");
  }

  function onEsc(e) {
    if (e.key === "Escape") skip();
  }

  skipBtn.addEventListener("click", skip);
  document.addEventListener("keydown", onEsc);

  function finish() {
    if (finished) return;
    finished = true;
    doorIntro.classList.add("gone");
    setTimeout(() => doorIntro.remove(), 700);
    showThoughts();
  }

  // the visitor pushes the door themselves: click it (or press Enter / Space)
  function push() {
    if (finished || doorIntro.classList.contains("turn")) return;
    // the door is opening, so there's nothing left to skip
    skipBtn.remove();
    document.removeEventListener("keydown", onEsc);
    if (reduceMotion) {
      finish();
      return;
    }
    doorIntro.classList.add("turn");                          // press the handle
    setTimeout(() => doorIntro.classList.add("open"), 300);   // the door swings in
    setTimeout(() => doorIntro.classList.add("enter"), 1300); // walk through it
    setTimeout(finish, 2200);
  }

  doorIntro.addEventListener("click", push);
  doorIntro.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      push();
    }
  });
  doorIntro.focus();
}

/* ---------- where to start ---------- */
const skipBtn = document.getElementById("skipIntro");
const savedMode = sessionStorage.getItem("mode");
const startTarget = location.hash && document.querySelector(location.hash);

function setModeInstantly(next) {
  // no fade-in animations when coming back to a page
  document.body.classList.add("no-anim");
  setMode(next);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.body.classList.remove("no-anim"))
  );
}

if (savedMode === "night" || savedMode === "day") {
  // coming back from About / Projects: keep the same mood, skip the door
  doorIntro.remove();
  skipBtn.remove();
  setModeInstantly(savedMode);
} else if (startTarget && startTarget.closest(".page")) {
  // arriving with a link like index.html#projects: skip the door, turn the lamp on
  doorIntro.remove();
  skipBtn.remove();
  setModeInstantly("night");
} else {
  playIntro();
}

if (startTarget && startTarget.closest(".page")) {
  // wait one frame so the page is visible before scrolling to the section
  requestAnimationFrame(() => startTarget.scrollIntoView());
}

/* ---------- nav bar: highlight the section you're looking at ---------- */
const navLinks = document.querySelectorAll(".nav-links a[data-section]");
const spyObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === entry.target.id);
      });
    });
  },
  { rootMargin: "-45% 0px -45% 0px" } // counts as "current" when it crosses the middle of the screen
);
navLinks.forEach((link) => {
  const section = document.getElementById(link.dataset.section);
  if (section) spyObserver.observe(section);
});

/* ---------- photos and videos covering the wall behind the lamp ----------
   Every picture in media/wall/ hangs here, scattered over the whole wall,
   a little overlapping. Each line: file name, its real width + height (only the shape
   matters), and video: true for videos. To add one, make the small copy
   (NAME_sm.jpg, or NAME.mp4 + NAME_poster_sm.jpg for a video) and add a line. */
const WALL_ITEMS = [
  { file: "1736225289490", w: 2412, h: 3232 },
  { file: "1738107946112", w: 2815, h: 3000 },
  { file: "1779941583891", w: 960, h: 1280, video: true },
  { file: "1781328383475", w: 960, h: 1280, video: true },
  { file: "19", w: 1948, h: 2592 },
  { file: "20241130_202836", w: 3024, h: 4032 },
  { file: "20250117_094031", w: 3024, h: 4032 },
  { file: "20250430_210111", w: 3024, h: 4032 },
  { file: "20250714_174956", w: 3024, h: 3137 },
  { file: "20250720_174325", w: 2640, h: 1980 },
  { file: "20250721_124101", w: 2640, h: 1980 },
  { file: "20250913_145133", w: 4032, h: 3024 },
  { file: "20251031_201751", w: 1980, h: 2640 },
  { file: "20251104_131719", w: 4032, h: 3024 },
  { file: "20251117_212202_1", w: 654, h: 368, video: true },
  { file: "20251217_140138", w: 1920, h: 1080, video: true },
  { file: "20260116_134301", w: 4032, h: 3024 },
  { file: "20260117_003502", w: 3024, h: 4032 },
  { file: "20260118_092532", w: 4032, h: 3024 },
  { file: "20260612_144700", w: 2160, h: 2880 },
  { file: "20260906_155242", w: 1405, h: 1980 },
  { file: "20261031_164614", w: 1980, h: 2640 },
  { file: "MEITU_20250907_123258001", w: 2313, h: 3264 },
  { file: "MEITU_20251108_002420580", w: 2448, h: 3016 },
  { file: "MEITU_20260102_022251867", w: 2469, h: 2469 },
  { file: "MEITU_20260403_160719688", w: 2262, h: 3264 },
  { file: "MTXX_MH20250315_211013655", w: 2448, h: 3264 },
  { file: "fox_window", w: 2480, h: 3500 },
  { file: "mmexport1733437153029", w: 4032, h: 3024 },
  { file: "mmexport1759640224061", w: 1728, h: 2304 },
  { file: "mmexport1762971049974", w: 1280, h: 960 },
  { file: "mmexport1763870430844", w: 1280, h: 720, video: true },
  { file: "mmexport1777235499317", w: 3024, h: 2107 },
  { file: "power", w: 1780, h: 2392 },
  { file: "retouch_20241205231535", w: 2448, h: 3264 },
  { file: "test2", w: 2480, h: 2480 },
  { file: "wx_camera_1767235932103", w: 1080, h: 1920 },
  { file: "wx_camera_1784460615381", w: 1920, h: 1080 },
];

const photoWall = document.getElementById("photoWall");
const lampGlow = document.querySelector(".lamp-glow");
const lampBase = document.querySelector(".lamp-base");
const WALL_TOP = 72; // just under the nav bar

// a random generator that gives the same numbers every time,
// so the wall looks scattered but doesn't reshuffle on every visit
function seededRandom(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// make the frames once (shuffled), then position them to fit the screen
const shuffle = seededRandom(7);
const wallOrder = WALL_ITEMS
  .map((item) => ({ item, key: shuffle() }))
  .sort((a, b) => a.key - b.key)
  .map(({ item }) => item);

// hand-picked swaps after the shuffle: each pair trades places, everything else stays put
const SWAPS = [
  ["20251217_140138", "mmexport1762971049974"],
  ["retouch_20241205231535", "20260612_144700"],
  ["20250721_124101", "20260116_134301"],
  ["MEITU_20250907_123258001", "20250117_094031"],
  ["20250721_124101", "20250720_174325"],
];
SWAPS.forEach(([a, b]) => {
  const i = wallOrder.findIndex((item) => item.file === a);
  const j = wallOrder.findIndex((item) => item.file === b);
  if (i >= 0 && j >= 0) [wallOrder[i], wallOrder[j]] = [wallOrder[j], wallOrder[i]];
});

const wallFrames = wallOrder
  .map((item) => {
    const frame = document.createElement("div");
    frame.className = "hang";
    let media;
    if (item.video) {
      media = document.createElement("video");
      media.src = `media/wall/${item.file}.mp4`;
      media.poster = `media/wall/${item.file}_poster_sm.jpg`;
      media.muted = true;
      media.loop = true;
      media.playsInline = true;
      // paused by default (a blurred video redraws every frame, which made the page lag);
      // it only loads and plays while the mouse is on it
      media.preload = "none";
      const video = media;
      frame.addEventListener("mouseenter", () => video.play().catch(() => {}));
      frame.addEventListener("mouseleave", () => video.pause());
    } else {
      media = document.createElement("img");
      media.src = `media/wall/${item.file}_sm.jpg`;
      media.alt = "";
      media.draggable = false; // grabbing near the lamp string mustn't drag a picture
      media.decoding = "async";
    }
    media.width = item.w;
    media.height = item.h;
    frame.appendChild(media);
    photoWall.appendChild(frame);
    return { frame, item };
  });

function layoutWall() {
  const roomBox = room.getBoundingClientRect();
  const width = roomBox.width;
  // the wall ends at the desk (a little lower is fine: the desk covers it)
  const deskY = lampBase.getBoundingClientRect().bottom - roomBox.top;
  const height = Math.max(200, deskY + 20 - WALL_TOP);

  // a loose grid with about one picture per cell
  const n = wallFrames.length;
  const cols = Math.max(3, Math.round(Math.sqrt((n * width) / height)));
  const rows = Math.ceil(n / cols);
  const cellW = width / cols;
  const cellH = height / rows;

  // where the bulb is, for the night lighting
  const glow = lampGlow.getBoundingClientRect();
  const bulbX = glow.left + glow.width / 2 - roomBox.left;
  const bulbY = glow.top + glow.height / 2 - roomBox.top;

  const rand = seededRandom(42);
  wallFrames.forEach(({ frame, item }, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const ratio = item.h / item.w;

    // a bit bigger than its cell so neighbours overlap; tall ones are kept from getting too tall
    let size = cellW * (0.85 + rand() * 0.35);
    const maxH = cellH * 1.35;
    if (size * ratio + 24 > maxH) size = (maxH - 24) / ratio;
    const frameH = size * ratio + 24;

    // rows lean a quarter cell left / right so the pictures don't line up in columns
    const shift = (row % 2 ? 0.25 : -0.25) * cellW;
    const x = col * cellW + shift + (cellW - size) / 2 + (rand() - 0.5) * cellW * 0.4;
    const y = WALL_TOP + row * cellH + (cellH - frameH) / 2 + (rand() - 0.5) * cellH * 0.4;

    frame.style.width = `${size}px`;
    frame.style.left = `${x}px`;
    frame.style.top = `${y}px`;
    frame.style.zIndex = Math.floor(rand() * n);
    frame.style.setProperty("--tilt", `${((rand() - 0.5) * 14).toFixed(1)}deg`);

    // at night, pictures further from the bulb get less light
    const dist = Math.hypot(x + size / 2 - bulbX, y + frameH / 2 - bulbY);
    frame.style.setProperty("--lit", Math.max(0.3, Math.min(0.95, 1.1 - dist / (width * 0.6))).toFixed(2));
  });
}

layoutWall();
window.addEventListener("resize", layoutWall);

/* ---------- how deep the desk is ----------
   the desk (.lamp-base::before) keeps its colour down to the bottom of the room and then
   fades into the page; CSS needs that distance in the lamp's own (unscaled) px */
function measureDesk() {
  const roomBottom = room.getBoundingClientRect().bottom;
  // the desk starts 2px above the base's outer bottom (inside its 2px bottom border)
  const deskTop = lampBase.getBoundingClientRect().bottom - 2 * getScale();
  const depth = Math.max(0, (roomBottom - deskTop) / getScale());
  lampContainer.style.setProperty("--desk-depth", depth.toFixed(1) + "px");
}
measureDesk();
window.addEventListener("resize", measureDesk);
window.addEventListener("load", measureDesk);

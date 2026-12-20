/* =========================================================
   PHOTO WALL (about.html)
   ---------------------------------------------------------
   One line per picture, in the order they go on the wall.
   - file:    name in media/wall/ without the ending. Photos have two copies:
              NAME.jpg (small, on the wall) and NAME_lg.jpg (big, when you click it).
              Videos have NAME.mp4 and NAME_poster.jpg (the first frame).
   - w, h:    the picture's size, so the wall doesn't jump around while loading.
   - caption: optional, written on the bottom of the polaroid, e.g. caption: "Lake Ontario"
   - sound:   videos with sound play it when opened big (on the wall they're always muted).
   - group:   which section of about.html it hangs in: drawing, birding, crafts, ce or places
              (the same as its folder in media/photos/). Each section has a
              <div class="wall" data-group="..."> waiting for its pictures.
   To add a picture: make the copies with the same names (ask me, or use any image tool),
   then add a line here.
   ========================================================= */
const WALL = [
  { type: "photo", file: "1738107946112", w: 2815, h: 3000, caption: "", group: "drawing" },
  { type: "photo", file: "20251031_201751", w: 1980, h: 2640, caption: "", group: "places" },
  { type: "video", file: "20251217_140138", w: 1920, h: 1080, sound: true, caption: "", group: "ce" },
  { type: "photo", file: "mmexport1762971049974", w: 1280, h: 960, caption: "", group: "places" },
  { type: "photo", file: "20250117_094031", w: 3024, h: 4032, caption: "", group: "drawing" },
  { type: "photo", file: "MEITU_20260102_022251867", w: 2469, h: 2469, caption: "", group: "crafts" },
  { type: "photo", file: "20250720_174325", w: 2640, h: 1980, caption: "", group: "places" },
  { type: "video", file: "1781328383475", w: 810, h: 1080, caption: "", group: "drawing" },
  { type: "photo", file: "20260118_092532", w: 4032, h: 3024, caption: "", group: "ce" },
  { type: "photo", file: "mmexport1733437153029", w: 3024, h: 4032, caption: "", group: "birding" },
  { type: "photo", file: "fox_window", w: 2480, h: 3500, caption: "", group: "drawing" },
  { type: "photo", file: "20260906_155242", w: 1405, h: 1980, caption: "", group: "places" },
  { type: "photo", file: "wx_camera_1784460615381", w: 1920, h: 1080, caption: "", group: "places" },
  { type: "photo", file: "1736225289490", w: 2412, h: 3232, caption: "", group: "drawing" },
  { type: "photo", file: "20251104_131719", w: 4032, h: 3024, caption: "", group: "ce" },
  { type: "photo", file: "MEITU_20250907_123258001", w: 2313, h: 3264, caption: "", group: "drawing" },
  { type: "photo", file: "20250721_124101", w: 2640, h: 1980, caption: "", group: "places" },
  { type: "photo", file: "20260612_144700", w: 2160, h: 2880, caption: "", group: "places" },
  { type: "video", file: "1779941583891", w: 810, h: 1080, caption: "", group: "drawing" },
  { type: "video", file: "mmexport1763870430844", w: 1080, h: 608, sound: true, caption: "", group: "ce" },
  { type: "photo", file: "MTXX_MH20250315_211013655", w: 2448, h: 3264, caption: "", group: "crafts" },
  { type: "photo", file: "power", w: 1780, h: 2392, caption: "", group: "drawing" },
  { type: "photo", file: "20261031_164614", w: 1980, h: 2640, caption: "", group: "places" },
  { type: "photo", file: "20250714_174956", w: 3024, h: 3137, caption: "", group: "birding" },
  { type: "photo", file: "19", w: 1948, h: 2592, caption: "", group: "drawing" },
  { type: "photo", file: "wx_camera_1767235932103", w: 1080, h: 1920, caption: "", group: "crafts" },
  { type: "photo", file: "retouch_20241205231535", w: 2448, h: 3264, caption: "", group: "places" },
  { type: "photo", file: "MEITU_20251108_002420580", w: 2448, h: 3016, caption: "", group: "drawing" },
  { type: "video", file: "20251117_212202_1", w: 654, h: 368, caption: "", group: "ce" },
  { type: "photo", file: "20250913_145133", w: 4032, h: 3024, caption: "", group: "birding" },
  { type: "photo", file: "test2", w: 2480, h: 2480, caption: "", group: "drawing" },
  { type: "photo", file: "20260117_003502", w: 3024, h: 4032, caption: "", group: "ce" },
  { type: "photo", file: "mmexport1759640224061", w: 1728, h: 2304, caption: "", group: "places" },
  { type: "photo", file: "20241130_202836", w: 3024, h: 4032, caption: "", group: "places" },
  { type: "photo", file: "MEITU_20260403_160719688", w: 2262, h: 3264, caption: "", group: "drawing" },
  { type: "photo", file: "mmexport1777235499317", w: 3024, h: 2107, caption: "", group: "birding" },
  { type: "photo", file: "20250430_210111", w: 3024, h: 4032, caption: "", group: "drawing" },
  { type: "photo", file: "20260116_134301", w: 4032, h: 3024, caption: "", group: "places" },
];

const walls = document.querySelectorAll(".wall[data-group]");
const box = document.getElementById("lightbox");
const boxStage = box.querySelector(".lb-stage");
const boxCaption = box.querySelector(".lb-caption");
const DIR = "media/wall/";

/* ---------- build the polaroids ---------- */
// a fixed, gentle tilt pattern so it looks hand-pinned but never messy
const TILTS = [-2.5, 1.8, -1, 2.6, -1.8, 0.8, 2, -2.8, 1.2, -0.6, 2.4, -1.4];

const countInGroup = {}; // so each wall starts its tilt + tape pattern from the beginning

WALL.forEach((item) => {
  const wall = document.querySelector(`.wall[data-group="${item.group}"]`);
  if (!wall) return; // no section for this group yet
  const i = (countInGroup[item.group] = (countInGroup[item.group] ?? -1) + 1);

  const card = document.createElement("button");
  card.type = "button";
  card.className = "polaroid" + (i % 3 === 0 ? " taped" : "");
  card.style.setProperty("--tilt", `${TILTS[i % TILTS.length]}deg`);
  card.setAttribute("aria-label", item.caption || (item.type === "video" ? "Open video" : "Open photo"));

  let media;
  if (item.type === "video") {
    media = document.createElement("video");
    media.src = DIR + item.file + ".mp4";
    media.poster = DIR + item.file + "_poster.jpg";
    media.muted = true;
    media.loop = true;
    media.playsInline = true;
    media.preload = "none";
    card.classList.add("is-video");
  } else {
    media = document.createElement("img");
    media.src = DIR + item.file + ".jpg";
    media.alt = item.caption || "";
    media.loading = "lazy";
    media.decoding = "async";
  }
  media.width = item.w;
  media.height = item.h;
  card.appendChild(media);

  const cap = document.createElement("span");
  cap.className = "cap";
  cap.textContent = item.caption;
  card.appendChild(cap);

  card.addEventListener("click", () => openBox(item));
  wall.appendChild(card);
});

/* ---------- videos only play while you can see them ---------- */
const videoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const v = entry.target;
      if (entry.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
  },
  { threshold: 0.25 }
);
walls.forEach((wall) => wall.querySelectorAll("video").forEach((v) => videoObserver.observe(v)));

/* ---------- click a polaroid: see it big ---------- */
function openBox(item) {
  let media;
  if (item.type === "video") {
    media = document.createElement("video");
    media.src = DIR + item.file + ".mp4";
    media.poster = DIR + item.file + "_poster.jpg";
    media.autoplay = true;
    media.loop = true;
    media.playsInline = true;
    media.controls = !!item.sound;
    media.muted = !item.sound;
  } else {
    media = document.createElement("img");
    media.src = DIR + item.file + "_lg.jpg";
    media.alt = item.caption || "";
  }
  showInBox(media, item.caption);
}

// shows any picture or video big; shelf.js uses it too
function showInBox(media, caption) {
  boxStage.innerHTML = "";
  boxStage.appendChild(media);
  boxCaption.textContent = caption || "";
  box.hidden = false;
  document.body.classList.add("locked");
  requestAnimationFrame(() => box.classList.add("show"));
}

function closeBox() {
  box.classList.remove("show");
  document.body.classList.remove("locked");
  setTimeout(() => {
    box.hidden = true;
    boxStage.innerHTML = ""; // stops a playing video
  }, 250);
}

box.addEventListener("click", (e) => {
  // clicking the picture itself (e.g. video controls) doesn't close it
  if (e.target.closest(".lb-stage video")) return;
  closeBox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !box.hidden) closeBox();
});

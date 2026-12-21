/* =========================================================
   SHELF (about.html)
   Two shelves of anime & manga: most books show their spine, a few stand face-out like
   a bookshop's favourites. Click one and it comes off the shelf, turns and opens big.
   A laptop stands at the end of the second shelf: click it to see the games I play.
   ---------------------------------------------------------
   One line per book, shelf by shelf, left to right.
   - file:   name in media/shelf/anime/ without ".jpg". Each cover has two copies:
             NAME.jpg (small) and NAME_lg.jpg (big). The originals are in media/photos/anime.
   - title:  written on the spine, and shown when the book is taken out.
   - color:  the spine's colour (picked from the cover).
   - face:   true = stands face-out, showing its cover.
   - pos:    which part of a wide cover to show on the book, e.g. "left" (default: the middle).
   - inside: optional, a picture inside the book (like a two-page colour spread): name in
             media/shelf/inside/ without "_lg.jpg". The book opens to show it.
             (A book with no inside picture but a wide cover opens to show the whole cover.)
   To add a book: put the original in media/photos/anime (an inside picture in
   media/photos/anime/inside, with the same name), make the copies
   (ask me), then add a line here.
   ========================================================= */
const SHELVES = [
  [
    { file: "the-fragrant-flower-blooms-with-dignity", title: "The Fragrant Flower Blooms With Dignity", color: "#299ce0" },
    { file: "in-spectre", title: "In/Spectre", color: "#673a79" },
    { file: "the-apothecary-diaries", title: "The Apothecary Diaries", color: "#8a4c3e" },
    { file: "toilet-bound-hanako-kun", title: "Toilet-bound Hanako-kun", color: "#ba644a", face: true, inside: "toilet-bound-hanako-kun" },
    { file: "cosmic-princess-kaguya", title: "Cosmic Princess Kaguya!", color: "#b15c44" },
    { file: "your-name", title: "Your Name.", color: "#1b7daf" },
    { file: "the-legend-of-hei", title: "The Legend of Hei", color: "#427fac" },
    { file: "fox-spirit-matchmaker", title: "Fox Spirit Matchmaker", color: "#a64a38" },
    { file: "fei-ren-zai", title: "Fei Ren Zai", color: "#3593d4" },
    { file: "that-time-i-got-blackmailed-by-the-class-s-green-tea", title: "That Time I Got Blackmailed by the Class's Green Tea", color: "#ca3f64" },
    { file: "my-girlfriend-is-a-gamer", title: "My Girlfriend Is a Gamer!!", color: "#d33660" },
    { file: "jujutsu-kaisen", title: "Jujutsu Kaisen", color: "#63252d", face: true, inside: "jujutsu-kaisen" },
    { file: "cat-s-tea", title: "Cat's Tea", color: "#3d4b7e" },
    { file: "yuruyuri", title: "YuruYuri", color: "#b55464" },
    { file: "summer-time-rendering", title: "Summer Time Rendering", color: "#1f5bab" },
    { file: "seraph-of-the-end", title: "Seraph of the End", color: "#cd973c" },
  ],
  [
    { file: "my-little-monster", title: "My Little Monster", color: "#9c6345" },
    { file: "soulmate-adventure", title: "Soulmate Adventure", color: "#9e654c" },
    { file: "chainsaw-man", title: "Chainsaw Man", color: "#2a3d5f", face: true, inside: "chainsaw-man" },
    { file: "one-hundred-thousand-bad-jokes", title: "One Hundred Thousand Bad Jokes", color: "#634130" },
    { file: "attack-on-titan", title: "Attack on Titan", color: "#7a3f21" },
    { file: "bocchi-the-rock", title: "Bocchi the Rock!", color: "#8e5a45" },
    { file: "death-note", title: "Death Note", color: "#203b46" },
    { file: "naruto", title: "Naruto", color: "#3195d9", face: true, inside: "naruto" },
    { file: "re-zero-starting-life-in-another-world", title: "Re:ZERO − Starting Life in Another World", color: "#8e3340" },
    { file: "fx-fighter-kurumi-chan", title: "FX Fighter Kurumi-chan", color: "#d03967" },
  ],
];

// PC games (media/shelf/games). { series: true } is the Rusty Lake pile: click it to see them all.
const STEAM = [
  { file: "overcooked", title: "Overcooked" },
  { file: "it-takes-two", title: "It Takes Two" },
  { file: "undertale", title: "Undertale" },
  { series: true, title: "Rusty Lake series" },
  { file: "phoenix-wright-ace-attorney-trilogy", title: "Phoenix Wright: Ace Attorney Trilogy" },
  { file: "stardew-valley", title: "Stardew Valley" },
  { file: "machinarium", title: "Machinarium" },
];

// the Rusty Lake pile (media/shelf/rusty-lake)
const RUSTY_LAKE = [
  { file: "cube-escape-collection", title: "Cube Escape Collection" },
  { file: "rusty-lake-hotel", title: "Rusty Lake Hotel" },
  { file: "rusty-lake-roots", title: "Rusty Lake: Roots" },
  { file: "cube-escape-paradox", title: "Cube Escape: Paradox" },
  { file: "rusty-lake-paradise", title: "Rusty Lake Paradise" },
  { file: "the-white-door", title: "The White Door" },
  { file: "samsara-room", title: "Samsara Room" },
  { file: "the-past-within", title: "The Past Within" },
  { file: "underground-blossom", title: "Underground Blossom" },
];

// phone games (media/shelf/mobile): square app icons
const MOBILE = [
  { file: "identity-v", title: "Identity V" },
  { file: "reverse-1999", title: "Reverse: 1999" },
];

const SHELF_DIR = "media/shelf/";

function coverImg(folder, item, big) {
  const img = document.createElement("img");
  img.src = `${SHELF_DIR}${folder}/${item.file}${big ? "_lg" : ""}.jpg`;
  img.alt = big ? item.title : "";
  img.loading = "lazy";
  img.decoding = "async";
  if (item.pos) img.style.objectPosition = `${item.pos} center`;
  return img;
}

/* ---------- the books on the shelves ---------- */
const shelfEls = document.querySelectorAll(".bookcase .shelf");
const laptopSlot = document.querySelector(".laptop-slot");

// a small, steady "random" number for each book (0–1), so spine heights vary but never change between visits
function wobble(text) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.codePointAt(0)) % 997;
  return h / 997;
}

// dark ink on light spines, light ink on dark ones
function inkFor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? "#1d1712" : "#fbf6ee";
}

// how many columns of text a title needs on a spine, so long titles get a thicker book
function spineLines(title) {
  return Math.ceil(title.length / 24);
}

// the spine's face: colour, two bands, and the title written down it
function spineFace(item) {
  const face = document.createElement("span");
  face.className = "spine";
  face.style.setProperty("--c", item.color);
  face.style.setProperty("--ink", inkFor(item.color));
  const text = document.createElement("span");
  text.className = "spine-title";
  text.textContent = item.title;
  face.appendChild(text);
  return face;
}

SHELVES.forEach((list, i) => {
  const shelf = shelfEls[i];
  list.forEach((item) => {
    const book = document.createElement("button");
    book.type = "button";
    book.setAttribute("aria-label", item.title);

    if (item.face) {
      book.className = "book face-out";
      book.appendChild(coverImg("anime", item));
      const label = document.createElement("span");
      label.className = "book-title";
      label.textContent = item.title;
      book.appendChild(label);
    } else {
      book.className = "book spine-out";
      book.style.setProperty("--sw", 22 + 13 * spineLines(item.title) + Math.round(wobble(item.file) * 6));
      book.style.setProperty("--hf", (0.86 + wobble(item.title) * 0.14).toFixed(3));
      book.appendChild(spineFace(item));
    }

    book.addEventListener("click", () => takeOut(book, item));
    // the second shelf's books go before the laptop
    shelf.insertBefore(book, shelf.contains(laptopSlot) ? laptopSlot : null);
  });
});

/* ---------- taking a book off the shelf ----------
   A 3D book (cover, back, spine, page edges) is built at the size it opens at, in the middle
   of the screen. It starts shrunk and turned so it sits exactly over the book on the shelf
   (spine towards you, or cover towards you for a face-out one), slides out towards you,
   then turns to show its cover as it grows into the middle. If it has a picture inside (or its
   cover is a wide one, like a two-page colour spread), the book then opens to show it. Putting it back plays all that backwards. */
const bookView = document.getElementById("bookView");
const stage = bookView.querySelector(".book-stage");
const viewTitle = bookView.querySelector(".book-view-title");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let taken = null; // { el, anim } while a book is out

function takeOut(el, item) {
  if (taken) return;
  const rect = el.getBoundingClientRect();
  const faceOut = el.classList.contains("face-out");

  // the size it opens at: as tall as the window comfortably allows, book-shaped
  const H = Math.min(window.innerHeight * 0.7, 620);
  const W = H * 0.69;
  const s = rect.height / H;                        // how small it is on the shelf, compared to that
  const D = faceOut ? W * 0.16 : rect.width / s;    // thickness: a spine-out book is exactly as thick as its spine

  const book = document.createElement("div");
  book.className = "book3d";
  book.style.cssText = `--w:${W}px; --h:${H}px; --d:${D}px; --c:${item.color}`;

  const front = document.createElement("div");
  front.className = "side front";
  const img = coverImg("anime", item, true);
  img.loading = "eager";
  // the picture inside: its own one, or else the cover itself (which opens only if it's wide)
  let inside = img;
  if (item.inside) {
    inside = new Image();
    inside.src = `${SHELF_DIR}inside/${item.inside}_lg.jpg`;
    inside.alt = item.title;
  }
  front.appendChild(img);

  const spine = spineFace(item);
  spine.classList.add("side", "spine-side");
  // the shelf's spine text, scaled up by as much as the book will grow
  spine.style.fontSize = `${parseFloat(getComputedStyle(el.querySelector(".spine-title") || el).fontSize) / s}px`;

  ["back", "pages", "top", "bottom"].forEach((name) => {
    const side = document.createElement("div");
    side.className = `side ${name}`;
    book.appendChild(side);
  });
  book.append(front, spine);

  // the flight off the shelf moves this wrapper; the book inside it is then free to open
  const move = document.createElement("div");
  move.className = "book-move";
  move.appendChild(book);
  stage.innerHTML = "";
  stage.appendChild(move);
  viewTitle.textContent = item.title;
  bookView.hidden = false;
  document.body.classList.add("locked");

  // where it is now, from where it will end up (the middle of the stage)
  const mid = stage.getBoundingClientRect();
  const dx = rect.left + rect.width / 2 - (mid.left + mid.width / 2);
  const dy = rect.top + rect.height / 2 - (mid.top + mid.height / 2);

  const turn = faceOut ? 0 : 90;

  // On the shelf it is off to one side of the middle, and the stage has perspective: seen from the
  // middle, a book turned 90° there would look a little turned from the side (and a bit big, being
  // nearer). So while it is at the shelf, the stage looks at it from straight in front of it, and
  // only moves its eye back to the middle as the book comes out; and the book is shrunk by just as
  // much as being nearer makes it bigger (scale3d, so its depth shrinks too, not only its width and
  // height). Then it looks exactly like the flat book on the shelf.
  const P = parseFloat(getComputedStyle(stage).perspective) || 1800;
  const k = (P - (faceOut ? D / 2 : W / 2) * s) / P;
  const eye = (x, y) => `${mid.width / 2 + x}px ${mid.height / 2 + y}px`;
  const lift = rect.height * 0.04;

  const frames = [
    { transform: `translate(${dx}px, ${dy}px) scale3d(${s * k}, ${s * k}, ${s * k}) rotateY(${turn}deg)` },
    // slides out towards you, a little bigger, still facing the same way
    { transform: `translate(${dx}px, ${dy + lift}px) scale3d(${s * 1.18 * k}, ${s * 1.18 * k}, ${s * 1.18 * k}) rotateY(${turn}deg)`, offset: 0.28 },
    { transform: "translate(0px, 0px) scale3d(1, 1, 1) rotateY(0deg)" },
  ];
  const eyeFrames = [
    { perspectiveOrigin: eye(dx, dy) },
    { perspectiveOrigin: eye(dx, dy + lift), offset: 0.28 },
    { perspectiveOrigin: eye(0, 0) },
  ];
  const flight = {
    duration: calm.matches ? 1 : 900,
    easing: "cubic-bezier(0.45, 0.05, 0.2, 1)",
    fill: "both",
  };
  const anim = move.animate(frames, flight);
  const eyeAnim = stage.animate(eyeFrames, flight);

  el.classList.add("away"); // a gap on the shelf where it was
  bookView.classList.add("show");
  const now = { el, anim, eyeAnim };
  taken = now;

  // with a picture inside (or a wide cover, like a two-page colour spread), the book opens to show it:
  // it starts opening while it is still settling into the middle, so the two run on as one movement
  const settling = new Promise((done) => setTimeout(done, calm.matches ? 0 : 560));
  Promise.all([settling, inside.decode().catch(() => {})]).then(() => {
    const opens = item.inside ? inside.naturalWidth > 0 : img.naturalWidth > img.naturalHeight * 1.05;
    if (taken === now && !now.closing && opens) {
      openUp(now, book, img, inside, W, H, D);
    }
  });
}

/* Opening the book: a flat copy of its cover and first page goes onto the 3D book's front
   (it moves with the book, so this can start while the book is still flying in).
   The cover is a leaf hinged on the spine: it swings over to the left, and its inside is the
   left half of the picture; the page under it is the right half. The book slides right by half
   its width as it opens, so the open spread ends up in the middle. */
function opener(cls) {
  const el = document.createElement("div");
  el.className = cls;
  return el;
}

function openUp(now, book, img, inside, W, H, D) {
  // the whole picture is printed across both pages (2W × H), as big as fits inside a paper margin,
  // so nothing is cut off; whatever's left around it is the paper
  const r = inside.naturalWidth / inside.naturalHeight;
  const margin = H * 0.05;
  const fit = Math.min((2 * W - 2 * margin) / r, H - 2 * margin);
  const bh = fit;
  const bw = fit * r;
  const x0 = (2 * W - bw) / 2; // where the picture starts, across both pages
  const y0 = (H - bh) / 2;
  const half = (x) => `#f4eee1 url("${inside.src}") ${x0 - x}px ${y0}px / ${bw}px ${bh}px no-repeat`;

  const open = opener("open-book");
  open.style.width = `${W}px`;
  open.style.height = `${H}px`;
  const right = opener("sheet right-page");
  right.style.background = half(W);
  const leaf = opener("leaf");
  const cover = opener("leaf-front");
  cover.appendChild(img.cloneNode());
  const leftPage = opener("sheet leaf-back");
  leftPage.style.background = half(0);
  leaf.append(cover, leftPage);
  open.append(right, leaf);
  // just in front of the cover it copies, which hides while the copy is there
  open.style.transform = `translateZ(${D / 2 + 0.5}px)`;
  book.appendChild(open);
  const front = book.querySelector(".front");
  front.style.visibility = "hidden";

  // open, the two pages are 2W wide: on a narrow screen it gets smaller as it opens
  const shrink = Math.min(1, (window.innerWidth * 0.94) / (2 * W));
  const timing = { duration: calm.matches ? 1 : 1100, easing: "cubic-bezier(0.3, 0, 0.25, 1)", fill: "both" };
  const anims = [
    book.animate([
      { transform: "scale(1) translateX(0px)" },
      { transform: `scale(${shrink}) translateX(${W / 2}px)` },
    ], timing),
    // the shadow under the open pages comes in gently, rather than all at once
    right.animate([{ boxShadow: "0 30px 60px rgba(0,0,0,0)" }, { boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }], timing),
    // 1px in front of the page under it, so the two never fight over which one shows
    leaf.animate([{ transform: "translateZ(1px) rotateY(0deg)" }, { transform: "translateZ(1px) rotateY(-180deg)" }], timing),
  ];
  now.opened = { el: open, anims, front };
}

function putBack() {
  if (!taken || taken.closing) return;
  taken.closing = true;
  const { el, anim, eyeAnim, opened } = taken;
  bookView.classList.remove("show");

  // the book goes back onto the shelf...
  const shelve = () => {
    anim.reverse();
    eyeAnim.reverse();
    anim.onfinish = () => {
      eyeAnim.cancel();
      if (opened) opened.anims.forEach((a) => a.cancel());
      el.classList.remove("away");
      bookView.hidden = true;
      stage.innerHTML = "";
      document.body.classList.remove("locked");
      el.focus({ preventScroll: true });
      taken = null;
    };
  };

  // ...if it was open, it closes first, and sets off back while it is still closing
  if (opened) {
    opened.anims.forEach((a) => a.reverse());
    const left = calm.matches ? 0 : opened.anims[0].currentTime; // reversing: time until it's shut
    opened.anims[0].onfinish = () => {
      opened.front.style.visibility = "";
      opened.el.remove();
    };
    setTimeout(shelve, Math.max(0, left - 450));
  } else {
    shelve();
  }
}

bookView.addEventListener("click", putBack);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") putBack();
});

/* ---------- the little laptop on the shelf: a preview of the games on its screen ---------- */
const smallLaptop = document.getElementById("shelfLaptop");
const preview = smallLaptop.querySelector(".mini-lib");
STEAM.filter((g) => !g.series).slice(0, 6).forEach((g) => preview.appendChild(coverImg("games", g)));

/* ---------- the big laptop: a game library on its screen ---------- */
const view = document.getElementById("laptopView");
const bigLaptop = view.querySelector(".device");
const library = view.querySelector(".library");
const libTitle = view.querySelector(".lib-title");

function gameTile(folder, item, icon) {
  const tile = document.createElement("figure");
  tile.className = "game" + (icon ? " is-icon" : "");
  tile.appendChild(coverImg(folder, item));
  const cap = document.createElement("figcaption");
  cap.textContent = item.title;
  tile.appendChild(cap);
  return tile;
}

function heading(text, count) {
  const h = document.createElement("h4");
  h.innerHTML = `${text} <span>${count}</span>`;
  return h;
}

function showHome() {
  libTitle.textContent = "My games";
  library.innerHTML = "";

  library.appendChild(heading("PC", STEAM.length - 1 + RUSTY_LAKE.length));
  const grid = document.createElement("div");
  grid.className = "game-grid";
  STEAM.forEach((g) => {
    if (!g.series) return grid.appendChild(gameTile("games", g));

    // the pile: three covers fanned out, click to open
    const pile = document.createElement("button");
    pile.type = "button";
    pile.className = "game pile";
    const stack = document.createElement("span");
    stack.className = "stack";
    RUSTY_LAKE.slice(1, 4).forEach((r) => stack.appendChild(coverImg("rusty-lake", r)));
    pile.appendChild(stack);
    const cap = document.createElement("span");
    cap.className = "cap";
    cap.innerHTML = `${g.title} <span>· ${RUSTY_LAKE.length} games</span>`;
    pile.appendChild(cap);
    pile.addEventListener("click", showRustyLake);
    grid.appendChild(pile);
  });
  library.appendChild(grid);

  library.appendChild(heading("Mobile", MOBILE.length));
  const icons = document.createElement("div");
  icons.className = "game-grid icons";
  MOBILE.forEach((g) => icons.appendChild(gameTile("mobile", g, true)));
  library.appendChild(icons);
  library.scrollTop = 0;
}

function showRustyLake() {
  libTitle.textContent = "My games › Rusty Lake";
  library.innerHTML = "";
  const back = document.createElement("button");
  back.type = "button";
  back.className = "lib-back";
  back.textContent = "← All games";
  back.addEventListener("click", showHome);
  library.appendChild(back);
  library.appendChild(heading("Rusty Lake series", RUSTY_LAKE.length));
  const grid = document.createElement("div");
  grid.className = "game-grid";
  RUSTY_LAKE.forEach((g) => grid.appendChild(gameTile("rusty-lake", g)));
  library.appendChild(grid);
  library.scrollTop = 0;
}

/* ---------- zoom: the big laptop grows out of the little one, and shrinks back into it ---------- */
// the transform that puts the big laptop exactly over the little one
function overSmall() {
  const s = smallLaptop.querySelector(".device").getBoundingClientRect();
  const b = bigLaptop.getBoundingClientRect();
  const scale = s.width / b.width;
  const dx = s.left + s.width / 2 - (b.left + b.width / 2);
  const dy = s.top + s.height / 2 - (b.top + b.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${scale})`;
}

function openLaptop() {
  showHome();
  view.hidden = false;
  document.body.classList.add("locked");
  bigLaptop.style.transition = "none";
  bigLaptop.style.transform = overSmall();
  bigLaptop.getBoundingClientRect(); // apply that before animating away from it
  bigLaptop.style.transition = "";
  bigLaptop.style.transform = "";
  view.classList.add("show");
  smallLaptop.classList.add("away");
  view.querySelector(".lv-close").focus({ preventScroll: true });
}

function closeLaptop() {
  if (view.hidden || !view.classList.contains("show")) return;
  view.classList.remove("show");
  bigLaptop.style.transform = overSmall();
  document.body.classList.remove("locked");
  setTimeout(() => {
    view.hidden = true;
    bigLaptop.style.transform = "";
    smallLaptop.classList.remove("away");
    smallLaptop.focus({ preventScroll: true });
  }, 450);
}

smallLaptop.addEventListener("click", openLaptop);
view.querySelector(".lv-close").addEventListener("click", closeLaptop);
// clicking the dark background around the laptop closes it
// (not "anything outside .device": a button that swaps the screen is gone from the page by then)
view.addEventListener("click", (e) => {
  if (e.target === view) closeLaptop();
});
document.addEventListener("keydown", (e) => {
  // Esc closes the big picture first, if one is open on top
  if (e.key === "Escape" && document.getElementById("lightbox").hidden) closeLaptop();
});

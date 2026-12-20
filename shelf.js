/* =========================================================
   SHELF (about.html)
   Anime & manga covers standing on a bookcase, and a laptop on the bottom shelf:
   click it and it zooms in to show the games I play.
   ---------------------------------------------------------
   One line per cover, in the order they stand on the shelf.
   - file:  name in media/shelf/<folder>/ without ".jpg". Each cover has two copies:
            NAME.jpg (300px wide, on the shelf) and NAME_lg.jpg (big, when you click it).
            The originals are in media/photos/anime and media/photos/games.
   - title: shown when you hover over it and when it opens big.
   To add a cover: put the original in media/photos/..., make the two copies
   (ask me), then add a line here.
   ========================================================= */
const BOOKS = [
  { file: "the-fragrant-flower-blooms-with-dignity", title: "The Fragrant Flower Blooms With Dignity" },
  { file: "in-spectre", title: "In/Spectre" },
  { file: "the-apothecary-diaries", title: "The Apothecary Diaries" },
  { file: "cosmic-princess-kaguya", title: "Cosmic Princess Kaguya!" },
  { file: "your-name", title: "Your Name." },
  { file: "the-legend-of-hei", title: "The Legend of Hei" },
  { file: "fox-spirit-matchmaker", title: "Fox Spirit Matchmaker" },
  { file: "fei-ren-zai", title: "Fei Ren Zai" },
  { file: "that-time-i-got-blackmailed-by-the-class-s-green-tea", title: "That Time I Got Blackmailed by the Class's Green Tea" },
  { file: "my-girlfriend-is-a-gamer", title: "My Girlfriend Is a Gamer!!" },
  { file: "cat-s-tea", title: "Cat's Tea" },
  { file: "yuruyuri", title: "YuruYuri" },
  { file: "summer-time-rendering", title: "Summer Time Rendering" },
  { file: "seraph-of-the-end", title: "Seraph of the End" },
  { file: "my-little-monster", title: "My Little Monster" },
  { file: "soulmate-adventure", title: "Soulmate Adventure" },
  { file: "one-hundred-thousand-bad-jokes", title: "One Hundred Thousand Bad Jokes" },
  { file: "attack-on-titan", title: "Attack on Titan" },
  { file: "bocchi-the-rock", title: "Bocchi the Rock!" },
  { file: "toilet-bound-hanako-kun", title: "Toilet-bound Hanako-kun" },
  { file: "jujutsu-kaisen", title: "Jujutsu Kaisen" },
  { file: "chainsaw-man", title: "Chainsaw Man" },
  { file: "death-note", title: "Death Note" },
  { file: "re-zero-starting-life-in-another-world", title: "Re:ZERO − Starting Life in Another World" },
  { file: "fx-fighter-kurumi-chan", title: "FX Fighter Kurumi-chan" },
  { file: "naruto", title: "Naruto" },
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
  return img;
}

/* ---------- the books ---------- */
const books = document.getElementById("books");
BOOKS.forEach((item) => {
  const book = document.createElement("button");
  book.type = "button";
  book.className = "book";
  book.setAttribute("aria-label", item.title);
  book.appendChild(coverImg("anime", item));

  const label = document.createElement("span");
  label.className = "book-title";
  label.textContent = item.title;
  book.appendChild(label);

  book.addEventListener("click", () => showInBox(coverImg("anime", item, true), item.title));
  books.appendChild(book);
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

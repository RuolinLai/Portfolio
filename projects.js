/* =========================================================
   ✏️ YOUR PROJECTS: edit everything in this list.

   For each project:
   - id:        used in links, e.g. projects.html#timetrace
   - device:    "laptop" for websites / desktop apps, "phone" for Android apps
   - kind:      small label above the name, e.g. "Website" or "Android app"
   - screens:   pictures shown inside the laptop / phone. Visitors can scroll
                each one up and down (long full-page screenshots work great) and
                switch between them with the arrows, the dots, or by swiping.
   - live:      (optional) the address of the real running website.
                If you fill this in, the laptop / phone shows the REAL site:
                visitors can click, scroll and type in it.
   - liveWidth: (optional) how wide the live site's screen is, in pixels,
                before it is shrunk to fit (default 1280 laptop, 390 phone).
   - media:     demo videos and pictures shown when you scroll down.
                { type: "video", src: "...", caption: "..." }
                { type: "image", src: "...", caption: "..." }

   Put the files in the folder named in src, e.g. media/timetrace/screen1.png.
   Until a file exists, a dashed box shows where it will go.

   Text wrapped in <span class="todo">...</span> is a placeholder to replace.
   ========================================================= */
const PROJECTS = [
  {
    id: "timetrace",
    name: "TimeTrace",
    device: "laptop",
    kind: "Desktop app",
    tagline: "See where your time actually goes.",
    description:
      "TimeTrace tracks the time you spend on tasks, reminds you when it's time to focus, " +
      "and turns your sessions into focus stats and charts. It also uses AI analysis to " +
      "help spot patterns in how you work.",
    facts: [
      ["Built with", "Java · JavaFX · Maven"],
      ["Status", "Prototype"],
    ],
    github: "https://github.com/RuolinLai/TimeTrace",
    live: "apps/timetrace/index.html",
    hint: "A web demo of the JavaFX app, with sample data: start a task, then try Mark and Done.",
    screens: ["media/timetrace/menu.png", "media/timetrace/analysis1.png", "media/timetrace/analysis3.png"],
    media: [
      { type: "video", src: "media/timetrace/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/timetrace/menu.png", caption: "Home page: enter a task and how long you expect it to take." },
      { type: "image", src: "media/timetrace/timer.png", caption: "Task timer: a small window with the task name, elapsed time and start time." },
      { type: "image", src: "media/timetrace/task-done.png", caption: "Task done: your focus rate and how the time was split." },
      { type: "image", src: "media/timetrace/analysis1.png", caption: "Daily records: every task from a day, with distracted time and total time." },
      { type: "image", src: "media/timetrace/analysis2.png", caption: "Distracted time: a bar chart showing which task you get distracted on the most." },
      { type: "image", src: "media/timetrace/analysis3.png", caption: "Time distribution: a pie chart of how your time was split across tasks." },
      { type: "image", src: "media/timetrace/ai-chat.png", caption: "AI chat: asks whether the time spent was reasonable and gives advice on focus." },
      { type: "image", src: "media/timetrace/setting.png", caption: "Settings: reminders, sound volume and the Groq API key." },
    ],
  },
  {
    id: "muse",
    name: "Muse",
    device: "laptop",
    kind: "Website · Group project",
    tagline: "Practise dance with your camera, and get live feedback.",
    description:
      "MUSE is a website for practising dance. Pick a dance video, slow it down or mirror it, " +
      "then turn on your camera and follow along: MediaPipe tracks your body in real time and " +
      "gives you a live sync score for timing, alignment and energy. Every session becomes " +
      "progress stats, your dance videos are kept in a gallery, and the Ask MUSE AI coach " +
      "answers questions using your own practice data. " +
      '<span class="todo">Add a sentence about what you worked on in the group.</span>',
    facts: [
      ["Built with", "JavaScript · Node.js · Express · MediaPipe · Firebase"],
      ["AI coach", "Groq API"],
      ["Type", "Group project"],
    ],
    github: "https://github.com/RuolinLai/ExpertGroupProject",
    live: "https://muse-z9jg.onrender.com/general%20files/HTML/index.html",
    screens: ["media/muse/live-pose-mirror.png"],
    media: [
      { type: "video", src: "media/muse/demo.mp4", caption: "A walkthrough of MUSE in action." },
      { type: "image", src: "media/muse/live-pose-mirror.png", caption: "Live Pose Mirror: MediaPipe tracks your body through the camera and scores how well you match the dance video." },
      { type: "image", src: "media/muse/sync-analyzer.jpg", caption: "Synchronization Analyzer: a session score broken down into timing, alignment and energy, with the score over time." },
      { type: "image", src: "media/muse/stats.jpg", caption: "Progress stats: a skill radar for each body part, practice this week, and growth across sessions." },
    ],
  },
  {
    id: "application-helper",
    name: "Ontario University Application Helper",
    device: "laptop",
    kind: "Website",
    tagline: "University applications, planned in one place.",
    description:
      "A website that helps Ontario high school students plan their university applications. " +
      "It is built with Vite and Firebase, and includes a Node.js scraper for gathering data.",
    facts: [
      ["Built with", "JavaScript · Vite · Firebase · Node.js"],
      ["Type", "Website"],
    ],
    github: "https://github.com/RuolinLai/OntarioUniversityApplicationHelper",
    live: "https://onuniversityapplicationhelper.firebaseapp.com/",
    screens: ["media/application-helper/welcome.png", "media/application-helper/programs.png", "media/application-helper/for-you.png"],
    media: [
      { type: "video", src: "media/application-helper/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/application-helper/welcome.png", caption: "Dashboard: your averages and application progress at a glance." },
      { type: "image", src: "media/application-helper/programs.png", caption: "Programs: admission averages, required courses, and where your average falls." },
      { type: "image", src: "media/application-helper/for-you.png", caption: "For You: programs you qualify for, grouped by how your top 6 average compares." },
      { type: "image", src: "media/application-helper/courses.png", caption: "Your courses." },
      { type: "image", src: "media/application-helper/marks.png", caption: "The marks for one course." },
      { type: "image", src: "media/application-helper/calendar.png", caption: "Calendar: key dates for programs you're interested in, plus your own events." },
      { type: "image", src: "media/application-helper/tips.png", caption: "Tips: general advice and summaries of Reddit posts from real applicants." },
    ],
  },
  {
    id: "colour-closet",
    name: "Colour Closet",
    device: "phone",
    kind: "Android app",
    tagline: "A closet app for people who find colours hard to tell apart.",
    description:
      "Colour Closet helps people with colour blindness or low vision get dressed with confidence. " +
      "Point the camera at anything to hear its colour's name, save your clothes with a photo, and see which pieces go together, " +
      "with plain-language reasons why. It suggests whole outfits for where you're going and today's weather, " +
      "and warns you when two colours may look alike to you.<br><br>" +
      "The phone above runs a web version I made so you can try it here: it already has some sample clothes, " +
      "and you can add your own. Everything stays in your browser.",
    facts: [
      ["Built with", "Kotlin · Jetpack Compose · ML Kit"],
      ["Web version", "HTML · CSS · JavaScript"],
      ["Focus", "Accessibility"],
    ],
    github: "https://github.com/RuolinLai/ColourCloset",
    live: "apps/colour-closet/index.html",
    hint: "A web version of the app: tap around, add clothes, or open the sample ones.",
    screens: ["media/colour-closet/color_identifier.jpg", "media/colour-closet/closet.jpg", "media/colour-closet/outfit_recommendation.jpg"],
    media: [
      { type: "video", src: "media/colour-closet/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/colour-closet/color_identifier.jpg", caption: "Identify a colour: point the camera at anything to hear its name." },
      { type: "image", src: "media/colour-closet/color_made_of.jpg", caption: "Matching colours, and what the colour is made of." },
      { type: "image", src: "media/colour-closet/closet.jpg", caption: "My closet." },
      { type: "image", src: "media/colour-closet/closet_clothes_details.jpg", caption: "The details of one piece of clothing." },
      { type: "image", src: "media/colour-closet/add_clothes.jpg", caption: "Adding clothes with a photo." },
      { type: "image", src: "media/colour-closet/outfit_recommendation.jpg", caption: "Outfits for today, based on the weather." },
      { type: "image", src: "media/colour-closet/theme.jpg", caption: "Theme settings." },
      { type: "image", src: "media/colour-closet/accessibility_feature.jpg", caption: "Text and colour vision settings." },
    ],
  },
  {
    id: "kana-trainer",
    name: "Japanese Kana Trainer",
    device: "laptop",
    kind: "Website",
    tagline: "Learn hiragana and katakana by writing them.",
    description:
      "A web app for learning Japanese kana. Click any kana in the chart to hear it and watch its " +
      "stroke order being drawn, then try writing it yourself: the app recognises your handwriting " +
      "and tells you which kana it looks like. There are writing and multiple-choice quizzes, and a " +
      "mistakes notebook remembers what you get wrong and what you mix it up with, so you can practise just those.",
    facts: [
      ["Built with", "HTML · CSS · JavaScript"],
      ["Stroke data", "KanjiVG"],
      ["Type", "Website"],
    ],
    github: "https://github.com/RuolinLai/JapaneseKanaTrainer",
    live: "https://ruolinlai.github.io/JapaneseKanaTrainer/",
    hint: "This is the real thing: click a kana, or try writing one with your mouse.",
    screens: [],
    media: [
      { type: "video", src: "media/kana-trainer/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/kana-trainer/kana_home.png", caption: "The kana chart." },
      { type: "image", src: "media/kana-trainer/dates_home.png", caption: "The dates chart." },
      { type: "image", src: "media/kana-trainer/kana_details.png", caption: "One kana: stroke order, audio, and a box to try writing it." },
      { type: "image", src: "media/kana-trainer/kana_writing_quiz.png", caption: "Writing quiz: the app recognises your handwriting." },
      { type: "image", src: "media/kana-trainer/kana_multiple_choice_quiz.png", caption: "Multiple-choice quiz." },
      { type: "image", src: "media/kana-trainer/kana_mistakes.png", caption: "Mistakes notebook: what you got wrong and what you mixed it up with." },
      { type: "image", src: "media/kana-trainer/date_quiz.png", caption: "Dates quiz." },
    ],
  },
  {
    id: "space-farm",
    name: "Space Farm Simulator",
    device: "laptop",
    kind: "Desktop app",
    tagline: "Keep a farm alive on a space station.",
    description:
      "A simulator of a closed-loop hydroponic farm aboard a space station. You design the mission " +
      "(crops, number of plants, growth speed, automation and risk tolerance), then run it from a control room: " +
      "watch water, nutrients, O₂ and CO₂, follow the orbital day and night cycle, repair failing pumps and fans, " +
      "and react to solar flares, micrometeorites and CO₂ spikes before life support goes red. " +
      "Every system is linked: a broken pump stops the plants growing, and fewer plants means less oxygen.",
    facts: [
      ["Built with", "Java · Swing"],
      ["In the browser", "CheerpJ (Java on WebAssembly)"],
      ["Type", "Simulation"],
    ],
    github: "https://github.com/RuolinLai/Space-Farming-Simulator",
    live: "apps/space-farm/index.html",
    liveWidth: 1400, // the Control Room window is 1280 × 820, so give it a slightly bigger screen
    hint: "The real Java program, running in your browser: design a mission, then launch it.",
    screens: ["media/space-farm/screen1.png", "media/space-farm/screen2.png"],
    media: [
      { type: "video", src: "media/space-farm/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/space-farm/1.png", caption: "Mission Design: choose crops and tune the farm before launch." },
      { type: "image", src: "media/space-farm/2.png", caption: "Control Room: resources on the left, the farm and orbit in the middle, equipment and alerts on the right." },
    ],
  },
  {
    id: "homework-splitter",
    name: "Homework Splitter",
    device: "laptop",
    kind: "Website · Desktop app",
    tagline: "One page per question, answered by hand.",
    description:
      "Homework Splitter turns a textbook PDF or Word assignment into one page per question. " +
      "Type the questions you were assigned (like <i>#1, 4ef, 6-9</i>) and it finds each one automatically; " +
      "you can move, resize or split the boxes if something is off. Then write your answers by hand " +
      "with a pen tablet, with a pen, highlighter, eraser and lasso, and export everything as a single PDF. " +
      "It runs entirely on your own computer: nothing is uploaded, and it works in English and Chinese.",
    facts: [
      ["Built with", "TypeScript · React · Vite · pdf.js · Tesseract.js"],
      ["Desktop version", "Tauri (Rust)"],
      ["Type", "Website · Desktop app"],
    ],
    github: "https://github.com/RuolinLai/HomeworkSplitter",
    live: "https://ruolinlai.github.io/HomeworkSplitter/",
    hint: "This is the real thing: upload a PDF and try it. Turn on mouse drawing if you don't have a pen tablet.",
    screens: [],
    media: [
      { type: "video", src: "media/homework-splitter/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/homework-splitter/upload.png", caption: "Upload a file and type the questions you were assigned." },
      { type: "image", src: "media/homework-splitter/segment.png", caption: "Check the questions it found, and move or resize the boxes if needed." },
      { type: "image", src: "media/homework-splitter/answer.png", caption: "Write your answers by hand." },
      { type: "image", src: "media/homework-splitter/export.png", caption: "The exported PDF: one page per question." },
    ],
  },
  {
    id: "escape-room",
    name: "Escape Room",
    device: "laptop",
    kind: "Game",
    tagline: "A point-and-click puzzle game about escaping a locked room.",
    description:
      "You wake up in a dark, locked room. Look around all four walls, the ceiling and the floor, " +
      "pick up items into your inventory and use them on things in the room: a key opens a cabinet, " +
      "a wire fixes a broken circuit board, and connecting the circuit the right way brings the power back on. " +
      "Find the code, type it into the door's keypad, and get out.",
    facts: [
      ["Built with", "Godot 4 · GDScript"],
      ["In the browser", "Godot web export (WebAssembly)"],
      ["Type", "Puzzle game"],
    ],
    github: "https://github.com/RuolinLai/EscapeRoom",
    live: "https://ruolinlai.github.io/EscapeRoom/",
    hint: "The real game, running in your browser: click to start, then use the arrows to look around.",
    screens: [],
    media: [
      { type: "video", src: "media/escape-room/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/escape-room/room-light-off.png", caption: "The room with the lights off." },
      { type: "image", src: "media/escape-room/circuit_board.png", caption: "The circuit board puzzle." },
      { type: "image", src: "media/escape-room/game_success.png", caption: "Escaped!" },
    ],
  },
  {
    id: "weather-widget",
    name: "Weather Forecast Widget",
    device: "laptop",
    kind: "Desktop app",
    tagline: "A little weather buddy that sits on your desktop.",
    description:
      "A small see-through widget that stays on top of your other windows and shows the current weather " +
      "as an animated picture, with the temperature and a matching background sound (rain, snow or a sunny day). " +
      "Drag it anywhere and scroll to resize it. Right-click to refresh, change the city, adjust the volume, " +
      "or open the full forecast: hour-by-hour and day-by-day cards with the \"feels like\" temperature. " +
      "You can also ask an AI questions like \"Do I need an umbrella today?\" and it answers using the real forecast. " +
      "The weather updates itself every half hour.",
    facts: [
      ["Built with", "Java · JavaFX · Maven"],
      ["Weather data", "Open-Meteo"],
      ["AI", "LangChain4j · Llama 3.1 (Groq)"],
      ["Type", "Desktop widget"],
    ],
    github: "https://github.com/RuolinLai/WeatherForecastWidget",
    screens: ["media/weather-widget/weather_forcast_details.gif", "media/weather-widget/ask_ai.png"],
    media: [
      { type: "video", src: "media/weather-widget/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/weather-widget/sunny.gif", caption: "The weather pet on a sunny day." },
      { type: "image", src: "media/weather-widget/cloudy.gif", caption: "The weather pet on a cloudy day." },
      { type: "image", src: "media/weather-widget/weather_forcast_details.gif", caption: "The detailed forecast: hour by hour and day by day." },
      { type: "image", src: "media/weather-widget/ask_ai.png", caption: "Ask AI: answers questions using the real forecast." },
    ],
  },
  {
    id: "led-song-player",
    name: "LED Song Player",
    device: "laptop",
    kind: "Arduino project",
    tagline: "A tiny karaoke machine: music, lyrics and lights.",
    description:
      "An Arduino karaoke player. Choose a song (Jingle Bells or Call Me Maybe), and a buzzer plays the melody " +
      "while the lyrics scroll across an LCD screen in time with the music. Seven LEDs light up to show each note, " +
      "one for each of do, re, mi, fa, so, la and ti. When a song ends you can play another one.<br><br>" +
      "The songs and lyrics are stored in flash memory so the Arduino doesn't run out of RAM, and the program uses " +
      "<i>millis()</i> instead of delays, so the music, lyrics and lights all run at the same time. " +
      "New songs can be added just by typing in their notes and lyrics.",
    facts: [
      ["Built with", "Arduino · C++"],
      ["Hardware", "Buzzer · 16×2 I²C LCD · 7 LEDs"],
      ["Type", "Electronics"],
    ],
    github: "https://github.com/RuolinLai/LEDSongPlayer",
    screens: ["media/led-song-player/screen1.png", "media/led-song-player/screen2.png"],
    media: [
      { type: "video", src: "media/led-song-player/demo.mp4", caption: '<span class="todo">What the demo video shows</span>' },
      { type: "image", src: "media/led-song-player/1.png", caption: '<span class="todo">Caption for photo 1</span>' },
      { type: "image", src: "media/led-song-player/2.png", caption: '<span class="todo">Caption for photo 2</span>' },
    ],
  },
];

/* =========================================================
   Below here builds the page from the list above.
   You shouldn't need to change anything here.
   ========================================================= */
const selector = document.getElementById("selector");
const showcase = document.getElementById("showcase");
const demo = document.getElementById("demo");

const pad = (n) => String(n).padStart(2, "0");

// the size the live site "thinks" its screen is; it is then scaled down to fit the device
const VIRTUAL_WIDTH = { laptop: 1280, phone: 390 };

/* ---------- pictures / videos with a placeholder until the file exists ---------- */
function mediaHTML(item) {
  const tag =
    item.type === "video"
      ? `<video src="${item.src}" controls muted playsinline preload="metadata"></video>`
      : `<img src="${item.src}" alt="" draggable="false">`;
  const label = `${item.type === "video" ? "Video" : "Picture"}: ${item.src}`;
  return `<div class="frame" data-label="${label}">${tag}</div>`;
}

// when a file loads, mark its frame as filled; if it's missing, remove the broken element
function watchMedia(root) {
  root.querySelectorAll(".frame img, .frame video").forEach((el) => {
    const loadedEvent = el.tagName === "VIDEO" ? "loadeddata" : "load";
    el.addEventListener(loadedEvent, () => el.parentElement.classList.add("filled"));
    el.addEventListener("error", () => el.remove());
    if (el.tagName === "IMG" && el.complete && el.naturalWidth) el.parentElement.classList.add("filled");
  });
}

/* ---------- what's inside the device screen ---------- */
function liveHTML(p) {
  return `<iframe src="${p.live}" title="${p.name}: live" data-width="${p.liveWidth || VIRTUAL_WIDTH[p.device]}" allow="camera; microphone; fullscreen; clipboard-write; geolocation"></iframe>`;
}

function carouselHTML(p) {
  const slides = p.screens
    .map((src, i) => `<div class="slide" aria-label="Screen ${i + 1}">${mediaHTML({ type: "image", src })}</div>`)
    .join("");
  const dots = p.screens
    .map((_, i) => `<button type="button" class="dot${i === 0 ? " active" : ""}" data-go="${i}" aria-label="Screen ${i + 1}"></button>`)
    .join("");
  const arrows =
    p.screens.length > 1
      ? `<button type="button" class="arrow-btn prev" data-step="-1" aria-label="Previous screen">‹</button>
         <button type="button" class="arrow-btn next" data-step="1" aria-label="Next screen">›</button>
         <div class="dots">${dots}</div>`
      : "";
  return `<div class="carousel" tabindex="0" data-index="0"><div class="track">${slides}</div>${arrows}</div>`;
}

function deviceHTML(p) {
  const inside = p.live ? liveHTML(p) : carouselHTML(p);

  if (p.device === "phone") {
    return `
      <div class="device phone">
        <div class="bezel">
          <div class="screen">
            <div class="status-bar"><span>9:41</span><span class="status-icons">▂▄▆ ▮</span></div>
            <div class="viewport">${inside}</div>
            <div class="home-bar"></div>
          </div>
        </div>
      </div>`;
  }

  // laptop: a browser window for websites, an app title bar otherwise
  const address = p.live
    ? `<span class="address">${p.live.replace(/^https?:\/\//, "")}</span>`
    : `<span class="address">${p.name}</span>`;
  const tools = p.live
    ? `<button type="button" class="tool" data-reload title="Reload">↻</button>
       <a class="tool" href="${p.live}" target="_blank" rel="noopener" title="Open in a new tab">↗</a>`
    : "";
  return `
    <div class="device laptop">
      <div class="bezel">
        <div class="screen">
          <div class="window-bar">
            <span class="lights"><i></i><i></i><i></i></span>
            ${address}
            <span class="tools">${tools}</span>
          </div>
          <div class="viewport">${inside}</div>
        </div>
      </div>
      <div class="base"></div>
    </div>`;
}

function hintText(p) {
  if (p.hint) return p.hint;
  if (p.live) return "This is the real thing: click, scroll and type inside the screen.";
  return p.screens.length > 1
    ? "Scroll inside the screen, and use ‹ › or swipe to switch pages."
    : "Scroll inside the screen to look around.";
}

/* ---------- make the device screen work ---------- */
function setupCarousel(carousel) {
  const track = carousel.querySelector(".track");
  const slides = carousel.querySelectorAll(".slide");
  const dots = carousel.querySelectorAll(".dot");
  if (slides.length < 2) return;

  function go(index) {
    const i = (index + slides.length) % slides.length; // wrap around
    carousel.dataset.index = i;
    track.style.transform = `translateX(-${i * 100}%)`;
    dots.forEach((d, n) => d.classList.toggle("active", n === i));
    slides[i].scrollTop = 0; // each page starts at its top
  }

  carousel.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    const dot = e.target.closest("[data-go]");
    if (step) go(+carousel.dataset.index + +step.dataset.step);
    if (dot) go(+dot.dataset.go);
  });

  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(+carousel.dataset.index + 1);
    if (e.key === "ArrowLeft") go(+carousel.dataset.index - 1);
  });

  // swipe left / right (touch or mouse drag)
  let startX = null;
  let startY = 0;
  track.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    startY = e.clientY;
  });
  track.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(+carousel.dataset.index + (dx < 0 ? 1 : -1));
    }
  });
}

// render the live site at a real screen width, then shrink it to fit the device
function fitIframe(iframe) {
  const viewport = iframe.parentElement;
  const width = +iframe.dataset.width;
  const fit = () => {
    const scale = viewport.clientWidth / width;
    iframe.style.width = `${width}px`;
    iframe.style.height = `${viewport.clientHeight / scale}px`;
    iframe.style.transform = `scale(${scale})`;
  };
  new ResizeObserver(fit).observe(viewport);
  fit();
}

function setupDevice(root) {
  root.querySelectorAll(".carousel").forEach(setupCarousel);
  root.querySelectorAll(".viewport iframe").forEach(fitIframe);
  root.querySelectorAll("[data-reload]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const iframe = root.querySelector(".viewport iframe");
      iframe.src = iframe.src;
    })
  );
}

/* ---------- page sections ---------- */
function renderSelector(activeId) {
  selector.innerHTML = PROJECTS.map(
    (p, i) => `
      <button type="button" role="tab" data-id="${p.id}"
              aria-selected="${p.id === activeId}" class="${p.id === activeId ? "active" : ""}">
        <span class="num">${pad(i + 1)}</span>${p.name}
      </button>`
  ).join("");
  showActiveTab();
}

/* ---------- picker scrolling: arrows + fades when the row is too long ---------- */
const selectorWrap = document.getElementById("selectorWrap");
let firstTabScroll = true;

function updateSelectorEdges() {
  const max = selector.scrollWidth - selector.clientWidth;
  selectorWrap.classList.toggle("can-left", selector.scrollLeft > 2);
  selectorWrap.classList.toggle("can-right", selector.scrollLeft < max - 2);
}

// slide the row so the chosen project sits in the middle (jumps there on first load)
function showActiveTab() {
  const tab = selector.querySelector("button.active");
  if (tab) {
    selector.scrollTo({
      left: tab.offsetLeft - (selector.clientWidth - tab.offsetWidth) / 2,
      behavior: firstTabScroll ? "instant" : "smooth",
    });
  }
  firstTabScroll = false;
  updateSelectorEdges();
}

selectorWrap.querySelectorAll(".sel-edge button").forEach((btn) =>
  btn.addEventListener("click", () => {
    selector.scrollBy({ left: +btn.dataset.dir * selector.clientWidth * 0.6, behavior: "smooth" });
  })
);
selector.addEventListener("scroll", updateSelectorEdges, { passive: true });
window.addEventListener("resize", updateSelectorEdges);
// fonts load late and change the row's width
document.fonts?.ready.then(updateSelectorEdges);

function renderProject(p) {
  const index = PROJECTS.indexOf(p);
  document.title = `${p.name} · Emma Lai`;

  showcase.className = `showcase is-${p.device}`;
  showcase.innerHTML = `
    <header class="showcase-head">
      <p class="section-label"><b>${pad(index + 1)}</b>${p.kind}</p>
      <h1>${p.name}</h1>
      <p class="one-liner">${p.tagline}</p>
    </header>

    <div class="device-wrap">
      ${deviceHTML(p)}
      <p class="device-hint">${hintText(p)}</p>
    </div>

    <div class="showcase-body">
      <p class="details">${p.description}</p>
      <div>
        <dl class="facts">
          ${p.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
        </dl>
        <div class="info-links">
          <a class="text-link" href="${p.github}" target="_blank" rel="noopener">View on GitHub ↗</a>
          ${p.live ? `<a class="text-link" href="${p.live}" target="_blank" rel="noopener">${p.device === "phone" || p.liveWidth ? "Open the web version" : "Open live site"} ↗</a>` : ""}
          <a class="text-link muted" href="#demo" data-scroll-demo>See the demo ↓</a>
        </div>
      </div>
    </div>`;

  demo.className = `demo is-${p.device}`;
  demo.innerHTML = `
    <p class="section-label"><b>Demo</b>${p.name}</p>
    <h2>See it in action</h2>
    <div class="demo-grid">
      ${p.media
        .map(
          (m) => `
        <figure class="media ${m.type}">
          ${mediaHTML(m)}
          ${m.caption ? `<figcaption>${m.caption}</figcaption>` : ""}
        </figure>`
        )
        .join("")}
    </div>`;

  watchMedia(showcase);
  watchMedia(demo);
  setupDevice(showcase);
}

function selectProject(id, { scroll = false } = {}) {
  const p = PROJECTS.find((x) => x.id === id) || PROJECTS[0];
  renderSelector(p.id);

  // fade out, swap content, fade back in
  showcase.classList.add("switching");
  demo.classList.add("switching");
  setTimeout(() => {
    renderProject(p);
    requestAnimationFrame(() => {
      showcase.classList.remove("switching");
      demo.classList.remove("switching");
    });
  }, showcase.innerHTML ? 250 : 0);

  history.replaceState(null, "", `#${p.id}`);
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

selector.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-id]");
  if (button) selectProject(button.dataset.id);
});

// "See the demo" scrolls down without changing the project in the address bar
showcase.addEventListener("click", (e) => {
  if (e.target.closest("[data-scroll-demo]")) {
    e.preventDefault();
    demo.scrollIntoView({ behavior: "smooth" });
  }
});

// open the project named in the link (projects.html#colour-closet), or the first one
selectProject(location.hash.slice(1));

window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (PROJECTS.some((p) => p.id === id)) selectProject(id, { scroll: true });
});

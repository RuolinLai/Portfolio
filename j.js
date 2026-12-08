const room = document.getElementById("room");
const lampContainer = document.getElementById("lampContainer");
const stringPath = document.getElementById("stringPath");
const stringHandle = document.getElementById("stringHandle");
const firefliesBox = document.getElementById("fireflies");

const STRING_LENGTH = 80;   // matches the path "M 0 0 L 0 80" and handle top (45 + 80)
const PULL_THRESHOLD = 40;  // how far down you must pull to toggle the lamp
const MAX_PULL = 90;

/* ---------- lamp on / off ---------- */
function setLamp(isOn) {
  // remember it for this visit, so coming back from About / Projects keeps the same light
  // (sessionStorage is cleared when the tab is closed, so a new visit starts in the dark)
  sessionStorage.setItem("lampOn", isOn ? "1" : "0");

  room.classList.toggle("on", isOn);
  document.body.classList.toggle("lit", isOn);

  if (isOn) {
    // light is on: show the nav bar and let the visitor scroll
    document.body.classList.remove("locked");
  } else {
    // light is off: jump back to the lamp and lock scrolling again
    window.scrollTo({ top: 0, behavior: "instant" });
    document.body.classList.add("locked");
  }
}

function toggleLamp() {
  setLamp(!room.classList.contains("on"));
}

/* ---------- string drawing ---------- */
function drawString(dx, dy) {
  const endX = dx;
  const endY = STRING_LENGTH + dy;
  // a slight curve so the string bends when pulled sideways
  const ctrlX = dx * 0.5;
  const ctrlY = endY * 0.5;
  stringPath.setAttribute("d", `M 0 0 Q ${ctrlX} ${ctrlY} ${endX} ${endY}`);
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

/* ---------- coming back from another tab: turn the lamp back on if it was on ---------- */
if (sessionStorage.getItem("lampOn") === "1") {
  // switch it on instantly, without replaying the "turning on" animation
  document.body.classList.add("no-anim");
  setLamp(true);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => document.body.classList.remove("no-anim"))
  );
}

/* ---------- arriving from another page with a link like index.html#about ---------- */
const startTarget = location.hash && document.querySelector(location.hash);
if (startTarget && startTarget.closest(".page")) {
  setLamp(true);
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

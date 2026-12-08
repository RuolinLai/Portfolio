/* TimeTrace web demo.
   Rebuilds the JavaFX app's flow in the browser:
   Home → Start task → floating widget (timer, check-ins, Mark, Done) → Task done → Analysis → Ask AI.
   Records live in memory only: they start as sample data and reset when the page reloads. */

const $ = (id) => document.getElementById(id);

/* ---------------- time helpers (like tool.java) ---------------- */
const pad = (n) => String(n).padStart(2, "0");
const hms = (sec) => `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
const clock = (sec) => `${pad(Math.floor(sec / 3600))} h ${pad(Math.floor((sec % 3600) / 60))} min ${pad(sec % 60)} s`;
const words = (sec) => `${Math.floor(sec / 3600)} h ${Math.floor((sec % 3600) / 60)} min ${sec % 60} s`;
const shortWords = (sec) => {
  const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
  if (sec < 60) return `${sec} s`;
  return h ? `${h} h ${m} min` : `${m} min`;
};
const secOfDay = (d) => d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const round2 = (x) => Math.round(x * 100) / 100;

const duration = (t) => Math.max(1, t.end - t.start);
const distracted = (t) => t.distractions.reduce((s, d) => s + (d.end - d.start), 0);
const focusRate = (t) => round2((duration(t) - distracted(t)) / duration(t));

/* ---------------- sample records ---------------- */
// task(name, "HH:MM" start, minutes taken, minutes expected, [[reason, minutes in, minutes long], ...])
function task(date, name, start, mins, expected, ds) {
  const [h, m] = start.split(":").map(Number);
  const s = h * 3600 + m * 60;
  return {
    date, name, start: s, end: s + mins * 60, expected: expected * 60,
    distractions: ds.map(([reason, at, len]) => ({ name: reason, start: s + at * 60, end: s + (at + len) * 60 })),
  };
}

const R = {
  phone: "Getting distracted by electronic devices",
  space: "Spacing out",
  desk: "Playing with desk items",
  rest: "Taking a rest",
  sleep: "Falling asleep",
  chat: "Chatting with a neighbor",
};

const day = (offset) => { const d = new Date(); d.setDate(d.getDate() - offset); return dateKey(d); };
const TODAY = day(0);

const records = [
  task(day(0), "Math homework", "15:30", 52, 45, [[R.phone, 18, 6], [R.space, 35, 3]]),
  task(day(0), "ICS4U project", "16:40", 85, 90, [[R.rest, 40, 8], [R.desk, 62, 2]]),
  task(day(0), "English essay", "19:10", 38, 30, [[R.phone, 10, 9], [R.space, 25, 4]]),
  task(day(1), "Physics lab report", "14:05", 68, 60, [[R.chat, 12, 5], [R.phone, 41, 7]]),
  task(day(1), "Reading", "17:20", 30, 30, [[R.sleep, 22, 4]]),
  task(day(1), "Chemistry review", "20:00", 47, 40, [[R.phone, 8, 5], [R.phone, 30, 6], [R.space, 39, 2]]),
  task(day(2), "Japanese kana practice", "16:15", 25, 20, [[R.desk, 14, 2]]),
  task(day(2), "History notes", "18:30", 55, 50, [[R.phone, 20, 10], [R.rest, 44, 3]]),
  task(day(3), "Math homework", "15:45", 40, 45, [[R.space, 26, 3]]),
  task(day(3), "ICS4U project", "19:00", 110, 90, [[R.phone, 30, 12], [R.rest, 70, 10], [R.chat, 95, 4]]),
];

const settings = { interval: 0.5, volume: 100 }; // check-in interval in minutes; demo default is short

/* ---------------- sounds (media/*.mp3 from the app) ---------------- */
function play(name) {
  const a = new Audio(`media/${name}.mp3`);
  a.volume = settings.volume / 100;
  a.play().catch(() => {});
}

/* ---------------- fit the 979 × 671 window into any screen ---------------- */
let scale = 1;
function fit() {
  scale = Math.min(1, (innerWidth - 24) / 979, (innerHeight - 40) / 671);
  $("mainStage").style.setProperty("--s", scale);
}
addEventListener("resize", fit);
fit();

/* ---------------- main window navigation (menuController) ---------------- */
const screens = ["home", "start_task", "task_done", "analysis", "setting", "aichat"];
function show(id) {
  screens.forEach((s) => ($(s).hidden = s !== id));
  document.querySelectorAll(".menu button").forEach((b) => b.classList.toggle("active", b.dataset.go === id));
  if (id === "home") renderHome();
  if (id === "analysis") renderAnalysis();
  if (id === "setting") loadSettings();
  if (id === "aichat") startChat();
  if (id === "start_task") resetStart();
}
document.querySelectorAll(".menu button").forEach((b) => b.addEventListener("click", () => show(b.dataset.go)));

/* ---------------- tooltip for charts ---------------- */
const tip = $("tooltip");
function bindTip(el, html) {
  el.addEventListener("mousemove", (e) => {
    tip.innerHTML = html;
    tip.hidden = false;
    tip.style.left = `${e.clientX + 14}px`;
    tip.style.top = `${e.clientY + 12}px`;
  });
  el.addEventListener("mouseleave", () => (tip.hidden = true));
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------------- charts ---------------- */
const PIE_COLORS = ["#a9c5f1", "#6feac1", "#f5bf61", "#b9a2ef", "#fab7d8", "#8edae8", "#e88e8e", "#e7efaf", "#6b58e4", "#c075ec"];
const SVG = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs) => {
  const el = document.createElementNS(SVG, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
};

function pieChart(box, title, data) {
  box.innerHTML = `<h3>${esc(title)}</h3>`;
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) { box.insertAdjacentHTML("beforeend", `<p class="empty-chart">No data</p>`); return; }

  const svg = svgEl("svg", { viewBox: "0 0 400 250", class: "pie", role: "img", "aria-label": title });
  const cx = 200, cy = 125, r = 115;
  let angle = -Math.PI / 2;
  data.forEach((d, i) => {
    const frac = d.value / total;
    const color = PIE_COLORS[i % PIE_COLORS.length];
    let shape;
    if (frac >= 0.9999) {
      shape = svgEl("circle", { cx, cy, r, fill: color });
    } else {
      const a2 = angle + frac * Math.PI * 2;
      const large = frac > 0.5 ? 1 : 0;
      const p = (a) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
      shape = svgEl("path", { d: `M${cx} ${cy} L${p(angle)} A${r} ${r} 0 ${large} 1 ${p(a2)} Z`, fill: color });
      angle = a2;
    }
    shape.setAttribute("class", "slice");
    shape.setAttribute("stroke", "#fff");
    shape.setAttribute("stroke-width", "1.5");
    bindTip(shape, `<b>${esc(d.label)}</b><br>${words(d.value)} · ${Math.round(frac * 100)}%`);
    svg.appendChild(shape);
  });
  box.appendChild(svg);

  const legend = document.createElement("div");
  legend.className = "legend";
  legend.innerHTML = data
    .map((d, i) => `<span><i style="background:${PIE_COLORS[i % PIE_COLORS.length]}"></i>${esc(d.label)}</span>`)
    .join("");
  box.appendChild(legend);
}

function barChart(box, title, data, xLabel, yLabel) {
  box.innerHTML = `<h3>${esc(title)}</h3>`;
  if (!data.length) { box.insertAdjacentHTML("beforeend", `<p class="empty-chart">No data</p>`); return; }

  const W = 800, H = 300, L = 64, B = 56, T = 10, Rm = 12;
  const pw = W - L - Rm, ph = H - T - B;
  const maxV = Math.max(...data.map((d) => d.value), 1);
  const step = [1, 2, 5, 10, 15, 20, 30, 60].find((s) => maxV / s <= 6) || 120;
  const top = Math.ceil(maxV / step) * step;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": title });

  svg.appendChild(svgEl("rect", { x: L, y: T, width: pw, height: ph, rx: 8, fill: "#f8fafc" }));
  for (let v = 0; v <= top; v += step) {
    const y = T + ph - (v / top) * ph;
    if (v) svg.appendChild(svgEl("line", { x1: L, x2: L + pw, y1: y, y2: y, stroke: "#e2e8f0", "stroke-dasharray": "3 3" }));
    const t = svgEl("text", { x: L - 8, y: y + 4, "text-anchor": "end", "font-size": 12, fill: "#64748b" });
    t.textContent = v;
    svg.appendChild(t);
  }
  svg.appendChild(svgEl("line", { x1: L, x2: L, y1: T, y2: T + ph, stroke: "#cbd5e1" }));
  svg.appendChild(svgEl("line", { x1: L, x2: L + pw, y1: T + ph, y2: T + ph, stroke: "#cbd5e1" }));

  const slot = pw / data.length;
  const bw = Math.min(70, slot * 0.6);
  data.forEach((d, i) => {
    const h = (d.value / top) * ph;
    const x = L + slot * i + (slot - bw) / 2;
    const bar = svgEl("rect", { x, y: T + ph - h, width: bw, height: Math.max(h, 0.5), fill: "#3b82f6", rx: 4, class: "bar" });
    bindTip(bar, `<b>${esc(d.label)}</b><br>${esc(d.tip)}`);
    svg.appendChild(bar);
    const t = svgEl("text", { x: L + slot * (i + 0.5), y: T + ph + 18, "text-anchor": "middle", "font-size": 12, fill: "#64748b" });
    t.textContent = d.label.length > 18 ? d.label.slice(0, 17) + "…" : d.label;
    svg.appendChild(t);
  });

  const xl = svgEl("text", { x: L + pw / 2, y: H - 8, "text-anchor": "middle", "font-size": 13, fill: "#1f1f1f" });
  xl.textContent = xLabel;
  const yl = svgEl("text", { x: 16, y: T + ph / 2, "text-anchor": "middle", "font-size": 13, fill: "#1f1f1f", transform: `rotate(-90 16 ${T + ph / 2})` });
  yl.textContent = yLabel;
  svg.append(xl, yl);
  box.appendChild(svg);
}

/* ---------------- Home (homeController) ---------------- */
let justAdded = null;
function renderHome() {
  const body = $("homeGrid").tBodies[0];
  const rows = records.filter((t) => t.date === TODAY);
  body.innerHTML = rows.length
    ? rows
        .map((t) => `<tr${t === justAdded ? ' class="new"' : ""}><td>${esc(t.name)}</td><td>${words(duration(t))}</td><td>${focusRate(t)}</td></tr>`)
        .join("")
    : `<tr><td colspan="3" class="empty">Nothing's here!</td></tr>`;
  justAdded = null;
}

$("startBtn").addEventListener("click", () => { play("click"); show("start_task"); });

/* ---------------- Start task (startTaskController) ---------------- */
let taskName = "";
function resetStart() {
  taskName = "";
  $("taskName").value = $("inputHour").value = $("inputMin").value = "";
  $("stepName").hidden = false;
  $("stepTime").hidden = true;
  $("startLabel").textContent = "Task name：";
  $("startError").hidden = true;
  setTimeout(() => $("taskName").focus(), 0);
}
function startError(msg) { $("startError").textContent = msg; $("startError").hidden = false; }
["taskName", "inputHour", "inputMin"].forEach((id) =>
  $(id).addEventListener("input", (e) => { if (e.target.value.trim()) $("startError").hidden = true; })
);

$("taskName").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  taskName = $("taskName").value.trim();
  if (!taskName) return startError("Task name cannot be blank!");
  $("stepName").hidden = true;
  $("stepTime").hidden = false;
  $("startLabel").textContent = "Expected time needed:";
  $("inputHour").focus();
});

const isWhole = (s) => /^\d+$/.test(s);
function submitTime(e) {
  if (e.key !== "Enter") return;
  const h = $("inputHour").value.trim(), m = $("inputMin").value.trim();
  if (!isWhole(h) || !isWhole(m) || (+h === 0 && +m === 0)) return startError("Both inputs have to be positive integers!");
  openWidget(taskName, +h * 3600 + +m * 60);
}
$("inputHour").addEventListener("keydown", submitTime);
$("inputMin").addEventListener("keydown", submitTime);

/* ---------------- floating widget (widgetController + timerController) ---------------- */
const widget = $("widget");
const W = {
  task: null,
  timer1: 0,      // time on the task clock
  timer2: 0,      // time on the "not working" clock
  timer3: 0,      // seconds since the last check-in
  running1: false,
  running2: false,
  reminderOpen: false,
  current: null,  // the distraction being recorded
  tick: null,
  zoom: 1,
};

function widgetGroup(id) {
  ["wStopwatch", "wReminder", "wWhat", "wDistracted"].forEach((g) => ($(g).hidden = g !== id));
}

function openWidget(name, expected) {
  const now = new Date();
  W.task = { date: TODAY, name, start: secOfDay(now), end: 0, expected, distractions: [], startedAt: Date.now() };
  Object.assign(W, { timer1: 0, timer2: 0, timer3: 0, running1: true, running2: false, reminderOpen: false, current: null });

  $("wTaskName").textContent = name;
  $("wStart").textContent = `start at: ${hms(W.task.start)}`;
  $("wClock").textContent = clock(0);
  widgetGroup("wStopwatch");

  // the main window closes and the widget appears near the top right
  const stage = $("mainStage");
  stage.classList.add("closing");
  setTimeout(() => {
    stage.hidden = true;
    stage.classList.remove("closing");
    W.zoom = Math.max(0.6, Math.min(1, scale * 1.1));
    applyZoom();
    widget.hidden = false;
    widget.style.left = `${Math.max(12, innerWidth - 300 * W.zoom - 60)}px`;
    widget.style.top = `${Math.max(12, innerHeight * 0.12)}px`;
    $("widgetHint").hidden = false;
  }, 220);

  clearInterval(W.tick);
  W.tick = setInterval(tick, 1000);
}

// one tick a second, like timerController: timer1 = task clock, timer2 = "not working" clock, timer3 = check-in countdown
function tick() {
  if (W.running1) {
    W.timer1 += 1;
    if (!W.reminderOpen) {
      W.timer3 += 1;
      if (W.timer3 >= settings.interval * 60) {
        W.timer3 = 0;
        W.reminderOpen = true;
        play("reminder");
        widgetGroup("wReminder");
      }
    }
    $("wClock").textContent = clock(W.timer1);
  }
  if (W.running2) {
    W.timer2 += 1;
    $("wDClock").textContent = clock(W.timer2);
  }
}

function mark() {
  W.running1 = false;
  W.running2 = true;
  W.timer2 = 0;
  W.timer3 = 0;
  W.reminderOpen = false;
  const now = secOfDay(new Date());
  W.current = { name: "", start: now, end: now };
  $("wDStart").textContent = `start at: ${hms(now)}`;
  $("wDClock").textContent = clock(0);
  $("whatInput").value = "";
  widgetGroup("wWhat");
  setTimeout(() => $("whatInput").focus(), 0);
}

$("markBtn").addEventListener("click", () => { play("click"); mark(); });
$("yesBtn").addEventListener("click", () => {
  play("click");
  W.reminderOpen = false;
  W.timer3 = 0;
  widgetGroup("wStopwatch");
});
$("noBtn").addEventListener("click", () => { play("click"); mark(); });

function confirmReason() {
  play("click");
  W.current.name = $("whatInput").value.trim() || "Something else";
  widgetGroup("wDistracted");
}
$("confirmBtn").addEventListener("click", confirmReason);
$("whatInput").addEventListener("keydown", (e) => { if (e.key === "Enter") confirmReason(); });

$("returnBtn").addEventListener("click", () => {
  play("click");
  W.current.end = Math.max(W.current.start + 1, secOfDay(new Date()));
  W.task.distractions.push(W.current);
  W.current = null;
  W.running2 = false;
  W.running1 = true;
  widgetGroup("wStopwatch");
});

$("doneBtn").addEventListener("click", () => {
  play("done");
  clearInterval(W.tick);
  const t = W.task;
  t.end = t.start + Math.max(1, Math.round((Date.now() - t.startedAt) / 1000));
  delete t.startedAt;
  records.push(t);
  justAdded = t;

  widget.hidden = true;
  $("widgetHint").hidden = true;
  $("mainStage").hidden = false;
  show("task_done");
  renderDone(t);
});

document.querySelector("#reasons").innerHTML = Object.values(R).map((r) => `<option value="${r}">`).join("");

// drag the widget around the desktop
let drag = null;
widget.addEventListener("pointerdown", (e) => {
  if (e.button !== 0 || e.target.closest("button, input")) return;
  drag = { dx: e.clientX - widget.offsetLeft, dy: e.clientY - widget.offsetTop };
  widget.setPointerCapture(e.pointerId);
  widget.classList.add("dragging");
});
widget.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const w = 300 * W.zoom;
  widget.style.left = `${Math.min(innerWidth - 40, Math.max(40 - w, e.clientX - drag.dx))}px`;
  widget.style.top = `${Math.min(innerHeight - 40, Math.max(0, e.clientY - drag.dy))}px`;
});
const endDrag = () => { drag = null; widget.classList.remove("dragging"); };
widget.addEventListener("pointerup", endDrag);
widget.addEventListener("pointercancel", endDrag);

// scroll on it to zoom (setupScrollZoom: × 1.1 each step, 0.3 to 3)
function applyZoom() {
  widget.style.setProperty("--ws", W.zoom);
  widget.style.transform = `scale(${W.zoom})`;
}
widget.addEventListener("wheel", (e) => {
  e.preventDefault();
  W.zoom = e.deltaY < 0 ? Math.min(3, W.zoom * 1.1) : Math.max(0.3, W.zoom / 1.1);
  applyZoom();
}, { passive: false });

/* ---------------- Task done (taskDoneController) ---------------- */
function renderDone(t) {
  const dt = distracted(t);
  $("doneName").textContent = t.name;
  $("doneStats").innerHTML = [
    `Time spent: ${words(duration(t))}`,
    `Expected time: ${words(t.expected)}`,
    `Started at: ${hms(t.start)}`,
    `Total distracted time: ${words(dt)}`,
    `Times of distracted: ${t.distractions.length}`,
    `Focus rate: ${focusRate(t)}`,
  ].map((s) => `<li>${esc(s)}</li>`).join("");

  const byReason = new Map();
  t.distractions.forEach((d) => byReason.set(d.name, (byReason.get(d.name) || 0) + (d.end - d.start)));
  pieChart($("donePie"), "Time distribution", [
    { label: t.name, value: duration(t) - dt },
    ...[...byReason].map(([label, value]) => ({ label, value })),
  ]);
  $("task_done").scrollTop = 0;
}

/* ---------------- Analysis (analysisController) ---------------- */
$("datePicker").value = TODAY;
$("datePicker").addEventListener("change", renderAnalysis);

function renderAnalysis() {
  const date = $("datePicker").value;
  const rows = records.filter((t) => t.date === date);
  const body = $("analysisGrid").tBodies[0];

  if (!rows.length) {
    body.innerHTML = `<tr><td colspan="3" class="empty">Nothing's here!</td></tr>`;
    $("overallFocus").textContent = "Overall focus rate: -";
    $("longestLabel").textContent = "No records on this day. Try one of the last four days.";
    barChart($("analysisBar"), "The distracted time during each task", [], "", "");
    pieChart($("analysisPie"), "Time distribution", []);
    return;
  }

  body.innerHTML = rows
    .map((t) => `<tr><td>${esc(t.name)}</td><td>${words(distracted(t))}</td><td>${words(duration(t))}</td></tr>`)
    .join("");

  const total = rows.reduce((s, t) => s + duration(t), 0);
  const totalD = rows.reduce((s, t) => s + distracted(t), 0);
  $("overallFocus").textContent = `Overall focus rate: ${round2((total - totalD) / total)}`;

  const longest = rows.reduce((a, b) => (distracted(b) > distracted(a) ? b : a));
  $("longestLabel").textContent = `You get distracted the longest when you're doing ${longest.name}`;

  barChart(
    $("analysisBar"),
    "The distracted time during each task",
    rows.map((t) => ({ label: t.name, value: round2(distracted(t) / 60), tip: `${words(distracted(t))} · ${t.distractions.length} times` })),
    "Task name",
    "Time get distracted (min)"
  );
  pieChart($("analysisPie"), "Time distribution", rows.map((t) => ({ label: t.name, value: duration(t) })));
}

$("askAiBtn").addEventListener("click", () => { play("click"); show("aichat"); });

/* ---------------- Setting (settingController) ---------------- */
function loadSettings() {
  $("inputInterval").value = settings.interval;
  $("inputVolume").value = settings.volume;
  $("settingError").hidden = $("settingSuccess").hidden = true;
}
function settingMsg(ok, msg) {
  $("settingError").hidden = ok;
  $("settingSuccess").hidden = !ok;
  if (!ok) $("settingError").textContent = msg;
}
$("inputInterval").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const v = e.target.value.trim();
  if (!v) return settingMsg(false, "Input cannot be blank!");
  if (!(+v > 0)) return settingMsg(false, "Input has to be a positive number!");
  settings.interval = +v;
  settingMsg(true);
});
$("inputVolume").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const v = e.target.value.trim();
  if (!v) return settingMsg(false, "Input cannot be blank!");
  if (!(+v >= 0 && +v <= 100)) return settingMsg(false, "Volume has to be between 0 and 100!");
  settings.volume = +v;
  settingMsg(true);
  play("click");
});

/* ---------------- AI chat (pre-written replies from the records) ---------------- */
const TIPS = {
  [R.phone]: "put your phone in another room, or turn on Do Not Disturb, before you press Start",
  [R.space]: "try shorter sessions, like 25 minutes of work and a 5-minute break, so your mind has a planned place to rest",
  [R.desk]: "clear your desk before you start, so only what the task needs is within reach",
  [R.rest]: "plan your breaks: decide when a break starts and ends before you begin, then set a timer for it",
  [R.sleep]: "move hard tasks to the time of day you feel most awake, and stand up or get water when you feel sleepy",
  [R.chat]: "tell people nearby when you're starting a focus session, or work somewhere quieter",
};

function stats() {
  const all = records;
  const byReason = new Map();
  all.forEach((t) => t.distractions.forEach((d) => byReason.set(d.name, (byReason.get(d.name) || 0) + (d.end - d.start))));
  const reasons = [...byReason].sort((a, b) => b[1] - a[1]);
  const over = all
    .map((t) => ({ t, over: duration(t) - t.expected }))
    .filter((x) => x.over > 0)
    .sort((a, b) => b.over - a.over);
  const total = all.reduce((s, t) => s + duration(t), 0);
  const totalD = all.reduce((s, t) => s + distracted(t), 0);
  const best = all.reduce((a, b) => (focusRate(b) > focusRate(a) ? b : a));
  const worst = all.reduce((a, b) => (focusRate(b) < focusRate(a) ? b : a));
  return { all, reasons, over, total, totalD, best, worst };
}

function answer(q) {
  const s = stats();
  const text = q.toLowerCase();
  const top = s.reasons[0];

  if (/long|over|expect|too much|slow|late/.test(text)) {
    if (!s.over.length) return "Good news: every task finished within the time you expected.";
    const list = s.over.slice(0, 3).map(({ t, over }) =>
      `• ${t.name} (${t.date}): expected ${shortWords(t.expected)}, took ${shortWords(duration(t))}, ${shortWords(over)} over`).join("\n");
    const w = s.over[0].t;
    return `These tasks took longer than you planned:\n${list}\n\nFor ${w.name}, ${shortWords(distracted(w))} of the time went to distractions, ` +
      `so most of the extra time is not the task itself. Next time, try planning it as two shorter sessions.`;
  }
  if (/distract|why|reason|phone|lose|lost/.test(text)) {
    const list = s.reasons.slice(0, 3).map(([r, sec]) => `• ${r}: ${shortWords(sec)}`).join("\n");
    return `Across your records, the biggest distractions are:\n${list}\n\n` +
      `"${top[0]}" alone takes ${Math.round((top[1] / s.totalD) * 100)}% of your distracted time. ` +
      `You lose focus the most during ${s.worst.name} (focus rate ${focusRate(s.worst)}).`;
  }
  if (/focus|improve|better|advice|tip|help|how/.test(text)) {
    const second = s.reasons[1];
    return `Your overall focus rate is ${round2((s.total - s.totalD) / s.total)}. Two things would help most:\n` +
      `1. ${top[0]}: ${TIPS[top[0]] || "notice when it starts and press Mark right away"}.\n` +
      (second ? `2. ${second[0]}: ${TIPS[second[0]] || "notice when it starts and press Mark right away"}.\n` : "") +
      `\nYour best session was ${s.best.name} (focus rate ${focusRate(s.best)}). Try to repeat what you did then.`;
  }
  if (/best|good|well|proud/.test(text)) {
    return `Your most focused session was ${s.best.name} on ${s.best.date}, with a focus rate of ${focusRate(s.best)} ` +
      `over ${shortWords(duration(s.best))}. Nice work!`;
  }
  return `Here's a quick summary of your data: ${s.all.length} tasks, ${shortWords(s.total)} in total, ` +
    `${shortWords(s.totalD)} of it distracted (overall focus rate ${round2((s.total - s.totalD) / s.total)}).\n\n` +
    `In this demo I can answer questions about tasks that took too long, what distracts you, and how to focus better. Try one of the buttons above!`;
}

const CHIPS = ["Which tasks took too long?", "Why do I get distracted?", "How can I focus better?", "What was my best session?"];
$("chatChips").innerHTML = CHIPS.map((c) => `<button type="button">${c}</button>`).join("");
$("chatChips").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") send(e.target.textContent); });

function bubble(sender, text, cls = "") {
  const div = document.createElement("div");
  div.className = `msg ${sender === "I" ? "me" : ""} ${cls}`;
  div.innerHTML = `<b>${sender}:</b>${esc(text)}`;
  $("chatList").appendChild(div);
  $("chatScroll").scrollTop = $("chatScroll").scrollHeight;
  return div;
}

function startChat() {
  $("chatList").innerHTML = "";
  bubble("AI", "Hi! I've load your Time Trace data, feel free to ask me anything about your task!");
  setTimeout(() => $("chatInput").focus(), 0);
}

function send(text) {
  text = text.trim();
  if (!text || $("sendBtn").disabled) return;
  play("click");
  bubble("I", text);
  $("chatInput").value = "";
  $("chatInput").disabled = $("sendBtn").disabled = true;
  const thinking = bubble("AI", "thinking…", "thinking");
  setTimeout(() => {
    thinking.remove();
    bubble("AI", answer(text));
    $("chatInput").disabled = $("sendBtn").disabled = false;
    $("chatInput").focus();
  }, 700 + Math.random() * 600);
}
$("chatForm").addEventListener("submit", (e) => { e.preventDefault(); send($("chatInput").value); });

/* ---------------- go ---------------- */
show("home");

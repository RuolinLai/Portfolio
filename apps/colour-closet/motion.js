/* =========================================================
   Colour Closet (web version): moving pictures
   JavaScript copies of the app's ui/components/Motion.kt and the camera crosshair.
   ========================================================= */

/** Red, orange, yellow, green, blue, purple and back to red, so a gradient of it loops smoothly. */
const SPECTRUM = [0, 30, 60, 120, 200, 260, 300, 360].map((h) => {
  const c = fromHsv(h % 360, 0.75, 0.95);
  return `rgb(${c.r},${c.g},${c.b})`;
});

const motionOn = () => S.data.settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
const highContrastOn = () => S.data.settings.theme === "contrast";

/** Like Compose's FastOutSlowInEasing: cubic-bezier(0.4, 0, 0.2, 1). */
function fastOutSlowIn(t) {
  // find the curve's x for t by bisection, then return its y
  let lo = 0, hi = 1, u = t;
  for (let i = 0; i < 20; i++) {
    u = (lo + hi) / 2;
    const x = 3 * (1 - u) ** 2 * u * 0.4 + 3 * (1 - u) * u * u * 0.2 + u ** 3;
    if (x < t) lo = u; else hi = u;
  }
  return 3 * (1 - u) * u * u + u ** 3;
}

/* ---------- the paint splash ----------
   A big block of colour like a paint sample, with paint drips along the bottom.
   When the colour changes a lot:
   1. the new paint pours down from the top with a wavy edge,
   2. the drips get pushed longer by the new paint and settle back,
   3. one drip swells, lets go of a falling drop, and springs back up. */
const DRIPS = [
  { x: 0.13, radius: 6, length: 0.52 },
  { x: 0.37, radius: 8, length: 0.72 },
  { x: 0.61, radius: 6.5, length: 0.40 },   // this one lets go of a falling drop
  { x: 0.85, radius: 7, length: 0.62 },
];
const FALLING_DRIP = 2;
const RELEASE = 0.62;           // when (0..1 of the animation) the drop lets go
const BLOCK_HEIGHT = 116, DRIP_SPACE = 44;

// One splash state for the whole app (the card is redrawn often, the paint keeps going)
const splash = { under: null, over: null, from: null, start: 0, running: false };

/** Tells the paint block about the colour being shown. Starts a splash if it's very different. */
function splashColor(color) {
  if (!splash.over) { splash.under = splash.over = splash.from = color; return; }
  // If the animation was stopped (e.g. the page was hidden), finish it now
  if (splash.running && performance.now() - splash.start > 1600) { splash.running = false; splash.under = splash.over; }
  if (hex(color) === hex(splash.over)) return;
  const big = deltaE(toLab(color), toLab(splash.from)) > S.data.settings.splashDifference;
  if (motionOn() && big && !splash.running) {
    splash.under = splash.over;
    splash.over = color;
    splash.from = color;
    splash.start = performance.now();
    splash.running = true;
    requestAnimationFrame(splashFrame);
  } else {
    // Small change (camera noise, dragging a slider), or a splash is already playing
    splash.over = color;
    if (!splash.running) {
      splash.under = color;
      if (!motionOn()) splash.from = color;
    }
  }
  drawSplashes();
}

function splashFrame(now) {
  const t = Math.min(1, (now - splash.start) / 1500);
  drawSplashes(t);
  if (t < 1) requestAnimationFrame(splashFrame);
  else { splash.running = false; splash.under = splash.over; drawSplashes(); }
}

function dropStretch(t) {
  if (t < 0.4) return 0;
  if (t < RELEASE) { const k = (t - 0.4) / (RELEASE - 0.4); return 0.3 * k * k; }
  const u = (t - RELEASE) / (1 - RELEASE);
  return 0.3 * Math.exp(-4 * u) * Math.cos(9 * u);
}

/** The paint block and its drips as ONE outline: each drip narrows to a neck and ends in a round drop. */
function paintShape(ctx, w, h, drips) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, h);
  for (const [cx, r, bottom] of [...drips].sort((a, b) => b[0] - a[0])) {
    const flare = r * 1.9, neck = r * 0.4, cy = bottom - r, neckY = h + (cy - h) * 0.45;
    ctx.lineTo(cx + flare, h);
    ctx.bezierCurveTo(cx + flare * 0.45, h, cx + neck, neckY - (neckY - h) * 0.5, cx + neck, neckY);
    ctx.bezierCurveTo(cx + neck, neckY + (cy - neckY) * 0.4, cx + r, cy - (cy - neckY) * 0.6, cx + r, cy);
    ctx.arc(cx, cy, r, 0, Math.PI, false);
    ctx.bezierCurveTo(cx - r, cy - (cy - neckY) * 0.6, cx - neck, neckY + (cy - neckY) * 0.4, cx - neck, neckY);
    ctx.bezierCurveTo(cx - neck, neckY - (neckY - h) * 0.5, cx - flare * 0.45, h, cx - flare, h);
  }
  ctx.lineTo(0, h);
  ctx.closePath();
}

function teardrop(ctx, cx, cy, r, tip) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - tip);
  ctx.bezierCurveTo(cx + r * 0.2, cy - tip * 0.6, cx + r, cy - r * 0.8, cx + r, cy);
  ctx.arc(cx, cy, r, 0, Math.PI, false);
  ctx.bezierCurveTo(cx - r, cy - r * 0.8, cx - r * 0.2, cy - tip * 0.6, cx, cy - tip);
  ctx.closePath();
}

/** The new paint pouring down from the top, with a wavy front edge that calms down as it finishes. */
function pourPath(ctx, w, bottom, t, maxWave) {
  const fill = fastOutSlowIn(Math.min(1, Math.max(0, t / 0.55)));
  const wave = maxWave * Math.sin(Math.PI * fill);
  const level = -wave + fill * (bottom + 2 * wave);
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(w, -1);
  const steps = 32;
  for (let i = steps; i >= 0; i--) {
    const x = (w * i) / steps;
    ctx.lineTo(x, level + wave * Math.sin((x / w) * 3 * Math.PI + t * 12));
  }
  ctx.closePath();
}

function drawSplashes(t = splash.running ? Math.min(1, (performance.now() - splash.start) / 1500) : 1) {
  if (t >= 1 && splash.running) { splash.running = false; splash.under = splash.over; }
  document.querySelectorAll("canvas.splash").forEach((canvas) => drawSplash(canvas, t));
}

function drawSplash(canvas, t) {
  if (!splash.over) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, H = BLOCK_HEIGHT + DRIP_SPACE;
  if (!w) return;
  if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(H * dpr); }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, H);
  const h = BLOCK_HEIGHT, space = DRIP_SPACE;
  const animating = t < 1;
  const hc = highContrastOn();
  const edge = getComputedStyle(document.body).getPropertyValue(hc ? "--outline" : "--outline-soft").trim();

  const drips = DRIPS.map((d, i) => {
    let length = d.length;
    if (animating) {
      const k = Math.min(1, Math.max(0, (t - 0.25 - i * 0.05) / 0.6));
      length += 0.22 * Math.sin(Math.PI * k) * Math.exp(-1.5 * k);
      if (i === FALLING_DRIP) length += dropStretch(t);
    }
    return [d.x * w, d.radius, Math.max(h + d.radius * 2.6, h + space * length)];
  });

  ctx.save();
  paintShape(ctx, w, h, drips);
  ctx.clip();
  ctx.fillStyle = css(splash.under);
  ctx.fillRect(0, 0, w, H);
  ctx.fillStyle = css(splash.over);
  if (animating) { pourPath(ctx, w, h + space, t, 5); ctx.fill(); } else ctx.fillRect(0, 0, w, H);
  if (!hc) {
    // A small shine on each drip makes it look wet
    ctx.fillStyle = "rgba(255,255,255,0.32)";
    drips.forEach(([cx, r, bottom]) => {
      ctx.beginPath(); ctx.arc(cx - r * 0.38, bottom - r * 1.35, r * 0.3, 0, Math.PI * 2); ctx.fill();
    });
  }
  ctx.restore();
  // Thin edge so white paint still shows on a white card
  paintShape(ctx, w, h, drips);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // The drop that falls off: speeds up like real falling, stretches a little, and fades away
  if (animating && t >= RELEASE) {
    const u = (t - RELEASE) / (1 - RELEASE);
    const d = DRIPS[FALLING_DRIP];
    const cx = d.x * w, r0 = d.radius;
    const startY = Math.max(h + r0 * 2.6, h + space * (d.length + dropStretch(RELEASE))) - r0;
    const y = startY + (H - startY) * u * u;
    const r = r0 * (0.85 - 0.25 * u);
    const alpha = 1 - u * u * u;
    ctx.globalAlpha = alpha;
    teardrop(ctx, cx, y, r, r * (2.1 + 0.7 * u));
    ctx.fillStyle = css(splash.over);
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.stroke();
    if (!hc) {
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      ctx.beginPath(); ctx.arc(cx - r * 0.38, y - r * 0.35, r * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/* ---------- the crosshair in the middle of the camera ----------
   A ring filled with the colour it sees (black + white edge shows on anything).
   Around it, a rainbow ring slowly turns while the camera is live, and fills with the colour when frozen. */
const crosshair = { angle: 0, last: 0, pulseStart: 0 };

function drawCrosshair(now) {
  const canvas = document.getElementById("crosshair");
  if (!canvas) { crosshair.last = 0; return; }
  const frozen = S.identify.frozen;
  if (crosshair.last && !frozen && motionOn()) crosshair.angle += ((now - crosshair.last) / 5000) * 360;
  crosshair.last = now;
  const dpr = window.devicePixelRatio || 1, size = 96;
  if (canvas.width !== size * dpr) { canvas.width = canvas.height = size * dpr; }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);
  const c = size / 2, r = 26;
  const fill = css(S.color);
  ctx.save();
  ctx.translate(c, c);
  ctx.rotate((crosshair.angle * Math.PI) / 180);
  if (frozen) ctx.strokeStyle = fill;
  else {
    const g = ctx.createConicGradient(0, 0, 0);
    SPECTRUM.forEach((col, i) => g.addColorStop(i / (SPECTRUM.length - 1), col));
    ctx.strokeStyle = g;
  }
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, r + 11, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  const ring = (radius, color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.arc(c, c, radius, 0, Math.PI * 2); ctx.stroke(); };
  ring(r + 11, "#000", 1);
  ring(r + 3, "#000", 3);
  ring(r, "#fff", 4);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(c, c, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(c, c, 7, 0, Math.PI * 2); ctx.fill();
  requestAnimationFrame(drawCrosshair);
}

/** The circle bounces and the screen flashes white when the colour is frozen. */
function freezeEffect() {
  if (!motionOn()) return;
  const cross = document.getElementById("crosshair");
  cross?.animate([{ transform: "translate(-50%,-50%) scale(1.35)" }, { transform: "translate(-50%,-50%) scale(0.92)" },
    { transform: "translate(-50%,-50%) scale(1.04)" }, { transform: "translate(-50%,-50%) scale(1)" }], { duration: 600, easing: "ease-out" });
  document.querySelector(".camera .flash")?.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 400 });
}

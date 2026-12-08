/* =========================================================
   Colour Closet (web version): colours
   A JavaScript copy of the app's color/ folder
   (ColorMath.kt, ColorNames.kt, ColorAnalysis.kt, DominantColors.kt, ColorVision.kt),
   so the web version names and matches colours exactly like the Android app.
   A colour is { r, g, b } with values 0..255.
   ========================================================= */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const rgb = (r, g, b) => ({ r, g, b });

/** Hex code like "#1E3A8A". */
function hex(c) {
  return "#" + [c.r, c.g, c.b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function fromHex(h) {
  const n = parseInt(h.replace("#", ""), 16);
  return rgb((n >> 16) & 255, (n >> 8) & 255, n & 255);
}

/* ---------- HSV: hue (0..360), saturation (0..1), value/brightness (0..1) ---------- */
function toHsv(c) {
  const rf = c.r / 255, gf = c.g / 255, bf = c.b / 255;
  const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf);
  const delta = max - min;
  let h;
  if (delta === 0) h = 0;
  else if (max === rf) h = 60 * (((gf - bf) / delta) % 6);
  else if (max === gf) h = 60 * ((bf - rf) / delta + 2);
  else h = 60 * ((rf - gf) / delta + 4);
  if (h < 0) h += 360;
  return { h, s: max === 0 ? 0 : delta / max, v: max };
}

function fromHsv(h, s, v) {
  const hue = ((h % 360) + 360) % 360;
  const c = v * s;                                   // chroma: how much "colour" there is
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = v - c;
  const [r1, g1, b1] = [
    [c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x],
  ][Math.min(5, Math.floor(hue / 60))];
  const to255 = (f) => clamp(Math.round((f + m) * 255), 0, 255);
  return rgb(to255(r1), to255(g1), to255(b1));
}

/** Rotates the hue around the colour wheel, keeping saturation and brightness. */
function rotateHue(c, degrees) {
  const hsv = toHsv(c);
  return fromHsv(hsv.h + degrees, hsv.s, hsv.v);
}

/* ---------- CMYK (printing colours), each 0..1 ---------- */
function toCmyk(c) {
  const rf = c.r / 255, gf = c.g / 255, bf = c.b / 255;
  const k = 1 - Math.max(rf, gf, bf);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 1 };
  return { c: (1 - rf - k) / (1 - k), m: (1 - gf - k) / (1 - k), y: (1 - bf - k) / (1 - k), k };
}

/* ---------- CIELAB: distances here match how different colours LOOK ---------- */
function channelToLinear(v255) {
  const v = v255 / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/** Linear light (0..1) back to a 0..255 sRGB channel. */
function linearToChannel(linear) {
  const v = clamp(linear, 0, 1);
  const s = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return clamp(Math.round(s * 255), 0, 255);
}

/** How bright the colour looks (0 = black, 1 = white). */
function relativeLuminance(c) {
  return 0.2126 * channelToLinear(c.r) + 0.7152 * channelToLinear(c.g) + 0.0722 * channelToLinear(c.b);
}

function toLab(c) {
  const rl = channelToLinear(c.r), gl = channelToLinear(c.g), bl = channelToLinear(c.b);
  // sRGB -> XYZ (D65 white point), then normalize by the white point
  const x = (0.4124 * rl + 0.3576 * gl + 0.1805 * bl) / 0.95047;
  const y = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
  const z = (0.0193 * rl + 0.1192 * gl + 0.9505 * bl) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/** "Delta E": how different two colours look. Under ~2.3 most people can't tell them apart. */
function deltaE(a, b) {
  return Math.hypot(a.l - b.l, a.a - b.a, a.b - b.b);
}

/* ---------- colour names people actually use for clothes (same list as the app) ---------- */
const COLOR_NAMES = [
  ["Black", 0, 0, 0], ["Charcoal", 54, 69, 79], ["Dark Gray", 90, 90, 90], ["Gray", 128, 128, 128],
  ["Light Gray", 200, 200, 200], ["White", 255, 255, 255], ["Ivory", 255, 255, 240], ["Cream", 255, 253, 208],
  ["Beige", 222, 204, 170], ["Tan", 210, 180, 140], ["Camel", 193, 154, 107], ["Khaki", 195, 176, 145],
  ["Stone", 170, 162, 150], ["Taupe", 120, 104, 90], ["Mocha", 112, 78, 58], ["Brown", 139, 69, 19],
  ["Chocolate", 92, 51, 23], ["Rosewood", 112, 70, 72], ["Maroon", 128, 0, 0], ["Burgundy", 128, 0, 32],
  ["Dark Red", 170, 20, 20], ["Red", 255, 0, 0], ["Crimson", 220, 20, 60], ["Coral", 255, 127, 80],
  ["Salmon", 250, 128, 114], ["Peach", 255, 203, 164], ["Dusty Rose", 196, 136, 140], ["Blush", 242, 205, 205],
  ["Light Pink", 255, 182, 193], ["Pink", 255, 140, 180], ["Hot Pink", 255, 20, 147], ["Magenta", 255, 0, 255],
  ["Plum", 142, 69, 133], ["Purple", 128, 0, 128], ["Violet", 143, 0, 255], ["Mauve", 176, 138, 168],
  ["Lavender", 200, 180, 230], ["Eggplant", 92, 70, 112], ["Dusty Purple", 130, 105, 150], ["Indigo", 75, 0, 130],
  ["Navy", 0, 0, 128], ["Navy", 30, 40, 80], ["Dark Blue", 0, 0, 180], ["Blue", 0, 0, 255],
  ["Royal Blue", 65, 105, 225], ["Denim", 21, 96, 189], ["Slate", 84, 98, 114], ["Slate Gray", 112, 128, 144],
  ["Steel Blue", 70, 130, 180], ["Powder Blue", 176, 210, 230], ["Sky Blue", 135, 206, 235], ["Light Blue", 173, 216, 230],
  ["Turquoise", 64, 224, 208], ["Cyan", 0, 255, 255], ["Teal", 0, 128, 128], ["Mint", 170, 240, 200],
  ["Lime", 50, 205, 50], ["Green", 0, 160, 0], ["Dark Green", 0, 100, 0], ["Hunter Green", 60, 105, 85],
  ["Moss", 108, 108, 72], ["Sage", 156, 175, 136], ["Olive Green", 85, 107, 47], ["Olive", 128, 128, 0],
  ["Mustard", 225, 173, 1], ["Yellow", 255, 255, 0], ["Light Yellow", 255, 250, 160], ["Gold", 255, 200, 0],
  ["Orange", 255, 140, 0], ["Rust", 183, 65, 14],
].map(([name, r, g, b]) => ({ name, color: rgb(r, g, b), lab: toLab(rgb(r, g, b)) }));

/** The name whose colour looks most similar (smallest Delta E). */
function colorName(c) {
  const lab = toLab(c);
  let best = COLOR_NAMES[0], bestD = Infinity;
  for (const n of COLOR_NAMES) {
    const d = deltaE(lab, n.lab);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best.name;
}

/* ---------- everything the app says about one colour ---------- */
function analyzeColor(c) {
  const hsv = toHsv(c);
  const lab = toLab(c);
  // Very gray or very dark colours don't really have a hue, so they are "neutral".
  const temperature =
    hsv.s < 0.15 || hsv.v < 0.15 ? "Neutral" : hsv.h < 75 || hsv.h >= 300 ? "Warm" : "Cool";
  const lightness = lab.l >= 70 ? "Light" : lab.l <= 35 ? "Dark" : "Medium";
  const saturation = hsv.s < 0.15 ? "Grayish" : hsv.s < 0.5 ? "Muted" : "Vivid";
  const name = colorName(c);
  const complementary = rotateHue(c, 180);

  let description = `${name} is a ${lightness.toLowerCase()}, ${saturation.toLowerCase()}, ${temperature.toLowerCase()} colour. `;
  if (temperature === "Neutral") {
    description += "Neutral colours match almost anything, so they are easy to wear with bright pieces.";
  } else {
    description += `Its complementary (opposite) colour is ${colorName(complementary)}, which makes it stand out. ` +
      "For a calm look, pair it with similar colours next to it on the wheel.";
  }

  return {
    color: c, name, hsv, lab, cmyk: toCmyk(c), temperature, lightness, saturation, complementary,
    analogous: [rotateHue(c, -30), rotateHue(c, 30)],
    triadic: [rotateHue(c, 120), rotateHue(c, 240)],
    description,
  };
}

/* ---------- main colours in a picture (DominantColors.kt) ----------
   data: RGBA bytes from canvas getImageData; mask: optional array of true/false per pixel.
   Returns [{ color, share }] where share is the part of the item's pixels in that colour. */
function dominantColors(data, width, height, count = 4, mask = null) {
  const counts = new Int32Array(512);
  const sumR = new Float64Array(512), sumG = new Float64Array(512), sumB = new Float64Array(512);
  // With a mask we look at the whole photo; without one, only the middle 70%
  const x0 = mask ? 0 : Math.floor(width * 15 / 100), x1 = mask ? width : Math.floor(width * 85 / 100);
  const y0 = mask ? 0 : Math.floor(height * 15 / 100), y1 = mask ? height : Math.floor(height * 85 / 100);
  let total = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = y * width + x;
      if (mask && !mask[i]) continue;
      const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
      const bucket = (r >> 5) * 64 + (g >> 5) * 8 + (b >> 5);
      counts[bucket]++; sumR[bucket] += r; sumG[bucket] += g; sumB[bucket] += b;
      total++;
    }
  }
  const order = [...counts.keys()].sort((a, b) => counts[b] - counts[a]);
  const result = [];
  for (const bucket of order) {
    const n = counts[bucket];
    if (n === 0 || result.length >= count) break;
    const color = rgb(Math.floor(sumR[bucket] / n), Math.floor(sumG[bucket] / n), Math.floor(sumB[bucket] / n));
    const lab = toLab(color);
    // Skip colours that look nearly the same as one we already have
    const same = result.find((r) => deltaE(toLab(r.color), lab) < 15);
    if (same) same.share += n / total;
    else result.push({ color, share: n / total });
  }
  return result;
}

/* ---------- guesses the pattern on the fabric from its edges (PatternDetector.kt) ---------- */
const EDGE_STRENGTH = 80;
const STRIPE_CROSSINGS = 8;

function detectPattern(data, width, height, mask = null) {
  const n = width * height;
  const light = new Float32Array(n);
  for (let i = 0; i < n; i++) light[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  const inside = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (mask) inside[i] = mask[i] ? 1 : 0;
    else {
      const x = i % width, y = Math.floor(i / width);
      inside[i] = x >= Math.floor(width * 15 / 100) && x < Math.floor(width * 85 / 100) &&
        y >= Math.floor(height * 15 / 100) && y < Math.floor(height * 85 / 100) ? 1 : 0;
    }
  }
  const l = (x, y) => light[y * width + x];
  const deepInside = (x, y) => {
    // Skip pixels near the item's outline, where the background would make fake edges
    for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) {
      if (!inside[(y + dy) * width + (x + dx)]) return false;
    }
    return true;
  };

  const directions = new Float64Array(12);
  let area = 0, edges = 0, sumCos = 0, sumSin = 0, sumStrength = 0;
  const isEdge = new Uint8Array(n);
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      if (!deepInside(x, y)) continue;
      area++;
      // Sobel filter: how fast the brightness changes left-right (gx) and up-down (gy)
      const gx = (l(x + 1, y - 1) + 2 * l(x + 1, y) + l(x + 1, y + 1)) - (l(x - 1, y - 1) + 2 * l(x - 1, y) + l(x - 1, y + 1));
      const gy = (l(x - 1, y + 1) + 2 * l(x, y + 1) + l(x + 1, y + 1)) - (l(x - 1, y - 1) + 2 * l(x, y - 1) + l(x + 1, y - 1));
      const strength = Math.hypot(gx, gy);
      if (strength < EDGE_STRENGTH) continue;
      edges++;
      isEdge[y * width + x] = 1;
      const angle = Math.atan2(gy, gx);
      sumCos += strength * Math.cos(2 * angle);
      sumSin += strength * Math.sin(2 * angle);
      sumStrength += strength;
      const degrees = (((angle * 180 / Math.PI) % 180) + 180) % 180;
      directions[Math.floor(degrees / 15) % 12] += strength;
    }
  }

  if (area < 50 || edges / area < 0.05) return "SOLID";

  const sameWay = Math.hypot(sumCos, sumSin) / sumStrength;
  if (sameWay > 0.5) {
    // Real stripes repeat; folds and seams also face one way, but there are only a few of them.
    let rowCrossings = 0, columnCrossings = 0;
    for (let y = 1; y < height; y++) for (let x = 1; x < width; x++) {
      const i = y * width + x;
      if (isEdge[i] && !isEdge[i - 1]) rowCrossings++;
      if (isEdge[i] && !isEdge[i - width]) columnCrossings++;
    }
    const perHundred = 100 * Math.max(rowCrossings, columnCrossings) / area;
    return perHundred >= STRIPE_CROSSINGS ? "STRIPES" : "SOLID";
  }

  // Two main directions at a right angle = checks / plaid
  const smooth = [...directions].map((_, i) => directions[(i + 11) % 12] + directions[i] + directions[(i + 1) % 12]);
  const first = smooth.indexOf(Math.max(...smooth));
  const second = [5, 6, 7].map((k) => (first + k) % 12).reduce((a, b) => (smooth[b] > smooth[a] ? b : a));
  const all = directions.reduce((a, b) => a + b, 0);
  const inTwoDirections = (smooth[first] + smooth[second]) / all;
  if (smooth[second] >= 0.5 * smooth[first] && inTwoDirections >= 0.7) return "CHECKS";
  return "PRINT";
}

/* ---------- finding the item in the photo ----------
   The app uses Google ML Kit to cut the item out of the background. That isn't available on the web,
   so this is a simpler version: it reads the background colour from the edges of the photo and keeps
   the pixels that look clearly different from it. Works best on a plain background, like the app asks. */
function findItem(data, width, height) {
  const border = [];
  const step = Math.max(1, Math.floor(Math.min(width, height) / 40));
  for (let x = 0; x < width; x += step) { border.push(x); border.push((height - 1) * width + x); }
  for (let y = 0; y < height; y += step) { border.push(y * width); border.push(y * width + width - 1); }
  // The common edge colours are the background (a wall and a door can be two colours)
  const bgLabs = dominantColors(
    Uint8ClampedArray.from(border.flatMap((i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2], 255])),
    border.length, 1, 3, new Array(border.length).fill(true),
  ).filter((c, i) => i === 0 || c.share >= 0.1).map((c) => toLab(c.color));
  const labs = new Array(width * height);
  for (let i = 0; i < width * height; i++) labs[i] = toLab(rgb(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]));
  const bgDistance = (i) => Math.min(...bgLabs.map((b) => deltaE(labs[i], b)));
  // Background = background-colored pixels joined to the edge. Spots inside the item that only
  // look a bit like the background stay part of it; spots that are exactly the background
  // (like the gap inside a bag's handle) are background too.
  const isBg = new Uint8Array(width * height);
  const queue = [];
  for (let x = 0; x < width; x++) queue.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y++) queue.push(y * width, y * width + width - 1);
  while (queue.length) {
    const i = queue.pop();
    if (isBg[i] || bgDistance(i) > 18) continue;
    isBg[i] = 1;
    const x = i % width, y = (i - x) / width;
    if (x > 0) queue.push(i - 1);
    if (x < width - 1) queue.push(i + 1);
    if (y > 0) queue.push(i - width);
    if (y < height - 1) queue.push(i + width);
  }
  for (let i = 0; i < width * height; i++) if (!isBg[i] && bgDistance(i) <= 6) isBg[i] = 1;
  const mask = new Array(width * height);
  let count = 0;
  for (let i = 0; i < width * height; i++) { mask[i] = !isBg[i]; if (mask[i]) count++; }
  // Almost nothing, or almost everything: probably not a plain background, so don't trust it
  const share = count / (width * height);
  return share < 0.03 || share > 0.92 ? null : mask;
}

/* ---------- kinds of colour vision (ColorVision.kt; Machado, Oliveira & Fernandes 2009) ---------- */
const VISIONS = {
  TYPICAL: { label: "Typical colour vision", description: "No changes.", matrix: null },
  PROTAN: {
    label: "Red-weak (protanopia)", description: "Reds look darker and can be mixed up with greens and browns.",
    matrix: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  },
  DEUTAN: {
    label: "Green-weak (deuteranopia)", description: "The most common kind. Reds, greens, browns and oranges can look alike.",
    matrix: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.011820, 0.042940, 0.968881],
  },
  TRITAN: {
    label: "Blue-yellow (tritanopia)", description: "Blues can look like greens, and yellows like pinks or light grays.",
    matrix: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.303900],
  },
  MONOCHROMACY: { label: "No colour (monochromacy)", description: "Only light and dark can be seen, no colours.", matrix: null },
};

/** Roughly how a colour looks with this kind of colour vision. */
function simulateVision(c, vision) {
  if (vision === "TYPICAL") return c;
  const r = channelToLinear(c.r), g = channelToLinear(c.g), b = channelToLinear(c.b);
  const m = VISIONS[vision].matrix;
  if (!m) {
    const y = linearToChannel(0.2126 * r + 0.7152 * g + 0.0722 * b);
    return rgb(y, y, y);
  }
  return rgb(
    linearToChannel(m[0] * r + m[1] * g + m[2] * b),
    linearToChannel(m[3] * r + m[4] * g + m[5] * b),
    linearToChannel(m[6] * r + m[7] * g + m[8] * b),
  );
}

/** True if two colours are clearly different, but probably look alike with this colour vision. */
function looksAlike(a, b, vision) {
  if (vision === "TYPICAL") return false;
  const really = deltaE(toLab(a), toLab(b));
  const seen = deltaE(toLab(simulateVision(a, vision)), toLab(simulateVision(b, vision)));
  return really >= 20 && seen < 15;
}

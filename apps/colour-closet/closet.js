/* =========================================================
   Colour Closet (web version): the closet, matching and outfits
   A JavaScript copy of the app's closet/ and weather/ logic
   (ClothingItem.kt, Matching.kt, Outfits.kt, Recommend.kt, Weather.kt, Samples.kt).
   An item looks like:
   { id, name, category, color, extraColors, pattern, occasions, warmth, photo, addedAt, sample }
   ========================================================= */

const CATEGORIES = {
  SHIRTS: { label: "Shirts", singular: "Shirt", slot: "TOP" },
  PANTS: { label: "Pants", singular: "Pants", slot: "BOTTOM" },
  SKIRTS: { label: "Skirts", singular: "Skirt", slot: "BOTTOM" },
  DRESSES: { label: "Dresses", singular: "Dress", slot: "ONE_PIECE" },
  SHOES: { label: "Shoes", singular: "Shoes", slot: "FEET" },
  BAGS: { label: "Bags", singular: "Bag", slot: "BAG" },
  JEWELLERY: { label: "Jewellery", singular: "Jewellery", slot: "ACCESSORY" },
};
const CATEGORY_ORDER = Object.keys(CATEGORIES);

const PATTERNS = {
  SOLID: { label: "Plain", description: "One plain colour, no pattern" },
  STRIPES: { label: "Stripes", description: "Lines going one way" },
  CHECKS: { label: "Checks / plaid", description: "Lines crossing each other" },
  PRINT: { label: "Print", description: "Dots, flowers, logos or other prints" },
};
/** Patterned pieces are "busy": wear one at a time. */
const isBusy = (pattern) => pattern !== "SOLID";

const OCCASIONS = {
  SCHOOL: { label: "School", tip: "Comfortable pieces you can sit and move in all day." },
  FORMAL: { label: "Formal", tip: "Plain pieces in calm colours like black, navy, white, gray or beige look the dressiest. Skip busy patterns." },
  SPORT: { label: "Sport", tip: "Stretchy, breathable clothes and sports shoes. Leave jewellery at home so it doesn't get lost or hurt you." },
  HOME: { label: "Home", tip: "Comfy clothes for staying in, like pajamas or loungewear." },
};

const WARMTH = {
  LIGHT: { label: "Hot days", description: "Light and thin, like a T-shirt, shorts or a summer dress" },
  WARM: { label: "Cold days", description: "Warm and thick, like a sweater, a coat or boots" },
};

const MATCH_TYPES = {
  NEUTRAL: { order: 0, label: "Neutral", reason: "Neutral colours go with almost everything." },
  SAME_COLOR: { order: 1, label: "Same colour family", reason: "Different shades of one colour look calm and put together." },
  ANALOGOUS: { order: 2, label: "Neighbors", reason: "Colours next to each other on the wheel blend nicely." },
  COMPLEMENTARY: { order: 3, label: "Opposites", reason: "Opposite colours make each other stand out." },
  TRIADIC: { order: 4, label: "Triangle", reason: "Colours evenly spaced on the wheel look playful and balanced." },
};

/* ---------- describing an item ---------- */
const typeLabel = (item) => CATEGORIES[item.category].singular;
const patternLabel = (item) => PATTERNS[item.pattern].label;

/** The colour names on the item, main one first, like "Navy & White". */
function itemColorNames(item) {
  return [...new Set([item.color, ...item.extraColors].map(colorName))].join(" & ");
}

/** Short description for lists, like "Navy & White, stripes · Shirt". */
function itemSummary(item) {
  let s = itemColorNames(item);
  if (isBusy(item.pattern)) s += `, ${patternLabel(item).toLowerCase()}`;
  return `${s} · ${typeLabel(item)}`;
}

/* ---------- where and when it can be worn ---------- */
const HOME_WORDS = /pajama|pyjama|\bpjs?\b|sleep|night ?gown|nightie|nightwear|lounge|\brobe|bathrobe/i;

/** Only for home: marked only "Home", or not marked at all but named like sleepwear. */
function homeOnly(item) {
  const occ = item.occasions;
  return (occ.length === 1 && occ[0] === "HOME") || (occ.length === 0 && HOME_WORDS.test(item.name));
}

/** Can these two kinds of pieces be part of one outfit? */
function canWearTogether(a, b) {
  const sa = CATEGORIES[a].slot, sb = CATEGORIES[b].slot;
  if (sa === sb) return false;
  const clothes = ["TOP", "BOTTOM"];
  if ((sa === "ONE_PIECE" && clothes.includes(sb)) || (sb === "ONE_PIECE" && clothes.includes(sa))) return false;
  return true;
}

/** Do these two pieces suit the same places? */
function sameOccasion(a, b) {
  if (homeOnly(a) || homeOnly(b)) {
    const homeOk = (x) => homeOnly(x) || x.occasions.includes("HOME");
    return homeOk(a) && homeOk(b);
  }
  if (a.occasions.length === 0 || b.occasions.length === 0) return true;
  return a.occasions.some((o) => b.occasions.includes(o));
}

/* ---------- colour rules (Matching.kt) ---------- */

/** Colours that work like neutrals in fashion: grays, black, white, beige/tan/camel/khaki, and navy. */
function isFashionNeutral(c) {
  const hsv = toHsv(c);
  if (hsv.s < 0.15 || hsv.v < 0.15) return true;
  if (hsv.h >= 20 && hsv.h <= 50 && hsv.s < 0.45) return true;
  if (hsv.h >= 200 && hsv.h <= 250 && hsv.v < 0.45) return true;
  return false;
}

function hueDistance(a, b) {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

/** How two colours match ("NEUTRAL", "SAME_COLOR", ...), or null if they don't follow a colour rule. */
function matchType(a, b) {
  if (isFashionNeutral(a) || isFashionNeutral(b)) return "NEUTRAL";
  const d = hueDistance(toHsv(a).h, toHsv(b).h);
  if (d <= 15) return "SAME_COLOR";
  if (d <= 45) return "ANALOGOUS";
  if (d >= 150) return "COMPLEMENTARY";
  if (d >= 105 && d <= 135) return "TRIADIC";
  return null;
}

/** About equally light or dark, so next to each other they can blur together. */
const lowContrast = (a, b) => Math.abs(toLab(a).l - toLab(b).l) < 12;

/** How two items match by colour (the other colours on each must go too), or null. */
function matchItems(a, b) {
  const main = matchType(a.color, b.color);
  if (!main) return null;
  if (a.extraColors.some((c) => !matchType(c, b.color))) return null;
  if (b.extraColors.some((c) => !matchType(c, a.color))) return null;
  return main;
}

/** Two patterned pieces can clash. Jewellery is small, so it doesn't count. */
const patternsClash = (a, b) =>
  isBusy(a.pattern) && isBusy(b.pattern) && a.category !== "JEWELLERY" && b.category !== "JEWELLERY";

const goTogether = (a, b) =>
  canWearTogether(a.category, b.category) && sameOccasion(a, b) && matchItems(a, b) !== null && !patternsClash(a, b);

/** Items that can be worn with [item], best matches first. Only from the chosen categories ([suggestFrom]). */
function findMatches(item, closet, suggestFrom = CATEGORY_ORDER) {
  return closet
    .filter((o) => o.id !== item.id && suggestFrom.includes(o.category) && canWearTogether(item.category, o.category) && sameOccasion(item, o) && !patternsClash(item, o))
    .map((o) => ({ item: o, type: matchItems(item, o), lowContrast: lowContrast(item.color, o.color) }))
    .filter((m) => m.type)
    .sort((a, b) => MATCH_TYPES[a.type].order - MATCH_TYPES[b.type].order ||
      CATEGORY_ORDER.indexOf(a.item.category) - CATEGORY_ORDER.indexOf(b.item.category));
}

/* ---------- colour groups for the closet's colour filter (ClosetListScreen.kt) ---------- */
const CLOSET_COLOR_GROUPS = ["Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Pink", "Brown", "Black", "Gray", "White"];

function colorGroup(color) {
  const name = colorName(color);
  const groups = {
    Black: ["Black", "Charcoal", "Dark Gray"],
    Gray: ["Gray", "Light Gray", "Slate", "Slate Gray"],
    White: ["White", "Ivory", "Cream"],
    Brown: ["Brown", "Chocolate", "Mocha", "Taupe", "Tan", "Beige", "Camel", "Khaki", "Stone"],
    Red: ["Red", "Dark Red", "Crimson", "Maroon", "Burgundy", "Rosewood"],
    Orange: ["Orange", "Rust", "Coral"],
    Yellow: ["Yellow", "Light Yellow", "Gold", "Mustard"],
    Green: ["Green", "Dark Green", "Hunter Green", "Lime", "Mint", "Moss", "Sage", "Olive", "Olive Green"],
    Blue: ["Blue", "Dark Blue", "Royal Blue", "Navy", "Denim", "Sky Blue", "Light Blue", "Powder Blue", "Steel Blue", "Indigo", "Cyan", "Turquoise", "Teal"],
    Purple: ["Purple", "Violet", "Plum", "Eggplant", "Dusty Purple", "Lavender", "Mauve"],
    Pink: ["Pink", "Light Pink", "Hot Pink", "Magenta", "Salmon", "Peach", "Dusty Rose", "Blush"],
  };
  for (const [group, names] of Object.entries(groups)) if (names.includes(name)) return group;
  const { h, s, v } = toHsv(color);
  if (v < 0.2) return "Black";
  if (s < 0.15) return v > 0.8 ? "White" : "Gray";
  if (h >= 345 || h <= 15) return "Red";
  if (h <= 45) return s < 0.4 ? "Brown" : "Orange";
  if (h <= 70) return s < 0.4 ? "Brown" : "Yellow";
  if (h <= 165) return "Green";
  if (h <= 260) return "Blue";
  if (h <= 315) return "Purple";
  return "Pink";
}

const matchesColorGroup = (item, group) =>
  !group || colorGroup(item.color) === group || item.extraColors.some((c) => colorGroup(c) === group);

/* ---------- whole outfits (Outfits.kt) ---------- */
const BASES = [["SHIRTS", "PANTS"], ["SHIRTS", "SKIRTS"], ["DRESSES"]];
const EXTRAS = ["SHOES", "BAGS", "JEWELLERY"];
const BASE_CATEGORIES = new Set(BASES.flat());
const BEAM = 60;
const PAIR_SCORE = { NEUTRAL: 1.0, SAME_COLOR: 1.5, ANALOGOUS: 1.6, COMPLEMENTARY: 1.4, TRIADIC: 1.1 };
const bigPieces = (a, b) => a.category !== "JEWELLERY" && b.category !== "JEWELLERY";

function outfitScore(items) {
  if (items.length < 2) return 0;
  let total = 0, pairs = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    const t = matchItems(a, b);
    const pair = t ? PAIR_SCORE[t] : 0;
    total += bigPieces(a, b) && lowContrast(a.color, b.color) ? pair * 0.85 : pair;
    pairs++;
  }
  return total / pairs + 0.12 * items.length;
}

/**
 * Whole outfits from the closet where every piece goes with every other piece.
 * anchor: if given, every outfit is built around this item.
 */
function suggestOutfits(closet, include, anchor = null, limit = 8) {
  const allowed = new Set([...include, ...(anchor ? [anchor.category] : [])]);
  const pool = closet.filter((i) => !anchor || i.id !== anchor.id);
  const found = [];

  for (const base of BASES) {
    if (!base.every((c) => allowed.has(c))) continue;
    if (anchor && BASE_CATEGORIES.has(anchor.category) && !base.includes(anchor.category)) continue;

    let partial = [[]];
    for (const category of [...base, ...EXTRAS.filter((c) => allowed.has(c))]) {
      const isAnchorSlot = anchor && category === anchor.category;
      const required = base.includes(category) || isAnchorSlot;
      const options = isAnchorSlot ? [anchor] : pool.filter((i) => i.category === category);
      const next = [];
      for (const outfit of partial) {
        const fits = options.filter((option) => outfit.every((o) => goTogether(option, o)));
        fits.forEach((f) => next.push([...outfit, f]));
        if (fits.length === 0 && !required) next.push(outfit);
      }
      partial = next.sort((a, b) => outfitScore(b) - outfitScore(a)).slice(0, BEAM);
      if (partial.length === 0) break;
    }
    partial.filter((o) => o.length >= 2).forEach((o) => found.push({ items: o, score: outfitScore(o) }));
  }

  // Best first, no repeated top + bottom, and no piece in too many outfits
  const chosen = [];
  const usedBases = new Set();
  const timesUsed = {};
  for (const outfit of found.sort((a, b) => b.score - a.score)) {
    if (chosen.length >= limit) break;
    const baseKey = outfit.items.filter((i) => BASE_CATEGORIES.has(i.category)).map((i) => i.id).sort().join("|");
    if (usedBases.has(baseKey)) continue;
    if (outfit.items.some((i) => (!anchor || i.id !== anchor.id) && (timesUsed[i.id] || 0) >= 3)) continue;
    chosen.push(outfit);
    usedBases.add(baseKey);
    outfit.items.forEach((i) => (timesUsed[i.id] = (timesUsed[i.id] || 0) + 1));
  }
  return chosen;
}

/** Plain-language reasons why the outfit works. */
function outfitReasons(outfit, vision = "TYPICAL") {
  const items = outfit.items;
  const lines = [];
  const pairs = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const t = matchItems(items[i], items[j]);
    if (t) pairs.push([t, items[i], items[j]]);
  }
  const seen = new Set();
  const colorful = pairs
    .filter(([t]) => t !== "NEUTRAL")
    .filter(([t]) => (seen.has(t) ? false : seen.add(t)))
    .sort((a, b) => MATCH_TYPES[a[0]].order - MATCH_TYPES[b[0]].order);
  if (colorful.length === 0) {
    lines.push("All neutral colors: calm and easy to wear.");
  } else {
    colorful.forEach(([t, a, b]) => lines.push(`${a.name} and ${b.name}: ${MATCH_TYPES[t].reason}`));
    if (pairs.some(([t]) => t === "NEUTRAL")) lines.push("The neutral pieces tie it all together.");
  }
  const busy = items.find((i) => isBusy(i.pattern) && i.category !== "JEWELLERY");
  if (busy) lines.push(`Only one patterned piece (${patternLabel(busy).toLowerCase()}), so nothing clashes.`);
  const multi = items.find((i) => i.extraColors.length);
  if (multi) lines.push(`The other colours in ${multi.name} (${multi.extraColors.map(colorName).join(", ")}) go with the rest too.`);
  const blur = pairs.find(([, a, b]) => bigPieces(a, b) && lowContrast(a.color, b.color));
  if (blur) {
    lines.push(`Tip: ${blur[1].name} and ${blur[2].name} are about as light or dark as each other, so they may blur together. ` +
      "A lighter or darker one would stand out more.");
  }
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (looksAlike(a.color, b.color, vision)) {
      lines.push(`Heads up: ${a.name} (${colorName(a.color)}) and ${b.name} (${colorName(b.color)}) ` +
        "may look alike to you, but they are different colours.");
      return lines;
    }
  }
  return lines;
}

/* ---------- weather (Weather.kt) ---------- */
const FEEL_ORDER = ["FREEZING", "COLD", "COOL", "MILD", "HOT"];

function weatherFeel(w) {
  const f = w.feelsLike;
  return f < 0 ? "FREEZING" : f < 10 ? "COLD" : f < 17 ? "COOL" : f < 25 ? "MILD" : "HOT";
}

function weatherDescription(w) {
  const c = w.code;
  if (c === 0) return w.isDay ? "Clear sky" : "Clear night";
  const map = {
    1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 48: "Fog", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle",
    56: "Freezing drizzle", 57: "Freezing drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain", 66: "Freezing rain",
    67: "Freezing rain", 71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains", 80: "Rain showers",
    81: "Rain showers", 82: "Rain showers", 85: "Snow showers", 86: "Snow showers", 95: "Thunderstorm",
    96: "Thunderstorm with hail", 99: "Thunderstorm with hail",
  };
  return map[c] || "Unknown weather";
}

function weatherSummary(w) {
  const t = Math.round(w.temperature), f = Math.round(w.feelsLike);
  return `${t}°C${f !== t ? `, feels like ${f}°C` : ""}. ${weatherDescription(w)}.`;
}

function weatherTips(w) {
  const feel = weatherFeel(w);
  const snowy = (w.code >= 71 && w.code <= 77) || w.code === 85 || w.code === 86;
  const rainy = (w.code >= 51 && w.code <= 67) || (w.code >= 80 && w.code <= 82) || (w.code >= 95 && w.code <= 99) ||
    (w.precipitation > 0.2 && !snowy);
  const tips = [{
    FREEZING: "Freezing: wear your warmest coat, plus a hat, scarf and gloves.",
    COLD: "Cold: wear warm pieces and a jacket or coat.",
    COOL: "Cool: bring a light jacket or sweater.",
    MILD: "Mild: comfortable for most clothes, no jacket needed.",
    HOT: "Hot: wear light, thin clothes. Light colours stay cooler than dark ones in the sun.",
  }[feel]];
  if (rainy) tips.push("Rain: take an umbrella or a waterproof jacket, and shoes that can get wet.");
  if (snowy) tips.push("Snow: wear boots with good grip.");
  if (w.windSpeed >= 30) tips.push("Windy: a jacket that closes helps, and loose pieces may blow around.");
  if (w.isDay && w.code <= 1 && FEEL_ORDER.indexOf(feel) >= FEEL_ORDER.indexOf("MILD")) tips.push("Sunny: sunglasses and a hat help.");
  return tips;
}

/* ---------- outfits for where you're going and today's weather (Recommend.kt) ---------- */
function okFor(item, occasion) {
  if (homeOnly(item)) return occasion === "HOME";
  return !occasion || item.occasions.length === 0 || item.occasions.includes(occasion);
}

function okIn(item, weather) {
  if (!weather) return true;
  const feel = weatherFeel(weather);
  if (feel === "HOT") return item.warmth !== "WARM";
  if (feel === "COLD" || feel === "FREEZING") return item.warmth !== "LIGHT";
  return true;
}

function weatherWants(weather) {
  const feel = weatherFeel(weather);
  return feel === "HOT" ? "LIGHT" : feel === "COLD" || feel === "FREEZING" ? "WARM" : null;
}

function fitBonus(outfit, occasion, weather) {
  let bonus = 0;
  const clothes = outfit.items.filter((i) => i.category !== "JEWELLERY");
  if (occasion) {
    bonus += 0.25 * outfit.items.filter((i) => i.occasions.includes(occasion)).length;
    if (occasion === "FORMAL") {
      bonus += 0.1 * clothes.filter((i) => !isBusy(i.pattern)).length;
      bonus += 0.1 * clothes.filter((i) => isFashionNeutral(i.color)).length;
    }
  }
  if (weather) {
    const wanted = weatherWants(weather);
    if (wanted) bonus += 0.25 * outfit.items.filter((i) => i.warmth === wanted).length;
    if (clothes.length) {
      const avg = clothes.reduce((s, i) => s + toLab(i.color).l, 0) / clothes.length / 100;
      const feel = weatherFeel(weather);
      if (feel === "HOT") bonus += 0.3 * avg;
      if (feel === "COLD" || feel === "FREEZING") bonus += 0.3 * (1 - avg);
    }
  }
  return bonus;
}

function recommendOutfits(closet, include, occasion, weather, limit = 6) {
  const pool = closet.filter((i) => okFor(i, occasion) && okIn(i, weather));
  const categories = occasion === "SPORT" ? include.filter((c) => c !== "JEWELLERY") : include;
  return suggestOutfits(pool, categories, null, limit * 3)
    .map((o) => ({ ...o, score: o.score + fitBonus(o, occasion, weather) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function fitReasons(outfit, occasion, weather) {
  const lines = [];
  if (occasion) {
    const chosen = outfit.items.filter((i) => i.occasions.includes(occasion));
    if (chosen.length) lines.push(`Marked for ${OCCASIONS[occasion].label.toLowerCase()}: ${chosen.map((i) => i.name).join(", ")}.`);
  }
  if (weather) {
    const wanted = weatherWants(weather);
    const fitting = outfit.items.filter((i) => wanted && i.warmth === wanted);
    if (fitting.length) lines.push(`Good for ${WARMTH[wanted].label.toLowerCase()}: ${fitting.map((i) => i.name).join(", ")}.`);
    const clothes = outfit.items.filter((i) => i.category !== "JEWELLERY");
    if (clothes.length) {
      const avg = clothes.reduce((s, i) => s + toLab(i.color).l, 0) / clothes.length;
      const feel = weatherFeel(weather);
      if (feel === "HOT" && avg >= 60) lines.push("Mostly light colours, which stay cooler in the sun.");
      if (FEEL_ORDER.indexOf(feel) <= FEEL_ORDER.indexOf("COLD") && avg <= 45) lines.push("Mostly dark colours, which soak up the sun's warmth.");
    }
  }
  return lines;
}

/* ---------- sample clothes that come with the app (Samples.kt) ---------- */
const SAMPLES = [
  { file: "white_tshirt.jpg", name: "White T-shirt", category: "SHIRTS", color: "#F4F4F2", warmth: "LIGHT" },
  { file: "brown_sweater.jpg", name: "Mocha Sweater", category: "SHIRTS", color: "#7B4434", warmth: "WARM" },
  { file: "jeans.jpg", name: "Blue Jeans", category: "PANTS", color: "#2F4A70", occasions: ["SCHOOL"] },
  { file: "green_dress.jpg", name: "Green Dress", category: "DRESSES", color: "#17603F", occasions: ["FORMAL"] },
  { file: "brown_shoes.jpg", name: "Brown Shoes", category: "SHOES", color: "#6E3B24", occasions: ["SCHOOL", "FORMAL"] },
  { file: "brown_bag.jpg", name: "Brown Bag", category: "BAGS", color: "#B4682E" },
];
/** The photo used to try out "Add clothes" (it isn't in the closet). */
const DEMO_PHOTO = "samples/red_polo.jpg";

function sampleItems() {
  const now = Date.now();
  return SAMPLES.map((s, i) => ({
    id: `sample-${i}`,
    name: s.name,
    category: s.category,
    color: fromHex(s.color),
    extraColors: [],
    pattern: "SOLID",
    occasions: s.occasions || [],
    warmth: s.warmth || null,
    photo: `samples/${s.file}`,
    addedAt: now - (SAMPLES.length - i) * 1000,
    sample: true,
  }));
}

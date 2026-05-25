'use strict';

// ── Named colour palette ──────────────────────────────────────────────────────
const COLOURS = [
  // Reds
  { name: 'Red',           hex: '#FF0000' },
  { name: 'Crimson',       hex: '#DC143C' },
  { name: 'Scarlet',       hex: '#FF2400' },
  { name: 'Ruby',          hex: '#9B111E' },
  { name: 'Maroon',        hex: '#800000' },
  { name: 'Rose',          hex: '#FF007F' },
  // Oranges
  { name: 'Orange',        hex: '#FF7F00' },
  { name: 'Amber',         hex: '#FFBF00' },
  { name: 'Tangerine',     hex: '#F28500' },
  { name: 'Burnt Orange',  hex: '#CC5500' },
  { name: 'Coral',         hex: '#FF6B6B' },
  { name: 'Salmon',        hex: '#FA8072' },
  // Yellows
  { name: 'Yellow',        hex: '#FFE600' },
  { name: 'Gold',          hex: '#FFD700' },
  { name: 'Lemon',         hex: '#FFF44F' },
  { name: 'Mustard',       hex: '#FFDB58' },
  { name: 'Khaki',         hex: '#C3B091' },
  // Greens
  { name: 'Green',         hex: '#008000' },
  { name: 'Lime',          hex: '#32CD32' },
  { name: 'Emerald',       hex: '#50C878' },
  { name: 'Olive',         hex: '#808000' },
  { name: 'Forest Green',  hex: '#228B22' },
  { name: 'Sage',          hex: '#87AE73' },
  { name: 'Mint',          hex: '#98FF98' },
  { name: 'Teal',          hex: '#008080' },
  // Blues
  { name: 'Blue',          hex: '#0000FF' },
  { name: 'Navy',          hex: '#001F5B' },
  { name: 'Sky Blue',      hex: '#87CEEB' },
  { name: 'Cobalt',        hex: '#0047AB' },
  { name: 'Royal Blue',    hex: '#4169E1' },
  { name: 'Cerulean',      hex: '#2A52BE' },
  { name: 'Aqua',          hex: '#00FFFF' },
  // Purples
  { name: 'Purple',        hex: '#800080' },
  { name: 'Violet',        hex: '#8B00FF' },
  { name: 'Lavender',      hex: '#B57EDC' },
  { name: 'Indigo',        hex: '#4B0082' },
  { name: 'Plum',          hex: '#8E4585' },
  { name: 'Mauve',         hex: '#E0B0FF' },
  { name: 'Lilac',         hex: '#C8A2C8' },
  // Pinks
  { name: 'Pink',          hex: '#FFC0CB' },
  { name: 'Hot Pink',      hex: '#FF69B4' },
  { name: 'Magenta',       hex: '#FF00FF' },
  { name: 'Blush',         hex: '#DE5D83' },
  { name: 'Bubblegum',     hex: '#FE5BAC' },
  // Browns
  { name: 'Brown',         hex: '#7B3F00' },
  { name: 'Chocolate',     hex: '#7B3F00' },
  { name: 'Sienna',        hex: '#882D17' },
  { name: 'Rust',          hex: '#B7410E' },
  { name: 'Tan',           hex: '#D2B48C' },
  { name: 'Beige',         hex: '#F5F0DC' },
  { name: 'Caramel',       hex: '#C68642' },
  { name: 'Coffee',        hex: '#6F4E37' },
  { name: 'Mocha',         hex: '#967259' },
  // Neutrals
  { name: 'White',         hex: '#FFFFFF' },
  { name: 'Silver',        hex: '#C0C0C0' },
  { name: 'Grey',          hex: '#808080' },
  { name: 'Charcoal',      hex: '#36454F' },
  { name: 'Slate',         hex: '#708090' },
  { name: 'Black',         hex: '#000000' },
];

// ── State ─────────────────────────────────────────────────────────────────────
let r = 123, g = 63, b = 0;

// ── DOM refs ──────────────────────────────────────────────────────────────────
const swatch    = document.getElementById('swatch');
const hexVal    = document.getElementById('hex-val');
const rgbVal    = document.getElementById('rgb-val');
const hslVal    = document.getElementById('hsl-val');
const colName   = document.getElementById('colour-name');
const rSlider   = document.getElementById('r');
const gSlider   = document.getElementById('g');
const bSlider   = document.getElementById('b');
const rVal      = document.getElementById('r-val');
const gVal      = document.getElementById('g-val');
const bVal      = document.getElementById('b-val');
const hexInput  = document.getElementById('hex-input');
const picker    = document.getElementById('color-picker');
const rybBars   = document.getElementById('ryb-bars');
const recipe    = document.getElementById('mix-recipe');
const palette   = document.getElementById('palette');
const search    = document.getElementById('search');

// ── Colour math ───────────────────────────────────────────────────────────────
function toHex(v) { return v.toString(16).padStart(2, '0').toUpperCase(); }
function hexStr() { return `#${toHex(r)}${toHex(g)}${toHex(b)}`; }

function toHSL(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; break;
      case gn: h = ((bn - rn) / d + 2) / 6; break;
      default: h = ((rn - gn) / d + 4) / 6;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// Convert RGB → approximate RYB percentages for pigment mixing description
function rgbToRYB(r, g, b) {
  // Remove white
  const w = Math.min(r, g, b);
  let rr = r - w, gg = g - w, bb = b - w;
  const maxRGB = Math.max(rr, gg, bb);

  // Remove yellow from red+green
  let ry = Math.min(rr, gg);
  rr -= ry; gg -= ry;

  // Green maps to yellow+blue
  if (gg > 0 && bb > 0) {
    const f = Math.min(gg, bb);
    gg -= f; bb -= f;
    ry += f; bb += f;
  }

  // Normalise
  const rybRed    = rr;
  const rybYellow = ry + gg;
  const rybBlue   = bb;

  const total = rybRed + rybYellow + rybBlue || 1;
  const red    = Math.round((rybRed    / total) * 100);
  const yellow = Math.round((rybYellow / total) * 100);
  const blue   = Math.round((rybBlue   / total) * 100);
  const white  = Math.round((w / 255) * 100);

  return { red, yellow, blue, white };
}

function mixRecipeText(ryb) {
  const parts = [];
  if (ryb.red > 0)    parts.push(`<strong>${ryb.red}% Red</strong>`);
  if (ryb.yellow > 0) parts.push(`<strong>${ryb.yellow}% Yellow</strong>`);
  if (ryb.blue > 0)   parts.push(`<strong>${ryb.blue}% Blue</strong>`);
  if (ryb.white > 0)  parts.push(`<strong>${ryb.white}% White</strong> (to lighten)`);

  const hsl = toHSL(r, g, b);
  let character = '';
  if      (hsl.s < 15)              character = 'This is essentially a neutral — mostly white, grey, or black.';
  else if (hsl.l > 80)              character = 'Very light — mostly white with a hint of colour.';
  else if (hsl.l < 20)              character = 'Very dark — add black or deep pigment to achieve this shade.';
  else if (ryb.red > 60 && ryb.yellow > 20) character = 'Warm earth tone — red-dominant with yellow warmth.';
  else if (ryb.red > 50 && ryb.blue > 30)   character = 'Purple family — mix red and blue, adjust ratio for hue.';
  else if (ryb.yellow > 60 && ryb.blue > 20) character = 'Green family — yellow and blue create greens; more yellow = lime, more blue = teal.';

  return `Mix: ${parts.join(' + ')}${character ? `<br><span style="font-size:.8rem;margin-top:.4rem;display:block">${character}</span>` : ''}`;
}

function closestName(r, g, b) {
  let best = null, bestDist = Infinity;
  for (const c of COLOURS) {
    const cr = parseInt(c.hex.slice(1, 3), 16);
    const cg = parseInt(c.hex.slice(3, 5), 16);
    const cb = parseInt(c.hex.slice(5, 7), 16);
    const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (dist < bestDist) { bestDist = dist; best = c.name; }
  }
  return bestDist < 8000 ? best : 'Custom';
}

// ── Render ────────────────────────────────────────────────────────────────────
function update() {
  const hex = hexStr();
  swatch.style.background = hex;

  hexVal.textContent = hex;
  rgbVal.textContent = `rgb(${r}, ${g}, ${b})`;
  const hsl = toHSL(r, g, b);
  hslVal.textContent = `hsl(${hsl.h}°, ${hsl.s}%, ${hsl.l}%)`;
  colName.textContent = closestName(r, g, b);

  rSlider.value = r; rVal.textContent = r;
  gSlider.value = g; gVal.textContent = g;
  bSlider.value = b; bVal.textContent = b;

  hexInput.value = hex;
  picker.value = hex;

  updateSliderGradients();
  updateRYB();
  highlightPalette(hex);
}

function updateSliderGradients() {
  rSlider.style.background = `linear-gradient(to right, rgb(0,${g},${b}), rgb(255,${g},${b}))`;
  gSlider.style.background = `linear-gradient(to right, rgb(${r},0,${b}), rgb(${r},255,${b}))`;
  bSlider.style.background = `linear-gradient(to right, rgb(${r},${g},0), rgb(${r},${g},255))`;
}

function updateRYB() {
  const ryb = rgbToRYB(r, g, b);
  const defs = [
    { label: 'Red',    pct: ryb.red,    color: '#EF4444' },
    { label: 'Yellow', pct: ryb.yellow, color: '#EAB308' },
    { label: 'Blue',   pct: ryb.blue,   color: '#3B82F6' },
    { label: 'White',  pct: ryb.white,  color: '#94a3b8' },
  ];
  rybBars.innerHTML = defs.map(d => `
    <div class="ryb-row">
      <span class="ryb-label">${d.label}</span>
      <div class="ryb-track">
        <div class="ryb-fill" style="width:${d.pct}%;background:${d.color}"></div>
      </div>
      <span class="ryb-pct">${d.pct}%</span>
    </div>`).join('');
  recipe.innerHTML = mixRecipeText(ryb);
}

// ── Palette ───────────────────────────────────────────────────────────────────
function renderPalette(filter = '') {
  const q = filter.toLowerCase();
  const visible = COLOURS.filter(c => c.name.toLowerCase().includes(q));
  palette.innerHTML = visible.map(c => `
    <div class="palette-chip" data-hex="${c.hex}" title="${c.name}">
      <div class="chip-swatch" style="background:${c.hex}"></div>
      <div class="chip-label">${c.name}</div>
    </div>`).join('');
  palette.querySelectorAll('.palette-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      setHex(chip.dataset.hex);
    });
  });
  highlightPalette(hexStr());
}

function highlightPalette(hex) {
  palette.querySelectorAll('.palette-chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.hex.toUpperCase() === hex.toUpperCase());
  });
}

function setHex(hex) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return;
  r = parseInt(clean.slice(0, 2), 16);
  g = parseInt(clean.slice(2, 4), 16);
  b = parseInt(clean.slice(4, 6), 16);
  update();
}

// ── Events ────────────────────────────────────────────────────────────────────
rSlider.addEventListener('input', () => { r = +rSlider.value; update(); });
gSlider.addEventListener('input', () => { g = +gSlider.value; update(); });
bSlider.addEventListener('input', () => { b = +bSlider.value; update(); });

picker.addEventListener('input', () => setHex(picker.value));

hexInput.addEventListener('input', () => {
  const v = hexInput.value.trim();
  const clean = v.startsWith('#') ? v.slice(1) : v;
  if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) setHex('#' + clean);
});

hexInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const v = hexInput.value.trim();
    if (!v.startsWith('#')) hexInput.value = '#' + v;
    setHex(hexInput.value);
  }
});

search.addEventListener('input', () => renderPalette(search.value));

document.getElementById('copy-hex').addEventListener('click', () => {
  navigator.clipboard.writeText(hexStr()).then(() => toast('HEX copied'));
});
document.getElementById('copy-rgb').addEventListener('click', () => {
  navigator.clipboard.writeText(`rgb(${r}, ${g}, ${b})`).then(() => toast('RGB copied'));
});

// ── Toast ─────────────────────────────────────────────────────────────────────
let toastTimer;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}

// ── Init ──────────────────────────────────────────────────────────────────────
renderPalette();
update();

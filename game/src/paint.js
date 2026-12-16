// paint.js: drawing primitives and shared props for The Twin Carriage.
// Every carriage scene is painted twice from the same code, once plain and
// once with its difference mutations switched on, so the twin panels can
// never drift apart anywhere else. All decoration randomness is seeded and
// reset per panel, which keeps the twins identical apart from mutations.

export const W = 560;
export const H = 420;

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function fillRR(c, x, y, w, h, r, color) {
  c.fillStyle = color;
  rr(c, x, y, w, h, r);
  c.fill();
}

export function circ(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

export function ring(c, x, y, r, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}

export function line(c, x1, y1, x2, y2, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

export function text(c, str, x, y, size, color, align = 'center', weight = '700') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

export function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

// The carriage shell every scene shares: panelled wall, brass rail, floor
// boards and a patterned runner rug. Palette shifts per carriage.
export function shell(c, pal) {
  grad(c, 0, 0, W, H, [[0, pal.wallTop], [0.62, pal.wall], [1, pal.wallLow]]);
  // wall panels
  c.strokeStyle = pal.panel;
  c.lineWidth = 2;
  for (let x = 18; x < W; x += 88) {
    rr(c, x, 26, 72, 238, 8);
    c.stroke();
  }
  // ceiling beam and brass rail
  c.fillStyle = pal.beam;
  c.fillRect(0, 0, W, 20);
  c.fillRect(0, 262, W, 8);
  c.fillStyle = pal.brass;
  c.fillRect(0, 270, W, 3);
  // floor boards
  grad(c, 0, 273, W, H - 273, [[0, pal.floorTop], [1, pal.floor]]);
  c.strokeStyle = 'rgba(0,0,0,0.28)';
  c.lineWidth = 1.5;
  for (let x = -40; x < W + 40; x += 46) line(c, x, 273, x - 26, H, 'rgba(0,0,0,0.25)', 1.5);
  line(c, 0, 306, W, 306, 'rgba(0,0,0,0.18)', 1.5);
  line(c, 0, 348, W, 348, 'rgba(0,0,0,0.18)', 1.5);
  // runner rug
  fillRR(c, 66, 344, 428, 58, 10, pal.rug);
  c.strokeStyle = pal.rugEdge;
  c.lineWidth = 3;
  rr(c, 74, 351, 412, 44, 8);
  c.stroke();
  c.fillStyle = pal.rugEdge;
  for (let x = 104; x < 480; x += 44) {
    c.save();
    c.translate(x, 373);
    c.rotate(Math.PI / 4);
    c.fillRect(-7, -7, 14, 14);
    c.restore();
  }
  // warm vignette
  const v = c.createRadialGradient(W / 2, H / 2, 180, W / 2, H / 2, 430);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(10,4,0,0.34)');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
}

// A round-top carriage window with night rushing past: moon, stars, hills
// and telegraph poles sliding by. `t` is seconds, frozen in screenshots.
export function windowNight(c, x, y, w, h, t, seed, opts = {}) {
  const r = rng(seed);
  c.save();
  rr(c, x, y, w, h, 26);
  c.clip();
  grad(c, x, y, w, h, [[0, '#101d3d'], [0.55, '#1d3260'], [1, '#2c4a72']]);
  for (let i = 0; i < 42; i++) {
    const sx = x + r() * w;
    const sy = y + r() * h * 0.62;
    circ(c, sx, sy, r() * 1.4 + 0.5, 'rgba(255,244,200,0.85)');
  }
  if (opts.moon !== false) {
    circ(c, x + w * 0.76, y + h * 0.24, 15, '#f6e7bb');
    circ(c, x + w * 0.76 - 6, y + h * 0.24 - 4, 12, '#1a2c52');
  }
  // far hills
  c.fillStyle = '#16294a';
  c.beginPath();
  c.moveTo(x, y + h * 0.78);
  for (let i = 0; i <= 6; i++) {
    c.lineTo(x + (w / 6) * i, y + h * (0.66 + 0.1 * Math.sin(i * 1.7 + seed)));
  }
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.fill();
  // passing poles, same phase on both panels
  const span = w + 90;
  for (let i = 0; i < 3; i++) {
    const px = x + span - ((t * 130 + i * 170) % span) - 45;
    line(c, px, y + h * 0.34, px, y + h, '#0b1526', 5);
    line(c, px - 13, y + h * 0.4, px + 13, y + h * 0.4, '#0b1526', 4);
  }
  // lit farmhouse dots drifting slower
  for (let i = 0; i < 4; i++) {
    const fx = x + span - ((t * 34 + i * 150 + seed * 7) % span) - 45;
    fillRR(c, fx, y + h * 0.8, 7, 6, 1, '#ffd98a');
  }
  c.restore();
  c.strokeStyle = '#6d4a22';
  c.lineWidth = 7;
  rr(c, x, y, w, h, 26);
  c.stroke();
  c.strokeStyle = '#a87c3f';
  c.lineWidth = 2;
  rr(c, x + 5, y + 5, w - 10, h - 10, 21);
  c.stroke();
  line(c, x + w / 2, y + 4, x + w / 2, y + h - 4, '#6d4a22', 4);
}

// Curtain pair framing a window. tieColor and oneSide drive mutations.
export function curtains(c, x, y, w, h, color, tieColor, opts = {}) {
  for (const side of [0, 1]) {
    if (opts.missing === side) continue;
    const cx = side === 0 ? x - 14 : x + w - 16;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(cx, y - 8);
    c.quadraticCurveTo(cx + 30, y + h * 0.34, cx + 18, y + h * 0.62);
    c.quadraticCurveTo(cx + 26, y + h * 0.86, cx + 8, y + h + 6);
    c.lineTo(cx - 6, y + h + 6);
    c.quadraticCurveTo(cx - 2, y + h * 0.5, cx, y - 8);
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)';
    c.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(cx + 4 + i * 7, y);
      c.quadraticCurveTo(cx + 10 + i * 6, y + h * 0.5, cx + 3 + i * 5, y + h);
      c.stroke();
    }
    fillRR(c, cx - 2, y + h * 0.6, 24, 9, 4, tieColor);
  }
  line(c, x - 22, y - 12, x + w + 22, y - 12, '#8a6228', 5);
  circ(c, x - 24, y - 12, 6, '#c99b4a');
  circ(c, x + w + 24, y - 12, 6, '#c99b4a');
}

export function lamp(c, x, y, scale, shade, glow = true) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 4, x, y, 74 * scale);
    g.addColorStop(0, 'rgba(255,214,130,0.5)');
    g.addColorStop(1, 'rgba(255,214,130,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, 74 * scale, 0, Math.PI * 2);
    c.fill();
  }
  line(c, x, y - 58 * scale, x, y - 16 * scale, '#3a2a16', 3);
  c.fillStyle = shade;
  c.beginPath();
  c.moveTo(x - 26 * scale, y + 8 * scale);
  c.lineTo(x - 13 * scale, y - 18 * scale);
  c.lineTo(x + 13 * scale, y - 18 * scale);
  c.lineTo(x + 26 * scale, y + 8 * scale);
  c.closePath();
  c.fill();
  circ(c, x, y + 10 * scale, 7 * scale, '#ffe9b0');
}

export function wallClock(c, x, y, r, hour, minute) {
  circ(c, x, y, r + 4, '#6d4a22');
  circ(c, x, y, r, '#f4ead2');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(c, x + Math.sin(a) * (r - 5), y - Math.cos(a) * (r - 5), 1.8, '#5a4326');
  }
  const ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const ma = minute / 60 * Math.PI * 2;
  line(c, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, '#33240f', 3.5);
  line(c, x, y, x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78, '#33240f', 2.5);
  circ(c, x, y, 3, '#8a6228');
}

export function sign(c, x, y, w, h, label, bg, fg, size = 15) {
  fillRR(c, x, y, w, h, 6, bg);
  c.strokeStyle = fg;
  c.lineWidth = 2;
  rr(c, x + 4, y + 4, w - 8, h - 8, 4);
  c.stroke();
  text(c, label, x + w / 2, y + h / 2 + 1, size, fg);
}

export function cat(c, x, y, color, opts = {}) {
  // sitting cat, tail curled; opts.tail flips the tail side
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, 17, 13, 0, 0, Math.PI * 2);
  c.fill();
  circ(c, x + 2, y - 17, 11, color);
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + 2 + s * 9, y - 23);
    c.lineTo(x + 2 + s * 11, y - 34);
    c.lineTo(x + 2 + s * 2, y - 27);
    c.fill();
  }
  circ(c, x - 2, y - 18, 1.8, '#1c1410');
  circ(c, x + 7, y - 18, 1.8, '#1c1410');
  const dir = opts.tail ? -1 : 1;
  c.strokeStyle = color;
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x + dir * 14, y + 6);
  c.quadraticCurveTo(x + dir * 30, y + 8, x + dir * 28, y - 8);
  c.stroke();
  if (opts.collar) {
    c.strokeStyle = opts.collar;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x + 2, y - 9, 9, 0.25, Math.PI - 0.25);
    c.stroke();
    circ(c, x + 2, y - 1, 3.4, '#e8c15a');
  }
}

export function plant(c, x, y, scale, potColor, blooms) {
  fillRR(c, x - 15 * scale, y, 30 * scale, 24 * scale, 4, potColor);
  c.fillStyle = potColor;
  c.fillRect(x - 18 * scale, y - 5 * scale, 36 * scale, 8 * scale);
  const r = rng(77);
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.9;
    const len = (30 + r() * 26) * scale;
    const ex = x + Math.cos(a) * len;
    const ey = y - 4 * scale + Math.sin(a) * len;
    line(c, x, y - 2 * scale, ex, ey, '#2e6b3e', 3);
    c.fillStyle = i % 3 ? '#3d8a50' : '#57a866';
    c.beginPath();
    c.ellipse(ex, ey, 8 * scale, 4.5 * scale, a, 0, Math.PI * 2);
    c.fill();
  }
  if (blooms) {
    for (let i = 0; i < blooms; i++) {
      const a = -Math.PI / 2 + (r() - 0.5) * 1.7;
      const len = (34 + r() * 22) * scale;
      circ(c, x + Math.cos(a) * len, y - 4 * scale + Math.sin(a) * len, 5 * scale, '#e86a8a');
      circ(c, x + Math.cos(a) * len, y - 4 * scale + Math.sin(a) * len, 2 * scale, '#ffd98a');
    }
  }
}

export function suitcase(c, x, y, w, h, color, label) {
  fillRR(c, x, y, w, h, 8, color);
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = 2;
  rr(c, x + 4, y + 4, w - 8, h - 8, 6);
  c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.fillRect(x + w * 0.2, y, 7, h);
  c.fillRect(x + w * 0.72, y, 7, h);
  c.strokeStyle = '#3a2a16';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(x + w / 2, y - 2, 13, Math.PI, 0);
  c.stroke();
  if (label) {
    const lw = Math.max(34, label.length * 9 + 8);
    fillRR(c, x + w / 2 - lw / 2, y + h / 2 - 10, lw, 20, 3, '#f4ead2');
    text(c, label, x + w / 2, y + h / 2 + 1, 11, '#5a4326');
  }
}

export function parcel(c, x, y, w, h, color, stamp) {
  fillRR(c, x, y, w, h, 3, color);
  c.strokeStyle = 'rgba(90,60,25,0.65)';
  c.lineWidth = 2.5;
  line(c, x + w / 2, y, x + w / 2, y + h, 'rgba(90,60,25,0.65)', 2.5);
  line(c, x, y + h / 2, x + w, y + h / 2, 'rgba(90,60,25,0.65)', 2.5);
  if (stamp) {
    fillRR(c, x + w - 24, y + 6, 17, 20, 2, stamp);
    circ(c, x + w - 15.5, y + 16, 5, 'rgba(255,255,255,0.75)');
  }
}

export function book(c, x, y, w, h, color, title) {
  fillRR(c, x, y, w, h, 3, color);
  c.fillStyle = 'rgba(255,255,255,0.28)';
  c.fillRect(x + 4, y + 4, 3, h - 8);
  if (title) {
    c.save();
    c.translate(x + w / 2 + 3, y + h / 2);
    c.rotate(-Math.PI / 2);
    text(c, title, 0, 0, 10, '#f4ead2');
    c.restore();
  }
}

export function bottle(c, x, y, h, color, labelColor) {
  const w = h * 0.34;
  fillRR(c, x - w / 2, y - h * 0.62, w, h * 0.62, 5, color);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - w / 2, y - h * 0.58);
  c.quadraticCurveTo(x - w * 0.18, y - h * 0.8, x - w * 0.16, y - h);
  c.lineTo(x + w * 0.16, y - h);
  c.quadraticCurveTo(x + w * 0.18, y - h * 0.8, x + w / 2, y - h * 0.58);
  c.fill();
  fillRR(c, x - w * 0.42, y - h * 0.44, w * 0.84, h * 0.26, 2, labelColor);
}

export function teapot(c, x, y, scale, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, 24 * scale, 17 * scale, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(x - 20 * scale, y - 4 * scale);
  c.quadraticCurveTo(x - 38 * scale, y - 14 * scale, x - 40 * scale, y - 24 * scale);
  c.quadraticCurveTo(x - 30 * scale, y - 10 * scale, x - 16 * scale, y + 2 * scale);
  c.fill();
  c.strokeStyle = color;
  c.lineWidth = 6 * scale;
  c.beginPath();
  c.arc(x + 27 * scale, y - 2 * scale, 11 * scale, -1.1, 1.1);
  c.stroke();
  circ(c, x, y - 19 * scale, 6 * scale, color);
  circ(c, x, y - 25 * scale, 3.4 * scale, '#e8c15a');
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.beginPath();
  c.ellipse(x - 8 * scale, y - 6 * scale, 8 * scale, 5 * scale, -0.5, 0, Math.PI * 2);
  c.fill();
}

export function cup(c, x, y, scale, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - 13 * scale, y - 12 * scale);
  c.lineTo(x + 13 * scale, y - 12 * scale);
  c.quadraticCurveTo(x + 11 * scale, y + 4 * scale, x, y + 5 * scale);
  c.quadraticCurveTo(x - 11 * scale, y + 4 * scale, x - 13 * scale, y - 12 * scale);
  c.fill();
  c.strokeStyle = color;
  c.lineWidth = 3.5 * scale;
  c.beginPath();
  c.arc(x + 16 * scale, y - 5 * scale, 6 * scale, -1.2, 1.2);
  c.stroke();
  c.fillStyle = '#5a3418';
  c.beginPath();
  c.ellipse(x, y - 12 * scale, 12 * scale, 3.4 * scale, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(0,0,0,0.2)';
  c.beginPath();
  c.ellipse(x, y + 8 * scale, 17 * scale, 3.6 * scale, 0, 0, Math.PI * 2);
  c.fill();
}

export function steam(c, x, y, t, scale = 1) {
  c.strokeStyle = 'rgba(255,250,235,0.55)';
  c.lineWidth = 2.4;
  for (let i = 0; i < 2; i++) {
    const sway = Math.sin(t * 2.2 + i * 2.1) * 4;
    c.beginPath();
    c.moveTo(x + i * 9 * scale - 4, y);
    c.quadraticCurveTo(x + sway, y - 13 * scale, x + i * 9 * scale - 4 - sway, y - 26 * scale);
    c.stroke();
  }
}

// Seated passenger silhouette with hat and scarf; hatColor and scarf drive
// mutations, reading toggles an open book.
export function passenger(c, x, y, scale, coat, hatColor, opts = {}) {
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(x - 26 * scale, y + 62 * scale);
  c.quadraticCurveTo(x - 30 * scale, y + 8 * scale, x - 12 * scale, y - 6 * scale);
  c.lineTo(x + 14 * scale, y - 6 * scale);
  c.quadraticCurveTo(x + 30 * scale, y + 10 * scale, x + 26 * scale, y + 62 * scale);
  c.closePath();
  c.fill();
  circ(c, x + 1 * scale, y - 24 * scale, 15 * scale, '#e8b98d');
  // hair bun
  circ(c, x - 13 * scale, y - 30 * scale, 7 * scale, '#4a2c14');
  if (hatColor) {
    c.fillStyle = hatColor;
    c.beginPath();
    c.ellipse(x + 1 * scale, y - 36 * scale, 24 * scale, 6 * scale, -0.08, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(x + 1 * scale, y - 42 * scale, 14 * scale, 10 * scale, 0, Math.PI, 0);
    c.fill();
    circ(c, x + 15 * scale, y - 44 * scale, 4.5 * scale, '#e86a8a');
  }
  if (opts.scarf) {
    c.strokeStyle = opts.scarf;
    c.lineWidth = 8 * scale;
    c.beginPath();
    c.arc(x + 1 * scale, y - 8 * scale, 13 * scale, 0.15, Math.PI - 0.15);
    c.stroke();
    line(c, x + 12 * scale, y - 2 * scale, x + 16 * scale, y + 24 * scale, opts.scarf, 7 * scale);
  }
  circ(c, x + 7 * scale, y - 25 * scale, 1.9 * scale, '#241608');
  c.strokeStyle = '#b06a3a';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x + 6 * scale, y - 18 * scale, 5 * scale, 0.2, 1.6);
  c.stroke();
  if (opts.reading) {
    c.fillStyle = '#f4ead2';
    c.beginPath();
    c.moveTo(x + 2 * scale, y + 34 * scale);
    c.lineTo(x + 34 * scale, y + 26 * scale);
    c.lineTo(x + 34 * scale, y + 52 * scale);
    c.lineTo(x + 2 * scale, y + 58 * scale);
    c.closePath();
    c.fill();
    c.fillStyle = '#e9dcbc';
    c.beginPath();
    c.moveTo(x + 2 * scale, y + 34 * scale);
    c.lineTo(x - 28 * scale, y + 27 * scale);
    c.lineTo(x - 28 * scale, y + 53 * scale);
    c.lineTo(x + 2 * scale, y + 58 * scale);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(90,67,38,0.6)';
    c.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      line(c, x - 22 * scale, y + (34 + i * 5) * scale, x - 4 * scale, y + (38 + i * 5) * scale, 'rgba(90,67,38,0.6)', 1.6);
      line(c, x + 8 * scale, y + (38 + i * 5) * scale, x + 28 * scale, y + (34 + i * 5) * scale, 'rgba(90,67,38,0.6)', 1.6);
    }
  }
}

export function stringLights(c, x1, x2, y, sag, count, litColor, offIndex = -1) {
  c.strokeStyle = 'rgba(30,18,6,0.8)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x1, y);
  c.quadraticCurveTo((x1 + x2) / 2, y + sag * 2, x2, y);
  c.stroke();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y + sag * 2) + u * u * y;
    line(c, px, py, px, py + 7, 'rgba(30,18,6,0.8)', 2);
    if (i === offIndex) {
      circ(c, px, py + 12, 5, '#4a4238');
    } else {
      const g = c.createRadialGradient(px, py + 12, 1, px, py + 12, 16);
      g.addColorStop(0, 'rgba(255,220,140,0.75)');
      g.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py + 12, 16, 0, Math.PI * 2);
      c.fill();
      circ(c, px, py + 12, 5, litColor);
    }
  }
}

export function framedPicture(c, x, y, w, h, kind, accent) {
  fillRR(c, x - 5, y - 5, w + 10, h + 10, 4, '#6d4a22');
  grad(c, x, y, w, h, [[0, '#bcd6e8'], [1, '#e8e0c8']]);
  if (kind === 'mountain') {
    c.fillStyle = '#5a7a9a';
    c.beginPath();
    c.moveTo(x + 4, y + h - 6);
    c.lineTo(x + w * 0.42, y + 10);
    c.lineTo(x + w * 0.72, y + h - 6);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(x + w * 0.42 - 9, y + 22);
    c.lineTo(x + w * 0.42, y + 10);
    c.lineTo(x + w * 0.42 + 9, y + 22);
    c.lineTo(x + w * 0.42 + 3, y + 19);
    c.lineTo(x + w * 0.42 - 3, y + 24);
    c.fill();
    circ(c, x + w * 0.82, y + 16, 8, accent);
  } else if (kind === 'boat') {
    grad(c, x, y + h * 0.55, w, h * 0.45, [[0, '#3a6a8a'], [1, '#274a66']]);
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(x + w * 0.5, y + 8);
    c.lineTo(x + w * 0.5, y + h * 0.58);
    c.lineTo(x + w * 0.78, y + h * 0.58);
    c.fill();
    c.fillStyle = accent;
    c.beginPath();
    c.moveTo(x + w * 0.46, y + 16);
    c.lineTo(x + w * 0.46, y + h * 0.58);
    c.lineTo(x + w * 0.24, y + h * 0.58);
    c.fill();
    c.fillStyle = '#5a3418';
    c.beginPath();
    c.moveTo(x + w * 0.2, y + h * 0.62);
    c.lineTo(x + w * 0.82, y + h * 0.62);
    c.lineTo(x + w * 0.7, y + h * 0.78);
    c.lineTo(x + w * 0.32, y + h * 0.78);
    c.fill();
  } else {
    // orchard rows
    grad(c, x, y + h * 0.5, w, h * 0.5, [[0, '#7ab06a'], [1, '#4a7a42']]);
    for (let i = 0; i < 3; i++) {
      const tx = x + w * (0.24 + i * 0.26);
      line(c, tx, y + h * 0.82, tx, y + h * 0.52, '#5a3418', 5);
      circ(c, tx, y + h * 0.42, 15, '#3d7a44');
      for (let j = 0; j < 5; j++) {
        circ(c, tx + Math.sin(j * 2.4 + i) * 10, y + h * 0.42 + Math.cos(j * 1.9) * 9, 3, accent);
      }
    }
    circ(c, x + w * 0.14, y + 14, 8, '#f2c14e');
  }
}

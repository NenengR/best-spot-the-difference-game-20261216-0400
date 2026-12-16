// carriages.js: the four night-train carriages of The Twin Carriage.
// Each level lists its differences as data (id, centre, radius, label) and
// paints its scene from that same list: the left panel paints with no
// mutations, the right panel paints with every mutation switched on. A
// difference is therefore always a real change in the picture, never a
// second hand-drawn copy that could drift.

import {
  W, H, rr, fillRR, circ, ring, line, text, grad, shell, windowNight,
  curtains, lamp, wallClock, sign, cat, plant, suitcase, parcel, book,
  bottle, teapot, cup, steam, passenger, stringLights, framedPicture,
} from './paint.js';

function bench(c, x, y, w, color) {
  fillRR(c, x, y, w, 20, 8, color);
  fillRR(c, x + 4, y + 18, w - 8, 34, 6, color);
  c.fillStyle = 'rgba(0,0,0,0.22)';
  for (let bx = x + 16; bx < x + w - 8; bx += 26) circ(c, bx, y + 10, 3, 'rgba(0,0,0,0.3)');
  c.fillStyle = '#4a2c14';
  c.fillRect(x + 8, y + 50, 8, 16);
  c.fillRect(x + w - 16, y + 50, 8, 16);
}

function tableCloth(c, x, y, w) {
  c.fillStyle = '#f2e7cf';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w, y);
  c.lineTo(x + w - 12, y + 44);
  c.quadraticCurveTo(x + w / 2, y + 56, x + 12, y + 44);
  c.closePath();
  c.fill();
  c.fillStyle = '#e2d2ae';
  c.fillRect(x, y, w, 7);
  c.strokeStyle = 'rgba(160,120,60,0.5)';
  c.lineWidth = 2;
  for (let fx = x + 26; fx < x + w - 10; fx += 34) line(c, fx, y + 8, fx - 4, y + 42, 'rgba(160,120,60,0.45)', 2);
  c.fillStyle = '#4a2c14';
  c.fillRect(x + 18, y + 40, 9, 44);
  c.fillRect(x + w - 27, y + 40, 9, 44);
}

function cakeStand(c, x, y, slices) {
  line(c, x, y, x, y - 26, '#b8b0a0', 4);
  c.fillStyle = '#d8d2c2';
  c.beginPath();
  c.ellipse(x, y - 28, 34, 7, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(x, y + 2, 20, 5, 0, 0, Math.PI * 2);
  c.fill();
  const cols = ['#e86a8a', '#f2c14e', '#8a5aa8', '#5aa86a'];
  for (let i = 0; i < slices; i++) {
    const sx = x - 24 + i * 17;
    c.fillStyle = cols[i % cols.length];
    c.beginPath();
    c.moveTo(sx, y - 30);
    c.lineTo(sx + 8, y - 52);
    c.lineTo(sx + 17, y - 30);
    c.closePath();
    c.fill();
    circ(c, sx + 8, y - 54, 4, '#c22e4a');
  }
}

function vase(c, x, y, blooms) {
  c.fillStyle = '#2e6b7a';
  c.beginPath();
  c.moveTo(x - 9, y);
  c.quadraticCurveTo(x - 14, y - 22, x - 5, y - 34);
  c.lineTo(x + 5, y - 34);
  c.quadraticCurveTo(x + 14, y - 22, x + 9, y);
  c.fill();
  const cols = ['#e86a8a', '#f2c14e', '#e87a4a', '#c86ab8', '#f28a6a'];
  for (let i = 0; i < blooms; i++) {
    const a = -Math.PI / 2 + (i - (blooms - 1) / 2) * 0.42;
    const ex = x + Math.cos(a) * 30;
    const ey = y - 34 + Math.sin(a) * 30;
    line(c, x, y - 32, ex, ey, '#2e6b3e', 2.5);
    circ(c, ex, ey, 7, cols[i % cols.length]);
    circ(c, ex, ey, 2.6, '#fff3c8');
  }
}

// ---------------------------------------------------------------- dining
const dining = {
  id: 'dining',
  name: 'Carriage I: The Supper Service',
  sub: 'Dining car, second sitting',
  time: 150,
  diffs: [
    { id: 'tie', x: 30, y: 152, r: 24, label: 'the curtain tie turned teal' },
    { id: 'menu', x: 280, y: 66, r: 30, label: 'the board now reads SUPPER' },
    { id: 'clock', x: 280, y: 128, r: 32, label: 'the clock jumped to 7:50' },
    { id: 'lamp', x: 364, y: 104, r: 30, label: 'the right lamp shade turned red' },
    { id: 'plant', x: 134, y: 186, r: 32, label: 'the sill plant lost its blooms' },
    { id: 'teapot', x: 240, y: 282, r: 34, label: 'the teapot turned teal' },
    { id: 'cake', x: 374, y: 268, r: 34, label: 'a cake slice is missing' },
    { id: 'collar', x: 468, y: 318, r: 30, label: 'the cat lost its red collar' },
    { id: 'label', x: 169, y: 386, r: 32, label: 'the suitcase now says ROME' },
  ],
  paint(c, mut, t) {
    shell(c, {
      wallTop: '#5a2430', wall: '#6e2f3a', wallLow: '#4a1e28', panel: 'rgba(232,193,90,0.28)',
      beam: '#33141c', brass: '#c99b4a', floorTop: '#6a4426', floor: '#4a2c14',
      rug: '#7a2e3a', rugEdge: '#e8c15a',
    });
    stringLights(c, 24, 536, 30, 16, 9, '#ffd98a');
    windowNight(c, 30, 58, 132, 150, t, 11);
    curtains(c, 30, 58, 132, 150, '#8a3040', mut.has('tie') ? '#2e8a8a' : '#e8c15a');
    windowNight(c, 398, 58, 132, 150, t, 23);
    curtains(c, 398, 58, 132, 150, '#8a3040', '#e8c15a');
    sign(c, 232, 50, 96, 32, mut.has('menu') ? 'SUPPER' : 'MENU', '#2e1a10', '#f2d492', 16);
    wallClock(c, 280, 128, 27, 7, mut.has('clock') ? 50 : 20);
    framedPicture(c, 222, 168, 52, 40, 'boat', '#e87a4a');
    framedPicture(c, 292, 168, 52, 40, 'mountain', '#f2c14e');
    lamp(c, 196, 104, 0.95, '#2e6b4e');
    lamp(c, 364, 104, 0.95, mut.has('lamp') ? '#b83a3a' : '#2e6b4e');
    plant(c, 134, 216, 0.8, '#b85a3a', mut.has('plant') ? 0 : 5);
    bench(c, 26, 322, 128, '#2e5a44');
    bench(c, 406, 322, 128, '#2e5a44');
    passenger(c, 92, 262, 1, '#2e4468', '#7a3a5e', { scarf: '#e8c15a' });
    passenger(c, 478, 262, 1, '#5a6038', null, { scarf: '#c86a3a', reading: true });
    tableCloth(c, 160, 300, 240);
    bottle(c, 192, 300, 58, '#2e5a34', '#f2d492');
    teapot(c, 240, 284, 1, mut.has('teapot') ? '#2e8a8a' : '#b87333');
    steam(c, 222, 252, t);
    vase(c, 282, 300, 5);
    cup(c, 318, 294, 1, '#f4ead2');
    steam(c, 316, 278, t, 0.7);
    cup(c, 344, 296, 0.9, '#e8d8b8');
    cakeStand(c, 374, 300, mut.has('cake') ? 2 : 3);
    cat(c, 468, 330, '#3a3230', { collar: mut.has('collar') ? null : '#c22e4a' });
    suitcase(c, 132, 362, 74, 48, '#7a4a26', mut.has('label') ? 'ROME' : 'PARIS');
    suitcase(c, 420, 368, 62, 42, '#4a5a6e', 'OSLO');
  },
};

// ---------------------------------------------------------------- sleeper
function berth(c, x, y, w, blanket, pillowStripe, curtainOpen) {
  fillRR(c, x, y, w, 16, 5, '#f0e6d2');
  fillRR(c, x, y + 12, w, 34, 6, blanket);
  c.fillStyle = 'rgba(255,255,255,0.2)';
  for (let sx = x + 18; sx < x + w - 10; sx += 30) {
    c.save();
    c.translate(sx, y + 29);
    c.rotate(Math.PI / 4);
    c.fillRect(-5, -5, 10, 10);
    c.restore();
  }
  fillRR(c, x + 8, y - 12, 52, 24, 9, '#f8f2e2');
  if (pillowStripe) fillRR(c, x + 8, y - 4, 52, 7, 3, '#c22e4a');
  if (!curtainOpen) {
    c.fillStyle = 'rgba(90,58,110,0.92)';
    c.fillRect(x + w * 0.55, y - 34, w * 0.45, 82);
    c.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let fx = x + w * 0.6; fx < x + w; fx += 14) line(c, fx, y - 34, fx, y + 48, 'rgba(0,0,0,0.3)', 2);
  }
}

const sleeper = {
  id: 'sleeper',
  name: 'Carriage II: Berths and Blankets',
  sub: 'Sleeper car, lights low',
  time: 165,
  diffs: [
    { id: 'blanket', x: 140, y: 132, r: 40, label: 'the top blanket turned rust' },
    { id: 'pillow', x: 78, y: 202, r: 30, label: 'the lower pillow gained a stripe' },
    { id: 'hat', x: 300, y: 92, r: 30, label: 'the hat vanished from its hook' },
    { id: 'book', x: 352, y: 196, r: 28, label: 'the green book turned purple' },
    { id: 'alarm', x: 300, y: 206, r: 28, label: 'the alarm clock reads 6:05' },
    { id: 'towel', x: 511, y: 252, r: 30, label: 'the towel turned teal' },
    { id: 'slipper', x: 120, y: 386, r: 32, label: 'one slipper is missing' },
    { id: 'label', x: 452, y: 380, r: 34, label: 'the case now says BERGEN' },
    { id: 'tie', x: 530, y: 152, r: 24, label: 'the curtain tie turned red' },
    { id: 'scarf', x: 368, y: 108, r: 26, label: 'the hanging scarf turned green' },
  ],
  paint(c, mut, t) {
    shell(c, {
      wallTop: '#232c4e', wall: '#2c3760', wallLow: '#1a2140', panel: 'rgba(170,190,240,0.25)',
      beam: '#141a30', brass: '#c99b4a', floorTop: '#5a3c20', floor: '#3e2812',
      rug: '#2c3a6e', rugEdge: '#a8bce8',
    });
    // bunk frame
    c.fillStyle = '#4a2c14';
    c.fillRect(34, 56, 10, 252);
    c.fillRect(242, 56, 10, 252);
    c.fillRect(34, 56, 218, 10);
    berth(c, 44, 104, 198, mut.has('blanket') ? '#b85a30' : '#2e7a7a', false, true);
    berth(c, 44, 204, 198, '#7a3a5e', mut.has('pillow'), true);
    // ladder
    c.strokeStyle = '#8a6228';
    c.lineWidth = 5;
    line(c, 262, 84, 262, 308, '#8a6228', 5);
    line(c, 286, 84, 286, 308, '#8a6228', 5);
    for (let y = 108; y < 300; y += 34) line(c, 262, y, 286, y, '#a87c3f', 4);
    // hooks with coat, hat, scarf
    line(c, 296, 66, 372, 66, '#8a6228', 4);
    if (!mut.has('hat')) {
      c.fillStyle = '#c86a3a';
      c.beginPath();
      c.ellipse(300, 94, 25, 7, 0, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(300, 88, 15, 11, 0, Math.PI, 0);
      c.fill();
      fillRR(c, 286, 88, 28, 6, 3, '#5a3418');
    }
    circ(c, 300, 66, 4, '#e8c15a');
    c.fillStyle = '#3a5a7a';
    c.beginPath();
    c.moveTo(330, 70);
    c.lineTo(356, 70);
    c.quadraticCurveTo(362, 130, 358, 168);
    c.lineTo(328, 168);
    c.quadraticCurveTo(324, 128, 330, 70);
    c.fill();
    circ(c, 343, 66, 4, '#e8c15a');
    line(c, 368, 70, 364, 140, mut.has('scarf') ? '#2e9e5e' : '#c22e6e', 9);
    line(c, 368, 70, 376, 128, mut.has('scarf') ? '#2e9e5e' : '#c22e6e', 9);
    // shelf with books and alarm
    c.fillStyle = '#4a2c14';
    c.fillRect(292, 232, 96, 8);
    book(c, 330, 178, 17, 54, '#8a3040', 'ATLAS');
    book(c, 349, 172, 18, 60, mut.has('book') ? '#7a3a9e' : '#2e7a4e', 'POEMS');
    book(c, 369, 182, 15, 50, '#2e5a8a', 'MAPS');
    circ(c, 300, 208, 20, '#b83a3a');
    circ(c, 300, 208, 16, '#f8f2e2');
    const mins = mut.has('alarm') ? 5 : 55;
    const ha = ((6 + mins / 60) / 12) * Math.PI * 2;
    const ma = (mins / 60) * Math.PI * 2;
    line(c, 300, 208, 300 + Math.sin(ha) * 9, 208 - Math.cos(ha) * 9, '#33240f', 3);
    line(c, 300, 208, 300 + Math.sin(ma) * 13, 208 - Math.cos(ma) * 13, '#33240f', 2.5);
    circ(c, 286, 190, 7, '#e8c15a');
    circ(c, 314, 190, 7, '#e8c15a');
    plant(c, 340, 292, 0.8, '#3a5a7a', 3);
    lamp(c, 316, 118, 0.8, '#7a3a5e');
    windowNight(c, 398, 58, 132, 150, t, 37);
    curtains(c, 398, 58, 132, 150, '#3a4a8a', mut.has('tie') ? '#c22e4a' : '#e8c15a');
    // vanity: mirror, basin, towel
    c.fillStyle = '#8a6228';
    c.beginPath();
    c.ellipse(464, 238, 30, 40, 0, 0, Math.PI * 2);
    c.fill();
    const mg = c.createLinearGradient(440, 205, 490, 275);
    mg.addColorStop(0, '#cfe0ee');
    mg.addColorStop(1, '#8aa8c0');
    c.fillStyle = mg;
    c.beginPath();
    c.ellipse(464, 238, 25, 35, 0, 0, Math.PI * 2);
    c.fill();
    circ(c, 476, 222, 8, '#f6e7bb');
    fillRR(c, 420, 292, 96, 14, 6, '#e8e2d2');
    fillRR(c, 452, 306, 32, 40, 5, '#cfc6ae');
    line(c, 468, 292, 468, 276, '#9aa4ae', 5);
    line(c, 468, 276, 480, 276, '#9aa4ae', 5);
    fillRR(c, 496, 226, 30, 52, 5, mut.has('towel') ? '#2e8a8a' : '#f0e6d2');
    c.fillStyle = mut.has('towel') ? '#1e5e5e' : '#c22e4a';
    c.fillRect(496, 262, 30, 6);
    c.fillRect(496, 252, 30, 4);
    cup(c, 500, 288, 0.8, '#7ab0c8');
    line(c, 496, 282, 490, 262, '#c22e4a', 4);
    line(c, 504, 282, 506, 260, '#2e7a4e', 4);
    // slippers and case
    const slipper = (x, y, flip) => {
      c.fillStyle = '#c86a8a';
      c.beginPath();
      c.ellipse(x, y, 22, 9, flip ? 0.25 : -0.15, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(x - 8, y - 5, 12, 7, 0, Math.PI, 0);
      c.fill();
      circ(c, x - 14, y - 10, 5, '#f2d492');
    };
    slipper(102, 388, false);
    if (!mut.has('slipper')) slipper(146, 394, true);
    suitcase(c, 414, 356, 76, 48, '#5e3a6e', mut.has('label') ? 'BERGEN' : 'TROMSO');
    cat(c, 190, 168, '#e8e2d2', { collar: '#2e7a7a' });
    text(c, 'BERTH 7', 143, 42, 15, '#a8bce8');
  },
};

// ------------------------------------------------------------ observation
function armchair(c, x, y, color, cushion) {
  fillRR(c, x - 42, y - 58, 84, 74, 16, color);
  fillRR(c, x - 52, y - 18, 20, 52, 9, color);
  fillRR(c, x + 32, y - 18, 20, 52, 9, color);
  fillRR(c, x - 40, y + 8, 80, 24, 9, cushion);
  c.fillStyle = 'rgba(0,0,0,0.25)';
  for (let bx = x - 26; bx <= x + 26; bx += 17) circ(c, bx, y - 34, 3, 'rgba(0,0,0,0.3)');
  c.fillStyle = '#4a2c14';
  c.fillRect(x - 38, y + 30, 8, 18);
  c.fillRect(x + 30, y + 30, 8, 18);
}

function chessTable(c, x, y, missing) {
  c.fillStyle = '#4a2c14';
  c.fillRect(x - 5, y + 26, 10, 52);
  c.beginPath();
  c.ellipse(x, y + 82, 26, 6, 0, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 3; j++) {
      c.fillStyle = (i + j) % 2 ? '#5a3a1e' : '#e8d8b0';
      c.fillRect(x - 45 + i * 15, y + j * 9, 15, 9);
    }
  }
  c.strokeStyle = '#3a2410';
  c.lineWidth = 3;
  c.strokeRect(x - 45, y, 90, 27);
  const piece = (px, py, col, tall) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(px - 6, py);
    c.lineTo(px - 3, py - tall);
    c.lineTo(px + 3, py - tall);
    c.lineTo(px + 6, py);
    c.fill();
    circ(c, px, py - tall - 4, 4.5, col);
  };
  piece(x - 36, y + 8, '#f0e6d2', 15);
  piece(x - 18, y + 17, '#2a2018', 19);
  if (!missing) piece(x + 2, y + 9, '#f0e6d2', 21);
  piece(x + 20, y + 18, '#2a2018', 14);
  piece(x + 36, y + 8, '#f0e6d2', 16);
}

const observation = {
  id: 'observation',
  name: 'Carriage III: The Glass Tail',
  sub: 'Observation car, last light gone',
  time: 180,
  diffs: [
    { id: 'moon', x: 372, y: 88, r: 30, label: 'the moon slipped out of the glass' },
    { id: 'bulb', x: 166, y: 55, r: 24, label: 'one string bulb went dark' },
    { id: 'scope', x: 280, y: 238, r: 38, label: 'the telescope turned brass to copper' },
    { id: 'chess', x: 118, y: 288, r: 34, label: 'the tall white chess piece is gone' },
    { id: 'cushion', x: 418, y: 340, r: 34, label: 'the armchair cushion turned gold' },
    { id: 'scarf', x: 452, y: 238, r: 30, label: 'her scarf turned green' },
    { id: 'picture', x: 74, y: 120, r: 36, label: 'the orchard picture became a boat' },
    { id: 'bottle', x: 196, y: 348, r: 30, label: 'the bottle label turned red' },
    { id: 'plant', x: 516, y: 168, r: 32, label: 'the fern lost its pink blooms' },
    { id: 'cat', x: 118, y: 352, r: 32, label: 'the cat swapped its tail side' },
  ],
  paint(c, mut, t) {
    shell(c, {
      wallTop: '#173a3a', wall: '#1e4a48', wallLow: '#122c2c', panel: 'rgba(150,220,200,0.22)',
      beam: '#0e2424', brass: '#c99b4a', floorTop: '#6a4426', floor: '#4a2c14',
      rug: '#1e5a54', rugEdge: '#e8c15a',
    });
    windowNight(c, 150, 48, 118, 168, t, 51);
    windowNight(c, 282, 48, 118, 168, t, 67, { moon: !mut.has('moon') });
    windowNight(c, 414, 48, 118, 168, t, 83);
    stringLights(c, 24, 536, 30, 16, 9, '#ffd98a', mut.has('bulb') ? 2 : -1);
    framedPicture(c, 48, 96, 52, 48, mut.has('picture') ? 'boat' : 'orchard', '#e84a6a');
    plant(c, 516, 196, 0.9, '#8a4a2e', mut.has('plant') ? 0 : 4);
    // telescope on tripod, centre
    const scopeCol = mut.has('scope') ? '#b87333' : '#c9a84a';
    line(c, 280, 286, 248, 356, '#3a2a16', 6);
    line(c, 280, 286, 312, 356, '#3a2a16', 6);
    line(c, 280, 286, 280, 358, '#3a2a16', 6);
    c.save();
    c.translate(280, 248);
    c.rotate(-0.62);
    fillRR(c, -14, -78, 28, 96, 10, scopeCol);
    fillRR(c, -18, -92, 36, 20, 7, '#5a4326');
    fillRR(c, -9, 14, 18, 22, 6, '#5a4326');
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(-9, -72, 6, 82);
    c.restore();
    circ(c, 280, 286, 9, '#5a4326');
    // chess corner left
    armchair(c, 118, 330, '#7a3a4e', '#a85a72');
    chessTable(c, 116, 282, mut.has('chess'));
    cat(c, 118, 362, '#8a8a92', { tail: mut.has('cat'), collar: '#e8c15a' });
    // drinks trolley
    c.fillStyle = '#6d4a22';
    c.fillRect(168, 352, 76, 8);
    c.fillRect(176, 360, 6, 34);
    c.fillRect(230, 360, 6, 34);
    circ(c, 179, 400, 8, '#33240f');
    circ(c, 233, 400, 8, '#33240f');
    bottle(c, 196, 352, 62, '#3a2a4e', mut.has('bottle') ? '#c22e4a' : '#f2d492');
    bottle(c, 224, 352, 50, '#2e5a34', '#f2d492');
    cup(c, 182, 348, 0.8, '#f4ead2');
    // reader in armchair right
    armchair(c, 452, 322, '#2e5a6e', mut.has('cushion') ? '#e8c15a' : '#c86a8a');
    passenger(c, 452, 248, 1.05, '#6e2f3a', '#2e4468', {
      scarf: mut.has('scarf') ? '#2e9e5e' : '#e87a4a', reading: true,
    });
    lamp(c, 352, 150, 0.9, '#b85a30');
    sign(c, 56, 196, 92, 30, 'OBSERVE', '#122c2c', '#a8e0cc', 14);
    book(c, 330, 356, 16, 48, '#8a3040', 'STARS');
    book(c, 348, 362, 14, 42, '#2e5a8a', 'TIDES');
  },
};

// ------------------------------------------------------------------- mail
function mailShelf(c, x, y, w, rows, mut) {
  c.fillStyle = '#4a2c14';
  c.fillRect(x - 6, y - 8, 8, rows * 62 + 16);
  c.fillRect(x + w - 2, y - 8, 8, rows * 62 + 16);
  const cols = ['#c8a878', '#b8925e', '#d8bc90', '#a87f52'];
  for (let r = 0; r < rows; r++) {
    const sy = y + r * 62;
    c.fillStyle = '#5a3a1e';
    c.fillRect(x - 8, sy + 48, w + 16, 8);
    let px = x + 4;
    let i = 0;
    while (px < x + w - 44) {
      const pw = 40 + ((r * 7 + i * 13) % 22);
      const ph = 34 + ((r * 5 + i * 11) % 12);
      const id = `shelf-${r}-${i}`;
      parcel(c, px, sy + 48 - ph, pw, ph, cols[(r + i) % 4],
        mut.has(id) ? '#2e7a4e' : ['#c22e4a', '#2e5a8a', '#e87a4a'][(r + i) % 3]);
      px += pw + 7;
      i++;
    }
  }
}

const mail = {
  id: 'mail',
  name: 'Carriage IV: Parcels for Dawn',
  sub: 'Mail car, sorting by lamplight',
  time: 195,
  diffs: [
    { id: 'sign', x: 280, y: 62, r: 34, label: 'the sign now reads NIGHT POST' },
    { id: 'clock', x: 96, y: 84, r: 30, label: 'the clock reads 11:40' },
    { id: 'shelf-0-2', x: 290, y: 124, r: 30, label: 'a parcel stamp turned green' },
    { id: 'shelf-1-4', x: 422, y: 196, r: 30, label: 'another stamp turned green' },
    { id: 'lamp', x: 452, y: 104, r: 30, label: 'the lamp shade turned teal' },
    { id: 'scale', x: 280, y: 266, r: 36, label: 'the scale needle swung heavy' },
    { id: 'letters', x: 170, y: 318, r: 32, label: 'the letter stack lost two letters' },
    { id: 'sack', x: 452, y: 330, r: 36, label: 'the mail sack label turned red' },
    { id: 'cat', x: 96, y: 348, r: 34, label: 'the cat climbed out of the sack' },
    { id: 'wheel', x: 356, y: 388, r: 28, label: 'the cart wheel lost a spoke' },
    { id: 'tie', x: 30, y: 206, r: 24, label: 'the curtain tie turned gold' },
  ],
  paint(c, mut, t) {
    shell(c, {
      wallTop: '#4a3418', wall: '#5e4422', wallLow: '#3a2810', panel: 'rgba(242,212,146,0.25)',
      beam: '#2c1c08', brass: '#c99b4a', floorTop: '#6a4a28', floor: '#4a3014',
      rug: '#6e4a1e', rugEdge: '#f2d492',
    });
    windowNight(c, 30, 118, 104, 128, t, 97);
    curtains(c, 30, 118, 104, 128, '#7a5a2e', mut.has('tie') ? '#e8c15a' : '#c22e4a');
    wallClock(c, 96, 84, 25, 11, mut.has('clock') ? 40 : 10);
    sign(c, 206, 44, 148, 36, mut.has('sign') ? 'NIGHT POST' : 'DAWN POST', '#2c1c08', '#f2d492', 16);
    lamp(c, 452, 104, 0.95, mut.has('lamp') ? '#2e8a8a' : '#b83a3a');
    mailShelf(c, 150, 104, 368, 2, mut);
    // sorting table with scale and letters
    c.fillStyle = '#5a3a1e';
    c.fillRect(130, 330, 300, 12);
    c.fillRect(142, 342, 10, 52);
    c.fillRect(408, 342, 10, 52);
    // balance scale
    line(c, 280, 330, 280, 252, '#8a6228', 6);
    const tilt = mut.has('scale') ? 0.34 : 0.05;
    c.save();
    c.translate(280, 252);
    c.rotate(tilt);
    line(c, -58, 0, 58, 0, '#8a6228', 5);
    for (const s of [-1, 1]) {
      line(c, s * 52, 0, s * 40, 26, '#5a4326', 2.5);
      line(c, s * 52, 0, s * 64, 26, '#5a4326', 2.5);
      c.fillStyle = '#c99b4a';
      c.beginPath();
      c.ellipse(s * 52, 28, 20, 6, 0, 0, Math.PI * 2);
      c.fill();
    }
    parcel(c, -70, 2, 36, 24, '#c8a878', '#c22e4a');
    circ(c, 52, 20, 10, '#4a4238');
    c.restore();
    circ(c, 280, 252, 7, '#e8c15a');
    // letter stack
    const letters = mut.has('letters') ? 3 : 5;
    for (let i = 0; i < letters; i++) {
      fillRR(c, 140 + (i % 2) * 5, 322 - i * 9, 62, 11, 2, i % 2 ? '#f0e6d2' : '#e2d2ae');
      fillRR(c, 188 + (i % 2) * 5, 324 - i * 9, 10, 8, 1, '#c22e4a');
    }
    bottle(c, 228, 330, 40, '#1e2a4e', '#f2d492');
    line(c, 330, 330, 356, 300, '#e8e2d2', 4);
    circ(c, 358, 298, 5, '#f2d492');
    parcel(c, 366, 292, 56, 38, '#b8925e', '#2e5a8a');
    // mail sacks right
    const sack = (x, y, labelCol, label) => {
      c.fillStyle = '#9a8663';
      c.beginPath();
      c.moveTo(x - 34, y + 44);
      c.quadraticCurveTo(x - 40, y - 6, x - 16, y - 30);
      c.lineTo(x + 16, y - 30);
      c.quadraticCurveTo(x + 40, y - 6, x + 34, y + 44);
      c.closePath();
      c.fill();
      c.fillStyle = '#7a684a';
      c.fillRect(x - 18, y - 38, 36, 12);
      fillRR(c, x - 24, y - 8, 48, 30, 4, labelCol);
      text(c, label, x, y + 8, 13, '#2c1c08');
    };
    sack(452, 330, mut.has('sack') ? '#e87a6a' : '#f0e6d2', 'MAIL');
    sack(508, 344, '#f0e6d2', 'AIR');
    // cat in or out of a sack, left floor
    sack(96, 356, '#f0e6d2', 'CAT?');
    if (mut.has('cat')) cat(c, 96, 330, '#c87a3a', { collar: '#2e5a8a' });
    else {
      circ(c, 96, 312, 13, '#c87a3a');
      for (const s of [-1, 1]) {
        c.fillStyle = '#c87a3a';
        c.beginPath();
        c.moveTo(96 + s * 10, 304);
        c.lineTo(96 + s * 13, 290);
        c.lineTo(96 + s * 3, 298);
        c.fill();
      }
      circ(c, 91, 312, 2, '#1c1410');
      circ(c, 101, 312, 2, '#1c1410');
    }
    // hand cart with spoked wheel
    line(c, 316, 356, 392, 356, '#5a4326', 6);
    line(c, 392, 356, 404, 322, '#5a4326', 6);
    parcel(c, 322, 318, 58, 38, '#d8bc90', '#e87a4a');
    const spokes = mut.has('wheel') ? 5 : 6;
    ring(c, 356, 388, 21, '#33240f', 6);
    for (let i = 0; i < spokes; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      line(c, 356, 388, 356 + Math.cos(a) * 19, 388 + Math.sin(a) * 19, '#8a6228', 3.5);
    }
    circ(c, 356, 388, 5, '#e8c15a');
    plant(c, 516, 262, 0.75, '#6e4a1e', 2);
  },
};

export const LEVELS = [dining, sleeper, observation, mail];
export { W, H };

// «Кисти»: материалы рисует код на холсте при запуске. Ни одного файла-картинки.
import * as THREE from 'three';

export const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const tex = (w, h, draw, { srgb = true, repeat } = {}) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const strokes = (g, w, h, n, cols, len, wid, ang, r, spread = 0.5) => {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, a = ang + (r() - 0.5) * spread, l = len * (0.4 + r());
    g.strokeStyle = cols[(r() * cols.length) | 0]; g.globalAlpha = 0.12 + r() * 0.3; g.lineWidth = wid * (0.3 + r());
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  g.globalAlpha = 1;
};
// рваный нижний край
const ragged = (g, w, h, from, r, teeth) => {
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, h + 4);
  let x = 0; g.lineTo(0, h * (from + (1 - from) * r()));
  while (x < w) { x += (w / teeth) * (0.4 + r()); g.lineTo(x, h * (from + (1 - from) * (r() ** 1.5))); }
  g.lineTo(w, h + 4); g.fill(); g.globalCompositeOperation = 'source-over';
};

export const cloakTex = () => tex(512, 512, (g, w, h) => {
  const r = rng(11), v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#79756f'); v.addColorStop(0.6, '#625f5c'); v.addColorStop(1, '#3f3a38');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
  strokes(g, w, h, 1500, ['#8d877f', '#54504d', '#403d3c', '#9a9287'], 70, 3, Math.PI / 2, r, 0.25);
  // швы, заплата, потёртый подол
  g.strokeStyle = '#2b2726'; g.lineWidth = 3; g.globalAlpha = 0.7;
  for (const x of [0.33, 0.67]) { g.beginPath(); g.moveTo(w * x, 0); g.lineTo(w * x, h); g.stroke(); }
  g.setLineDash([9, 7]); g.strokeStyle = '#b3a998'; g.lineWidth = 2; for (const x of [0.345, 0.655]) { g.beginPath(); g.moveTo(w * x, 0); g.lineTo(w * x, h); g.stroke(); }
  g.setLineDash([]); g.globalAlpha = 1; g.save(); g.translate(w * 0.53, h * 0.6); g.rotate(0.15); g.fillStyle = '#544a44'; g.fillRect(-30, -34, 60, 68); g.strokeStyle = '#c2b49b'; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.strokeRect(-26, -30, 52, 60); g.restore();
  const b = g.createLinearGradient(0, h * 0.72, 0, h); b.addColorStop(0, 'rgba(30,20,18,0)'); b.addColorStop(1, 'rgba(30,18,14,.75)'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  ragged(g, w, h, 0.88, r, 26);
});
export const scarfTex = () => tex(128, 512, (g, w, h) => {
  const r = rng(5); g.fillStyle = '#c23a1c'; g.fillRect(0, 0, w, h);
  strokes(g, w, h, 500, ['#e2562c', '#9c2712', '#7e1d0e', '#ee6f3c'], 60, 4, Math.PI / 2, r, 0.2);
  g.fillStyle = 'rgba(70,12,6,.55)'; for (const y of [0.8, 0.86]) g.fillRect(0, h * y, w, 9);
  ragged(g, w, h, 0.93, r, 9);
});
export const bannerTex = (c1 = '#1d3357', c2 = '#101d36') => tex(512, 1024, (g, w, h) => {
  const r = rng(23), v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, c1); v.addColorStop(1, c2); g.fillStyle = v; g.fillRect(0, 0, w, h);
  strokes(g, w, h, 1300, ['#2b4a78', '#14233f', '#0d1830', '#345a8c'], 90, 4, Math.PI / 2, r, 0.2);
  g.strokeStyle = '#d9a441'; g.lineWidth = 12; g.strokeRect(28, 20, w - 56, h * 1.2); g.lineWidth = 3; g.strokeRect(46, 38, w - 92, h * 1.2);
  // герб: пламя в круге часов
  g.save(); g.translate(w / 2, h * 0.4); g.strokeStyle = '#e3b254'; g.fillStyle = '#e3b254'; g.lineWidth = 9;
  g.beginPath(); g.arc(0, 0, 138, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { g.save(); g.rotate((i * Math.PI) / 6); g.fillRect(-(i % 3 ? 3 : 6), -166, i % 3 ? 6 : 12, 30); g.restore(); }
  const flame = (s, c) => { g.save(); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(0, -112); g.bezierCurveTo(22, -62, 78, -30, 66, 34); g.bezierCurveTo(58, 80, 24, 96, 0, 98); g.bezierCurveTo(-28, 96, -66, 76, -66, 28); g.bezierCurveTo(-66, -10, -36, -20, -34, -58); g.bezierCurveTo(-14, -48, -12, -30, -10, -22); g.bezierCurveTo(4, -48, 8, -78, 0, -112); g.fill(); g.restore(); };
  flame(1, '#e3b254'); g.translate(0, 26); flame(0.58, '#d2461d'); g.translate(0, 16); flame(0.3, '#ffe3a0'); g.restore();
  g.fillStyle = '#d9a441'; for (let i = 0; i < 3; i++) { g.save(); g.translate(w / 2 + (i - 1) * 90, h * 0.72); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore(); }
  strokes(g, w, h, 260, ['#0b1428', '#26426c'], 120, 5, Math.PI / 2, r, 0.15);
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.93); g.lineTo(w * 0.25, h * 0.86); g.lineTo(w * 0.5, h * 0.99); g.lineTo(w * 0.75, h * 0.86); g.lineTo(w, h * 0.93); g.lineTo(w, h); g.fill();
  for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(r() * w, h * (0.55 + r() * 0.35), 4 + r() * 7, 10 + r() * 22, r(), 0, 7); g.fill(); }
});
export const barkTex = () => tex(512, 256, (g, w, h) => {
  const r = rng(3); g.fillStyle = '#4a3324'; g.fillRect(0, 0, w, h);
  strokes(g, w, h, 900, ['#6d4c33', '#2b1c13', '#20140d', '#80593b'], 90, 6, 0, r, 0.25);
}, { repeat: [1, 1] });
export const ringTex = () => tex(256, 256, (g) => {
  const r = rng(8); g.fillStyle = '#b98a57'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 15; i++) { g.strokeStyle = i % 2 ? '#7d5531' : '#94683e'; g.lineWidth = 2 + r() * 3; g.beginPath(); g.ellipse(128 + r() * 4, 128 + r() * 4, 8 + i * 8.5, 7 + i * 8.6, r(), 0, 7); g.stroke(); }
  g.strokeStyle = '#4e321d'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = r() * 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); }
});
export const groundTex = () => tex(1024, 1024, (g, w, h) => {
  const r = rng(77); g.fillStyle = '#3d3a33'; g.fillRect(0, 0, w, h);
  strokes(g, w, h, 3800, ['#4d463a', '#2a2b28', '#585041', '#24302c', '#3a4a3c'], 46, 9, 0, r, 6.3);
  // старая мостовая
  for (let y = 0; y < 15; y++) for (let x = 0; x < 13; x++) {
    if (r() < 0.32) continue;
    const cx = (x + 0.5 + (y % 2) * 0.5) * 82, cy = (y + 0.5) * 70, n = 7, pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r() * 0.4, q = 31 + r() * 13; pts.push([cx + Math.cos(a) * q * 1.12, cy + Math.sin(a) * q * 0.86]); }
    const path = (dx, dy) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + dx, p[1] + dy)); g.closePath(); };
    path(2, 4); g.fillStyle = 'rgba(8,10,12,.55)'; g.fill();
    path(0, 0); g.fillStyle = ['#6a675e', '#5b5c58', '#77705f', '#525855'][(r() * 4) | 0]; g.fill();
    g.save(); g.clip(); strokes(g, 1, 1, 0, ['#000'], 1, 1, 0, r); for (let i = 0; i < 14; i++) { g.globalAlpha = 0.25; g.strokeStyle = r() < 0.5 ? '#8b8574' : '#3d3f3c'; g.lineWidth = 2 + r() * 5; const X = cx + (r() - 0.5) * 80, Y = cy + (r() - 0.5) * 60; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 24 * (r() - 0.3), Y + 10 * (r() - 0.5)); g.stroke(); } g.restore(); g.globalAlpha = 1;
    path(0, 0); g.strokeStyle = 'rgba(18,20,20,.55)'; g.lineWidth = 2; g.stroke(); g.save(); g.clip(); path(2, 3); g.strokeStyle = 'rgba(190,185,160,.28)'; g.lineWidth = 4; g.stroke(); g.restore();
  }
}, { repeat: [2.6, 1.9] });
export const stoneTex = () => tex(256, 256, (g, w, h) => { const r = rng(41); g.fillStyle = '#6f7371'; g.fillRect(0, 0, w, h); strokes(g, w, h, 700, ['#8a8d87', '#4c5251', '#3c4342', '#5d6b60'], 40, 7, 0.4, r, 3); });
export const branchTex = () => tex(256, 128, (g, w, h) => {
  const r = rng(9); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, 40); g.quadraticCurveTo(120, 44, 250, 78); g.stroke();
  for (let i = 0; i < 330; i++) { const t = r() ** 0.8, x = 4 + 242 * t, y = 40 + 4 * t + 34 * t * t, l = (46 * (1 - t) + 14) * (0.5 + r() * 0.7), a = 0.35 + r() * 1.5; g.lineWidth = 1 + r() * 2.2; g.globalAlpha = 0.75 + r() * 0.25; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l * 0.8, y + Math.sin(a) * l); g.stroke(); if (i % 4 === 0) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.6, y - l * 0.3); g.stroke(); } }
}, { srgb: false });
export const glowTex = () => tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, { srgb: false });
// трещины клинка: светится только R-канал
export const crackTex = () => tex(128, 512, (g, w, h) => {
  const r = rng(19); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  const walk = (x, y, a, l, wd) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < l; i++) { a += (r() - 0.5) * 1.3; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y); if (r() < 0.24 && wd > 2) { g.stroke(); walk(x, y, a + (r() < 0.5 ? 1 : -1), l * 0.4, wd * 0.6); g.beginPath(); g.moveTo(x, y); } } g.stroke(); };
  for (const [c, m] of [['rgba(255,90,20,.35)', 4], ['#ff8a2a', 1.6], ['#ffe3a0', 0.6]]) { const save = rng(19); g.strokeStyle = c; for (let i = 0; i < 5; i++) { g.lineWidth = 5 * m; walk(34 + save() * 60, 20 + i * 100, Math.PI / 2, 9, 5 * m); } }
});
export function dialTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  // башенные часы показывают настоящее время игрока
  const draw = (d) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 256, 256); g.translate(128, 128);
    const r = g.createRadialGradient(0, 0, 10, 0, 0, 122); r.addColorStop(0, '#fffbe2'); r.addColorStop(0.75, '#ffe9a8'); r.addColorStop(1, '#d99a45'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 122, 0, 7); g.fill();
    g.strokeStyle = '#33210f'; g.fillStyle = '#33210f'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 117, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { g.save(); g.rotate((i * Math.PI) / 6); g.fillRect(-5, -106, i % 3 ? 7 : 12, i % 3 ? 20 : 30); g.restore(); }
    const hand = (a, l, w) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-w, 16); g.lineTo(-w * 0.6, -l * 0.8); g.lineTo(0, -l); g.lineTo(w * 0.6, -l * 0.8); g.lineTo(w, 16); g.fill(); g.restore(); };
    const m = d.getMinutes(), hr = d.getHours() % 12; hand(((hr + m / 60) * Math.PI) / 6, 62, 9); hand((m * Math.PI) / 30, 94, 6); t.needsUpdate = true;
  };
  return { t, draw };
}

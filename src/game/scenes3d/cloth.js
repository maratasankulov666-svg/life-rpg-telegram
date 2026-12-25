// Настоящая ткань: точки, связанные нитями, на которые действуют тяжесть и ветер.
import * as THREE from 'three';

export class Cloth {
  /** cols×rows точек; pos(u,v) → [x,y,z] — форма в покое; pinned(i,j) → закреплена ли точка */
  constructor(cols, rows, pos, { pinned, damp = 0.985, windK = 1, gravity = 9, iters = 6, colliders = [], material, bend = 0.35 }) {
    Object.assign(this, { cols, rows, damp, windK, gravity, iters, colliders });
    const n = cols * rows;
    this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.pin = new Float32Array(n * 3); this.w = new Float32Array(n);
    const uv = new Float32Array(n * 2), idx = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, u = i / (cols - 1), v = j / (rows - 1), q = pos(u, v);
      this.p.set(q, k * 3); this.o.set(q, k * 3); this.pin.set(q, k * 3);
      this.w[k] = pinned(i, j) ? 0 : 1; uv[k * 2] = u; uv[k * 2 + 1] = 1 - v;
      if (i < cols - 1 && j < rows - 1) idx.push(k, k + cols, k + 1, k + 1, k + cols, k + cols + 1);
    }
    const links = [];
    const link = (a, b, s) => links.push(a, b, Math.hypot(this.p[a * 3] - this.p[b * 3], this.p[a * 3 + 1] - this.p[b * 3 + 1], this.p[a * 3 + 2] - this.p[b * 3 + 2]), s);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      if (i < cols - 1) link(k, k + 1, 1);
      if (j < rows - 1) link(k, k + cols, 1);
      if (i < cols - 1 && j < rows - 1) { link(k, k + cols + 1, 0.6); link(k + 1, k + cols, 0.6); }
      if (i < cols - 2) link(k, k + 2, bend);
      if (j < rows - 2) link(k, k + cols * 2, bend);
    }
    this.links = Float32Array.from(links);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
  }

  // wind(x,y,z) → [fx,fy,fz]; move(k, pin, out) — куда сдвинулась точка крепления (дыхание)
  step(dt, wind, move) {
    const { p, o, w, pin, links, cols } = this, d2 = dt * dt, tmp = [0, 0, 0];
    const nor = this.mesh.geometry.attributes.normal.array;
    for (let k = 0; k < w.length; k++) {
      const a = k * 3;
      if (!w[k]) { if (move) { move(k, a, pin, tmp); p[a] = tmp[0]; p[a + 1] = tmp[1]; p[a + 2] = tmp[2]; } continue; }
      const f = wind(p[a], p[a + 1], p[a + 2]);
      // ветер толкает ткань по нормали — от этого рождаются волны, а не просто снос
      const push = (f[0] * nor[a] + f[1] * nor[a + 1] + f[2] * nor[a + 2]) * this.windK;
      const vx = (p[a] - o[a]) * this.damp, vy = (p[a + 1] - o[a + 1]) * this.damp, vz = (p[a + 2] - o[a + 2]) * this.damp;
      o[a] = p[a]; o[a + 1] = p[a + 1]; o[a + 2] = p[a + 2];
      p[a] += vx + (nor[a] * push + f[0] * 0.3 * this.windK) * d2;
      p[a + 1] += vy + (nor[a + 1] * push + f[1] * 0.3 * this.windK - this.gravity) * d2;
      p[a + 2] += vz + (nor[a + 2] * push + f[2] * 0.3 * this.windK) * d2;
    }
    for (let it = 0; it < this.iters; it++) {
      for (let l = 0; l < links.length; l += 4) {
        const i = links[l], j = links[l + 1], a = i * 3, b = j * 3, sum = w[i] + w[j];
        if (!sum) continue;
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        const k = ((len - links[l + 2]) / len / sum) * links[l + 3];
        p[a] += dx * k * w[i]; p[a + 1] += dy * k * w[i]; p[a + 2] += dz * k * w[i];
        p[b] -= dx * k * w[j]; p[b + 1] -= dy * k * w[j]; p[b + 2] -= dz * k * w[j];
      }
      // тело: капсулы [ax,ay,az, bx,by,bz, r]
      for (const c of this.colliders) for (let k = 0; k < w.length; k++) {
        if (!w[k]) continue;
        const a = k * 3, ex = c[3] - c[0], ey = c[4] - c[1], ez = c[5] - c[2];
        const t = Math.max(0, Math.min(1, ((p[a] - c[0]) * ex + (p[a + 1] - c[1]) * ey + (p[a + 2] - c[2]) * ez) / (ex * ex + ey * ey + ez * ez || 1)));
        const dx = p[a] - c[0] - ex * t, dy = p[a + 1] - c[1] - ey * t, dz = p[a + 2] - c[2] - ez * t, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < c[6]) { const q = c[6] / (d || 1e-6); p[a] = c[0] + ex * t + dx * q; p[a + 1] = c[1] + ey * t + dy * q; p[a + 2] = c[2] + ez * t + dz * q; }
      }
    }
    for (let k = 0; k < w.length; k++) if (p[k * 3 + 1] < 0.02) { p[k * 3 + 1] = 0.02; o[k * 3] = p[k * 3]; o[k * 3 + 2] = p[k * 3 + 2]; }
    this.normals(cols);
  }

  normals() { const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }
}

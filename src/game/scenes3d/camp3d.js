// Лагерь, целиком нарисованный кодом: 3D, мультяшный свет, физика ткани, живой огонь.
import * as THREE from 'three';
import { Cloth } from './cloth.js';
import * as P from './paint.js';
import * as S from './shaders.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const FIRE = V3(0.56, 0, -0.62);

// мягкие ступени света вместо плавного 3D-градиента
const ramp = (() => { const a = [38, 52, 96, 118, 178, 196, 238, 255], d = new Uint8Array(a.length * 4); a.forEach((v, i) => d.set([v, v, v, 255], i * 4)); const t = new THREE.DataTexture(d, a.length, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();

function toon(o = {}, { rim = 0.5, sway } = {}) {
  const m = new THREE.MeshToonMaterial({ gradientMap: ramp, ...o });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float rm=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6);outgoingLight+=vec3(.30,.85,.80)*rm*smoothstep(-.25,.6,normal.y+normal.x*.35)*${rim.toFixed(2)};\n#include <opaque_fragment>`);
    if (sway) { sh.uniforms.uT = sway.uT; sh.uniforms.uGust = sway.uGust; sh.vertexShader = 'attribute float aK;uniform float uT;uniform float uGust;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat sw=aK*aK*(1.+uGust*1.3);transformed.x-=sw*(.012+.016*sin(uT*3.1+position.y*30.+position.z*22.));transformed.y+=sw*.008*sin(uT*4.3+position.x*40.);transformed.z+=sw*.007*sin(uT*2.3+position.x*25.);'); }
  };
  m.customProgramCacheKey = () => `t${rim}${sway ? 's' : ''}`;
  return m;
}

const INK = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'void main(){vec4 v=modelViewMatrix*vec4(position,1.);v.xyz+=normalize(normalMatrix*normal)*.0045*clamp(-v.z*.22,.6,2.);gl_Position=projectionMatrix*v;}', fragmentShader: 'void main(){gl_FragColor=vec4(.02,.035,.05,1.);}' });
const ink = (mesh) => { const o = new THREE.Mesh(mesh.geometry, INK); mesh.add(o); return mesh; };
const solid = (geo, mat, parent, pos, outline = true) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos); m.castShadow = m.receiveShadow = true; if (outline) ink(m); parent.add(m); return m; };
const limb = (parent, a, b, r0, r1, mat) => { const d = b.clone().sub(a), m = solid(new THREE.CylinderGeometry(r1, r0, d.length(), 12, 1), mat, parent, a.clone().addScaledVector(d, 0.5)); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); solid(new THREE.SphereGeometry(r1, 12, 8), mat, parent, b); return m; };

function rock(r, seed, detail = 2, squash = 0.7) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, q = P.rng(seed), k = [q() * 9, q() * 9, q() * 9];
  for (let i = 0; i < p.count; i++) { const v = V3().fromBufferAttribute(p, i), n = 1 + 0.2 * Math.sin(v.x * 3.1 + k[0]) * Math.sin(v.y * 3.7 + k[1]) + 0.13 * Math.sin(v.z * 6.3 + k[2]) * Math.sin(v.x * 5); v.multiplyScalar(n * r); v.y *= squash; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}

export function createCamp3D(host, { dpr = Math.min(2, window.devicePixelRatio || 1) } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  renderer.setPixelRatio(dpr); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x4aa39c, 12, 135);
  const cam = new THREE.PerspectiveCamera(42, 0.46, 0.1, 600);
  const moon = V3(0.085, 0.175, -1).normalize();
  const u = { uT: { value: 0 }, uGust: { value: 0 }, uMoon: { value: moon }, uFire: { value: V3(FIRE.x, 0.35, FIRE.z) }, uI: { value: 1 }, uP: { value: 0 } };
  const r = P.rng(2024), glow = P.glowTex();
  const halo = (color, size, pos, parent = scene, opacity = 0.6) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false })); s.scale.setScalar(size); s.position.copy(pos); parent.add(s); return s; };

  // ───── свет
  scene.add(new THREE.HemisphereLight(0x9be0dc, 0x1a2830, 0.95));
  const moonL = new THREE.DirectionalLight(0xb6fff0, 2.6); moonL.position.set(3, 5, -7); scene.add(moonL);
  const fill = new THREE.DirectionalLight(0x7fb6d6, 0.62); fill.position.set(-3, 2.5, 5); scene.add(fill);
  const fireL = new THREE.PointLight(0xff8a35, 8, 9, 1.7); fireL.castShadow = true; fireL.shadow.mapSize.set(512, 512); fireL.shadow.radius = 4; fireL.shadow.bias = -0.004; fireL.shadow.normalBias = 0.03; fireL.shadow.camera.near = 0.12; fireL.shadow.camera.far = 7; scene.add(fireL);

  // ───── даль
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), S.skyMat(u)));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(500, 380), S.waterMat(u)); water.rotation.x = -Math.PI / 2; water.position.set(0, -14, -200); scene.add(water);
  const ridge = (z, w, f, top, base, y0, y1) => { const s = new THREE.Shape(); s.moveTo(-w, -16); for (let x = -w; x <= w; x += w / 90) s.lineTo(x, f(x)); s.lineTo(w, -16); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), S.ridgeMat(top, base, y0, y1)); m.position.z = z; scene.add(m); };
  const jag = (x, a) => Math.abs(Math.sin(x * a)) * 0.6 + Math.abs(Math.sin(x * a * 2.3 + 1)) * 0.3 + Math.abs(Math.sin(x * a * 5.1 + 2)) * 0.13;
  ridge(-190, 90, x => -10 + 21 * jag(x + 40, 0.09) + Math.abs(x) * 0.14, [0.13, 0.42, 0.45], [0.42, 0.76, 0.71], -12, 14);
  ridge(-120, 60, x => -15 + 18 * jag(x + 9, 0.13) * (0.35 + Math.abs(x - 3) / 22), [0.07, 0.29, 0.33], [0.33, 0.66, 0.62], -14, 8);
  const mist = (z, y, w, h, a, s, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), S.fogMat(u, s, a, c)); m.position.set(0, y, z); scene.add(m); };
  mist(-100, -8, 130, 22, 0.75, 1); mist(-58, -11, 80, 14, 0.7, 2); mist(-26, -7, 44, 9, 0.4, 3); mist(-7, -1.7, 15, 3.4, 0.4, 4); mist(-2.6, 0.1, 8, 1.3, 0.16, 5);

  // часовая башня: стрелки идут по настоящему времени
  const dial = P.dialTex(); let lastMin = -1;
  const tower = new THREE.Group(); tower.position.set(4.9, -14, -88); tower.scale.setScalar(0.86); scene.add(tower);
  const wall = toon({ color: 0x1c3a45 }, { rim: 0.55 }), roof = toon({ color: 0x102a38 }, { rim: 0.8 }), win = new THREE.MeshBasicMaterial({ color: 0xffc873, fog: false });
  const box = (w, h, d, x, y, z, m = wall) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); tower.add(b); return b; };
  const spire = (rad, h, x, y, z, n = 4) => { const c = new THREE.Mesh(new THREE.ConeGeometry(rad, h, n), roof); c.position.set(x, y + h / 2, z); c.rotation.y = Math.PI / 4; tower.add(c); };
  box(5, 21, 5, 0, 3, 0); box(5.7, 0.7, 5.7, 0, 14.4, 0); box(5.8, 0.6, 5.8, 0, 23.6, 0); box(4.3, 3.4, 4.3, 0, 24, 0); spire(3.3, 9, 0, 27.2, 0); spire(0.18, 3, 0, 35.6, 0);
  for (const [x, z] of [[-2.6, 2.6], [2.6, 2.6], [-2.6, -2.6], [2.6, -2.6]]) { box(0.8, 3, 0.8, x, 23.8, z); spire(0.75, 3, x, 26.8, z); box(0.7, 21, 0.7, x, 3, z); }
  for (const [x, w, h] of [[-5.6, 5, 9], [5.4, 5, 12], [-9.6, 3.4, 13], [9.4, 3.2, 8], [-13, 4, 5]]) { box(w, h, 5, x, 2, -0.5); if (w < 5) spire(w * 0.8, h * 0.62, x, 2 + h, -0.5); else for (let i = 0; i < 4; i++) box(0.7, 0.8, 5.2, x - 1.8 + i * 1.2, 2 + h, -0.5); }
  for (let i = 0; i < 9; i++) box(0.32, 0.5, 5.9, -2.5 + i * 0.625, 13.6, 0); // зубчатый карниз
  for (const y of [6, 10.2]) box(5.35, 0.35, 5.35, 0, y, 0);
  for (const x of [-1.5, 0, 1.5]) { const a = new THREE.Shape(); a.moveTo(-0.42, 0); a.lineTo(-0.42, 1.7); a.quadraticCurveTo(-0.36, 2.3, 0, 2.7); a.quadraticCurveTo(0.36, 2.3, 0.42, 1.7); a.lineTo(0.42, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(a), x ? new THREE.MeshBasicMaterial({ color: 0x14343f, fog: false }) : win); m.position.set(x, 24.2, 2.2); tower.add(m); const m2 = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: 0x1b4550, fog: false })); m2.position.set(x, 10.9, 2.56); tower.add(m2); }
  for (const [x, w] of [[-2, 1.1], [2, 1.1]]) { const b = box(w * 0.5, 9, 0.8, x, 3, 2.6); b.rotation.x = 0.05; }
  for (const [x, z, h] of [[-1.5, 1.6, 4.6], [1.5, 1.6, 4.6]]) { box(0.9, 1.2, 0.9, x, 27.4, z); spire(0.75, h * 0.5, x, 28.6, z); }
  const slits = []; for (let i = 0; i < 30; i++) { const c = [[0, 4.2, 5, 9], [-5.6, 4, 4, 5], [5.4, 4, 4, 8], [-9.6, 2.4, 4, 9], [9.4, 2, 4, 4]][(r() * 5) | 0]; slits.push([c[0] + (r() - 0.5) * c[1], c[2] + r() * c[3]]); }
  slits.forEach(([x, y]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.5 + r() * 0.35), win); w.position.set(x, y, 2.56); tower.add(w); });
  const isle = new THREE.Mesh(rock(17, 5, 3, 0.36), toon({ color: 0x143039 }, { rim: 0.3 })); isle.position.set(-1, -1.5, -5); tower.add(isle);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.95, 32), new THREE.MeshBasicMaterial({ map: dial.t, fog: false })); face.position.set(0, 19.6, 2.6); tower.add(face);
  const dialGlow = halo(0xffd98a, 11, V3(0, 19.6, 3), tower, 0.5);
  const arch = new THREE.Shape(); arch.moveTo(-34, 0); arch.lineTo(-34, 7.4); arch.lineTo(-11, 7.4); arch.lineTo(-11, 0); arch.closePath();
  for (let i = 0; i < 6; i++) { const h = new THREE.Path(), x = -32.2 + i * 3.8; h.moveTo(x - 1.3, 0.01); h.lineTo(x - 1.3, 4.4); h.absarc(x, 4.4, 1.3, Math.PI, 0, true); h.lineTo(x + 1.3, 0.01); arch.holes.push(h); }
  const bridge = new THREE.Mesh(new THREE.ExtrudeGeometry(arch, { depth: 1.5, bevelEnabled: false }), wall); bridge.position.y = 0.4; tower.add(bridge);
  const falls = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 13), S.fallMat(u)); falls.position.set(-6.5, -8, -64); scene.add(falls);
  const cliff = solid(rock(8, 31, 3, 1.1), toon({ color: 0x123038 }, { rim: 0.4 }), scene, V3(-12, -10.5, -67), false); cliff.castShadow = false;

  // ───── земля, камни, трава
  const gtex = P.groundTex(), stoneT = P.stoneTex(), bark = P.barkTex();
  const gg = new THREE.PlaneGeometry(11, 7.4, 60, 46); gg.rotateX(-Math.PI / 2);
  { const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.max(0, -z - 2.2 - 0.35 * Math.sin(x * 2.2) - 0.2 * Math.sin(x * 5)); p.setY(i, 0.018 * Math.sin(x * 4) * Math.sin(z * 5) - e * e * 3.2 - e * 0.5); } gg.computeVertexNormals(); }
  const ground = new THREE.Mesh(gg, toon({ map: gtex }, { rim: 0.0 })); ground.receiveShadow = true; scene.add(ground);
  const stoneM = toon({ map: stoneT }, { rim: 0.35 });
  for (let i = 0; i < 17; i++) { const x = -2.6 + i * 0.33 + r() * 0.2, s = 0.1 + r() * 0.2; if (Math.abs(x - 0.3) < 0.35) continue; const m = solid(rock(s, 50 + i, 2), stoneM, scene, V3(x, s * 0.25, -2.3 - 0.3 * Math.sin(x * 2.2) + r() * 0.25)); m.rotation.y = r() * 6; }
  // разрушенная колонна
  const colG = new THREE.CylinderGeometry(0.2, 0.225, 1.9, 40, 14); { const p = colG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), f = 1 - 0.07 * Math.pow(Math.abs(Math.sin(a * 6)), 0.6); p.setXYZ(i, x * f, y > 0.7 ? y - 0.32 * (0.5 + 0.5 * Math.sin(a * 2 + 1)) - 0.1 * Math.abs(Math.sin(a * 5)) : y, z * f); } colG.computeVertexNormals(); }
  const col = solid(colG, toon({ map: stoneT, color: 0x8f9a98 }, { rim: 0.35 }), scene, V3(1.4, 0.98, -2.15)); col.rotation.z = -0.05; solid(new THREE.BoxGeometry(0.58, 0.16, 0.58), stoneM, scene, V3(1.39, 0.07, -2.15));
  const drum = solid(new THREE.CylinderGeometry(0.19, 0.19, 0.42, 24), stoneM, scene, V3(1.02, 0.17, -2.1)); drum.rotation.set(1.5, 0, 0.9);

  const blade = new THREE.BufferGeometry(); { const p = [], uv = [], ix = [], n = 4; for (let i = 0; i <= n; i++) { const t = i / n, w = 0.007 * (1 - t); p.push(-w, t, -t * t * 0.18, w, t, -t * t * 0.18); uv.push(0, t, 1, t); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } blade.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); blade.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); blade.setIndex(ix); }
  const NG = 3600, grass = new THREE.InstancedMesh(blade, S.grassMat(u), NG), tint = new Float32Array(NG * 3), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let i = 0; i < NG; i++) {
    let x, z, ok = false;
    for (let t = 0; t < 30 && !ok; t++) { x = -2.5 + r() * 5; z = -2.35 + r() * 4.2; const patch = Math.sin(x * 2.1 + 1) * Math.sin(z * 2.7) + Math.sin(x * 5 + z * 3) * 0.4; ok = (z < -1.35 || z > 0.95 || Math.abs(x) > 1 ? patch > -0.5 : patch > 0.75) && Math.hypot(x - FIRE.x, z - FIRE.z) > 0.52; }
    const h = (0.07 + r() * 0.15) * (z < -1.6 ? 1.5 : z > 1 ? 1.25 : 1);
    M.compose(V3(x, 0, z), Q.setFromEuler(E.set((r() - 0.5) * 0.5, r() * 6.3, (r() - 0.5) * 0.6)), V3(1.1, h, h * 1.4)); grass.setMatrixAt(i, M);
    const c = [[0.10, 0.27, 0.22], [0.14, 0.33, 0.24], [0.08, 0.22, 0.22], [0.22, 0.34, 0.20]][(r() * 4) | 0]; tint.set(c, i * 3);
  }
  blade.setAttribute('tint', new THREE.InstancedBufferAttribute(tint, 3)); grass.frustumCulled = false; scene.add(grass);
  const petal = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.013, 0), new THREE.MeshBasicMaterial({ color: 0xe9fff4 }), 70);
  for (let i = 0; i < 70; i++) { const side = r() < 0.5 ? -1 : 1, x = side * (0.95 + r() * 0.9), z = -1.6 + r() * 2.6; petal.setMatrixAt(i, M.compose(V3(x, 0.09 + r() * 0.12, z), Q.identity(), V3(1, 0.6, 1).multiplyScalar(0.6 + r() * 0.7))); } scene.add(petal);

  // ───── сосны: каждая ветка качается сама
  const trees = [[-1.95, -0.4, -3.4, 7.2], [-3.1, -1.6, -6.2, 9], [-1.75, -4.2, -9.5, 7.4], [2.45, -0.8, -4.2, 5.2], [2.7, -3.4, -8.5, 8], [3.6, -5, -13, 10], [-3.4, -7, -15, 11]], per = 120;
  const bg = new THREE.PlaneGeometry(1, 0.52); bg.translate(0.5, -0.1, 0);
  const pines = new THREE.InstancedMesh(bg, S.pineMat(u, P.branchTex()), trees.length * per); let pi = 0;
  const trunkM = toon({ color: 0x0d2126 }, { rim: 0.5 });
  for (const [x, y, z, h] of trees) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.01, h * 0.024, h * 0.93, 8), trunkM); t.position.set(x, y + h * 0.465, z); scene.add(t);
    for (let i = 0; i < per; i++) { const k = i / per, L = h * 0.27 * (1 - k) ** 0.8 * (0.75 + r() * 0.4) + 0.12; M.compose(V3(x, y + h * (0.16 + 0.83 * k), z), Q.setFromEuler(E.set((r() - 0.5) * 0.9, i * 2.4 + r() * 0.5, -0.2 + k * 0.45 + (r() - 0.5) * 0.2, 'YXZ')), V3(L, L * 0.85, L)); pines.setMatrixAt(pi++, M); }
  }
  pines.frustumCulled = false; scene.add(pines);

  // ───── костёр
  const wood = toon({ map: bark, emissive: 0xffffff, emissiveMap: P.crackTex(), emissiveIntensity: 1 }, { rim: 0.1 });
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + r() * 0.3, l = 0.38 + r() * 0.1, m = solid(new THREE.CylinderGeometry(0.026, 0.036, l, 9), wood, scene, V3(FIRE.x + Math.cos(a) * 0.115, 0.13, FIRE.z + Math.sin(a) * 0.115)); m.castShadow = false; m.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-Math.cos(a) * 0.8, 1, -Math.sin(a) * 0.8).normalize()); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, s = 0.066 + r() * 0.026, m = solid(rock(s, 90 + i, 2, 0.8), stoneM, scene, V3(FIRE.x + Math.cos(a) * 0.31, s * 0.45, FIRE.z + Math.sin(a) * 0.31)); m.castShadow = false; }
  const coals = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), new THREE.MeshBasicMaterial({ map: P.crackTex(), color: 0xffb080 })); coals.rotation.x = -Math.PI / 2; coals.position.set(FIRE.x, 0.025, FIRE.z); scene.add(coals);
  const flames = [[0, 0, 0, 0.62, 0.92], [-0.1, 0, 0.07, 0.42, 0.56], [0.11, 0, 0.05, 0.4, 0.62], [0.02, 0, 0.12, 0.34, 0.4]].map(([x, y, z, w, h], i) => { const g = new THREE.PlaneGeometry(w, h, 1, 1); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, S.flameMat(u, i + 1)); m.position.set(FIRE.x + x, 0.05 + y, FIRE.z + z); m.renderOrder = 5 + i; scene.add(m); return m; });
  const fGlow = halo(0xff7a26, 2.5, V3(FIRE.x, 0.42, FIRE.z), scene, 0.5), fCore = halo(0xffc070, 0.9, V3(FIRE.x, 0.3, FIRE.z + 0.05), scene, 0.45);
  const NS = 150, sp = { p: new Float32Array(NS * 3), v: new Float32Array(NS * 3), l: new Float32Array(NS), m: new Float32Array(NS) }, sg = new THREE.BufferGeometry(); sp.p.fill(-99);
  sg.setAttribute('position', new THREE.BufferAttribute(sp.p, 3)); const sc = new THREE.BufferAttribute(new Float32Array(NS * 3), 3); sg.setAttribute('color', sc);
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.036, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sparks.frustumCulled = false; sparks.renderOrder = 12; scene.add(sparks); let si = 0;
  const spark = (x, y, z, vx, vy, vz, life) => { const i = si++ % NS; sp.p.set([x, y, z], i * 3); sp.v.set([vx, vy, vz], i * 3); sp.l[i] = sp.m[i] = life; };
  const flies = Array.from({ length: 12 }, () => ({ s: halo(0xa8ffe8, 0.05, V3(0, 0, 0), scene, 0.9), a: V3(-1.4 + r() * 2.8, 0.3 + r() * 1.3, -2 + r() * 2.6), k: r() * 9 }));

  // ───── герой (со спины, лицом к огню)
  const hero = new THREE.Group(); hero.position.set(-0.3, 0, 0.02); hero.rotation.y = -0.42; scene.add(hero);
  const trunk = new THREE.CylinderGeometry(0.2, 0.215, 1.5, 28, 6), lg = solid(trunk, [toon({ map: bark }, { rim: 0.35 }), toon({ map: P.ringTex() }, { rim: 0.2 }), toon({ map: P.ringTex() }, { rim: 0.2 })], hero, V3(0, 0.2, 0)); lg.rotation.z = Math.PI / 2;
  const body = new THREE.Group(); hero.add(body);
  const shirt = toon({ color: 0x25282f }), pants = toon({ color: 0x23242b }), boot = toon({ color: 0x2e2420 }), skin = toon({ color: 0xe3ab88 }, { rim: 0.35 }), wrap = toon({ color: 0xb7a88e }), leather = toon({ color: 0x5a3a26 });
  solid(new THREE.CapsuleGeometry(0.155, 0.32, 6, 16), shirt, body, V3(0, 0.76, -0.01)).scale.set(1.08, 1, 0.8);
  for (const s of [-1, 1]) {
    limb(hero, V3(s * 0.09, 0.5, 0), V3(s * 0.15, 0.53, -0.42), 0.085, 0.07, pants); limb(hero, V3(s * 0.15, 0.53, -0.42), V3(s * 0.17, 0.12, -0.5), 0.068, 0.05, pants);
    limb(hero, V3(s * 0.165, 0.34, -0.46), V3(s * 0.17, 0.07, -0.5), 0.066, 0.056, boot); solid(new THREE.CapsuleGeometry(0.052, 0.13, 4, 10), boot, hero, V3(s * 0.18, 0.05, -0.57)).rotation.x = Math.PI / 2;
    limb(body, V3(s * 0.19, 0.98, 0), V3(s * 0.27, 0.72, -0.13), 0.06, 0.05, shirt); limb(body, V3(s * 0.27, 0.72, -0.13), V3(s * 0.13, 0.6, -0.4), 0.048, 0.036, wrap); solid(new THREE.SphereGeometry(0.045, 12, 10), skin, body, V3(s * 0.12, 0.59, -0.43));
  }
  const head = new THREE.Group(); head.position.set(0, 1.27, -0.035); body.add(head);
  limb(body, V3(0, 1.02, 0), V3(0, 1.2, -0.02), 0.055, 0.052, skin);
  solid(new THREE.SphereGeometry(0.112, 24, 18), skin, head, V3(0, 0.02, -0.005)).scale.set(0.94, 1.12, 1.04);
  solid(new THREE.SphereGeometry(0.075, 18, 12), skin, head, V3(0, -0.06, -0.045)).scale.set(0.95, 0.9, 1);
  solid(new THREE.ConeGeometry(0.016, 0.045, 8), skin, head, V3(0, -0.015, -0.13)).rotation.x = -1.9;
  for (const s of [-1, 1]) { const e = solid(new THREE.SphereGeometry(0.027, 10, 8), skin, head, V3(s * 0.106, -0.005, 0.0)); e.scale.set(0.5, 1.2, 0.85); }
  // волосы: отдельные пряди
  { const pos = [], ix = [], ak = [], tv = V3(), N = 150, crown = V3(0.12, 0.86, 0.38).normalize();
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996, y = 1 - (i / N) * 1.5, rr = Math.sqrt(Math.max(0, 1 - y * y)), n = V3(Math.cos(a) * rr, y, Math.sin(a) * rr);
      if (n.z < -0.4 && n.y < 0.45) continue;
      const b = V3(n.x * 0.1, n.y * 0.12 + 0.025, n.z * 0.108), top = Math.max(0, n.y);
      const flow = n.clone().addScaledVector(crown, -n.dot(crown)); if (flow.lengthSq() < 0.02) flow.set(-0.6, 0.2, 0.5); flow.normalize();
      const flip = r() < 0.24 ? 0.75 : 0.26, d = flow.multiplyScalar(1).addScaledVector(n, flip).add(V3((r() - 0.5) * 0.42 - 0.1, (r() - 0.5) * 0.3 - 0.12, (r() - 0.5) * 0.35)).normalize();
      const L = 0.1 + r() * 0.07 + (flip > 0.5 ? 0.025 : 0), w = 0.027 + r() * 0.017, side = V3().crossVectors(d, n).normalize(), base = pos.length / 3, seg = 5;
      for (let s = 0; s <= seg; s++) { const t = s / seg, c = b.clone().addScaledVector(d, L * t).addScaledVector(n, 0.02 * Math.sin(t * 2.8)).add(V3(0, -0.055 * t * t, 0)), W = w * (1 - t ** 1.7) + 0.0006;
        for (const [q, o] of [[-1, 0], [0, 0.62], [1, 0], [0, -0.3]]) { tv.copy(c).addScaledVector(side, q * W).addScaledVector(n, o * W); pos.push(tv.x, tv.y, tv.z); ak.push(t); }
        if (s < seg) for (let q = 0; q < 4; q++) { const A = base + s * 4 + q, B = base + s * 4 + (q + 1) % 4; ix.push(A, B, A + 4, B, B + 4, A + 4); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(ak, 1)); g.setIndex(ix); g.computeVertexNormals();
    const h = new THREE.Mesh(g, toon({ color: 0x202a38, side: THREE.DoubleSide }, { rim: 0.6, sway: u })); h.castShadow = true; head.add(h);
    solid(new THREE.SphereGeometry(0.114, 20, 16, 0, 7, 0, 1.9), toon({ color: 0x141b25 }, { rim: 0.1 }), head, V3(0, 0.026, 0.008), false).scale.set(0.97, 1.1, 1.02); }
  // шарф: намотка и два хвоста-ткани
  const scarfT = P.scarfTex(), scarfM = toon({ map: scarfT, color: 0xffd8c8, side: THREE.DoubleSide, alphaTest: 0.5 }, { rim: 0.04 }), wrapT = P.scarfTex(); wrapT.wrapS = wrapT.wrapT = THREE.RepeatWrapping; wrapT.repeat.set(5, 0.35); const wrapM = toon({ map: wrapT }, { rim: 0.3 });
  for (const [y, R, t, tilt, k] of [[1.085, 0.125, 0.056, 0.18, 1], [1.13, 0.108, 0.05, -0.12, 4]]) { const g = new THREE.TorusGeometry(R, t, 16, 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), Y = p.getY(i), z = p.getZ(i), a = Math.atan2(Y, x), f = 1 + 0.1 * Math.sin(a * 5 + k + z * 45) + 0.05 * Math.sin(a * 11 + z * 60); const l = Math.hypot(x, Y), nl = R + (l - R) * f; p.setXYZ(i, (x / l) * nl, (Y / l) * nl, z * f); } g.computeVertexNormals(); const m = solid(g, wrapM, body, V3(0, y, 0)); m.rotation.set(Math.PI / 2 + tilt, 0, 0); }

  const cloaks = [];
  const cloakM = toon({ map: P.cloakTex(), side: THREE.DoubleSide, alphaTest: 0.5 }, { rim: 0.4 });
  const cloak = new Cloth(30, 22, (U, v) => {
    const a = (U - 0.5) * 4.1; let rx, rz, y;
    if (v < 0.18) { const t = v / 0.18, s = Math.sin(t * 1.57); rx = 0.1 + 0.162 * s; rz = 0.1 + 0.075 * s; y = 1.1 - 0.105 * (1 - Math.cos(t * 1.57)); }
    else { const t = (v - 0.18) / 0.82; rx = 0.262 + 0.15 * t; rz = 0.175 + 0.25 * t; y = 0.995 - 0.97 * t; const f = 1 + (0.06 + 0.15 * t) * Math.sin(a * 6.5 + 0.6) + 0.07 * t * Math.sin(a * 11 + 1); rx *= f; rz *= f; }
    return [Math.sin(a) * rx, y, Math.cos(a) * rz];
  }, { pinned: (i, j) => j < 4, windK: 0.5, gravity: 8, damp: 0.975, iters: 7, bend: 0.25, material: cloakM, colliders: [[0, 0.5, 0, 0, 0.92, 0, 0.17], [-0.16, 0.96, 0, 0.16, 0.96, 0, 0.09], [-0.75, 0.2, 0, 0.75, 0.2, 0, 0.235], [-0.19, 0.96, 0, -0.27, 0.72, -0.12, 0.075], [0.19, 0.96, 0, 0.27, 0.72, -0.12, 0.075], [0.09, 0.5, 0, 0.16, 0.53, -0.42, 0.105], [-0.09, 0.5, 0, -0.16, 0.53, -0.42, 0.105]] });
  hero.add(cloak.mesh); cloaks.push(cloak);
  const tail = (x0, z0, len, w, seed) => { const c = new Cloth(5, 22, (U, v) => [x0 - v * len * 0.55 + (U - 0.5) * 0.02, 1.12 - v * len * 0.7 + (U - 0.5) * w * 0.35, z0 + v * len * 0.35 + (U - 0.5) * w], { pinned: (i, j) => j === 0, windK: 1.2, gravity: 5.4, damp: 0.984, iters: 7, bend: 0.12, material: scarfM, colliders: [[0, 0.3, 0.05, 0, 0.98, 0.02, 0.27]] }); c.seed = seed; hero.add(c.mesh); cloaks.push(c); };
  tail(-0.07, 0.15, 0.82, 0.13, 0); tail(-0.02, 0.17, 0.6, 0.12, 2);

  // ───── меч
  const sword = new THREE.Group(); sword.position.set(0.78, 0.02, 0.42); sword.rotation.set(0.05, -0.35, 0.1); scene.add(sword);
  { const s = new THREE.Shape(); s.moveTo(-0.05, 0.98); for (const [x, y] of [[-0.052, 0.8], [-0.066, 0.76], [-0.05, 0.7], [-0.056, 0.5], [-0.07, 0.46], [-0.052, 0.4], [-0.055, 0.2], [0, -0.06], [0.055, 0.2], [0.052, 0.34], [0.07, 0.4], [0.054, 0.45], [0.052, 0.66], [0.068, 0.72], [0.05, 0.78], [0.05, 0.98]]) s.lineTo(x, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelThickness: 0.012, bevelSize: 0.014, bevelSegments: 1, curveSegments: 1 }), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.14 + 0.5, p.getY(i)); g.translate(0, 0, -0.003);
    solid(g, toon({ color: 0x3a3b42, emissive: 0xffffff, emissiveMap: P.crackTex() }, { rim: 0.6 }), sword);
    const steel = toon({ color: 0x55565e }, { rim: 0.6 }); const gs = new THREE.Shape(); for (const [i, q] of [[0, [-0.17, 1.0]], [1, [-0.14, 1.045]], [1, [-0.04, 1.03]], [1, [0, 1.055]], [1, [0.04, 1.03]], [1, [0.14, 1.045]], [1, [0.17, 1.0]], [1, [0.13, 1.005]], [1, [0, 0.96]], [1, [-0.13, 1.005]]]) gs[i ? 'lineTo' : 'moveTo'](...q); solid(new THREE.ExtrudeGeometry(gs, { depth: 0.03, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1 }).translate(0, 0, -0.015), steel, sword);
    solid(new THREE.CylinderGeometry(0.017, 0.02, 0.25, 10), leather, sword, V3(0, 1.17, 0)); for (let i = 0; i < 7; i++) { const t = solid(new THREE.TorusGeometry(0.02, 0.005, 6, 14), toon({ color: 0x2a1a12 }), sword, V3(0, 1.07 + i * 0.033, 0), false); t.rotation.set(1.35, 0, 0); } solid(new THREE.OctahedronGeometry(0.034, 1), steel, sword, V3(0, 1.32, 0)); }
  const swGlow = halo(0xff6a1e, 0.75, V3(0, 0.5, 0.05), sword, 0.3);
  solid(rock(0.07, 7), stoneM, scene, V3(0.72, 0.02, 0.5)); solid(rock(0.05, 9), stoneM, scene, V3(0.87, 0.015, 0.47));

  // ───── знамя, вымпелы, фонари
  const pole = V3(-1.02, 0, -1.05), poleM = toon({ map: bark }, { rim: 0.5 });
  limb(scene, pole, V3(-1.0, 3.35, -1.05), 0.042, 0.03, poleM); limb(scene, V3(-1.12, 3.1, -1.0), V3(-0.13, 3.13, -1.0), 0.02, 0.018, poleM); solid(new THREE.ConeGeometry(0.045, 0.2, 6), toon({ color: 0xc99a45 }, { rim: 0.6 }), scene, V3(-1.0, 3.47, -1.05));
  for (let i = 0; i < 4; i++) { const t = solid(new THREE.TorusGeometry(0.036, 0.009, 6, 16), toon({ color: 0xa88c5c }), scene, V3(-1.0, 3.06 + i * 0.022, -1.045), false); t.rotation.x = 1.5; }
  const banner = new Cloth(16, 28, (U, v) => [-0.94 + U * 0.74, 3.105 - v * 1.5, -0.97 + 0.03 * Math.sin(U * 9)], { pinned: (i, j) => j === 0 && i % 3 === 0, windK: 1, gravity: 9, damp: 0.988, iters: 14, bend: 0.5, material: toon({ map: P.bannerTex(), side: THREE.DoubleSide, alphaTest: 0.5 }, { rim: 0.25 }) }); scene.add(banner.mesh);
  const A = V3(-1.0, 3.28, -1.05), B = V3(2.45, 2.75, -2.9), ropePts = 25, ropeG = new THREE.BufferGeometry(), ropeA = new THREE.BufferAttribute(new Float32Array(ropePts * 3), 3); ropeG.setAttribute('position', ropeA);
  const rope = (t, out = V3()) => out.lerpVectors(A, B, t).add(V3(0.03 * Math.sin(u.uT.value * 1.1 + t * 5), -0.62 * 4 * t * (1 - t) + 0.02 * Math.sin(u.uT.value * 1.7 + t * 9), Math.sin(t * Math.PI) * (0.05 * Math.sin(u.uT.value * 0.9) + 0.12 * u.uGust.value)));
  scene.add(new THREE.Line(ropeG, new THREE.LineBasicMaterial({ color: 0x14191c })));
  const pennants = [], cols = [0xc23a1c, 0xd9a441, 0x2f5f86, 0xb8ab90];
  for (let i = 0; i < 9; i++) { const t = 0.07 + i * 0.088; if (i === 3 || i === 6) continue; const o = rope(t), d = rope(t + 0.012).sub(rope(t - 0.012)).normalize(), W = 0.17; const c = new Cloth(5, 8, (U, v) => { const k = (U - 0.5) * W * (1 - v * 0.93); return [o.x + d.x * k, o.y + d.y * k * (1 - v) - v * 0.29, o.z + d.z * k]; }, { pinned: (a, j) => j === 0, windK: 1.1, gravity: 5, damp: 0.98, iters: 5, material: toon({ color: cols[i % 4], side: THREE.DoubleSide }, { rim: 0.25 }) }); c.mesh.castShadow = false; c.t = t; c.d = d; c.W = W; scene.add(c.mesh); pennants.push(c); }
  const lamps = [0.334, 0.598].map((t, i) => { const g = new THREE.Group(), m = toon({ color: 0x3a2c1c }, { rim: 0.5 }); scene.add(g); solid(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 5), m, g, V3(0, -0.06, 0), false); solid(new THREE.ConeGeometry(0.066, 0.06, 6), m, g, V3(0, -0.14, 0)); solid(new THREE.CylinderGeometry(0.05, 0.04, 0.012, 6), m, g, V3(0, -0.285, 0)); for (let k = 0; k < 6; k++) { const a = k * 1.047; solid(new THREE.CylinderGeometry(0.004, 0.004, 0.115, 4), m, g, V3(Math.cos(a) * 0.045, -0.227, Math.sin(a) * 0.045), false); } const f = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.1, 10), new THREE.MeshBasicMaterial({ color: 0xffd483, fog: false })); f.position.y = -0.227; g.add(f); return { g, t, a: 0, v: 0, h: halo(0xffa845, 0.75, V3(0, -0.22, 0.05), g, 0.65), k: i * 3 }; });

  scene.updateMatrixWorld(true);
  scene.traverse(o => { if (o.castShadow && o.isMesh && !cloaks.some(c => c.mesh === o) && o.getWorldPosition(V3()).distanceTo(FIRE) > 1.9) o.castShadow = false; });
  renderer.shadowMap.autoUpdate = false; let frame = 0;

  // ───── время и управление
  let t = 0, acc = 0, gust = 0, boost = 0, yaw = 0, yawT = 0, pitchT = 0, pitch = 0, W = 0, HH = 0; const throws = [];
  const nz = (a) => Math.sin(a) * 0.5 + Math.sin(a * 2.17 + 1.3) * 0.3 + Math.sin(a * 4.31 + 0.7) * 0.2;
  const air = (k, side) => (x, y, z) => { const n = nz(t * 1.5 + x * 1.3 - y * 0.7), g = 0.7 + 0.5 * nz(t * 0.5) + gust * 2.2; return [-(3.6 + 2.4 * n) * g * k * side, (0.8 + n) * g * k * 0.5, (1.3 + 4.2 * nz(t * 2.3 + x * 2.6 + y * 2.2)) * g * k]; };
  const airCloak = air(0.8, 0.6), airScarf = air(1.35, 0.85), airFlag = air(1.15, 0.2), airPen = air(0.9, 0.8);
  let breath = 0;
  const pinCloak = (k, a, pin, o) => { const w = Math.min(1, Math.floor(k / 30) / 3); o[0] = pin[a] * (1 + 0.035 * breath * w); o[1] = pin[a + 1] + 0.011 * breath; o[2] = pin[a + 2] * (1 + 0.06 * breath * w); };
  const pinTail = (k, a, pin, o) => { o[0] = pin[a]; o[1] = pin[a + 1] + 0.011 * breath; o[2] = pin[a + 2]; };
  const DT = 1 / 60;
  function physics() {
    t += DT; breath = Math.sin(t * 1.55) * 0.5 + 0.5; breath = breath * breath * (3 - 2 * breath); gust *= 0.982; u.uT.value = t; u.uGust.value = gust;
    cloak.step(DT, airCloak, pinCloak); cloaks[1].step(DT, airScarf, pinTail); cloaks[2].step(DT, airScarf, pinTail); banner.step(DT, airFlag);
    for (const c of pennants) { const o = rope(c.t); c.step(DT, airPen, (k, a, pin, out) => { const q = (k / 4 - 0.5) * c.W; out[0] = o.x + c.d.x * q; out[1] = o.y + c.d.y * q; out[2] = o.z + c.d.z * q; }); }
    for (const l of lamps) { l.v += (-l.a * 26 - l.v * 0.7 - (1.2 + 1.6 * nz(t * 1.4 + l.k)) * (0.8 + gust * 5)) * DT; l.a += l.v * DT; }
  }
  for (let i = 0; i < 260; i++) physics(); // ткань успевает лечь складками до первого кадра

  function layout() { const w = host.clientWidth, h = host.clientHeight; if (w === W && h === HH) return; W = w; HH = h; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const target = V3(0.0, 1.36, -0.4), tmp = V3();
  // если телефон не тянет — сначала падает чёткость, затем тени
  let slow = 0, level = 0;
  const watch = (ms) => { slow = slow * 0.97 + (ms > 25 ? 1 : 0) * 0.03; if (slow > 0.6 && level < 3) { slow = 0; level++; if (level < 3) { dpr = Math.max(1, dpr * 0.72); renderer.setPixelRatio(dpr); W = 0; } else fireL.castShadow = false; } };

  return {
    canvas: renderer.domElement, renderer,
    look(dx, dy) { yawT = Math.max(-0.3, Math.min(0.3, yawT - dx * 0.0022)); pitchT = Math.max(-0.07, Math.min(0.16, pitchT + dy * 0.0012)); gust = Math.min(1.6, gust + Math.abs(dx) * 0.006); },
    release() { yawT = 0; pitchT = 0; },
    feed(done) { throws.push({ t: 0, done }); },
    get level() { return level; },
    step(ms, auto = false) {
      if (auto) watch(ms);
      layout();
      acc += Math.min(60, ms); let n = 0; while (acc >= 16 && n++ < 3) { acc -= 16.67; physics(); } if (n >= 3) acc = 0;
      const k = ms / 1000; boost *= Math.exp(-k / 1.5); u.uP.value = boost * 1.3 + 0.12 * nz(t * 3);
      yaw += (yawT + 0.035 * Math.sin(t * 0.21) - yaw) * Math.min(1, k * 4); pitch += (pitchT - pitch) * Math.min(1, k * 4);
      const D = 5.75; cam.position.set(Math.sin(yaw) * D, 1.62 + pitch * D + 0.02 * Math.sin(t * 0.33), Math.cos(yaw) * D - 0.4); cam.lookAt(target);
      const fl = 0.88 + 0.12 * nz(t * 9) + 0.07 * nz(t * 21);
      fireL.intensity = 11.5 * fl * (1 + boost * 1.6); fireL.position.set(FIRE.x + 0.035 * nz(t * 7), 0.5 + 0.05 * nz(t * 5 + 3) + boost * 0.15, FIRE.z + 0.03 * nz(t * 8 + 5));
      u.uI.value = 1.15 * fl * (1 + boost * 1.4);
      fGlow.scale.setScalar(2.5 * fl * (1 + boost * 0.7)); fGlow.material.opacity = 0.42 + boost * 0.35; fCore.scale.setScalar(0.95 * fl * (1 + boost));
      wood.emissiveIntensity = 0.7 + 0.35 * nz(t * 2.2) + boost; coals.material.color.setRGB(1.2 * fl + boost, 0.62 * fl + boost * 0.5, 0.36 * fl); swGlow.material.opacity = 0.24 + 0.09 * nz(t * 1.8) + boost * 0.3;
      flames.forEach((f, i) => { f.rotation.y = Math.atan2(cam.position.x - f.position.x, cam.position.z - f.position.z); f.scale.set(1 + boost * 0.35, (0.94 + 0.08 * nz(t * 4 + i * 2)) * (1 + boost * 0.75), 1); f.rotation.z = 0.05 + 0.05 * nz(t * 1.7) + gust * 0.22; });
      body.position.y = 0.011 * breath; head.rotation.set(-0.05 - 0.03 * breath + 0.05 * nz(t * 0.4), 0.16 * nz(t * 0.27) - 0.05, 0.03 * nz(t * 0.33 + 2));
      for (let i = 0; i < ropePts; i++) { rope(i / (ropePts - 1), tmp); ropeA.setXYZ(i, tmp.x, tmp.y, tmp.z); } ropeA.needsUpdate = true;
      for (const l of lamps) { rope(l.t, l.g.position); l.g.rotation.set(l.a * 0.4, 0, l.a); l.h.material.opacity = 0.55 + 0.12 * nz(t * 5 + l.k); }
      dialGlow.material.opacity = 0.45 + 0.05 * nz(t); const d = new Date(); if (d.getMinutes() !== lastMin) { lastMin = d.getMinutes(); dial.draw(d); }
      if (Math.random() < k * (13 + boost * 60)) spark(FIRE.x + (Math.random() - 0.5) * 0.2, 0.25 + Math.random() * 0.3, FIRE.z + (Math.random() - 0.5) * 0.2, (Math.random() - 0.6) * 0.3, 0.5 + Math.random() * 0.8, (Math.random() - 0.5) * 0.3, 1 + Math.random() * 1.7);
      for (let i = throws.length - 1; i >= 0; i--) { const o = throws[i]; o.t += k / 0.75; const q = Math.min(1, o.t), x = 0.05 + (FIRE.x - 0.05) * q, y = 0.35 + 1.5 * q * (1 - q) * 2 + 0.1 * q, z = 2.6 + (FIRE.z - 2.6) * q; for (let j = 0; j < 3; j++) spark(x + (Math.random() - 0.5) * 0.04, y + (Math.random() - 0.5) * 0.04, z, (Math.random() - 0.5) * 0.2, -0.1, 0, 0.45); if (q >= 1) { throws.splice(i, 1); boost = 1; gust = Math.min(1.4, gust + 0.5); for (let j = 0; j < 75; j++) { const a = Math.random() * 6.28, v = Math.random() * 0.9; spark(FIRE.x, 0.35, FIRE.z, Math.cos(a) * v, 1.1 + Math.random() * 2, Math.sin(a) * v, 0.8 + Math.random() * 1.4); } o.done?.(); } }
      for (let i = 0; i < NS; i++) { if (sp.l[i] <= 0) { sp.p[i * 3 + 1] = -99; continue; } sp.l[i] -= k; const a = i * 3, q = Math.max(0, sp.l[i] / sp.m[i]); sp.v[a] += (nz(t * 3 + i) * 0.9 - 0.28 - gust) * k; sp.v[a + 1] -= 0.22 * k; sp.v[a + 2] += nz(t * 2.6 + i * 2) * 0.7 * k; sp.p[a] += sp.v[a] * k; sp.p[a + 1] += sp.v[a + 1] * k; sp.p[a + 2] += sp.v[a + 2] * k; sc.setXYZ(i, 1.5 * q, 0.72 * q * q + 0.1 * q, 0.22 * q * q * q); }
      sg.attributes.position.needsUpdate = true; sc.needsUpdate = true;
      for (const f of flies) { f.s.position.set(f.a.x + 0.3 * nz(t * 0.35 + f.k), f.a.y + 0.2 * nz(t * 0.42 + f.k * 2), f.a.z + 0.25 * nz(t * 0.3 + f.k * 3)); f.s.material.opacity = Math.max(0, 0.75 * Math.sin(t * 1.4 + f.k * 4)); }
      if (frame++ % 2 === 0) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, cam);
    },
    get time() { return t; },
  };
}

// Бой: замах → рывок → стоп-кадр → отдача. Враг бьёт в ответ, удар можно отбить.
import { Container, Graphics, Sprite } from 'pixi.js';
import { Actor } from '../engine/actor.js';
import { Particles, slash, impact, wave, popText, dissolveFilter } from '../engine/fx.js';
import { coverBg, H } from '../engine/world.js';
import { ease } from '../engine/tween.js';
import { audio } from '../engine/audio.js';
import { HERO, ENEMIES } from '../content/actors.js';

export const PERFECT = 130, GOOD = 300; // окно отражения, мс до удара

export function battleScene(world, { enemyId, onState, power }) {
  const { root, textures: T, fxTex, tl, uiTl, cam } = world;
  const def = ENEMIES[enemyId];
  const bg = root.addChild(new Sprite(T.bg_forest));
  const rays = [0, 1, 2].map(i => { const s = root.addChild(new Sprite(fxTex.ray)); s.anchor.set(0.5, 0); s.blendMode = 'add'; s.tint = 0x9fe8f0; s.rotation = 0.34 + i * 0.1; s.i = i; return s; });
  const fogBack = [0, 1, 2].map(() => { const s = root.addChild(new Sprite(fxTex.fog)); s.anchor.set(0.5); s.tint = 0x8fd6d8; s.alpha = 0.6; return s; });
  const dark = root.addChild(new Graphics()); dark.alpha = 0;
  const ghosts = root.addChild(new Container());
  const mkShadow = () => { const s = root.addChild(new Sprite(fxTex.glow)); s.anchor.set(0.5); s.tint = 0x010406; s.alpha = 0.9; return s; };
  const eShadow = mkShadow(), hShadow = mkShadow();
  const foe = root.addChild(new Actor({ ...def, float: def.float }, T));
  const hero = root.addChild(new Actor(HERO, T));
  const fogFront = [0, 1].map(() => { const s = root.addChild(new Sprite(fxTex.fog)); s.anchor.set(0.5); s.tint = 0x7fb8c0; s.alpha = 0.42; return s; });
  const parts = root.addChild(new Particles(fxTex));
  const fx = root.addChild(new Container());
  const ring = root.addChild(new Graphics());
  foe.warmTint = 0x7ffff0;

  const S = { phase: 'intro', hp: 100, foeHp: def.hp, power: power ?? 100, combo: 0 };
  const home = {}, den = {};
  let t = 0, acc = 0, parryAt = null, hitAt = null, dead = false, hits = 0;
  const emit = (extra = {}) => onState({ ...S, hpMax: 100, foeMax: def.hp, name: def.name, sub: def.sub, boss: !!def.boss, ...extra });
  const body = a => [a.x + a.rig.x, a.y - (a === hero ? 165 : def.height * 0.56)];
  const zoom = (z, x, y, ms, e = ease.out) => uiTl.to(cam, { zoom: z, x, y }, ms, e);
  const alive = () => !dead;

  function damageFoe(n, crit) {
    S.foeHp = Math.max(0, S.foeHp - n);
    const [x, y] = body(foe);
    const k = crit ? 0 : hits++ % 4;
    popText(fx, tl, String(n), x + [10, -46, 52, -8][k], y - 60 - [0, 34, 16, 66][k] - (crit ? 20 : 0), { size: crit ? 58 : 42, fill: crit ? 0xffd36a : 0xfff0d8 });
    foe.flash = 1; uiTl.to(foe, { flash: 0 }, 190);
    emit();
  }

  async function recoil(a, dx, ms = 130) {
    await tl.to(a.rig, { x: dx, rotation: dx * 0.0028 }, ms * 0.45, ease.out);
    await tl.to(a.rig, { x: 0, rotation: 0 }, ms * 2.2, ease.outBack);
  }

  async function dash(a, to, ms, tint) {
    const from = { x: a.x, y: a.y }; let last = 0;
    a.rig.scale.set(1.1, 0.95);
    await tl.run(ms, p => {
      const q = ease.outExpo(p); a.x = from.x + (to.x - from.x) * q; a.y = from.y + (to.y - from.y) * q;
      if (p - last > 0.17) { last = p; a.ghost(ghosts, tl, tint); }
    });
    a.rig.scale.set(1);
  }

  async function strike() {
    if (S.phase !== 'player') return;
    S.phase = 'busy'; emit();
    const v = S.combo++ % 2, reach = { x: foe.x - (def.boss ? 122 : 108), y: foe.y + 34 };
    // замах: присел, отвёл меч
    hero.setPose('guard'); hero.wind = 1.6;
    tl.to(hero.rig, { x: -20, rotation: -0.07 }, 170, ease.out);
    hero.rig.scale.set(1.04, 0.95); tl.to(hero.rig.scale, { x: 0.97, y: 1.03 }, 170);
    zoom(1.06, 16, 10, 220);
    await tl.wait(180); if (!alive()) return;
    audio.swing(); hero.setPose('attack'); hero.rig.x = 0; hero.rig.rotation = v ? 0.03 : -0.03;
    parts.sparks(hero.x - 30, hero.y - 6, 8, { tint: 0x9fc6c4, dir: Math.PI, spread: 0.5, speed: 220, g: 300, size: 5 });
    await dash(hero, reach, 130, 0xff6a2a); if (!alive()) return;
    const [x, y] = body(foe);
    slash(fx, tl, { x: x - 6, y, r: 118, rot: v ? 0.5 : -0.5, from: v ? 1.9 : -2.3, to: v ? -1.3 : 1, squash: 0.62, ms: 280 });
    impact(fx, tl, fxTex, x, y); parts.sparks(x, y, 26, { dir: v ? -0.7 : 0.5, spread: 0.9 });
    parts.sparks(x, y, 12, { tint: 0x7ffff0, dir: 0, spread: 1.4, speed: 260 });
    audio.hit(); world.shake(9); tl.hitStop(75); damageFoe(34 + Math.round(Math.random() * 10), false);
    S.power = Math.min(100, S.power + 20);
    recoil(foe, 24);
    await tl.wait(170); if (!alive()) return;
    await goHome();
    next();
  }

  async function goHome() {
    zoom(1, 0, 0, 380, ease.inOut);
    hero.setPose('guard'); hero.rig.rotation = 0;
    await tl.to(hero, { x: home.x, y: home.y }, 250, ease.inOut);
    hero.setPose('idle'); hero.wind = 1; hero.rig.scale.set(1, 0.96); tl.to(hero.rig.scale, { y: 1 }, 220, ease.outBack);
  }

  async function ultimate() {
    if (S.phase !== 'player' || S.power < 100) return;
    S.phase = 'busy'; S.power = 0; emit({ cast: true });
    audio.charge(); hero.setPose('guard'); hero.wind = 2.4;
    tl.to(dark, { alpha: 0.72 }, 260); tl.to(hero, { warm: 0.75 }, 700, ease.in);
    zoom(1.28, home.x - world.W / 2 + 40, 130, 620, ease.inOut);
    await tl.run(760, () => {
      const a = Math.random() * 6.28, r = 90 + Math.random() * 90, x = hero.x + 20 + Math.cos(a) * r, y = hero.y - 150 + Math.sin(a) * r;
      parts.add({ x, y, vx: -Math.cos(a) * r * 2.4, vy: -Math.sin(a) * r * 2.4, size: 9, life: 380, tint: 0xffa24a, stretch: 0.01 });
      world.shake(2.5);
    });
    if (!alive()) return;
    zoom(1.12, foe.x - world.W / 2 - 30, 40, 150);
    hero.setPose('attack');
    // серия проходов сквозь врага
    const [x, y] = body(foe), cuts = [[-0.6, -2.3, 1], [0.7, 1.9, -1.3], [0.05, -2.4, 0.9], [1.5, -2.2, 0.8]];
    for (let i = 0; i < cuts.length; i++) {
      const [rot, from, to] = cuts[i], side = i % 2 ? -1 : 1;
      hero.rig.scale.x = side;
      audio.swing(); await dash(hero, { x: foe.x + side * -96, y: foe.y + 30 - i * 14 }, 80, 0xffb060); if (!alive()) return;
      slash(fx, tl, { x, y, r: 118 + i * 12, rot, from, to, squash: 0.5, width: 38, ms: 320 });
      parts.sparks(x, y, 16, { speed: 520 }); audio.hit(); world.shake(8); tl.hitStop(38);
      damageFoe(24 + Math.round(Math.random() * 8), false); foe.rig.x = side * 10; await tl.wait(46);
    }
    hero.rig.scale.set(1); hero.setPose('guard'); await dash(hero, { x: foe.x - 118, y: foe.y + 40 }, 90, 0xffb060);
    await tl.wait(210); if (!alive()) return;
    hero.setPose('attack'); audio.heavy(); audio.parry();
    slash(fx, tl, { x, y, r: 160, rot: -0.35, from: -2.7, to: 1.3, squash: 0.62, width: 62, ms: 520 });
    impact(fx, tl, fxTex, x, y, { size: 460, ms: 380 }); wave(fx, tl, x, y, { r: 250, ms: 620 }); wave(fx, tl, foe.x, foe.y, { r: 220, ms: 700, squash: 0.25 });
    parts.sparks(x, y, 90, { speed: 820, size: 10 });
    world.shake(24); tl.hitStop(150); zoom(1.02, 0, 0, 900); damageFoe(118 + Math.round(Math.random() * 20), true); recoil(foe, 46, 200);
    tl.to(dark, { alpha: 0 }, 700); tl.to(hero, { warm: 0 }, 600);
    await tl.wait(520); if (!alive()) return;
    await goHome(); next();
  }

  // Удар врага: круг сжимается к моменту касания
  async function enemyTurn() {
    S.phase = 'enemy'; parryAt = null; emit();
    await tl.wait(380); if (!alive()) return;
    const ms = def.windup; hitAt = null; audio.windup();
    S.phase = 'parry'; emit();
    tl.to(foe.rig, { x: 26, rotation: 0.09 }, ms * 0.7, ease.out); tl.to(foe, { warm: 0.55 }, ms * 0.8, ease.in);
    zoom(1.05, -12, 26, ms);
    const start = { t: 0 }; let went = false;
    await tl.run(ms, p => {
      start.t = p; hitAt = ms * (1 - p);
      const [x, y] = [hero.x + 8, hero.y - 160], r = 34 + 120 * (1 - p), hot = hitAt < PERFECT;
      ring.clear(); ring.circle(x, y, 34).stroke({ width: 3, color: 0xffe2b0, alpha: 0.75 });
      ring.circle(x, y, r).stroke({ width: hot ? 8 : 5, color: hot ? 0xffd36a : hitAt < GOOD ? 0xff9a4a : 0x8ff5ea, alpha: 0.95 });
      if (!went && hitAt < 190) { went = true; dash(foe, { x: hero.x + (def.boss ? 150 : 128), y: hero.y - 26 }, 190, 0x5fe8dc); audio.swing(); }
    });
    ring.clear(); if (!alive()) return;
    const [x, y] = [hero.x + 40, hero.y - 150];
    foe.warm = 0; foe.rig.x = 0; foe.rig.rotation = -0.05;
    slash(fx, tl, { x, y, r: 112, rot: 2.7, from: -2.2, to: 1, squash: 0.55, ms: 260, color: 0x2fd8cc, core: 0xe8fffb });
    const q = parryAt == null ? 'miss' : parryAt < PERFECT ? 'perfect' : 'good';
    if (q === 'perfect') {
      hero.setPose('guard'); hero.wind = 2; hero.flash = 0.6; uiTl.to(hero, { flash: 0 }, 220);
      audio.parry(); tl.hitStop(120); tl.slow(0.35, 420); world.shake(12);
      zoom(1.2, hero.x - world.W / 2 + 40, 90, 120);
      impact(fx, tl, fxTex, x + 20, y, { size: 330, tint: 0xfff0c0, ms: 320 }); wave(fx, tl, x + 20, y, { r: 170 }); parts.sparks(x + 20, y, 60, { tint: 0xffd98a, speed: 700, dir: 0, spread: 1.6 });
      popText(fx, tl, 'Отбито!', world.W / 2, y - 130, { size: 46, fill: 0xffd36a });
      S.power = Math.min(100, S.power + 45); emit();
      recoil(foe, 60, 240); await tl.wait(200); damageFoe(26, false);
    } else {
      const dmg = q === 'good' ? Math.round(def.dmg * 0.35) : def.dmg;
      S.hp = Math.max(0, S.hp - dmg);
      if (q === 'good') { hero.setPose('guard'); audio.block(); world.shake(6); tl.hitStop(50); parts.sparks(x, y, 18, { speed: 360 }); popText(fx, tl, 'Блок −' + dmg, hero.x + 40, y - 90, { size: 32, fill: 0xd6e6e4 }); recoil(hero, -18); }
      else { audio.hurt(); world.shake(16); tl.hitStop(90); hero.flash = 1; uiTl.to(hero, { flash: 0 }, 260); parts.sparks(x - 20, y, 30, { tint: 0x7ffff0, dir: Math.PI, spread: 1 }); popText(fx, tl, '−' + dmg, hero.x + 40, y - 90, { size: 46, fill: 0xff6a55 }); recoil(hero, -46, 180); }
      emit({ hurt: q === 'miss' });
    }
    await tl.wait(330); if (!alive()) return;
    zoom(1, 0, 0, 400, ease.inOut); foe.rig.rotation = 0;
    await tl.to(foe, { x: den.x, y: den.y }, 330, ease.inOut);
    hero.setPose('idle'); hero.wind = 1;
    if (S.hp <= 0) { S.hp = 40; popText(fx, tl, 'Второе дыхание', world.W / 2, H * 0.42, { size: 38, fill: 0xffa24a }); wave(fx, tl, hero.x, hero.y - 150, { r: 200 }); audio.charge(); parts.sparks(hero.x, hero.y - 120, 50, { dir: -Math.PI / 2 }); await tl.wait(500); }
    if (S.foeHp <= 0) return die();
    S.phase = 'player'; emit();
  }

  async function die() {
    S.phase = 'won'; emit(); audio.death();
    const f = dissolveFilter(); foe.filters = [f]; tl.slow(0.6, 600);
    await tl.run(1300, p => {
      f.resources.u.uniforms.uP = p;
      const y = foe.y - def.height * (1 - p) * 0.95;
      for (let i = 0; i < 2; i++) parts.add({ x: foe.x + (Math.random() - 0.5) * def.height * 0.75, y: y + Math.random() * 40, vy: -40 - Math.random() * 90, wob: 50, size: 4 + Math.random() * 7, life: 900, tint: Math.random() < 0.5 ? 0x8ff5ea : 0xffa24a });
      eShadow.alpha = 0.9 * (1 - p);
    });
    foe.visible = false; emit({ done: true });
  }

  function next() { if (S.foeHp <= 0) die(); else enemyTurn(); }

  (async () => {
    const f = dissolveFilter(); foe.filters = [f]; f.resources.u.uniforms.uP = 1; foe.flash = 0; emit();
    await tl.wait(250);
    if (def.boss) { audio.heavy(); world.shake(14); zoom(1.18, 40, -30, 10); zoom(1, 0, 0, 1500, ease.inOut); }
    await tl.run(def.boss ? 1500 : 850, p => { f.resources.u.uniforms.uP = 1 - p; });
    foe.filters = []; if (!alive()) return;
    S.phase = 'player'; emit();
  })();

  return {
    state: S, strike, ultimate,
    parry() { if (S.phase === 'parry' && parryAt == null && hitAt != null && hitAt < GOOD + 260) { parryAt = hitAt; if (parryAt > GOOD) { parryAt = null; S.phase = 'late'; emit({ early: true }); } else hero.setPose('guard'); } },
    layout() {
      const m = coverBg(bg, world.W, 0.5, 1.08);
      dark.clear().rect(-300, -300, world.W + 600, H + 600).fill(0x04070a);
      Object.assign(home, { x: world.W * 0.285, y: H * 0.835 }); Object.assign(den, { x: world.W * (def.boss ? 0.66 : 0.69), y: H * 0.71 });
      if (S.phase === 'intro' || S.phase === 'player') { hero.position.set(home.x, home.y); foe.position.set(den.x, den.y); }
      rays.forEach((r, i) => { r.position.set(...m.at(0.55 + i * 0.1, 0.02)); r.scale.set(0.7 + i * 0.25, 1.15); });
      fogBack.forEach((f, i) => { f.y = H * (0.56 + i * 0.05); f.scale.set(1.5, 0.7); }); fogFront.forEach((f, i) => { f.y = H * (0.86 + i * 0.06); f.scale.set(1.9, 0.8); });
    },
    update(dt, real) {
      t += dt / 1000;
      hero.update(dt); foe.update(dt);
      hShadow.position.set(hero.x + 10, hero.y); hShadow.scale.set(0.95, 0.13);
      eShadow.position.set(foe.x, foe.y + 2); eShadow.scale.set(def.height / 270, 0.17);
      rays.forEach(r => { r.alpha = 0.2 + 0.1 * Math.sin(t * 0.7 + r.i * 2); });
      const w = world.W + 760;
      fogBack.forEach((f, i) => { f.x = ((t * (12 + i * 6) + i * 380) % w) - 380; }); fogFront.forEach((f, i) => { f.x = w - 380 - ((t * (20 + i * 9) + i * 500) % w); });
      for (acc += dt; acc > 170; acc -= 170) parts.add({ x: Math.random() * world.W, y: H * (0.4 + Math.random() * 0.55), vy: -14 - Math.random() * 20, vx: 6, wob: 26, size: 3 + Math.random() * 4, life: 3000, tint: Math.random() < 0.5 ? 0xffa24a : 0x8ff5ea, fadeIn: 0.3, alpha: 0.8 });
      parts.update(dt);
    },
    destroy() { dead = true; },
  };
}

// Лагерь: герой у костра. Огонь на фоне — кусок самой картины, который колышет сетка.
import { Container, MeshPlane, Rectangle, Sprite, Texture } from 'pixi.js';
import { Actor } from '../engine/actor.js';
import { Particles } from '../engine/fx.js';
import { coverBg, H } from '../engine/world.js';
import { HERO_SIT } from '../content/actors.js';
import { audio } from '../engine/audio.js';

// живой прямоугольник фона: края закреплены, середина двигается
function livePatch(tex, [u0, v0, u1, v1], n, move) {
  const f = new Rectangle(Math.round(u0 * tex.width), Math.round(v0 * tex.height), Math.round((u1 - u0) * tex.width), Math.round((v1 - v0) * tex.height));
  const m = new MeshPlane({ texture: new Texture({ source: tex.source, frame: f }), verticesX: n, verticesY: n });
  const buf = m.geometry.getBuffer('aPosition'), rest = Float32Array.from(buf.data);
  return { m, u0, v0, update(t) {
    for (let i = 0; i < rest.length; i += 2) {
      const u = rest[i] / f.width, v = rest[i + 1] / f.height;
      const edge = Math.min(1, 5 * Math.min(u, 1 - u, v, 1 - v));
      const [dx, dy] = move(u, v, t);
      buf.data[i] = rest[i] + dx * edge; buf.data[i + 1] = rest[i + 1] + dy * edge;
    }
    buf.update();
  } };
}

export function campScene(world) {
  const { root, textures: T, fxTex } = world;
  const bg = root.addChild(new Sprite(T.bg_camp));
  const patches = [
    livePatch(T.bg_camp, [0.565, 0.6, 0.69, 0.735], 14, (u, v, t) => { const k = (1 - v) * 1.1; return [Math.sin(t * 7 + v * 9) * 7 * k + Math.sin(t * 13 + v * 16) * 3 * k, Math.sin(t * 9 + u * 7) * 9 * k]; }),
    livePatch(T.bg_camp, [0.31, 0.12, 0.42, 0.44], 10, (u, v, t) => [Math.sin(t * 1.5 + v * 5) * 6 * v, 0]),
    livePatch(T.bg_camp, [0.62, 0.56, 1, 0.68], 12, (u, v, t) => [0, Math.sin(t * 1.6 + v * 30 + u * 6) * 2.2]),
  ];
  patches.forEach(p => root.addChild(p.m));
  const back = root.addChild(new Container());
  const fogs = [0, 1, 2].map(i => { const s = back.addChild(new Sprite(fxTex.fog)); s.anchor.set(0.5); s.tint = 0x9fe0dc; s.alpha = 0.5; s.scale.set(1.5, 0.8); s.base = i; return s; });
  const pool = root.addChild(new Sprite(fxTex.glow)); pool.anchor.set(0.5); pool.blendMode = 'add'; pool.tint = 0xff7a28;
  const glow = root.addChild(new Sprite(fxTex.glow)); glow.anchor.set(0.5); glow.blendMode = 'add'; glow.tint = 0xffa04a;
  const lamp = root.addChild(new Sprite(fxTex.glow)); lamp.anchor.set(0.5); lamp.blendMode = 'add'; lamp.tint = 0xffb45a;
  const moon = root.addChild(new Sprite(fxTex.glow)); moon.anchor.set(0.5); moon.blendMode = 'add'; moon.tint = 0xb8fff2;
  const fireP = root.addChild(new Particles(fxTex));
  const shadow = root.addChild(new Sprite(fxTex.glow)); shadow.anchor.set(0.5); shadow.tint = 0x020608; shadow.alpha = 0.85;
  const hero = root.addChild(new Actor(HERO_SIT, T));
  const front = root.addChild(new Particles(fxTex));
  let map, fire = [0, 0], S = 1, boost = 0, acc = 0, emb = 0, t = 0;
  audio.fire(true);

  return {
    layout() {
      map = coverBg(bg, world.W, 0.55);
      S = map.s;
      patches.forEach(p => { p.m.scale.set(S); p.m.position.set(...map.at(p.u0, p.v0)); });
      fire = map.at(0.627, 0.715);
      glow.position.set(...fire); pool.position.set(fire[0], fire[1] + 40);
      lamp.position.set(...map.at(0.103, 0.53)); moon.position.set(...map.at(0.86, 0.165));
      hero.position.set(world.W * 0.27, H * 0.835); shadow.position.set(hero.x, hero.y - 6); shadow.scale.set(1.25, 0.24);
      fogs.forEach((f, i) => { f.y = map.at(0, 0.5 + i * 0.035)[1]; });
    },
    // дело сделано → искра летит в костёр, пламя вспыхивает
    feed() {
      const o = { p: 0 }, x0 = world.W * 0.5, y0 = H * 0.98;
      world.tl.run(620, p => {
        const q = p * p, x = x0 + (fire[0] - x0) * q + Math.sin(p * Math.PI) * 90, y = y0 + (fire[1] - y0) * q;
        for (let i = 0; i < 2; i++) front.add({ x, y, size: 26 - 8 * p, grow: -20, life: 340, tint: i ? 0xffe2a0 : 0xff7a28, vx: (Math.random() - 0.5) * 40, vy: 20, fadeIn: 0.01 });
      }).then(() => {
        boost = 1; world.shake(5); audio.heavy();
        fireP.sparks(fire[0], fire[1] - 20, 46, { dir: -Math.PI / 2, spread: 0.9, speed: 520, g: 240 });
      });
      return o;
    },
    update(dt) {
      t += dt / 1000; boost *= Math.exp(-dt / 1500);
      patches.forEach(p => p.update(t));
      const fl = 0.86 + 0.09 * Math.sin(t * 11) + 0.07 * Math.sin(t * 17.3 + 1) + 0.04 * Math.sin(t * 29);
      glow.scale.set((0.95 + boost * 1.5) * fl); glow.alpha = 0.62;
      pool.scale.set((1.9 + boost * 1.6) * fl, (0.55 + boost * 0.4) * fl); pool.alpha = 0.42;
      lamp.scale.set(0.42 * (0.9 + 0.1 * Math.sin(t * 6))); lamp.alpha = 0.5;
      moon.scale.set(0.8 + 0.04 * Math.sin(t * 0.8)); moon.alpha = 0.4;
      hero.warm = 0.1 + 0.09 * (fl - 0.7) + boost * 0.5; hero.wind = 0.8 + 0.3 * Math.sin(t * 0.6); hero.update(dt);
      fogs.forEach((f, i) => { const w = world.W + 700; f.x = ((t * (9 + i * 5) + i * 420) % w) - 350; });
      for (acc += dt; acc > 34; acc -= 34) {
        const k = 1 + boost * 1.4;
        fireP.add({ x: fire[0] + (Math.random() - 0.5) * 26 * k, y: fire[1] - 6, vy: -70 - 70 * Math.random() * k, vx: 0, wob: 26, size: 26 * k, grow: -22, life: 420 + 260 * Math.random(), tint: Math.random() < 0.4 ? 0xffd27a : 0xff6a1e, alpha: 0.5, sy: 1.5 });
        if (Math.random() < 0.16 * k) front.add({ x: fire[0] + (Math.random() - 0.5) * 20, y: fire[1] - 24, vy: -60 - 80 * Math.random(), vx: 10, wob: 46, size: 4 + Math.random() * 4, life: 1700 + 1600 * Math.random(), tint: 0xffa24a });
      }
      for (emb += dt; emb > 420; emb -= 420) front.add({ x: Math.random() * world.W, y: H * (0.35 + Math.random() * 0.5), vy: -6, vx: 5, wob: 18, size: 5, life: 4200, tint: 0x9ff5e4, alpha: 0.7, fadeIn: 0.4 });
      fireP.update(dt); front.update(dt);
    },
    destroy() { audio.fire(false); },
  };
}

// Частицы и эффекты. Все текстуры рисуются кодом один раз при старте.
import { Container, Graphics, Sprite, Text, Texture, Filter, GlProgram, defaultFilterVert } from 'pixi.js';
import { ease } from './tween.js';

const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return Texture.from(c);
};

export function makeTextures() {
  return {
    dot: canvasTex(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, '#fff'); r.addColorStop(0.25, 'rgba(255,255,255,.75)'); r.addColorStop(0.6, 'rgba(255,255,255,.14)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    }),
    glow: canvasTex(256, 256, (g) => {
      const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.35, 'rgba(255,255,255,.32)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    }),
    fog: canvasTex(512, 256, (g) => {
      for (let i = 0; i < 26; i++) {
        const x = 90 + Math.random() * 332, y = 90 + Math.random() * 76, s = 40 + Math.random() * 60;
        const r = g.createRadialGradient(x, y, 0, x, y, s);
        r.addColorStop(0, 'rgba(255,255,255,.11)'); r.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = r; g.fillRect(0, 0, 512, 256);
      }
    }),
    burst: canvasTex(256, 256, (g) => {
      g.translate(128, 128); g.fillStyle = '#fff';
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.09, l = i % 2 ? 122 : 70 + (i * 37 % 30), w = i % 2 ? 0.055 : 0.1;
        g.beginPath(); g.moveTo(Math.cos(a - w) * 22, Math.sin(a - w) * 22); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + w) * 22, Math.sin(a + w) * 22); g.fill();
      }
      const r = g.createRadialGradient(0, 0, 0, 0, 0, 46); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(-128, -128, 256, 256);
    }),
    ray: canvasTex(128, 512, (g) => {
      const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = v; g.fillRect(0, 0, 128, 512);
      g.globalCompositeOperation = 'destination-in';
      const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, '#000'); h.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = h; g.fillRect(0, 0, 128, 512);
    }),
  };
}

export class Particles extends Container {
  constructor(tex) { super(); this.tex = tex; this.live = []; this.pool = []; }

  add(o) {
    if (this.live.length > 260) return;
    const s = this.pool.pop() || this.addChild(new Sprite());
    s.texture = this.tex[o.tex || 'dot']; s.anchor.set(0.5); s.visible = true;
    s.blendMode = o.blend || 'add'; s.tint = o.tint ?? 0xff8a3a; s.rotation = o.rot || 0;
    this.live.push(Object.assign({ s, x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, size: 6, grow: 0, life: 800, t: 0, alpha: 1, fadeIn: 0.1, wob: 0, ph: Math.random() * 6, stretch: 0, spin: 0 }, o));
  }

  update(dt) {
    const k = dt / 1000;
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i], s = p.s;
      p.t += dt;
      const q = p.t / p.life;
      if (q >= 1) { s.visible = false; this.pool.push(s); this.live.splice(i, 1); continue; }
      p.vy += p.g * k; const f = Math.exp(-p.drag * k); p.vx *= f; p.vy *= f;
      p.x += (p.vx + Math.sin(p.t / 260 + p.ph) * p.wob) * k; p.y += p.vy * k;
      const size = Math.max(0.1, p.size + p.grow * q), base = size / s.texture.width;
      s.position.set(p.x, p.y);
      if (p.stretch) { const v = Math.hypot(p.vx, p.vy); s.rotation = Math.atan2(p.vy, p.vx); s.scale.set(base * (1 + v * p.stretch), base * 0.7); }
      else { s.scale.set(base * (p.sx || 1), base * (p.sy || 1)); s.rotation += p.spin * k; }
      s.alpha = p.alpha * Math.min(1, q / p.fadeIn) * (1 - Math.max(0, (q - 0.4) / 0.6));
    }
  }

  sparks(x, y, n, { tint = 0xffa040, speed = 420, dir = 0, spread = Math.PI, size = 7, g = 700 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = dir + (Math.random() - 0.5) * 2 * spread, v = speed * (0.25 + Math.random() * 0.9);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, drag: 2.2, size: size * (0.5 + Math.random()), life: 260 + Math.random() * 520, tint: Math.random() < 0.3 ? 0xfff0c0 : tint, stretch: 0.012, fadeIn: 0.01 });
    }
  }
}

// Серп удара: голова пролетает дугу, хвост догоняет
export function slash(layer, tl, { x, y, r = 120, from = -2.2, to = 0.9, rot = 0, squash = 0.55, width = 34, ms = 260, color = 0xff6a1e, core = 0xfff2cc }) {
  const g = layer.addChild(new Graphics());
  g.position.set(x, y); g.rotation = rot; g.scale.set(1, squash); g.blendMode = 'add';
  const shape = (a, b, w, off) => {
    const pts = [], n = 22;
    for (let i = 0; i <= n; i++) { const s = i / n, t = a + (b - a) * s; const rr = r + off + w * Math.sin(Math.PI * s ** 1.6) * 0.5; pts.push(Math.cos(t) * rr, Math.sin(t) * rr); }
    for (let i = n; i >= 0; i--) { const s = i / n, t = a + (b - a) * s; const rr = r + off - w * Math.sin(Math.PI * s ** 1.6) * 0.5; pts.push(Math.cos(t) * rr, Math.sin(t) * rr); }
    return pts;
  };
  tl.run(ms, p => {
    const head = ease.out(Math.min(1, p * 1.7)), tail = ease.inOut(Math.max(0, p * 1.35 - 0.35));
    const a = from + (to - from) * tail, b = from + (to - from) * head;
    g.clear();
    if (Math.abs(b - a) < 0.02) return;
    g.poly(shape(a, b, width * 1.7, 0)).fill({ color, alpha: 0.35 });
    g.poly(shape(a, b, width, 2)).fill({ color, alpha: 0.8 });
    g.poly(shape(a, b, width * 0.42, 7)).fill({ color: core, alpha: 1 });
    g.alpha = 1 - ease.in(p);
  }).then(() => g.destroy());
}

export function impact(layer, tl, tex, x, y, { size = 190, tint = 0xffd9a0, ms = 220 } = {}) {
  const s = layer.addChild(new Sprite(tex.burst));
  s.anchor.set(0.5); s.position.set(x, y); s.rotation = Math.random() * 6; s.tint = tint; s.blendMode = 'add';
  const k = size / 256; s.scale.set(k * 0.35);
  tl.run(ms, p => { s.scale.set(k * (0.35 + 0.65 * ease.outExpo(p))); s.alpha = 1 - ease.in(p); }).then(() => s.destroy());
}

export function wave(layer, tl, x, y, { r = 130, color = 0xffb060, ms = 420, squash = 1 } = {}) {
  const g = layer.addChild(new Graphics()); g.position.set(x, y); g.scale.set(1, squash); g.blendMode = 'add';
  tl.run(ms, p => { g.clear(); g.circle(0, 0, r * ease.out(p)).stroke({ width: 14 * (1 - p) + 0.5, color, alpha: 0.8 * (1 - p) }); }).then(() => g.destroy());
}

export function popText(layer, tl, str, x, y, { size = 40, fill = 0xffe9c4, stroke = 0x2a0d05 } = {}) {
  const t = layer.addChild(new Text({ text: str, style: { fontFamily: 'Alegreya SC', fontWeight: '800', fontSize: size, fill, stroke: { color: stroke, width: size * 0.16, join: 'round' } }, resolution: 2 }));
  t.anchor.set(0.5); t.position.set(x, y); t.scale.set(0.3);
  const dx = (Math.random() - 0.5) * 30;
  tl.run(900, p => {
    t.scale.set(p < 0.16 ? 0.3 + (p / 0.16) * 0.95 : 1.25 - Math.min(1, (p - 0.16) / 0.1) * 0.25);
    t.position.set(x + dx * p, y - 62 * ease.out(p)); t.alpha = p > 0.65 ? 1 - (p - 0.65) / 0.35 : 1;
  }).then(() => t.destroy());
}

// Растворение в пепел (и появление из тумана — задом наперёд)
export function dissolveFilter(edge = [0.55, 1, 0.92]) {
  const f = new Filter({
    glProgram: GlProgram.from({
      name: 'dissolve',
      vertex: defaultFilterVert,
      fragment: `in vec2 vTextureCoord; out vec4 finalColor; uniform sampler2D uTexture; uniform float uP; uniform vec3 uEdge;
        float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){vec4 c=texture(uTexture,vTextureCoord);vec2 q=vTextureCoord;
          float m=n(q*14.)*.5+n(q*34.)*.3+n(q*80.)*.2; m=m*.75+(q.y)*.25;
          float p=uP*1.15-.08; float a=smoothstep(p-.015,p+.015,m); float e=(1.-smoothstep(p,p+.09,m))*a*step(.001,uP);
          finalColor=vec4(c.rgb*a+uEdge*e*c.a*1.5,c.a*a);}`,
    }),
    resources: { u: { uP: { value: 0, type: 'f32' }, uEdge: { value: new Float32Array(edge), type: 'vec3<f32>' } } },
  });
  f.padding = 10;
  return f;
}

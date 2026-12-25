// Живой персонаж из одной картинки: сетка вершин дышит и развевает ткань, позы переключаются.
import { Container, MeshPlane, Sprite } from 'pixi.js';

const N = 18; // вершин по стороне
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export class Actor extends Container {
  /**
   * def: { height, poses: { name: { tex, anchor:[u,v], k, breath, zones } }, float }
   * zone: { u:[закреплено, свободно], v:[верх, низ], ax, ay, speed, wave } — кусок ткани, крыло, плащ
   */
  constructor(def, textures) {
    super();
    this.def = def;
    this.time = Math.random() * 10;
    this.wind = 1;
    this.poses = {};
    this.rig = this.addChild(new Container()); // поза, наклон, растяжение
    for (const [name, p] of Object.entries(def.poses)) {
      const tex = textures[p.tex];
      const body = new MeshPlane({ texture: tex, verticesX: N, verticesY: N });
      const glow = new MeshPlane({ texture: tex, verticesX: N, verticesY: N });
      glow.blendMode = 'add';
      glow.alpha = 0;
      const box = new Container();
      box.addChild(body, glow);
      const s = (def.height / tex.height) * (p.k || 1);
      box.scale.set(s);
      box.position.set(-p.anchor[0] * tex.width * s, -p.anchor[1] * tex.height * s);
      box.visible = false;
      this.rig.addChild(box);
      const rest = Float32Array.from(body.geometry.getBuffer('aPosition').data);
      this.poses[name] = { ...p, box, body, glow, rest, w: tex.width, h: tex.height, s, texture: tex };
    }
    this.flash = 0;   // белая вспышка от попадания
    this.warm = 0;    // отсвет костра / заряд
    this.warmTint = 0xff8a3a;
    this.setPose(Object.keys(def.poses)[0]);
  }

  setPose(name) {
    if (this.pose) this.pose.box.visible = false;
    this.pose = this.poses[name];
    this.poseName = name;
    this.pose.box.visible = true;
  }

  // полупрозрачный след позы при рывке
  ghost(layer, tl, tint = 0xff6a2a, ms = 260) {
    const p = this.pose, g = new Sprite(p.texture);
    g.anchor.set(...p.anchor);
    g.scale.set(p.s * this.scale.x * this.rig.scale.x, p.s * this.scale.y * this.rig.scale.y);
    g.position.set(this.x + this.rig.x, this.y + this.rig.y);
    g.rotation = this.rig.rotation;
    g.tint = tint; g.blendMode = 'add'; g.alpha = 0.5;
    layer.addChild(g);
    tl.to(g, { alpha: 0 }, ms).then(() => g.destroy());
  }

  update(dt) {
    this.time += dt / 1000;
    const t = this.time, p = this.pose, W = p.w, H = p.h;
    const pos = p.body.geometry.getBuffer('aPosition'), a = pos.data, r = p.rest;
    const breath = (p.breath ?? 0.008) * H, br = Math.sin(t * (p.breathSpeed || 1.9));
    for (let i = 0; i < a.length; i += 2) {
      const u = r[i] / W, v = r[i + 1] / H;
      const up = Math.max(0, p.anchor[1] - v);
      let x = r[i] + Math.sin(t * 0.95) * breath * 0.55 * up * up;
      let y = r[i + 1] - br * breath * smooth(0.12, 0.75, up);
      for (const z of p.zones || []) {
        const len = Math.abs(z.u[1] - z.u[0]);
        const w = smooth(z.u[0], z.u[1], u) * smooth(z.v[0] - 0.08, z.v[0] + 0.06, v) * (1 - smooth(z.v[1] - 0.06, z.v[1] + 0.08, v));
        if (w <= 0) continue;
        const d = Math.abs(u - z.u[0]) / len;
        const ph = t * z.speed * (0.6 + 0.4 * this.wind) - d * z.wave + v * 2.5;
        x += Math.cos(ph * 0.8) * z.ax * W * w * this.wind;
        y += (Math.sin(ph) + 0.35 * Math.sin(ph * 1.9 + 1)) * z.ay * H * w * this.wind;
      }
      a[i] = x; a[i + 1] = y;
    }
    pos.update();
    const gp = p.glow.geometry.getBuffer('aPosition');
    if (this.flash > 0.01 || this.warm > 0.01) {
      gp.data.set(a); gp.update();
      p.glow.visible = true;
      p.glow.tint = this.flash > this.warm ? 0xffffff : this.warmTint;
      p.glow.alpha = Math.min(1, Math.max(this.flash, this.warm));
    } else p.glow.visible = false;
    if (this.def.float) this.rig.y = Math.sin(t * 1.5) * this.def.float - this.def.float;
  }
}
// smoothstep, работающий и справа налево (u:[0.4, 0] — ткань уходит влево)

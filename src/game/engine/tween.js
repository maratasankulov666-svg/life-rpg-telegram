// Таймлайн: все движения живут в игровом времени, поэтому стоп-кадр и slow-mo замедляют сразу всё.
export const ease = {
  linear: t => t,
  in: t => t * t * t,
  out: t => 1 - (1 - t) ** 3,
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outExpo: t => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  outBack: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
};

export class Timeline {
  constructor() { this.jobs = new Set(); this.scale = 1; this.freeze = 0; this.slowLeft = 0; }

  // to(obj, {x: 10}, 200, ease.out) → Promise
  to(obj, props, ms, e = ease.out) {
    const from = {};
    for (const k in props) from[k] = obj[k];
    return this.run(ms, p => { const q = e(p); for (const k in props) obj[k] = from[k] + (props[k] - from[k]) * q; });
  }

  run(ms, fn) {
    return new Promise(resolve => { this.jobs.add({ t: 0, ms: Math.max(1, ms), fn, resolve }); });
  }

  wait(ms) { return this.run(ms, () => {}); }

  // удар «залипает» на пару кадров — главный источник ощущения силы
  hitStop(ms) { this.freeze = Math.max(this.freeze, ms); }

  slow(scale, ms) { this.scale = scale; this.slowLeft = ms; }

  // принимает реальные мс, возвращает игровые мс
  update(realMs) {
    if (this.freeze > 0) { this.freeze -= realMs; return 0; }
    if (this.slowLeft > 0 && (this.slowLeft -= realMs) <= 0) this.scale = 1;
    const dt = realMs * this.scale;
    for (const j of [...this.jobs]) {
      j.t += dt;
      const p = Math.min(1, j.t / j.ms);
      j.fn(p);
      if (p >= 1) { this.jobs.delete(j); j.resolve(); }
    }
    return dt;
  }

  clear() { this.jobs.clear(); this.freeze = 0; this.scale = 1; this.slowLeft = 0; }
}

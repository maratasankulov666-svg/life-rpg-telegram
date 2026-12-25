// Полотно, камера, главный цикл. Координаты сцены: высота всегда 844, ширина — по экрану.
import { Application, Container, Graphics, Texture } from 'pixi.js';
import { Timeline } from './tween.js';
import { makeTextures, Particles } from './fx.js';

export const H = 844;

// через <img>, а не fetch/worker: работает и в строгих WebView, и с data:-картинками
function loadTexture(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(Texture.from(img));
    img.onerror = () => reject(new Error('Не загрузилась картинка'));
    img.src = src;
  });
}

export async function createWorld(host, urls, { manual = false } = {}) {
  const app = new Application();
  await app.init({ resizeTo: host, preference: 'webgl', antialias: false, autoDensity: true, resolution: Math.min(2, window.devicePixelRatio || 1), background: 0x070d11, autoStart: !manual, preserveDrawingBuffer: manual });
  host.appendChild(app.canvas);
  const textures = {};
  await Promise.all(Object.entries(urls).map(async ([k, src]) => { textures[k] = await loadTexture(src); }));

  const tl = new Timeline();   // игровое время: замирает на ударах
  const uiTl = new Timeline(); // камера: живёт в реальном времени
  const cam = { x: 0, y: 0, zoom: 1, shake: 0, fx: 0.5, fy: 0.5 };
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const root = app.stage.addChild(new Container());
  const world = { app, tl, uiTl, cam, root, textures, fxTex: makeTextures(), W: 390, H, scene: null, time: 0, look: 0 };

  const layout = () => {
    world.W = (app.screen.width / app.screen.height) * H;
    world.scene?.layout?.();
  };
  app.renderer.on('resize', layout);

  world.shake = (n) => { cam.shake = Math.max(cam.shake, calm ? n * 0.25 : n); };
  world.setScene = (make) => {
    tl.clear();
    world.scene?.destroy?.();
    root.removeChildren().forEach(c => c.destroy({ children: true }));
    Object.assign(cam, { x: 0, y: 0, zoom: 1, shake: 0 });
    world.scene = make(world);
    layout();
  };
  world.step = (ms) => {
    const dt = tl.update(ms);
    uiTl.update(ms);
    world.time += ms;
    cam.shake *= Math.exp(-ms / 90);
    const s = app.screen.height / H, t = world.time;
    const sx = Math.sin(t * 0.09) * cam.shake, sy = Math.cos(t * 0.121) * cam.shake;
    const driftX = Math.sin(t / 5200) * 3, driftY = Math.cos(t / 6700) * 2;
    root.scale.set(s * cam.zoom);
    root.position.set(app.screen.width / 2 - (world.W / 2 + cam.x + driftX) * s * cam.zoom + sx * s, app.screen.height / 2 - (H / 2 + cam.y + driftY) * s * cam.zoom + sy * s);
    world.scene?.update(dt, ms);
  };
  if (!manual) app.ticker.add(k => world.step(Math.min(50, k.deltaMS)));
  layout();
  return world;
}

// фон «cover» с запасом под камеру
export function coverBg(sprite, W, focus = 0.5, extra = 1.05) {
  const s = Math.max((H * extra) / sprite.texture.height, (W * extra) / sprite.texture.width);
  sprite.scale.set(s);
  const over = sprite.texture.width * s - W;
  sprite.position.set(-over * focus, -(sprite.texture.height * s - H) / 2);
  return { s, at: (u, v) => [sprite.x + u * sprite.texture.width * s, sprite.y + v * sprite.texture.height * s] };
}

export { Particles, Graphics };

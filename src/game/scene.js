// Живая сцена: проверка анимации (лагерь ↔ бой). Открывается по адресу /scene.html
import '@fontsource/alegreya-sc/cyrillic-800.css';
import '@fontsource/alegreya-sc/latin-800.css';
import '@fontsource/alegreya-sans/cyrillic-500.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/cyrillic-700.css';
import '@fontsource/alegreya-sans/latin-700.css';
import 'pixi.js/unsafe-eval';
import './scene.css';
import { createWorld } from './engine/world.js';
import { audio } from './engine/audio.js';
import { campScene } from './scenes/camp.js';
import { battleScene } from './scenes/battle.js';
import { ENEMIES, ENEMY_ORDER } from './content/actors.js';

const files = import.meta.glob('./assets/{hero_*,e_*,bg_camp,bg_forest}.webp', { eager: true, query: '?url', import: 'default' });
const urls = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.match(/([^/]+)\.webp$/)[1], v]));
const $ = s => document.querySelector(s);
const manual = new URLSearchParams(location.search).has('manual');
const tg = window.Telegram?.WebApp;
if (tg?.initData) { tg.ready(); tg.expand(); tg.disableVerticalSwipes?.(); }
const haptic = k => { try { k === 'ok' ? tg?.HapticFeedback?.notificationOccurred('success') : tg?.HapticFeedback?.impactOccurred(k); } catch { /* вне Telegram */ } };

const SOUND = { on: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>', off: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/></svg>' };
let camp3d = null, campKind = 'code', raf = 0;
let world, foe = 0, power = 100, mode = 'camp', st = {}, busy = false;

function ui() {
  const snd = `<button class="ic" data-a="sound" aria-label="Звук">${audio.muted ? SOUND.off : SOUND.on}</button>`;
  if (mode === 'camp') {
    const tab = (k, n) => `<button data-a="kind" data-k="${k}" aria-pressed="${campKind === k}">${n}</button>`;
    $('#ui').innerHTML = `<div class="top"><div><h1>Лагерь</h1><p class="sub">${campKind === 'code' ? 'Проведи пальцем: подует ветер' : 'Прошлая версия, из картинок'}</p></div>${snd}</div>
      <div><div class="foes">${tab('code', 'Нарисовано кодом')}${tab('art', 'Картинка')}</div><div class="acts"><button class="btn dark" data-a="feed">Дело сделано<small>подбросить искру</small></button><button class="btn main" data-a="fight">В бой</button></div></div>`;
  } else {
    $('#ui').innerHTML = `<div><div class="top"><div style="flex:1"><h1 id="nm"></h1><p class="sub" id="sb"></p></div><button class="ic" data-a="camp" aria-label="В лагерь"><svg viewBox="0 0 24 24"><path d="M3 20L12 5l9 15M9 20l3-5 3 5M2 20h20"/></svg></button>${snd}</div><div class="bar foe"><b></b><i></i></div></div>
      <div><p class="hint" id="hint"></p><div class="bar me"><b></b><i></i></div>
      <div class="acts" id="acts"><button class="btn main" data-a="strike">Удар</button><button class="btn pow" data-a="ult">Вспышка</button></div></div>`;
  }
}

function paint(s) {
  st = { ...st, ...s }; power = s.power;
  if (mode !== 'battle') return;
  $('#nm').textContent = s.name; $('#sb').textContent = s.sub;
  for (const e of document.querySelectorAll('.foe i,.foe b')) e.style.transform = `scaleX(${s.foeHp / s.foeMax})`;
  for (const e of document.querySelectorAll('.me i,.me b')) e.style.transform = `scaleX(${s.hp / s.hpMax})`;
  const my = s.phase === 'player';
  const a = $('[data-a=strike]'), p = $('[data-a=ult]');
  if (a) { a.disabled = !my; p.disabled = !my || s.power < 100; p.style.setProperty('--p', s.power + '%'); p.classList.toggle('full', s.power >= 100 && my); }
  const h = $('#hint');
  h.textContent = s.early ? 'Рано!' : s.phase === 'parry' ? 'Тапни, когда круги совпадут' : s.phase === 'player' ? 'Твой ход' : s.phase === 'won' ? 'Враг обратился в пепел' : '';
  h.classList.toggle('hot', s.phase === 'parry');
  $('#tap').style.display = s.phase === 'parry' ? 'block' : 'none';
  if (s.hurt) { const e = $('#hurt'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); haptic('heavy'); }
  if (s.done) {
    const n = ENEMIES[ENEMY_ORDER[(foe + 1) % 4]].name;
    $('#acts').innerHTML = `<button class="btn dark" data-a="camp">В лагерь</button><button class="btn main" data-a="next">Дальше<small>${n}</small></button>`;
  }
}

// 3D-лагерь живёт на своём холсте и грузится отдельно, чтобы бой открывался без него
async function showCode(on) {
  cancelAnimationFrame(raf);
  if (on && !camp3d) {
    const { createCamp3D } = await import('./scenes3d/camp3d.js');
    camp3d = createCamp3D($('#code')); window.__camp3d = camp3d;
  }
  $('#code').style.display = on ? 'block' : 'none'; $('#canvas').style.visibility = on ? 'hidden' : 'visible';
  if (manual) return;
  if (!on) { world.app.start(); return; }
  world.app.stop();
  let last = performance.now();
  const loop = (now) => { raf = requestAnimationFrame(loop); const ms = now - last; last = now; if (ms < 250) camp3d.step(ms, true); };
  raf = requestAnimationFrame(loop);
}

async function go(m) {
  if (busy) return; busy = true;
  $('#fade').style.opacity = 1; await new Promise(r => setTimeout(r, manual ? 0 : 290));
  mode = m; $('#tap').style.display = 'none'; ui();
  const code = m === 'camp' && campKind === 'code';
  try { await showCode(code); } catch (err) { console.error(err); campKind = 'art'; await showCode(false); ui(); }
  audio.fire(m === 'camp');
  if (!(m === 'camp' && campKind === 'code')) world.setScene(w => (m === 'camp' ? campScene(w) : battleScene(w, { enemyId: ENEMY_ORDER[foe], onState: paint, power })));
  $('#fade').style.opacity = 0; busy = false;
}

document.addEventListener('pointerdown', e => {
  audio.unlock();
  if (e.target.id === 'tap') { world.scene.parry?.(); haptic('medium'); }
}, true);
document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  if (a === 'sound') { audio.setMuted(!audio.muted); e.target.closest('button').innerHTML = audio.muted ? SOUND.off : SOUND.on; }
  if (a === 'feed') { campKind === 'code' ? camp3d.feed(() => audio.heavy()) : world.scene.feed(); haptic('ok'); }
  if (a === 'kind') { campKind = e.target.closest('button').dataset.k; go('camp'); }
  if (a === 'fight') go('battle');
  if (a === 'camp') go('camp');
  if (a === 'next') { foe = (foe + 1) % 4; go('battle'); }
  if (a === 'strike') { world.scene.strike(); haptic('medium'); }
  if (a === 'ult') { world.scene.ultimate(); haptic('heavy'); }
});
let drag = null, whoosh = 0;
$('#code').addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); });
$('#code').addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; camp3d.look(dx, dy);
  if (Math.abs(dx) > 7 && performance.now() - whoosh > 420) { whoosh = performance.now(); audio.noise(0.9, 0.16, 'bandpass', 260, 900, 0, 0.8); }
});
for (const n of ['pointerup', 'pointercancel']) $('#code').addEventListener(n, () => { drag = null; camp3d?.release(); });
document.addEventListener('keydown', e => { if (e.code === 'Space' && st.phase === 'parry') { e.preventDefault(); world.scene.parry?.(); } });

(async () => {
  try {
    await Promise.all(['800 40px "Alegreya SC"', '700 18px "Alegreya Sans"'].map(f => document.fonts.load(f, 'Жж')));
    world = await createWorld($('#canvas'), urls, { manual });
    window.__world = world; window.__go = (i) => { foe = i; return go('battle'); };
    await go('camp');
    $('#load').style.opacity = 0; setTimeout(() => $('#load').remove(), 700);
  } catch (err) {
    console.error(err);
    $('#load').textContent = 'Не получилось запустить графику. Обнови страницу или открой в другом браузере.';
  }
})();

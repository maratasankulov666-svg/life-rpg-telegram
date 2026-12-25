// Собирает живую сцену одним html-файлом: node tools/scene-single.mjs out.html
import { build } from 'vite';
import { writeFileSync } from 'node:fs';
const r = await build({ configFile: false, logLevel: 'error', build: { write: false, assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, rollupOptions: { input: 'scene.html', output: { inlineDynamicImports: true } } } });
const f = r.output, js = f.find(x => x.type === 'chunk').code.replace(/<\/script/gi, '<\\/script'), css = f.find(x => x.fileName.endsWith('.css')).source;
let h = String(f.find(x => x.fileName.endsWith('.html')).source);
h = h.replace(/\s*<script[^>]*><\/script>/g, '').replace(/\s*<link[^>]*>/g, '')
  .replace('</title>', () => `</title>\n    <meta name="claude:search" content="Живая сцена мобильной RPG в стиле тёмного фэнтези и аниме. Герой сидит у костра в ночном лагере, затем сражается с четырьмя врагами. Можно бить, запускать сильную атаку и отбивать удары, тапая вовремя. Рисованные персонажи дышат, плащи развеваются, есть искры, туман и звук. Похоже на бой в Darkest Dungeon или мобильной gacha-RPG.">\n    <style>${css}</style>`)
  .replace('</body>', () => `<script type="module">${js}</script>\n  </body>`);
writeFileSync(process.argv[2], h);
console.log(process.argv[2], (h.length / 1e6).toFixed(2) + ' МБ');

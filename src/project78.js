// project78.js — «Проект 78» (зал, еда, сон, цели, тренер) внутри Life RPG.
// Перенесено из отдельной страницы «Проект 78» со всеми функциями.
// Рисуется в Shadow DOM, чтобы его тёмные стили не смешивались с бумажной темой игры.
// Данные: window.storage (Telegram DeviceStorage → localStorage), ключ P78_KEY.
// ИИ: через /api/ai (callAI из App.jsx). Награды игре: opts.onReward(kind, info).

export const P78_KEY = 'proekt78-v1';
const PHOTO_PREFIX = 'proekt78-photo-';

const CSS = `
:host{display:block;
  --bg:#09090B; --surface:#1C1C1F; --surface-2:#2A2A2E; --surface-3:#34343A; --ink:#FFFFFF; --muted:#8D8D95; --line:#2E2E33;
  --red:#F2414F; --blue:#3E8EFF; --yellow:#F6C431; --green:#2EC48D;
  --accent:#F2414F; --accent-ink:#FFFFFF; --accent-soft:#3A1E22;
  --protein:#3E8EFF; --good:#2EC48D; --warn:#F6C431; --bad:#F2414F;
  --btn:#FFFFFF; --btn-ink:#09090B;
  --f-display:"Onest","Manrope",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-body:"Onest","Manrope",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-mono:"Onest",system-ui,sans-serif;
  --r:28px; --r2:18px;
  color-scheme:dark;
}
*{box-sizing:border-box}
.p78{background:var(--bg);color:var(--ink);font-family:var(--f-body);font-size:15px;line-height:1.45;-webkit-font-smoothing:antialiased;text-align:left}
.p78.main{border-radius:24px}
.wrap{max-width:560px;margin:0 auto;padding:0 12px 22px}
h1,h2,h3{font-family:var(--f-display);font-weight:700;margin:0;text-wrap:balance;letter-spacing:-.015em;color:var(--ink)}
h2{font-size:20px}
h3{font-size:16px;font-weight:600}
.num{font-variant-numeric:tabular-nums}
.muted{color:var(--muted)}
.small{font-size:13.5px}
.label{font-size:13px;color:var(--muted);font-weight:500}
button,input,textarea,select{font:inherit;color:inherit}
button{cursor:pointer}
a{color:inherit}
:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
[hidden]{display:none!important}
header.top{padding-block:16px 10px;display:flex;align-items:center;gap:10px;justify-content:space-between}
.brand{display:flex;align-items:center;gap:10px;min-width:0}
.brand .mark{width:34px;height:34px;border-radius:11px;background:var(--red);display:grid;place-items:center;font-weight:800;font-size:14px;letter-spacing:-.03em;flex:none}
.brand h1{font-size:21px;white-space:nowrap;font-weight:800;letter-spacing:-.03em}
.datenav{display:flex;align-items:center;gap:6px}
.datenav button{border:1px solid var(--surface-3);background:var(--surface);border-radius:50%;width:40px;height:40px;font-size:18px;line-height:1}
.sec{font-size:22px;font-weight:700;letter-spacing:-.02em;margin-top:10px}
main{display:grid;gap:14px}
.card{background:var(--surface);border-radius:var(--r);padding:20px;display:grid;gap:14px;min-width:0}
.card.flat{background:transparent;padding:0}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.between{justify-content:space-between}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
@media (max-width:380px){.grid3{grid-template-columns:1fr 1fr}}
.hero{background:var(--red);color:#fff}
.hero.blue{background:var(--blue)}
.hero .label{color:inherit;opacity:.8}
.hero .big{font-size:40px;font-weight:800;line-height:1;letter-spacing:-.03em}
.hero .muted{color:inherit;opacity:.8}
.bar{height:8px;border-radius:99px;background:var(--surface-3);overflow:hidden}
.hero .bar{background:rgb(255 255 255 / .25)}
.bar > i{display:block;height:100%;background:var(--red);border-radius:inherit}
.hero .bar > i{background:#fff}
.bar.p > i{background:var(--blue)}
.bar.f > i{background:var(--yellow)}
.bar.c > i{background:var(--green)}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.tile{background:var(--surface);border-radius:var(--r);padding:18px 18px 16px;display:grid;gap:10px;align-content:space-between;min-height:150px;min-width:0;text-decoration:none;color:inherit}
.tile .foot{display:flex;justify-content:space-between;align-items:baseline;gap:6px}
.tile .foot .label{font-size:15px}
.tile .foot b{font-size:26px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ico{width:34px;height:34px;display:block}
.segs{display:grid;grid-template-columns:repeat(14,1fr);gap:3px}
.segs i{height:20px;border-radius:4px;background:var(--surface-3)}
.segs i.on{background:var(--red)}
.gauge{display:grid;place-items:center;position:relative;height:66px}
.gauge svg{position:absolute;inset:0;margin:auto}
.wdots{display:flex;gap:6px;justify-content:space-between}
.wdots i{width:14px;height:14px;border-radius:50%;background:var(--surface-3)}
.wdots i.on{background:var(--green)}
.wdots i.today{box-shadow:0 0 0 2px var(--bg),0 0 0 3.5px var(--surface-3)}
.glass{display:grid;place-items:center;position:relative}
.glass::before{content:"";position:absolute;width:70px;height:70px;border-radius:50%;background:radial-gradient(circle,rgb(62 142 255 / .22),transparent 70%)}
.wctl{display:flex;gap:8px;align-items:center}
.wctl button{width:32px;height:32px;border-radius:50%;border:0;background:var(--surface-3);font-size:17px;line-height:1}
.plate{position:relative;height:250px}
.plate .center{position:absolute;inset:0;margin:auto;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 50% 40%,var(--surface-3),var(--surface-2) 70%);display:grid;place-items:center;box-shadow:0 10px 30px rgb(0 0 0 / .45)}
.plate .chipm{position:absolute;background:rgb(42 42 46 / .92);backdrop-filter:blur(6px);border-radius:var(--r2);padding:10px 14px 10px 10px;display:flex;align-items:center;gap:10px;max-width:58%;z-index:1}
.plate .chipm b{display:block;font-size:20px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
.plate .chipm span{color:var(--muted);font-size:13.5px;white-space:nowrap}
.plate .chipm .ico{width:30px;height:30px;flex:none}
.plate .tl{top:18px;left:0}.plate .tr{top:18px;right:0}.plate .bl{bottom:18px;left:0}.plate .br{bottom:18px;right:0}
.dashed{border:2px dashed var(--surface-3);background:transparent;border-radius:999px;padding:16px;font-weight:700;font-size:16px;display:flex;justify-content:center;align-items:center;gap:10px;color:var(--ink);text-decoration:none;width:100%}
.macro{display:grid;gap:6px}
.macro .row{justify-content:space-between}
.stat{background:var(--surface-2);border-radius:var(--r2);padding:12px 14px;display:grid;gap:2px;min-width:0}
.stat .v{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.stat .v small{font-size:13px;color:var(--muted);font-weight:500}
.field{display:grid;gap:6px;min-width:0}
.field input,.field select,textarea{width:100%;background:var(--surface-2);border:1.5px solid transparent;border-radius:16px;padding:13px 15px;min-width:0;font-size:16px;color:var(--ink)}
.field input::placeholder,textarea::placeholder{color:#6A6A72}
.field input:focus,textarea:focus,.field select:focus{border-color:var(--blue);outline:none}
textarea{resize:vertical;min-height:84px}
.btn{border:0;border-radius:999px;padding:15px 20px;font-weight:700;font-size:15.5px;background:var(--btn);color:var(--btn-ink);text-align:center;text-decoration:none;display:inline-flex;justify-content:center;align-items:center;gap:8px}
.btn.ghost{background:var(--surface-2);color:var(--ink)}
.btn.sm{padding:9px 15px;font-size:13.5px}
.btn:disabled{opacity:.45;cursor:default}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{border:0;background:var(--surface-2);border-radius:99px;padding:9px 15px;font-size:14px;font-weight:500;color:var(--ink)}
.chip[aria-pressed="true"]{background:#fff;color:#09090B;font-weight:600}
.habits{display:grid;gap:10px}
.habit{display:flex;align-items:center;gap:12px;font-size:15px}
.dot{width:26px;height:26px;border-radius:50%;border:2px solid var(--surface-3);flex:none;display:grid;place-items:center;font-size:13px;font-weight:800}
.dot.ok{background:var(--green);border-color:var(--green);color:#09090B}
.dot.half{border-color:var(--yellow)}
.meal{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding-block:10px;border-bottom:1px solid var(--line)}
.meal:last-child{border-bottom:0}
.meal .n{min-width:0;overflow-wrap:anywhere}
.x{border:0;background:var(--surface-2);color:var(--muted);font-size:17px;width:32px;height:32px;border-radius:50%}
.ex{display:grid;gap:10px;background:var(--surface-2);border-radius:var(--r2);padding:6px}
.ex.open{padding:6px 12px 14px}
.exh{display:flex;gap:12px;align-items:center;width:100%;border:0;background:transparent;text-align:left;padding:8px 6px;color:inherit}
.ex.open .exh{padding-inline:0}
.exn{width:44px;height:44px;border-radius:50%;background:var(--surface-3);display:grid;place-items:center;font-size:13px;font-weight:700;flex:none}
.exn.done{background:var(--green);color:#09090B;font-size:17px}
.chev{width:32px;height:32px;border-radius:50%;background:var(--surface-3);display:grid;place-items:center;font-size:18px;flex:none}
.ex .set input{background:var(--surface-3)}
.ex .tick{background:var(--surface-3)}
.ex .hint{font-size:13.5px;color:var(--muted)}
.sugg{font-size:13.5px;padding:10px 14px;border-radius:14px;background:rgb(62 142 255 / .14);color:#CFE1FF}
.sets{display:grid;gap:8px}
.set{display:grid;grid-template-columns:24px 1fr 1fr 46px;gap:8px;align-items:center}
.set input{width:100%;background:var(--surface-2);border:1.5px solid transparent;border-radius:14px;padding:11px 12px;font-variant-numeric:tabular-nums;min-width:0;font-size:16px;color:var(--ink)}
.set input:focus{border-color:var(--blue);outline:none}
.set .i{color:var(--muted);font-size:13px;text-align:center}
.tick{width:46px;height:46px;border-radius:50%;border:0;background:var(--surface-2);font-weight:800;color:var(--muted)}
.tick[aria-pressed="true"]{background:var(--green);color:#09090B}
details summary{cursor:pointer;font-weight:600}
details > div{padding-top:10px}
ul.plain{margin:0;padding-left:18px;display:grid;gap:6px}
.timer{position:fixed;left:0;right:0;bottom:calc(100px + env(safe-area-inset-bottom,0px));z-index:9000;display:flex;justify-content:center;padding:0 16px}
.timer > div{background:#fff;color:#09090B;border-radius:999px;padding:10px 12px 10px 22px;display:flex;gap:12px;align-items:center;width:100%;max-width:528px;box-shadow:0 10px 30px rgb(0 0 0 / .5)}
.timer .num{font-size:24px;font-weight:800}
.timer button{margin-left:auto;background:#09090B;border:0;color:#fff;border-radius:999px;padding:10px 18px;font-weight:700}
nav.tabs{margin:0 0 12px}
nav.tabs > div{display:grid;grid-template-columns:repeat(6,1fr);gap:2px;padding:6px;border-radius:999px;background:#161619;border:1px solid rgb(255 255 255 / .14)}
nav.tabs button{display:grid;place-items:center;height:50px;border-radius:999px;border:0;background:transparent;color:#fff;min-width:0}
nav.tabs svg{width:24px;height:24px}
nav.tabs .tl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
nav.tabs button[aria-current="page"]{background:var(--surface-3)}
.chart{width:100%;height:auto;display:block}
.chart text{fill:var(--muted);font-size:10px}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted)}
.legend i{display:inline-block;width:14px;height:3px;border-radius:2px;vertical-align:middle;margin-right:6px}
.cal{display:grid;grid-template-columns:repeat(14,1fr);gap:5px}
.cal span{aspect-ratio:1;border-radius:50%;background:var(--surface-3);max-width:100%}
.cal span.s5{background:var(--green)}
.cal span.s4{background:color-mix(in srgb,var(--green) 70%,var(--surface-3))}
.cal span.s3{background:color-mix(in srgb,var(--green) 40%,var(--surface-3))}
.cal span.s2,.cal span.s1{background:color-mix(in srgb,var(--yellow) 40%,var(--surface-3))}
.notice{border-radius:var(--r2);padding:14px 16px;font-size:14px;background:var(--surface-2)}
.notice.warn{background:rgb(246 196 49 / .13);color:#FBE3A0}
.notice.good{background:rgb(46 196 141 / .14);color:#A8EDD3}
.chat{display:grid;gap:10px}
.msg{padding:12px 15px;border-radius:20px;max-width:88%;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14.5px}
.msg.u{justify-self:end;background:var(--blue);color:#fff;border-bottom-right-radius:6px}
.msg.a{justify-self:start;background:var(--surface-2);border-bottom-left-radius:6px}
.err{color:var(--red);font-size:13.5px}
.tog{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:var(--surface-2);border:1.5px solid transparent;border-radius:var(--r2);padding:12px 14px;font-size:14.5px;color:var(--ink)}
.tog[aria-pressed="true"]{border-color:var(--green)}
.tog[aria-pressed="true"] .dot{background:var(--green);border-color:var(--green);color:#09090B}
.slot{display:grid;gap:4px;padding-block:10px;border-bottom:1px solid var(--line)}
.slot:last-child{border-bottom:0}
.over{color:var(--red)}
.grp{font-size:13px;color:var(--muted);font-weight:600;margin-top:6px}
.opt{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:14px;border-radius:var(--r2);background:var(--surface-2)}
.opt .n{min-width:0;overflow-wrap:anywhere}
.sched{display:grid;gap:8px}
.sched div{display:grid;grid-template-columns:34px 1fr;gap:8px;font-size:14.5px}
.sched b{color:var(--muted);font-weight:600}
.sched .now b,.sched .now span{color:var(--red);font-weight:700}
a.ext{color:var(--blue);font-weight:600;text-decoration:none;white-space:nowrap}
.bigh{font-size:34px;font-weight:800;line-height:1.05;letter-spacing:-.03em}
.ms{display:grid;grid-template-columns:64px 1fr;gap:10px;align-items:center;padding-block:7px;border-bottom:1px solid var(--line)}
.ms:last-child{border-bottom:0}
.ms .w{font-weight:800;font-size:17px;display:flex;gap:6px;align-items:center;font-variant-numeric:tabular-nums}
.ms.done .w{color:var(--green)}
.ms.next .w{color:var(--red)}
.ms input{width:100%;background:var(--surface-2);border:1.5px solid transparent;border-radius:14px;padding:10px 12px;min-width:0;color:var(--ink)}
.badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:12px}
.badge{display:grid;justify-items:center;gap:6px;text-align:center;font-size:12.5px;line-height:1.3}
.medal{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:15px;background:var(--surface-2);color:var(--muted);border:2px dashed var(--surface-3)}
.badge.ok .medal{background:var(--yellow);color:#09090B;border:2px solid var(--yellow)}
.badge:not(.ok) .bn{color:var(--muted)}
.photos{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.photo{display:grid;gap:6px;min-width:0}
.photo img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:var(--r2);background:var(--surface-2)}
.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}
.thumbs button{padding:0;border:2px solid transparent;border-radius:12px;background:none;overflow:hidden}
.thumbs button[aria-pressed="true"]{border-color:var(--red)}
.thumbs img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}
.toasts{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 12px);z-index:9100;display:grid;justify-items:center;gap:8px;pointer-events:none;padding:0 16px}
.toast{background:#fff;color:#09090B;border-radius:22px;padding:14px 18px;width:100%;max-width:420px;display:grid;gap:2px;box-shadow:0 12px 30px rgb(0 0 0 / .5)}
.toast b{font-size:16px;font-weight:800}
.toast span{font-size:13.5px;opacity:.7}
.toast.rpg{background:#F6C431}
.hero.compact{padding:18px 20px;gap:12px}
.hero.compact .big{font-size:34px}
.hstats{display:flex;gap:16px}
.hstats > *{display:grid;justify-items:center;text-decoration:none;color:inherit}
.hstats b{font-size:22px;font-weight:800;line-height:1.1}
.hstats span{font-size:11.5px;opacity:.8}
button.tile{border:0;text-align:left;font:inherit;color:inherit;width:100%;cursor:pointer}
.tile .sub{font-size:12.5px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile:active{transform:scale(.98)}
.habitcard{border:0;text-align:left;font:inherit;color:inherit;width:100%;cursor:pointer}
.hdots{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}
.hdots i{height:10px;border-radius:99px;background:var(--surface-3)}
.hdots i.ok{background:var(--green)}
.hdots i.half{background:color-mix(in srgb,var(--yellow) 55%,var(--surface-3))}
.seg{display:flex;gap:4px;padding:5px;border-radius:999px;background:var(--surface);overflow-x:auto;scrollbar-width:none}
.seg::-webkit-scrollbar{display:none}
.seg button{flex:1;border:0;background:transparent;color:var(--muted);border-radius:999px;padding:11px 12px;font-weight:600;font-size:14px;white-space:nowrap}
.seg button[aria-pressed="true"]{background:#fff;color:#09090B}
.sheet-bg{position:fixed;inset:0;z-index:9200;background:rgb(0 0 0 / .62);display:flex;align-items:flex-end;justify-content:center}
.sheet{background:var(--surface);border-radius:30px 30px 0 0;width:100%;max-width:560px;max-height:86vh;overflow:auto;display:grid;gap:14px;padding:10px 20px calc(22px + env(safe-area-inset-bottom,0px))}
.grab{width:42px;height:5px;border-radius:99px;background:var(--surface-3);justify-self:center}
.datenav .dateb{border:0;background:transparent;border-radius:12px;width:auto;height:auto;font-weight:600;min-width:86px;text-align:center;font-size:14px;padding:8px 2px}
.syncdot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--muted);margin-left:6px;vertical-align:middle}
.syncdot.cloud{background:var(--green)}
.pmeal{display:grid;gap:6px;background:var(--surface-2);border-radius:var(--r2);padding:14px}
.prow{display:grid;grid-template-columns:1fr auto;gap:10px;font-size:14px;padding-block:3px;border-bottom:1px solid var(--surface-3)}
.prow:last-of-type{border-bottom:0}
.pmeal .prow:has(> :nth-child(3)){grid-template-columns:1fr auto 74px}
.prow.head{font-size:12px;color:var(--muted)}
.swap{display:grid;gap:2px;font-size:14px}
.swap span{color:var(--muted)}
.weeks{display:grid;grid-template-columns:repeat(26,1fr);gap:3px}
.weeks i{height:22px;border-radius:5px}
.weeks i.now{box-shadow:0 0 0 2px var(--bg),0 0 0 3.5px #fff}
.p1{background:var(--blue)}.p2{background:var(--red)}.p3{background:var(--yellow)}.rec{background:var(--green)}
.wleg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;color:var(--muted)}
.wleg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:baseline}
.demo{display:grid;gap:10px}
.animbox{background:radial-gradient(120% 90% at 50% 20%,#26262B,#141417);border-radius:var(--r2);overflow:hidden;position:relative}
.exanim{display:block;width:100%;height:auto;aspect-ratio:220/179;max-height:280px;margin:0 auto}
.cue{font-size:13px;color:#D6D6DC;border-top:1px solid #2A2A2E;padding:9px 12px;text-align:center}
.mrow{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;background:#141417;border-radius:var(--r2);padding:10px 14px 10px 6px;background-image:radial-gradient(circle at 1px 1px,rgb(255 255 255 / .05) 1px,transparent 0);background-size:9px 9px}
.maps{display:flex;gap:2px}
.bmap{width:62px;height:124px;display:block}
.mleg{display:grid;gap:8px;font-size:13px;line-height:1.35;min-width:0}
.mleg b{font-weight:700}
.mleg span{color:var(--muted)}
.mdot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:baseline}
details.lib{background:var(--surface-2);border-radius:var(--r2);padding:4px 12px}
details.lib[open]{padding-bottom:14px;display:grid;gap:10px}
details.lib summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;padding-block:10px}
details.lib summary::-webkit-details-marker{display:none}
details.lib[open] .chev{transform:rotate(45deg)}
.rpg{background:#efe6d2;color:#2a2620;border-radius:var(--r2);padding:12px 14px;font-size:13.5px;display:flex;gap:10px;align-items:center}
.rpg b{font-weight:800}
@media (prefers-reduced-motion:no-preference){.sheet{animation:up .25s ease}@keyframes up{from{transform:translateY(40px);opacity:.4}}}
@media (prefers-reduced-motion:no-preference){.bar > i{transition:width .4s ease}.toast{animation:pop .35s ease}@keyframes pop{from{transform:translateY(-12px);opacity:0}}}
`;

const MAIN_HTML = `<div class="p78 main"><div class="wrap">
  <header class="top">
    <div class="brand"><span class="mark" aria-hidden="true">78</span><div><h1>Проект 78</h1><div class="num" style="font-size:12px;color:var(--muted)"><span id="dayN"></span><span class="syncdot" id="sync" title="Сохраняется в Телеграме"></span></div></div></div>
    <div class="datenav">
      <button type="button" data-act="dprev" aria-label="Предыдущий день">‹</button>
      <button type="button" class="dateb" id="dateLbl" data-act="today"></button>
      <button type="button" data-act="dnext" aria-label="Следующий день">›</button>
    </div>
  </header>
  <nav class="tabs" aria-label="Разделы"><div>
    <button type="button" data-act="tab" data-v="today" aria-label="Главная" title="Главная"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 11.2 12 4l9 7.2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><rect x="8.5" y="14.5" width="7" height="2.2" rx="1.1" fill="#16161A"/></svg><span class="tl">Сегодня</span></button>
    <button type="button" data-act="tab" data-v="food" aria-label="Еда" title="Еда"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 0-3 3-3 6s1 4 3 4v8"/></svg><span class="tl">Еда</span></button>
    <button type="button" data-act="tab" data-v="gym" aria-label="Зал" title="Зал"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M6 8v8M3 10v4M18 8v8M21 10v4"/></svg><span class="tl">Зал</span></button>
    <button type="button" data-act="tab" data-v="goals" aria-label="Цели" title="Цели"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/></svg><span class="tl">Цели</span></button>
    <button type="button" data-act="tab" data-v="progress" aria-label="Прогресс" title="Прогресс"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 19h16M5 15l4-4 4 3 6-7"/></svg><span class="tl">Прогресс</span></button>
    <button type="button" data-act="tab" data-v="coach" aria-label="Тренер" title="Тренер"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 5h14v10H9l-4 4z"/></svg><span class="tl">Тренер</span></button>
  </div></nav>
  <main id="app"></main>
</div></div>`;

const OVERLAY_HTML = `<div class="p78"><div id="sheet" hidden></div>
<div class="timer" id="timer" hidden><div><span class="small">Отдых</span><span class="num" id="timerV">1:30</span><button type="button" data-act="timerStop">Готов</button></div></div>
<div class="toasts" id="toasts" aria-live="polite"></div></div>`;

let fontInjected = false;
function injectFont() {
  if (fontInjected || typeof document === 'undefined') return;
  fontInjected = true;
  const l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(l);
}

function parseJsonLoose(text) {
  const s = String(text || '').replace(/```(?:json)?/gi, '').trim();
  try { return JSON.parse(s); } catch (e) { /* ищем объект внутри текста */ }
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) return JSON.parse(s.slice(a, b + 1));
  throw new Error('no json');
}
const blobToDataUrl = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
async function shrinkImage(file, max = 1400, q = 0.85) {
  const bmp = await createImageBitmap(file);
  const sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('toBlob')), 'image/jpeg', q));
}

// ИИ через роутер игры (/api/ai). Повторяет интерфейс, которым пользовалась страница «Проект 78».
function makeAI(callAI) {
  const wrapErr = e => { if (e && e.status === 429) return { code: 'rate_limited' }; return e; };
  const f = async (turns, o = {}) => {
    const msgs = typeof turns === 'string' ? [{ role: 'user', content: turns }] : turns;
    let text;
    try { text = await callAI('', msgs, { taskType: 'CHAT' }); } catch (e) { throw wrapErr(e); }
    if (o.onText) o.onText({ text });
    return { text };
  };
  f.json = async (input, o = {}) => {
    let content = input;
    if (o.images && o.images.length) {
      const blob = await shrinkImage(o.images[0]).catch(() => o.images[0]);
      const url = await blobToDataUrl(blob), m = String(url).match(/^data:([^;]+);base64,(.*)$/);
      if (m) content = [{ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } }, { type: 'text', text: input }];
    }
    let text;
    try { text = await callAI('Отвечай только валидным JSON, без пояснений и без markdown.', [{ role: 'user', content }], { taskType: 'CHAT', jsonMode: true }); }
    catch (e) { throw wrapErr(e); }
    try { return parseJsonLoose(text); } catch (e) { throw { code: 'invalid_json' }; }
  };
  f.limits = async () => ({ images: true });
  return f;
}

// Фото прогресса: сжатая картинка (data URL) в хранилище под своим ключом.
function makeAssets(storage, cache) {
  return {
    async upload(blob) {
      const small = await shrinkImage(blob, 720, 0.72).catch(() => blob);
      const url = await blobToDataUrl(small);
      const id = 'ph' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      await storage.set(PHOTO_PREFIX + id, url);
      cache[id] = url;
      return { id };
    },
    async delete(id) { delete cache[id]; await storage.delete(PHOTO_PREFIX + id); },
  };
}

export function mountProject78(host, opts = {}) {
  injectFont();
  const storage = opts.storage || window.storage;
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS}</style>${MAIN_HTML}`;
  const ohost = document.createElement('div');
  ohost.setAttribute('data-p78-overlay', '');
  document.body.appendChild(ohost);
  const oroot = ohost.attachShadow({ mode: 'open' });
  oroot.innerHTML = `<style>${CSS}</style>${OVERLAY_HTML}`;
  const $ = id => root.getElementById(id) || oroot.getElementById(id);
  const qa = sel => [...root.querySelectorAll(sel), ...oroot.querySelectorAll(sel)];
  const activeEl = () => root.activeElement || oroot.activeElement;
  let alive = true;
  const reward = (kind, info) => { try { if (opts.onReward) opts.onReward(kind, info); } catch (e) { console.warn('p78 reward', e); } };
  const photoCache = {};
  const photoUrl = id => photoCache[id] || '';

/* ---------- даты ---------- */
const pad = n => String(n).padStart(2, "0");
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
const TODAY = keyOf(new Date());
const MONTHS = ["янв","фев","мар","апр","мая","июн","июл","авг","сен","окт","ноя","дек"];
const WD = ["вс","пн","вт","ср","чт","пт","сб"];
const fmtDate = k => { const d = parseKey(k); return `${WD[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const r1 = n => Math.round(n * 10) / 10;
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };

/* ---------- программа ---------- */
const DEFAULT_PROFILE = { program: "ulf", foodPrefs: "", age: null, height: 178, startWeight: 90, goalWeight: 78, startDate: "2026-11-02", goalDate: "2027-05-05", stepsGoal: 9000, sleepGoal: 8, bedtime: "23:00", kcalAdjust: 0 };
const WORKOUTS = {
  A: { name: "Силовая A", ex: [
    { k: "squat", n: "Присед со штангой", s: 3, lo: 6, hi: 10, st: 2.5, t: "Стопы на ширине плеч, колени смотрят туда же, куда носки. Спина прямая, садись до параллели бедра с полом." },
    { k: "bench", n: "Жим штанги лёжа", s: 3, lo: 6, hi: 10, st: 2.5, t: "Лопатки сведены и прижаты к скамье. Опускай гриф на низ груди, локти под 45° к корпусу." },
    { k: "latpull", n: "Тяга верхнего блока к груди", s: 3, lo: 8, hi: 12, st: 2.5, t: "Тяни локтями вниз, грудь вперёд, корпусом не раскачивайся." },
    { k: "rdl", n: "Румынская тяга со штангой", s: 3, lo: 8, hi: 12, st: 2.5, t: "Отводи таз назад, гриф скользит по ногам. Колени чуть согнуты, спина не круглится." },
    { k: "plank", n: "Планка", s: 3, lo: 30, hi: 60, st: 10, sec: true, t: "Тело — прямая линия. Напряги живот и ягодицы, не проваливай поясницу." } ] },
  B: { name: "Силовая B", ex: [
    { k: "legpress", n: "Жим ногами в тренажёре", s: 3, lo: 10, hi: 15, st: 5, t: "Поясница прижата к спинке. Колени не сводятся внутрь и не выпрямляются до щелчка." },
    { k: "dbpress", n: "Жим гантелей сидя", s: 3, lo: 8, hi: 12, st: 1, t: "Вес одной гантели. Жми вверх над головой, не прогибайся в пояснице." },
    { k: "dbrow", n: "Тяга гантели в наклоне", s: 3, lo: 8, hi: 12, st: 2, t: "Вес одной гантели. Опора рукой и коленом о скамью, тяни гантель к поясу." },
    { k: "lunge", n: "Выпады с гантелями", s: 3, lo: 8, hi: 12, st: 1, t: "Повторы на каждую ногу. Шаг широкий, колено задней ноги почти касается пола." },
    { k: "crunch", n: "Скручивания на пресс", s: 3, lo: 12, hi: 20, st: 2.5, t: "Подкручивай таз к рёбрам, не тяни голову руками. Без веса — пиши 0." } ] },
  C: { name: "Силовая C", ex: [
    { k: "goblet", n: "Гоблет-присед с гантелью", s: 3, lo: 10, hi: 15, st: 2, t: "Гантель у груди, локти между коленей. Глубоко и подконтрольно." },
    { k: "incline", n: "Жим гантелей на наклонной скамье", s: 3, lo: 8, hi: 12, st: 1, t: "Наклон 30°. Вес одной гантели. Опускай до уровня груди." },
    { k: "cablerow", n: "Тяга горизонтального блока", s: 3, lo: 8, hi: 12, st: 2.5, t: "Спина ровная, тяни к животу, своди лопатки в конце." },
    { k: "assist", n: "Подтягивания в гравитроне", s: 3, lo: 6, hi: 10, st: -5, t: "Пиши вес противовеса. Чем он меньше, тем ты сильнее. Цель к маю — подтягиваться без помощи." },
    { k: "curl", n: "Подъём гантелей на бицепс", s: 2, lo: 10, hi: 15, st: 1, t: "Локти прижаты к корпусу, без рывков." },
    { k: "pushdown", n: "Разгибание рук на блоке", s: 2, lo: 10, hi: 15, st: 2.5, t: "Локти неподвижны, разгибай до конца." } ] }
};
const X = (k, n, s, lo, hi, st, t, alt, extra = {}) => ({ k, n, s, lo, hi, st, t, alt, ...extra });
const EXL = {
  bench: (s = 4) => X("bench", "Жим штанги лёжа", s, 6, 10, 2.5, "Лопатки сведены и прижаты к скамье. Опускай гриф на низ груди, локти под 45° к корпусу.", "жим гантелей лёжа или жим в тренажёре"),
  incline: (s = 3) => X("incline", "Жим гантелей на наклонной скамье", s, 8, 12, 1, "Наклон 30°. Вес одной гантели. Опускай до уровня груди, локти не разводи в стороны.", "жим в тренажёре под углом"),
  fly: () => X("fly", "Сведение рук в кроссовере", 3, 12, 15, 2.5, "Локти чуть согнуты. Своди руки перед грудью, пауза 1 секунда.", "бабочка (пек-дек)"),
  dips: () => X("dips", "Отжимания на брусьях в гравитроне", 3, 6, 12, -5, "Пиши вес противовеса. Корпус чуть вперёд, опускайся до 90° в локтях.", "жим лёжа узким хватом"),
  pushdown: (s = 3) => X("pushdown", "Разгибание рук на блоке", s, 10, 15, 2.5, "Локти прижаты и неподвижны, разгибай до конца.", "отжимания от скамьи"),
  ohtri: () => X("ohtri", "Французский жим гантелью из-за головы", 2, 10, 15, 1, "Сидя, гантель двумя руками. Локти смотрят вверх, не разводи их.", "разгибание из-за головы на блоке"),
  squat: (s = 4) => X("squat", "Присед со штангой", s, 6, 10, 2.5, "Стопы на ширине плеч, колени смотрят туда же, куда носки. Спина прямая, садись до параллели бедра с полом.", "присед в Смите или гоблет-присед"),
  rdl: () => X("rdl", "Румынская тяга со штангой", 3, 8, 12, 2.5, "Отводи таз назад, гриф скользит по ногам. Колени чуть согнуты, спина не круглится.", "гиперэкстензия с блином"),
  legpress: () => X("legpress", "Жим ногами в тренажёре", 3, 10, 15, 5, "Поясница прижата к спинке. Колени не сводятся внутрь и не выпрямляются до щелчка.", "выпады с гантелями"),
  legcurl: () => X("legcurl", "Сгибание ног в тренажёре", 3, 10, 15, 2.5, "Таз прижат к скамье, сгибай плавно, без рывков.", "румынская тяга с гантелями"),
  calf: () => X("calf", "Подъём на носки стоя", 3, 12, 20, 5, "Полная амплитуда: внизу растяжение, вверху пауза 1 секунда.", "носки в тренажёре для жима ногами"),
  dbpress: () => X("dbpress", "Жим гантелей сидя", 3, 8, 12, 1, "Вес одной гантели. Жми вверх над головой, не прогибайся в пояснице.", "жим в тренажёре на плечи"),
  lateral: () => X("lateral", "Махи гантелями в стороны", 3, 12, 20, 1, "Локти чуть согнуты, поднимай до уровня плеч, без раскачки корпусом.", "махи в кроссовере одной рукой"),
  latpull: (s = 4) => X("latpull", "Тяга верхнего блока к груди", s, 8, 12, 2.5, "Тяни локтями вниз, грудь вперёд, корпусом не раскачивайся.", "подтягивания в гравитроне"),
  bbrow: () => X("bbrow", "Тяга штанги в наклоне", 3, 6, 10, 2.5, "Наклон около 45°, спина прямая, тяни гриф к низу живота.", "тяга в тренажёре Хаммер"),
  cablerow: () => X("cablerow", "Тяга горизонтального блока", 3, 8, 12, 2.5, "Спина ровная, тяни к животу, своди лопатки в конце.", "тяга гантели в наклоне"),
  dbrow: () => X("dbrow", "Тяга гантели в наклоне", 3, 8, 12, 2, "Вес одной гантели. Опора рукой и коленом о скамью, тяни к поясу.", "тяга Т-грифа"),
  assist: () => X("assist", "Подтягивания в гравитроне", 3, 6, 10, -5, "Пиши вес противовеса. Чем он меньше, тем ты сильнее. Цель к маю — подтягиваться без помощи.", "тяга верхнего блока узким хватом"),
  rearfly: () => X("rearfly", "Обратные махи на заднюю дельту", 3, 12, 20, 1, "В наклоне, руки чуть согнуты. Разводи в стороны, своди лопатки.", "обратная бабочка"),
  curl: (s = 2) => X("curl", "Подъём гантелей на бицепс", s, 10, 15, 1, "Локти прижаты к корпусу, без рывков.", "сгибания на блоке"),
  bbcurl: () => X("bbcurl", "Подъём штанги на бицепс", 3, 8, 12, 2.5, "Локти неподвижны, корпус не раскачивай.", "подъём гантелей"),
  hammer: () => X("hammer", "Молотки с гантелями", 2, 10, 15, 1, "Ладони смотрят друг на друга, поднимай без рывков.", "канат на блоке"),
  goblet: () => X("goblet", "Гоблет-присед с гантелью", 3, 10, 15, 2, "Гантель у груди, локти между коленей. Глубоко и подконтрольно.", "выпады с гантелями"),
  crunch: () => X("crunch", "Скручивания на пресс", 3, 12, 20, 2.5, "Подкручивай таз к рёбрам, не тяни голову руками. Без веса — пиши 0.", "подъёмы ног в висе"),
  plank: () => X("plank", "Планка", 3, 30, 60, 10, "Тело — прямая линия. Напряги живот и ягодицы, не проваливай поясницу.", "боковая планка", { sec: true })
};
Object.assign(WORKOUTS, {
  U: { name: "Верх тела", ex: [EXL.bench(), EXL.latpull(), EXL.dbpress(), EXL.cablerow(), EXL.pushdown(2), EXL.curl(2)] },
  L: { name: "Низ + пресс", ex: [EXL.squat(), EXL.rdl(), EXL.legpress(), EXL.legcurl(), EXL.calf(), EXL.plank()] },
  F: { name: "Всё тело", ex: [EXL.goblet(), EXL.incline(), EXL.dbrow(), EXL.assist(), EXL.lateral(), EXL.crunch()] },
  CT: { name: "Грудь + трицепс", ex: [EXL.bench(), EXL.incline(), EXL.fly(), EXL.dips(), EXL.pushdown(3), EXL.ohtri()] },
  LS: { name: "Ноги + плечи", ex: [EXL.squat(), EXL.rdl(), EXL.legpress(), EXL.legcurl(), EXL.dbpress(), EXL.lateral(), EXL.calf()] },
  BB: { name: "Спина + бицепс", ex: [EXL.latpull(), EXL.bbrow(), EXL.cablerow(), EXL.assist(), EXL.rearfly(), EXL.bbcurl(), EXL.hammer(), EXL.crunch()] }
});
const CW = new Set(["assist", "dips"]); // противовес: меньше = лучше
const PROGRAMS = {
  ulf: { n: "Верх / Низ / Всё тело", days: { 2: "U", 4: "L", 6: "F" }, why: "Каждая мышца работает 2 раза в неделю. На дефиците калорий так лучше всего сохраняются и растут мышцы, а новичок быстрее ставит технику." },
  split: { n: "Сплит по группам", days: { 2: "CT", 4: "LS", 6: "BB" }, why: "Вт грудь + трицепс, чт ноги + плечи, сб спина + бицепс. Каждая мышца раз в неделю: тоже работает, но мышцы растут медленнее." }
};
const CARDIO_DAYS = { 1: "z2", 3: "int", 5: "long" };
const PROGRAM_FROM = "2026-11-04";
const isStr = pl => !!WORKOUTS[pl];
const SLOTS = [["b", "Завтрак", 0.25, 0.28], ["l", "Обед", 0.35, 0.28], ["s", "Перекус", 0.1, 0.16], ["d", "Ужин", 0.3, 0.28]];
const SLOT_NAME = Object.fromEntries(SLOTS.map(x => [x[0], x[1]]));
const slotByHour = h => h < 11 ? "b" : h < 16 ? "l" : h < 18 ? "s" : "d";
const slotOf = m => SLOT_NAME[m.slot] ? m.slot : slotByHour(new Date(m.t || Date.now()).getHours());
const EX_BY_KEY = Object.fromEntries(Object.values(WORKOUTS).flatMap(w => w.ex.map(e => [e.k, e])));
const PLAN_LABEL = { A: "Силовая A", B: "Силовая B", C: "Силовая C", U: "Верх тела", L: "Низ + пресс", F: "Всё тело", CT: "Грудь + трицепс", LS: "Ноги + плечи", BB: "Спина + бицепс", cardio: "Кардио", rest: "Отдых" };
const STRENGTH_WD = [1, 3, 5]; // пн ср пт
const CARDIO_WD = [2, 4, 6];   // вт чт сб

/* ---------- состояние и сохранение ---------- */
const state = { profile: { ...DEFAULT_PROFILE }, days: {}, date: TODAY, tab: opts.initialTab || "today", ai: null, aiImages: false, chat: [], sheet: null, sub: { ...(opts.initialSub || {}) }, slot: slotByHour(new Date().getHours()), nextOpts: null, nextBusy: false, menuBusy: false, menuDay: null, autoNext: false, foodDraft: null, busy: false, err: "", assets: null, photoSel: null, confirmDel: null, reviewing: false, loaded: false, ioText: "", ioMsg: "" };
const day = k => (state.days[k] ||= { meals: [] });
const peek = k => state.days[k] || { meals: [] };

let saveTimer = 0, saving = Promise.resolve(), dirty = false;
function setSync(mode, text) {
  const el = $("sync"); if (!el) return;
  el.className = "syncdot" + (mode === "cloud" ? " cloud" : "");
  el.title = text || (mode === "cloud" ? "Сохранено в Телеграме" : "Сохраняю…");
}
function payload() { return JSON.stringify({ profile: state.profile, days: state.days }); }
function writeNow() {
  if (!state.loaded || !storage) return saving;
  clearTimeout(saveTimer); dirty = false;
  const body = payload();
  saving = saving.then(() => storage.set(P78_KEY, body)).then(() => setSync("cloud")).catch(e => { console.warn("p78 save", e); setSync("local", "Не сохранилось, попробую снова"); dirty = true; });
  return saving;
}
function saveLocal() {
  if (!state.loaded) return;
  dirty = true; setSync("local", "Сохраняю…");
  clearTimeout(saveTimer); saveTimer = setTimeout(writeNow, 600);
}
function persist() { saveLocal(); }
const saveDay = () => saveLocal();
function removeDoc() { saveLocal(); }

async function loadAll() {
  let raw = null;
  try { const r = storage ? await storage.get(P78_KEY) : null; raw = r && r.value ? JSON.parse(r.value) : null; } catch (e) { console.warn("p78 load", e); }
  if (!alive) return;
  if (raw) { state.profile = { ...DEFAULT_PROFILE, ...raw.profile }; state.days = raw.days || {}; }
  else if (!state.days[DEFAULT_PROFILE.startDate]?.weight) { day(DEFAULT_PROFILE.startDate).weight = DEFAULT_PROFILE.startWeight; }
  for (const ph of state.profile.photos || []) {
    try { const r = await storage.get(PHOTO_PREFIX + ph.id); if (r && r.value) photoCache[ph.id] = r.value; } catch (e) { /* фото недоступно */ }
  }
  if (!alive) return;
  state.loaded = true; setSync("cloud");
  if (!raw) saveLocal();
  render();
}

/* ---------- расчёты ---------- */
function weights() {
  return Object.entries(state.days).filter(([, d]) => num(d.weight) != null).map(([k, d]) => ({ k, w: num(d.weight) })).sort((a, b) => a.k < b.k ? -1 : 1);
}
function avgAt(list, k, span = 7) {
  const xs = list.filter(p => p.k <= k && diffDays(p.k, k) < span);
  return xs.length ? xs.reduce((s, p) => s + p.w, 0) / xs.length : null;
}
function currentWeight(k = state.date) {
  const ws = weights().filter(p => p.k <= k);
  return avgAt(ws, k) ?? (ws.length ? ws[ws.length - 1].w : state.profile.startWeight);
}
function weeklyRate() {
  const ws = weights().filter(p => diffDays(p.k, TODAY) < 21 && p.k <= TODAY);
  if (ws.length < 4 || diffDays(ws[0].k, ws[ws.length - 1].k) < 7) return null;
  const xs = ws.map(p => diffDays(state.profile.startDate, p.k)), ys = ws.map(p => p.w);
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  let nume = 0, den = 0; xs.forEach((x, i) => { nume += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
  return den ? nume / den * 7 : null;
}
function targets(k = state.date) {
  const p = state.profile, w = currentWeight(k), age = p.age || 25;
  const bmr = 10 * w + 6.25 * p.height - 5 * age + 5;
  const tdee = bmr * 1.5;
  const daysLeft = Math.max(14, diffDays(k, p.goalDate));
  const need = Math.max(0, w - p.goalWeight) * 7700 / daysLeft;
  const deficit = Math.min(700, Math.max(350, need));
  const rec = isRecovery(k), dt = dayType(k), shift = rec ? 0 : DAY_SHIFT[dt];
  const kcal = Math.round((tdee - (rec ? 0 : deficit) + (p.kcalAdjust || 0) + shift) / 50) * 50;
  const prot = Math.round(w * 1.8 / 5) * 5, fat = Math.round(w * 0.8), carb = Math.max(80, Math.round((kcal - prot * 4 - fat * 9) / 4));
  const water = Math.round(w * 0.033 * 4) / 4;
  return { kcal, prot, fat, carb, water, tdee: Math.round(tdee), deficit: Math.round(rec ? 0 : deficit), rec, dayType: dt, shift };
}
function totals(k) {
  return (peek(k).meals || []).reduce((s, m) => ({ kcal: s.kcal + (+m.kcal || 0), p: s.p + (+m.p || 0), f: s.f + (+m.f || 0), c: s.c + (+m.c || 0) }), { kcal: 0, p: 0, f: 0, c: 0 });
}
function strengthIndex(k) {
  let n = 0, cur = state.profile.startDate;
  while (cur < k) { const d = peek(cur); const pl = d.plan; if (pl ? /^[ABC]$/.test(pl) : STRENGTH_WD.includes(parseKey(cur).getDay())) n++; cur = addDays(cur, 1); }
  return n;
}
function legacyPlan(k) {
  const wd = parseKey(k).getDay();
  if (STRENGTH_WD.includes(wd)) return ["A", "B", "C"][strengthIndex(k) % 3];
  if (CARDIO_WD.includes(wd)) return "cardio";
  return "rest";
}
function planFor(k) {
  const d = peek(k); if (d.plan && (isStr(d.plan) || PLAN_LABEL[d.plan])) return d.plan;
  if (k < PROGRAM_FROM) return legacyPlan(k);
  const wd = parseKey(k).getDay(), prog = PROGRAMS[state.profile.program] || PROGRAMS.ulf;
  if (prog.days[wd]) return prog.days[wd];
  if (CARDIO_DAYS[wd]) return "cardio";
  return "rest";
}
const weekNo = k => Math.floor(diffDays(state.profile.startDate, k) / 7) + 1;
function phase(k) {
  const w = weekNo(k);
  if (RECOVERY_WEEKS.includes(w)) return { n: "Неделя восстановления", t: "Вес −10%, подходов вдвое меньше, еда на уровне расхода. Тело восстанавливается, чтобы дальше расти." };
  if (w <= 4) return { n: "Фаза 1 · Техника", t: "Веса умеренные, оставляй 3 повтора в запасе. Главное — правильное движение." };
  if (w <= 17) return { n: "Фаза 2 · Прогрессия", t: "В первом упражнении +1 подход. Последние 1–2 повтора тяжёлые. Добавляй вес по подсказкам." };
  return { n: "Фаза 3 · Финиш", t: "Держи рабочие веса, кардио длиннее. Мышцы сохраняются, жир уходит быстрее." };
}
function cardioPlan(k) {
  const wd = parseKey(k).getDay(), w = weekNo(k), type = CARDIO_DAYS[wd] || "z2";
  if (type === "int") {
    const steps = [[2, "8 × (1 мин бег + 2 мин шаг)", 24], [4, "6 × (2 мин бег + 2 мин шаг)", 24], [6, "5 × (3 мин бег + 2 мин шаг)", 25], [8, "4 × (5 мин бег + 2 мин шаг)", 28], [10, "3 × (8 мин бег + 2 мин шаг)", 30], [14, "20 мин лёгкого бега без остановок", 20], [99, "25–30 мин лёгкого бега без остановок", 30]];
    const [, txt, min] = steps.find(x => w <= x[0]);
    return { type, n: "Интервалы: бег + шаг", min: min + 10, hr: "130–155", txt: `Разминка 5 минут быстрым шагом, затем <b>${txt}</b>, заминка 5 минут. Бег медленный: можешь говорить короткими фразами.` };
  }
  if (type === "long") { const min = w <= 4 ? 45 : w <= 12 ? 55 : 60; return { type, n: "Длинное кардио", min, hr: "115–135", txt: `<b>${min} минут</b> в ровном лёгком темпе: ходьба в горку, эллипс или велотренажёр. Можно на улице быстрым шагом.` }; }
  const min = w <= 4 ? 35 : w <= 16 ? 40 : 45;
  return { type, n: "Ходьба в горку", min, hr: "120–140", txt: `Дорожка: наклон 8–12%, скорость 5–5,5 км/ч, <b>${min} минут</b>. За поручни не держись.` };
}
function lastPerf(exKey, before) {
  const ks = Object.keys(state.days).filter(k => k < before).sort().reverse();
  for (const k of ks) { const s = state.days[k].workout?.sets?.[exKey]; if (s && s.some(x => x.done && num(x.w) != null)) return { k, sets: s.filter(x => x.done) }; }
  return null;
}
function suggestion(ex, before) {
  const last = lastPerf(ex.k, before);
  if (!last) return { w: null, txt: ex.sec ? `Начни с ${ex.lo} сек. Держи, пока сохраняется ровная спина.` : `Первый раз: подбери вес, с которым ${ex.hi} повторов — тяжело, но технично.` };
  const w = Math.max(...last.sets.map(s => num(s.w) ?? 0));
  const allTop = last.sets.length >= ex.s && last.sets.every(s => (num(s.r) ?? 0) >= ex.hi);
  if (ex.sec) return allTop ? { w, txt: `В прошлый раз все подходы по ${ex.hi} сек. Сегодня держи на 10 сек дольше или добавь блин на спину.` } : { w, txt: `Прошлый раз: до ${Math.max(...last.sets.map(s => num(s.r) ?? 0))} сек. Добирай до ${ex.hi}.` };
  if (allTop) { const nw = Math.max(0, r1(w + ex.st)); return { w: nw, txt: `Все подходы по ${ex.hi}+ — ${ex.st < 0 ? "уменьши противовес" : "добавь вес"}: ${nw} кг × ${ex.lo}+ повторов.` }; }
  const best = last.sets.map(s => num(s.r) ?? 0).join("/");
  return { w, txt: `Прошлый раз ${w} кг: ${best}. Оставь вес и добирай повторы до ${ex.hi} в каждом подходе.` };
}
const GOOD = 6; // из 8 пунктов — день засчитан
const tMin = t => { const [h, m] = String(t).split(":").map(Number); return ((h + 24 - 18) % 24) * 60 + (m || 0); };
function sleepHours(bed, wake) { if (!bed || !wake) return null; const [bh, bm] = bed.split(":").map(Number), [wh, wm] = wake.split(":").map(Number); return r1(((wh * 60 + wm - bh * 60 - bm + 1440) % 1440) / 60); }
function dayScore(k) {
  const d = peek(k), t = targets(k), tot = totals(k), pl = planFor(k), p = state.profile, has = d.meals?.length > 0;
  const steps = num(d.steps) ?? 0, sl = num(d.sleep) ?? 0, onTime = d.bed ? tMin(d.bed) <= tMin(p.bedtime) + 30 : false;
  const move = pl === "rest" ? steps >= 6000 : pl === "cardio" ? !!d.cardio?.done : !!d.workout?.done;
  const items = [
    { g: "food", n: "Калории в норме ±10%", ok: has && Math.abs(tot.kcal - t.kcal) <= t.kcal * 0.1, half: has && tot.kcal < t.kcal * 1.15, v: `${Math.round(tot.kcal)} / ${t.kcal}` },
    { g: "food", n: "Белок", ok: tot.p >= t.prot * 0.9, half: tot.p >= t.prot * 0.6, v: `${Math.round(tot.p)} / ${t.prot} г` },
    { g: "food", n: "Овощи в 2+ приёмах", ok: !!d.veg, v: d.veg ? "да" : "—" },
    { g: "food", n: "Без сладкого, фастфуда, алкоголя", ok: !!d.clean, v: d.clean ? "да" : "—" },
    { g: "sleep", n: "Сон 7+ часов", ok: sl >= 7, half: sl >= 6, v: d.sleep ? `${d.sleep} ч` : "—" },
    { g: "sleep", n: `Отбой до ${p.bedtime}`, ok: onTime, v: d.bed || "—" },
    { g: "move", n: pl === "rest" ? "Отдых: прогулка 6000+" : pl === "cardio" ? "Кардио" : "Силовая", ok: move, v: PLAN_LABEL[pl] },
    { g: "move", n: "Шаги", ok: steps >= p.stepsGoal, half: steps >= p.stepsGoal * 0.6, v: `${steps} / ${p.stepsGoal}` }
  ];
  return { items, score: items.filter(i => i.ok).length, max: items.length };
}
/* серия с «заморозкой»: один пропуск в неделю не обнуляет серию */
function streakInfo() {
  let n = 0, k = TODAY; const used = new Set();
  if (dayScore(k).score < GOOD) k = addDays(k, -1);
  while (k >= state.profile.startDate) {
    if (dayScore(k).score >= GOOD) n++;
    else { const wk = weekNo(k); if (used.has(wk) || n === 0 && k < addDays(TODAY, -1)) break; used.add(wk); }
    k = addDays(k, -1);
  }
  return { n, freezeUsed: used.has(weekNo(TODAY)) };
}
const streak = () => streakInfo().n;
function bestStreak() {
  let best = 0, cur = 0;
  for (let k = state.profile.startDate; k <= TODAY; k = addDays(k, 1)) { if (dayScore(k).score >= GOOD) { cur++; best = Math.max(best, cur); } else cur = 0; }
  return best;
}
function maxRun(test) {
  let best = 0, cur = 0;
  for (let k = state.profile.startDate; k <= TODAY; k = addDays(k, 1)) { if (test(k)) { cur++; best = Math.max(best, cur); } else cur = 0; }
  return best;
}
/* личные рекорды: расчётный максимум (вес × (1 + повторы/30)), для планки — секунды */
function records() {
  const best = {}, byDay = {}; let count = 0;
  for (const k of Object.keys(state.days).sort()) {
    for (const [exk, arr] of Object.entries(state.days[k].workout?.sets || {})) {
      const ex = EX_BY_KEY[exk]; if (!ex || CW.has(ex.k) || !Array.isArray(arr)) continue;
      const vals = arr.filter(x => x?.done).map(x => ex.sec ? num(x.r) : (num(x.w) != null && num(x.r) > 0 ? num(x.w) * (1 + num(x.r) / 30) : null)).filter(v => v > 0);
      if (!vals.length) continue;
      const v = Math.max(...vals);
      if (!best[exk]) best[exk] = { v, k };
      else if (v > best[exk].v + 0.01) { best[exk] = { v, k }; count++; byDay[k] = (byDay[k] || 0) + 1; }
    }
  }
  return { count, byDay, best };
}
const LEVELS = [[0, "Новичок"], [450, "Ученик"], [1200, "Любитель"], [2400, "Регуляр"], [4200, "Стальной"], [6800, "Атлет"], [10500, "Машина"], [15000, "Зверь"], [21000, "Легенда"]];
function xpTotal() {
  const rec = records(); let xp = 0;
  for (let k = state.profile.startDate; k <= TODAY; k = addDays(k, 1)) {
    const d = peek(k), ds = dayScore(k), sc = ds.score;
    xp += ds.items.reduce((a, i) => a + (i.ok ? (i.g === "move" ? 10 : 15) : 0), 0) + (sc === ds.max ? 20 : 0) + (d.workout?.done || d.cardio?.done ? 30 : 0) + (num(d.weight) != null ? 5 : 0) + (rec.byDay[k] || 0) * 15;
  }
  return xp;
}
function levelOf(xp) {
  let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
  const next = LEVELS[i + 1];
  return { i, name: LEVELS[i][1], from: LEVELS[i][0], to: next ? next[0] : null, nextName: next ? next[1] : null };
}
function weekRange(k) { const wd = (parseKey(k).getDay() + 6) % 7; const mon = addDays(k, -wd); return [mon, addDays(mon, 6)]; }
function weekStats(k) {
  const [a, b] = weekRange(k); let s = 0, c = 0, ps = 0, pc = 0, good = 0; const sl = [];
  for (let x = a; x <= b; x = addDays(x, 1)) {
    const d = peek(x), pl = planFor(x);
    if (isStr(pl)) ps++; if (pl === "cardio") pc++;
    if (d.workout?.done) s++; if (d.cardio?.done) c++;
    if (x <= TODAY && dayScore(x).score >= GOOD) good++;
    if (num(d.sleep) != null) sl.push(num(d.sleep));
  }
  const sleep = sl.length ? sl.reduce((x, y) => x + y) / sl.length : null;
  return { a, b, s, c, ps, pc, good, sleep, perfect: s >= ps && c >= pc && good >= 5 };
}
function minAvg() { const ws = weights(); return ws.length ? Math.min(...ws.map(pt => avgAt(ws, pt.k))) : state.profile.startWeight; }
function milestones() {
  const p = state.profile, out = []; const low = minAvg();
  for (let m = Math.floor(p.startWeight) - 2; m > p.goalWeight; m -= 2) out.push(m);
  out.push(p.goalWeight);
  let nextSet = false;
  return out.map(m => { const done = low <= m + 0.05; const next = !done && !nextSet; if (next) nextSet = true; return { m, done, next, reward: p.rewards?.[m] || "" }; });
}
function badges() {
  const p = state.profile, rec = records(), days = Object.entries(state.days).filter(([k]) => k <= TODAY);
  const wk = days.filter(([, d]) => d.workout?.done).length, cd = days.filter(([, d]) => d.cardio?.done).length;
  const lost = p.startWeight - minAvg(), bs = bestStreak();
  const prot = maxRun(k => totals(k).p >= targets(k).prot * 0.9), sleep = maxRun(k => (num(peek(k).sleep) ?? 0) >= 7);
  const pull = days.some(([, d]) => (d.workout?.sets?.assist || []).some(x => x?.done && num(x.w) === 0 && num(x.r) >= 1));
  let perfect = 0; for (let k = weekRange(p.startDate)[0]; k <= TODAY; k = addDays(k, 7)) if (weekRange(k)[1] < TODAY || k === weekRange(TODAY)[0]) { if (weekStats(k).perfect) perfect++; }
  return [
    { id: "w1", m: "1", n: "Первая тренировка", ok: wk >= 1 },
    { id: "w10", m: "×10", n: "10 силовых", ok: wk >= 10 },
    { id: "w30", m: "×30", n: "30 силовых", ok: wk >= 30 },
    { id: "w60", m: "×60", n: "60 силовых", ok: wk >= 60 },
    { id: "c20", m: "К20", n: "20 кардио", ok: cd >= 20 },
    { id: "s3", m: "3д", n: "Серия 3 дня", ok: bs >= 3 },
    { id: "s7", m: "7д", n: "Серия неделя", ok: bs >= 7 },
    { id: "s14", m: "14д", n: "Серия 2 недели", ok: bs >= 14 },
    { id: "s30", m: "30д", n: "Серия месяц", ok: bs >= 30 },
    { id: "l1", m: "−1", n: "Минус 1 кг", ok: lost >= 1 },
    { id: "l3", m: "−3", n: "Минус 3 кг", ok: lost >= 3 },
    { id: "l5", m: "−5", n: "Минус 5 кг", ok: lost >= 5 },
    { id: "l8", m: "−8", n: "Минус 8 кг", ok: lost >= 8 },
    { id: "l12", m: "78", n: "Цель: 78 кг", ok: lost >= p.startWeight - p.goalWeight - 0.05 },
    { id: "pr1", m: "PR", n: "Первый рекорд", ok: rec.count >= 1 },
    { id: "pr10", m: "PR10", n: "10 рекордов", ok: rec.count >= 10 },
    { id: "pr30", m: "PR30", n: "30 рекордов", ok: rec.count >= 30 },
    { id: "pro7", m: "Б7", n: "Белок 7 дней подряд", ok: prot >= 7 },
    { id: "cl7", m: "Ч7", n: "7 дней без сладкого", ok: maxRun(k => !!peek(k).clean) >= 7 },
    { id: "cl30", m: "Ч30", n: "30 дней без сладкого", ok: maxRun(k => !!peek(k).clean) >= 30 },
    { id: "kc14", m: "К14", n: "Калории в норме 14 дней", ok: maxRun(k => dayScore(k).items[0].ok) >= 14 },
    { id: "bed7", m: "23", n: "Отбой вовремя 7 дней", ok: maxRun(k => dayScore(k).items[5].ok) >= 7 },
    { id: "sl7", m: "Z7", n: "Сон 7+ ч неделю", ok: sleep >= 7 },
    { id: "pw1", m: "★", n: "Идеальная неделя", ok: perfect >= 1 },
    { id: "pw4", m: "★4", n: "4 идеальные недели", ok: perfect >= 4 },
    { id: "pull", m: "↑", n: "Подтянулся без гравитрона", ok: pull }
  ];
}
function toast(title, sub, cls = "") {
  const box = $("toasts"); if (!box) return;
  const el = document.createElement("div");
  el.className = "toast " + cls; el.innerHTML = `<b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}`;
  box.append(el); setTimeout(() => el.remove(), 4200);
}
/* вызывается только после действий человека: новые достижения, уровни и засчитанный день → награды в Life RPG */
function celebrate() {
  const p = state.profile, got = badges().filter(b => b.ok), lv = levelOf(xpTotal()).i;
  if (!Array.isArray(p.seen)) { p.seen = got.map(b => b.id); p.lvl = lv; persist("profile"); }
  else {
    const seen = new Set(p.seen), fresh = got.filter(b => !seen.has(b.id));
    fresh.forEach(b => { toast("Новое достижение", b.n); reward("badge", { id: b.id, title: b.n }); });
    let changed = fresh.length > 0;
    if (changed) p.seen = [...p.seen, ...fresh.map(b => b.id)];
    if (lv > (p.lvl ?? 0)) { toast(`Уровень ${lv + 1}: ${LEVELS[lv][1]}`, "Так держать. Следующий уже ближе."); reward("level", { level: lv + 1, title: LEVELS[lv][1] }); p.lvl = lv; changed = true; }
    if (changed) persist("profile");
  }
  if (state.date <= TODAY && dayScore(state.date).score >= GOOD) reward("day", { date: state.date });
}

/* ---------- компоненты ---------- */
const bar = (v, max, cls = "") => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0))}%"></i></div>`;
function slotTargets(t) { return Object.fromEntries(SLOTS.map(([id, , fk, fp]) => [id, { kcal: Math.round(t.kcal * fk / 10) * 10, p: Math.round(t.prot * fp) }])); }
function slotTotals(k) {
  const out = Object.fromEntries(SLOTS.map(([id]) => [id, { kcal: 0, p: 0, items: [] }]));
  (peek(k).meals || []).forEach((m, i) => { const o = out[slotOf(m)]; o.kcal += +m.kcal || 0; o.p += +m.p || 0; o.items.push({ m, i }); });
  return out;
}
function recentFoods() {
  const recent = [], seen = new Set();
  Object.keys(state.days).sort().reverse().forEach(dk => (state.days[dk].meals || []).slice().reverse().forEach(m => {
    const key = String(m.name).toLowerCase();
    if (!seen.has(key) && recent.length < 10) { seen.add(key); recent.push(m); }
  }));
  return recent;
}
const togBtn = (f, on, title, sub) => `<button type="button" class="tog" data-act="tog" data-f="${f}" aria-pressed="${!!on}"><span class="dot">${on ? "✓" : ""}</span><span style="flex:1"><b style="font-weight:600">${title}</b>${sub ? `<br><span class="small muted">${sub}</span>` : ""}</span></button>`;
function wakeTarget(p) { const [h, m] = p.bedtime.split(":").map(Number); const t = (h * 60 + m + p.sleepGoal * 60) % 1440; return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`; }

const IC = {
  flame: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F2414F" d="M12.6 2.2c.4 3 3.2 4.7 4.5 7.3 1.6 3.2.4 7.6-3.4 9.1-4 1.6-8.7-.8-9.3-5.1-.4-2.6.8-4.6 2.2-6 .2 1.9 1.1 3 2.3 3.4-.9-3.3.9-6.1 3.7-8.7z"/><path fill="#1C1C1F" d="M12.3 12.2c1.3 1.3 2.4 2.5 2.1 4.3-.3 1.6-1.8 2.4-3.1 2.1-1.5-.3-2.4-1.9-1.9-3.4.3-1.1 1.5-1.9 2.9-3z"/></svg>`,
  drop: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F6C431" d="M12 2.8c3.6 4.3 6.3 7.8 6.3 11a6.3 6.3 0 0 1-12.6 0c0-3.2 2.7-6.7 6.3-11z"/><path d="M14.8 13.8a3 3 0 0 1-2.6 3.1" stroke="#1C1C1F" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`,
  meat: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="#3E8EFF"><ellipse cx="15.2" cy="8.8" rx="6" ry="5.6" transform="rotate(-40 15.2 8.8)"/><path d="M11.3 11.3l-4.8 4.8" stroke="#3E8EFF" stroke-width="3.4" stroke-linecap="round"/><circle cx="4.6" cy="16.4" r="1.9"/><circle cx="7.4" cy="19.4" r="1.9"/></g><path d="M16.6 6.2a2.6 2.6 0 0 1 1.6 2.6" stroke="#1C1C1F" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
  bread: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#2EC48D" d="M4.2 19.8c-1.9-1.9-.9-6.2 3.6-10.7s8.8-5.5 10.7-3.6.9 6.2-3.6 10.7-8.8 5.5-10.7 3.6z"/><path d="M9.2 9.6l2.6 2.6M12.4 7l2.6 2.6M6.8 12.8l2.6 2.6" stroke="#1C1C1F" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  glass: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3E8EFF" d="M5.5 3.5h13l-1.6 15.7a2 2 0 0 1-2 1.8H9.1a2 2 0 0 1-2-1.8z"/><path d="M9.4 8.5v5.5" stroke="#1C1C1F" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  shoe: `<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path fill="#3E8EFF" d="M5.5 16.2l1.6-7.2c.2-.8 1-1.1 1.7-.7l2.6 1.6 1.8-2.2 6.6 5.2c2 .4 3.7 1.3 3.7 3v.6H5.5z"/><path d="M1.5 12.5h4M.8 15.5h4M2.5 18.5h4" stroke="#3E8EFF" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  dumbbell: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="#2EC48D"><rect x="1.5" y="9" width="3" height="6" rx="1"/><rect x="4.6" y="6.5" width="3.4" height="11" rx="1.2"/><rect x="16" y="6.5" width="3.4" height="11" rx="1.2"/><rect x="19.5" y="9" width="3" height="6" rx="1"/><rect x="8" y="10.8" width="8" height="2.4" rx="1"/></g></svg>`,
  moon: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#F6C431" d="M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1z"/></svg>`,
  scale: `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.5" fill="#A98BFF"/><path d="M7.8 11a4.2 4.2 0 0 1 8.4 0" stroke="#1C1C1F" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M12 11l1.6-2.2" stroke="#1C1C1F" stroke-width="2" stroke-linecap="round"/></svg>`
};
const fmtK = n => Math.round(n).toLocaleString("ru-RU");
function plateRing(v, max) {
  const r = 62, c = 2 * Math.PI * r, f = Math.min(1, max ? v / max : 0), over = v > max * 1.1;
  return `<svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label="Съедено ${Math.round(v)} из ${max} ккал">
    <circle cx="75" cy="75" r="${r}" fill="none" stroke="#3A3A40" stroke-width="10"/>
    ${f > 0 ? `<circle cx="75" cy="75" r="${r}" fill="none" stroke="${over ? "#F6C431" : "#F2414F"}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 75 75)"/>` : ""}
    <text x="75" y="76" text-anchor="middle" font-weight="800" font-size="28" fill="#FFFFFF" letter-spacing="-1">${fmtK(Math.abs(max - v))}</text>
    <text x="75" y="96" text-anchor="middle" font-size="11.5" fill="#8D8D95">${v > max ? "ккал сверх нормы" : "ккал осталось"}</text></svg>`;
}
function weekDone(k) {
  const [a] = weekRange(k), out = [];
  for (let i = 0; i < 7; i++) { const x = addDays(a, i), d = peek(x); out.push({ x, on: !!(d.workout?.done || d.cardio?.done) }); }
  return out;
}
const kcalFromSteps = (steps, w) => Math.round(steps * w * 0.0005); // ~0,045 ккал на шаг при 90 кг

/* ---------- экраны ---------- */
function viewToday() {
  const k = state.date, d = peek(k), p = state.profile, t = targets(k), tot = totals(k), pl = planFor(k), sc = dayScore(k);
  const cw = currentWeight(TODAY), lost = p.startWeight - cw, total = p.startWeight - p.goalWeight;
  const daysLeft = Math.max(0, diffDays(TODAY, p.goalDate)), lv = levelOf(xpTotal());
  const segOn = Math.round(Math.min(1, t.kcal ? tot.kcal / t.kcal : 0) * 14);
  const steps = num(d.steps) ?? 0, sf = Math.min(1, steps / p.stepsGoal);
  const wk = weekDone(k), wkN = wk.filter(x => x.on).length;
  const water = r1(num(d.water) ?? 0);
  const left = Math.round(t.kcal - tot.kcal);
  return `
  <section class="card hero compact">
    <div class="row between" style="align-items:flex-end">
      <div><div class="label">До ${p.goalWeight} кг осталось</div><div class="big num">${r1(Math.max(0, cw - p.goalWeight))} кг</div></div>
      <div class="hstats"><div><b class="num">${streak()}</b><span>серия</span></div><div><b class="num">${daysLeft}</b><span>дней</span></div><a href="#goals"><b class="num">${lv.i + 1}</b><span>уровень</span></a></div>
    </div>
    ${bar(Math.max(0, lost), total)}
  </section>
  ${p.why ? `<section class="card" style="padding:16px 20px"><div class="label">Зачем мне это</div><div class="small" style="white-space:pre-wrap">${esc(p.why)}</div></section>` : ""}

  <div class="tiles">
    <a class="tile" href="#food" aria-label="Съедено ${fmtK(tot.kcal)} из ${t.kcal} ккал">
      ${IC.flame}
      <div class="segs">${Array.from({ length: 14 }, (_, i) => `<i class="${i < segOn ? "on" : ""}"></i>`).join("")}</div>
      <div><div class="foot"><span class="label">Съедено</span><b>${fmtK(tot.kcal)}</b></div><div class="sub">${left >= 0 ? `осталось ${fmtK(left)} ккал` : `<span class="over">перебор ${fmtK(-left)}</span>`}</div></div>
    </a>
    <button type="button" class="tile" data-act="sheet" data-v="steps" aria-label="Шаги: ${steps}. Изменить">
      <div class="gauge"><svg width="116" height="62" viewBox="0 0 116 62" aria-hidden="true">
        <path d="M10 57a48 48 0 0 1 96 0" fill="none" stroke="#34343A" stroke-width="9" stroke-linecap="round"/>
        ${sf > 0 ? `<path d="M10 57a48 48 0 0 1 96 0" fill="none" stroke="#3E8EFF" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="${sf * 100} 100"/>` : ""}
      </svg><span style="margin-top:22px">${IC.shoe}</span></div>
      <div><div class="foot"><span class="label">Шаги</span><b>${fmtK(steps)}</b></div><div class="sub">${steps ? `≈ ${kcalFromSteps(steps, cw)} ккал сожжено` : "нажми, чтобы вписать"}</div></div>
    </button>
    <div class="tile">
      <div class="row between"><span class="glass">${IC.glass}</span><span class="wctl"><button type="button" data-act="water" data-v="-0.25" aria-label="Меньше воды">−</button><button type="button" data-act="water" data-v="0.25" aria-label="Больше воды">+</button></span></div>
      <div><div class="foot"><span class="label">Вода, л</span><b>${water}</b></div><div class="sub">цель ${t.water} л · + это стакан</div></div>
    </div>
    <button type="button" class="tile" data-act="sheet" data-v="sleep" aria-label="Сон. Изменить">
      ${IC.moon}
      <div class="sub">${d.bed && d.wake ? `${esc(d.bed)} → ${esc(d.wake)}` : `отбой в ${esc(p.bedtime)}`}</div>
      <div><div class="foot"><span class="label">Сон</span><b class="${d.sleep && d.sleep < 7 ? "over" : ""}">${d.sleep ? `${d.sleep} ч` : "—"}</b></div><div class="sub">${d.sleep ? (d.sleep >= 7 ? "норма" : "мало, ляг пораньше") : "нажми, чтобы вписать"}</div></div>
    </button>
    <button type="button" class="tile" data-act="sheet" data-v="weight" aria-label="Вес. Изменить">
      ${IC.scale}
      <div><div class="foot"><span class="label">Вес</span><b>${d.weight ?? "—"}</b></div><div class="sub">${d.weight ? `среднее ${r1(cw)} кг` : "утром, натощак"}</div></div>
    </button>
    <a class="tile" href="#gym" aria-label="${PLAN_LABEL[pl]}. Тренировок на неделе: ${wkN}">
      ${IC.dumbbell}
      <div class="wdots">${wk.map(x => `<i class="${x.on ? "on" : ""} ${x.x === TODAY ? "today" : ""}"></i>`).join("")}</div>
      <div><div class="foot"><span class="label">Неделя</span><b>${wkN}</b></div><div class="sub">сегодня: ${PLAN_LABEL[pl].toLowerCase()}</div></div>
    </a>
  </div>

  <section class="card">
    <div class="row between"><h2>Контроль питания</h2><span class="label">${fmtDate(k)}</span></div>
    <div class="plate">
      <div class="center">${plateRing(tot.kcal, t.kcal)}</div>
      <div class="chipm tl">${IC.flame}<div><b>${fmtK(tot.kcal)}</b><span>из ${fmtK(t.kcal)}</span></div></div>
      <div class="chipm tr">${IC.drop}<div><b>${Math.round(tot.f)}г</b><span>Жиры · ${t.fat}</span></div></div>
      <div class="chipm bl">${IC.meat}<div><b>${Math.round(tot.p)}г</b><span>Белки · ${t.prot}</span></div></div>
      <div class="chipm br">${IC.bread}<div><b>${Math.round(tot.c)}г</b><span>Углев. · ${t.carb}</span></div></div>
    </div>
    <div class="grid2"><button type="button" class="btn" data-act="goAdd">Добавить еду</button>${state.ai ? `<button type="button" class="dashed" data-act="goNext">Что съесть?</button>` : `<a class="btn ghost" href="#food">Дневник</a>`}</div>
  </section>

  <button type="button" class="card habitcard" data-act="sheet" data-v="habits">
    <div class="row between"><h2>Привычки дня</h2><span class="num" style="font-size:20px;font-weight:700">${sc.score}<span class="muted">/${sc.max}</span></span></div>
    <div class="hdots">${sc.items.map(i => `<i class="${i.ok ? "ok" : i.half ? "half" : ""}" title="${esc(i.n)}"></i>`).join("")}</div>
    <div class="small muted">${sc.score >= GOOD ? "День засчитан, серия продолжается. В игре: +20 опыта." : `Ещё ${GOOD - sc.score} до зачёта дня. Нажми, чтобы отметить.`}</div>
  </button>`;
}

function sheetHTML() {
  const k = state.date, d = peek(k), p = state.profile, cw = currentWeight(TODAY), sc = dayScore(k);
  const head = (title, sub) => `<div class="grab"></div><div class="row between"><h2>${title}</h2><button type="button" class="x" data-act="sheetClose" aria-label="Закрыть">×</button></div>${sub ? `<div class="small muted">${sub}</div>` : ""}`;
  const done = `<button type="button" class="btn" data-act="sheetClose">Готово</button>`;
  if (state.sheet === "steps") {
    const steps = num(d.steps) ?? 0;
    return `${head("Шаги за день", fmtDate(k))}
      <label class="field"><span class="label">Сколько шагов</span><input id="sh-steps" inputmode="numeric" data-day="steps" placeholder="${p.stepsGoal}" value="${esc(d.steps ?? "")}"></label>
      <div class="notice small">Игра не может сама читать шагомер телефона. Вечером открой «Здоровье», Google Fit или приложение часов и перепиши сюда число шагов.</div>
      <div class="small muted">Цель — ${fmtK(p.stepsGoal)} шагов. ${steps ? `Это примерно ${kcalFromSteps(steps, cw)} ккал расхода.` : ""} Шаги уже заложены в твою норму калорий, поэтому за них не нужно есть больше.</div>
      ${done}`;
  }
  if (state.sheet === "weight") {
    return `${head("Вес", fmtDate(k))}
      <label class="field"><span class="label">Вес утром, кг</span><input id="sh-weight" inputmode="decimal" data-day="weight" placeholder="${r1(cw)}" value="${esc(d.weight ?? "")}"></label>
      <div class="small muted">Утром, после туалета, до еды и воды. Вес скачет на 0,5–1,5 кг из-за воды и соли, поэтому смотрим на среднее за неделю: сейчас ${r1(cw)} кг.</div>
      ${done}`;
  }
  if (state.sheet === "sleep") {
    return `${head("Сон", "Прошлая ночь · " + fmtDate(k))}
      <div class="grid2">
        <label class="field"><span class="label">Лёг</span><input id="sh-bed" type="time" data-time="bed" value="${esc(d.bed || "")}"></label>
        <label class="field"><span class="label">Встал</span><input id="sh-wake" type="time" data-time="wake" value="${esc(d.wake || "")}"></label>
      </div>
      <div class="row between"><span class="bigh num ${d.sleep && d.sleep < 7 ? "over" : ""}">${d.sleep ? `${d.sleep} ч` : "— ч"}</span><span class="small muted" style="text-align:right">цель: отбой ${esc(p.bedtime)}<br>подъём ${wakeTarget(p)} · ${p.sleepGoal} ч</span></div>
      <ul class="plain small muted"><li>Кофе — не позже 15:00, еда — за 2–3 часа до сна.</li><li>Телефон убери за 30 минут до сна.</li><li>Недосып добавляет 200–300 ккал аппетита в день.</li></ul>
      ${done}`;
  }
  if (state.sheet === "habits") {
    const groups = [["food", "Питание"], ["sleep", "Сон"], ["move", "Движение"]];
    return `${head(`Привычки · ${sc.score}/${sc.max}`, `${GOOD} из ${sc.max} продлевают серию`)}
      ${togBtn("veg", d.veg, "Овощи в 2+ приёмах", "Половина тарелки в обед и ужин")}
      ${togBtn("clean", d.clean, "Без сладкого, фастфуда и алкоголя", "Сладкие напитки и соки тоже считаются")}
      ${groups.map(([g, gn]) => `<div class="grp">${gn}</div><div class="habits">${sc.items.filter(i => i.g === g).map(i => `<div class="habit"><span class="dot ${i.ok ? "ok" : i.half ? "half" : ""}">${i.ok ? "✓" : ""}</span><span style="flex:1">${esc(i.n)}</span><span class="num small muted">${esc(i.v)}</span></div>`).join("")}</div>`).join("")}
      <div class="small muted">Калории и белок отмечаются сами по дневнику еды, сон — по времени отбоя, тренировка — кнопкой в «Зале».</div>
      ${done}`;
  }
  return "";
}

function viewFood() {
  const k = state.date, d = peek(k), t = targets(k), tot = totals(k), p = state.profile;
  const st = slotTargets(t), sl = slotTotals(k), recent = recentFoods(), draft = state.foodDraft;
  const left = Math.round(t.kcal - tot.kcal), leftP = Math.round(t.prot - tot.p);
  const slotChips = `<div class="chips">${SLOTS.map(([id, n]) => `<button type="button" class="chip" data-act="slot" data-v="${id}" aria-pressed="${state.slot === id}">${n}</button>`).join("")}</div>`;
  const aiBlock = state.ai ? `
    <label class="field"><span class="label">Что съел</span><textarea id="food-text" placeholder="Например: гречка 200 г, куриная грудка 150 г, огурец, чай без сахара"></textarea></label>
    <div class="row">
      <button type="button" class="btn" data-act="aiFood" ${state.busy ? "disabled" : ""}>${state.busy ? "Считаю…" : "Посчитать ИИ"}</button>
      ${state.aiImages ? `<label class="btn ghost" for="food-photo" style="cursor:pointer">Фото тарелки</label><input type="file" id="food-photo" accept="image/*" hidden>` : ""}
    </div>` : `<div class="notice small">ИИ-подсчёт сейчас недоступен. Пока добавляй вручную ниже.</div>`;
  const menu = p.menu, todayIdx = (parseKey(TODAY).getDay() + 6) % 7;
  const mi = menu ? Math.min(menu.days.length - 1, state.menuDay ?? todayIdx) : 0, md = menu?.days[mi];
  const menuBlock = !state.ai && !menu ? `<div class="notice small">Меню составляет ИИ, когда он доступен.</div>` : `
    ${menu ? `<div class="chips">${menu.days.map((x, i) => `<button type="button" class="chip" data-act="menuDay" data-i="${i}" aria-pressed="${i === mi}">${esc(x.d)}</button>`).join("")}</div>
      <div>${md.meals.map((m, i) => `<div class="meal"><span class="n"><span class="label">${SLOT_NAME[m.slot] || ""}</span><br>${esc(m.name)}<br><span class="small muted num">${Math.round(m.kcal)} ккал · Б ${Math.round(m.p)} · Ж ${Math.round(m.f)} · У ${Math.round(m.c)}</span></span><span></span><button type="button" class="btn sm ghost" data-act="menuEat" data-d="${mi}" data-i="${i}">Съел</button></div>`).join("")}</div>
      <div class="small muted num">Итого: ${Math.round(md.meals.reduce((a, m) => a + m.kcal, 0))} ккал · белок ${Math.round(md.meals.reduce((a, m) => a + m.p, 0))} г</div>
      ${menu.tip ? `<div class="notice small">${esc(menu.tip)}</div>` : ""}
      ${menu.shop.length ? `<details><summary class="small">Список покупок на неделю</summary><div><ul class="plain small">${menu.shop.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></details>` : ""}` : `<div class="muted small">ИИ составит меню под твою норму из простых продуктов, с граммовками и списком покупок. Готовишь на 2–3 дня вперёд и не думаешь, что есть.</div>`}
    <label class="field"><span class="label">Что не ешь или любишь</span><textarea id="p-prefs" data-prof-text="foodPrefs" maxlength="400" placeholder="Например: не ем рыбу, люблю гречку и курицу, обедаю в столовой на работе">${esc(p.foodPrefs || "")}</textarea></label>
    ${state.ai ? `<button type="button" class="btn ${menu ? "ghost" : ""}" data-act="menuGen" ${state.menuBusy ? "disabled" : ""}>${state.menuBusy ? "Составляю меню… (около минуты)" : menu ? "Составить новое меню" : "Составить меню на неделю"}</button>` : ""}`;
  return `<!--g:today-->
  <section class="card">
    <div class="row between"><h2>Еда · ${fmtDate(k)}</h2><span class="num small">${Math.round(tot.kcal)} / ${t.kcal} ккал</span></div>
    ${bar(tot.kcal, t.kcal)}
    <div class="grid3">
      <div class="stat"><span class="label">Белок</span><span class="v">${Math.round(tot.p)}<small> / ${t.prot}</small></span></div>
      <div class="stat"><span class="label">Жиры</span><span class="v">${Math.round(tot.f)}<small> / ${t.fat}</small></span></div>
      <div class="stat"><span class="label">Углев.</span><span class="v">${Math.round(tot.c)}<small> / ${t.carb}</small></span></div>
    </div>
    <div class="small">${left >= 0 ? `Осталось <b class="num">${left}</b> ккал и <b class="num">${Math.max(0, leftP)}</b> г белка.` : `<span class="over">Перебор на <b class="num">${-left}</b> ккал.</span> Не страшно: завтра просто держи норму, не урезай.`}</div>
    <div class="small muted">${t.rec ? "Неделя восстановления: ешь на уровне расхода." : `${DAY_TYPE_RU[t.dayType]}: ${t.shift > 0 ? "+" : ""}${t.shift} ккал к средней норме за счёт углеводов.`}</div>
  </section>
  <!--g:add-->${state.ai ? `<section class="card">
    <div class="row between"><h2>Что съесть дальше</h2><span class="label">${SLOT_NAME[state.slot]}</span></div>
    ${state.nextOpts ? state.nextOpts.map((m, i) => `<div class="opt"><span class="n"><b style="font-weight:600">${esc(m.name)}</b><br><span class="small muted num">${Math.round(m.kcal)} ккал · Б ${Math.round(m.p)} · Ж ${Math.round(m.f)} · У ${Math.round(m.c)}</span>${m.why ? `<br><span class="small muted">${esc(m.why)}</span>` : ""}</span><button type="button" class="btn sm" data-act="nextAdd" data-i="${i}">Съел</button></div>`).join("") : `<div class="muted small">ИИ подберёт 3 варианта под остаток калорий и белка на сегодня.</div>`}
    <button type="button" class="btn ghost" data-act="aiNext" ${state.nextBusy ? "disabled" : ""}>${state.nextBusy ? "Подбираю…" : state.nextOpts ? "Другие варианты" : "Подобрать"}</button>
  </section>` : ""}
  <!--g:add--><section class="card">
    <h2>Добавить</h2>
    <div class="field"><span class="label">Приём пищи</span>${slotChips}</div>
    ${aiBlock}
    ${state.err ? `<div class="err">${esc(state.err)}</div>` : ""}
    ${draft ? `<div class="notice"><div class="label" style="margin-bottom:6px">ИИ насчитал · ${SLOT_NAME[state.slot]}</div>
      ${draft.items.map(m => `<div class="meal"><span class="n">${esc(m.name)}${m.grams ? ` <span class="muted small">${Math.round(m.grams)} г</span>` : ""}</span><span class="num small">${Math.round(m.kcal)} ккал</span><span class="num small muted">Б${Math.round(m.p)}</span></div>`).join("")}
      ${draft.note ? `<div class="small muted" style="margin-top:6px">${esc(draft.note)}</div>` : ""}
      <div class="row" style="margin-top:10px"><button type="button" class="btn sm" data-act="draftAdd">Добавить всё</button><button type="button" class="btn sm ghost" data-act="draftDrop">Отмена</button></div></div>` : ""}
    <details><summary class="small">Вручную</summary><div class="grid2">
      <label class="field" style="grid-column:1/-1"><span class="label">Название</span><input id="m-name" placeholder="Творог 5%, 200 г"></label>
      <label class="field"><span class="label">Ккал</span><input id="m-kcal" inputmode="numeric"></label>
      <label class="field"><span class="label">Белок, г</span><input id="m-p" inputmode="decimal"></label>
      <label class="field"><span class="label">Жиры, г</span><input id="m-f" inputmode="decimal"></label>
      <label class="field"><span class="label">Углеводы, г</span><input id="m-c" inputmode="decimal"></label>
      <button type="button" class="btn ghost" data-act="manualAdd" style="grid-column:1/-1">Добавить</button></div></details>
    ${recent.length ? `<div class="field"><span class="label">Повторить</span><div class="chips">${recent.map((m, i) => `<button type="button" class="chip" data-act="recent" data-i="${i}">${esc(m.name)} · ${Math.round(m.kcal)}</button>`).join("")}</div></div>` : ""}
  </section>
  <!--g:today--><section class="card">
    <h2>Съедено</h2>
    ${SLOTS.map(([id, n]) => `<div class="slot"><div class="row between"><h3>${n}</h3><span class="num small ${sl[id].kcal > st[id].kcal * 1.25 ? "over" : "muted"}">${Math.round(sl[id].kcal)} / ${st[id].kcal} ккал · Б ${Math.round(sl[id].p)}/${st[id].p}</span></div>
      ${sl[id].items.length ? sl[id].items.map(({ m, i }) => `<div class="meal"><span class="n">${esc(m.name)}<br><span class="small muted num">Б ${Math.round(m.p)} · Ж ${Math.round(m.f)} · У ${Math.round(m.c)}</span></span><span class="num">${Math.round(m.kcal)}</span><button type="button" class="x" data-act="delMeal" data-i="${i}" aria-label="Удалить ${esc(m.name)}">×</button></div>`).join("") : `<div class="muted small">—</div>`}</div>`).join("")}
    ${togBtn("veg", d.veg, "Овощи в 2+ приёмах")}
    ${togBtn("clean", d.clean, "Без сладкого, фастфуда и алкоголя")}
  </section>
  <!--g:plan-->${nutritionPlanHTML()}
  <!--g:menu--><section class="card">
    <h2>Меню на неделю</h2>
    ${menuBlock}
  </section>
  <!--g:menu--><section class="card">
    <details><summary>Правила, на которых держится похудение</summary><div><ul class="plain small">
      <li><b>Белок в каждый приём</b> — 30–45 г: курица, индейка, рыба, яйца, творог, греческий йогурт. Сытость и мышцы.</li>
      <li><b>Тарелка:</b> половина — овощи, четверть — белок, четверть — гарнир (гречка, рис, картофель, макароны).</li>
      <li><b>Жидкие калории убираем:</b> соки, газировка, сладкий кофе, алкоголь.</li>
      <li><b>Готовь заранее</b> на 2–3 дня. Голодный человек без готовой еды срывается.</li>
      <li><b>Взвешивай еду</b> первые 2–3 недели. Глаз ошибается на 30–50%.</li>
      <li><b>Ужин</b> за 2–3 часа до сна, лёгкий и белковый.</li>
      <li><b>Сорвался</b> — вернись к плану со следующего приёма. Не голодай «в наказание».</li>
    </ul></div></details>
  </section>`;
}

const RPG_NOTE = (what, xp, coins) => `<div class="rpg"><b>Life RPG</b><span>За ${what}: +${xp} опыта, +${coins} монет и +1 к «Телу» (раз в день).</span></div>`;

function viewGym() {
  const k = state.date, d = peek(k), pl = planFor(k), ph = phase(k), p = state.profile;
  const progId = PROGRAMS[p.program] ? p.program : "ulf", prog = PROGRAMS[progId];
  const progChips = Object.entries(PROGRAMS).map(([id, pr]) => `<button type="button" class="chip" data-act="prog" data-v="${id}" aria-pressed="${id === progId}">${pr.n}${id === "ulf" ? " · рекомендую" : ""}</button>`).join("");
  const opts2 = [...new Set([...Object.values(prog.days), ...(isStr(pl) ? [pl] : []), "cardio", "rest"])];
  const chips = opts2.map(x => `<button type="button" class="chip" data-act="plan" data-v="${x}" aria-pressed="${pl === x}">${PLAN_LABEL[x]}</button>`).join("");
  const order = [1, 2, 3, 4, 5, 6, 0], todayWd = parseKey(k).getDay();
  const cardioName = { z2: "Ходьба в горку", int: "Интервалы бег + шаг", long: "Длинное кардио" };
  const sched = order.map(wd => `<div class="${wd === todayWd ? "now" : ""}"><b>${WD[wd]}</b><span>${prog.days[wd] ? WORKOUTS[prog.days[wd]].name : CARDIO_DAYS[wd] ? cardioName[CARDIO_DAYS[wd]] : "Отдых, прогулка"}</span></div>`).join("");
  let body = "";
  if (isStr(pl)) {
    const w0 = WORKOUTS[pl], w = { ...w0, ex: w0.ex.map((e, i) => ({ ...e, s: exSets(e, k, i) })) };
    body = `<section class="card">
      <div class="row between"><h2>${w.name}</h2><span class="label">${fmtDate(k)}</span></div>
      <div class="notice small">Разминка: 5–7 минут на дорожке или велотренажёре, затем 2 лёгких подхода в первом упражнении. Отдых между подходами 90 секунд, в тяжёлых базовых — до 2 минут.</div>
      ${(() => { const doneOf = e => (d.workout?.sets?.[e.k] || []).filter(x => x?.done).length; state._open = w.ex.some(e => e.k === state.exOpen) ? state.exOpen : (w.ex.find(e => doneOf(e) < e.s)?.k ?? null); const fin = w.ex.filter(e => doneOf(e) >= e.s).length; return `<div class="row between small"><span class="muted">Упражнений сделано</span><b class="num">${fin} / ${w.ex.length}</b></div>${bar(fin, w.ex.length, "c")}`; })()}
      ${w.ex.map(ex => {
        let sg = suggestion(ex, k); const sets = d.workout?.sets?.[ex.k] || [];
        if (isRecovery(k) && sg.w) { const lw = CW.has(ex.k) ? r1(sg.w * 1.15) : Math.round(sg.w * 0.9 / 2.5) * 2.5; sg = { w: lw, txt: `Неделя восстановления: ${lw} кг, ${ex.s} подхода, без отказа.` }; }
        const nDone = sets.filter(x => x?.done).length, open = ex.k === state._open;
        const rows = Array.from({ length: ex.s }, (_, i) => { const s = sets[i] || {}; return `<div class="set"><span class="i">${i + 1}</span>
          <input id="s-${ex.k}-${i}-w" inputmode="decimal" placeholder="${sg.w ?? (ex.sec ? "0" : "кг")}" value="${esc(s.w ?? "")}" data-set="${ex.k}|${i}|w" aria-label="${esc(ex.n)}, подход ${i + 1}, вес">
          <input id="s-${ex.k}-${i}-r" inputmode="numeric" placeholder="${ex.sec ? "сек" : ex.lo + "–" + ex.hi}" value="${esc(s.r ?? "")}" data-set="${ex.k}|${i}|r" aria-label="${esc(ex.n)}, подход ${i + 1}, ${ex.sec ? "секунды" : "повторы"}">
          <button type="button" class="tick" data-act="setDone" data-ex="${ex.k}" data-i="${i}" aria-pressed="${!!s.done}" aria-label="Подход выполнен">✓</button></div>`; }).join("");
        const headBtn = `<button type="button" class="exh" data-act="exOpen" data-v="${ex.k}" aria-expanded="${open}"><span class="exn ${nDone >= ex.s ? "done" : ""}">${nDone >= ex.s ? "✓" : `${nDone}/${ex.s}`}</span><span style="flex:1;min-width:0"><b>${esc(ex.n)}</b><br><span class="small muted num">${ex.s} × ${ex.lo}–${ex.hi}${ex.sec ? " сек" : ""}${sg.w != null ? ` · ${sg.w} кг` : ""} · отдых ${restTxt(ex.k)}</span></span><span class="chev">${open ? "−" : "+"}</span></button>`;
        if (!open) return `<div class="ex">${headBtn}</div>`;
        return `<div class="ex open">${headBtn}
          ${exDemo(ex)}
          <div class="hint">${esc(ex.t)}</div>
          <div class="row between small"><span class="muted">${ex.alt ? `Занято? Замена: ${esc(ex.alt)}` : ""}</span><a class="ext" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.n + " техника выполнения")}" target="_blank" rel="noopener">Видео техники ↗</a></div>
          <div class="sugg">${esc(sg.txt)}</div>
          <div class="set small muted"><span></span><span class="label">${CW.has(ex.k) ? "противовес" : ex.sec ? "доп. кг" : "кг"}</span><span class="label">${ex.sec ? "сек" : "повторы"}</span><span></span></div>
          <div class="sets">${rows}</div></div>`;
      }).join("")}
      <button type="button" class="btn" data-act="wDone">${d.workout?.done ? "Выполнено ✓ — снять отметку" : "Завершить тренировку"}</button>
      ${RPG_NOTE("силовую", 50, 10)}
    </section>`;
  } else if (pl === "cardio") {
    const cp = cardioPlan(k);
    body = `<section class="card"><div class="row between"><h2>${cp.n}</h2><span class="label">${fmtDate(k)}</span></div>
      <div class="small">${cp.txt}</div>
      <div class="small">Пульс <b class="num">${cp.hr}</b>. ${cp.type === "int" ? "Каждые 2 недели бег удлиняется. К марту — 25–30 минут без остановки." : "Это зона жиросжигания, и она не мешает мышцам восстанавливаться."}</div>
      ${cp.type === "int" ? `<div class="notice small">При 90 кг бег сильно нагружает колени и голень. Поэтому начинаем с интервалов, а не с бега каждый день. Кроссовки с амортизацией обязательны. Болит колено — замени бег на эллипс.</div>` : ""}
      <div class="grid2"><label class="field"><span class="label">Минут</span><input id="c-min" inputmode="numeric" data-cardio="min" placeholder="${cp.min}" value="${esc(d.cardio?.min ?? "")}"></label>
      <label class="field"><span class="label">Средний пульс</span><input id="c-hr" inputmode="numeric" data-cardio="hr" placeholder="${cp.hr.split("–")[0]}" value="${esc(d.cardio?.hr ?? "")}"></label></div>
      <button type="button" class="btn" data-act="cDone">${d.cardio?.done ? "Выполнено ✓ — снять отметку" : "Отметить кардио"}</button>
      ${RPG_NOTE("кардио", 40, 8)}</section>`;
  } else {
    body = `<section class="card"><h2>День отдыха</h2><div class="small">Мышцы растут, пока ты отдыхаешь. Сегодня прогулка 40–60 минут, 6000+ шагов и 10 минут растяжки. Ляг спать вовремя.</div>
      <div class="muted small">Почему не кардио каждый день: на дефиците калорий без выходного копится усталость, падают силовые и растёт аппетит. Один день отдыха в неделю дальше двигает к цели.</div></section>`;
  }
  return `<!--g:prog-->
  <section class="card">
    <div class="row between"><h2>${ph.n}</h2><span class="label">неделя ${Math.max(1, weekNo(k))} из 26</span></div>
    <div class="small muted">${ph.t}</div>
    <div class="field"><span class="label">Программа</span><div class="chips">${progChips}</div></div>
    <div class="small">${prog.why}</div>
    <div class="sched">${sched}</div>
  </section>
  <!--g:work--><section class="card">
    <div class="field"><span class="label">Сегодня · ${fmtDate(k)}</span><div class="chips">${chips}</div></div>
  </section>
  ${body}
  <!--g:prog-->${programDetailHTML(prog, k)}
  <!--g:tech--><section class="card">
    <div class="row between"><h2>Техника упражнений</h2><span class="label">${prog.n}</span></div>
    <div class="small muted">Фигура показывает движение в правильном темпе: подъём около 1 секунды, опускание медленнее. Красным подсвечены мышцы, которые работают, оранжевым — те, что помогают.</div>
    ${[...new Map(Object.values(prog.days).flatMap(id => WORKOUTS[id].ex).map(e => [e.k, e])).values()].map(ex => `<details class="lib" ${state.libOpen === ex.k ? "open" : ""} data-lib="${ex.k}"><summary><span><b>${esc(ex.n)}</b><br><span class="small muted">${(EX_MUSC[ex.k]?.[0] || []).map(m => MUSCLE_RU[m]).join(", ")}</span></span><span class="chev">+</span></summary>
      ${exDemo(ex)}
      <div class="hint small muted">${esc(ex.t)}</div>
      <div class="row between small"><span class="muted">${ex.alt ? `Замена: ${esc(ex.alt)}` : ""}</span><a class="ext" href="https://www.youtube.com/results?search_query=${encodeURIComponent(ex.n + " техника выполнения")}" target="_blank" rel="noopener">Видео ↗</a></div>
    </details>`).join("")}
  </section>
  <!--g:prog--><section class="card">
    <details><summary>Как растут мышцы и уходит жир</summary><div class="small"><ul class="plain">
      <li><b>Прогрессия:</b> сделал верх диапазона повторов во всех подходах — в следующий раз добавь вес. Приложение подскажет цифру.</li>
      <li><b>Силовые важнее кардио</b> для формы тела: они сохраняют мышцы, пока уходит жир.</li>
      <li><b>Кардио</b> добавляет дефицит, но заменить питание не может. Час бега — это около 600 ккал, одна шаурма.</li>
      <li>Пропустил тренировку — не догоняй, иди дальше по плану.</li>
    </ul></div></details>
  </section>`;
}

function weightChart() {
  const p = state.profile, ws = weights();
  const W = 340, H = 200, L = 30, R = 8, T = 10, B = 24;
  const span = Math.max(1, diffDays(p.startDate, p.goalDate));
  const maxW = Math.ceil(Math.max(p.startWeight, ...ws.map(x => x.w)) + 1), minW = Math.floor(Math.min(p.goalWeight, ...ws.map(x => x.w)) - 1);
  const x = k => L + (W - L - R) * Math.max(0, Math.min(1, diffDays(p.startDate, k) / span));
  const y = w => T + (H - T - B) * (maxW - w) / (maxW - minW);
  let grid = "";
  for (let g = minW; g <= maxW; g++) if (g % 2 === 0) grid += `<line x1="${L}" x2="${W - R}" y1="${y(g)}" y2="${y(g)}" stroke="var(--line)" stroke-width="1"/><text x="${L - 5}" y="${y(g) + 3}" text-anchor="end">${g}</text>`;
  let ticks = "", m = parseKey(p.startDate); m = new Date(m.getFullYear(), m.getMonth() + 1, 1);
  while (keyOf(m) <= p.goalDate) { const k = keyOf(m); ticks += `<text x="${x(k)}" y="${H - 6}" text-anchor="middle">${MONTHS[m.getMonth()]}</text><line x1="${x(k)}" x2="${x(k)}" y1="${H - B}" y2="${H - B + 4}" stroke="var(--muted)"/>`; m = new Date(m.getFullYear(), m.getMonth() + 1, 1); }
  const avg = ws.map(pt => [x(pt.k), y(avgAt(ws, pt.k))]);
  const pts = ws.map(pt => `<circle cx="${x(pt.k)}" cy="${y(pt.w)}" r="2.2" fill="var(--muted)" opacity=".6"/>`).join("");
  const last = avg[avg.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="График веса">
    ${grid}${ticks}
    <line x1="${x(p.startDate)}" y1="${y(p.startWeight)}" x2="${x(p.goalDate)}" y2="${y(p.goalWeight)}" stroke="var(--protein)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <line x1="${x(TODAY)}" x2="${x(TODAY)}" y1="${T}" y2="${H - B}" stroke="var(--line)" stroke-dasharray="2 3"/>
    ${pts}
    ${avg.length > 1 ? `<polyline points="${avg.map(a => a.join(",")).join(" ")}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>` : ""}
    ${last ? `<circle cx="${last[0]}" cy="${last[1]}" r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>` : ""}
    <circle cx="${x(p.goalDate)}" cy="${y(p.goalWeight)}" r="4" fill="var(--surface)" stroke="var(--protein)" stroke-width="2"/>
  </svg>`;
}

function transferHTML() {
  return `<section class="card">
    <h2>Перенос данных</h2>
    <div class="small muted">Чтобы перенести записи со страницы «Проект 78», выбери файл выгрузки или вставь его текст. Записи из файла добавятся к уже внесённым здесь, ничего не затрётся.</div>
    <div class="row"><label class="btn" for="p78-import-file" style="cursor:pointer">Выбрать файл</label><input type="file" id="p78-import-file" accept=".json,.txt,application/json,text/plain" hidden></div>
    <label class="field"><span class="label">Или вставь текст выгрузки</span><textarea id="p78-import-text" placeholder='{"profile":…,"days":…}'></textarea></label>
    <div class="row"><button type="button" class="btn ghost" data-act="importText">Загрузить из текста</button><button type="button" class="btn ghost" data-act="exportData">Скопировать мои данные</button></div>
    ${state.ioMsg ? `<div class="notice small">${esc(state.ioMsg)}</div>` : ""}
    ${state.ioText ? `<label class="field"><span class="label">Твои данные (резервная копия)</span><textarea readonly style="min-height:120px">${esc(state.ioText)}</textarea></label>` : ""}
  </section>`;
}

function viewProgress() {
  const p = state.profile, ws = weights(), cw = currentWeight(TODAY), rate = weeklyRate(), t = targets(TODAY);
  const weeksLeft = Math.max(0.5, diffDays(TODAY, p.goalDate) / 7), needRate = (cw - p.goalWeight) / weeksLeft;
  let eta = "—";
  if (rate != null && rate < -0.05) eta = fmtDate(addDays(TODAY, Math.round((cw - p.goalWeight) / -rate * 7)));
  let advice = `<div class="notice small">Взвешивайся каждое утро. Через 2 недели приложение посчитает реальный темп и подскажет, надо ли менять калории.</div>`;
  if (rate != null) {
    if (rate > -0.2) advice = `<div class="notice warn small">Вес почти стоит: ${r1(rate)} кг/нед. Нужно ${r1(-needRate)}. Сначала проверь, всё ли записываешь. Если всё — урежь 150 ккал.<div class="row" style="margin-top:8px"><button type="button" class="btn sm" data-act="adj" data-v="-150">Урезать на 150 ккал</button></div></div>`;
    else if (rate < -1) advice = `<div class="notice warn small">Слишком быстро: ${r1(rate)} кг/нед. Так уходят мышцы. Добавь 150 ккал.<div class="row" style="margin-top:8px"><button type="button" class="btn sm" data-act="adj" data-v="150">Добавить 150 ккал</button></div></div>`;
    else advice = `<div class="notice good small">Темп хороший: ${r1(rate)} кг/нед. Ничего не меняй.</div>`;
  }
  const cal = Array.from({ length: 28 }, (_, i) => { const k = addDays(TODAY, i - 27); if (k < p.startDate) return `<span title="${fmtDate(k)}" style="opacity:.3"></span>`; const ds = dayScore(k), s = Math.round(ds.score / ds.max * 5); return `<span class="s${s}" title="${fmtDate(k)}: ${ds.score}/${ds.max}"></span>`; }).join("");
  return `<!--g:w-->
  <section class="card">
    <div class="row between"><h2>Вес</h2><span class="label">${ws.length} замеров</span></div>
    ${weightChart()}
    <div class="legend"><span><i style="background:var(--accent)"></i>среднее за 7 дней</span><span><i style="background:var(--protein)"></i>план до ${p.goalWeight}</span></div>
    <div class="grid2">
      <div class="stat"><span class="label">Сейчас</span><span class="v">${r1(cw)}<small> кг</small></span></div>
      <div class="stat"><span class="label">Сброшено</span><span class="v">${r1(Math.max(0, p.startWeight - cw))}<small> кг</small></span></div>
      <div class="stat"><span class="label">Темп</span><span class="v">${rate == null ? "—" : r1(rate)}<small> кг/нед</small></span></div>
      <div class="stat"><span class="label">Прогноз ${p.goalWeight} кг</span><span class="v" style="font-size:15px">${eta}</span></div>
    </div>
    ${advice}
  </section>
  <!--g:w--><section class="card">
    <div class="row between"><h2>Последние 4 недели</h2><span class="label">итог дня</span></div>
    <div class="cal">${cal}</div>
    <div class="muted small">Тёмно-зелёный — все 8 пунктов. Серый — день без отметок.</div>
  </section>
  <!--g:norm--><section class="card">
    <h2>Твоя норма</h2>
    <div class="grid2">
      <div class="stat"><span class="label">Калории</span><span class="v">${t.kcal}</span></div>
      <div class="stat"><span class="label">Белок</span><span class="v">${t.prot}<small> г</small></span></div>
      <div class="stat"><span class="label">Жиры</span><span class="v">${t.fat}<small> г</small></span></div>
      <div class="stat"><span class="label">Углеводы</span><span class="v">${t.carb}<small> г</small></span></div>
    </div>
    <div class="muted small">Расход ~${t.tdee} ккал, дефицит ~${t.deficit}${p.kcalAdjust ? `, поправка ${p.kcalAdjust > 0 ? "+" : ""}${p.kcalAdjust}` : ""}. Норма пересчитывается по мере снижения веса.</div>
  </section>
  <!--g:par--><section class="card">
    <h2>Параметры</h2>
    <div class="grid2">
      ${p.age ? "" : `<div class="notice warn small" style="grid-column:1/-1">Укажи возраст — норма калорий станет точнее. Сейчас взято 25 лет.</div>`}<label class="field"><span class="label">Возраст</span><input id="p-age" inputmode="numeric" data-prof="age" placeholder="не указан" value="${esc(p.age ?? "")}"></label>
      <label class="field"><span class="label">Рост, см</span><input id="p-height" inputmode="numeric" data-prof="height" value="${esc(p.height)}"></label>
      <label class="field"><span class="label">Старт, кг</span><input id="p-sw" inputmode="decimal" data-prof="startWeight" value="${esc(p.startWeight)}"></label>
      <label class="field"><span class="label">Цель, кг</span><input id="p-gw" inputmode="decimal" data-prof="goalWeight" value="${esc(p.goalWeight)}"></label>
      <label class="field"><span class="label">Шагов в день</span><input id="p-steps" inputmode="numeric" data-prof="stepsGoal" value="${esc(p.stepsGoal)}"></label>
      <label class="field"><span class="label">Отбой</span><input id="p-bed" type="time" data-prof="bedtime" value="${esc(p.bedtime)}"></label>
      <label class="field"><span class="label">Поправка ккал</span><input id="p-adj" inputmode="numeric" data-prof="kcalAdjust" value="${esc(p.kcalAdjust || 0)}"></label>
      <label class="field"><span class="label">Талия, см</span><input id="p-waist" inputmode="decimal" data-day="waist" placeholder="замерь" value="${esc(peek(TODAY).waist ?? "")}"></label>
    </div>
    <div class="muted small">Талию меряй раз в 2 недели утром, на уровне пупка, не втягивая живот. Если вес стоит, а талия уменьшается — растут мышцы.</div>
  </section>
  <!--g:par-->${transferHTML()}
  <!--g:par-->${resetHTML()}`;
}

function viewGoals() {
  const p = state.profile, xp = xpTotal(), lv = levelOf(xp), bs = badges(), w = weekStats(TODAY), st = streakInfo(), ms = milestones();
  const got = bs.filter(b => b.ok).length;
  const photos = p.photos || [];
  const sel = photos.find(ph => ph.id === state.photoSel) || photos[photos.length - 1];
  const first = photos[0];
  const row = (n, v, max, txt) => `<div class="macro"><div class="row small between"><span>${n}</span><span class="num">${txt ?? `${v} / ${max}`}</span></div>${bar(v, max)}</div>`;
  const photoBlock = !state.assets ? `<div class="notice small">Фото прогресса сейчас недоступны.</div>` : `
    ${photos.length ? `<div class="photos">
      <div class="photo"><img src="${photoUrl(first.id)}" alt="Фото ${fmtDate(first.k)}"><span class="small"><b>Старт</b> · ${fmtDate(first.k)}${first.w ? ` · <span class="num">${first.w} кг</span>` : ""}</span></div>
      <div class="photo">${photos.length > 1 ? `<img src="${photoUrl(sel.id)}" alt="Фото ${fmtDate(sel.k)}"><span class="small"><b>${sel === photos[photos.length - 1] ? "Сейчас" : "Выбрано"}</b> · ${fmtDate(sel.k)}${sel.w ? ` · <span class="num">${sel.w} кг</span>` : ""}</span>` : `<div class="notice small" style="aspect-ratio:3/4;display:grid;place-items:center;text-align:center">Через 2 недели сделай второе фото — здесь будет сравнение</div>`}</div>
    </div>
    ${photos.length > 2 ? `<div class="thumbs">${photos.map(ph => `<button type="button" data-act="photoSel" data-id="${esc(ph.id)}" aria-pressed="${ph === sel}" aria-label="Фото ${fmtDate(ph.k)}"><img src="${photoUrl(ph.id)}" alt=""></button>`).join("")}</div>` : ""}` : ""}
    <div class="row">
      <label class="btn ${photos.length ? "ghost" : ""}" for="prog-photo" style="cursor:pointer">${state.busy ? "Загружаю…" : photos.length ? "Добавить фото" : "Сделать стартовое фото"}</label><input type="file" id="prog-photo" accept="image/*" hidden>
      ${photos.length && sel ? (state.confirmDel === sel.id ? `<button type="button" class="btn sm" data-act="photoDel" data-id="${esc(sel.id)}" style="background:var(--bad)">Точно удалить</button><button type="button" class="btn sm ghost" data-act="photoDelCancel">Не удалять</button>` : `<button type="button" class="btn sm ghost" data-act="photoDelAsk" data-id="${esc(sel.id)}">Удалить это фото</button>`) : ""}
    </div>
    <div class="muted small">Раз в 2 недели, утром, при одинаковом свете: спереди и сбоку. Весы иногда стоят на месте, а на фото разница видна. Фото хранятся только у тебя в Телеграме.</div>`;
  return `<!--g:lvl-->
  <section class="card hero blue">
    <div class="row between"><span class="label">Уровень ${lv.i + 1} из ${LEVELS.length}</span><span class="label num">${xp} XP</span></div>
    <div class="big">${lv.name}</div>
    ${lv.to ? `${bar(xp - lv.from, lv.to - lv.from)}<div class="small" style="opacity:.85">До уровня «${lv.nextName}» ещё <b class="num">${lv.to - xp}</b> XP</div>` : `<div class="small">Максимальный уровень</div>`}
    <div class="small" style="opacity:.75">XP за день: 15 за каждый пункт питания и сна, 10 за движение, +20 за все 8, +30 за тренировку или кардио, +5 за взвешивание, +15 за рекорд.</div>
  </section>
  <!--g:lvl--><div class="rpg"><b>Life RPG</b><span>Новый уровень зала: +30 опыта и +15 монет. Достижение: +25 опыта и +10 монет. Рекорд: +15 опыта.</span></div>
  <!--g:rew--><section class="card">
    <h2>Зачем мне это</h2>
    <label class="field"><span class="label">Твоя причина</span><textarea id="p-why" data-prof-text="why" maxlength="400" placeholder="Например: в мае хочу снять футболку на пляже и не стесняться. Подтянуться 10 раз. Доказать себе, что могу.">${esc(p.why || "")}</textarea></label>
    <div class="muted small">Текст появится на главном экране. Перечитывай его, когда лень идти в зал.</div>
  </section>
  <!--g:lvl--><section class="card">
    <div class="row between"><h2>Челлендж недели</h2><span class="label">${fmtDate(w.a)} – ${fmtDate(w.b)}</span></div>
    ${row("Силовые", w.s, w.ps)}
    ${row("Кардио", w.c, w.pc)}
    ${row(`Дней с итогом ${GOOD}+ из 8`, w.good, 5, `${w.good} / 5`)}
    ${row("Средний сон", w.sleep ?? 0, 8, w.sleep == null ? "—" : `${r1(w.sleep)} ч`)}
    ${w.perfect ? `<div class="notice good small"><b>Идеальная неделя.</b> Все тренировки и 5+ сильных дней. Вот так и худеют.</div>` : `<div class="muted small">Выполни всё — получишь звезду «Идеальная неделя».</div>`}
    <div class="notice small">Серия <b class="num">${st.n}</b> дн. ${st.freezeUsed ? "Заморозка на эту неделю уже потрачена: следующий пропуск обнулит серию." : "Есть 1 заморозка на неделю: один слабый день не обнулит серию."}</div>
  </section>
  <!--g:rew--><section class="card">
    <h2>Отметки и награды</h2>
    <div class="muted small">Награду за каждую отметку придумай заранее: кроссовки, массаж, новая одежда на размер меньше. Только не еда.</div>
    <div>${ms.map(m => `<div class="ms ${m.done ? "done" : m.next ? "next" : ""}"><span class="w">${m.done ? "✓" : m.next ? "→" : ""}${m.m}</span>
      <input id="rw-${m.m}" data-reward="${m.m}" maxlength="60" placeholder="${m.done ? "Награда получена" : "Награда за эту отметку"}" value="${esc(m.reward)}" aria-label="Награда за ${m.m} кг"></div>`).join("")}</div>
  </section>
  <!--g:photo--><section class="card">
    <h2>Фото прогресса</h2>
    ${photoBlock}
  </section>
  <!--g:lvl--><section class="card">
    <div class="row between"><h2>Достижения</h2><span class="num small">${got} / ${bs.length}</span></div>
    <div class="badges">${bs.map(b => `<div class="badge ${b.ok ? "ok" : ""}"><span class="medal">${b.m}</span><span class="bn">${esc(b.n)}</span></div>`).join("")}</div>
  </section>
  <!--g:rev--><section class="card">
    <div class="row between"><h2>Разбор недели</h2>${p.review ? `<span class="label">${fmtDate(p.review.k)}</span>` : ""}</div>
    ${state.ai ? `<div class="msg a" id="review" style="max-width:100%">${p.review ? esc(p.review.text) : "Каждое воскресенье жми кнопку: тренер разберёт неделю и даст 2 задачи на следующую."}</div>
    ${state.err ? `<div class="err">${esc(state.err)}</div>` : ""}
    <button type="button" class="btn" data-act="review" ${state.reviewing ? "disabled" : ""}>${state.reviewing ? "Разбираю…" : "Разобрать неделю"}</button>` : `<div class="notice small">Разбор недели сейчас недоступен.</div>`}
  </section>`;
}

function coachContext() {
  const p = state.profile, t = targets(TODAY);
  const lines = Array.from({ length: 7 }, (_, i) => addDays(TODAY, -i)).filter(k => k >= p.startDate).map(k => {
    const d = peek(k), tot = totals(k);
    return `${k}: вес ${d.weight ?? "—"}, ккал ${Math.round(tot.kcal)}, белок ${Math.round(tot.p)} г, план ${PLAN_LABEL[planFor(k)]}${d.workout?.done || d.cardio?.done ? " (выполнено)" : ""}, сон ${d.sleep ?? "—"} ч, шаги ${d.steps ?? "—"}`;
  }).join("\n");
  return `Ты — личный тренер и нутрициолог. Отвечай по-русски, коротко и конкретно, без воды, как опытный тренер другу. Не ставь диагнозы; при боли или травме советуй врача.
Клиент: мужчина, рост ${p.height} см, возраст ${p.age || "не указан"}, старт ${p.startWeight} кг, сейчас ~${r1(currentWeight(TODAY))} кг, цель ${p.goalWeight} кг к ${p.goalDate}. Новичок в зале (в детстве занимался спортом). Цель — сбросить жир и подкачаться.
Норма: ${t.kcal} ккал, белок ${t.prot} г, жиры ${t.fat} г, углеводы ${t.carb} г.
Главный упор — питание и сон (это ~70% результата), тренировки — остальное.
Программа «${(PROGRAMS[p.program] || PROGRAMS.ulf).n}»: ${Object.entries((PROGRAMS[p.program] || PROGRAMS.ulf).days).map(([wd, id]) => `${WD[wd]} — ${WORKOUTS[id].name} (${WORKOUTS[id].ex.map(e => e.n.toLowerCase()).join(", ")})`).join("; ")}; пн ходьба в горку, ср интервалы бег+шаг, пт длинное кардио; вс отдых. ${phase(TODAY).n}, неделя ${weekNo(TODAY)}.
Предпочтения в еде: ${p.foodPrefs || "не указаны"}.
Последние дни:
${lines}`;
}
function viewCoach() {
  const quick = ["Что приготовить на 3 дня вперёд за час?", "Как не сорваться на сладкое вечером?", "Что есть в столовой или кафе?", "Не могу уснуть до часа ночи — что делать?", "Почему вес не уходит?"];
  if (!state.ai) return `<section class="card"><h2>Тренер</h2><div class="notice small">ИИ-тренер сейчас недоступен.</div></section>`;
  return `
  <section class="card">
    <h2>Тренер</h2>
    <div class="muted small">Знает твою программу, норму и последние 7 дней. Спрашивай про технику, еду, замены и сон.</div>
    <div class="chat" id="chat">${state.chat.length ? state.chat.map(m => `<div class="msg ${m.role === "user" ? "u" : "a"}">${esc(m.content)}</div>`).join("") : `<div class="chips">${quick.map(q => `<button type="button" class="chip" data-act="ask" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>`}</div>
    ${state.err ? `<div class="err">${esc(state.err)}</div>` : ""}
    <label class="field"><span class="label">Вопрос</span><textarea id="coach-q" placeholder="Спроси что угодно про тренировки и питание"></textarea></label>
    <div class="row"><button type="button" class="btn" data-act="ask" ${state.busy ? "disabled" : ""}>${state.busy ? "Думаю…" : "Спросить"}</button>${state.chat.length ? `<button type="button" class="btn ghost" data-act="chatClear">Новый разговор</button>` : ""}</div>
  </section>`;
}

/* ---------- визуализация упражнений: карта мышц + анимация техники ---------- */
const MUSCLE_RU = { chest: "грудь", delts: "дельты", rdelts: "задние дельты", triceps: "трицепс", biceps: "бицепс", forearms: "предплечья", abs: "пресс", obliques: "косые", lats: "широчайшие", traps: "трапеции", lowerback: "поясница", glutes: "ягодицы", quads: "квадрицепс", hamstrings: "бицепс бедра", adductors: "приводящие", calves: "икры" };
const EX_MUSC = {
  bench: [["chest"], ["delts", "triceps"]], incline: [["chest", "delts"], ["triceps"]], fly: [["chest"], ["delts"]],
  dips: [["triceps", "chest"], ["delts"]], pushdown: [["triceps"], []], ohtri: [["triceps"], []],
  squat: [["quads", "glutes"], ["adductors", "hamstrings", "lowerback"]], goblet: [["quads", "glutes"], ["adductors", "abs"]],
  rdl: [["hamstrings", "glutes"], ["lowerback", "forearms"]], lunge: [["quads", "glutes"], ["hamstrings", "adductors"]],
  legpress: [["quads", "glutes"], ["adductors"]], legcurl: [["hamstrings"], ["calves"]], calf: [["calves"], []],
  dbpress: [["delts"], ["triceps", "traps"]], lateral: [["delts"], ["traps"]], rearfly: [["rdelts"], ["traps"]],
  latpull: [["lats"], ["biceps", "rdelts", "forearms"]], cablerow: [["lats", "traps"], ["rdelts", "biceps"]],
  dbrow: [["lats"], ["rdelts", "biceps"]], bbrow: [["lats", "traps"], ["rdelts", "biceps", "lowerback"]],
  assist: [["lats"], ["biceps", "forearms"]], curl: [["biceps"], ["forearms"]], bbcurl: [["biceps"], ["forearms"]],
  hammer: [["biceps", "forearms"], []], crunch: [["abs"], ["obliques"]], plank: [["abs"], ["obliques", "delts"]]
};
const MAP_SHAPES = {
  front: [["traps", 50, 38, 6, 3.5, 15], ["delts", 37, 50, 7, 8, 0], ["chest", 50, 57, 10.5, 8, 5], ["biceps", 31, 70, 5, 12, 8], ["forearms", 27, 110, 4.5, 14, 6], ["abs", 56, 86, 3.8, 17, 0], ["obliques", 46, 92, 3.5, 11, -8], ["quads", 49, 155, 8, 21, 4], ["adductors", 56, 146, 3.2, 12, -10], ["calves", 45, 203, 4, 12, 0]],
  back: [["traps", 53, 46, 8, 8, -30], ["rdelts", 37, 50, 7, 8, 0], ["lats", 46, 75, 8.5, 17, -15], ["lowerback", 55.5, 104, 4.5, 10, 0], ["triceps", 31, 72, 5.5, 13, 8], ["forearms", 27, 110, 4.5, 14, 6], ["glutes", 51, 130, 9.5, 10, 0], ["hamstrings", 49, 163, 7.5, 19, 3], ["calves", 46, 202, 6, 13, 0]]
};
function bodyMap(side, exKey) {
  const [pri, sec] = EX_MUSC[exKey] || [[], []];
  const fillOf = m => pri.includes(m) || (m === "delts" && pri.includes("rdelts") && side === "front") ? "#F2414F" : sec.includes(m) ? "#FF8A3D" : "#3A3A40";
  const cap = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#55555E" stroke-width="${w + 2.4}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#232327" stroke-width="${w}" stroke-linecap="round"/>`;
  const limbs = s => { const m = x => s ? 120 - x : x; return cap(m(35), 48, m(29), 90, 13) + cap(m(29), 92, m(25), 128, 10) + `<circle cx="${m(24)}" cy="134" r="5" fill="#232327" stroke="#55555E" stroke-width="1.2"/>` + cap(m(50), 132, m(47), 180, 19) + cap(m(47), 184, m(46), 222, 12) + `<ellipse cx="${m(46)}" cy="228" rx="6" ry="3" fill="#232327" stroke="#55555E" stroke-width="1.2"/>`; };
  const musc = MAP_SHAPES[side].map(([m, cx, cy, rx, ry, rot]) => { const f = fillOf(m), glow = f !== "#3A3A40" ? ' filter="url(#mglow)"' : "";
    return [cx, 120 - cx].map((x, i) => `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${i ? -rot : rot} ${x} ${cy})" fill="${f}" stroke="${f === "#3A3A40" ? "#4A4A52" : "none"}" stroke-width=".8"${glow}/>`).join(""); }).join("");
  return `<svg viewBox="0 0 120 240" class="bmap" role="img" aria-label="${side === "front" ? "Вид спереди" : "Вид сзади"}"><defs><filter id="mglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    ${limbs(0)}${limbs(1)}<path d="M38,40 Q60,34 82,40 L86,50 Q80,80 76,110 L80,130 Q60,137 40,130 L44,110 Q40,80 34,50 Z" fill="#232327" stroke="#55555E" stroke-width="1.2"/>
    ${cap(60, 28, 60, 36, 10)}<circle cx="60" cy="18" r="11" fill="#232327" stroke="#55555E" stroke-width="1.2"/>
    ${musc}<line x1="60" y1="40" x2="60" y2="${side === "front" ? 112 : 120}" stroke="#55555E" stroke-width=".8"/></svg>`;
}
function muscleLegend(exKey) {
  const [pri, sec] = EX_MUSC[exKey] || [[], []];
  return `<div class="mleg"><div><span class="mdot" style="background:#F2414F"></span><b>Работают</b><br><span>${pri.map(m => MUSCLE_RU[m]).join(", ") || "—"}</span></div>${sec.length ? `<div><span class="mdot" style="background:#FF8A3D"></span><b>Помогают</b><br><span>${sec.map(m => MUSCLE_RU[m]).join(", ")}</span></div>` : ""}</div>`;
}

/* анимация: шарнирная фигура, позы A и B, плавный переход */
const SEG = { torso: 50, ua: 27, fa: 25, th: 40, sh: 39 };
const DEG = Math.PI / 180, FLOOR = 158;
const vdir = a => [Math.sin(a * DEG), Math.cos(a * DEG)];
const vadd = (p, q) => [p[0] + q[0], p[1] + q[1]], vsub = (p, q) => [p[0] - q[0], p[1] - q[1]], vmul = (p, k) => [p[0] * k, p[1] * k];
const SEAT = (x1, x2, y) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="7" rx="3" fill="#3A3A40"/><line x1="${(x1 + x2) / 2}" y1="${y + 7}" x2="${(x1 + x2) / 2}" y2="${FLOOR}" stroke="#3A3A40" stroke-width="5"/>`;
const PLATE = p => `<circle cx="${p[0]}" cy="${p[1]}" r="12" fill="#1C1C1F" stroke="#9A9AA3" stroke-width="2.5"/><circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#9A9AA3"/>`;
const DB = p => `<rect x="${p[0] - 9}" y="${p[1] - 4.5}" width="18" height="9" rx="3" fill="#9A9AA3"/><rect x="${p[0] - 11}" y="${p[1] - 6.5}" width="5" height="13" rx="2" fill="#C8C8CE"/><rect x="${p[0] + 6}" y="${p[1] - 6.5}" width="5" height="13" rx="2" fill="#C8C8CE"/>`;
const CABLE = (p, q) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#8D8D95" stroke-width="1.6"/><circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="#8D8D95"/>`;
const EX_ANIM = {
  squat: { a: { anchor: "ankle", ax: 112, ay: 152, t: 5, th: 0, sh: 0, ua: -25, fa: 170 }, b: { t: 40, th: 82, sh: -28, ua: 5, fa: 200 }, front: J => PLATE([J.sho[0] - 4, J.sho[1] - 2]), cue: "Таз назад и вниз, спина прямая, колени по линии носков" },
  goblet: { a: { anchor: "ankle", ax: 112, ay: 152, t: 3, th: 0, sh: 0, ua: 15, fa: 165 }, b: { t: 25, th: 86, sh: -30, ua: 30, fa: 175 }, front: J => DB(J.wri), cue: "Гантель у груди, садись глубоко, локти между коленей" },
  rdl: { a: { anchor: "ankle", ax: 120, ay: 152, t: 0, th: 0, sh: 0, ua: 0, fa: 0 }, b: { t: 80, th: 15, sh: -6, ua: 4, fa: 4 }, front: J => PLATE(J.wri), cue: "Таз уходит назад, гриф скользит по ногам, спина ровная" },
  lunge: { a: { anchor: "ankle", ax: 132, ay: 152, t: 0, th: 15, sh: 0, th2: -20, sh2: -15, ua: 0, fa: 0 }, b: { t: 5, th: 85, sh: -8, th2: -5, sh2: -75 }, front: J => DB(J.wri), cue: "Опускайся вертикально вниз, заднее колено почти касается пола" },
  legpress: { a: { anchor: "hip", ax: 88, ay: 118, t: -55, th: 150, sh: 62, ua: 20, fa: 70 }, b: { th: 118, sh: 118 }, back: J => `<line x1="${J.hip[0] + 6}" y1="${J.hip[1] + 11}" x2="${J.sho[0] - 9}" y2="${J.sho[1] + 5}" stroke="#3A3A40" stroke-width="9" stroke-linecap="round"/>`, front: J => { const n = vdir(208); return `<line x1="${J.ank[0] + n[0] * 16}" y1="${J.ank[1] + n[1] * 16}" x2="${J.ank[0] - n[0] * 16}" y2="${J.ank[1] - n[1] * 16}" stroke="#9A9AA3" stroke-width="6" stroke-linecap="round"/>`; }, noFoot: true, cue: "Поясница прижата, колени не выпрямляй до щелчка" },
  legcurl: { a: { anchor: "hip", ax: 104, ay: 106, t: -90, th: 90, sh: 92, ua: 0, fa: -10 }, b: { sh: 192 }, back: () => SEAT(30, 150, 113), front: J => `<circle cx="${J.ank[0]}" cy="${J.ank[1] - 7}" r="5" fill="#9A9AA3"/>`, noFoot: true, cue: "Таз прижат к скамье, сгибай плавно, без рывков" },
  calf: { a: { anchor: "ankle", ax: 112, ay: 151, t: 0, th: 0, sh: 0, ua: 0, fa: 0 }, b: { ay: 140 }, front: J => DB(J.wri), cue: "Вверху пауза 1 секунда, внизу полная растяжка" },
  bench: { a: { anchor: "hip", ax: 140, ay: 112, t: -90, th: 75, sh: -25, ua: 60, fa: 175 }, b: { ua: 170, fa: 175 }, back: () => SEAT(40, 150, 119), front: J => PLATE(J.wri), cue: "Лопатки сведены, гриф опускается на низ груди" },
  incline: { a: { anchor: "hip", ax: 135, ay: 118, t: -55, th: 80, sh: -20, ua: 45, fa: 150 }, b: { ua: 145, fa: 150 }, back: J => `<line x1="${J.hip[0] + 4}" y1="${J.hip[1] + 12}" x2="${J.sho[0] - 10}" y2="${J.sho[1] + 4}" stroke="#3A3A40" stroke-width="9" stroke-linecap="round"/>` + SEAT(118, 152, 126), front: J => DB(J.wri), cue: "Жми вверх и чуть назад, локти под 45°" },
  fly: { a: { anchor: "ankle", ax: 112, ay: 152, t: 15, th: 0, sh: 0, ua: -75, fa: -60 }, b: { ua: 80, fa: 85 }, back: J => CABLE(J.wri, [22, 34]), cue: "Локти чуть согнуты, своди руки перед грудью" },
  dips: { a: { anchor: "wrist", ax: 120, ay: 88, t: 12, th: -5, sh: -80, ua: 0, fa: 0 }, b: { t: 25, ua: -75, fa: 8 }, back: J => `<rect x="${J.wri[0] - 14}" y="${J.wri[1] + 2}" width="28" height="6" rx="3" fill="#9A9AA3"/><line x1="${J.wri[0]}" y1="${J.wri[1] + 8}" x2="${J.wri[0]}" y2="${FLOOR}" stroke="#3A3A40" stroke-width="5"/>`, noFoot: true, cue: "Корпус чуть вперёд, опускайся до 90° в локтях" },
  pushdown: { a: { anchor: "ankle", ax: 108, ay: 152, t: 8, th: 0, sh: 0, ua: 5, fa: 160 }, b: { fa: 3 }, back: J => CABLE(J.wri, [132, 8]), cue: "Локти прижаты и неподвижны, разгибай до конца" },
  ohtri: { a: { anchor: "hip", ax: 110, ay: 118, t: 0, th: 90, sh: 0, ua: 172, fa: -15 }, b: { fa: 178 }, back: () => SEAT(88, 128, 124), front: J => DB(J.wri), cue: "Локти смотрят вверх и не разводятся" },
  latpull: { a: { anchor: "hip", ax: 112, ay: 118, t: -12, th: 88, sh: 5, ua: 175, fa: 178 }, b: { ua: 15, fa: 165 }, back: J => SEAT(90, 130, 124) + CABLE(J.wri, [116, 6]) + `<rect x="${J.kne[0] - 8}" y="${J.kne[1] - 14}" width="16" height="7" rx="3" fill="#3A3A40"/>`, front: J => `<circle cx="${J.wri[0]}" cy="${J.wri[1]}" r="4" fill="#C8C8CE"/>`, cue: "Тяни локтями вниз к бокам, грудь вперёд" },
  cablerow: { a: { anchor: "hip", ax: 70, ay: 130, t: 5, th: 78, sh: 88, ua: 80, fa: 85 }, b: { ua: -35, fa: 85 }, back: J => SEAT(52, 92, 136) + CABLE(J.wri, [212, 112]) + `<line x1="${J.ank[0] + 6}" y1="${J.ank[1] - 14}" x2="${J.ank[0] + 6}" y2="${FLOOR}" stroke="#3A3A40" stroke-width="5"/>`, noFoot: true, cue: "Спина ровная, тяни к животу, своди лопатки" },
  dbrow: { a: { anchor: "ankle", ax: 118, ay: 152, t: 78, th: 15, sh: -5, ua: 0, fa: 0 }, b: { ua: -160, fa: 0 }, front: J => DB(J.wri), cue: "Тяни гантель к поясу локтем, корпус не крути" },
  bbrow: { a: { anchor: "ankle", ax: 118, ay: 152, t: 55, th: 20, sh: -8, ua: 0, fa: 0 }, b: { ua: -140, fa: -10 }, front: J => PLATE(J.wri), cue: "Наклон около 45°, гриф к низу живота" },
  assist: { a: { anchor: "wrist", ax: 110, ay: 10, t: -5, th: 5, sh: -80, ua: 180, fa: 180 }, b: { ua: 25, fa: 172 }, back: J => `<line x1="70" y1="10" x2="160" y2="10" stroke="#9A9AA3" stroke-width="4" stroke-linecap="round"/><rect x="${J.kne[0] - 12}" y="${J.kne[1] + 5}" width="24" height="7" rx="3" fill="#3A3A40"/>`, noFoot: true, cue: "Тяни грудь к перекладине, без раскачки" },
  curl: { a: { anchor: "ankle", ax: 112, ay: 152, t: 0, th: 0, sh: 0, ua: 3, fa: 2 }, b: { fa: 150 }, front: J => DB(J.wri), cue: "Локти прижаты к корпусу, без рывков" },
  bbcurl: { a: { anchor: "ankle", ax: 112, ay: 152, t: 0, th: 0, sh: 0, ua: 3, fa: 2 }, b: { fa: 150 }, front: J => PLATE(J.wri), cue: "Локти неподвижны, корпус не раскачивай" },
  hammer: { a: { anchor: "ankle", ax: 112, ay: 152, t: 0, th: 0, sh: 0, ua: 3, fa: 2 }, b: { fa: 150 }, front: J => `<rect x="${J.wri[0] - 4.5}" y="${J.wri[1] - 9}" width="9" height="18" rx="3" fill="#9A9AA3"/>`, cue: "Ладони смотрят друг на друга" },
  crunch: { a: { anchor: "hip", ax: 118, ay: 150, t: -88, th: 140, sh: 25, ua: 20, fa: 160, rel: 1 }, b: { t: -58 }, noFoot: true, cue: "Подкручивай таз к рёбрам, не тяни голову руками" },
  plank: { a: { anchor: "hip", ax: 126, ay: 138, t: -80, th: 82, sh: 84, ua: 0, fa: -90 }, b: { ay: 135 }, noFoot: true, cue: "Тело — прямая линия, живот и ягодицы напряжены" },
  dbpress: { front2: 1, a: { abd: 85, fa: 180 }, b: { abd: 162, fa: 176 }, cue: "Жми вверх над головой, не прогибай поясницу" },
  lateral: { front2: 1, a: { abd: 12, fa: 15 }, b: { abd: 88, fa: 95 }, cue: "Поднимай до уровня плеч, локти чуть согнуты" },
  rearfly: { front2: 1, a: { abd: 10, fa: 14 }, b: { abd: 80, fa: 88 }, cue: "Корпус наклонён вперёд, разводи руки лопатками" }
};
function hlOf(exKey) {
  const [pri, sec] = EX_MUSC[exKey] || [[], []], seg = { chest: "torso", abs: "torso", obliques: "torso", lats: "torso", lowerback: "torso", traps: "torso", delts: "sho", rdelts: "sho", biceps: "ua", triceps: "ua", forearms: "fa", quads: "th", hamstrings: "th", adductors: "th", glutes: "hip", calves: "sh" };
  const h = {}; sec.forEach(m => h[seg[m]] = "s"); pri.forEach(m => h[seg[m]] = "p"); return h;
}
const segCol = v => v === "p" ? "#F2414F" : v === "s" ? "#FF8A3D" : "#E9E9EE";
const seg = (p, q, w, c, op = 1) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
function solvePose(P) {
  const tv = [Math.sin(P.t * DEG) * SEG.torso, -Math.cos(P.t * DEG) * SEG.torso];
  const ua = P.rel ? 180 - P.t + P.ua : P.ua, fa = P.rel ? 180 - P.t + P.fa : P.fa;
  let hip, sho, elb, wri, kne, ank;
  if (P.anchor === "ankle") { ank = [P.ax, P.ay]; kne = vsub(ank, vmul(vdir(P.sh), SEG.sh)); hip = vsub(kne, vmul(vdir(P.th), SEG.th)); sho = vadd(hip, tv); }
  else if (P.anchor === "wrist") { wri = [P.ax, P.ay]; elb = vsub(wri, vmul(vdir(fa), SEG.fa)); sho = vsub(elb, vmul(vdir(ua), SEG.ua)); hip = vsub(sho, tv); }
  else { hip = [P.ax, P.ay]; sho = vadd(hip, tv); }
  elb ||= vadd(sho, vmul(vdir(ua), SEG.ua)); wri ||= vadd(elb, vmul(vdir(fa), SEG.fa));
  kne ||= vadd(hip, vmul(vdir(P.th), SEG.th)); ank ||= vadd(kne, vmul(vdir(P.sh), SEG.sh));
  const kne2 = P.th2 != null ? vadd(hip, vmul(vdir(P.th2), SEG.th)) : null, ank2 = kne2 ? vadd(kne2, vmul(vdir(P.sh2), SEG.sh)) : null;
  const head = vadd(sho, [Math.sin(P.t * DEG) * 14, -Math.cos(P.t * DEG) * 14]);
  return { hip, sho, elb, wri, kne, ank, kne2, ank2, head };
}
function sideFigure(def, h, p) {
  const P = {}; for (const k in def.a) P[k] = def.a[k];
  for (const k in def.b) P[k] = def.a[k] + (def.b[k] - def.a[k]) * p;
  const J = solvePose(P);
  let s = `<line x1="8" y1="${FLOOR}" x2="212" y2="${FLOOR}" stroke="#3A3A40" stroke-width="2"/>` + (def.back ? def.back(J) : "");
  if (J.kne2) s += seg(J.hip, J.kne2, 14, segCol(h.th), .45) + seg(J.kne2, J.ank2, 10, segCol(h.sh), .45);
  s += seg(J.hip, J.sho, 19, segCol(h.torso));
  s += seg(J.hip, J.kne, 15, segCol(h.th)) + seg(J.kne, J.ank, 11, segCol(h.sh));
  if (!def.noFoot) s += seg(J.ank, [J.ank[0] + 12, FLOOR - 2], 7, "#E9E9EE");
  s += `<circle cx="${J.hip[0].toFixed(1)}" cy="${J.hip[1].toFixed(1)}" r="9.5" fill="${segCol(h.hip)}"/>`;
  s += `<circle cx="${J.head[0].toFixed(1)}" cy="${J.head[1].toFixed(1)}" r="9.5" fill="#E9E9EE"/>`;
  s += `<circle cx="${J.sho[0].toFixed(1)}" cy="${J.sho[1].toFixed(1)}" r="7.5" fill="${segCol(h.sho)}"/>`;
  s += seg(J.sho, J.elb, 10, segCol(h.ua)) + seg(J.elb, J.wri, 8.5, segCol(h.fa)) + `<circle cx="${J.wri[0].toFixed(1)}" cy="${J.wri[1].toFixed(1)}" r="4.5" fill="#E9E9EE"/>`;
  return s + (def.front ? def.front(J) : "");
}
function frontFigure(def, h, p) {
  const abd = def.a.abd + (def.b.abd - def.a.abd) * p, fa = def.a.fa + (def.b.fa - def.a.fa) * p;
  let s = `<line x1="8" y1="${FLOOR}" x2="212" y2="${FLOOR}" stroke="#3A3A40" stroke-width="2"/>`;
  s += seg([100, 100], [98, 128], 14, segCol(h.th)) + seg([98, 128], [97, 154], 10, segCol(h.sh)) + seg([120, 100], [122, 128], 14, segCol(h.th)) + seg([122, 128], [123, 154], 10, segCol(h.sh));
  s += `<path d="M89,46 Q110,41 131,46 L127,98 Q110,104 93,98 Z" fill="${segCol(h.torso)}"/><circle cx="110" cy="30" r="10" fill="#E9E9EE"/>`;
  [[89, -1], [131, 1]].forEach(([x, sgn]) => {
    const sho = [x, 50], elb = [x + sgn * Math.sin(abd * DEG) * 27, 50 + Math.cos(abd * DEG) * 27], wri = [elb[0] + sgn * Math.sin(fa * DEG) * 25, elb[1] + Math.cos(fa * DEG) * 25];
    s += `<circle cx="${x}" cy="50" r="7.5" fill="${segCol(h.sho)}"/>` + seg(sho, elb, 10, segCol(h.ua)) + seg(elb, wri, 8.5, segCol(h.fa)) + DB(wri);
  });
  return s;
}
const reduceMotion = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
function figBody(exKey, p) {
  const def = EX_ANIM[exKey]; if (!def) return "";
  if (!def.front2) return sideFigure(def, hlOf(exKey), p);
  const [pri, sec] = EX_MUSC[exKey] || [[], []], h = hlOf(exKey), tm = ["chest", "abs", "obliques"];
  h.torso = tm.some(m => pri.includes(m)) ? "p" : tm.some(m => sec.includes(m)) ? "s" : undefined;
  return frontFigure(def, h, p);
}
function exDemo(ex) {
  const def = EX_ANIM[ex.k];
  return `<div class="demo">
    ${def ? `<div class="animbox"><svg class="exanim" data-ex="${ex.k}" viewBox="0 -14 220 179" role="img" aria-label="Анимация техники: ${esc(ex.n)}">${figBody(ex.k, reduceMotion ? 1 : 0)}</svg><div class="cue">${esc(def.cue)}</div></div>` : ""}
    <div class="mrow"><div class="maps">${bodyMap("front", ex.k)}${bodyMap("back", ex.k)}</div>${muscleLegend(ex.k)}</div>
  </div>`;
}
/* темп: пауза внизу → подъём 1 с → пауза → опускание 1,4 с */
function tempo(ms) {
  const c = (ms % 3200) / 3200, ease = x => (1 - Math.cos(Math.PI * x)) / 2;
  if (c < .12) return 0; if (c < .43) return ease((c - .12) / .31); if (c < .55) return 1; return ease(1 - (c - .55) / .45);
}
let animOn = false;
function animTick(ts) {
  const els = alive ? root.querySelectorAll("svg.exanim") : [];
  if (!els.length) { animOn = false; return; }
  const p = tempo(ts);
  els.forEach(el => { if (el.getClientRects().length) el.innerHTML = figBody(el.dataset.ex, p); });
  requestAnimationFrame(animTick);
}
function ensureAnim() { if (alive && !animOn && !reduceMotion && root.querySelector("svg.exanim")) { animOn = true; requestAnimationFrame(animTick); } }

/* ---------- периодизация, план питания, сброс ---------- */
const RECOVERY_WEEKS = [9, 18];
const isRecovery = k => RECOVERY_WEEKS.includes(weekNo(k));
const dayType = k => { const pl = planFor(k); return isStr(pl) ? "str" : pl === "cardio" ? "cardio" : "rest"; };
const DAY_SHIFT = { str: 150, cardio: -75, rest: -150 }; // за неделю ≈ 0: углеводы переносятся на силовые дни
const DAY_TYPE_RU = { str: "Силовой день", cardio: "День кардио", rest: "День отдыха" };
const ISOLATION = new Set(["fly", "pushdown", "ohtri", "lateral", "rearfly", "curl", "bbcurl", "hammer", "calf", "legcurl", "crunch", "plank"]);
const HEAVY = new Set(["squat", "bench", "rdl", "bbrow", "legpress"]);
const restFor = key => HEAVY.has(key) ? 150 : ISOLATION.has(key) ? 75 : 105;
const restTxt = key => { const r = restFor(key); return r >= 150 ? "2–3 мин" : r >= 105 ? "1,5–2 мин" : "60–90 с"; };
function exSets(ex, k, idx) {
  const w = weekNo(k);
  if (RECOVERY_WEEKS.includes(w)) return Math.max(2, Math.ceil(ex.s / 2));
  if (w >= 5 && idx === 0 && !ex.sec) return ex.s + 1;
  return ex.s;
}
function rirTxt(k) { const w = weekNo(k); return isRecovery(k) ? "4+ в запасе" : w <= 4 ? "3 в запасе" : "1–2 в запасе"; }

/* продукты: на 100 г (яйцо — на 1 шт.) — ккал, белок, жиры, углеводы */
const FOODS = {
  egg: ["Яйца", 78, 6.3, 5.3, .4, "шт"], oats: ["Овсянка (сухая)", 370, 12, 6, 62], banana: ["Банан", 89, 1.1, .3, 23],
  chicken: ["Куриная грудка (сырая)", 113, 23.6, 1.9, 0], buckwheat: ["Гречка (сухая)", 343, 12.6, 3.3, 62], veg: ["Овощи (огурец, помидор, капуста, перец)", 25, 1.2, .2, 4.5],
  oil: ["Масло оливковое", 898, 0, 99.8, 0], cottage: ["Творог 5%", 121, 17, 5, 1.8], apple: ["Яблоко", 52, .3, .2, 14], nuts: ["Орехи", 620, 18, 55, 14],
  turkey: ["Индейка или треска (сырая)", 114, 24, 2, 0], potato: ["Картофель (сырой)", 77, 2, .1, 17]
};
const MEAL_TEMPLATE = [
  ["b", "Завтрак · 7:30", [["egg", 3], ["oats", 50, 1], ["banana", 120]], "Овсянку вари на воде, можно добавить корицу. Яйца — омлет или варёные."],
  ["l", "Обед · 13:00", [["chicken", 170], ["buckwheat", 60, 1], ["veg", 250], ["oil", 10]], "Мясо взвешивай сырым, крупу — сухой. Масло — в салат."],
  ["s", "Перекус · 16:30", [["cottage", 200], ["apple", 150], ["nuts", 20]], "В силовой день — за 1–1,5 часа до зала."],
  ["d", "Ужин · 19:30", [["turkey", 180], ["potato", 200, 1], ["veg", 250], ["oil", 10]], "За 2–3 часа до сна. Картофель запекай или вари."]
];
function mealPlan(kcalTarget) {
  const calc = f => MEAL_TEMPLATE.map(([id, n, items, note]) => {
    const rows = items.map(([fk, g, flex]) => { const F = FOODS[fk], qty = flex ? Math.max(20, Math.round(g * f / 5) * 5) : g, m = F[5] ? qty : qty / 100;
      return { n: F[0], qty, unit: F[5] || "г", kcal: F[1] * m, p: F[2] * m, f: F[3] * m, c: F[4] * m }; });
    const sum = rows.reduce((a, r) => ({ kcal: a.kcal + r.kcal, p: a.p + r.p, f: a.f + r.f, c: a.c + r.c }), { kcal: 0, p: 0, f: 0, c: 0 });
    return { id, n, note, rows, sum };
  });
  let lo = .4, hi = 3;
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2, tot = calc(mid).reduce((a, m) => a + m.sum.kcal, 0); if (tot > kcalTarget) hi = mid; else lo = mid; }
  const meals = calc((lo + hi) / 2);
  const dsum = meals.reduce((a, m) => ({ kcal: a.kcal + m.sum.kcal, p: a.p + m.sum.p, f: a.f + m.sum.f, c: a.c + m.sum.c }), { kcal: 0, p: 0, f: 0, c: 0 });
  return { meals, day: dsum };
}
function weeklyShopping() {
  const t0 = targets(TODAY), base = t0.kcal - t0.shift, out = {};
  [["str", 3], ["cardio", 3], ["rest", 1]].forEach(([dt, n]) => mealPlan(base + DAY_SHIFT[dt]).meals.forEach(m => m.rows.forEach(r => { out[r.n] = out[r.n] || { q: 0, u: r.unit }; out[r.n].q += r.qty * n; })));
  return Object.entries(out).map(([n, { q, u }]) => u === "шт" ? `${n} — ${Math.ceil(q)} шт` : q >= 1000 ? `${n} — ${(Math.ceil(q / 100) / 10).toLocaleString("ru-RU")} кг` : `${n} — ${Math.ceil(q / 50) * 50} г`);
}
function nutritionPlanHTML() {
  const k = state.date, t = targets(k), dt = state.planDay || t.dayType;
  const kcal = t.kcal - t.shift + (t.rec ? 0 : DAY_SHIFT[dt]);
  const mp = mealPlan(kcal);
  const n1 = x => Math.round(x);
  return `<section class="card">
    <div class="row between"><h2>План питания на день</h2><span class="label">${t.rec ? "неделя восстановления" : DAY_TYPE_RU[t.dayType]}</span></div>
    <div class="small muted">Готовый день под твою норму. Граммовки гарниров подстроены под калории выбранного дня. Можно есть ровно так или менять продукты по таблице замен ниже.</div>
    <div class="chips">${Object.entries(DAY_TYPE_RU).map(([id, n]) => `<button type="button" class="chip" data-act="planDay" data-v="${id}" aria-pressed="${dt === id}">${n}${!t.rec ? ` · ${DAY_SHIFT[id] > 0 ? "+" : ""}${DAY_SHIFT[id]}` : ""}</button>`).join("")}</div>
    <div class="grid3">
      <div class="stat"><span class="label">Калории</span><span class="v">${n1(mp.day.kcal)}</span></div>
      <div class="stat"><span class="label">Белок</span><span class="v">${n1(mp.day.p)}<small> г</small></span></div>
      <div class="stat"><span class="label">Ж / У</span><span class="v" style="font-size:18px">${n1(mp.day.f)}<small> / </small>${n1(mp.day.c)}</span></div>
    </div>
    ${mp.meals.map(m => `<div class="pmeal"><div class="row between"><h3>${m.n}</h3><span class="num small muted">${n1(m.sum.kcal)} ккал · Б ${n1(m.sum.p)}</span></div>
      ${m.rows.map(r => `<div class="prow"><span>${esc(r.n)}</span><b class="num">${r.qty} ${r.unit}</b></div>`).join("")}
      <div class="small muted">${esc(m.note)}</div></div>`).join("")}
    <div class="small muted">Почему так: в силовой день больше углеводов — силы на тренировку и восстановление. В дни кардио и отдыха меньше. За неделю выходит та же норма.</div>
  </section>
  <section class="card">
    <h2>Замены продуктов</h2>
    <div class="swap"><b>Белок</b><span>Курица ↔ индейка ↔ треска ↔ минтай — 1:1 по весу. Говядина постная — на 20% меньше. Лосось или скумбрия — на 40% меньше и без масла. 3 яйца ≈ 200 г творога 5% ≈ 170 г курицы.</span></div>
    <div class="swap"><b>Гарнир</b><span>Гречка ↔ рис ↔ булгур ↔ макароны твёрдых сортов — 1:1 по сухому весу. 60 г сухой крупы ≈ 270 г картофеля ≈ 3 ломтика цельнозернового хлеба.</span></div>
    <div class="swap"><b>Жиры</b><span>10 г масла ≈ 15 г орехов ≈ 1/3 авокадо ≈ 20 г сыра.</span></div>
    <div class="swap"><b>Перекус</b><span>Творог ↔ греческий йогурт или скир 300 г ↔ протеиновый коктейль (30 г) + фрукт.</span></div>
  </section>
  <section class="card">
    <div class="row between"><h2>Покупки на неделю</h2><span class="label">по этому плану</span></div>
    <ul class="plain small">${weeklyShopping().map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <div class="small muted">Готовь мясо и крупы на 2–3 дня вперёд: воскресенье и среда. Это главный приём против срывов.</div>
  </section>
  <section class="card">
    <h2>Правила питания</h2>
    ${[
      [`Белок — ${t.prot} г каждый день`, "Это главное число. Белок сохраняет мышцы на дефиците и дольше всех держит сытость. 30–45 г в каждом приёме пищи. Не добираешь — протеиновый коктейль."],
      ["Овощи и клетчатка", "500+ г овощей и 1–2 фрукта в день. Клетчатка — 30 г. Объём в желудке без калорий: главный способ не голодать на дефиците."],
      ["Вода и соль", `Около ${t.water} л воды в день, в зале — плюс 0,5 л. Соль не убирай: при тренировках и кардио она нужна. Скачок веса после солёного ужина — это вода, не жир.`],
      ["Сладкое: правило 10%", "До 200 ккал в день можно отдать на то, что любишь: шоколад, печенье, мороженое. Но внутри нормы и после основной еды. Запреты чаще всего и приводят к срывам."],
      ["Алкоголь", "Пиво 0,5 л — около 220 ккал, бокал вина — 120. Алкоголь тормозит сжигание жира и восстановление мышц. Максимум раз в неделю, учитывай в норме."],
      ["Кафе и столовая", "Бери: мясо или рыбу на гриле, гарнир из круп, салат из свежих овощей без майонеза. Избегай: жареного в панировке, соусов, сладких напитков. Записывай примерно — это лучше, чем ничего."],
      ["До и после тренировки", "За 1–1,5 часа до зала — белок и углеводы (перекус из плана). После — полноценный приём пищи в течение 2 часов. На голодный желудок силовые хуже."],
      ["Недели восстановления", "9-я и 18-я недели: еда на уровне расхода, тренировки легче. Отдыхает голова и гормоны, после такой недели вес обычно снова уходит быстрее."],
      ["Добавки, которые работают", "Креатин 3–5 г каждый день — сила и мышцы, безопасен. Витамин D 2000 МЕ зимой. Протеин — просто удобная еда, не обязателен. Жиросжигатели не работают."],
      ["Если вес стоит 2 недели", "Сначала проверь, всё ли записываешь, включая масло и напитки. Если всё честно — урежь 150 ккал или добавь 2000 шагов. Приложение подскажет во вкладке «Прогресс»."],
      ["Сорвался", "Ничего не компенсируй голоданием. Следующий приём пищи — по плану, и всё. Один день ничего не решает, решает неделя."]
    ].map(([h, x]) => `<details class="lib"><summary><b>${h}</b><span class="chev">+</span></summary><div class="small">${x}</div></details>`).join("")}
  </section>`;
}

/* программа: план на 26 недель и таблицы по дням */
function programDetailHTML(prog, k) {
  const cw = weekNo(k);
  const cells = Array.from({ length: 26 }, (_, i) => { const w = i + 1, c = RECOVERY_WEEKS.includes(w) ? "rec" : w <= 4 ? "p1" : w <= 17 ? "p2" : "p3"; return `<i class="${c} ${w === cw ? "now" : ""}" title="Неделя ${w}"></i>`; }).join("");
  const order = [2, 4, 6];
  return `<section class="card">
    <div class="row between"><h2>План на 26 недель</h2><span class="label">сейчас неделя ${Math.max(1, cw)}</span></div>
    <div class="weeks">${cells}</div>
    <div class="wleg"><span><i class="p1"></i>1–4 техника</span><span><i class="p2"></i>5–17 прогрессия</span><span><i class="p3"></i>19–26 финиш</span><span><i class="rec"></i>9, 18 восстановление</span></div>
    <ul class="plain small">
      <li><b>Недели 1–4.</b> Учим технику: 3 подхода, оставляй 3 повтора в запасе.</li>
      <li><b>Недели 5–17.</b> Растёт нагрузка: в первом упражнении дня +1 подход, до отказа остаётся 1–2 повтора. Вес добавляется по подсказкам.</li>
      <li><b>Недели 9 и 18 — восстановление.</b> Вес −10%, подходов вдвое меньше, еда на уровне расхода. Без этих недель к третьему месяцу копится усталость и падают силовые.</li>
      <li><b>Недели 19–26.</b> Держи рабочие веса, кардио длиннее. Задача — сохранить мышцы, пока уходят последние килограммы.</li>
    </ul>
  </section>
  <section class="card">
    <div class="row between"><h2>Силовые по дням</h2><span class="label">${rirTxt(k)}</span></div>
    ${order.filter(wd => prog.days[wd]).map(wd => { const w = WORKOUTS[prog.days[wd]];
      return `<div class="pmeal"><div class="row between"><h3>${WD[wd]} · ${w.name}</h3><span class="small muted">~60 мин</span></div>
        <div class="prow head"><span>Упражнение</span><span>Подходы</span><span>Отдых</span></div>
        ${w.ex.map((e, i) => `<div class="prow"><span>${esc(e.n)}</span><b class="num">${exSets(e, k, i)} × ${e.lo}–${e.hi}${e.sec ? " с" : ""}</b><span class="muted small">${restTxt(e.k)}</span></div>`).join("")}</div>`; }).join("")}
    <div class="small muted">Разминка перед каждой силовой: 5–7 минут кардио, затем 2 лёгких подхода в первом упражнении (50% и 70% рабочего веса).</div>
  </section>
  <section class="card">
    <h2>Кардио по дням</h2>
    ${[1, 3, 5].map(wd => { const kk = addDays(weekRange(k)[0], (wd + 6) % 7), cp = cardioPlan(kk); return `<div class="pmeal"><div class="row between"><h3>${WD[wd]} · ${cp.n}</h3><span class="num small muted">${cp.min} мин</span></div><div class="small">${cp.txt}</div><div class="small muted">Пульс ${cp.hr}</div></div>`; }).join("")}
    <div class="pmeal"><h3>вс · Отдых</h3><div class="small">Прогулка 40–60 минут, растяжка 10 минут. Это тоже часть плана.</div></div>
  </section>`;
}

/* сброс прогресса */
function resetDay(k) {
  delete state.days[k]; saveLocal();
  toast("День очищен", fmtDate(k));
}
function resetAll(startWeight, dropPhotos) {
  const p = state.profile;
  state.days = {};
  if (dropPhotos) { (p.photos || []).forEach(ph => state.assets?.delete(ph.id).catch(e => console.warn("asset delete", e))); p.photos = []; }
  const keep = ["age", "height", "goalWeight", "goalDate", "program", "foodPrefs", "bedtime", "stepsGoal", "sleepGoal", "why", "rewards", "menu", "photos", "seen", "lvl"];
  const np = { ...DEFAULT_PROFILE };
  keep.forEach(x => { if (p[x] !== undefined) np[x] = p[x]; });
  np.startDate = TODAY; np.startWeight = startWeight; np.kcalAdjust = 0;
  state.profile = np; day(TODAY).weight = startWeight;
  state.date = TODAY; state.confirmReset = null;
  saveLocal();
  toast("Начали заново", `Старт: ${startWeight} кг, ${fmtDate(TODAY)}`);
}
function resetHTML() {
  const c = state.confirmReset, cw = r1(currentWeight(TODAY));
  return `<section class="card">
    <h2>Сброс прогресса</h2>
    ${c === "day" ? `<div class="notice warn small">Удалить все записи за ${fmtDate(state.date)}: еду, вес, сон, шаги, тренировку? Это нельзя отменить.</div>
      <div class="grid2"><button type="button" class="btn" style="background:var(--red);color:#fff" data-act="resetDay">Удалить день</button><button type="button" class="btn ghost" data-act="resetCancel">Отмена</button></div>`
    : c === "all" ? `<div class="notice warn small">Удалятся все дни, серия, XP зала, уровни, достижения и график веса. Программа начнётся с 1-й недели с сегодняшнего дня. Цель, возраст, награды и меню останутся. Опыт и монеты в самой игре не тронутся. Это нельзя отменить.</div>
      <label class="field"><span class="label">Вес на старте, кг</span><input id="reset-w" inputmode="decimal" value="${cw}"></label>
      <button type="button" class="tog" data-act="resetPhotos" aria-pressed="${!!state.resetPhotos}"><span class="dot">${state.resetPhotos ? "✓" : ""}</span><span style="flex:1">Удалить и фото прогресса</span></button>
      <div class="grid2"><button type="button" class="btn" style="background:var(--red);color:#fff" data-act="resetAll">Начать заново</button><button type="button" class="btn ghost" data-act="resetCancel">Отмена</button></div>`
    : `<div class="small muted">Очистить один день, если записал ошибочно, или начать весь план с нуля.</div>
      <div class="grid2"><button type="button" class="btn ghost" data-act="resetAsk" data-v="day">Очистить день</button><button type="button" class="btn ghost" data-act="resetAsk" data-v="all" style="color:var(--red)">Начать заново</button></div>
      <div class="small muted">«Очистить день» удаляет записи за выбранную дату вверху: ${fmtDate(state.date)}.</div>`}
  </section>`;
}

/* перенос со страницы «Проект 78» */
function importData(obj) {
  if (!obj || typeof obj !== "object") throw new Error("bad");
  const prof = obj.profile && typeof obj.profile === "object" ? obj.profile : null;
  const days = obj.days && typeof obj.days === "object" ? obj.days : null;
  if (!prof && !days) throw new Error("bad");
  let nDays = 0;
  if (prof) {
    const { photos, ...rest } = prof; // фото со страницы сюда не переносятся
    state.profile = { ...DEFAULT_PROFILE, ...rest, ...Object.fromEntries(Object.entries(state.profile).filter(([k]) => ["photos", "why", "rewards"].includes(k) && state.profile[k] && (k !== "photos" || state.profile[k].length))) };
    if (!state.profile.photos) state.profile.photos = [];
  }
  if (days) for (const [k, v] of Object.entries(days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v || typeof v !== "object") continue;
    const cur = state.days[k];
    if (!cur) state.days[k] = { meals: [], ...v };
    else {
      const meals = [...(cur.meals || [])];
      (v.meals || []).forEach(m => { if (!meals.some(x => x.name === m.name && x.kcal === m.kcal && x.t === m.t)) meals.push(m); });
      state.days[k] = { ...v, ...cur, meals };
    }
    nDays++;
  }
  saveLocal(); writeNow();
  state.ioMsg = `Готово: перенесено дней — ${nDays}${prof ? ", настройки, меню и программа" : ""}.`;
  toast("Данные перенесены", `${nDays} дн.`);
  render();
}

/* ---------- рендер ---------- */
const SUBS = {
  food: [["today", "Дневник"], ["add", "Добавить"], ["plan", "План"], ["menu", "Меню ИИ"]],
  gym: [["work", "Тренировка"], ["tech", "Техника"], ["prog", "Программа"]],
  goals: [["lvl", "Уровень"], ["rew", "Награды"], ["photo", "Фото"], ["rev", "Разбор"]],
  progress: [["w", "Вес"], ["norm", "Норма"], ["par", "Параметры"]]
};
const VIEWS = { today: viewToday, food: viewFood, gym: viewGym, goals: viewGoals, progress: viewProgress, coach: viewCoach };
function render() {
  if (!alive) return;
  const p = state.profile;
  $("dateLbl").textContent = state.date === TODAY ? "Сегодня" : fmtDate(state.date);
  const n = diffDays(p.startDate, state.date) + 1, tot = diffDays(p.startDate, p.goalDate) + 1;
  $("dayN").textContent = n >= 1 ? `день ${n}/${tot}` : "";
  if (!state.loaded) { $("app").innerHTML = `<section class="card"><div class="muted">Открываю зал…</div></section>`; return; }
  let html = VIEWS[state.tab]();
  const subs = SUBS[state.tab];
  if (subs) {
    const cur = subs.some(x => x[0] === state.sub[state.tab]) ? state.sub[state.tab] : subs[0][0];
    const parts = html.split(/<!--g:(\w+)-->/);
    let out = parts[0];
    for (let i = 1; i < parts.length; i += 2) if (parts[i] === cur) out += parts[i + 1];
    html = `<div class="seg" role="tablist">${subs.map(([id, nm]) => `<button type="button" role="tab" data-act="sub" data-v="${id}" aria-pressed="${id === cur}">${nm}</button>`).join("")}</div>` + out;
  }
  $("app").innerHTML = html;
  const sh = $("sheet");
  sh.hidden = !state.sheet;
  setTimeout(ensureAnim, 0);
  sh.innerHTML = state.sheet ? `<div class="sheet-bg" data-act="sheetBg"><div class="sheet" role="dialog" aria-modal="true">${sheetHTML()}</div></div>` : "";
  root.querySelectorAll("nav.tabs button").forEach(a => a.setAttribute("aria-current", a.dataset.v === state.tab ? "page" : "false"));
}
function goTab(t) {
  state.tab = VIEWS[t] ? t : "today"; state.err = ""; render();
  try { host.scrollIntoView({ block: "start" }); } catch (e) { /* без прокрутки */ }
  if (state.tab === "food" && state.autoNext) { state.autoNext = false; aiNext(); }
}

/* ---------- ИИ ---------- */
function cleanItems(raw) {
  const arr = Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
  return arr.map(m => ({ name: String(m.name || "Блюдо").slice(0, 80), grams: num(m.grams), kcal: num(m.kcal) ?? 0, p: num(m.p) ?? 0, f: num(m.f) ?? 0, c: num(m.c) ?? 0 })).filter(m => m.kcal >= 0 && m.kcal < 5000);
}
const FOOD_PROMPT = () => `Предпочтения человека: ${state.profile.foodPrefs || "нет"}.
Ты нутрициолог. Оцени калории и БЖУ каждой позиции по типичным значениям для продуктов из магазинов и столовых Узбекистана и России. Если вес не указан, возьми обычную порцию и укажи её в grams. Название — коротко, по-русски, с весом.
Ответь только JSON: {"items":[{"name":"Гречка варёная 200 г","grams":200,"kcal":220,"p":8,"f":2,"c":42}],"note":"одно короткое замечание по белку или порции, можно пустую строку"}`;
function aiError(e) {
  if (e?.code === "not_granted") return "Доступ к ИИ не разрешён.";
  if (e?.code === "rate_limited") return "Слишком много запросов. Подожди минуту и попробуй снова.";
  if (e?.code === "invalid_json") return "ИИ ответил не по формату. Нажми ещё раз или добавь вручную.";
  return "ИИ сейчас недоступен. Добавь вручную или попробуй позже.";
}
async function aiFood(text, image) {
  if (!state.ai || state.busy) return;
  state.busy = true; state.err = ""; render();
  try {
    const input = image ? `${FOOD_PROMPT()}\n\nНа фото еда. Определи блюда и примерный вес.${text ? " Уточнение: " + text : ""}` : `${FOOD_PROMPT()}\n\nСъел: ${text}`;
    const res = await state.ai.json(input, image ? { images: [image], modelTier: "default" } : { modelTier: "quick" });
    const items = cleanItems(res);
    if (!items.length) throw { code: "invalid_json" };
    state.foodDraft = { items, note: String(res?.note || "").slice(0, 300) };
  } catch (e) { state.err = aiError(e); }
  state.busy = false; render();
}
function validMeal(m) { return m && typeof m.name === "string" && num(m.kcal) != null ? { name: m.name.slice(0, 120), kcal: num(m.kcal), p: num(m.p) ?? 0, f: num(m.f) ?? 0, c: num(m.c) ?? 0, why: String(m.why || "").slice(0, 160), slot: SLOT_NAME[m.slot] ? m.slot : undefined } : null; }
async function aiNext() {
  if (!state.ai || state.nextBusy) return;
  const k = state.date, t = targets(k), tot = totals(k), p = state.profile;
  const left = { kcal: Math.round(t.kcal - tot.kcal), p: Math.round(t.prot - tot.p), f: Math.round(t.fat - tot.f), c: Math.round(t.carb - tot.c) };
  state.nextBusy = true; state.err = ""; render();
  const now = new Date(), slot = SLOT_NAME[state.slot];
  try {
    const res = await state.ai.json(`Ты нутрициолог. Человек худеет и сохраняет мышцы. Осталось на сегодня: ${left.kcal} ккал, белок ${left.p} г, жиры ${left.f} г, углеводы ${left.c} г. Сейчас ${pad(now.getHours())}:${pad(now.getMinutes())}, приём пищи: ${slot}. Отбой в ${p.bedtime}.
Предложи 3 разных варианта, что съесть сейчас, из простых продуктов (магазин «у дома», столовая или быстро приготовить), с граммовками. Каждый вариант укладывается в остаток. Если калорий осталось меньше 300 — только лёгкие белковые варианты с овощами. Если белка осталось много — варианты с высоким белком.
Предпочтения: ${p.foodPrefs || "нет"}.
Ответь только JSON: {"options":[{"name":"Творог 5% 200 г + огурец + 1 хлебец","kcal":290,"p":36,"f":10,"c":14,"why":"много белка на ночь"}]}`, { modelTier: "quick" });
    const opts3 = (res?.options || []).map(validMeal).filter(Boolean).slice(0, 3);
    if (!opts3.length) throw { code: "invalid_json" };
    state.nextOpts = opts3;
  } catch (e) { state.err = aiError(e); }
  state.nextBusy = false; render();
}
async function aiMenu() {
  if (!state.ai || state.menuBusy) return;
  const t = targets(TODAY), p = state.profile;
  state.menuBusy = true; state.err = ""; render();
  try {
    const res = await state.ai.json(`Ты нутрициолог. Составь меню на 7 дней (Пн–Вс) для мужчины ${p.height} см, ~${r1(currentWeight(TODAY))} кг: похудение с сохранением мышц, 6 тренировок в неделю.
Каждый день: ${t.kcal} ккал (±5%), белок не меньше ${t.prot} г, жиры около ${t.fat} г, остальное углеводы.
4 приёма: slot "b" завтрак, "l" обед, "s" перекус, "d" ужин. Овощи в обеде и ужине.
Простые недорогие продукты из обычных магазинов, готовка до 20 минут. Повторяй блюда, чтобы можно было готовить заранее на 2–3 дня. В названии укажи граммовки.
Учитывай: ${p.foodPrefs || "ограничений нет"}.
Ответь только JSON: {"days":[{"d":"Пн","meals":[{"slot":"b","name":"Овсянка 60 г на молоке 1,5% 200 мл + 2 яйца","kcal":480,"p":30,"f":16,"c":52}]}],"shop":["Куриное филе — 2 кг"],"tip":"один совет по заготовке еды на неделю"}`, { modelTier: "default" });
    const days = (Array.isArray(res?.days) ? res.days : []).slice(0, 7).map((d, i) => ({ d: String(d.d || ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"][i]).slice(0, 3), meals: (d.meals || []).map(validMeal).filter(Boolean).slice(0, 6) })).filter(d => d.meals.length);
    if (days.length < 3) throw { code: "invalid_json" };
    p.menu = { k: TODAY, days, shop: (Array.isArray(res.shop) ? res.shop : []).map(x => String(x).slice(0, 80)).slice(0, 40), tip: String(res.tip || "").slice(0, 300) };
    state.menuDay = null; persist("profile");
    toast("Меню на неделю готово", "Список покупок — внизу меню.");
  } catch (e) { state.err = aiError(e); }
  state.menuBusy = false; render();
}
async function ask(q) {
  if (!state.ai || state.busy || !q.trim()) return;
  state.chat.push({ role: "user", content: q.trim() });
  state.chat = state.chat.slice(-12);
  state.busy = true; state.err = ""; render();
  const bubble = document.createElement("div"); bubble.className = "msg a"; bubble.textContent = "…";
  $("chat")?.append(bubble);
  try {
    const turns = [{ role: "user", content: coachContext() }, { role: "assistant", content: "Понял, я в курсе твоих данных. Спрашивай." }, ...state.chat];
    const res = await state.ai(turns, { cache: false, onText: u => { bubble.textContent = u.text; } });
    state.chat.push({ role: "assistant", content: res.text });
  } catch (e) { state.err = aiError(e); state.chat.pop(); }
  state.busy = false; render();
  $("chat")?.lastElementChild?.scrollIntoView({ block: "nearest" });
}
async function weekReview() {
  if (!state.ai || state.reviewing) return;
  state.reviewing = true; state.err = ""; render();
  const w = weekStats(TODAY), st = streakInfo(), lv = levelOf(xpTotal());
  const prompt = `${coachContext()}
Неделя ${w.a}–${w.b}: силовых ${w.s} из ${w.ps}, кардио ${w.c} из ${w.pc}, дней с итогом ${GOOD}+ из 8: ${w.good}, средний сон ${w.sleep == null ? "нет данных" : r1(w.sleep) + " ч"}. Серия ${st.n} дн., уровень «${lv.name}», темп веса ${weeklyRate() == null ? "пока не посчитан" : r1(weeklyRate()) + " кг/нед"}.
Сделай разбор недели как тренер: 1) что получилось — конкретно, с цифрами; 2) две конкретные задачи на следующую неделю; 3) одна короткая фраза поддержки без пафоса. До 120 слов, без markdown-заголовков.`;
  try {
    const res = await state.ai(prompt, { cache: false, onText: u => { const el = $("review"); if (el) el.textContent = u.text; } });
    state.profile.review = { k: TODAY, text: res.text.slice(0, 2000) }; persist("profile");
  } catch (e) { state.err = aiError(e); }
  state.reviewing = false; render();
}
async function uploadPhoto(file) {
  if (!state.assets || state.busy) return;
  state.busy = true; state.err = ""; render();
  try {
    const r = await state.assets.upload(file);
    const p = state.profile;
    p.photos = [...(p.photos || []), { id: r.id, k: TODAY, w: r1(currentWeight(TODAY)) }];
    state.photoSel = r.id; persist("profile");
    toast("Фото сохранено", p.photos.length === 1 ? "Это твоя точка старта. Следующее — через 2 недели." : "Сравни со стартом: разница уже есть.");
  } catch (e) { console.warn("upload", e); toast("Фото не загрузилось", "Возможно, кончилось место в хранилище Телеграма. Попробуй ещё раз."); }
  state.busy = false; render();
}

/* ---------- таймер отдыха ---------- */
let timerEnd = 0, timerId = 0;
function startTimer(sec) {
  timerEnd = Date.now() + sec * 1000; $("timer").hidden = false;
  clearInterval(timerId); tick(); timerId = setInterval(tick, 250);
}
function tick() {
  const left = Math.max(0, Math.round((timerEnd - Date.now()) / 1000));
  $("timerV").textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  if (!left) { clearInterval(timerId); $("timerV").textContent = "Пора!"; }
}

/* ---------- события ---------- */
function onClick(e) {
  const link = e.target.closest('a[href^="#"]');
  if (link) { e.preventDefault(); goTab(link.getAttribute("href").slice(1)); return; }
  const b = e.target.closest("[data-act]"); if (!b) return;
  if (!state.loaded && b.dataset.act !== "tab") return;
  const act = b.dataset.act, k = state.date;
  if (act === "tab") goTab(b.dataset.v);
  else if (act === "dprev") { state.date = addDays(k, -1); render(); }
  else if (act === "dnext") { state.date = addDays(k, 1); render(); }
  else if (act === "today") { state.date = TODAY; render(); }
  else if (act === "water") { const d = day(k); d.water = Math.max(0, r1((num(d.water) ?? 0) + parseFloat(b.dataset.v))); saveDay(k); render(); }
  else if (act === "plan") { const d = day(k); d.plan = b.dataset.v; saveDay(k); render(); }
  else if (act === "setDone") {
    const d = day(k); d.workout ||= { sets: {} }; d.workout.sets ||= {};
    const ex = EX_BY_KEY[b.dataset.ex], i = +b.dataset.i, arr = (d.workout.sets[ex.k] ||= []);
    const s = (arr[i] ||= {});
    if (s.w == null || s.w === "") { const v = $(`s-${ex.k}-${i}-w`)?.placeholder; if (num(v) != null) s.w = num(v); }
    if (s.r == null || s.r === "") { const v = num($(`s-${ex.k}-${i}-r`)?.value); if (v != null) s.r = v; }
    const before = records().best[ex.k]?.v ?? null;
    s.done = !s.done;
    for (let j = 0; j < arr.length; j++) arr[j] ||= {};
    const after = records().best[ex.k];
    if (s.done && before != null && after && after.k === k && after.v > before + 0.01) {
      setTimeout(() => toast("Личный рекорд!", `${ex.n}: ${ex.sec ? `${num(s.r)} сек` : `${num(s.w)} кг × ${num(s.r)}`}. +15 XP`), 50);
      reward("record", { id: `${k}:${ex.k}`, date: k, title: ex.n });
    }
    saveDay(k); render();
    const wlist = WORKOUTS[planFor(k)]?.ex || [], wi = wlist.findIndex(e2 => e2.k === ex.k), wex = wi >= 0 ? { ...wlist[wi], s: exSets(wlist[wi], k, wi) } : ex;
    if (s.done && arr.filter(x => x?.done).length >= wex.s) { state.exOpen = null; render(); }
    if (s.done) startTimer(restFor(ex.k));
  }
  else if (act === "wDone") {
    const d = day(k); d.workout ||= { sets: {} }; d.workout.done = !d.workout.done; saveDay(k); render();
    if (d.workout.done) reward("workout", { date: k, title: WORKOUTS[planFor(k)]?.name || "Силовая" });
  }
  else if (act === "cDone") {
    const d = day(k); d.cardio ||= {}; d.cardio.done = !d.cardio.done; saveDay(k); render();
    if (d.cardio.done) reward("cardio", { date: k, title: cardioPlan(k).n, min: num(d.cardio.min) });
  }
  else if (act === "timerStop") { clearInterval(timerId); $("timer").hidden = true; }
  else if (act === "aiFood") { const t = $("food-text")?.value.trim(); if (!t) { state.err = "Напиши, что съел: например «омлет из 3 яиц и хлеб»."; render(); return; } aiFood(t); }
  else if (act === "draftAdd") { const d = day(k); d.meals = [...(d.meals || []), ...state.foodDraft.items.map(m => ({ ...m, slot: state.slot, t: Date.now() }))]; state.foodDraft = null; saveDay(k); render(); }
  else if (act === "draftDrop") { state.foodDraft = null; render(); }
  else if (act === "manualAdd") {
    const name = $("m-name").value.trim(), kcal = num($("m-kcal").value);
    if (!name || kcal == null) { state.err = "Укажи название и калории."; render(); return; }
    const d = day(k); d.meals = [...(d.meals || []), { name, slot: state.slot, kcal, p: num($("m-p").value) ?? 0, f: num($("m-f").value) ?? 0, c: num($("m-c").value) ?? 0, t: Date.now() }];
    state.err = ""; saveDay(k); render();
  }
  else if (act === "recent") {
    const m = recentFoods()[+b.dataset.i]; if (!m) return;
    const d = day(k); d.meals = [...(d.meals || []), { ...m, slot: state.slot, t: Date.now() }]; saveDay(k); render();
  }
  else if (act === "tog") { const d = day(k), f = b.dataset.f; d[f] = !d[f]; saveDay(k); render(); }
  else if (act === "slot") { state.slot = b.dataset.v; render(); }
  else if (act === "aiNext") aiNext();
  else if (act === "goNext") { state.autoNext = true; state.sub.food = "add"; goTab("food"); }
  else if (act === "goAdd") { state.sub.food = "add"; goTab("food"); }
  else if (act === "sub") { state.sub[state.tab] = b.dataset.v; render(); try { host.scrollIntoView({ block: "start" }); } catch (e2) { /* без прокрутки */ } }
  else if (act === "exOpen") { state.exOpen = state._open === b.dataset.v ? "__none" : b.dataset.v; render(); b.scrollIntoView?.({ block: "nearest" }); }
  else if (act === "planDay") { state.planDay = b.dataset.v; render(); }
  else if (act === "resetAsk") { state.confirmReset = b.dataset.v; render(); }
  else if (act === "resetCancel") { state.confirmReset = null; render(); }
  else if (act === "resetPhotos") { state.resetPhotos = !state.resetPhotos; render(); }
  else if (act === "resetDay") { resetDay(state.date); state.confirmReset = null; render(); }
  else if (act === "resetAll") { const v = num($("reset-w")?.value); if (v == null || v < 40 || v > 250) { toast("Проверь вес", "Впиши вес на старте, например 89.5"); return; } resetAll(r1(v), !!state.resetPhotos); state.resetPhotos = false; render(); }
  else if (act === "sheet") { state.sheet = b.dataset.v; render(); setTimeout(() => oroot.querySelector(".sheet input")?.focus(), 60); }
  else if (act === "sheetClose") { state.sheet = null; render(); }
  else if (act === "sheetBg") { if (e.target === b) { state.sheet = null; render(); } }
  else if (act === "nextAdd") { const m = state.nextOpts?.[+b.dataset.i]; if (!m) return; const d = day(k); d.meals = [...(d.meals || []), { name: m.name, kcal: m.kcal, p: m.p, f: m.f, c: m.c, slot: state.slot, t: Date.now() }]; state.nextOpts = null; saveDay(k); render(); toast("Добавлено", m.name); }
  else if (act === "menuGen") aiMenu();
  else if (act === "menuDay") { state.menuDay = +b.dataset.i; render(); }
  else if (act === "menuEat") { const m = state.profile.menu?.days?.[+b.dataset.d]?.meals?.[+b.dataset.i]; if (!m) return; const d = day(k); d.meals = [...(d.meals || []), { name: m.name, kcal: m.kcal, p: m.p, f: m.f, c: m.c, slot: m.slot || state.slot, t: Date.now() }]; saveDay(k); render(); toast("Добавлено в съеденное", m.name); }
  else if (act === "prog") { state.profile.program = b.dataset.v; persist("profile"); render(); }
  else if (act === "delMeal") { const d = day(k); d.meals = d.meals.filter((_, i) => i !== +b.dataset.i); saveDay(k); render(); }
  else if (act === "adj") { state.profile.kcalAdjust = (state.profile.kcalAdjust || 0) + parseInt(b.dataset.v, 10); persist("profile"); render(); }
  else if (act === "ask") { const q = b.dataset.q || $("coach-q")?.value || ""; ask(q); }
  else if (act === "chatClear") { state.chat = []; state.err = ""; render(); }
  else if (act === "review") weekReview();
  else if (act === "photoSel") { state.photoSel = b.dataset.id; state.confirmDel = null; render(); }
  else if (act === "photoDelAsk") { state.confirmDel = b.dataset.id; render(); }
  else if (act === "photoDelCancel") { state.confirmDel = null; render(); }
  else if (act === "photoDel") {
    const id = b.dataset.id, p = state.profile;
    p.photos = (p.photos || []).filter(ph => ph.id !== id); state.confirmDel = null; state.photoSel = null;
    persist("profile"); render();
    state.assets?.delete(id).catch(e2 => console.warn("asset delete", e2));
  }
  else if (act === "importText") {
    const t = $("p78-import-text")?.value.trim();
    if (!t) { state.ioMsg = "Вставь текст выгрузки в поле выше."; render(); return; }
    try { importData(parseJsonLoose(t)); } catch (e2) { state.ioMsg = "Не получилось прочитать текст. Проверь, что вставлен весь файл."; render(); }
  }
  else if (act === "exportData") {
    const txt = JSON.stringify({ app: "proekt78", v: 1, profile: { ...state.profile, photos: [] }, days: state.days });
    state.ioText = txt;
    const done = ok => { state.ioMsg = ok ? "Скопировал данные в буфер обмена. Они же ниже в поле." : "Данные ниже в поле: зажми текст и скопируй."; render(); };
    try { navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); } catch (e2) { done(false); }
  }
  if (["setDone", "wDone", "cDone", "water", "draftAdd", "manualAdd", "recent", "plan", "tog", "nextAdd", "menuEat"].includes(act)) celebrate();
}
function onChange(e) {
  const el = e.target, k = state.date;
  if (!state.loaded) return;
  if (el.id === "p78-import-file" && el.files?.[0]) {
    el.files[0].text().then(t => importData(parseJsonLoose(t))).catch(() => { state.ioMsg = "Не получилось прочитать файл. Выбери файл выгрузки «Проекта 78»."; render(); });
    el.value = ""; return;
  }
  if (el.id === "prog-photo" && el.files?.[0]) { uploadPhoto(el.files[0]); el.value = ""; return; }
  if (el.dataset.time) {
    const d = day(k); if (el.value) d[el.dataset.time] = el.value; else delete d[el.dataset.time];
    const h = sleepHours(d.bed, d.wake); if (h != null) d.sleep = h;
    saveDay(k); render(); celebrate(); return;
  }
  if (el.dataset.profText) { state.profile[el.dataset.profText] = el.value.trim().slice(0, 400); persist("profile"); return; }
  if (el.dataset.reward) { const p = state.profile; p.rewards = { ...(p.rewards || {}), [el.dataset.reward]: el.value.trim().slice(0, 60) }; persist("profile"); return; }
  if (el.id === "food-photo" && el.files?.[0]) { aiFood($("food-text")?.value.trim() || "", el.files[0]); return; }
  if (el.dataset.day) {
    const key = el.dataset.day, dk = key === "waist" ? TODAY : k, d = day(dk), v = num(el.value);
    if (el.value.trim() === "") delete d[key]; else if (v != null) d[key] = v; else return;
    saveDay(dk); render(); celebrate();
  } else if (el.dataset.prof) {
    const key = el.dataset.prof;
    if (key === "bedtime") state.profile.bedtime = el.value || "23:00";
    else { const v = num(el.value); state.profile[key] = el.value.trim() === "" && key === "age" ? null : v ?? state.profile[key]; }
    persist("profile"); render();
  } else if (el.dataset.set) {
    const [ex, i, f] = el.dataset.set.split("|"), d = day(k);
    d.workout ||= { sets: {} }; d.workout.sets ||= {};
    const arr = (d.workout.sets[ex] ||= []); for (let j = 0; j <= +i; j++) arr[j] ||= {};
    const v = num(el.value); if (el.value.trim() === "") delete arr[+i][f]; else if (v != null) arr[+i][f] = v;
    saveDay(k);
  } else if (el.dataset.cardio) {
    const d = day(k); d.cardio ||= {}; const v = num(el.value);
    if (el.value.trim() === "") delete d.cardio[el.dataset.cardio]; else if (v != null) d.cardio[el.dataset.cardio] = v;
    saveDay(k);
  }
}
function onToggle(e) {
  const el = e.target; if (!el.dataset?.lib) return;
  if (el.open) { state.libOpen = el.dataset.lib; root.querySelectorAll("details.lib[open]").forEach(o => { if (o !== el) o.open = false; }); ensureAnim(); }
  else if (state.libOpen === el.dataset.lib) state.libOpen = null;
}
function onKey(e) {
  if (e.key === "Escape" && state.sheet) { state.sheet = null; render(); return; }
  if (e.key === "Enter" && !e.shiftKey && e.target.id === "coach-q") { e.preventDefault(); ask(e.target.value); }
}
const rootsAll = [root, oroot];
rootsAll.forEach(r => { r.addEventListener("click", onClick); r.addEventListener("change", onChange); r.addEventListener("toggle", onToggle, true); r.addEventListener("keydown", onKey); });

if (opts.callAI) { state.ai = makeAI(opts.callAI); state.aiImages = true; }
if (storage) state.assets = makeAssets(storage, photoCache);
render();
loadAll().catch(e => { console.warn("p78 init", e); state.loaded = true; render(); });

return {
  goTab,
  flush: () => (dirty ? writeNow() : saving),
  unmount() {
    if (dirty) writeNow();
    alive = false;
    clearInterval(timerId); clearTimeout(saveTimer);
    rootsAll.forEach(r => { r.removeEventListener("click", onClick); r.removeEventListener("change", onChange); r.removeEventListener("toggle", onToggle, true); r.removeEventListener("keydown", onKey); });
    ohost.remove();
    root.innerHTML = "";
  }
};
}

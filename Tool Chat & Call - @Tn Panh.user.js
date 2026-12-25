// ==UserScript==
// @name         Tool Chat & Call - @Tn Panh
// @author       Tn Panh
// @namespace    ggpt
// @version      2.4.1
// @description  Char tự nhắn cho bạn lúc bạn vắng. Giao diện như ứng dụng nhắn tin, gọi điện và ghi âm nghe được khi có Tool Voice Char. Chạy trên Google AI Studio, không cần API
// @match        https://aistudio.google.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @updateURL    https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/Tool%20Chat%20%26%20Call%20-%20%40Tn%20Panh.user.js
// @downloadURL  https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/Tool%20Chat%20%26%20Call%20-%20%40Tn%20Panh.user.js
// @run-at       document-idle
// @noframes
// ==/UserScript==
/* Tool Chat & Call v2.4.1 - chạy riêng, hoặc chạy cùng Toolkit và Tester */
(() => {
const main = PRE => {
  if (document.documentElement.hasAttribute('data-ggmsg-app')) return;
  document.documentElement.setAttribute('data-ggmsg-app', '2.4.1');

  /* ================= Lưu trữ ================= */
  const NS = 'ggmsg:';
  const raw = PRE ? { get: k => PRE[k], set: (k, v) => { PRE[k] = v; chrome.storage.local.set({ [NS + k]: v }).catch(() => toast('Không ghi được dữ liệu. Hãy tải lại trang.')); } }
    : typeof GM_getValue === 'function' ? { get: k => GM_getValue(NS + k), set: (k, v) => GM_setValue(NS + k, v) }
      : { get: k => localStorage.getItem(NS + k), set: (k, v) => localStorage.setItem(NS + k, v) };
  const load = (k, d) => { try { const v = raw.get(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { raw.set(k, JSON.stringify(v)); return true; } catch { toast('Bộ nhớ đã đầy, chưa lưu được'); return false; } };
  const threads = () => { const l = load('threads', []); return Array.isArray(l) ? l : []; };
  const byId = id => threads().find(t => t.id === id) || null;
  /* Luôn đọc bản mới nhất rồi mới sửa, để hai tab không đè nhau */
  const edit = (id, f) => { const l = threads(), t = l.find(x => x.id === id); if (!t) return null; f(t); t.msgs = t.msgs.sort((a, b) => a.at - b.at).slice(-600); save('threads', l); return t; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const getJob = () => load('job', null), setJob = j => save('job', j);

  /* ================= Dựng DOM ================= */
  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v; else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(3)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  };
  const ICON = {
    chat: ['M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 20l1.8-4.6A7.5 7.5 0 1 1 20 11.500z'], back: ['m15 18-6-6 6-6'], close: ['M18 6 6 18M6 6l12 12'],
    pen: ['M12 20h8', 'M16.500 4a2.100 2.100 0 0 1 3 3L8 18.500 4 20l1.500-4z'], send: ['M12 19V5M6 11l6-6 6 6'], more: ['M12 5.500v.01M12 12v.01M12 18.500v.01'],
    plus: ['M12 5v14M5 12h14'], check: ['m5 12.500 4.500 4.500L19 7.500'], people: ['M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', 'M2.500 19.500c.6-3.200 3.200-5 6.500-5s5.900 1.800 6.500 5', 'M16 5a3.300 3.300 0 0 1 0 6.200M18.300 14.900c1.700.8 2.800 2.300 3.200 4.600'], find: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4'],
    img: ['M4 5h16v14H4z', 'm4 16 4.500-4.500 4 4 2.500-2.500 5 5', 'M15.500 9.500v.01'], play: ['M8 5.500v13l10-6.500z'], pause: ['M9 6v12M15 6v12'], vol: ['M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z', 'M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11'], mute: ['M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z', 'm16 9.500 5 5M21 9.500l-5 5'], phone: ['M5 4h4l1.500 5-2.500 1.500a11 11 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500A15 15 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4z'],
    clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7.500V12l3 2'], right: ['m9 6 6 6-6 6'], cam: ['M4 8h3l2-3h6l2 3h3v11H4z', 'M12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z'] };
  const ico = (n, s = 22, w = 1.7) => {
    const X = 'http://www.w3.org/2000/svg', e = document.createElementNS(X, 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: 'currentColor', 'stroke-width': n === 'more' ? 3 : w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) e.setAttribute(k, v);
    for (const d of ICON[n]) { const p = document.createElementNS(X, 'path'); p.setAttribute('d', d); e.append(p); }
    return e;
  };
  const COLORS = ['#96506a', '#3f6f62', '#4d649c', '#765a92', '#8a6340', '#3f7183', '#9a5048', '#5d6270'];
  const host = h('div', { id: 'ggmsg-host', popover: 'manual' });
  host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;margin:0;padding:0;border:0;background:none;overflow:visible';
  const shadow = host.attachShadow({ mode: 'open' });
  const css = `
  :host{--bg:#fff;--c:#96506a;--soft:color-mix(in srgb,var(--c) 5%,#f3f3f5);--wall:color-mix(in srgb,var(--c) 7%,#f8f8fa);--bub:#fff;--tint:color-mix(in srgb,var(--c) 15%,#fff);--deep:color-mix(in srgb,var(--c) 88%,#000);--line:#ebebef;--ink:#232329;--mute:#6c6c77;--bad:#a8362d;color-scheme:light}
  :host([data-dark]){--bg:#18181c;--soft:color-mix(in srgb,var(--c) 7%,#26262b);--wall:color-mix(in srgb,var(--c) 6%,#131316);--bub:color-mix(in srgb,var(--c) 7%,#27272d);--tint:color-mix(in srgb,var(--c) 38%,#1c1c20);--deep:color-mix(in srgb,var(--c) 45%,#fff);--line:#2b2b31;--ink:#e9e9ee;--mute:#a0a0ab;--bad:#eb9a91;color-scheme:dark}
  *{box-sizing:border-box;margin:0;font-family:system-ui,-apple-system,Roboto,"Segoe UI",sans-serif;-webkit-tap-highlight-color:transparent}
  [hidden]{display:none!important} button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit} svg{display:block;flex:none}
  :focus-visible{outline:2px solid var(--c);outline-offset:2px}
  .fab{position:fixed;right:12px;bottom:max(216px,43vh);width:46px;height:46px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;box-shadow:0 3px 12px rgba(20,16,24,.22);touch-action:none;user-select:none;-webkit-user-select:none}
  .n{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--c);color:#fff;font-size:12px;font-weight:600;line-height:20px;text-align:center}
  .fab .n{position:absolute;top:-4px;right:-4px;background:#c43d33;box-shadow:0 0 0 2px var(--bg)}
  .app{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;background:var(--bg);color:var(--ink);display:none;flex-direction:column;font-size:16px;line-height:1.42;overflow:hidden}
  .app.open{display:flex}.app[data-v=chat]{background:var(--wall)}
  @media (min-width:640px){.app{left:auto;top:auto;right:20px;bottom:20px;width:388px;height:min(700px,calc(100vh - 40px));border-radius:26px;box-shadow:0 0 0 1px var(--line),0 24px 60px -12px rgba(20,16,24,.35)}}
  .top{flex:none;display:flex;align-items:center;gap:2px;min-height:62px;padding:8px 8px 6px}
  .top h1{font-size:26px;font-weight:600;letter-spacing:-.025em;padding-left:12px;flex:1}
  .ib{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:var(--mute);flex:none} .ib:active{background:var(--soft)}
  .who{flex:1;min-width:0;display:flex;align-items:center;gap:11px;min-height:46px}
  .who b,.row b{display:block;font-weight:600;letter-spacing:-.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.who>b{font-size:18px}
  .who small{display:block;font-size:13px;color:var(--mute)} .who small.on{color:var(--deep)}
  .av{width:38px;height:38px;border-radius:50%;flex:none;display:grid;place-items:center;font-weight:500;font-size:16px;object-fit:cover;overflow:hidden;background:color-mix(in srgb,var(--a) 20%,#fff);color:color-mix(in srgb,var(--a) 85%,#000)} :host([data-dark]) .av{background:color-mix(in srgb,var(--a) 45%,#1c1c20);color:color-mix(in srgb,var(--a) 25%,#fff)}
  .av.l{width:54px;height:54px;font-size:21px}.av.s{width:28px;height:28px;font-size:12px}.av.xl{width:104px;height:104px;font-size:40px}
  img.av{display:block}
  .body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain}
  .row{width:100%;display:flex;gap:14px;align-items:center;padding:9px 20px;min-height:66px} .row:active{background:var(--soft)}
  .row .t{flex:1;min-width:0}.row p{color:var(--mute);font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .row.un p{color:var(--ink);font-weight:500} .row .e{display:flex;flex-direction:column;align-items:flex-end;gap:5px;font-size:13px;color:var(--mute);min-width:44px}
  .add{width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:var(--soft);color:var(--deep);flex:none}
  .tick{width:26px;height:26px;border-radius:50%;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--mute) 55%,transparent);display:grid;place-items:center;color:transparent;flex:none}[aria-checked=true] .tick{background:var(--c);box-shadow:none;color:#fff}
  .sec{padding:16px 20px 6px;font-size:14px;color:var(--mute);font-weight:500}
  .seek{display:flex;align-items:center;gap:8px;margin:4px 16px 8px;padding-left:14px;border-radius:22px;background:var(--soft);color:var(--mute)}.seek input{background:none;padding-left:0;outline:0}.seek:focus-within{box-shadow:0 0 0 2px var(--c)}
  .tabs{flex:none;display:flex;padding:6px 12px calc(8px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
  .tabs button{flex:1;min-height:50px;display:grid;justify-items:center;align-content:center;gap:3px;font-size:13px;color:var(--mute);border-radius:16px}.tabs [aria-current]{color:var(--deep);font-weight:600}
  .foot{flex:none;padding:10px 16px calc(14px + env(safe-area-inset-bottom))}
  .empty{padding:20vh 28px 40px;text-align:center;display:grid;gap:10px;justify-items:center} .empty h2{font-size:20px;font-weight:600;letter-spacing:-.01em} .empty p{color:var(--mute);max-width:30ch;margin-bottom:8px}
  .msgs{padding:14px 14px 8px;display:flex;flex-direction:column;min-height:100%;justify-content:flex-end}
  .day{align-self:center;font-size:13px;color:var(--mute);padding:18px 0 8px}
  .sys{align-self:center;text-align:center;font-size:14px;color:var(--mute);padding:8px 20px;max-width:34ch}
  .re{position:absolute;right:-6px;bottom:-11px;font-size:13px;line-height:1;padding:4px 5px;border-radius:12px;background:var(--bg);box-shadow:0 1px 4px rgba(20,16,24,.16)}.m.me .re{right:auto;left:-6px}
  .q{font-size:14px;color:var(--mute);padding:7px 13px 15px;margin-bottom:-11px;border-radius:18px;background:color-mix(in srgb,var(--ink) 6%,transparent);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .w{position:relative;min-width:0;display:flex;flex-direction:column;align-items:flex-start}.me .w{align-items:flex-end}.hasre{margin-bottom:12px}
  .b.big{background:none!important;box-shadow:none;font-size:38px;line-height:1.15;padding:2px 0}.b.gone{background:none!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mute) 35%,transparent);color:var(--mute)!important;font-size:15px}
  .b.photo{padding:0;overflow:hidden;width:min(230px,62vw)}.b.photo i{height:128px;display:grid;place-items:center;font-style:normal;color:var(--deep);background:var(--tint)}.b.photo span{display:block;padding:9px 13px 11px;font-size:15px}
  .b.voice{display:grid;grid-template-columns:auto auto auto;align-items:center;gap:10px}.b.voice em{display:flex;align-items:center;gap:2px}.b.voice em i{width:2.5px;border-radius:2px;background:currentColor;opacity:.55}.b.voice span{font-size:13px;opacity:.8}.b.voice p{grid-column:1/-1;font-size:15px}
  .b.voice .pl{width:36px;height:36px;margin:-3px 0 -3px -5px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff}.m.me .b.voice .pl{background:rgba(255,255,255,.2)}.b.voice.on em i{opacity:1;animation:w .9s ease-in-out infinite alternate}.b.voice.on em i:nth-child(3n){animation-delay:-.35s}.b.voice.on em i:nth-child(3n+1){animation-delay:-.6s}@keyframes w{to{transform:scaleY(.45)}}
  .rec{align-self:center;min-height:44px;margin:4px 0;padding:0 16px;border-radius:22px;display:flex;align-items:center;gap:9px;font-size:14px;color:var(--mute)}button.rec{background:var(--bub);color:var(--ink)}
  .call{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;background:var(--wall);color:var(--ink);display:flex;flex-direction:column;align-items:center;font-size:16px;line-height:1.45;overflow:hidden}.call[hidden]{display:none}
  @media (min-width:640px){.call{left:auto;top:auto;right:20px;bottom:20px;width:388px;height:min(700px,calc(100vh - 40px));border-radius:26px;box-shadow:0 0 0 1px var(--line),0 24px 60px -12px rgba(20,16,24,.35)}}
  .call .face{margin-top:clamp(20px,9vh,76px);border-radius:50%;position:relative;transition:margin .25s}.call .face::before{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 2px var(--c);opacity:0}.call[data-s=ring] .face::before,.call[data-s=dial] .face::before{animation:rg 1.7s ease-out infinite}.call.spk .face::before{opacity:.75;inset:-7px}@keyframes rg{from{opacity:.75;transform:none}to{opacity:0;transform:scale(1.5)}}
  .call[data-s=on] .face{margin-top:22px}.call[data-s=on] .av.xl{width:76px;height:76px;font-size:30px}.call h2{font-size:25px;font-weight:600;letter-spacing:-.015em;margin-top:16px;padding:0 20px;text-align:center;overflow-wrap:anywhere}.call .stt{color:var(--mute);font-size:15px;min-height:23px;text-align:center;padding:2px 24px;font-variant-numeric:tabular-nums}
  .cap{flex:1;min-height:0;width:100%;overflow-y:auto;overscroll-behavior:contain;padding:18px 24px;display:flex;flex-direction:column;gap:12px}.cap p{max-width:34ch;overflow-wrap:anywhere}.cap p:first-child{margin-top:auto}.cap .c{font-size:18px}.cap .c small{display:block;font-size:15px;color:var(--mute);margin-top:2px}.cap .u{align-self:flex-end;color:var(--mute);text-align:right}
  .call .bar{width:calc(100% - 24px);margin:6px 12px 4px}.ctl{flex:none;display:flex;justify-content:center;gap:64px;padding:10px 20px calc(22px + env(safe-area-inset-bottom))}.ctl button{display:grid;justify-items:center;gap:7px;font-size:14px;color:var(--mute);min-width:72px}.ctl i{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;background:var(--bub);color:var(--ink);box-shadow:0 1px 6px rgba(20,16,24,.12)}.ctl .no i{background:#b23a31;color:#fff}.ctl .no svg{transform:rotate(135deg)}.ctl .yes i{background:#2c7a54;color:#fff}.call[data-s=on] .ctl i{width:54px;height:54px}
  .acts{display:flex;align-items:center;margin:6px 0 4px 36px;align-self:flex-start;background:var(--bg);border-radius:24px;padding:2px 6px;box-shadow:0 2px 14px rgba(20,16,24,.14);max-width:100%}.acts button{min-width:40px;height:44px;font-size:21px;text-align:center;border-radius:20px}.acts button[aria-pressed=true]{background:var(--tint)}.acts .tx{font-size:14px;font-weight:550;color:var(--deep);padding:0 9px}
  .quote,.wait{flex:none;display:flex;align-items:center;gap:8px;margin:4px 14px 0;font-size:14px;color:var(--mute)}.quote span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:12px;border-left:2px solid var(--c)}.wait{justify-content:space-between}.wait button{min-height:40px;padding:0 15px;border-radius:20px;background:var(--bub);color:var(--deep);font-weight:550}.wait .go2{background:var(--c);color:#fff}
  .m{display:flex;align-items:flex-end;gap:8px;margin-top:3px;max-width:82%} .m.f{margin-top:14px}.m .sp{width:28px;flex:none}
  .b{padding:9px 14px;border-radius:20px;background:var(--bub);white-space:pre-wrap;overflow-wrap:anywhere;border-bottom-left-radius:7px;border-top-left-radius:7px;box-shadow:0 1px 1px rgba(20,16,24,.045)}
  .m.f .b{border-top-left-radius:20px}.m.z .b{border-bottom-left-radius:20px}
  .m.me{align-self:flex-end}.m.me .b{background:var(--c);color:#fff;border-radius:20px 7px 7px 20px}.m.me.f .b{border-top-right-radius:20px}.m.me.z .b{border-bottom-right-radius:20px}
  .meta{font-size:12px;color:var(--mute);padding:4px 6px 0 42px}.meta.me{align-self:flex-end;padding-left:0}.meta button{font-weight:600;color:var(--deep);padding:8px;margin:-8px 0}
  .dots{display:flex;gap:4px;padding:14px 15px}.dots i{width:6px;height:6px;border-radius:50%;background:var(--mute);animation:d 1.3s infinite}.dots i:nth-child(2){animation-delay:.16s}.dots i:nth-child(3){animation-delay:.32s}
  @keyframes d{0%,60%,100%{opacity:.25}30%{opacity:.9}}
  textarea,input[type=text]{font:inherit;color:var(--ink);background:var(--soft);border:0;border-radius:16px;padding:12px 15px;width:100%;display:block;resize:none;font-weight:400}
  .bar{flex:none;display:flex;align-items:flex-end;margin:6px 12px calc(12px + env(safe-area-inset-bottom));padding:4px;border-radius:27px;background:var(--bub);box-shadow:0 1px 2px rgba(20,16,24,.05),0 4px 16px rgba(20,16,24,.07)}
  .bar textarea{background:none;max-height:130px;min-height:46px;outline:0}.bar:focus-within{box-shadow:0 0 0 1.5px var(--c)} ::placeholder{color:var(--mute);opacity:1}
  .go{width:44px;height:44px;margin:1px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;flex:none;transition:background .15s}.go:disabled{background:none;color:var(--mute)}
  .ask{flex:none;padding:16px 16px calc(16px + env(safe-area-inset-bottom));display:grid;gap:12px;font-size:15px;background:var(--bg);border-radius:24px 24px 0 0}.ask div{display:flex;gap:8px}
  .btn{min-height:48px;border-radius:24px;padding:0 22px;font-weight:550;background:var(--soft);display:flex;align-items:center;justify-content:center;gap:8px;text-align:center}.btn.p{background:var(--c);color:#fff}.btn.p:disabled{opacity:.45}.btn.w{width:100%}.ask .btn{flex:1;font-size:15px;padding:4px 12px}
  .form{padding:14px 20px 24px;display:grid;gap:22px}.form label,.lb{display:grid;gap:9px;font-weight:500;font-size:15px}.hint{font-size:14px;color:var(--mute);font-weight:400}
  .chips{display:flex;flex-wrap:wrap;gap:8px}.chip{min-height:42px;padding:0 16px;border-radius:21px;background:var(--soft);font-weight:400;font-size:15px}.chip[aria-pressed=true]{background:var(--tint);color:var(--deep);font-weight:550}:host([data-dark]) .chip[aria-pressed=true]{color:#fff}
  .sws{display:flex;justify-content:space-between;padding:0 4px}.sw{width:34px;height:34px;border-radius:50%}.sw[aria-pressed=true]{box-shadow:0 0 0 3px var(--bg),0 0 0 4.5px var(--ink)}
  .card{border-radius:20px;background:var(--soft);overflow:hidden}
  .item{width:100%;min-height:54px;display:flex;align-items:center;gap:12px;padding:0 16px;font-weight:400}.item+.item{border-top:1px solid color-mix(in srgb,var(--ink) 7%,transparent)}.item span{flex:1}.item em{font-style:normal;color:var(--mute);font-size:14px}.item svg{color:var(--mute)}.item.bad{color:var(--bad)}
  .pic{justify-self:center;position:relative}.pic i{position:absolute;right:-2px;bottom:-2px;width:36px;height:36px;border-radius:50%;background:var(--bg);color:var(--mute);display:grid;place-items:center;box-shadow:0 1px 6px rgba(20,16,24,.2)}
  .err{color:var(--bad);font-size:14px;font-weight:400}
  .pill,.push{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top));margin:0 auto;max-width:440px;background:var(--bg);color:var(--ink);border-radius:20px;box-shadow:0 0 0 1px var(--line),0 10px 30px rgba(0,0,0,.28);display:flex;align-items:center;gap:12px;padding:10px 6px 10px 14px;font-size:15px;line-height:1.35}
  .pill span:not(.av){flex:1}.push{width:calc(100% - 20px);padding-right:14px;animation:in .25s ease-out}.push .t{flex:1;min-width:0}.push p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.push time{font-size:12px;color:var(--mute);align-self:flex-start}
  @keyframes in{from{transform:translateY(-120%)}}
  .toast{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:14px;font-size:15px;width:max-content;max-width:calc(100vw - 32px);z-index:3}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  const fab = h('button', { class: 'fab', 'aria-label': 'Mở tin nhắn của char' }, ico('chat', 24));
  const badge = h('span', { class: 'n', hidden: true }); fab.append(badge);
  const app = h('section', { class: 'app', role: 'dialog', 'aria-label': 'Tin nhắn' });
  const pill = h('div', { class: 'pill', hidden: true, role: 'status' }), push = h('button', { class: 'push', hidden: true }), toastEl = h('div', { class: 'toast', hidden: true, role: 'status' });
  const callEl = h('section', { class: 'call', role: 'dialog', 'aria-label': 'Cuộc gọi', hidden: true });
  shadow.append(h('style', {}, css), fab, app, pill, push, callEl, toastEl);
  const float = () => { if (!host.isConnected) document.documentElement.append(host); try { host.hidePopover(); } catch {} try { host.showPopover(); } catch {} };
  float();
  /* Lớp che cho đoạn chat chứa tin chưa tới giờ. Chỉ che, không xóa hay sửa chat. */
  const CV = 'html:not([data-ggmsg-show]) ms-chat-turn[data-ggmsg][data-ggmsg][data-ggmsg][data-ggmsg]';
  const pageCss = h('style', {}, `${CV}{display:block!important;position:relative!important;height:44px!important;min-height:0!important;max-height:44px!important;overflow:hidden!important;padding:0!important;margin:6px auto!important;border:0!important;background:none!important;box-shadow:none!important;outline:0!important}
  ${CV} *{visibility:hidden!important}${CV}::after{content:none!important;display:none!important}
  ${CV}::before{content:attr(data-ggmsg)!important;position:absolute!important;inset:2px 12px!important;width:auto!important;height:auto!important;margin:0!important;padding:0 12px!important;transform:none!important;display:flex!important;align-items:center;justify-content:center;border:0!important;border-radius:20px!important;background:rgba(128,120,128,.12)!important;box-shadow:none!important;color:inherit!important;font:14px/1.3 system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;text-align:center;opacity:.8!important;visibility:visible!important;clip-path:none!important;-webkit-mask:none!important;mask:none!important;cursor:pointer}
  ${CV}[data-ggold]{height:0!important;max-height:0!important;margin:0!important}${CV}[data-ggold]::before{content:none!important;display:none!important}
  html textarea[data-ggbox][data-ggbox][data-ggbox]{max-height:48px!important;min-height:0!important;overflow:hidden!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}`);
  (document.head || document.documentElement).append(pageCss);
  let toastT; function toast(x) { toastEl.textContent = x; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (toastEl.hidden = true), Math.max(2500, x.length * 60)); }

  /* ================= Đọc và ghi trang AI Studio ================= */
  const JUNK = 'ms-thought-chunk,mat-icon,button,style,script,.material-symbols-outlined,.material-icons,.author-label,.timestamp,.turn-information,.turn-footer,.actions-container,mat-expansion-panel-header,[data-lmp]';
  const THINK = /^\s*(thinking|thoughts?|thought for .{1,20}|đang (suy )?nghĩ|running|generating)\s*[.…]*\s*$/i;
  const BLOCK = /^(P|DIV|LI|UL|OL|PRE|H[1-6]|BLOCKQUOTE|TR|MS-[A-Z-]+)$/;
  function textOf(turn) {
    const src = turn.querySelector('.turn-content') || turn, c = src.cloneNode(true); let out = '';
    c.querySelectorAll(JUNK).forEach(x => x.remove());
    (function walk(n) { for (const k of n.childNodes) { if (k.nodeType === 3) out += k.data; else if (k.nodeType === 1) { if (k.tagName === 'BR') { out += '\n'; continue; } const b = BLOCK.test(k.tagName); if (b) out += '\n'; walk(k); if (b) out += '\n'; } } })(c);
    return out.split('\n').filter(l => !THINK.test(l)).join('\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  const isUser = t => { const r = t.querySelector('[data-turn-role]'); return r ? /user/i.test(r.getAttribute('data-turn-role')) : !!t.querySelector('.chat-turn-container.user, .user-prompt-container'); };
  const turnEls = () => [...document.querySelectorAll('ms-chat-turn')];
  const bare = x => String(x).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const SPIN = '.stoppable-spinner,ms-run-button button.stoppable,run-button button.stoppable,button.run-button.stoppable';
  const writing = () => [...document.querySelectorAll(SPIN)].some(b => b.getClientRects().length) || [...document.querySelectorAll('button')].some(b => /^(stop|dừng)\b/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && b.getClientRects().length);
  const labelOf = e => [e.getAttribute('aria-label'), e.placeholder, ...(e.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map(i => (document.getElementById(i) || {}).textContent)].join(' ');
  function composer() {
    const ok = e => e.getClientRects().length && !e.readOnly && !e.disabled && !/system|hệ thống/i.test(labelOf(e)) && !e.closest('dialog,[role=dialog],mat-dialog-container,.cdk-overlay-pane');
    for (const s of ['ms-prompt-box textarea', 'ms-prompt-input-wrapper textarea', 'textarea[aria-label*="prompt" i]', 'textarea[placeholder*="prompt" i]', 'ms-autosize-textarea textarea', 'textarea']) { const e = [...document.querySelectorAll(s)].filter(ok).pop(); if (e) return e; }
    return null;
  }
  const setBox = (e, v) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
  /* Điền ô chat, không đè chữ bạn đang gõ dở. Bạn là người bấm Run. */
  function fill(text) {
    const e = composer(), old = getJob();
    if (!e) return toast('Không thấy ô chat. Hãy mở một cuộc chat trong AI Studio.'), false;
    if (writing()) return toast('Đợi char trả lời xong đã nhé'), false;
    if (e.value.trim() && !(old && bare(old.text) === bare(e.value))) return toast('Ô chat của AI Studio đang có chữ. Hãy gửi hoặc xóa đi trước.'), false;
    setBox(e, text); return e.value.length > 0 || (toast('Trang không cho tự điền'), false);
  }
  const unfill = j => { const e = composer(); if (e && j && bare(e.value) === bare(j.text)) setBox(e, ''); };

  /* ================= Giờ giấc ================= */
  const p2 = n => String(n).padStart(2, '0'), day0 = t => new Date(t).setHours(0, 0, 0, 0);
  const hm = t => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const stamp = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${hm(t)}`; };
  const WD = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = t => { const k = Math.round((day0(Date.now()) - day0(t)) / 864e5), d = new Date(t); return k === 0 ? 'Hôm nay' : k === 1 ? 'Hôm qua' : k > 1 && k < 7 ? WD[d.getDay()] : `${d.getDate()}/${d.getMonth() + 1}${d.getFullYear() !== new Date().getFullYear() ? '/' + d.getFullYear() : ''}`; };
  const when = t => (day0(t) === day0(Date.now()) ? hm(t) : dayName(t));
  const clean = x => x.replace(/\*+|`+/g, '').replace(/\s+/g, ' ').trim().replace(/^["“](.*)["”]$/, '$1').trim();
  /* Các kiểu tin như trên Messenger, char ghi bằng thẻ trong ngoặc vuông */
  function kind(x) {
    let m;
    if ((m = x.match(/^\[(?:ảnh|hình)\]\s*:?\s*(.*)$/i))) return { k: 'photo', text: m[1] || 'Ảnh' };
    if ((m = x.match(/^\[(?:ghi âm|tin thoại|voice)\s*(\d{1,2}:\d\d)?\]\s*:?\s*(.*)$/i))) return { k: 'voice', dur: m[1] || `0:${p2(Math.min(59, Math.max(2, Math.round(m[2].length / 12))))}`, text: m[2] };
    if ((m = x.match(/^\[thả\s*:?\s*(\S{1,12})[^\]]*\]/i))) return { k: 'react', text: m[1] };
    if ((m = x.match(/^\[(?:cuộc )?gọi (?:đến|tới)\]\s*:?\s*(.+)$/i))) return { k: 'ring', text: '', rings: 5, lines: m[1].split(/\s+\/\s+/).filter(Boolean).slice(0, 6) };
    if (/^\[(?:cuộc )?gọi nhỡ\]/i.test(x)) return { k: 'call', text: '' };
    if ((m = x.match(/^\[thu hồi\]\s*:?\s*(.+)$/i))) return { k: 'unsend', text: m[1] };
    if ((m = x.match(/^\[trả lời\s*:?\s*["“”]?(.+?)["“”]?\]\s*:?\s*(.+)$/i))) return { q: m[1].slice(0, 120), text: m[2] };
    return { text: x };
  }
  const recalled = m => m.k === 'unsend' && Date.now() - m.at > 5000;
  const short = m => (m.k === 'photo' ? 'Đã gửi một ảnh' : m.k === 'voice' ? 'Đã gửi tin thoại' : m.k === 'call' ? (m.len ? `Cuộc gọi ${m.len}` : m.no ? 'Đã từ chối cuộc gọi' : m.none ? 'Không bắt máy' : 'Cuộc gọi nhỡ') : m.k === 'ring' ? 'Đang gọi đến' : recalled(m) ? 'Đã thu hồi một tin nhắn' : m.text);
  /* Thời gian gõ một tin, theo độ dài */
  const typeMs = m => Math.min(6500, 1300 + (m.k === 'photo' || m.k === 'call' ? 600 : (m.text || '').length * 85));
  const STYLE = /PHONG CÁCH\s*\|\s*([\s\S]+?)(?=\n|\d{4}-\d{1,2}-\d{1,2}[ T]|\s\d{1,3}\s*\||$)/;
  const styleOf = x => { const m = x.normalize('NFC').match(STYLE); return m ? clean(m[1]).slice(0, 600) : ''; };
  /* "12 | nội dung": số giây char để rồi mới gửi. Không có số thì tự tính theo độ dài. */
  function parseReply(x, name) {
    x = x.normalize('NFC').split(/(?:^|\s)HẾT(?=\s|$)/)[0].replace(STYLE, '').replace(/```\w*/g, '');
    const own = y => { const n = y.match(/^(.{1,45}?)\s*(?:\(\d{1,2}:\d{2}\))?\s*:\s*(.+)$/); return n && bare(n[1]) === bare(name) ? clean(n[2]) : y; };
    const tidy = y => own(clean(y.replace(/^\s*(?:[-•*]\s+|\d+[.)]\s+)/, '').replace(/^\s*\**\(?\d{1,2}:\d{2}\)?\**\s*[|:-]?\s*/, '')));
    const hit = [...x.matchAll(/(?:^|\s)(\d{1,3})\s*(?:s|giây)?\s*\|/g)];
    const l = hit.length ? hit.map((m, i) => ({ s: Math.min(40, +m[1]), y: x.slice(m.index + m[0].length, i + 1 < hit.length ? hit[i + 1].index : undefined).trim().split('\n')[0], n: 1 }))
      : x.split('\n').filter(y => !/^\s*(\*[^*]+\*|\([^)]*\)|HẾT|---+)\s*$/.test(y)).map(y => ({ s: 0, y }));
    return l.map(m => ({ s: m.s, ...kind(m.n ? own(clean(m.y)) : tidy(m.y)) })).filter(m => m.text || m.k === 'call' || m.k === 'ring');
  }
  /* ----- Hồ sơ nhắn tin của char: AI rút từ prompt ở lần đầu, bạn sửa được ----- */
  const LV = { proactive: ['none', 'low', 'medium', 'high'], emoji: ['none', 'low', 'medium', 'high'], voice: ['never', 'rare', 'sometimes', 'often'], call: ['never', 'urgent_only', 'playful'] };
  const oneOf = (v, l, d) => (l.includes(v) ? v : d), arr = v => (Array.isArray(v) ? v : []), str = (v, n = 200) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  const DAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], ST = { busy_work: 'bận việc', sleeping: 'ngủ', in_class: 'học', silenced: 'im lặng' };
  const okTime = x => /^([01]?\d|2[0-3]):[0-5]\d$/.test(x || '');
  const cleanWin = l => arr(l).filter(w => w && okTime(w.start) && okTime(w.end) && w.start !== w.end).map(w => ({ days: arr(w.days).filter(d => DAY.includes(d)), start: w.start.padStart(5, '0'), end: w.end.padStart(5, '0'), status: oneOf(w.status, Object.keys(ST), 'busy_work') })).filter(w => w.days.length).slice(0, 14);
  const cleanProf = o => ({ self: str((o.addressing_style || {}).self, 40), user: str((o.addressing_style || {}).user, 40), limits: str(o.epistemic_limits, 300), bounds: str(o.core_values_and_boundaries, 300), forbidden: arr((o.typing_style || {}).forbidden_words).filter(x => typeof x === 'string' && x.trim()).slice(0, 30), tics: arr((o.typing_style || {}).verbal_tics).filter(x => typeof x === 'string').slice(0, 12), words: Math.min(60, Math.max(1, +(o.typing_style || {}).avg_bubble_words || 10)), casing: oneOf((o.typing_style || {}).casing, ['normal', 'lowercase', 'mixed'], 'normal'), punct: oneOf((o.typing_style || {}).punctuation, ['strict', 'loose', 'minimal'], 'loose'), action: o.allow_action_text === true, proactive: oneOf(o.proactive_level, LV.proactive, 'low'), emoji: oneOf(o.emoji_style, LV.emoji, 'low'), kaomoji: o.kaomoji_allowed === true, voice: oneOf(o.voice_habit, LV.voice, 'rare'), call: oneOf(o.call_habit, LV.call, 'urgent_only'), windows: cleanWin(o.schedule_windows) });
  const profOut = (t, p = t.prof) => JSON.stringify({ texting_summary: t.style || undefined, addressing_style: p.self || p.user ? { self: p.self, user: p.user } : undefined, core_values_and_boundaries: p.bounds || undefined, epistemic_limits: p.limits || undefined, typing_style: { casing: p.casing, punctuation: p.punct, avg_bubble_words: p.words, verbal_tics: p.tics.length ? p.tics : undefined, forbidden_words: p.forbidden.length ? p.forbidden : undefined }, allow_action_text: p.action || undefined, proactive_level: p.proactive, emoji_style: p.emoji, kaomoji_allowed: p.kaomoji || undefined, voice_habit: p.voice, call_habit: p.call, schedule_windows: p.windows.length ? p.windows : undefined });
  /* Mục bạn đã tự chỉnh thì giữ, AI chỉ điền phần còn lại */
  const mix = (t, o) => ({ ...cleanProf(o || {}), ...(t.over || {}) });
  const setProf = (id, k, v) => edit(id, x => { if (x.prof) x.prof[k] = v; else x.over = { ...(x.over || {}), [k]: v }; });
  /* Khung giờ bận đang chứa thời điểm này, tính cả khung qua đêm */
  function busyAt(t, at) {
    for (const w of (t.prof || t.over || {}).windows || []) for (const back of [0, 1]) {
      const d = new Date(at); d.setDate(d.getDate() - back); if (!w.days.includes(DAY[d.getDay()])) continue;
      const a = new Date(d), b = new Date(d); a.setHours(+w.start.slice(0, 2), +w.start.slice(3), 0, 0); b.setHours(+w.end.slice(0, 2), +w.end.slice(3), 0, 0); if (w.end < w.start) b.setDate(b.getDate() + 1);
      if (at >= a.getTime() && at < b.getTime()) return { status: w.status, end: b.getTime() };
    }
    return null;
  }
  /* Lịch viết tay: "T2-T6 09:00-18:00 bận việc", "Hằng ngày 23:30-06:30 ngủ" */
  const VND = { cn: 0, t8: 0, t2: 1, t3: 2, t4: 3, t5: 4, t6: 5, t7: 6 };
  function parseWin(x) {
    const out = [], bad = [];
    x.split('\n').forEach((l, i) => {
      if (!l.trim()) return; const m = l.match(/^(.+?)\s+(\d{1,2}[:h]\d{2})\s*(?:-|–|đến)\s*(\d{1,2}[:h]\d{2})\s*(.*)$/i); let days = [];
      if (m) for (const p of /ngày/i.test(m[1]) ? ['t2-cn'] : m[1].toLowerCase().split(/[,\s]+/)) { const [a, b] = p.split(/[-–]/).map(y => VND[y]); if (a === undefined || (p.match(/[-–]/) && b === undefined)) { days = []; break; } for (let d = a, n = 0; n < 7; d = (d + 1) % 7, n++) { days.push(DAY[d]); if (b === undefined || d === b) break; } }
      const w = m && cleanWin([{ days: [...new Set(days)], start: m[2].replace(/h/i, ':'), end: m[3].replace(/h/i, ':'), status: /ngủ/i.test(m[4]) ? 'sleeping' : /học/i.test(m[4]) ? 'in_class' : /im lặng/i.test(m[4]) ? 'silenced' : 'busy_work' }])[0];
      w ? out.push(w) : bad.push(i + 1);
    });
    return { out, bad };
  }
  const winText = l => l.map(w => { const n = w.days.map(d => DAY.indexOf(d)).map(d => (d + 6) % 7).sort((a, b) => a - b), nm = d => (d === 6 ? 'CN' : 'T' + (d + 2)), run = n.length > 2 && n[n.length - 1] - n[0] === n.length - 1; return `${n.length === 7 ? 'Hằng ngày' : run ? `${nm(n[0])}-${nm(n[n.length - 1])}` : n.map(nm).join(', ')} ${w.start}-${w.end} ${ST[w.status]}`; }).join('\n');
  /* Lấy JSON trong câu trả lời, bỏ qua chữ thừa quanh khối mã và dấu phẩy dư */
  function parseObj(x) {
    const a = x.indexOf('{'), b = x.lastIndexOf('}'); if (a < 0 || b <= a) return null;
    for (const y of [x.slice(a, b + 1), x.slice(a, b + 1).replace(/,(\s*[}\]])/g, '$1').replace(/[\u0000-\u001f]+/g, ' ')]) try { const o = JSON.parse(y); if (o && typeof o === 'object' && (Array.isArray(o.messages) || 'should_send' in o)) return o; } catch {}
    return null;
  }
  /* Một tin theo mẫu JSON thành tin trong khung chat */
  function fromJson(m, qm) {
    if (!m || typeof m !== 'object') return null; const v = m.voice || {}, c = m.missed_call || {}, tx = clean(str(m.text, 2000)); let o = null;
    if (m.type === 'voice') { const d = Math.min(599, Math.max(1, Math.round(+v.duration_sec || (v.transcript || tx).length / 12))); o = { k: 'voice', dur: `${Math.floor(d / 60)}:${p2(d % 60)}`, text: clean(str(v.transcript, 1500)) || tx, tone: str(v.tone_hint, 120) }; if (!o.text) return null; }
    else if (m.type === 'missed_call') o = { k: 'call', text: str(c.reason, 200), rings: Math.min(20, Math.max(1, Math.round(+c.ring_count || 1))) };
    else if (m.type === 'incoming_call') { const g = m.incoming_call || {}, ln = (Array.isArray(g.lines) ? g.lines : [g.lines]).map(y => clean(str(y, 600))).filter(Boolean).slice(0, 6); if (!ln.length && tx) ln.push(tx); if (!ln.length) return null; o = { k: 'ring', text: str(g.reason, 200), lines: ln, tone: str(g.tone_hint, 120), rings: Math.min(9, Math.max(4, Math.round(+g.ring_count || 5))) }; }
    else if (m.type === 'react') o = { k: 'react', text: str(m.emoji, 12) || tx };
    else if (m.type === 'photo') o = { k: 'photo', text: tx || 'Ảnh' };
    else if (m.type === 'unsend') o = { k: 'unsend', text: tx };
    else if (m.type === 'emoji_only') o = { text: str(m.emoji, 24) || tx, t: 'emoji' };
    else if (m.type === 'kaomoji') o = { text: str(m.kaomoji, 60) || str(m.text, 60), t: 'kaomoji' };
    else o = { ...kind(tx), act: /\*[^*\n]+\*/.test(m.text || '') || undefined };
    if (!o.text && o.k !== 'call' && o.k !== 'ring') return null;
    const q = qm && m.reply_to_msg_id && qm[m.reply_to_msg_id]; if (q) o.q = q; o.gap = Math.min(15000, Math.max(0, +m.typing_gap_ms || 0)); return o;
  }
  /* Tool tự kiểm lại, không chỉ tin vào lời AI tự chấm */
  const META = /(tôi hiểu (rằng |là )?bạn đang|(chúc|mong) bạn có một ngày|hãy cho (tôi|mình) biết (khi|nếu)|(tôi|mình) (chỉ )?là (một )?(ai\b|trí tuệ nhân tạo|mô hình ngôn ngữ|trợ lý ảo)|tôi (luôn )?ở đây để (lắng nghe|giúp|hỗ trợ)|as an ai)/i, EMO = /\p{Extended_Pictographic}/u;
  function vet(t, l) {
    const p = t.prof, odd = new Set(); if (l.some(m => META.test(m.text || ''))) return { l: [], block: 'giọng trợ lý AI' };
    if (!p) return { l, odd: '' };
    const keep = l.filter(m => !(m.k === 'voice' && p.voice === 'never') && !((m.k === 'call' || m.k === 'ring') && p.call === 'never') && !(m.t === 'kaomoji' && !p.kaomoji) && !(m.t === 'emoji' && p.emoji === 'none') && !(m.k === 'react' && p.emoji === 'none')); if (l.length && !keep.length) return { l: [], block: 'dùng kiểu tin trái thói quen' };
    for (const m of keep) { const x = m.text || ''; if (p.emoji === 'none' && EMO.test(x) && m.k !== 'react') odd.add('có emoji'); if (m.act && !p.action) odd.add('có tả hành động'); for (const w of p.forbidden) if (new RegExp(`(^|[^\\p{L}])${w.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'iu').test(x)) odd.add(`dùng từ cấm "${w}"`); }
    return { l: keep, odd: [...odd].join(', ') };
  }
  /* Tin do AI viết: "2026-12-24 21:05 | nội dung", đọc được cả khi trang dồn hết vào một dòng */
  function parsePlan(x) {
    const s = x.normalize('NFC').split(/\n?\s*(?:<\/tin>|\bHẾT(?=\s|$))/)[0], re = /(\d{4})-(\d{1,2})-(\d{1,2})[ T]+(\d{1,2}):(\d{2})(?::\d{2})?\s*\|/g, hit = [...s.matchAll(re)];
    return hit.map((m, i) => { const at = new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime(); return { at, text: clean(s.slice(m.index + m[0].length, i + 1 < hit.length ? hit[i + 1].index : undefined).replace(/```[\s\S]*$/, '')) }; }).filter(m => m.at > 0 && m.text);
  }
  /* Bấm Run trễ hoặc AI ghi nhầm ngày thì dời lại, không để cả loạt hiện ra cùng lúc */
  function settle(list, asked, now) {
    list = list.slice().sort((a, b) => a.at - b.at); if (!list.length) return list;
    const span = list[list.length - 1].at - list[0].at, lead = list[0].at - asked;
    if (span + Math.max(0, lead) <= 36e5 && lead > -6e4) return list.map(m => ({ ...m, at: m.at + Math.max(0, now - asked) }));
    if (list[list.length - 1].at <= now) { const k = Math.ceil((now - list[0].at) / 864e5) * 864e5; return list.map(m => ({ ...m, at: m.at + k })); }
    let n = 0; return list.map(m => (m.at > now ? m : { ...m, at: now + 6e4 * ++n })).sort((a, b) => a.at - b.at);
  }
  /* Tin tự viết: "07:00 | ...", "24/12 20:00 | ...", "sau 3 giờ | ..." */
  function parseHand(x, now) {
    const out = [], bad = [];
    x.split('\n').forEach((l, i) => {
      if (!l.trim() || /^\s*(```.*|HẾT|<\/?tin>)\s*$/.test(l)) return;
      const full = parsePlan(l); if (full.length) return full[0].at > now ? out.push(full[0]) : bad.push(i + 1);
      const m = l.match(/^\s*(?:(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\s+)?(\d{1,2})[:h](\d{2})\s*\|\s*(.+)$/i), r = l.match(/^\s*sau\s+(\d+)\s*(phút|giờ|ngày)\s*\|\s*(.+)$/i);
      if (r) return out.push({ at: now + r[1] * { phút: 6e4, giờ: 36e5, ngày: 864e5 }[r[2].toLowerCase()], text: clean(r[3]) });
      if (!m || +m[4] > 23 || +m[5] > 59) return bad.push(i + 1);
      const d = new Date(now); d.setHours(+m[4], +m[5], 0, 0);
      if (m[1]) {
        d.setFullYear(m[3] ? +m[3] : d.getFullYear(), m[2] - 1, +m[1]);
        if (d.getDate() !== +m[1] || d.getMonth() !== m[2] - 1 || (m[3] && d <= now)) return bad.push(i + 1);
        if (d <= now) d.setFullYear(d.getFullYear() + 1);
      } else if (d <= now) d.setDate(d.getDate() + 1);
      out.push({ at: d.getTime(), text: clean(m[6]) });
    });
    return { out, bad };
  }

  /* ================= Lời nhắn gửi cho AI ================= */
  const MARK = '[Char nhắn trước]', RMARK = '[Tin nhắn điện thoại]';
  const SPAN = [['5 phút', 5, 'để thử'], ['Nửa ngày', 720], ['1 ngày', 1440], ['3 ngày', 4320], ['1 tuần', 10080]], MUCH = [['Ít', .5], ['Vừa', 1], ['Nhiều', 1.7]];
  const countFor = (min, k) => (min <= 5 ? 3 : Math.max(3, Math.min(40, Math.round((min <= 720 ? 5 : min <= 1440 ? 8 : min <= 4320 ? 16 : 26) * k))));
  /* Luật gửi cho AI. Hồ sơ gốc của char nằm sẵn trong System instructions nên không chép lại. */
  const shared = () => str(load('shared', ''), 1500);
  const HUMAN = n => `KHÓA CHỐNG LỆCH VAI
- Bạn là ĐÚNG ${n} đang gõ điện thoại, theo System instructions và char_profile: từ vựng, độ dài, dấu câu, xưng hô, nhịp trả lời, emoji. Người lạnh thì cộc, người kiêu hay giận thì vẫn giữ khoảng cách. Không tự dịu dàng vì đang nhắn tin hay vì user im lặng.
- Chỉ biết chuyện của chính ${n}, không nhắc hay ám chỉ chuyện user nhắn với người khác.
- Cấm giọng trợ lý, tổng kết tâm lý, tả hành động hay cảnh. Không bịa user đang làm gì, nghĩ gì.
- Như người thật: không đáp đủ mọi ý, không nhắc lại lời user, không câu nào cũng hỏi. Một tiếng "Ừ" cũng là một tin.
- Không giữ đúng vai được thì should_send = false, gate_reason = "ooc_blocked".`;
  const SPOKEN = 'transcript và lines sẽ được đọc thành tiếng: chỉ ghi lời nói ra miệng, không emoji, đúng thứ tiếng nhân vật nói trong truyện; nếu là tiếng nước ngoài thì kèm bản dịch tiếng Việt trong (...) ở cuối mỗi câu. tone_hint bằng tiếng Việt, 2 đến 6 từ, chỉ ghi thứ tai nghe được, như "thở dài mệt mỏi", "cười khẽ, trêu chọc".';
  const TYPES = `type: text (1 đến 3 bong bóng ngắn), emoji_only, kaomoji, voice, missed_call, incoming_call (gọi thật, user có thể bắt máy; lines là 1 đến 3 câu nói ngay khi user bắt máy), photo (text tả ảnh), react (emoji thả vào tin cuối của user), unsend (gửi rồi thu lại). Chỉ dùng kiểu hợp char_profile và bối cảnh. ${SPOKEN}`;
  const MJ = '{ "type": "text", "text": "", "emoji": "", "kaomoji": "", "voice": { "transcript": "", "duration_sec": 5, "tone_hint": "" }, "missed_call": { "reason": "", "ring_count": 2 }, "incoming_call": { "reason": "", "lines": [""], "tone_hint": "" }, "typing_gap_ms": 1200, "reply_to_msg_id": "" }';
  const PJ = '"char_profile": { "texting_summary": "cách nhắn tin, tối đa 60 từ", "addressing_style": { "self": "", "user": "" }, "core_values_and_boundaries": "", "epistemic_limits": "", "typing_style": { "casing": "normal|lowercase|mixed", "punctuation": "strict|loose|minimal", "avg_bubble_words": 10, "verbal_tics": [], "forbidden_words": [] }, "allow_action_text": false, "proactive_level": "none|low|medium|high", "emoji_style": "none|low|medium|high", "kaomoji_allowed": false, "voice_habit": "never|rare|sometimes|often", "call_habit": "never|urgent_only|playful", "schedule_windows": [{ "days": ["mon"], "start": "09:00", "end": "18:00", "status": "busy_work|sleeping|in_class|silenced" }] }';
  const profAsk = 'Chưa có char_profile: rút từ System instructions rồi ghi vào JSON, viết tin theo đó. schedule_windows chỉ ghi khi có nói rõ giờ giấc.';
  const nowOut = t => { const n = Date.now(), b = busyAt(t, n); return `now_local: ${WD[new Date(n).getDay()]}, ${stamp(n)}${b ? `. Đang trong khung ${b.status} tới ${stamp(b.end)}` : ''}`; };
  const others = t => threads().filter(x => x.id !== t.id && x.path && x.path === t.path).map(x => x.name);
  /* Hồ sơ và chuyện chung chỉ gửi lại khi có thay đổi, hoặc ở lượt dặn kỹ */
  const sentKey = t => bare(`${t.style || ''}${t.prof ? profOut(t) : ''}${shared()}`);
  const ctx = (t, lite) => lite ? nowOut(t) : [nowOut(t), t.prof ? `char_profile: ${profOut(t)}` : profAsk + (t.over ? ` Riêng những mục sau user đã chốt: ${JSON.stringify(t.over)}.` : '') + (t.style ? ` Cách nhắn tin đã chốt, giữ đúng: ${t.style}` : ''), shared() && `shared_context, chuyện ai cũng biết:\n${shared()}`, others(t).length && `Trong cuộc chat này còn có phần nhắn riêng của ${others(t).join(', ')}. ${t.name} hoàn toàn không biết nội dung đó.`].filter(Boolean).join('\n');
  function planMsg(t, min, k, wish) {
    const name = t.name, now = Date.now(), end = now + min * 6e4;
    return [`${MARK}`, 'Đây là yêu cầu ngoài truyện, hãy tạm dừng cảnh đang diễn và không viết tiếp cảnh.',
      `User sắp vắng mặt. Hãy viết sẵn những tin nhắn mà ${name} tự gửi cho user trong lúc đó. Viết khoảng ${countFor(min, k)} tin, từ sau thời điểm này đến ${stamp(end)}.`,
      ctx(t), HUMAN(name), TYPES,
      `GIỜ GIẤC\n- Nội dung phải khớp giờ gửi. Không gửi trong schedule_windows. Có lúc nhắn liền vài tin cách nhau một phút, có lúc im rất lâu, đừng rải đều.${min <= 5 ? ' Lần này các tin cách nhau khoảng 1 phút.' : ''}\n- User có thể quay lại bất cứ lúc nào và chỉ thấy vài tin gần nhất, nên mỗi tin phải tự hiểu được, không dựa vào tin trước.\n- Mỗi lần nhắn phải có lý do: vừa thấy gì, chợt nhớ chuyện dở dang, cần hỏi một việc, hay buồn miệng. Đừng ngày nào cũng chào buổi sáng, chúc ngủ ngon.\n- Phản ứng với sự im lặng theo đúng tính cách, nhưng không ép user phải trả lời.\n- Không tự tạo biến cố lớn làm đổi hướng truyện.${wish ? `\n- Dặn thêm: ${wish}` : ''}`,
      `Chỉ trả về một khối mã chứa một JSON hợp lệ, bỏ các khóa không dùng trong từng tin:\n\`\`\`json\n{ ${t.prof ? '' : PJ + ', '}"messages": [{ "at": "YYYY-MM-DD HH:MM", ${MJ.slice(2)}] }\n\`\`\``].join('\n\n');
  }
  const fresh = t => t.msgs.filter(m => m.shown && !m.used && m.k !== 'react' && m.k !== 'ring' && (m.from === 'char' || (m.from === 'me' && m.st === 'wait')));
  const say = m => (m.k === 'photo' ? `[ảnh] ${m.text}` : m.k === 'voice' ? `[ghi âm ${m.dur}] ${m.text}` : m.k === 'dial' ? '[gọi điện tới]' : m.k === 'call' ? (m.len ? `[cuộc gọi điện kết thúc, dài ${m.len}]` : m.no ? '[gọi tới, user từ chối]' : m.none ? '[user gọi, không bắt máy]' : '[gọi nhỡ]') : m.k === 'unsend' ? (m.saw ? `${m.text} (đã thu hồi, nhưng user kịp đọc)` : `${m.text} (đã thu hồi, user không kịp đọc)`) : (m.q ? `[trả lời: "${m.q}"] ` : '') + m.text);
  const talk = (t, l) => l.map(m => `${m.from === 'me' ? 'User' : t.name} (${hm(m.at)}): ${say(m)}`).join('\n');
  const myRe = t => t.msgs.filter(m => m.reNew && m.my).map(m => `User thả ${m.my} vào tin "${short(m).slice(0, 80)}"`).join('\n');
  const JOUT = t => `Chỉ trả về một khối mã chứa một JSON, bỏ khóa không dùng:\n\`\`\`json\n{ ${t.prof ? '' : PJ + ', '}"should_send": true, "gate_reason": "ok|busy_work|sleeping|in_class|silenced|cooldown|low_proactivity|ooc_blocked", "delivery_delay_sec": 3, "messages": [${MJ}], "followups": [{ "after_minutes": 40, "messages": [] }], "ooc_self_check": { "passed": true, "notes": "" } }\n\`\`\``;
  const FOLLOW = t => `delivery_delay_sec và typing_gap_ms theo tính cách, từ 1 đến 60 giây. followups: tin ${t.name} tự nhắn nếu user im lặng, tối đa 2 mốc, theo proactive_level (none thì []), nội dung khớp giờ lúc tới. Đang bận, ngủ, học mà không gấp: should_send = false, tin trả lời lúc rảnh để trong followups.`;
  /* Lần đầu và cứ vài lượt thì dặn kỹ, các lượt giữa chỉ nhắc ngắn để đỡ tốn chữ */
  function replyMsg(t, l) {
    if (talking(t, l)) return [RMARK, talk(t, l), `trigger: phone_call. ${ctx(t, !t.prof || t.sent === sentKey(t))}`, (!t.prof || call.st === 'dial') && HUMAN(t.name).replace('đang gõ điện thoại', 'đang nói chuyện điện thoại'),
      `CUỘC GỌI\n- User đang nói chuyện điện thoại với ${t.name}, hai bên nghe giọng nhau. Các dòng "User" ở trên là lời user nói.\n${call.st === 'dial' ? `- User vừa gọi tới. Bắt máy thì nói câu đầu tiên. Đang bận, đang ngủ hoặc không muốn nghe thì should_send = false.\n` : ''}- messages: 1 đến 3 câu nói liền nhau, mỗi câu một phần tử. Ngắn như nói thật, có thể ngập ngừng, bỏ dở.\n- ${SPOKEN}\n- ${t.name} muốn dừng cuộc gọi thì chào theo tính cách rồi đặt hang_up = true.`,
      `Chỉ trả về một khối mã chứa một JSON:\n\`\`\`json\n{ "should_send": true, "gate_reason": "ok", "messages": [{ "type": "voice", "voice": { "transcript": "", "tone_hint": "" } }], "hang_up": false }\n\`\`\``].filter(Boolean).join('\n\n');
    const full = !t.prof || (t.turns || 0) % 10 === 0 || t.lost, same = t.sent === sentKey(t), me = l.filter(m => m.from === 'me');
    return [RMARK, [talk(t, l), myRe(t)].filter(Boolean).join('\n'), me.length > 1 && 'reply_to_msg_id: ' + me.map((m, i) => `u${i + 1} = "${short(m).slice(0, 30)}"`).join('; '),
      `trigger: user_reply. ${ctx(t, !full && same)}`,
      full ? `${HUMAN(t.name)}\n${TYPES}\n${FOLLOW(t)}` : `${t.name} nhắn lại, vẫn theo đúng luật chống lệch vai, char_profile và các kiểu tin đã thống nhất. Trả về một khối mã JSON như các lượt trước: should_send, gate_reason, delivery_delay_sec, messages (type, text, typing_gap_ms), followups (after_minutes, messages).`,
      t.ghost && 'Tin hẹn giờ hay followups không có ở trên thì coi như chưa từng gửi.', full && JOUT(t)].filter(Boolean).join('\n\n');
  }
  const REASON = { busy_work: 'đang bận việc', sleeping: 'đang ngủ', in_class: 'đang trong giờ học', silenced: 'đang để im lặng', cooldown: 'chưa trả lời', low_proactivity: 'chưa muốn trả lời', unread_cap_reached: 'chưa trả lời' };
  const storyMsg = (t, l) => [RMARK, 'Trong lúc hai bên không gặp nhau, đã có những tin nhắn sau:', talk(t, l), 'Coi như các tin này đã xảy ra trong truyện. Những tin hẹn giờ khác không có ở trên thì coi như chưa từng gửi. Hãy viết tiếp cảnh sau đó như bình thường.'].join('\n\n');

  /* ================= Ứng dụng ================= */
  let view = 'list', tid = null, drafts = {}, ask = '', confirmDel = false, plan = { min: 1440, k: 1, wish: '', name: '' }, hand = '', handBad = '', draft = {}, picks = new Set(), seek = '', sel = '', quote = null, heard = new Set(), sig = '', typing = false, pushT, warn = '';
  const narrow = () => innerWidth < 640, isOpen = () => app.classList.contains('open');
  const path = () => location.pathname, realPath = p => /^\/(app\/)?prompts\/(?!new_chat)[^/]+/.test(p || '');
  const here = () => threads().find(t => t.path === path()) || null;
  const nice = x => x.replace(/\s*[([]?\b(?:ver(?:sion)?|v|bản)\.?\s*\d+(?:\.\d+)*[)\]]?\s*$/i, '').trim() || x;
  const guess = () => { const x = document.title.split(/\s[|–-]\s/)[0].trim(); return /^(google ai studio|untitled.*|chat|new chat|chat prompt|playground)?$/i.test(x) ? '' : nice(x).slice(0, 40); };
  const unread = t => t.msgs.filter(m => m.from === 'char' && m.shown && !m.read).length;
  /* Ảnh: bạn tự chọn, không có thì lấy avatar của theme Celestial Post ở đúng cuộc chat đó, không có nữa thì chữ cái.
     Ảnh theme được nhớ lại để danh sách vẫn hiện khi đang mở chat khác. */
  const IMG = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
  const themeNow = () => { const e = document.documentElement; if (!/(?:^| )a(?: |$)/.test(e.getAttribute('data-lmp-av') || '')) return ''; const m = e.style.getPropertyValue('--lmp-av-ai').match(/^\s*url\(["']?(.+?)["']?\)\s*$/); return m && IMG.test(m[1]) ? m[1] : ''; };
  let tpic = load('tpic', {}), seenT = { p: '', v: '', n: 0 };
  function noteTheme() {
    const p = path(), v = themeNow(); if (seenT.p !== p || seenT.v !== v) { seenT = { p, v, n: 0 }; return; } if (++seenT.n !== 2 || !realPath(p) || (tpic[p] || '') === v) return;
    tpic = load('tpic', {}); if (v) { delete tpic[p]; tpic[p] = v; } else delete tpic[p]; const k = Object.keys(tpic); for (const x of k.slice(0, Math.max(0, k.length - 40))) delete tpic[x]; save('tpic', tpic); if (!call) render('keep'); pillSig = '';
  }
  /* Một cuộc chat có nhiều char thì ảnh theme dành cho người có tên ở đầu trang, hoặc người thêm vào trước */
  const themePic = t => { const v = t.path && tpic[t.path]; if (!v) return ''; const l = threads().filter(x => x.path === t.path); if (l.length < 2) return v; const n = t.path === path() && l.find(x => bare(document.title).includes(bare(x.name))); return (n || l[0]).id === t.id ? v : ''; };
  const picOf = t => t.pic || themePic(t);
  const av = (t, c = '', p = picOf(t)) => (p ? h('img', { class: 'av ' + c, src: p, alt: '' }) : sty(h('span', { class: 'av ' + c, 'aria-hidden': 'true' }, [...(t.name || '?')][0].toUpperCase()), '--a', t.color));
  const sty = (e, k, v) => { e.style.setProperty(k, v); return e; };
  const go = (v, id = tid) => { view = v; tid = id; ask = ''; sel = ''; quote = null; confirmDel = false; warn = ''; handBad = ''; render(true); };
  const open = on => { if (on && !isOpen()) keepView(); if (!on && isOpen()) backView(); app.classList.toggle('open', on); fab.hidden = on; if (on) { push.hidden = true; float(); fit(); render(true); } drawPill(); };
  const ib = (n, label, f) => h('button', { class: 'ib', 'aria-label': label, title: label, onclick: f }, ico(n));
  const chips = (list, on, f) => h('div', { class: 'chips' }, list.map(([n, v, x]) => h('button', { class: 'chip', 'aria-pressed': String(v === on), onclick: () => f(v) }, x ? `${n} ${x}` : n)));

  function render(jump) {
    if (!isOpen()) return;
    const t = tid && byId(tid); if (/^(chat|info|hand|prof)$/.test(view) && !t) view = 'list';
    host.style.setProperty('--c', (view === 'make' && draft.color) || (t && /^(chat|info|hand|plan|prof)$/.test(view) && t.color) || COLORS[0]);
    const ob = app.dataset.v === view && jump === 'keep' && app.querySelector('.body'), oy = ob ? ob.scrollTop : 0;
    app.dataset.v = view; app.replaceChildren(...({ list: vList, cast: vCast, add: vAdd, make: vMake, chat: vChat, plan: vPlan, info: vInfo, prof: vProf, shared: vShared, hand: vHand })[view](t));
    const nb = app.querySelector('.body'); if (jump === 'keep') nb.scrollTop = oy; else if (view === 'chat') nb.scrollTop = nb.scrollHeight;
  }
  const swatches = (on, f) => COLORS.map((c, i) => sty(h('button', { class: 'sw', 'aria-label': `Màu ${i + 1}`, 'aria-pressed': String(c === on), onclick: () => f(c) }), 'background', c));
  const tabs = () => h('nav', { class: 'tabs' }, [['list', 'chat', 'Tin nhắn'], ['cast', 'people', 'Nhân vật']].map(([v, i, n]) => h('button', { 'aria-current': view === v && 'page', onclick: () => go(v, null) }, ico(i, 23), n)));
  const lastMsg = t => t.msgs.filter(m => m.shown && m.from !== 'sys' && m.k !== 'react' && m.k !== 'ring' && !m.inc).pop();
  const startPlan = () => { const t = here(); plan.name = t ? t.name : guess(); go('plan', t ? t.id : null); };
  const newChar = o => { const l = threads(), t = { id: uid(), name: o.name.slice(0, 40), path: o.path || '', color: o.color || COLORS[l.length % COLORS.length], pic: o.pic || '', made: Date.now(), msgs: [] }; l.push(t); return save('threads', l) ? t : null; };
  function vList() {
    const all = threads(), l = all.map(t => ({ t, m: lastMsg(t) })).filter(x => x.m).sort((a, b) => b.m.at - a.m.at);
    return [h('header', { class: 'top' }, h('h1', {}, 'Tin nhắn'), all.length > 0 && ib('pen', 'Để char nhắn', startPlan), ib('close', 'Đóng', () => open(false))),
      h('div', { class: 'body' }, l.length ? l.map(({ t, m }) => { const u = unread(t); return h('button', { class: 'row' + (u ? ' un' : ''), onclick: () => go('chat', t.id) }, av(t, 'l'), h('span', { class: 't' }, h('b', {}, t.name), h('p', {}, (m.from === 'me' ? 'Bạn: ' : '') + short(m))), h('span', { class: 'e' }, when(m.at), u > 0 && sty(h('span', { class: 'n' }, u), 'background', t.color))); })
        : h('div', { class: 'empty' }, h('h2', {}, 'Chưa có tin nhắn'), h('p', {}, 'Để char nhắn cho bạn trong lúc bạn đi vắng. Tin sẽ hiện ở đây khi tới giờ.'), h('button', { class: 'btn p', onclick: startPlan }, 'Để char nhắn'), !all.length && h('button', { class: 'btn', onclick: () => go('add', null) }, 'Thêm char'))), tabs()];
  }
  /* ----- Danh sách nhân vật ----- */
  const plain = x => x.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
  function vCast() {
    const l = threads().sort((a, b) => a.name.localeCompare(b.name, 'vi')), rows = h('div', {});
    const draw = () => { const k = l.filter(t => plain(t.name).includes(plain(seek.trim()))); rows.replaceChildren(...(k.length ? k.map(t => h('button', { class: 'row', onclick: () => go('chat', t.id) }, av(t, 'l'), h('span', { class: 't' }, h('b', {}, t.name), h('p', {}, t.path && t.path === path() ? 'Đang mở' : realPath(t.path) ? 'Đã gắn cuộc chat' : 'Chưa gắn cuộc chat')))) : [h('p', { class: 'sec' }, l.length ? 'Không có char nào tên này' : 'Chưa có char nào')])); };
    draw();
    return [h('header', { class: 'top' }, h('h1', {}, 'Nhân vật'), ib('close', 'Đóng', () => open(false))),
      h('div', { class: 'body' }, l.length > 7 && h('label', { class: 'seek' }, ico('find', 19), h('input', { type: 'text', value: seek, placeholder: 'Tìm char', 'aria-label': 'Tìm char', oninput: e => { seek = e.target.value; draw(); } })),
        h('button', { class: 'row', onclick: () => { picks.clear(); go('add', null); } }, h('span', { class: 'add' }, ico('plus', 24)), h('span', { class: 't' }, h('b', {}, 'Thêm char'))), h('button', { class: 'row', onclick: () => go('shared', null) }, h('span', { class: 'add' }, ico('people', 24)), h('span', { class: 't' }, h('b', {}, 'Chuyện ai cũng biết'), h('p', {}, shared() ? shared().split('\n')[0] : 'Điều mọi char cùng biết'))), rows), tabs()];
  }
  /* Các cuộc chat bạn đã thấy trên trang (thanh bên, Library). Chỉ giữ tên và địa chỉ, lưu trong máy. */
  const pathOf = x => { try { const u = new URL(x, 'https://aistudio.google.com'); return u.hostname === 'aistudio.google.com' && realPath(u.pathname) ? u.pathname.match(/^\/(?:app\/)?prompts\/[^/]+/)[0] : ''; } catch { return ''; } };
  function noteChats() {
    const was = load('seen', []), m = new Map(was.map(x => [x.p, x.n]));
    for (const a of document.querySelectorAll('a[href*="prompts/"]')) {
      const p = pathOf(a.getAttribute('href')); if (!p) continue;
      const c = a.cloneNode(true); c.querySelectorAll(JUNK).forEach(x => x.remove()); const n = nice(c.textContent.replace(/\s+/g, ' ').trim()).slice(0, 60); if (n) { if (m.get(p) !== n) m.delete(p); m.set(p, n); }
    }
    if (realPath(path()) && guess()) m.set(path(), guess());
    const now = [...m].map(([p, n]) => ({ p, n })).slice(-150); if (JSON.stringify(now) !== JSON.stringify(was)) save('seen', now);
  }
  function vAdd() {
    noteChats(); const used = new Set(threads().map(t => t.path)), l = load('seen', []).filter(x => !used.has(x.p)).reverse().sort((a, b) => (b.p === path()) - (a.p === path())), rows = h('div', { role: 'group' });
    const btn = h('button', { class: 'btn p w', onclick: () => { const k = l.filter(x => picks.has(x.p)); if (!k.every(x => newChar({ name: x.n, path: x.p }))) return; picks.clear(); toast(`Đã thêm ${k.length} char`); go('cast', null); } });
    const foot = h('div', { class: 'foot' }, btn), count = () => { const n = l.filter(x => picks.has(x.p)).length; foot.hidden = !n; btn.textContent = `Thêm ${n} char`; };
    const draw = () => rows.replaceChildren(...l.filter(x => plain(x.n).includes(plain(seek.trim()))).map(x => { const b = h('button', { class: 'row', role: 'checkbox', 'aria-checked': String(picks.has(x.p)), onclick: () => { picks.has(x.p) ? picks.delete(x.p) : picks.add(x.p); b.setAttribute('aria-checked', String(picks.has(x.p))); count(); } }, av({ name: x.n, color: COLORS[[...x.p].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length] }), h('span', { class: 't' }, h('b', {}, x.n), x.p === path() && h('p', {}, 'Đang mở')), h('span', { class: 'tick' }, ico('check', 16, 2.6))); return b; }));
    draw(); count();
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => { seek = ''; go('cast', null); }), h('div', { class: 'who' }, h('b', {}, 'Thêm char'))),
      h('div', { class: 'body' }, h('button', { class: 'row', onclick: () => { const p = realPath(path()) && !used.has(path()) ? path() : ''; draft = { name: p ? guess() : '', link: p ? 'https://aistudio.google.com' + p : '', color: COLORS[threads().length % COLORS.length], pic: '' }; go('make', null); } }, h('span', { class: 'add' }, ico('pen', 22)), h('span', { class: 't' }, h('b', {}, 'Tạo char mới'), h('p', {}, 'Tự đặt tên, ảnh và màu'))),
        h('div', { class: 'sec' }, 'Chọn từ cuộc chat của bạn'), l.length > 7 && h('label', { class: 'seek' }, ico('find', 19), h('input', { type: 'text', value: seek, placeholder: 'Tìm cuộc chat', 'aria-label': 'Tìm cuộc chat', oninput: e => { seek = e.target.value; draw(); } })),
        l.length ? rows : h('p', { class: 'sec', style: 'padding-top:0;font-weight:400' }, 'Chưa thấy cuộc chat nào. Hãy mở thanh bên hoặc trang Library của AI Studio một lần, rồi quay lại đây.')), foot];
  }
  function vMake() {
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => { const f = file.files[0]; if (f) crop(f).then(p => { draft.pic = p; render('keep'); }, () => toast('Không đọc được ảnh này')); } });
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => go('add', null)), h('div', { class: 'who' }, h('b', {}, 'Tạo char mới'))),
      h('div', { class: 'body' }, h('div', { class: 'form' }, file, h('button', { class: 'pic', 'aria-label': 'Chọn ảnh đại diện', onclick: () => file.click() }, av({ ...draft, name: draft.name || '?' }, 'xl'), h('i', {}, ico('cam', 18))),
        h('label', {}, 'Tên', h('input', { type: 'text', value: draft.name, maxlength: 40, placeholder: 'Tên char', oninput: e => { draft.name = e.target.value; app.querySelector('.pic .av').replaceWith(av({ ...draft, name: draft.name.trim() || '?' }, 'xl')); } })),
        h('div', { class: 'lb' }, 'Màu', h('div', { class: 'sws' }, swatches(draft.color, c => { draft.color = c; render('keep'); }))),
        h('label', {}, 'Link cuộc chat (tuỳ chọn)', h('input', { type: 'text', inputmode: 'url', value: draft.link, placeholder: 'Dán link AI Studio', oninput: e => (draft.link = e.target.value) }), h('span', { class: 'hint' }, 'Để trống cũng được, tool sẽ gắn khi bạn nhắn lần đầu.')),
        warn && h('p', { class: 'err', role: 'alert' }, warn))),
      h('div', { class: 'foot' }, h('button', { class: 'btn p w', onclick: () => {
        const name = draft.name.trim(), link = draft.link.trim(), p = link ? pathOf(link) : '', dup = p && threads().find(t => t.path === p);
        warn = !name ? 'Hãy nhập tên char' : link && !p ? 'Link này không phải cuộc chat AI Studio' : dup ? `Cuộc chat này đã gắn với ${dup.name}` : ''; if (warn) return render('keep');
        const t = newChar({ name, path: p, color: draft.color, pic: draft.pic }); if (t) go('chat', t.id);
      } }, 'Thêm char'))];
  }
  const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 6 ? 'Đang hoạt động' : m < 60 ? `Hoạt động ${m} phút trước` : m < 1440 ? `Hoạt động ${Math.round(m / 60)} giờ trước` : `Hoạt động ${Math.round(m / 1440)} ngày trước`; };
  const BIG = /^[\p{Extended_Pictographic}\u200d\ufe0f\u{1f3fb}-\u{1f3ff}\s]{1,14}$/u, bars = [6, 11, 16, 9, 14, 19, 12, 7, 15, 10, 17, 8, 12, 6];
  let openTalk = '', playing = '';
  function bubble(m) {
    const tap = () => { if (String(getSelection())) return; if (m.k === 'voice') heard.has(m.id) ? heard.delete(m.id) : heard.add(m.id); sel = sel === m.id ? '' : m.id; render('keep'); };
    if (recalled(m)) return h('div', { class: 'b gone' }, 'Đã thu hồi một tin nhắn');
    const a = m.from === 'char' ? { role: 'button', tabindex: 0, onclick: tap, onkeydown: e => { if (e.key === 'Enter') tap(); } } : {};
    if (m.k === 'photo') return h('div', { class: 'b photo', ...a }, h('i', {}, ico('img', 34, 1.4)), h('span', {}, m.text));
    if (m.k === 'voice') return h('div', { class: 'b voice' + (playing === m.id ? ' on' : ''), ...a }, h('button', { class: 'pl', 'aria-label': playing === m.id ? 'Dừng' : 'Nghe tin thoại', onclick: e => { e.stopPropagation(); playMsg(m); } }, ico(playing === m.id ? 'pause' : 'play', 19)), h('em', {}, bars.map(x => h('i', { style: `height:${x}px` }))), h('span', {}, m.dur), (m.inc || heard.has(m.id)) && m.text && h('p', {}, m.text, m.tone && h('small', { style: 'display:block;opacity:.7;margin-top:3px' }, m.tone)));
    return h('div', { class: 'b' + (BIG.test(m.text) ? ' big' : ''), ...a }, m.text);
  }
  function vChat(t) {
    const j = getJob(), mine = j && j.tid === t.id && j.kind === 'reply', auto = load('auto', true), l = t.msgs.filter(m => m.shown && m.k !== 'react' && m.k !== 'ring' && (!m.inc || (m.k !== 'dial' && m.cid === openTalk))), last = l.filter(m => m.from === 'char').pop();
    if (unread(t)) { edit(t.id, x => x.msgs.forEach(m => { if (m.shown) m.read = true; })); drawBadge(); }
    const st = typing ? 'đang nhập…' : last ? ago(last.at) : 'Chưa nhắn tin nào';
    const box = h('div', { class: 'msgs', 'aria-live': 'polite' }), lastMe = l.map(x => x.from).lastIndexOf('me');
    l.forEach((m, i) => {
      const a = l[i - 1], b = l[i + 1], gap = (x, y) => !x || y.at - x.at > 12e5 || day0(x.at) !== day0(y.at), near = (x, y) => x && y && x.from === y.from && !gap(x, y) && x.k !== 'call' && y.k !== 'call';
      if (gap(a, m)) box.append(h('div', { class: 'day' }, day0(m.at) === day0(Date.now()) ? hm(m.at) : `${dayName(m.at)}, ${hm(m.at)}`));
      if (m.from === 'sys') return box.append(h('div', { class: 'sys' }, m.text));
      if (m.k === 'call') return box.append(m.len ? h('button', { class: 'rec', 'aria-expanded': String(openTalk === m.cid), onclick: () => { openTalk = openTalk === m.cid ? '' : m.cid; render('keep'); } }, ico('phone', 17), `Cuộc gọi ${m.len}`, h('span', { class: 'hint' }, openTalk === m.cid ? 'Ẩn lời thoại' : 'Xem lời thoại')) : h('div', { class: 'rec' }, ico('phone', 17), m.none ? `${t.name} không bắt máy, ${hm(m.at)}` : m.no ? `Bạn đã từ chối cuộc gọi, ${hm(m.at)}` : `Cuộc gọi nhỡ từ ${t.name}, ${hm(m.at)}${m.rings ? `, đổ ${m.rings} hồi chuông` : ''}`));
      const me = m.from === 'me', re = me ? m.re : m.my, f = !near(a, m), z = !near(m, b);
      box.append(h('div', { class: `m${me ? ' me' : ''}${f ? ' f' : ''}${z ? ' z' : ''}${re ? ' hasre' : ''}` }, !me && (z ? av(t, 's') : h('span', { class: 'sp' })), h('div', { class: 'w' }, m.q && h('div', { class: 'q' }, m.q), bubble(m), re && !recalled(m) && h('span', { class: 're' }, re))));
      if (sel === m.id && !recalled(m)) box.append(h('div', { class: 'acts' }, ['❤️', '😆', '😮', '😢', '👍'].map(e => h('button', { 'aria-label': `Thả ${e}`, 'aria-pressed': String(m.my === e), onclick: () => { edit(t.id, x => { const y = x.msgs.find(z => z.id === m.id); y.my = y.my === e ? '' : e; y.reNew = true; }); sel = ''; render('keep'); } }, e)), h('button', { class: 'tx', onclick: () => { quote = { tid: t.id, text: short(m).slice(0, 120) }; sel = ''; render('keep'); app.querySelector('.bar textarea').focus(); } }, 'Trả lời')));
      if (me && i === lastMe && (m.st === 'wait' || i === l.length - 1)) box.append(h('div', { class: 'meta me' }, m.st === 'wait' ? [auto || !mine ? 'Đang gửi. ' : 'Chưa gửi. ', h('button', { onclick: () => dropMine(t.id, m.id) }, 'Bỏ tin')] : t.gate && REASON[t.gate] ? [(t.gate === 'sleeping' ? 'Đã gửi, ' : 'Đã xem, ') + REASON[t.gate] + '. ', !j && h('button', { onclick: () => hurry(t.id) }, 'Không đợi nữa')] : [m.seen ? 'Đã xem' : 'Đã gửi', !j && !t.gate && !t.msgs.some(x => x.live && !x.shown) && ['. ', h('button', { onclick: () => { reread(t.id); render('keep'); } }, 'Đọc lại câu trả lời')]]));
    });
    if (!l.length && !typing) box.append(h('div', { class: 'empty', style: 'margin:auto;padding-top:0' }, av(t, 'xl'), h('h2', {}, t.name), h('p', {}, `Nhắn trước một câu, hoặc để ${t.name} tự nhắn cho bạn.`), h('button', { class: 'btn p', onclick: () => { plan.name = t.name; go('plan'); } }, 'Để char nhắn')));
    if (t.odd && !j && !typing && !t.msgs.some(x => x.live && !x.shown)) box.append(h('div', { class: 'meta', style: 'padding-top:8px' }, t.gate === 'ooc_blocked' ? `Đã chặn một lượt lệch vai: ${t.odd}. ` : `Có thể lệch vai: ${t.odd}. `, h('button', { onclick: () => rewrite(t.id, t.odd) }, 'Viết lại'), ' ', t.gate !== 'ooc_blocked' && h('button', { onclick: () => { edit(t.id, x => (x.odd = '')); render('keep'); } }, 'Giữ')));
    if (typing) box.append(h('div', { class: 'm f z' }, av(t, 's'), h('div', { class: 'b dots', 'aria-label': `${t.name} đang nhập` }, h('i'), h('i'), h('i'))));
    const pj = j && j.tid === t.id && j.kind === 'plan';
    if (pj || (warn && mine)) box.append(h('div', { class: 'sys', role: 'status' }, warn || (phase === 'run' || (auto && !j.stuck) ? `${t.name} đang soạn tin cho lúc bạn vắng…` : `Bấm Run để ${t.name} soạn tin`)));
    if (bad && (pj || mine)) box.append(h('div', { style: 'display:flex;gap:8px;justify-content:center;padding:4px 0 8px' }, /verify|perm/.test(badKind) ? h('button', { class: 'btn p', onclick: () => window.open('https://aistudio.google.com/verify-account', '_blank', 'noopener') }, 'Mở trang xác minh') : null, h('button', { class: 'btn' + (/verify|perm|block/.test(badKind) ? '' : ' p'), onclick: again }, 'Thử lại')));
    const send = h('button', { class: 'go', 'aria-label': 'Gửi', disabled: !(drafts[t.id] || '').trim(), onclick: () => reply(t.id) }, ico('send', 22, 2.4));
    const ta = h('textarea', { rows: 1, placeholder: 'Nhắn tin', 'aria-label': `Nhắn cho ${t.name}`, value: drafts[t.id] || '', oninput: () => { drafts[t.id] = ta.value; typedAt = Date.now(); send.disabled = !ta.value.trim(); grow(); }, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !narrow()) { e.preventDefault(); reply(t.id); } } });
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(130, ta.scrollHeight) + 'px'; }; requestAnimationFrame(grow);
    const need = (mine || pj) && phase !== 'run' && (!auto || j.stuck);
    return [h('header', { class: 'top' }, ib('back', 'Về danh sách', () => go(lastMsg(t) ? 'list' : 'cast', null)), h('button', { class: 'who', onclick: () => go('info') }, av(t), h('span', { style: 'min-width:0' }, h('b', {}, t.name), h('small', { class: typing ? 'on' : '' }, st))), ib('phone', `Gọi cho ${t.name}`, () => dial(t.id)), ib('clock', 'Để char nhắn', () => { plan.name = t.name; go('plan'); }), ib('close', 'Đóng', () => open(false))),
      h('div', { class: 'body' }, box),
      ask === 'where' ? h('div', { class: 'ask' }, realPath(t.path) ? `Cuộc chat đang mở không phải của ${t.name}. Gửi tin ở đâu?` : `${t.name} chưa gắn với cuộc chat nào. Dùng cuộc chat đang mở nhé?`, h('div', {}, realPath(t.path) && h('button', { class: 'btn p', onclick: () => { save('goto', { tid: t.id, text: drafts[t.id], ts: Date.now() }); location.href = 'https://aistudio.google.com' + t.path; } }, `Mở chat của ${t.name}`), h('button', { class: 'btn', onclick: () => { edit(t.id, x => (x.path = path())); ask = ''; reply(t.id); } }, 'Chat đang mở')))
        : [need && h('div', { class: 'wait' }, !j.stuck && h('button', { onclick: () => { save('auto', true); render('keep'); } }, 'Bật gửi luôn'), h('button', { class: 'go2', onclick: () => open(false) }, 'Nhắn xong, tới nút Run')),
          quote && quote.tid === t.id && h('div', { class: 'quote' }, h('span', {}, quote.text), ib('close', 'Bỏ trích', () => { quote = null; render('keep'); })), h('div', { class: 'bar' }, ta, send)]].flat().filter(Boolean);
  }
  function vPlan(t) {
    const far = t && realPath(t.path) && t.path !== path(), err = h('p', { class: 'err', role: 'alert', hidden: !warn }, warn);
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => go(t ? 'chat' : 'list')), h('div', { class: 'who' }, h('b', {}, 'Để char nhắn'))),
      h('div', { class: 'body' }, h('div', { class: 'form' },
        !t && h('label', {}, 'Tên char', h('input', { type: 'text', value: plan.name, maxlength: 40, placeholder: 'Tên hiện trong danh bạ', oninput: e => (plan.name = e.target.value) })),
        h('div', { class: 'lb' }, 'Bạn vắng khoảng', chips(SPAN, plan.min, v => { plan.min = v; render('keep'); })),
        plan.min > 5 && h('div', { class: 'lb' }, 'Char nhắn', chips(MUCH, plan.k, v => { plan.k = v; render('keep'); })),
        h('label', {}, 'Dặn thêm (tuỳ chọn)', h('textarea', { rows: 2, value: plan.wish, placeholder: 'Ví dụ: đang giận, nhắn cộc lốc. Hoặc: thời cổ, gửi thư bằng bồ câu', oninput: e => (plan.wish = e.target.value) })),
        h('p', { class: 'hint' }, far ? `Cần mở đúng cuộc chat của ${t.name} để char nhớ chuyện đang dở. Các lựa chọn ở trên được giữ lại.` : (load('auto', true) ? 'Tool tự gửi yêu cầu cho AI.' : 'Tool điền sẵn yêu cầu vào ô chat, bạn bấm Run.') + ' Tin viết xong được cất đi, tới giờ mới hiện. Khi quay lại, bạn chỉ thấy vài tin gần nhất, đúng giờ lúc đó.'), err,
        far ? h('button', { class: 'btn p w', onclick: () => { save('goto', { tid: t.id, plan, ts: Date.now() }); location.href = 'https://aistudio.google.com' + t.path; } }, `Mở chat của ${t.name}`) : h('button', { class: 'btn p w', onclick: () => ordered(t) }, load('auto', true) ? 'Để char nhắn' : 'Điền vào ô chat')))];
  }
  function ordered(t) {
    const name = (t ? t.name : plan.name).trim(); if (!name) { warn = 'Hãy nhập tên char'; return render('keep'); }
    const n = turnEls().length, text = planMsg(t || { name, path: path() }, plan.min, plan.k, plan.wish.trim()); if (!fill(text)) return;
    if (!t) { t = newChar({ name, path: path() }); if (!t) return; }
    else if (t.path !== path()) edit(t.id, x => (x.path = path()));
    setJob({ id: uid(), kind: 'plan', tid: t.id, text, ts: Date.now(), n, path: path() }); warn = ''; view = 'chat'; tid = t.id;
    if (load('auto', true)) render(true); else open(false);
  }
  let typedAt = 0;
  function reply(id) {
    if (call && call.tid === id && call.st === 'on') return toast('Đang trong cuộc gọi. Kết thúc cuộc gọi rồi nhắn nhé.');
    const t = byId(id), x = (drafts[id] || '').trim(); if (!t || !x) return;
    if (t.path !== path()) { ask = 'where'; return render('keep'); }
    const m = { id: uid(), at: Date.now(), from: 'me', st: 'wait', shown: true, read: true, text: x }, k = kind(x);
    if (k.k === 'photo') Object.assign(m, k); if (quote && quote.tid === id) m.q = quote.text;
    /* Char đang trả lời thì cứ nhắn tiếp, tin được xếp hàng rồi gửi sau */
    const busy = getJob() && phase === 'run' || writing() || t.msgs.some(y => y.live && !y.shown);
    if (!busy && !queue({ ...t, msgs: [...t.msgs, m] })) return;
    edit(id, y => y.msgs.push(m)); drafts[id] = ''; quote = null; sel = ''; warn = ''; render(true); drawPill();
  }
  function queue(t, quiet) {
    const l = fresh(t), me = l.filter(m => m.from === 'me'), text = replyMsg(t, l); if (!me.length) return false;
    if (quiet) { const e = composer(), o = getJob(); if (!e || (e.value.trim() && !(o && bare(o.text) === bare(e.value)))) return false; }
    if (!fill(text)) return false;
    setJob({ id: uid(), kind: 'reply', tid: t.id, text, key: me[me.length - 1].text, ids: l.map(y => y.id), call: talking(t, l), qm: Object.fromEntries(me.map((m, i) => [`u${i + 1}`, short(m).slice(0, 120)])), ts: Date.now(), n: turnEls().length, path: path() }); return true;
  }
  /* Bỏ loạt tin vừa rồi và nhờ AI viết lại, nói rõ vì sao */
  function rewrite(id, why) {
    const t = byId(id); if (!t || getJob() || writing()) return; if (t.path !== path()) return toast(`Hãy mở cuộc chat của ${t.name} trước`);
    const key = 'viết lại ' + uid(), text = [RMARK, `Mã yêu cầu: ${key}`, `Bỏ lượt trả lời vừa rồi của ${t.name}, coi như chưa gửi. Lý do: ${why}. Viết lại lượt đó cho đúng vai.`, ctx(t), HUMAN(t.name), FOLLOW(t), JOUT(t)].join('\n\n');
    if (!fill(text)) return;
    edit(id, x => { const i = x.msgs.map(m => m.from).lastIndexOf('me'); x.msgs = x.msgs.filter((m, k) => k <= i || m.keep || m.from !== 'char'); x.odd = ''; x.gate = ''; });
    setJob({ id: uid(), kind: 'reply', tid: id, text, key, ids: [], ts: Date.now(), n: turnEls().length, path: path() }); warn = ''; render(true);
  }
  /* Không đợi char rảnh nữa: cho tin đã hẹn tới ngay */
  const hurry = id => { const t = byId(id), l = t.msgs.filter(m => !m.shown && m.cond), first = l.length && l[0].g; let at = Date.now(); if (!l.length) return rewrite(id, 'user muốn nhận trả lời ngay bây giờ. Hãy coi như lúc này rảnh và đặt should_send = true'); edit(id, x => { x.gate = ''; x.msgs.forEach(m => { if (!m.shown && m.cond && m.g === first) { at += typeMs(m); m.at = at; m.live = true; } }); }); render(true); };
  /* Đọc lại câu trả lời mới nhất ngoài trang, khi lần trước đọc hụt */
  function reread(id) {
    const t = byId(id), m = t && t.msgs.filter(x => x.from === 'me' && x.st === 'sent').pop(); if (!m || getJob()) return;
    if (t.path !== path()) return toast(`Hãy mở cuộc chat của ${t.name} trước`);
    phase = ''; redoAt = 0; setJob({ id: uid(), kind: 'reply', redo: true, tid: id, text: '', key: m.text, ids: [], ts: Date.now(), n: 0, path: path() });
  }
  /* Nút Run của AI Studio, kể cả khi theme đổi tên thành "Gửi thư". Không nhầm với "Run settings". */
  const runBtn = () => [...document.querySelectorAll('ms-run-button button,run-button button,button.run-button')].filter(b => b.getClientRects().length && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && !b.classList.contains('stoppable') && !/stop|dừng|setting|cài đặt/i.test(b.getAttribute('aria-label') || '')).pop() || [...document.querySelectorAll('ms-run-button button, button')].find(b => { const n = (b.getAttribute('aria-label') || b.textContent || '').trim(); return b.getClientRects().length && !b.disabled && b.getAttribute('aria-disabled') !== 'true' && (/^(run|chạy)$/i.test(n) || (b.closest('ms-run-button') && /^(run|chạy)\b/i.test(n) && !/setting|cài đặt/i.test(n))); });
  /* ----- Model nhanh: nhắn tin và gọi điện thì đổi sang Flash-Lite, xong thì trả lại model của truyện -----
     Làm như bạn tự bấm trong Run settings. Không đổi được thì thôi, tin vẫn gửi bằng model đang dùng. */
  const SPEED = { lite: 'Nhanh nhất', flash: 'Cân bằng', off: 'Giữ nguyên' }, speed = () => oneOf(load('speed', 'lite'), Object.keys(SPEED), 'lite');
  const nap = ms => new Promise(z => setTimeout(z, ms)), until = async (f, ms) => { for (const end = Date.now() + ms; Date.now() < end;) { const v = f(); if (v) return v; await nap(80); } return null; };
  const seen = e => !!e && e.getClientRects().length > 0, alien = e => e.closest('[data-lmp],ms-chat-turn,#ggmsg-host'), flat = x => x.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}.]+/gu, ' ').trim();
  const MODEL = /gemini|gemma|flash|\bpro\b|neon|argon|hydrogen|helium|carbon/i, ODD = /image|tts|live|audio|speech|video|embed|robot|banana|computer|transcri|translat|cyber|gemma/i;
  const pickBtn = () => { for (const e of document.querySelectorAll('ms-model-selector button,ms-model-selector,.model-selector-card,[data-test-id*="model-selector" i]')) if (seen(e) && !alien(e) && MODEL.test(e.textContent)) return e.matches('button') ? e : e.querySelector('button') || e; return null; };
  const leafs = e => [e, ...e.querySelectorAll('*')].filter(y => !y.children.length && !y.closest('mat-icon,.material-symbols-outlined,style')).map(y => y.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const nameOf = e => leafs(e).find(x => x.length < 50 && MODEL.test(x)) || '';
  const isFast = (n, how) => !ODD.test(n) && (how === 'lite' ? /flash[\s-]?lite/i.test(n) : /helium/i.test(n) || (/flash/i.test(n) && !/lite/i.test(n)));
  const verOf = n => (/helium/i.test(n) ? 99 : +(n.match(/\d+(?:\.\d+)?/) || [0])[0]);
  let swapping = null, swapBad = 0;
  const panelBtn = () => [...document.querySelectorAll('button')].find(b => seen(b) && !alien(b) && /run settings|model settings|cài đặt chạy/i.test(`${b.getAttribute('aria-label') || ''} ${b.getAttribute('mattooltip') || ''} ${b.textContent}`) && !/close|đóng/i.test(b.getAttribute('aria-label') || ''));
  /* want: hàm chấm tên model, trả về số càng lớn càng hợp, 0 là bỏ */
  async function useModel(want) {
    const focus = shadow.activeElement; let opened = false, b = pickBtn();
    try {
      if (!b) { const g = panelBtn(); if (!g) return ''; g.click(); opened = true; b = await until(pickBtn, 2000); if (!b) return ''; }
      const now = nameOf(b); if (want(now) >= 1e6) return now;
      const before = new Set(document.querySelectorAll('button,[role=option],mat-option')); b.click();
      const rows = () => [...document.querySelectorAll('.cdk-overlay-container button,.cdk-overlay-container [role=option],.cdk-overlay-container mat-option,ms-model-carousel button,ms-model-carousel-row button,ms-sliding-right-panel button,[role=dialog] button,[role=listbox] [role=option]')].filter(e => seen(e) && !alien(e) && !e.closest('ms-model-selector') && (!before.has(e) || e.closest('.cdk-overlay-container'))).map(e => ({ e, n: nameOf(e) })).filter(x => x.n && want(x.n) > 0).sort((x, y) => want(y.n) - want(x.n));
      if (!(await until(() => rows().length, 2500))) return ''; await nap(150); const hit = rows()[0]; if (!hit) return ''; hit.e.click();
      const same = () => { const y = pickBtn(); return y && nameOf(y) !== now && want(nameOf(y)) > 0 && nameOf(y); };
      return (await until(same, 2500)) || '';
    } catch { return ''; } finally {
      for (let i = 0; i < 2; i++) { const d = [...document.querySelectorAll('.cdk-overlay-backdrop')].filter(seen).pop(); if (!d) break; d.click(); await nap(200); }
      if (opened) { const c = [...document.querySelectorAll('ms-run-settings button,ms-right-side-panel button,ms-sliding-right-panel button')].find(x => seen(x) && /close|đóng/i.test(`${x.getAttribute('aria-label') || ''} ${x.getAttribute('mattooltip') || ''}`)) || (pickBtn() && panelBtn()); if (c) c.click(); await until(composer, 1200); }
      if (focus && focus.isConnected && shadow.activeElement !== focus) focus.focus({ preventScroll: true });
    }
  }
  const fastOn = () => { const f = load('fast', null); return f && f.path === path() ? f : null; };
  /* Trả về true khi còn phải đợi đổi model */
  function goFast() {
    if (swapping) return true; const how = speed(); if (how === 'off' || fastOn()?.how === how || Date.now() < swapBad || writing()) return false;
    const old = fastOn(); let first = '';
    swapping = (async () => {
      const b = pickBtn(); if (b) first = nameOf(b);
      const got = await useModel(n => { if (!first && n) first = n; return isFast(n, how) ? (n === first ? 1e6 : 1 + verOf(n)) : how === 'lite' && n !== first && isFast(n, 'flash') ? .5 : 0; });
      if (got) save('fast', { path: path(), how, from: old ? old.from : got === first ? '' : first, to: got }); else { swapBad = Date.now() + 9e5; toast('Không tự đổi được model nhanh, tin vẫn gửi bằng model đang chọn'); }
    })().finally(() => { swapping = null; });
    return true;
  }
  function goBack() {
    if (swapping) return true; const f = fastOn(); if (!f) return false; if (!f.from) { save('fast', null); return false; } if (writing()) return true;
    swapping = (async () => { let look = 0; const w = flat(f.from), got = await useModel(n => (!look++ && flat(n) !== flat(f.to) ? 1e6 : flat(n) === w ? 1e6 : flat(n).endsWith(w) || w.endsWith(flat(n)) ? 1 : 0)); if (!got) toast(`Chưa trả lại được model cũ. Bạn chọn lại ${f.from} giúp nhé.`); save('fast', null); })().finally(() => { swapping = null; if (eyeTill) { eyeTill = Date.now() + 1e4; eyeN = 0; setTimeout(lookAgain, 300); } });
    return true;
  }
  /* Đóng khung nhắn tin vài giây thì trả lại model để truyện chạy như cũ */
  let shutAt = 0;
  function restTick() { if (isOpen() || call || getJob() || threads().some(t => t.path === path() && t.msgs.some(m => m.st === 'wait' || (m.live && !m.shown)))) { shutAt = 0; return; } if (!fastOn()) return; if (!shutAt) shutAt = Date.now(); else if (Date.now() - shutAt > 2500 && !document.hidden) { shutAt = 0; goBack(); } }
  /* Chỉ khi bạn đã bật "Gửi luôn": mỗi lần bạn bấm gửi thì bấm Run đúng một lần, sau khi bạn ngừng gõ */
  function autoRun() {
    const j = getJob(); if (j && j.kind === 'story' && j.path === path() && phase !== 'run' && !j.sw && fastOn()) { goBack(); return; } if (!j || j.redo || j.kind === 'story' || /verify|perm|rate/.test(document.documentElement.getAttribute('data-gghelp-kind') || '') || j.path !== path() || phase === 'run' || !load('auto', true)) return;
    const now = Date.now(), e = composer();
    /* Bấm nút không ăn thì thử phím tắt Ctrl+Enter của trang, đúng một lần */
    if (j.pressed && !j.tried && now - j.pressed > 3500 && e && bare(e.value) === bare(j.text) && !writing()) { setJob({ ...j, tried: true }); for (const y of ['keydown', 'keyup']) e.dispatchEvent(new KeyboardEvent(y, { key: 'Enter', code: 'Enter', keyCode: 13, ctrlKey: true, bubbles: true, cancelable: true })); return; }
    if (j.pressed) { if (!j.stuck && now - j.pressed > 9000) { setJob({ ...j, stuck: true }); render('keep'); } return; }
    if (j.kind === 'reply' && !j.pressed && (swapping || goFast())) return;
    if (now - j.ts < (j.call ? 200 : speed() === 'off' ? 2200 : 1200) || (j.kind === 'reply' && (drafts[j.tid] || '').trim() && now - typedAt < 8000) || !e || bare(e.value) !== bare(j.text) || writing()) return;
    const b = runBtn(); if (b) { setJob({ ...j, pressed: now }); b.click(); } else if (now - j.ts > 9000 && !j.stuck) { setJob({ ...j, pressed: now, stuck: true }); render('keep'); }
  }
  function dropMine(id, mid) {
    const j = getJob(), t = edit(id, x => (x.msgs = x.msgs.filter(m => m.id !== mid))), left = t.msgs.filter(m => m.st === 'wait');
    if (j && j.tid === id && j.kind === 'reply') { if (phase === 'run') { /* đã gửi đi rồi */ } else if (!left.length) { unfill(j); setJob(null); } else { const l = fresh(t), text = replyMsg(t, l); if (phase !== 'run' && fill(text)) setJob({ ...j, text, key: left[left.length - 1].text, ids: l.map(m => m.id) }); } }
    drawPill(); render(true);
  }
  function toStory(t) {
    const l = fresh(t); if (!l.length) return toast('Không có tin nào mới để đưa vào truyện');
    if (t.path !== path()) return toast(`Hãy mở cuộc chat của ${t.name} trước`);
    const text = storyMsg(t, l), n = turnEls().length; if (!fill(text)) return;
    setJob({ id: uid(), kind: 'story', tid: t.id, text, ids: l.map(m => m.id), ts: Date.now(), n, path: path() }); open(false);
  }
  function vInfo(t) {
    const wait = t.msgs.filter(m => !m.shown).length, show = document.documentElement.hasAttribute('data-ggmsg-show');
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => { const f = file.files[0]; if (f) crop(f).then(p => { edit(t.id, x => (x.pic = p)); render('keep'); }, () => toast('Không đọc được ảnh này')); } });
    const item = (n, f, x, c = '') => h('button', { class: 'item ' + c, onclick: f }, h('span', {}, n), x && h('em', {}, x), !x && !c && ico('right', 18));
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => go('chat')), h('div', { class: 'who' }, h('b', {}, 'Thông tin'))),
      h('div', { class: 'body' }, h('div', { class: 'form' }, file, h('button', { class: 'pic', 'aria-label': 'Đổi ảnh đại diện', onclick: () => file.click() }, av(t, 'xl'), h('i', {}, ico('cam', 18))),
        h('label', {}, 'Tên', h('input', { type: 'text', value: t.name, maxlength: 40, onchange: e => { const v = e.target.value.trim(); if (!v) return (e.target.value = byId(t.id).name); app.querySelector('.pic .av').replaceWith(av(edit(t.id, x => (x.name = v)), 'xl')); } })),
        t.pic ? h('button', { class: 'btn', style: 'justify-self:center;margin-top:-8px', onclick: () => { edit(t.id, x => (x.pic = '')); render('keep'); } }, themePic(t) ? 'Dùng ảnh của theme' : 'Bỏ ảnh này') : themePic(t) && h('p', { class: 'hint', style: 'text-align:center;margin-top:-10px' }, 'Ảnh lấy từ theme. Chạm vào ảnh để đổi.'),
        h('div', { class: 'lb' }, 'Màu', h('div', { class: 'sws' }, swatches(t.color, c => { edit(t.id, x => (x.color = c)); render('keep'); }))),
        h('div', { class: 'card' }, item('Gửi luôn, không cần bấm Run', () => { save('auto', !load('auto', true)); render('keep'); }, load('auto', true) ? 'Đang bật' : 'Đang tắt'), item('Model khi nhắn và gọi', () => { const k = Object.keys(SPEED); save('speed', k[(k.indexOf(speed()) + 1) % k.length]); swapBad = 0; render('keep'); }, SPEED[speed()]), item('Tính cách khi nhắn tin', () => { winDraft = null; go('prof'); }), item('Đưa tin nhắn vào truyện', () => toStory(t)), item('Thêm tin viết sẵn', () => go('hand')), item('Chọn giọng', () => pickVoice(t)), item('Chuông và rung khi có cuộc gọi', () => { save('bell', !load('bell', true)); render('keep'); }, load('bell', true) ? 'Đang bật' : 'Đang tắt'),
          t.path !== path() && item('Gắn với cuộc chat đang mở', () => { edit(t.id, x => (x.path = path())); toast('Đã gắn'); render('keep'); }),
          fastOn()?.from && item('Trả lại model của truyện', () => { goBack(); open(false); }, fastOn().from), item('Đoạn nhắn riêng trong AI Studio', () => { document.documentElement.toggleAttribute('data-ggmsg-show'); render('keep'); }, show ? 'Đang hiện' : 'Đang che'),
          wait > 0 && item('Bỏ các tin chưa tới giờ', () => { edit(t.id, x => (x.msgs = x.msgs.filter(m => m.shown))); render('keep'); }, `${wait} tin`),
          item(confirmDel ? 'Bấm lần nữa để xóa hẳn' : 'Xóa char và tin nhắn', () => { if (!confirmDel) { confirmDel = true; return render('keep'); } const j = getJob(); if (j && j.tid === t.id) { unfill(j); setJob(null); } save('threads', threads().filter(x => x.id !== t.id)); drawPill(); drawBadge(); go('cast', null); }, '', 'bad'))))];
  }
  let winDraft = null;
  function vProf(t) {
    const p = t.prof || mix(t), set = (k, v) => { setProf(t.id, k, v); render('keep'); };
    const pick = (n, k, l) => h('div', { class: 'lb' }, n, chips(l, p[k], v => set(k, v)));
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => go('info')), h('div', { class: 'who' }, h('b', {}, 'Tính cách khi nhắn tin'))),
      h('div', { class: 'body' }, h('div', { class: 'form' },
        h('p', { class: 'hint' }, t.prof ? `${t.name} tự rút những điều này từ prompt. Chỗ nào chưa giống thì bạn sửa.` : `Ở lần nhắn tới, ${t.name} sẽ tự rút những điều này từ prompt. Sửa ở đây thì tool dùng bản của bạn.`),
        h('label', {}, 'Cách nhắn tin', h('textarea', { rows: 4, value: t.style || '', placeholder: 'Ví dụ: nhắn cộc, không emoji, hay seen lâu', onchange: e => edit(t.id, x => (x.style = e.target.value.trim().slice(0, 600))) })),
        pick('Tự nhắn khi bạn im lặng', 'proactive', [['Không', 'none'], ['Ít', 'low'], ['Vừa', 'medium'], ['Nhiều', 'high']]), pick('Emoji', 'emoji', [['Không', 'none'], ['Ít', 'low'], ['Vừa', 'medium'], ['Nhiều', 'high']]),
        pick('Kaomoji', 'kaomoji', [['Không', false], ['Có', true]]), pick('Tin thoại', 'voice', [['Không', 'never'], ['Hiếm', 'rare'], ['Đôi khi', 'sometimes'], ['Hay gửi', 'often']]), pick('Gọi điện', 'call', [['Không', 'never'], ['Khi gấp', 'urgent_only'], ['Hay trêu', 'playful']]),
        h('div', { class: 'lb' }, 'Tin chưa đọc tối đa', chips([['3', 3], ['5', 5], ['Không giới hạn', 0]], t.cap === undefined ? 3 : t.cap, v => { edit(t.id, x => (x.cap = v)); render('keep'); })),
        h('label', {}, 'Từ không bao giờ dùng', h('input', { type: 'text', value: p.forbidden.join(', '), placeholder: 'Cách nhau bằng dấu phẩy', onchange: e => setProf(t.id, 'forbidden', e.target.value.split(',').map(y => y.trim()).filter(Boolean).slice(0, 30)) })),
        h('label', {}, 'Giờ bận', h('textarea', { rows: 4, value: winDraft === null ? winText(p.windows) : winDraft, placeholder: 'T2-T6 09:00-18:00 bận việc\nHằng ngày 23:30-06:30 ngủ', oninput: e => (winDraft = e.target.value) }), h('span', { class: 'hint' }, 'Mỗi dòng một khung. Trong giờ này char không nhắn, bạn nhắn thì char trả lời khi rảnh.')),
        warn && h('p', { class: 'err', role: 'alert' }, warn))),
      h('div', { class: 'foot' }, h('button', { class: 'btn p w', onclick: () => { const r = parseWin(winDraft === null ? winText(p.windows) : winDraft); warn = r.bad.length ? `Dòng ${r.bad.join(', ')} chưa đúng mẫu` : ''; if (warn) return render('keep'); winDraft = null; set('windows', r.out); toast('Đã lưu giờ bận'); } }, 'Lưu giờ bận'))];
  }
  function vShared() {
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => go('cast', null)), h('div', { class: 'who' }, h('b', {}, 'Chuyện ai cũng biết'))),
      h('div', { class: 'body' }, h('div', { class: 'form' }, h('label', {}, 'Mỗi dòng một chuyện', h('textarea', { rows: 9, value: load('shared', ''), placeholder: 'Ví dụ: Tối 24/12 cả nhóm hẹn ăn ở quán lẩu', onchange: e => { save('shared', e.target.value.trim().slice(0, 1500)); toast('Đã lưu'); } })),
        h('p', { class: 'hint' }, 'Mỗi char chỉ biết chuyện của riêng mình với bạn. Điều gì muốn mọi char cùng biết thì ghi ở đây.')))];
  }
  function vHand(t) {
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => go('info')), h('div', { class: 'who' }, h('b', {}, 'Thêm tin viết sẵn'))),
      h('div', { class: 'body' }, h('div', { class: 'form' }, h('label', {}, 'Mỗi dòng một tin', h('textarea', { rows: 8, value: hand, placeholder: '07:00 | Dậy chưa?\n24/12 20:00 | Giáng sinh vui vẻ.\nsau 3 giờ | [ghi âm] Đang làm gì đó?\nsau 5 phút | [gọi đến] Alo, ngủ chưa?', oninput: e => (hand = e.target.value) })),
        h('p', { class: 'hint' }, 'Creator có thể viết sẵn tin cho char của mình rồi chia sẻ kèm prompt. Tin viết sẵn không bị bỏ khi bạn trả lời. Ghi [ghi âm] ở đầu để thành tin thoại, [gọi đến] để char gọi điện cho bạn.'), handBad && h('p', { class: 'err', role: 'alert' }, handBad),
        h('button', { class: 'btn p w', onclick: () => {
          const r = parseHand(hand, Date.now());
          if (r.bad.length || !r.out.length) { handBad = r.bad.length ? `Dòng ${r.bad.join(', ')} chưa đúng mẫu hoặc đã qua giờ` : 'Chưa có tin nào'; return render('keep'); }
          edit(t.id, x => x.msgs.push(...r.out.map(m => ({ id: uid(), at: m.at, ...kind(m.text), from: 'char', keep: true })))); hand = ''; toast(`Đã hẹn ${r.out.length} tin`); go('chat');
        } }, 'Hẹn giờ gửi')))];
  }
  const crop = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.onload = () => { const s = Math.min(i.naturalWidth, i.naturalHeight), c = h('canvas', { width: 192, height: 192 }); c.getContext('2d').drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, 0, 0, 192, 192); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .85)); }; i.src = u; });

  /* ================= Thanh báo, thông báo, chấm chưa đọc ================= */
  function drawBadge() { const n = threads().reduce((a, t) => a + unread(t), 0); badge.hidden = !n; badge.textContent = n > 99 ? '99+' : n; }
  let pillSig = '', phase = '';
  function drawPill() {
    const j = getJob(), t = j && byId(j.tid), on = !!t && j.path === path() && !(isOpen() && (narrow() || j.kind === 'reply'));
    const pc = t && picOf(t) ? 1 : 0, x = !on || (!warn && !j.stuck && j.kind !== 'story' && load('auto', true)) ? '' : warn || (phase === 'run' ? (j.kind === 'plan' ? `${t.name} đang soạn tin, bạn đợi một chút` : `${t.name} đang nhập…`) : j.kind === 'plan' ? `Đã điền sẵn. Bấm Run để ${t.name} soạn tin` : 'Tin của bạn đã nằm trong ô chat. Bấm Run để gửi');
    if (x + pc === pillSig) return; pillSig = x + pc;
    pill.hidden = !x; if (x) pill.replaceChildren(av(t, 's'), h('span', {}, x), ib('close', 'Thôi', stop));
  }
  function stop() { const j = getJob(); if (!j) return; unfill(j); if (j.kind === 'reply') edit(j.tid, t => { t.msgs = t.msgs.filter(m => m.st !== 'wait'); }); setJob(null); warn = ''; phase = ''; typing = false; drawPill(); render(true); }
  function notify(t, l) {
    clearTimeout(pushT); const m = l[l.length - 1]; push.hidden = true; void push.offsetWidth;
    push.replaceChildren(av(t), h('span', { class: 't' }, h('b', {}, l.length > 1 ? `${t.name}, ${l.length} tin mới` : t.name), h('p', {}, short(m))), h('time', {}, when(m.at)));
    push.onclick = () => { go('chat', t.id); open(true); }; push.hidden = false; pushT = setTimeout(() => (push.hidden = true), 7000);
  }

  /* ================= Giọng nói: nhờ Tool Voice Char đọc hộ ================= */
  const canSay = () => document.documentElement.hasAttribute('data-ggdoc'), send2 = (n, o) => document.dispatchEvent(new CustomEvent('ggdoc:' + n, { detail: JSON.stringify(o) }));
  let voiceJob = null;                                             // { id, on(st, i, msg) }
  document.addEventListener('ggdoc:state', e => { let o; try { o = JSON.parse(e.detail); } catch { return; } if (!voiceJob || !o || o.id !== voiceJob.id) return; const f = voiceJob; f.heard = true; if (/done|stop|error/.test(o.st)) voiceJob = null; f.on(o.st, +o.i || 0, str(o.msg, 200)); });
  function speakOut(t, items, tel, on) { const id = uid(), v = { id, on }; const old = voiceJob; voiceJob = v; if (old) old.on('stop', 0, ''); send2('say', { id, name: t.name, path: t.path, tel, items: items.map(m => ({ text: m.text, tone: m.tone })) }); setTimeout(() => { if (voiceJob === v && !v.heard) { voiceJob = null; on('error', 0, 'Đọc Thoại chưa phản hồi. Hãy tải lại trang.'); } }, 2500); }
  function hush() { const v = voiceJob; voiceJob = null; if (v) { send2('stop', {}); v.on('stop', 0, ''); } }
  function playMsg(m) {
    if (playing === m.id) return hush(); const t = byId(tid); if (!t || !m.text) return; if (call) return toast('Đang trong cuộc gọi');
    if (!canSay()) { heard.add(m.id); render('keep'); return toast('Cài thêm Tool Voice Char để nghe được giọng'); }
    speakOut(t, [m], false, (st, i, msg) => { const was = playing; playing = /load|play/.test(st) ? m.id : playing === m.id ? '' : playing; if (msg) toast(msg); if (was !== playing) render('keep'); });
  }
  function pickVoice(t) { if (!canSay()) return toast('Cài thêm Tool Voice Char để chọn giọng'); if (t.path !== path()) return toast(`Hãy mở cuộc chat của ${t.name} trước`); open(false); send2('voice', { name: t.name }); }

  /* ================= Cuộc gọi ================= */
  /* { tid, cid, st: ring | dial | on, by, at, start, mid, lines: [{ me, text }], q: câu chờ nói, bye, mute } */
  let call = null, bellT = 0, bac = null, callIn = null;
  const talking = (t, l) => !!call && call.tid === t.id && call.st !== 'ring' && l.some(m => m.inc && m.from === 'me');
  const lenOf = ms => { const x = Math.max(1, Math.round(ms / 1000)); return `${Math.floor(x / 60)}:${p2(x % 60)}`; };
  /* Chuông: hai nốt nhẹ. Trình duyệt chặn tiếng thì chỉ rung. */
  function bell(on) {
    clearInterval(bellT); bellT = 0; if (!on) { try { navigator.vibrate?.(0); } catch {} return; } if (!load('bell', true)) return;
    const once = () => { try { navigator.vibrate?.([350, 180, 350]); } catch {} try { bac = bac || new (window.AudioContext || window.webkitAudioContext)(); if (bac.state !== 'running') { bac.resume().catch(() => {}); return; } [[0, 660], [.2, 830], [.75, 660], [.95, 830]].forEach(([d, f]) => { const o = bac.createOscillator(), g = bac.createGain(), a = bac.currentTime + d; o.frequency.value = call && call.st === 'dial' ? 425 : f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(call && call.st === 'dial' ? .04 : .1, a + .02); g.gain.exponentialRampToValueAtTime(.0008, a + .18); o.connect(g); g.connect(bac.destination); o.start(a); o.stop(a + .2); }); } catch {} };
    once(); bellT = setInterval(once, 2600);
  }
  const miss = (m, o = {}) => Object.assign(m, { k: 'call', at: Math.min(m.at, Date.now()), shown: true, read: false }, o);
  /* Tới giờ gọi: bạn đang ở đây thì đổ chuông, không thì thành cuộc gọi nhỡ */
  function ringDue(t, now) {
    const l = t.msgs.filter(m => m.k === 'ring' && !m.shown && m.at <= now); if (!l.length) return; const m = l[l.length - 1], live = !call && now - m.at < 6e4;
    const lost = l.filter(x => !live || x !== m).map(x => x.id); edit(t.id, x => x.msgs.forEach(y => { if (lost.includes(y.id)) miss(y); else if (live && y.id === m.id) { y.shown = true; y.read = true; } }));
    if (lost.length) notify(t, [miss({ ...l[0] })]);
    if (live) { hush(); beginCall(t, 'ring', { mid: m.id, open: m.lines || [], tone: m.tone, until: now + (m.rings || 5) * 5000, by: 'char' }); bell(true); if (t.path === path() && load('auto', true) && !getJob()) goFast(); }
  }
  function beginCall(t, st, o) { call = { tid: t.id, cid: uid(), st, at: Date.now(), lines: [], q: [], mute: false, ...o }; host.style.setProperty('--c', t.color); push.hidden = true; float(); fit(); drawCall(true); }
  function connect() { const t = byId(call.tid); bell(false); call.st = 'on'; call.start = Date.now(); edit(t.id, x => (x.oncall = { cid: call.cid, start: call.start, by: call.by })); }
  function answer() {
    const c = call, t = byId(c.tid); connect(); const ln = c.open.map((text, i) => ({ id: uid(), at: Date.now() + i, from: 'char', k: 'voice', dur: `0:${p2(Math.min(59, Math.max(2, Math.round(text.length / 12))))}`, text, tone: c.tone, shown: true, read: true, inc: true, cid: c.cid }));
    edit(t.id, x => { x.msgs = x.msgs.filter(m => m.id !== c.mid); x.msgs.push(...ln); }); drawCall(true); utterAll(ln);
  }
  function dial(id) {
    const t = byId(id); if (!t || call) return; if (t.path !== path()) { ask = 'where'; return render('keep'); }
    if (!load('auto', true)) return toast('Bật "Gửi luôn, không cần bấm Run" trong phần thông tin của char để gọi điện');
    if (getJob() || writing()) return toast(`Đợi ${t.name} trả lời xong đã nhé`);
    hush(); beginCall(t, 'dial', { by: 'me' }); if (!sayMe('gọi điện tới', 'dial')) { call = null; callEl.hidden = true; return; } bell(true); drawCall();
  }
  function sayMe(text, k) {
    const c = call, t = byId(c.tid), m = { id: uid(), at: Date.now(), from: 'me', st: 'wait', shown: true, read: true, text, inc: true, cid: c.cid, ...(k ? { k } : {}) }, busy = getJob() || writing();
    if (!busy && !queue({ ...t, msgs: [...t.msgs, m] })) return false; edit(t.id, x => x.msgs.push(m)); return true;
  }
  function callAnswer(t, o, plainL) {
    const c = call; if (t.prof) edit(t.id, y => { y.sent = sentKey(y); });
    if (!c || c.tid !== t.id || c.st === 'ring') return;            // bạn đã cúp máy trước khi char kịp nói
    let l = (plainL || arr(o.messages).map(m => fromJson(m))).filter(m => m && m.text && (!m.k || m.k === 'voice') && !META.test(m.text)).slice(0, 6); if (o.should_send === false) l = [];
    if (c.st === 'dial') { if (!l.length) { const why = REASON[o.gate_reason]; edit(t.id, x => { x.msgs = x.msgs.filter(m => m.cid !== c.cid); x.msgs.push({ id: uid(), at: Date.now(), from: 'char', k: 'call', none: true, shown: true, read: true, used: true }); }); bell(false); call = null; callEl.hidden = true; toast(`${t.name} không bắt máy${why ? ', ' + why : ''}`); view = 'chat'; tid = t.id; if (isOpen()) render(true); else open(true); return; } connect(); }
    c.bye = o.hang_up === true; const ln = l.map((m, i) => ({ id: uid(), at: Date.now() + i, from: 'char', k: 'voice', dur: `0:${p2(Math.min(59, Math.max(2, Math.round(m.text.length / 12))))}`, text: m.text, tone: m.tone || '', shown: true, read: true, used: true, inc: true, cid: c.cid }));
    edit(t.id, x => x.msgs.push(...ln)); drawCall(); utterAll(ln);
  }
  /* Nói lần lượt. Không có Đọc Thoại hoặc đang tắt tiếng thì hiện chữ theo nhịp nói. */
  function utterAll(ln) {
    const c = call; if (!c) return; if (c.talk) { c.q.push(...ln); return; } if (!ln.length) { if (c.bye) hangUp('char'); return; }
    c.talk = true; let shownN = 0; const t = byId(c.tid), show = i => { while (shownN <= i && shownN < ln.length) c.lines.push({ text: ln[shownN++].text }); drawCall(); };
    const over = () => { if (call !== c || !c.talk) return; c.talk = false; show(ln.length - 1); const q = c.q.splice(0); if (q.length) return utterAll(q); if (c.bye) setTimeout(() => { if (call === c) hangUp('char'); }, 900); drawCall(); };
    const byText = () => { const step = () => { if (call !== c || !c.talk) return; if (shownN >= ln.length) return over(); show(shownN); setTimeout(step, Math.min(6000, 1100 + ln[shownN - 1].text.length * 65)); }; step(); };
    if (!canSay() || c.mute) return byText(); drawCall();
    speakOut(t, ln, true, (st, i, msg) => { if (call !== c) return; if (msg) toast(msg); if (st === 'play') show(i); else if (st === 'error') byText(); else if (st === 'done' || st === 'stop') over(); });
  }
  function hangUp(who) {
    const c = call; if (!c) return; const t = byId(c.tid), now = Date.now(); bell(false); call = null; hush(); callEl.hidden = true; const j = getJob(); if (j && j.call && phase !== 'run') { unfill(j); setJob(null); }
    if (t) edit(t.id, x => {
      delete x.oncall; if (c.st === 'ring') { const m = x.msgs.find(y => y.id === c.mid); if (m) miss(m, { at: now, no: who === 'me', read: who === 'me' }); return; }
      if (c.st === 'dial') { x.msgs = x.msgs.filter(m => m.cid !== c.cid); return; }
      x.msgs.forEach(m => { if (m.cid === c.cid && m.st === 'wait') m.st = 'sent'; }); x.msgs.push({ id: uid(), at: now, from: 'char', k: 'call', len: lenOf(now - c.start), cid: c.cid, shown: true, read: true });
    });
    if (c.st === 'on' && t) { view = 'chat'; tid = t.id; if (isOpen()) render(true); else open(true); } else { drawBadge(); render('keep'); if (c.st === 'ring' && who !== 'me' && t) notify(t, [{ k: 'call', at: now }]); }
    if (who === 'char') toast(`${t.name} đã cúp máy`);
  }
  function drawCall(fresh) {
    const c = call; if (!c) { callEl.hidden = true; return; } const t = byId(c.tid); if (!t) { call = null; return; }
    if (fresh) {
      const b = (cls, ic, n, f) => h('button', { class: cls, onclick: f }, h('i', {}, ico(ic, 26)), n), stt = h('p', { class: 'stt', role: 'status' }), cap = h('div', { class: 'cap', 'aria-live': 'polite' }), far = t.path !== path() || !load('auto', true);
      const ta = h('textarea', { rows: 1, placeholder: far ? `Mở cuộc chat của ${t.name} để nói tiếp` : 'Gõ lời bạn nói', 'aria-label': 'Lời bạn nói', disabled: far, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); go1(); } } }), go1 = () => { const x = ta.value.trim(); if (!x || !call || call.st !== 'on') return; if (!sayMe(x)) return; call.lines.push({ me: true, text: x }); ta.value = ''; drawCall(); };
      callIn = { stt, cap, n: 0, st: c.st }; callEl.replaceChildren(...[h('div', { class: 'face' }, av(t, 'xl')), h('h2', {}, t.name), stt, cap,
        c.st === 'on' && h('div', { class: 'bar' }, ta, h('button', { class: 'go', 'aria-label': 'Nói', disabled: far, onclick: go1 }, ico('send', 22, 2.4))),
        h('div', { class: 'ctl' }, c.st === 'ring' ? [b('no', 'phone', 'Từ chối', () => hangUp('me')), b('yes', 'phone', 'Nghe', answer)] : [c.st === 'on' && canSay() && b('snd', c.mute ? 'mute' : 'vol', c.mute ? 'Bật tiếng' : 'Tắt tiếng', () => { c.mute = !c.mute; if (c.mute) hush(); drawCall(true); }), b('no', 'phone', 'Kết thúc', () => hangUp('me'))])].filter(Boolean)); callEl.hidden = false;
    }
    if (callIn.st !== c.st) return drawCall(true);
    callEl.dataset.s = c.st; callEl.classList.toggle('spk', !!c.talk && c.st === 'on'); const wait = getJob()?.call || t.msgs.some(m => m.inc && m.st === 'wait');
    const s = warn && c.st !== 'ring' ? warn : c.st === 'ring' ? 'Đang gọi cho bạn' : c.st === 'dial' ? 'Đang gọi…' : lenOf(Date.now() - c.start) + (c.talk ? '' : wait ? `, ${t.name} đang nghe` : ''); if (callIn.stt.textContent !== s) callIn.stt.textContent = s;
    const add = c.lines.slice(callIn.n); callIn.n = c.lines.length; for (const x of add) { const m = !x.me && x.text.match(/^(.*?)\s*[（(]([^（()）]*)[）)]\s*$/), y = (m && m[1] ? m[1] : x.text).replace(/\[[^\]]*\]\s*/g, ''); callIn.cap.append(h('p', { class: x.me ? 'u' : 'c' }, y, m && m[1] && h('small', {}, m[2]))); } if (add.length) callIn.cap.scrollTop = callIn.cap.scrollHeight;
    if (bad && c.st !== 'ring' && !callEl.querySelector('.rt')) callIn.stt.after(h('button', { class: 'btn rt', onclick: e => { e.currentTarget.remove(); again(); } }, 'Thử lại')); else if (!bad) callEl.querySelector('.rt')?.remove();
  }
  function callTick() {
    const c = call; if (!c) return; if (!byId(c.tid)) { bell(false); call = null; callEl.hidden = true; return; }
    if (c.st === 'ring' && Date.now() > c.until) return hangUp('');
    if (c.st === 'dial' && !getJob()) return hangUp(''); drawCall();
  }
  /* Trang bị tải lại giữa cuộc gọi: chốt lại thành một cuộc gọi đã xong hoặc gọi nhỡ */
  for (const { id, oncall, msgs } of threads()) if (oncall || msgs.some(m => m.k === 'ring' && m.shown)) edit(id, x => { const o = x.oncall; delete x.oncall; x.msgs.forEach(m => { if (m.k === 'ring' && m.shown) miss(m); }); if (o) { const l = x.msgs.filter(m => m.cid === o.cid), z = l.length ? l[l.length - 1].at : o.start; x.msgs.push({ id: uid(), at: z + 1, from: 'char', k: 'call', len: lenOf(z - o.start), cid: o.cid, shown: true, read: true }); } });

  /* ================= Giữ chỗ đang đọc trong truyện =================
     Lúc nhắn riêng, AI Studio cuộn xuống lượt mới (đang được che) và gỡ chữ của các lượt ở xa, nên thoát ra có thể thấy trang trống.
     Mở khung thì nhớ chỗ đang đọc, đóng khung thì đưa về đúng chỗ và đợi tới khi thấy chữ. */
  let spot = null, eyeTill = Date.now() + 2e4, eyeN = 0, eyeBack = false;
  const tales = () => turnEls().filter(t => !t.hasAttribute('data-ggmsg'));
  function scroller() { for (let e = turnEls()[0]?.parentElement; e && e !== document.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll|overlay/.test(getComputedStyle(e).overflowY)) return e; return document.scrollingElement; }
  function band() { const e = scroller(), a = e === document.scrollingElement ? { top: 0, bottom: innerHeight } : e.getBoundingClientRect(), c = composer(), y = c ? c.getBoundingClientRect().top : innerHeight; return [Math.max(0, a.top), Math.min(innerHeight, a.bottom, y > innerHeight * .4 ? y : innerHeight)]; }
  const inBand = (t, [a, b]) => { const q = t.getBoundingClientRect(); return q.height > 0 && Math.min(q.bottom, b) - Math.max(q.top, a) > 24; };
  function keepView() { const b = band(), t = tales().find(x => inBand(x, b) && textOf(x)); spot = t ? { el: t, id: t.id, top: t.getBoundingClientRect().top, path: path() } : spot && spot.path === path() ? spot : null; }
  function backView() { eyeTill = Date.now() + 2e4; eyeN = 0; eyeBack = true; setTimeout(lookAgain, 80); }
  function lookAgain() {
    if (isOpen() || call || swapping || document.hidden || Date.now() > eyeTill || eyeN > 9 || writing() || !document.querySelector('ms-chat-turn[data-ggmsg]') || document.documentElement.hasAttribute('data-ggmsg-show')) return;
    const l = tales(); if (!l.length) return; const b = band(), ok = l.some(t => inBand(t, b) && textOf(t)); if (ok && !eyeBack) return;
    const e = scroller(), at = spot && spot.path === path() && (spot.el.isConnected ? spot.el : spot.id && document.getElementById(spot.id)), t = at && l.includes(at) && eyeN < 4 ? at : l[l.length - 1], q = t.getBoundingClientRect();
    /* Về chỗ cũ; không có chỗ cũ thì cho cuối đoạn truyện nằm ngay trên ô nhập */
    e.scrollTop += t === at ? q.top - spot.top : q.height > b[1] - b[0] ? q.bottom - b[1] + 12 : q.top - b[0] - 12; eyeBack = false; eyeN++;
    if (eyeN > 1) { e.scrollTop -= 30 * eyeN; window.dispatchEvent(new Event('resize')); } e.dispatchEvent(new Event('scroll', { bubbles: true })); setTimeout(lookAgain, 350);
  }
  /* Bạn tự cuộn thì tool thôi không chỉnh nữa */
  for (const n of ['wheel', 'touchmove']) document.addEventListener(n, x => { if (x.isTrusted && !x.composedPath().includes(host)) { eyeTill = 0; eyeBack = false; } }, { passive: true, capture: true });

  /* ================= Nhịp chạy ================= */
  /* Ngoài trang chỉ để lại một dòng "Đang chat". Các lượt cũ ẩn hẳn. Chỉ ẩn bằng CSS, chat không bị sửa hay xóa. */
  function cover() {
    let after = ''; const list = [];
    const set = (t, k, v) => { if (v === null) { if (t.hasAttribute(k)) t.removeAttribute(k); } else if (t.getAttribute(k) !== v) t.setAttribute(k, v); };
    for (const t of turnEls()) {
      const c = t.textContent, u = isUser(t);
      /* Trang có thể tạm gỡ chữ của lượt ở xa: khi đó tin theo dấu đã ghi trước */
      if (!c.trim()) { const k = t.getAttribute('data-ggkind') || ''; if (u) after = k; if (k) list.push([t, k]); continue; }
      if (u) {
        after = c.includes(MARK) ? 'plan' : c.includes(RMARK) && c.includes('khối mã') ? 'reply' : '';
      }
      const k = after || (!u && /\d{4}-\d\d-\d\d \d\d:\d\d \|/.test(c) ? 'plan' : '');
      set(t, 'data-ggkind', k || null); if (k) list.push([t, k]); else { set(t, 'data-ggmsg', null); set(t, 'data-ggold', null); }
    }
    list.forEach(([t], i) => { const last = i === list.length - 1; set(t, 'data-ggold', last ? null : ''); set(t, 'data-ggmsg', last ? 'Đang chat' : ''); });
    const j = getJob(), e = composer(), on = !!(e && j && j.text && j.path === path() && e.value && bare(e.value) === bare(j.text)); if (e) set(e, 'data-ggbox', on ? '' : null);
  }
  /* Chạm vào dòng đó để mở khung nhắn tin */
  document.addEventListener('click', e => { const t = e.isTrusted && e.target.closest && e.target.closest('ms-chat-turn[data-ggmsg]'), o = t && here(); if (!o || document.documentElement.hasAttribute('data-ggmsg-show')) return; e.preventDefault(); e.stopPropagation(); view = 'chat'; tid = o.id; open(true); }, true);
  /* Câu báo lỗi của AI Studio, không phải tin của char */
  const FAIL = /^\W*(error\b\W*)?((an?|the|this|your|une?|le|votre|mô hình|một) )?((internal|unknown|unexpected|network) error|model (isn.?t|is not|is) (available|overloaded|currently)|account must|service is|failed to|something went wrong|you.?ve reached|you.?re offline|too many requests|rate limit|quota|resource.?exhausted|permission denied|prohibited content|(input|content) (was |is )?blocked|user has exceeded|(input )?token count|đã xảy ra lỗi|lỗi (nội bộ|mạng|kết nối)|mất kết nối|quyền truy cập bị từ chối|tài khoản (của bạn )?(phải|cần)|(mô hình )?(hiện )?(không (có sẵn|khả dụng)|đang quá tải)|nội dung bị (chặn|cấm)|số (lượng )?(token|mã thông báo)|autorisation refusée|modèle (n.est|est|indisponible)|erreur|contenu (interdit|bloqué)|compte doit|nombre de)/i;
  const bareErr = x => x.replace(/^\s*(model|mô hình|modèle)?\s*[•·|]?\s*\d{1,2}[:h]\d{2}(\s*[AP]\.?M\.?)?\s*/i, '').replace(/^[•·\s]*\d+ words\s*[•·]\s*\d+ chars\s*/i, '').replace(/^\s*(error_outline|error|warning|report|info)\s*(?=\p{Lu})/u, '').trim();
  const FTEXT = { verify: 'Google cần xác minh tài khoản của bạn', block: 'Google chặn nội dung lượt này', long: 'Cuộc chat này đã quá dài với model', rate: 'Google báo hết lượt dùng model này', perm: 'Google từ chối quyền. Thường do tài khoản cần xác minh', busy: 'Model của Google đang quá tải', net: 'Mất kết nối', internal: 'AI Studio lỗi nội bộ' };
  const TEST = [
    ['verify', /must be verified|verify your account|verification.{0,20}required|(phải|cần) (được )?xác minh|doit être (validé|vérifié)/i],
    ['block', /prohibited content|content (was |is |has been )?blocked|input blocked|blocked (by|due to) (safety|our)|nội dung bị (chặn|cấm)|contenu (interdit|bloqué)/i],
    ['long', /token (count|limit)|exceeds? the (maximum|limit)|(input|context|prompt).{0,20}too (long|large)|(token|mã thông báo).{0,40}(vượt|tối đa)|nombre (maximal )?de (jetons|tokens)/i],
    ['rate', /rate limit|quota|\b429\b|resource.?exhausted|too many requests|reached your .{0,20}limit|hết (hạn mức|lượt)|(đạt|vượt).{0,20}(giới hạn|hạn mức)|limite de (débit|fréquence)/i],
    ['perm', /permission denied|\b403\b|not authorized|don.t have (access|permission)|unauthenticated|(quyền truy cập )?bị từ chối|autorisation refusée/i],
    ['busy', /isn.?t available|is not available|overloaded|unavailable|\b503\b|try again later|quá tải|(mô hình|model|dịch vụ).{0,20}không (có sẵn|khả dụng|dùng được)|n.est pas disponible|indisponible|surchargé/i],
    ['net', /network error|failed to fetch|you.re offline|connection (lost|error|failed)|mất kết nối|lỗi (mạng|kết nối)|erreur réseau/i],
    ['internal', /internal error|something went wrong|failed to (generate|count)|unknown error|unexpected error|error has occur+ed|đã xảy ra lỗi|lỗi nội bộ|\b500\b|erreur (interne|inconnue)|une erreur/i]];
  let badKind = '';
  const failText = x => {
    x = bareErr(x); const y = x.length < 400 && FAIL.test(x) ? x : [...document.querySelectorAll('mat-snack-bar-container,.mat-mdc-snack-bar-container,simple-snack-bar')].filter(e => e.getClientRects().length && !e.closest('[data-lmp]')).map(e => e.textContent.trim()).find(z => FAIL.test(z));
    if (!y) return ''; const k = TEST.find(([, q]) => q.test(y)); badKind = k ? k[0] : 'internal'; return FTEXT[badKind];
  };
  const RERUN = /re-?run|regenerate|retry|try again|tạo lại|chạy lại|thử lại/i, bname = b => `${b.getAttribute('aria-label') || ''} ${b.getAttribute('mattooltip') || ''} ${b.textContent}`;
  async function rerunTurn() {
    for (const t of turnEls().slice(-3).reverse()) {
      for (const y of ['pointerover', 'mouseover', 'mouseenter', 'mousemove']) t.dispatchEvent(new MouseEvent(y, { bubbles: true })); await new Promise(r => setTimeout(r, 140));
      const b = t.querySelector('button.rerun-button') || [...t.querySelectorAll('button')].find(x => !x.disabled && !x.closest('[data-lmp],ms-text-chunk,ms-code-block,ms-thought-chunk') && RERUN.test(bname(x))); if (b) { b.click(); return true; }
    }
    return false;
  }
  const again = async () => { warn = ''; bad = ''; same = 0; lastRaw = ''; render(true); if (!(await rerunTurn())) toast('Không thấy nút chạy lại. Hãy đóng khung này rồi bấm Rerun trong AI Studio.'); };
  let bad = '';
  let same = 0, lastRaw = '', redoAt = 0;
  function watch() {
    const j = getJob(); if (!j) { phase = ''; typing = false; return; }
    const t = byId(j.tid); if (!t) return setJob(null);
    if (Date.now() - j.ts > 864e5) return stop();
    if (j.path !== path()) {
      /* Chat mới được lưu thì địa chỉ đổi từ new_chat sang địa chỉ thật */
      if (realPath(j.path) || !realPath(path()) || !turnEls().some(e => e.textContent.includes(j.kind === 'plan' ? MARK : RMARK))) return;
      edit(t.id, x => (x.path = path())); return setJob({ ...j, path: path() });
    }
    const all = turnEls(), key = bare(j.kind === 'plan' ? MARK : j.key || RMARK); let at = -1;
    all.forEach((e, i) => { if (i >= j.n && isUser(e) && bare(e.textContent).includes(key)) at = i; });
    if (j.redo) { redoAt = redoAt || Date.now(); if (at < 0 && Date.now() - redoAt > 2e4) { setJob(null); redoAt = 0; toast('Không thấy câu trả lời trong cuộc chat này'); return; } }
    if (at < 0) { phase = ''; typing = false; return; }
    if (phase !== 'run') {
      phase = 'run'; if (!j.seenAt) setJob({ ...j, seenAt: Date.now() }); same = 0; lastRaw = ''; warn = '';
      if (j.kind !== 'plan') edit(t.id, x => x.msgs.forEach(m => { if ((j.ids || []).includes(m.id)) { m.used = true; if (m.st === 'wait') { m.st = 'sent'; } } m.reNew = false; }));
      if (j.kind === 'reply') edit(t.id, x => { x.gate = ''; x.odd = ''; });
      if (j.kind !== 'plan') edit(t.id, x => { const n = x.msgs.length; x.msgs = x.msgs.filter(m => m.shown || m.keep || m.live); x.ghost = x.msgs.length < n; if (j.kind === 'reply') x.sent = sentKey(x); });
      if (j.kind === 'reply' && !j.redo) edit(t.id, x => (x.turns = (x.turns || 0) + 1));
      if (j.kind === 'story') { setJob(null); phase = ''; return drawPill(); }
      if (j.kind === 'reply') { typing = true; view = 'chat'; tid = t.id; if (!isOpen()) open(true); else render(true); }
    }
    const x = all.slice(at + 1).filter(e => !isUser(e)).map(textOf).filter(Boolean).pop() || '';
    if (x !== lastRaw || (writing() && !(j.kind === 'reply' && parseObj(x)))) { lastRaw = x; same = 0; warn = ''; bad = ''; return; }
    /* Giữ yên lượt này: chạy lại xong là tool đọc tiếp được */
    const fl = failText(x); if (fl) { if (same < 2) same++; else { bad = fl; warn = fl; typing = false; } return; }
    /* Có dòng HẾT là chắc chắn viết xong. Chưa có thì đợi lâu hơn, nhất là khi chưa thấy đúng mẫu, để không lấy nhầm chữ lúc AI đang nghĩ. */
    const obj = parseObj(x), done = !!obj || /(^|\s)HẾT(\s|$)/.test(x.normalize('NFC')), form = /"messages"|PHONG CÁCH\s*\||(^|\s)\d{1,3}\s*(s|giây)?\s*\||\d{4}-\d\d-\d\d/.test(x.normalize('NFC'));
    same++; if (!x && same % 5 === 0 && all.length) all[all.length - 1].scrollIntoView({ block: 'end' });
    if (same < (done ? 1 : form ? 6 : x ? 14 : 80)) return;
    const now = Date.now();
    if (j.kind === 'plan') {
      const l = vet(obj && obj.char_profile && !t.prof ? { ...t, prof: mix(t, obj.char_profile) } : t, settle(obj ? arr(obj.messages).map(m => { const o = fromJson(m), d = str(m && m.at, 20).match(/^(\d{4})-(\d\d?)-(\d\d?)[ T]+(\d\d?):(\d\d)/); return o && d && { ...o, at: new Date(+d[1], d[2] - 1, +d[3], +d[4], +d[5]).getTime() }; }).filter(Boolean) : parsePlan(x).map(m => ({ at: m.at, ...kind(m.text) })), j.ts, now)).l;
      if (!l.length) { warn = 'Chưa đọc được tin nào. Bấm chạy lại câu trả lời trong AI Studio nhé'; return; }
      const st = obj ? str((obj.char_profile || {}).texting_summary, 600) : styleOf(x); edit(t.id, y => { if (st && !y.style) y.style = st; if (obj && obj.char_profile && !y.prof) y.prof = mix(y, obj.char_profile); y.msgs = y.msgs.filter(m => m.shown || m.keep); y.msgs.push({ id: uid(), at: now, from: 'sys', shown: true, read: true, text: `${t.name} sẽ tự nhắn cho bạn. Bạn cứ đi đi, lúc nào mở lại AI Studio thì xem.` }, ...l.map(m => ({ ...m, id: uid(), from: 'char' }))); });
      toast(`${t.name} đã soạn xong, tới giờ sẽ nhắn cho bạn`);
    } else {
      if (j.call) { const l = obj ? null : parseReply(x, t.name); if (obj || l.length) { callAnswer(t, obj || {}, l); setJob(null); phase = ''; warn = ''; redoAt = 0; typing = false; return; } }
      if (obj) { takeJson(t, j, obj, now); setJob(null); phase = ''; warn = ''; redoAt = 0; return; }
      const l = parseReply(x, t.name), st = styleOf(x);
      if (!l.length) { warn = 'Chưa thấy câu trả lời. Bấm chạy lại trong AI Studio nhé'; typing = false; return render('keep'); }
      /* Tin sau chỉ tới khi tin trước đã tới và char đã kịp gõ xong. Thời gian AI viết được trừ vào lần chờ đầu. */
      let at = now; const spent = Math.min(20, (now - (j.seenAt || now)) / 1000);
      edit(t.id, y => { y.lost = true; if (st && !y.style) y.style = st; y.msgs.forEach(m => { if (m.from === 'me' && m.st === 'sent') m.seen = true; }); y.msgs.push(...l.map(({ s, ...m }, i) => { at += Math.max(m.k === 'react' ? 500 : typeMs(m), (s - (i ? 0 : spent)) * 1000); return { id: uid(), at, ...m, from: 'char', used: true, live: true }; })); });
    }
    setJob(null); phase = ''; warn = ''; redoAt = 0;
  }
  /* Có việc thì nhìn trang dày hơn, để không mất gần một giây mỗi bước */
  function quick() {
    const j = getJob(); if (!j || document.hidden || j.path !== path()) return; if (phase !== 'run') { autoRun(); if (!j.pressed) return; watch(); return; } if (j.kind !== 'reply') return;
    const l = turnEls().slice(-1)[0]; if (l && !isUser(l) && l.textContent.includes('}') && parseObj(textOf(l))) { watch(); if (getJob()) watch(); if (!getJob()) tick(); }
  }
  /* Kiểu nhanh: bớt thời gian giả vờ gõ, vẫn giữ nhịp tin trước tin sau */
  const pace = x => (speed() === 'off' ? x : x * .4);
  function takeJson(t, j, o, now) {
    const prof = t.prof || (o.char_profile ? mix(t, o.char_profile) : null), who = { ...t, prof }, no = o.should_send === false, conv = l => arr(l).map(m => fromJson(m, j.qm)).filter(Boolean).slice(0, 6);
    const v = no ? { l: [], odd: '' } : vet(who, conv(o.messages)), failed = !no && ((o.ooc_self_check || {}).passed === false || v.block || !v.l.length);
    let gate = no ? oneOf(o.gate_reason, [...Object.keys(REASON), 'ooc_blocked'], 'cooldown') : failed ? 'ooc_blocked' : '', at = now; const spent = Math.min(30, (now - (j.seenAt || now)) / 1000), out = [];
    if (!failed) v.l.forEach(({ gap, t: _, act, ...m }, i) => { at += i ? pace(Math.max(typeMs(m) * .7, gap)) : speed() === 'off' ? Math.max(typeMs(m), (Math.min(60, +o.delivery_delay_sec || 0) - spent) * 1000) : Math.max(300, (Math.min(1.5, +o.delivery_delay_sec || 0) - spent) * 1000); out.push({ id: uid(), at, ...m, from: 'char', used: true, live: true }); });
    /* Tin char tự nhắn nếu bạn im lặng. Bạn nhắn trước thì các tin này tự bỏ. */
    if (gate !== 'ooc_blocked' && (no || !prof || prof.proactive !== 'none')) arr(o.followups).slice(0, 2).forEach((f, g) => { let a = at + Math.min(4320, Math.max(1, +(f || {}).after_minutes || 60)) * 6e4; for (const { gap, t: _, act, ...m } of vet(who, conv(f && f.messages)).l.slice(0, 2)) { out.push({ id: uid(), at: a, ...m, from: 'char', cond: true, g }); a += 4000 + gap; } });
    edit(t.id, y => {
      y.lost = false; const first = !y.prof; if (prof && !y.prof) y.prof = prof; const st = str((o.char_profile || {}).texting_summary, 600); if (st && !y.style) y.style = st; if (first && y.prof) y.sent = sentKey(y);
      y.gate = gate; y.odd = gate === 'ooc_blocked' ? `${v.block || str((o.ooc_self_check || {}).notes, 120) || 'AI tự thấy chưa đúng vai'}` : v.odd || '';
      if (gate !== 'sleeping') y.msgs.forEach(m => { if (m.from === 'me' && m.st === 'sent') m.seen = true; }); y.msgs = y.msgs.filter(m => m.shown || m.keep || m.live); y.msgs.push(...out);
    });
  }
  /* Tool canh lịch bận, giới hạn tin chưa đọc và không xả cả chuỗi khi bạn vắng lâu */
  function gateDue(t, now) {
    const due = t.msgs.filter(m => !m.shown && m.at <= now && !m.live && !m.keep); if (!due.length) return;
    const drop = new Set(), move = new Map();
    for (const m of due) { const b = busyAt(t, m.at); if (!b) continue; if (m.cond) move.set(m.id, b.end + 12e4 + (m.at % 6e4)); else drop.add(m.id); }
    const cap = t.cap === undefined ? 3 : t.cap;
    if (cap) { const l = due.filter(m => !drop.has(m.id) && !(move.get(m.id) > now) && m.k !== 'react').sort((a, b) => a.at - b.at), room = Math.max(0, cap - unread(t)), late = l.length && now - l[0].at > 6e5, n = Math.min(room, late ? 2 : room); l.slice(0, Math.max(0, l.length - n)).forEach(m => drop.add(m.id)); }
    if (drop.size || move.size) edit(t.id, x => { x.msgs = x.msgs.filter(m => !drop.has(m.id)); x.msgs.forEach(m => { if (move.has(m.id)) m.at = move.get(m.id); }); });
  }
  function deliver() {
    if (document.hidden) return;
    const now = Date.now();
    for (const { id } of threads()) {
      gateDue(byId(id), now); ringDue(byId(id), now); const t = byId(id), due = t.msgs.filter(m => !m.shown && m.at <= now); if (!due.length) continue;
      const ids = due.map(m => m.id), here = isOpen() && view === 'chat' && tid === t.id;
      edit(t.id, x => x.msgs.forEach(m => {
        if (!ids.includes(m.id)) return; m.shown = true; if (here && now - m.at < 5000) m.saw = true;
        if (m.k === 'react') { m.read = true; const y = x.msgs.filter(z => z.from === 'me' && z.st !== 'wait').pop(); if (y) y.re = m.text; } else x.gate = '';
      }));
      const real = due.filter(m => m.k !== 'react'); if (!here && real.length) notify(t, real);
    }
    /* Đang mở khung chat thì hiện "đang nhập" vài giây trước khi tin tới */
    const t = isOpen() && view === 'chat' && byId(tid), j = getJob();
    typing = !!t && ((phase === 'run' && !!j && j.tid === tid && j.kind === 'reply' && !warn) || t.msgs.some(m => !m.shown && m.k !== 'react' && m.k !== 'photo' && m.k !== 'call' && m.k !== 'ring' && m.at - now < typeMs(m)));
  }
  function resume() {
    const g = load('goto', null); if (!g) return; const t = byId(g.tid);
    if (!t || Date.now() - g.ts > 3e5) return save('goto', null);
    if (t.path !== path() || !composer() || !turnEls().length) return;
    save('goto', null); if (g.plan) { plan = g.plan; tid = t.id; view = 'plan'; return open(true); } drafts[t.id] = g.text; tid = t.id; view = 'chat'; open(true); reply(t.id);
  }
  /* Tin bạn nhắn thêm lúc char đang trả lời: đợi char nhắn xong rồi gửi tiếp */
  function flush() { if (getJob() || document.hidden || writing()) return; const t = threads().find(x => x.path === path() && x.msgs.some(m => m.st === 'wait') && !x.msgs.some(m => m.live && !m.shown)); if (t && queue(t, true)) { sig = ''; drawPill(); } }
  function tick() {
    try { resume(); cover(); autoRun(); watch(); deliver(); flush(); drawBadge(); drawPill(); callTick(); noteTheme(); restTick(); lookAgain(); } catch (e) { console.warn('[Char nhắn trước]', e); }
    const l = threads(), t = l.find(x => x.id === tid), s = view === 'list' ? JSON.stringify(l.map(x => [x.id, x.msgs.filter(m => m.shown).length, unread(x)])) : view === 'chat' && t ? JSON.stringify([t.id, typing, warn, phase, (getJob() || {}).stuck, t.gate, t.odd, playing, openTalk, t.msgs.filter(m => m.shown).map(m => m.id + (m.k || '') + (m.st || '') + (m.seen || '') + (m.re || '') + recalled(m))]) : view;
    if (isOpen() && s !== sig) {
      /* Giữ con trỏ và chữ đang gõ khi có tin mới */
      const a = shadow.activeElement, on = a && a.tagName === 'TEXTAREA' && view === 'chat', c = on && [a.selectionStart, a.selectionEnd], b = app.querySelector('.body'), low = !b || b.scrollHeight - b.scrollTop - b.clientHeight < 90, y = b && b.scrollTop;
      if (view === 'chat' || view === 'list') { render(low ? true : 'keep'); if (!low) app.querySelector('.body').scrollTop = y; }
      if (on) { const n = app.querySelector('.bar textarea'); if (n) { n.focus({ preventScroll: true }); n.setSelectionRange(...c); } }
    }
    sig = s; if (!host.isConnected) float();
    const [r, g, bl] = (getComputedStyle(document.body).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number); host.toggleAttribute('data-dark', .299 * r + .587 * g + .114 * bl > 140);
  }
  /* Che ngay khi trang vẽ ra, để không lộ tin sắp tới */
  let cv = 0; new MutationObserver(() => { if (!cv) cv = setTimeout(() => { cv = 0; cover(); }, 60); }).observe(document.body, { childList: true, subtree: true });

  /* Bàn phím ảo: thu ứng dụng vừa phần còn nhìn thấy */
  function fit() { const v = window.visualViewport; if (v && narrow()) { callEl.style.height = v.height + 'px'; callEl.style.top = v.offsetTop + 'px'; } else callEl.style.height = callEl.style.top = ''; if (!v || !narrow()) { app.style.height = app.style.top = ''; return; } app.style.height = v.height + 'px'; app.style.top = v.offsetTop + 'px'; const b = app.querySelector('.msgs') && app.querySelector('.body'); if (b && shadow.activeElement) b.scrollTop = b.scrollHeight; }
  if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  /* Gõ trong ứng dụng thì phím tắt của trang không chạy theo */
  for (const e of ['keydown', 'keyup', 'keypress', 'paste']) callEl.addEventListener(e, x => x.stopPropagation());
  for (const e of ['keydown', 'keyup', 'keypress', 'paste']) app.addEventListener(e, x => { if (x.type === 'keydown' && x.key === 'Escape') open(false); x.stopPropagation(); });

  const put = p => { fab.style.right = Math.min(Math.max(4, p.r), innerWidth - 52) + 'px'; fab.style.bottom = Math.min(Math.max(4, p.b), innerHeight - 52) + 'px'; };
  const fp = load('fab', null); if (fp) put(fp);
  let drag = null;
  fab.addEventListener('pointerdown', e => { const r = fab.getBoundingClientRect(); drag = { x: e.clientX, y: e.clientY, r: innerWidth - r.right, b: innerHeight - r.bottom, on: false }; fab.setPointerCapture(e.pointerId); });
  fab.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) < 8) return; drag.on = true; put({ r: drag.r - dx, b: drag.b - dy }); });
  fab.addEventListener('pointerup', () => { if (drag && drag.on) { save('fab', { r: parseFloat(fab.style.right), b: parseFloat(fab.style.bottom) }); setTimeout(() => (drag = null), 50); } else drag = null; });
  fab.addEventListener('pointercancel', () => (drag = null));
  fab.addEventListener('click', () => { if (drag && drag.on) return; const u = threads().filter(unread); if (u.length === 1) { view = 'chat'; tid = u[0].id; } open(true); });

  /* Bản trước lưu nhầm chữ "Thinking…" thành tin của char: bỏ đi rồi đọc lại câu trả lời thật */
  if (!load('fix130', false)) {
    const l = threads(); let again = null;
    for (const t of l) { const n = t.msgs.length; t.msgs = t.msgs.filter(m => !(m.from === 'char' && THINK.test(m.text || ''))); if (t.msgs.length < n) again = t; t.name = nice(t.name); }
    save('threads', l); save('fix130', true); if (again) { const m = again.msgs.filter(x => x.from === 'me' && x.st === 'sent').pop(); if (m) setJob({ id: uid(), kind: 'reply', redo: true, tid: again.id, text: '', key: m.text, ids: [], ts: Date.now(), n: 0, path: again.path }); }
  }
  noteChats(); setInterval(() => { if (!document.hidden) noteChats(); }, 4000);
  tick(); setInterval(tick, 900); setInterval(() => { try { quick(); } catch (e) { console.warn('[Char nhắn trước]', e); } }, 250); document.addEventListener('visibilitychange', tick);
};
/* Extension phải nạp dữ liệu trước, vì chrome.storage đọc bất đồng bộ */
if (typeof GM_getValue !== 'function' && typeof chrome === 'object' && chrome && chrome.storage && chrome.storage.local) chrome.storage.local.get(null).then(all => {
  const pre = {}; for (const k in all) if (k.startsWith('ggmsg:')) pre[k.slice(6)] = all[k];
  chrome.storage.onChanged.addListener((c, a) => { if (a === 'local') for (const k in c) if (k.startsWith('ggmsg:')) pre[k.slice(6)] = c[k].newValue; });
  main(pre);
}); else main(null);
})();

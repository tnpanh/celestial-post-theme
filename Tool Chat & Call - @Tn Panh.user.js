// ==UserScript==
// @name         Tool Chat & Call - @Tn Panh
// @author       Tn Panh
// @namespace    ggpt
// @version      3.5.0
// @description  Nhắn tin, gọi điện với char, char cũng tự nhắn cho bạn. Giao diện như ứng dụng nhắn tin, gọi điện và ghi âm nghe được khi có Tool Voice Char. Chạy trên Google AI Studio, không cần API
// @match        https://aistudio.google.com/*
// @grant        GM_getValue
// @grant        GM_setValue
// @updateURL    https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/Tool%20Chat%20%26%20Call%20-%20%40Tn%20Panh.user.js
// @downloadURL  https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/Tool%20Chat%20%26%20Call%20-%20%40Tn%20Panh.user.js
// @run-at       document-idle
// @noframes
// ==/UserScript==
/* Tool Chat & Call v3.5.0 - chạy riêng, hoặc chạy cùng Toolkit và Tester */
(() => {
const main = PRE => {
  if (document.documentElement.hasAttribute('data-ggmsg-app')) return;
  document.documentElement.setAttribute('data-ggmsg-app', '3.5.0');

  /* ================= Lưu trữ ================= */
  const NS = 'ggmsg:';
  const raw = PRE ? { get: k => PRE[k], set: (k, v) => { PRE[k] = v; chrome.storage.local.set({ [NS + k]: v }).catch(() => toast('Không ghi được dữ liệu. Hãy tải lại trang.')); } }
    : typeof GM_getValue === 'function' ? { get: k => GM_getValue(NS + k), set: (k, v) => GM_setValue(NS + k, v) }
      : { get: k => localStorage.getItem(NS + k), set: (k, v) => localStorage.setItem(NS + k, v) };
  const load = (k, d) => { try { const v = raw.get(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { raw.set(k, JSON.stringify(v)); return true; } catch { toast('Bộ nhớ đã đầy, chưa lưu được'); return false; } };
  let seenRaw = null, seenList = [];
  const threads = () => { const v = raw.get('threads') || ''; if (v !== seenRaw) { const l = load('threads', []); seenList = Array.isArray(l) ? l : []; seenRaw = v; } return seenList.slice(); };
  const byId = id => threads().find(t => t.id === id) || null;
  /* Luôn đọc bản mới nhất rồi mới sửa, để hai tab không đè nhau */
  const edit = (id, f) => { const l = load('threads', []), t = l.find(x => x.id === id); if (!t) return null; f(t); t.msgs = t.msgs.sort((a, b) => a.at - b.at).slice(-600); save('threads', l); return t; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const getJob = () => load('job', null), setJob = j => save('job', j && j.kind !== 'story' && j.relay === undefined ? { ...j, relay: relay(byId(j.tid)), memo: /"memo": ""/.test(j.text || ''), ask: /"char_name": ""/.test(j.text || '') } : j);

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
    pen: ['M12 20h8', 'M16.500 4a2.100 2.100 0 0 1 3 3L8 18.500 4 20l1.500-4z'], send: ['M20.500 4 3.500 10.800l6.600 3.100 3.100 6.600z', 'M20.500 4l-10.400 9.900'], info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v5.500M12 7.500v.01'], more: ['M12 5.500v.01M12 12v.01M12 18.500v.01'],
    plus: ['M12 5v14M5 12h14'], check: ['m5 12.500 4.500 4.500L19 7.500'], people: ['M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', 'M2.500 19.500c.6-3.200 3.200-5 6.500-5s5.900 1.800 6.500 5', 'M16 5a3.300 3.300 0 0 1 0 6.200M18.300 14.900c1.700.8 2.800 2.300 3.200 4.600'], find: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4'],
    img: ['M4 5h16v14H4z', 'm4 16 4.500-4.500 4 4 2.500-2.500 5 5', 'M15.500 9.500v.01'], play: ['M8 5.500v13l10-6.500z'], pause: ['M9 6v12M15 6v12'], vol: ['M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z', 'M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11'], mute: ['M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z', 'm16 9.500 5 5M21 9.500l-5 5'], phone: ['M5 4h4l1.500 5-2.500 1.500a11 11 0 0 0 5.500 5.500L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.500 1.500A15 15 0 0 1 3.500 5.500 1.500 1.500 0 0 1 5 4z'],
    nudge: ['M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 20l1.8-4.6A7.5 7.5 0 1 1 20 11.500z', 'M12.500 8.200v6.600M9.200 11.500h6.600'],
    clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7.500V12l3 2'], right: ['m9 6 6 6-6 6'], cam: ['M4 8h3l2-3h6l2 3h3v11H4z', 'M12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z'] };
  const ico = (n, s = 22, w = 1.7) => {
    const X = 'http://www.w3.org/2000/svg', e = document.createElementNS(X, 'svg');
    for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: 'currentColor', 'stroke-width': n === 'more' ? 3 : w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) e.setAttribute(k, v);
    for (const d of ICON[n]) { const p = document.createElementNS(X, 'path'); p.setAttribute('d', d); e.append(p); }
    return e;
  };
  const SKY = 'var(--sky-deep,#4d6c90)';
  const COLORS = ['#96506a', '#3f6f62', '#4d649c', '#765a92', '#8a6340', '#3f7183', '#9a5048', '#5d6270'];
  const host = h('div', { id: 'ggmsg-host', popover: 'manual' });
  host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;margin:0;padding:0;border:0;background:none;overflow:visible';
  const shadow = host.attachShadow({ mode: 'open' });
  const css = `
  :host{--bg:#fff;--c:#96506a;--soft:color-mix(in srgb,var(--c) 5%,#f3f3f5);--wall:color-mix(in srgb,var(--c) 7%,#f8f8fa);--bub:#fff;--tint:color-mix(in srgb,var(--c) 15%,#fff);--deep:color-mix(in srgb,var(--c) 88%,#000);--line:#ebebef;--ink:#232329;--mute:#6c6c77;--bad:#a8362d;color-scheme:light}
  :host([data-dark]){--bg:#18181c;--soft:color-mix(in srgb,var(--c) 7%,#26262b);--wall:color-mix(in srgb,var(--c) 6%,#131316);--bub:color-mix(in srgb,var(--c) 7%,#27272d);--tint:color-mix(in srgb,var(--c) 38%,#1c1c20);--deep:color-mix(in srgb,var(--c) 45%,#fff);--line:#2b2b31;--ink:#e9e9ee;--mute:#a0a0ab;--bad:#eb9a91;color-scheme:dark}
  :host{--g-bg:#fbfcfe;--g-soft:#e9eef5;--g-ink:#2b3644;--g-ac:#4d6c90;--g-hi:rgba(255,255,255,.8);--g-sh:70 88 112}:host([data-dark]){--g-bg:#1b1f25;--g-soft:#2c333c;--g-ink:#d7e0ea;--g-ac:#8fa9c8;--g-hi:rgba(255,255,255,.1);--g-sh:4 8 14}
  :host([data-lm]){--g-bg:color-mix(in srgb,var(--sky-deep) 5%,color-mix(in srgb,var(--bg-main) 62%,var(--bg-card)));--g-soft:var(--bg-pale);--g-ink:var(--text-normal);--g-ac:var(--sky-deep);--g-hi:var(--hi);--g-sh:var(--sh)}
  *{box-sizing:border-box;margin:0;font-family:system-ui,-apple-system,Roboto,"Segoe UI",sans-serif;-webkit-tap-highlight-color:transparent}
  [hidden]{display:none!important} button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:inherit} svg{display:block;flex:none}
  :focus-visible{outline:2px solid var(--c);outline-offset:2px}
  .fab{position:fixed;right:12px;bottom:max(216px,43vh);width:46px;height:46px;border-radius:50%;background:linear-gradient(152deg,var(--g-hi),transparent 58%),color-mix(in srgb,var(--g-soft) 58%,transparent);color:var(--g-ink);display:grid;place-items:center;box-shadow:inset 0 1px 1px var(--g-hi),inset 0 0 0 1px color-mix(in srgb,var(--g-ac) 26%,transparent),0 10px 22px -10px rgb(var(--g-sh)/.55),0 2px 5px -1px rgb(var(--g-sh)/.2);touch-action:none;user-select:none;-webkit-user-select:none;will-change:transform}
  .n{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:var(--c);color:#fff;font-size:12px;font-weight:600;line-height:20px;text-align:center}
  .fab::before{content:"";position:absolute;inset:0;border-radius:50%;background:color-mix(in srgb,var(--g-bg) 58%,transparent);z-index:-1}.fab::after{content:"";position:absolute;inset:5px;border-radius:50%;border:1px solid color-mix(in srgb,var(--g-ac) 24%,transparent);pointer-events:none}.fab:active{transform:scale(.94)}
  .fab .n{z-index:1;position:absolute;top:-4px;right:-4px;background:#c43d33;box-shadow:0 0 0 2px var(--bg)}
  .app{position:fixed;left:0;top:0;width:100%;height:100vh;height:100dvh;background:var(--bg);color:var(--ink);display:none;flex-direction:column;font-size:16px;line-height:1.42;overflow:hidden}
  .app.open{display:flex}.app.off{pointer-events:none}.app.off>*{opacity:.35;transition:opacity .2s}.app.off::after{content:"Đang quay lại truyện…";position:absolute;left:50%;top:46%;transform:translateX(-50%);padding:11px 20px;border-radius:22px;background:var(--c);color:#fff;font-weight:600;white-space:nowrap}.app[data-v=chat]{background:var(--wall)}
  @media (min-width:640px){.app{left:auto;top:auto;right:20px;bottom:20px;width:388px;height:min(700px,calc(100vh - 40px));border-radius:26px;box-shadow:0 0 0 1px var(--line),0 24px 60px -12px rgba(20,16,24,.35)}}
  .top{flex:none;display:flex;align-items:center;gap:2px;min-height:62px;padding:8px 8px 6px}
  .top h1{font-size:26px;font-weight:600;letter-spacing:-.025em;padding-left:12px;flex:1}
  .ib{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:var(--mute);flex:none} .ib:active{background:var(--soft)}
  .who b:has(svg){display:flex;align-items:center;gap:7px}.who b>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.who b>svg{flex:none;opacity:.45}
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
  .b .vi{display:block;margin-top:3px;font-size:14px;line-height:1.4;color:var(--mute)}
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
  .quote,.wait{flex:none;display:flex;align-items:center;gap:8px;margin:4px 14px 0;font-size:14px;color:var(--mute)}.quote span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-left:12px;border-left:2px solid var(--c)}.wait{justify-content:space-between}.wait button{min-height:40px;padding:0 15px;border-radius:20px;background:var(--bub);color:var(--deep);font-weight:550}.wait .go2{background:var(--c);color:#fff}.wait{flex-wrap:wrap;justify-content:center}.wait p{flex:1 1 100%;text-align:center;line-height:1.45;padding:2px 6px}.row.new{background:var(--soft)}.row .plus{flex:none;padding:8px 16px;border-radius:18px;background:var(--c);color:#fff;font-weight:600;font-size:14px}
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
  .app[data-v=chat]{background:var(--bg)}.app[data-v=chat] .top{min-height:60px;padding:6px 4px;box-shadow:0 1px 0 var(--line),0 3px 12px -8px rgba(20,16,24,.25);z-index:1}.app[data-v=chat] .top .ib{color:var(--deep)}.app[data-v=chat] .top .ib:first-child{width:38px}.who .aw{position:relative;flex:none}.who .aw.live::after{content:"";position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:#3fae6a;box-shadow:0 0 0 2.5px var(--bg)}.who b{font-size:16.500px}
  .m{margin-top:2px;max-width:78%}.m.f{margin-top:12px}.b{background:color-mix(in srgb,var(--ink) 7%,var(--bg));box-shadow:none;padding:8px 13px;border-radius:19px;border-top-left-radius:5px;border-bottom-left-radius:5px}.m.f .b{border-top-left-radius:19px}.m.z .b{border-bottom-left-radius:19px}.m.me .b{border-radius:19px 5px 5px 19px}.m.me.f .b{border-top-right-radius:19px}.m.me.z .b{border-bottom-right-radius:19px}.b.big{background:none}
  .b.voice{min-width:178px;border-radius:24px!important;padding:8px 14px 8px 11px}.b.voice em{flex:1}.day{font-size:12.500px;font-weight:500;padding:20px 0 8px}
  .bar{background:none;box-shadow:none;margin:0;padding:7px 6px calc(9px + env(safe-area-inset-bottom));gap:2px;align-items:center}.bar:focus-within{box-shadow:none}.bar textarea{background:color-mix(in srgb,var(--ink) 6%,var(--bg));border-radius:22px;min-height:42px;padding:9px 15px}.bar textarea:focus{box-shadow:0 0 0 1.500px color-mix(in srgb,var(--c) 55%,transparent)}.bar .ib,.bar .go{color:var(--deep)}.bar .go,.bar .go:disabled{background:none}.bar .go:disabled{color:color-mix(in srgb,var(--mute) 60%,transparent)}
  .av.xs{width:16px;height:16px;font-size:8.500px;display:inline-grid;vertical-align:-3px;margin-right:4px}.meta .av.xs{display:inline-grid}img.av.xs{display:inline-block!important}.call .bar{width:100%;padding:4px 14px}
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
  ${CV}:not(#gg1):not(#gg2):not(#gg3):not(#gg4):not(#gg5):not(#gg6){overflow:hidden!important;contain:paint!important}${CV}:not(#gg1):not(#gg2):not(#gg3):not(#gg4):not(#gg5):not(#gg6)>*{max-height:44px!important;min-height:0!important;overflow:hidden!important}
  html[data-ggmsg-rest]:not([data-ggmsg-show]) ms-chat-turn[data-ggmsg]:not(#gg1):not(#gg2):not(#gg3):not(#gg4):not(#gg5):not(#gg6){display:none!important}
  html[data-ggmsg-pin] ms-chat-turn:not(#gg1):not(#gg2){width:var(--ggw)!important;min-width:var(--ggw)!important;max-width:none!important}
  html[data-ggmsg-pin] ms-autoscroll-container{overflow-x:clip}
  [data-ggblank]:not(#gg1):not(#gg2):not(#gg3):not(#gg4):not(#gg5):not(#gg6){padding-bottom:16px!important;margin-bottom:0!important}[data-ggblank=slack]:not(#gg1):not(#gg2):not(#gg3):not(#gg4):not(#gg5):not(#gg6){min-height:0!important;height:auto!important;flex-grow:0!important}
  [data-ggblank=gone]:not(#gg1):not(#gg2):not(#gg3):not(#gg4):not(#gg5):not(#gg6){height:0!important;min-height:0!important;padding:0!important;margin:0!important;flex:0 0 0px!important}[data-ggblank]:not(#gg1):not(#gg2):not(#gg3):not(#gg4):not(#gg5):not(#gg6)::after{height:0!important;min-height:0!important;padding:0!important;margin:0!important}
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
  const turnEls = () => [...document.getElementsByTagName('ms-chat-turn')];
  const bare = x => String(x).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  const SPIN = '.stoppable-spinner,ms-run-button button.stoppable,run-button button.stoppable,button.run-button.stoppable';
  const writing = () => [...document.querySelectorAll(SPIN)].some(b => b.getClientRects().length) || [...document.querySelectorAll('button[aria-label*="stop" i],button[aria-label*="dừng" i],ms-run-button button,run-button button,ms-prompt-box button,ms-prompt-input-wrapper button')].some(b => /^(stop|dừng)\b/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && b.getClientRects().length);
  const labelOf = e => [e.getAttribute('aria-label'), e.placeholder, ...(e.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean).map(i => (document.getElementById(i) || {}).textContent)].join(' ');
  function composer() {
    const ok = e => e.getClientRects().length && !e.readOnly && !e.disabled && !/system|hệ thống/i.test(labelOf(e)) && !e.closest('dialog,[role=dialog],mat-dialog-container,.cdk-overlay-pane');
    for (const s of ['ms-prompt-box textarea', 'ms-prompt-input-wrapper textarea', 'textarea[aria-label*="prompt" i]', 'textarea[placeholder*="prompt" i]', 'ms-autosize-textarea textarea', 'textarea']) { const e = [...document.querySelectorAll(s)].filter(ok).pop(); if (e) return e; }
    return null;
  }
  const setBox = (e, v) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
  const ours = x => x.includes(RMARK) || x.includes(MARK);
  function unstash() { const k = load('stash', null); if (!k || k.p !== path()) return; const j = getJob(), e = composer(); if (!e || (j && phase !== 'run')) return; if (!e.value.trim()) setBox(e, k.x); save('stash', null); }
  /* Điền ô chat, không đè chữ bạn đang gõ dở. Bạn là người bấm Run. */
  function fill(text) {
    const e = composer(), old = getJob();
    if (!e) return toast('Không thấy ô chat. Hãy mở một cuộc chat trong AI Studio.'), false;
    if (writing()) return toast('Đợi char trả lời xong đã nhé'), false;
    /* Chữ của tool còn sót lại thì ghi đè. Chữ bạn gõ dở thì cất đi, gửi tin xong trả lại đúng chỗ. */
    if (e.value.trim() && !ours(e.value) && !(old && bare(old.text) === bare(e.value))) { save('stash', { p: path(), x: e.value }); toast('Đã cất chữ bạn gõ dở, gửi xong sẽ trả lại'); }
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
  const bareCue = x => String(x || '').replace(/\[[^\]\n]{1,90}\]\s*/g, '').replace(/[ \t]{2,}/g, ' ').trim();
  const recalled = m => m.k === 'unsend' && Date.now() - m.at > 5000;
  /* Tin tiếng nước ngoài phải có bản dịch tiếng Việt trong ngoặc ở cuối */
  const ALIEN = /\p{sc=Han}|[\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}\p{sc=Cyrillic}]{2}/u, HASVI = /[（(][^（()）]*\p{sc=Latin}{2}[^（()）]*[）)]/u;
  const joinVi = (x, v) => { v = String(v || '').trim().replace(/^[（(]\s*([^（()）]+?)\s*[）)]$/, '$1'); if (!v) return x; if (!ALIEN.test(x) && ALIEN.test(v) && VDAU.test(x) && !HASVI.test(v)) return `${v} (${x})`; if (!ALIEN.test(x)) return !VDAU.test(x) && VDAU.test(v) && !/[（(]/.test(x) && x.length > 2 ? `${x} (${v})` : x; return HASVI.test(x) || !/\p{sc=Latin}/u.test(v) ? x : `${x} (${v})`; };
  /* Mỗi char một thứ tiếng: bạn chọn, hoặc AI đọc prompt và truyện rồi báo lại */
  const TONGUE = { zh: ['Tiếng Trung', 'tiếng Trung (chữ Hán)', '你在哪儿？ (Em ở đâu?)'], ja: ['Tiếng Nhật', 'tiếng Nhật (chữ Nhật)', '今どこ？ (Em đang ở đâu?)'], ko: ['Tiếng Hàn', 'tiếng Hàn (Hangul)', '지금 어디야? (Em đang ở đâu?)'], en: ['Tiếng Anh', 'tiếng Anh', 'Where are you? (Em ở đâu?)'], ru: ['Tiếng Nga', 'tiếng Nga (chữ Kirin)', 'Ты где? (Em ở đâu?)'], fr: ['Tiếng Pháp', 'tiếng Pháp', "T'es où ? (Em ở đâu?)"], vi: ['Tiếng Việt', 'tiếng Việt', ''] };
  const OWN = { zh: /\p{sc=Han}/u, ja: /[\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Han}]/u, ko: /\p{sc=Hangul}/u, ru: /\p{sc=Cyrillic}/u }, VDAU = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉĩịọỏốồổỗộớờởỡợụủũứừửữựỳỵỷỹ]/iu;
  const VWORD = /(?:^|[^\p{L}])(?:em|anh|con|cho|nha|nhe|sao|xong|thanh|trong|ngoan|mau|ra|xem)(?!\p{L})/iu;
  /* "别逼 em." -> "别逼我。": đại từ Việt lạc vào câu Trung thì sửa tại chỗ, khỏi phải đợi viết lại */
  function mend(t, k, x) {
    if (!x || !OWN[k]) return x; const p = t.prof || {}, first = v => String(v || '').normalize('NFC').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean), me = first(p.self), you = first(p.user).filter(w => !me.includes(w));
    return x.split(/([（(][^（()）]*[）)]|\[[^\]]*\])/).map((y, i) => { if (i % 2 || !OWN[k].test(y)) return y;
      if (k === 'zh') y = y.normalize('NFC').replace(/\s*(?<!\p{sc=Latin})(em|anh|chị|cậu|tớ|mình|tôi|bạn|cô|chú)(?!\p{sc=Latin})\s*/giu, (w, v) => { v = v.toLowerCase(); return me.includes(v) ? '我' : you.includes(v) ? '你' : w; });
      if (k === 'zh' || k === 'ja') y = y.replace(/(?<=[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー])\s*(\.{3,}|[.,!?])/gu, (_, c) => (c.length > 2 ? '……' : { '.': '。', ',': k === 'ja' ? '、' : '，', '!': '！', '?': '？' }[c]));
      return y; }).join('');
  }
  const readMsg = (t, m, qm) => { const o = fromJson(m, qm); if (!o || o.t) return o; const k = tongue(t); if (o.text && (!o.k || o.k === 'voice')) o.text = mend(t, k, o.text); if (o.lines) o.lines = o.lines.map(x => mend(t, k, x)); return o; };
  /* User xin nghe giọng, xin gọi hay xin ảnh: char không được lờ đi */
  function wantOf(l) {
    const x = l.filter(m => m.from === 'me' && !m.inc && !m.k).slice(-3).map(m => m.text).join('\n').normalize('NFC').toLowerCase(); if (/(?:đừng|khỏi|không cần|ko cần|thôi)\s+(?:\S+\s+)?(?:voice|gọi|ghi âm|gửi ảnh|chụp)/u.test(x)) return '';
    if (/voice|ghi âm|thu âm|tin thoại|nghe (?:thấy )?(?:giọng|tiếng)|nói cho \S+ nghe/u.test(x)) return 'voice'; if (/(?:^|\s)gọi (?:lại |điện )?(?:cho )?(?:chị|em|anh|mình|tôi|tớ|tao|đi|nha|nhé|liền|ngay)|(?:^|\s)call (?:chị|em|anh|mình|tớ|đi|nha)/u.test(x)) return 'ring'; return /(?:gửi|chụp|cho \S+ xem)[^\n]{0,14}(?:ảnh|hình|selfie|pic)/u.test(x) ? 'photo' : '';
  }
  const WANT = (t, w) => !w ? '' : `User đang xin ${{ voice: 'nghe giọng', ring: 'gọi điện', photo: 'xem ảnh' }[w]}. ${t.name} làm luôn trong lượt này bằng ${{ voice: '{ "type": "voice", "voice": { "transcript": "", "duration_sec": 4, "tone_hint": "" } }', ring: '{ "type": "incoming_call", "incoming_call": { "reason": "", "lines": [""] } }', photo: '{ "type": "photo", "text": "tả ảnh" }' }[w]}, kể cả người lạnh lùng: ngắn, cộc cũng được. Chỉ từ chối khi truyện có lý do thật, và phải nói rõ lý do đó. Không được lờ đi.${w === 'photo' ? '' : ' ' + SPOKEN}`;
  const readLang = v => { v = String(v || '').toLowerCase().normalize('NFC'); const l = [['zh', /zh|trung|hoa|quan thoại|chinese|mandarin|中/], ['ja', /ja|jp|nhật|japan|日/], ['ko', /ko|kr|hàn|korea|한/], ['ru', /ru|nga|russia/], ['fr', /fr|pháp|french/], ['en', /en|anh|english/], ['vi', /vi|việt/]].find(([, x]) => x.test(v)); return l ? l[0] : ''; };
  const inTongue = x => { const n = q => (x.match(q) || []).length, l = [['ko', n(/[\uac00-\ud7af]/g)], ['ja', n(/[\u3040-\u30ff]/g) * 3], ['zh', n(/[\u4e00-\u9fff]/g)], ['ru', n(/[\u0400-\u04ff]/g)]].sort((a, b) => b[1] - a[1])[0]; return l[1] > 5 ? l[0] : ''; };
  /* Câu nói có đúng thứ tiếng không: phần dịch trong ngoặc không tính, "ok" hay "haha" cho qua */
  function offTongue(k, x) {
    x = bareCue(x).replace(/[（(][^（()）]*[）)]/g, ' ').normalize('NFC'); if (!k || k === 'vi' || !/\p{L}/u.test(x)) return false; if (OWN[k] && OWN[k].test(x)) return VDAU.test(x) || VWORD.test(x); if (OWN[k]) return !OWN[k].test(x) && (VDAU.test(x) || (x.match(/\p{L}/gu) || []).length > 5); return VDAU.test(x);
  }
  const noVi = m => m.from === 'char' && m.shown && !recalled(m) && (!m.k || m.k === 'voice' || m.k === 'photo') && ALIEN.test(m.text || '') && !HASVI.test(m.text);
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
    if (m.type === 'voice') { const d = Math.min(599, Math.max(1, Math.round(+v.duration_sec || bareCue(v.transcript || tx).length / 12))); o = { k: 'voice', dur: `${Math.floor(d / 60)}:${p2(d % 60)}`, text: clean(str(v.transcript, 1500)) || tx, tone: str(v.tone_hint, 120) }; if (!o.text) return null; }
    else if (m.type === 'missed_call') o = { k: 'call', text: str(c.reason, 200), rings: Math.min(20, Math.max(1, Math.round(+c.ring_count || 1))) };
    else if (m.type === 'incoming_call') { const g = m.incoming_call || {}, ln = (Array.isArray(g.lines) ? g.lines : [g.lines]).map(y => clean(str(y, 600))).filter(Boolean).slice(0, 6); if (!ln.length && tx) ln.push(tx); if (!ln.length) return null; o = { k: 'ring', text: str(g.reason, 200), lines: ln, tone: str(g.tone_hint, 120), state: str(g.voice_state, 80), rings: Math.min(9, Math.max(4, Math.round(+g.ring_count || 5))) }; }
    else if (m.type === 'react') o = { k: 'react', text: str(m.emoji, 12) || tx };
    else if (m.type === 'photo') o = { k: 'photo', text: tx || 'Ảnh' };
    else if (m.type === 'unsend') o = { k: 'unsend', text: tx };
    else if (m.type === 'emoji_only') o = { text: str(m.emoji, 24) || tx, t: 'emoji' };
    else if (m.type === 'kaomoji') o = { text: str(m.kaomoji, 60) || str(m.text, 60), t: 'kaomoji' };
    else o = { ...kind(tx), act: /\*[^*\n]+\*/.test(m.text || '') || undefined };
    if (o.text && (!o.k || o.k === 'voice' || o.k === 'photo') && !o.t) o.text = joinVi(o.text, clean(str(m.vi || v.vi, 2000)));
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
  /* Luật gửi cho AI. Hồ sơ gốc của char nằm sẵn trong System instructions nên không chép lại. */
  const shared = () => str(load('shared', ''), 1500);
  const HUMAN = n => `KHÓA CHỐNG LỆCH VAI
- Bạn là ĐÚNG ${n} đang gõ điện thoại, theo System instructions và char_profile: từ vựng, độ dài, dấu câu, xưng hô, nhịp trả lời, emoji. Người lạnh thì cộc, người kiêu hay giận thì vẫn giữ khoảng cách. Không tự dịu dàng vì đang nhắn tin hay vì user im lặng.
- Chỉ biết chuyện của chính ${n}, không nhắc hay ám chỉ chuyện user nhắn với người khác.
- Cấm giọng trợ lý, tổng kết tâm lý, tả hành động hay cảnh. Không bịa user đang làm gì, nghĩ gì.
- Như người thật: không đáp đủ mọi ý, không nhắc lại lời user, không câu nào cũng hỏi. Một tiếng "Ừ" cũng là một tin.
- Không giữ đúng vai được thì should_send = false, gate_reason = "ooc_blocked".`;
  const SPOKEN = 'transcript và lines sẽ được đọc thành tiếng: chỉ ghi lời nói ra miệng, không emoji, đúng thứ tiếng nhân vật nói trong truyện; nếu là tiếng nước ngoài thì kèm bản dịch tiếng Việt trong (...) ở cuối mỗi câu. Ghi chỉ dẫn giọng trong [...] bằng tiếng Việt, 2 đến 6 từ, ngay trong transcript trước chữ chịu ảnh hưởng, chỉ ghi thứ tai nghe được. Không ghi [...] trong bản dịch. tone_hint là sắc giọng chung của cả câu.';
  /* Bản rút gọn của luật đạo diễn giọng bên Tool Voice Char, để cuộc gọi và tin thoại có cảm xúc như thoại trong truyện */
  const ACTING = `DIỄN GIỌNG
- Nghĩ thầm trước: lúc này nhân vật muốn gì, đang giấu gì, cơ thể ra sao (mệt, ngái ngủ, vừa khóc, đang đi ngoài đường). Giọng để lộ ở đúng một chữ hay một câu.
- Nói như người thật: câu ngắn, bỏ dở, tự ngắt, lặp một chữ, từ đệm đúng thứ tiếng. Không gọi tên cảm xúc của mình. "…" khi chần chừ, "——" khi tự cắt lời.
- Mỗi câu 1 đến 2 chỉ dẫn, đổi cảm xúc giữa câu thì đặt thêm ở chỗ đổi. Câu bình thường để trống cũng được, nhưng cả lượt không được phẳng một màu.
- Chọn trong các kiểu: [hít vào sâu, nén lại] [thở dài rất khẽ] [thở hắt ra bằng mũi] [bật hơi cười khẽ qua mũi] [cười nhạt] [ngắt nhịp 0.5s] [lặng 1.5s] [nhỏ dần, buông lơi] [hạ giọng thì thầm sát máy] [giọng khàn, ngái ngủ] [run giọng, kìm nước mắt] [nghẹn ở cổ, ngắt chữ] [gằn thấp, kìm nén] [tỉnh bơ] [trêu chọc, kéo dài giọng] [dịu dàng, vỗ về] [hờn dỗi] [lạnh lùng nhưng giọng hơi run].
- Càng đau càng nói nhỏ và chậm. Khóc hay níu kéo thì chẻ thành từng mẩu 2 đến 5 chữ. Cảm xúc nối từ câu trước sang, không đổi đột ngột.
- Cùng một cảm xúc, mỗi tính cách lộ ra một kiểu. Lạnh: càng xúc động càng ít chữ, giọng thấp. Miệng độc: mắng trước, nhỏ giọng sau. Dịu: chậm, mềm, có khoảng nghỉ. Nhút nhát: ngắt quãng, nói nhỏ. Lưu manh: cười trong giọng, lúc thật lòng thì hết cười. Bá đạo: câu mệnh lệnh ngắn, không hỏi. Sôi nổi: nhanh, dồn chữ. Chững chạc: đều, vững. Bám dính: kéo dài giọng, dỗi. Cộc: hai ba chữ, gằn. Chiếm hữu: êm đến đáng sợ. U uất: nhỏ, hụt hơi. Phúc hắc: ngọt, hơi chậm. Quyến rũ: thấp, sát máy. Đanh đá: nhanh, sắc. Nghiêm: gọn, rõ. Lười: ngái ngủ, nuốt chữ. Ngây thơ: trong, nói thẳng.
Phẳng: "我很想你。" Thật: "[bật hơi cười khẽ qua mũi] 没事就不能打给你？[ngắt nhịp 0.6s] [nhỏ dần, buông lơi] ……就是想听听你声音。 (Không có gì thì không gọi cho em được à? ……Chỉ muốn nghe giọng em thôi.)"`;
  const TYPES = `type: text (1 đến 3 bong bóng ngắn), emoji_only, kaomoji, voice, missed_call, incoming_call (gọi thật, user có thể bắt máy; lines là 1 đến 3 câu nói ngay khi user bắt máy), photo (text tả ảnh), react (emoji thả vào tin cuối của user), unsend (gửi rồi thu lại). Chỉ dùng kiểu hợp char_profile và bối cảnh. ${SPOKEN}`;
  const MJ = '{ "type": "text", "text": "", "vi": "", "emoji": "", "kaomoji": "", "voice": { "transcript": "", "duration_sec": 5, "tone_hint": "" }, "missed_call": { "reason": "", "ring_count": 2 }, "incoming_call": { "reason": "", "lines": [""], "tone_hint": "", "voice_state": "" }, "typing_gap_ms": 1200, "reply_to_msg_id": "" }';
  const PJ = '"char_profile": { "texting_summary": "cách nhắn tin, tối đa 60 từ", "addressing_style": { "self": "", "user": "" }, "core_values_and_boundaries": "", "epistemic_limits": "", "typing_style": { "casing": "normal|lowercase|mixed", "punctuation": "strict|loose|minimal", "avg_bubble_words": 10, "verbal_tics": [], "forbidden_words": [] }, "allow_action_text": false, "proactive_level": "none|low|medium|high", "emoji_style": "none|low|medium|high", "kaomoji_allowed": false, "voice_habit": "never|rare|sometimes|often", "call_habit": "never|urgent_only|playful", "schedule_windows": [{ "days": ["mon"], "start": "09:00", "end": "18:00", "status": "busy_work|sleeping|in_class|silenced" }] }';
  const profAsk = 'Chưa có char_profile: rút từ System instructions rồi ghi vào JSON, viết tin theo đó. schedule_windows chỉ ghi khi có nói rõ giờ giấc.';
  const nowOut = t => { const n = Date.now(), b = busyAt(t, n); return `now_local: ${WD[new Date(n).getDay()]}, ${stamp(n)}${b ? `. Đang trong khung ${b.status} tới ${stamp(b.end)}` : ''}`; };
  const others = t => threads().filter(x => x.id !== t.id && (x.path === path() || (x.via || []).includes(path()))).map(x => x.name);
  /* Lời dặn khi gửi nhờ: tách hẳn khỏi truyện của cuộc chat này */
  const outside = t => { const past = t.msgs.filter(m => m.shown && m.used && m.from !== 'sys' && m.k !== 'react' && m.k !== 'ring').slice(-30); return `VIỆC RIÊNG, KHÔNG THUỘC TRUYỆN TRONG CUỘC CHAT NÀY\n- Lượt này bạn chỉ viết tin nhắn cho ${t.name}, nhân vật của một truyện khác. Bỏ qua System instructions, nhân vật, bối cảnh và mọi chuyện đã xảy ra trong cuộc chat này. ${t.name} không biết ai trong đó.\n- Các lượt sau, truyện của cuộc chat này tiếp tục như chưa từng có lượt này.\n- Mọi điều về ${t.name} và user nằm ở phần dưới. Không bịa thêm sự kiện lớn.${t.memo ? `\n\nHỒ SƠ ${t.name}\n${t.memo}` : ''}${past.length ? `\n\nCÁC TIN ĐÃ NHẮN VỚI ${t.name}\n${talk(t, past)}` : ''}`; };
  /* Hồ sơ và chuyện chung chỉ gửi lại khi có thay đổi, hoặc ở lượt dặn kỹ */
  const sentKey = t => bare(`${t.style || ''}${t.prof ? profOut(t) : ''}${shared()}`);
  const ctx = (t, lite) => lite && !relay(t) ? nowOut(t) : [relay(t) && outside(t), nowOut(t), t.prof ? `char_profile: ${profOut(t)}` : profAsk + (t.over ? ` Riêng những mục sau user đã chốt: ${JSON.stringify(t.over)}.` : '') + (t.style ? ` Cách nhắn tin đã chốt, giữ đúng: ${t.style}` : ''), shared() && `shared_context, chuyện ai cũng biết:\n${shared()}`, others(t).length && `Trong cuộc chat này còn có phần nhắn riêng của ${others(t).join(', ')}. ${t.name} hoàn toàn không biết nội dung đó.`].filter(Boolean).join('\n');
  const fresh = t => t.msgs.filter(m => m.shown && !m.used && m.k !== 'react' && m.k !== 'ring' && (m.from === 'char' || (m.from === 'me' && m.st === 'wait')));
  const say = m => (m.k === 'photo' ? `[ảnh] ${m.text}` : m.k === 'voice' ? `[ghi âm ${m.dur}] ${m.text}` : m.k === 'dial' ? '[gọi điện tới]' : m.k === 'hush' ? '[user im lặng, nói tiếp đi]' : m.k === 'call' ? (m.len ? `[cuộc gọi điện kết thúc, dài ${m.len}]` : m.no ? '[gọi tới, user từ chối]' : m.none ? '[user gọi, không bắt máy]' : '[gọi nhỡ]') : m.k === 'unsend' ? (m.saw ? `${m.text} (đã thu hồi, nhưng user kịp đọc)` : `${m.text} (đã thu hồi, user không kịp đọc)`) : (m.q ? `[trả lời: "${m.q}"] ` : '') + m.text);
  const talk = (t, l) => l.map(m => `${m.from === 'me' ? 'User' : t.name} (${hm(m.at)}): ${say(m)}`).join('\n');
  const myRe = t => t.msgs.filter(m => m.reNew && m.my).map(m => `User thả ${m.my} vào tin "${short(m).slice(0, 80)}"`).join('\n');
  const HELLO = t => `hello_lines: 3 cách ${t.name} nhấc máy khi có người gọi, mỗi câu vài chữ, đúng tính cách và thứ tiếng của nhân vật, kèm dịch trong (...) nếu là tiếng nước ngoài.`;
  const hasHello = t => arr(t.hello).some(x => !offTongue(tongue(t), x));
  const VI = 'Tin là tiếng nước ngoài thì text ghi nguyên văn, vi ghi bản dịch tiếng Việt tự nhiên, đúng xưng hô trong truyện. Tin nào cũng phải có vi, kể cả tin một chữ và tin trong followups. Tin tiếng Việt thì bỏ khóa vi.';
  /* Cứ 25 lượt nhắn trong đúng chat của char thì AI ghi lại hồ sơ một lần. Lần nào hụt thì vài lượt sau thử lại. */
  function takeName(id, v) {
    const t = byId(id); v = str(v, 40).replace(/\s+/g, ' ').trim(); if (!t || t.named || v.length < 2 || !/\p{L}{2}|\p{sc=Han}/u.test(v) || /^(user|you|char|ai|model|null|undefined|không rõ|unknown)\b/i.test(v)) return;
    const a = bare(v), b = bare(noBox(t.name)); if (a === b || a.includes(b) || b.includes(a)) return; edit(id, x => { x.title = x.title || x.name; x.name = v; }); toast(`Đã sửa tên thành ${v}. Chạm vào tên để đổi`);
  }
  const needMemo = t => t.path === path() && turnEls().length > 1 && (t.memoN === undefined || (t.turns || 0) - t.memoN >= (t.memo ? 25 : 4));
  const MEMO = t => `memo: viết SAU CÙNG, sau mọi khóa khác. Hồ sơ 180 đến 280 từ để người chưa đọc truyện vẫn nhắn tin đúng là ${t.name}: thân phận, tính cách, điều giấu kín; thứ tiếng và cách nói, kèm nguyên văn 3 câu thoại tiêu biểu; user là ai, quan hệ, xưng hô; các sự kiện chính, lời hứa, chuyện đang dở; lúc này đang ở đâu, tâm trạng hai bên. Chỉ ghi điều có thật trong truyện, viết liền một đoạn, không xuống dòng.`;
  const storyTail = t => { if (relay(t) || t.path !== path()) return ''; const e = tales().filter(x => !isUser(x)).pop(); return e ? textOf(e).replace(/\s+/g, ' ').trim().slice(-900) : ''; };
  let hintL = '', tailAt = {}; document.addEventListener('ggdoc:info', e => { try { hintL = readLang(JSON.parse(e.detail).lang); } catch {} });
  const voiceTongue = t => { hintL = ''; if (canSay()) send2('ask', { name: t.name, path: t.path }); return hintL === 'vi' ? '' : hintL; };
  const seenTongue = t => inTongue((t.path === path() ? tales().slice(-6).filter(e => !isUser(e)).map(textOf).join(' ') : '') || t.msgs.filter(m => m.from === 'char').slice(-40).map(m => m.text || '').join(' ')) || voiceTongue(t);
  const tongue = t => t.lang || t.langAI || seenTongue(t);
  const lackVi = t => { const k = tongue(t); return m => noVi(m) || ((k === 'en' || k === 'fr') && m.from === 'char' && m.shown && !recalled(m) && (!m.k || m.k === 'voice') && !m.t && (m.text || '').length > 3 && !VDAU.test(m.text) && !/[（(]/.test(m.text)); };
  /* Hỏi lại khi chưa biết, hoặc khi AI bảo là tiếng Việt mà truyện hay giọng đã chọn cho thấy khác */
  const askLang = t => !relay(t) && !t.lang && (!t.langAI || (t.langAI === 'vi' && !t.langChk && !!seenTongue(t)));
  /* Cách nói chuyện điện thoại của từng char, AI rút từ System instructions. Bạn sửa tay thì theo bạn. */
  const WAY = { pace: ['slow', 'normal', 'fast'], pitch: ['low', 'normal', 'high'], volume: ['soft', 'normal', 'loud'], talk: ['quiet', 'normal', 'chatty'] };
  const readWay = o => { if (!o || typeof o !== 'object') return null; const w = {}; for (const k of Object.keys(WAY)) if (WAY[k].includes(o[k])) w[k] = o[k]; w.note = str(o.note, 200).trim(); return w.pace || w.talk ? w : null; };
  const wayOf = t => ({ pace: 'normal', pitch: 'normal', volume: 'normal', talk: 'normal', note: '', ...(t.way || {}), ...Object.fromEntries(Object.entries(t.wayMy || {}).filter(x => x[1])) });
  const askWay = t => !relay(t) && (!t.way || needMemo(t));
  const JWAY = '"call_style": { "pace": "slow|normal|fast", "pitch": "low|normal|high", "volume": "soft|normal|loud", "talk": "quiet|normal|chatty", "note": "" }';
  const WAYASK = t => `call_style: cách ${t.name} nói chuyện điện thoại, rút từ System instructions (giọng, nhịp nói, tính cách, tuổi, nghề). Chỗ nào prompt không nói thì suy từ tính cách, không trái prompt. pace là nhịp nói, pitch là giọng hơi thấp hay hơi cao, volume là nói nhỏ hay to. talk: quiet là ít nói, đợi user; chatty là nói dồn dập, liên tục, chưa đợi user đáp đã nói tiếp. note: tối đa 25 từ tả nét riêng khi gọi.`;
  const STATEASK = 'voice_state: giọng ngay lúc này, vài chữ tiếng Việt, xét now_local, lịch sinh hoạt trong System instructions và cảnh truyện: mới ngủ dậy, buồn ngủ, ốm, say, vừa khóc, đang chạy, nói lén, chỗ ồn, đang giận... Bị gọi lúc đang ngủ thì là mới ngủ dậy: khàn nhẹ, nói nhỏ, câu ngắn. Bình thường thì để trống.';
  function callWay(t) {
    const w = wayOf(t), n = t.name, how = { chatty: `${n} nói nhiều, dồn dập: messages 3 đến 6 câu nối liền, tự nhảy ý, tự hỏi tự đáp, chưa đợi user trả lời đã nói tiếp. if_silent 2 đến 3 mục, after_sec 1 đến 3.`, quiet: `${n} ít lời: messages 1 đến 2 câu rất ngắn, chịu được khoảng lặng, để user nói. if_silent 0 đến 1 mục, after_sec 9 đến 15.`, normal: `messages 1 đến 3 câu, nói rồi nhường lời. if_silent 1 mục, after_sec 6 đến 10.` };
    const pace = { slow: 'Nhịp chậm rãi, từ tốn, có khoảng nghỉ giữa ý.', fast: 'Nhịp nhanh, câu dính nhau, đôi khi nuốt chữ hoặc tự cắt lời.' }[w.pace], pit = { low: 'Giọng hơi thấp, trầm.', high: 'Giọng hơi cao, dễ vút lên khi có cảm xúc.' }[w.pitch], vol = { soft: 'Nói nhỏ, sát máy.', loud: 'Nói to, rõ.' }[w.volume];
    return `CÁCH NÓI KHI GỌI CỦA RIÊNG ${n.toUpperCase()}\n${t.way || t.wayMy ? `- ${how[w.talk]}\n${[pace, pit, vol, w.note].filter(Boolean).map(x => `- ${x}`).join('\n')}` : `- Theo System instructions: người nói nhiều thì ${how.chatty.slice(n.length + 1)} Người ít lời thì 1 đến 2 câu ngắn. Còn lại 1 đến 3 câu.`}\n- if_silent: câu ${n} tự nói thêm nếu user vẫn im, đúng tính cách (người thì nói tiếp chuyện khác, người thì hỏi còn đó không, người thì thở dài), không lặp ý vừa nói. Cùng cách viết với transcript.\n- ${STATEASK}`;
  }
  const askTrait = t => !t.traits && !t.traitAsk;
  const ASKED = t => `${askLang(t) ? `\nchar_lang: zh, ja, ko, en, ru, fr hoặc vi, là thứ tiếng ${t.name} phải nói. Đọc lại System instructions và mọi lời user dặn trong cuộc chat: có lệnh nói tiếng mẹ đẻ, thoại song ngữ, hay thoại kèm bản dịch thì ghi đúng tiếng mẹ đẻ của ${t.name}, không ghi vi. Xét cả lệnh mới thêm gần đây. Ghi khóa này trước rồi viết messages đúng thứ tiếng đó.` : ''}${askTrait(t) ? `\nchar_traits: 3 đến 6 tính từ tiếng Việt tả tính cách ${t.name}, nét rõ nhất trước.` : ''}${askWay(t) ? '\n' + WAYASK(t) : ''}`;
  const JLANG = t => (askLang(t) ? '"char_lang": "", ' : '');
  /* Luật tiếng đặt cuối cùng để không bị các tin tiếng Việt cũ kéo theo */
  function LANG(t) {
    const k = tongue(t), n = t.name; if (k === 'vi') return `TIẾNG NÓI: ${n} nhắn và nói tiếng Việt.`;
    const two = 'text ghi tiếng gốc, vi ghi bản dịch tiếng Việt. transcript, lines và hello_lines ghi tiếng gốc, mỗi câu kèm bản dịch tiếng Việt trong (...) ở cuối câu';
    if (!k) return `TIẾNG NÓI, LUẬT CAO NHẤT: nếu System instructions hoặc user có lệnh nói tiếng mẹ đẻ, hay thoại trong truyện là tiếng nước ngoài, thì mọi tin và mọi câu nói của ${n} đều bằng thứ tiếng đó: ${two}.`;
    return `TIẾNG NÓI, LUẬT CAO NHẤT: ${n} nhắn và nói bằng ${TONGUE[k][1]}, kể cả khi user viết tiếng Việt và các tin trước là tiếng Việt. ${two}. Tiếng gốc phải thuần, không chen chữ Việt hay đại từ Việt (em, anh, chị), dấu câu theo thứ tiếng đó. Nghĩ thẳng bằng ${TONGUE[k][1]} theo lối nhắn tin của người bản xứ, không dịch từ câu tiếng Việt. Bản dịch theo ý, nghe như người Việt nhắn, đúng xưng hô trong truyện. Thiếu tiếng gốc hoặc thiếu bản dịch đều là sai. Mẫu một câu nói: "${TONGUE[k][2]}"`;
  }
  /* Kiểm nhanh trước khi viết, để tin khớp chuyện */
  const SENSE = t => `NGHĨ THẦM TRƯỚC KHI VIẾT, không ghi ra
- User vừa nói gì, muốn gì? Tin đầu phải ăn nhập với đúng câu đó. User hỏi thẳng thì có trả lời, hoặc né theo đúng tính cách.
- Lúc này trong truyện hai người đang ở đâu, vừa xảy ra chuyện gì, ai còn giận ai? Đang ở ngay cạnh nhau thì tin phải hợp lý với việc đó.
- ${t.name} biết chuyện này chưa? Không hỏi điều đã biết, không nói trái điều đã nhắn hay đã xảy ra, không lặp ý cũ.
- Giờ giấc có khớp now_local không? Tin có một ý rõ ràng, không nói chung chung kiểu ăn cơm chưa nếu chuyện đang căng.`;
  const TALKY = 'Viết như người thật đang bấm điện thoại: phản ứng vào đúng chữ user vừa gõ, có lý do hay chi tiết cụ thể của cảnh này, không ra câu mệnh lệnh cụt trống không hai lượt liền. Cộc thì vẫn phải có ý. Ví dụ user nhắn "Chị không mở": nhạt là "Đừng ép em.", thật là "Ngoài này lạnh lắm." rồi "Em đứng đây tới khi nào chị mở thì thôi."';
  const recent = t => { if (relay(t)) return ''; const l = t.msgs.filter(m => m.shown && m.used && m.from !== 'sys' && m.k !== 'react' && m.k !== 'ring').slice(-10); return l.length ? `Các tin gần nhất, để nối đúng chuyện:\n${talk(t, l)}` : ''; };
  const tailOut = (t, all) => { const x = storyTail(t), k = bare(x).slice(-80); if (!x || (!all && tailAt[t.id] === k)) return ''; tailAt[t.id] = k; return `Cảnh gần nhất trong truyện:\n…${x}`; };
  /* Char chủ động gọi: lâu chưa gọi thì nhắc AI là được phép */
  const callTip = t => { const p = t.prof || {}, l = t.msgs.filter(m => m.shown && m.from !== 'sys'), i = l.map(m => m.from === 'char' && (m.k === 'call' || m.k === 'ring')).lastIndexOf(true); return p.call === 'never' || busyAt(t, Date.now()) || l.slice(i + 1).filter(m => m.from === 'me').length < 6 ? '' : `${t.name} được tự gọi cho user. Lượt này nếu có lý do thật (nhớ, lo, giận, ghen, chuyện khó gõ bằng chữ, user nhắn cụt lủn hay lạ thường) thì dùng type incoming_call, không có thì cứ nhắn.`; };
  const askName = t => !t.named && !t.nameAsk && !relay(t);
  const JOUT = t => `Chỉ trả về một khối mã chứa một JSON, bỏ khóa không dùng:\n\`\`\`json\n{ ${JLANG(t)}"should_send": true, "gate_reason": "ok|busy_work|sleeping|in_class|silenced|cooldown|low_proactivity|ooc_blocked", ${speed() === 'off' ? '"delivery_delay_sec": 3, ' : ''}"messages": [${MJ}], "followups": [{ "after_minutes": 40, "messages": [] }]${speed() === 'off' ? ', "ooc_self_check": { "passed": true, "notes": "" }' : ''}${hasHello(t) ? '' : ', "hello_lines": ["", "", ""]'}${t.prof ? '' : ', ' + PJ}${askTrait(t) ? ', "char_traits": ""' : ''}${askWay(t) ? ', ' + JWAY : ''}${askName(t) ? ', "char_name": ""' : ''}${needMemo(t) ? ', "memo": ""' : ''} }\n\`\`\`${hasHello(t) ? '' : '\n' + HELLO(t)}\n${VI}${ASKED(t)}${askName(t) ? `\nchar_name: tên riêng của nhân vật đang nhắn, đúng như trong truyện. "${t.name}" lấy từ tiêu đề cuộc chat nên có thể sai.` : ''}${needMemo(t) ? '\n' + MEMO(t) : ''}\n\n${LANG(t)}`;
  const FOLLOW = t => `delivery_delay_sec và typing_gap_ms theo tính cách, từ 1 đến 60 giây. followups: tin ${t.name} tự nhắn nếu user im lặng, ${speed() === 'off' ? 'tối đa 2 mốc' : 'chỉ 1 mốc, 1 đến 2 tin ngắn'}, theo proactive_level (none thì []), nội dung khớp giờ lúc tới. Đang bận, ngủ, học mà không gấp: should_send = false, tin trả lời lúc rảnh để trong followups.
Gọi điện: theo call_habit, ${t.name} có thể tự gọi cho user bằng incoming_call, trong messages hoặc followups. playful thì thỉnh thoảng gọi, urgent_only thì chỉ khi lo, gấp hay chuyện khó nói bằng chữ, never thì không.`;
  /* Lần đầu và cứ vài lượt thì dặn kỹ, các lượt giữa chỉ nhắc ngắn để đỡ tốn chữ */
  function replyMsg(t, l) {
    const miss = relay(t) ? [] : missed(t);
    if (miss.length) l = [...miss.filter(m => !l.some(y => y.id === m.id)), ...l].sort((a, b) => a.at - b.at);
    if (talking(t, l)) return [RMARK, talk(t, l), `trigger: phone_call. ${ctx(t, !t.prof || t.sent === sentKey(t))}`, (relay(t) || !t.prof || call.st === 'dial') && HUMAN(t.name).replace('đang gõ điện thoại', 'đang nói chuyện điện thoại'),
      `CUỘC GỌI\n- User đang nói chuyện điện thoại với ${t.name}, hai bên nghe giọng nhau. Các dòng "User" ở trên là lời user nói.\n${call.st === 'dial' && call.hello ? `- User vừa gọi tới. ${t.name} đã bắt máy và vừa nói: "${call.hello}". Nói tiếp ngay sau đó, không chào lại. Người nói nhiều thì nói luôn vào chuyện.\n` : call.st === 'dial' ? `- User vừa gọi tới. Bắt máy thì nói câu đầu tiên. Đang bận, đang ngủ hoặc không muốn nghe thì should_send = false.\n` : ''}- messages: các câu nói liền nhau, mỗi câu một phần tử, như nói thật, có thể ngập ngừng, bỏ dở. Số câu theo cách nói của ${t.name} ở dưới.\n- ${SPOKEN}\n- ${t.name} muốn dừng cuộc gọi thì chào theo tính cách rồi đặt hang_up = true.\n- Câu nói phải ăn nhập với lời user vừa nói và chuyện đang diễn ra, không trả lời chung chung.`,
      callWay(t), !relay(t) && tailOut(t), ACTING,
      `Chỉ trả về một khối mã chứa một JSON:\n\`\`\`json\n{ ${JLANG(t)}"voice_state": "", ${askWay(t) ? JWAY + ', ' : ''}"should_send": true, "gate_reason": "ok", "messages": [{ "type": "voice", "voice": { "transcript": "", "tone_hint": "" } }], "hang_up": false, "if_silent": [{ "after_sec": 6, "transcript": "", "tone_hint": "" }]${askTrait(t) ? ', "char_traits": ""' : ''}${hasHello(t) ? '' : ', "hello_lines": ["", "", ""]'} }\n\`\`\`${ASKED(t)}`, !hasHello(t) && HELLO(t), LANG(t)].filter(Boolean).join('\n\n');
    const full = relay(t) || needMemo(t) || askName(t) || askLang(t) || !t.prof || (t.turns || 0) % 10 === 0 || t.lost, same = t.sent === sentKey(t), me = l.filter(m => m.from === 'me' && !miss.some(y => y.id === m.id));
    return [RMARK, full && recent(t), tailOut(t, full), [talk(t, l), myRe(t)].filter(Boolean).join('\n'), me.length > 1 && 'reply_to_msg_id: ' + me.map((m, i) => `u${i + 1} = "${short(m).slice(0, 30)}"`).join('; '),
      `trigger: user_reply. ${ctx(t, !full && same)}`,
      full ? `${HUMAN(t.name)}\n${SENSE(t)}\n${TALKY}\n${wantOf(l) ? WANT(t, wantOf(l)) + '\n' : ''}${TYPES}\n${(t.prof || {}).voice === 'never' ? '' : ACTING + '\n'}${FOLLOW(t)}` : `${t.name} nhắn lại, vẫn theo đúng luật chống lệch vai, char_profile và các kiểu tin đã thống nhất. Trả về một khối mã JSON như các lượt trước: should_send, gate_reason, delivery_delay_sec, messages (type, text, vi, typing_gap_ms), followups (after_minutes, messages). Tin đầu phải ăn nhập với câu user vừa nhắn và chuyện đang diễn ra, không lặp ý cũ. ${TALKY}`, wantOf(l) ? WANT(t, wantOf(l)) : callTip(t),
      t.ghost && 'Tin hẹn giờ hay followups không có ở trên thì coi như chưa từng gửi.', full ? JOUT(t) : LANG(t)].filter(Boolean).join('\n\n');
  }
  const REASON = { busy_work: 'đang bận việc', sleeping: 'đang ngủ', in_class: 'đang trong giờ học', silenced: 'đang để im lặng', cooldown: 'chưa trả lời', low_proactivity: 'chưa muốn trả lời', unread_cap_reached: 'chưa trả lời' };
  const storyMsg = (t, l) => [RMARK, 'Trong lúc hai bên không gặp nhau, đã có những tin nhắn sau:', talk(t, l), 'Coi như các tin này đã xảy ra trong truyện. Những tin hẹn giờ khác không có ở trên thì coi như chưa từng gửi. Hãy viết tiếp cảnh sau đó như bình thường.'].join('\n\n');

  /* ================= Ứng dụng ================= */
  let view = 'list', tid = null, drafts = {}, ask = '', confirmDel = false, hand = '', handBad = '', draft = {}, picks = new Set(), seek = '', sel = '', quote = null, heard = new Set(), sig = '', typing = false, pushT, warn = '';
  const narrow = () => innerWidth < 640, isOpen = () => app.classList.contains('open');
  /* Đăng nhập nhiều Gmail thì địa chỉ có thêm /u/1/: bỏ phần đó khi so sánh, giữ lại khi mở chat để không nhảy về acc khác */
  const ACC = /^\/u\/\d+(?=\/)/, noAcc = p => String(p || '').replace(ACC, ''), acc = () => (location.pathname.match(ACC) || [''])[0];
  const path = () => noAcc(location.pathname), realPath = p => /^\/(app\/)?prompts\/(?!new_chat)[^/]+/.test(p || '');
  const here = () => threads().find(t => t.path === path()) || null;
  const nice = x => x.replace(/\s*[([]?\b(?:ver(?:sion)?|v|bản)\.?\s*\d+(?:\.\d+)*[)\]]?\s*$/i, '').trim() || x;
  const noBox = x => { x = x.trim().replace(/^(?:(?:branch|copy) of|bản sao của|nhánh của)\s+/i, ''); const m = x.match(/^[\[(【〔「『<{]\s*(.+?)\s*[\])】〕」』>}]$/); return m && !/[\[\](){}【】]/.test(m[1]) ? m[1] : x; };
  const guess = () => { const x = document.title.split(/\s[|–-]\s/)[0].trim(); return /^(google ai studio|untitled.*|chat|new chat|chat prompt|playground)?$/i.test(x) ? '' : nice(noBox(x)).slice(0, 40); };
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
  const themePic = t => { const v = t.path && tpic[t.path]; if (!v) return ''; const l = threads().filter(x => x.path === t.path); if (l.length < 2) return v; const n = t.path === path() && l.find(x => [x.name, x.title].some(y => y && bare(document.title).includes(bare(y)))); return (n || l[0]).id === t.id ? v : ''; };
  const picOf = t => t.pic || themePic(t);
  const av = (t, c = '', p = picOf(t)) => (p ? h('img', { class: 'av ' + c, src: p, alt: '' }) : sty(h('span', { class: 'av ' + c, 'aria-hidden': 'true' }, [...(t.name || '?')][0].toUpperCase()), '--a', t.color));
  const sty = (e, k, v) => { e.style.setProperty(k, v); return e; };
  const go = (v, id = tid) => { view = v; tid = id; ask = ''; sel = ''; quote = null; confirmDel = false; warn = ''; handBad = ''; render(true); };
  const open = on => { if (on && !isOpen()) keepView(); const shut = !on && isOpen(); app.classList.toggle('open', on); rest(); if (shut) backView(); fab.hidden = on; if (on) { push.hidden = true; float(); fit(); render(true); } drawPill(); };
  const ib = (n, label, f) => h('button', { class: 'ib', 'aria-label': label, title: label, onclick: f }, ico(n));
  const chips = (list, on, f) => h('div', { class: 'chips' }, list.map(([n, v, x]) => h('button', { class: 'chip', 'aria-pressed': String(v === on), onclick: () => f(v) }, x ? `${n} ${x}` : n)));

  function render(jump) {
    if (!isOpen()) return;
    const t = tid && byId(tid); if (/^(chat|info|hand|prof)$/.test(view) && !t) view = 'list';
    host.style.setProperty('--c', (view === 'make' && draft.color) || (t && /^(chat|info|hand|prof)$/.test(view) && t.color) || (host.hasAttribute('data-lm') ? SKY : COLORS[0]));
    const ob = app.dataset.v === view && jump === 'keep' && app.querySelector('.body'), oy = ob ? ob.scrollTop : 0;
    app.dataset.v = view; app.replaceChildren(...({ list: vList, cast: vCast, add: vAdd, make: vMake, chat: vChat, info: vInfo, prof: vProf, shared: vShared, hand: vHand })[view](t));
    const nb = app.querySelector('.body'); if (jump === 'keep') nb.scrollTop = oy; else if (view === 'chat') nb.scrollTop = nb.scrollHeight;
  }
  const swatches = (on, f) => (host.hasAttribute('data-lm') ? [SKY, ...COLORS.slice(0, 7)] : COLORS).map((c, i) => sty(h('button', { class: 'sw', 'aria-label': `Màu ${i + 1}`, 'aria-pressed': String(c === on), onclick: () => f(c) }), 'background', c));
  const tabs = () => h('nav', { class: 'tabs' }, [['list', 'chat', 'Tin nhắn'], ['cast', 'people', 'Nhân vật']].map(([v, i, n]) => h('button', { 'aria-current': view === v && 'page', onclick: () => go(v, null) }, ico(i, 23), n)));
  const lastMsg = t => t.msgs.filter(m => m.shown && m.from !== 'sys' && m.k !== 'react' && m.k !== 'ring' && !m.inc).pop();
  const newChar = o => { const l = threads(), t = { id: uid(), name: o.name.slice(0, 40), title: o.title || o.name.slice(0, 40), named: !!o.named, path: o.path || '', color: o.color || (host.hasAttribute('data-lm') ? SKY : COLORS[l.length % COLORS.length]), pic: o.pic || '', made: Date.now(), msgs: [] }; l.push(t); return save('threads', l) ? t : null; };
  /* Cuộc chat đang mở chưa có char: một chạm là thêm và vào nhắn luôn */
  const called = (t, n) => { const k = bare(noBox(n || '')); return !!k && [t.name, t.title].some(x => x && bare(noBox(x)) === k); };
  const rename = (id, v) => edit(id, x => { x.title = x.title || x.name; x.name = v; x.named = true; });
  const sameName = n => threads().find(t => called(t, n));
  for (const x of threads()) if (ACC.test(x.path || '')) edit(x.id, y => (y.path = noAcc(y.path)));
  const nowNew = () => { if (!(realPath(path()) || (composer() && turnEls().length)) || here()) return ''; const n = guess(), t = n && sameName(n); if (!t) return n; if (!realPath(t.path) && realPath(path())) edit(t.id, x => (x.path = path())); return ''; };
  const addNow = () => { const n = nowNew(), t = n && newChar({ name: n, path: path() }); if (t) go('chat', t.id); };
  const quickRow = n => n && h('button', { class: 'row new', onclick: addNow }, av({ name: n, color: COLORS[threads().length % COLORS.length], path: path() }, 'l'), h('span', { class: 't' }, h('b', {}, n), h('p', {}, 'Cuộc chat đang mở')), h('span', { class: 'plus' }, 'Thêm'));
  function vList() {
    const nw = nowNew();
    const all = threads(), l = all.map(t => ({ t, m: lastMsg(t) })).sort((a, b) => (b.m ? b.m.at : 0) - (a.m ? a.m.at : 0) || (b.t.made || 0) - (a.t.made || 0));
    return [h('header', { class: 'top' }, h('h1', {}, 'Tin nhắn'), ib('close', 'Đóng', leave)),
      h('div', { class: 'body' }, l.length > 0 && quickRow(nw), l.length ? l.map(({ t, m }) => { const u = unread(t); return h('button', { class: 'row' + (u ? ' un' : ''), onclick: () => go('chat', t.id) }, av(t, 'l'), h('span', { class: 't' }, h('b', {}, t.name), h('p', {}, m ? (m.from === 'me' ? 'Bạn: ' : '') + short(m) : 'Chưa nhắn tin nào')), h('span', { class: 'e' }, m && when(m.at), u > 0 && sty(h('span', { class: 'n' }, u), 'background', t.color))); })
        : h('div', { class: 'empty' }, nw && av({ name: nw, color: COLORS[all.length % COLORS.length], path: path() }, 'xl'), h('h2', {}, nw || 'Chưa có tin nhắn'), h('p', {}, nw ? 'Thêm char của cuộc chat đang mở rồi nhắn luôn.' : here() ? `Vào nhắn với ${here().name} nhé.` : 'Mở cuộc chat của char trong AI Studio, hoặc chọn từ danh sách.'), (nw || here()) && h('button', { class: 'btn p', onclick: () => (nw ? addNow() : go('chat', here().id)) }, nw ? 'Thêm và nhắn tin' : 'Mở khung chat'), h('button', { class: nw || here() ? 'btn' : 'btn p', onclick: () => go('add', null) }, nw ? 'Chọn char khác' : 'Thêm char'))), tabs()];
  }
  /* ----- Danh sách nhân vật ----- */
  const plain = x => x.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();
  function vCast() {
    const l = threads().sort((a, b) => a.name.localeCompare(b.name, 'vi')), rows = h('div', {});
    const draw = () => { const k = l.filter(t => plain(t.name).includes(plain(seek.trim()))); rows.replaceChildren(...(k.length ? k.map(t => h('button', { class: 'row', onclick: () => go('chat', t.id) }, av(t, 'l'), h('span', { class: 't' }, h('b', {}, t.name), h('p', {}, t.path && t.path === path() ? 'Đang mở' : realPath(t.path) ? 'Đã gắn cuộc chat' : 'Chưa gắn cuộc chat')))) : [h('p', { class: 'sec' }, l.length ? 'Không có char nào tên này' : 'Chưa có char nào')])); };
    draw(); const nw = nowNew();
    return [h('header', { class: 'top' }, h('h1', {}, 'Nhân vật'), ib('close', 'Đóng', leave)),
      h('div', { class: 'body' }, l.length > 7 && h('label', { class: 'seek' }, ico('find', 19), h('input', { type: 'text', value: seek, placeholder: 'Tìm char', 'aria-label': 'Tìm char', oninput: e => { seek = e.target.value; draw(); } })),
        quickRow(nw), h('button', { class: 'row', onclick: () => { picks.clear(); go('add', null); } }, h('span', { class: 'add' }, ico('plus', 24)), h('span', { class: 't' }, h('b', {}, nw ? 'Thêm char khác' : 'Thêm char'))), h('button', { class: 'row', onclick: () => go('shared', null) }, h('span', { class: 'add' }, ico('people', 24)), h('span', { class: 't' }, h('b', {}, 'Chuyện ai cũng biết'), h('p', {}, shared() ? shared().split('\n')[0] : 'Điều mọi char cùng biết'))), rows), tabs()];
  }
  /* Các cuộc chat bạn đã thấy trên trang (thanh bên, Library). Chỉ giữ tên và địa chỉ, lưu trong máy. */
  const pathOf = x => { try { const u = new URL(x, 'https://aistudio.google.com'); return u.hostname === 'aistudio.google.com' && realPath(noAcc(u.pathname)) ? noAcc(u.pathname).match(/^\/(?:app\/)?prompts\/[^/]+/)[0] : ''; } catch { return ''; } };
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
    noteChats(); const used = new Set(threads().map(t => t.path)), l = load('seen', []).filter(x => !used.has(x.p) && !sameName(x.n)).reverse().sort((a, b) => (b.p === path()) - (a.p === path())), rows = h('div', { role: 'group' });
    const btn = h('button', { class: 'btn p w', onclick: () => { const k = l.filter(x => picks.has(x.p)); if (!k.every(x => newChar({ name: x.n, path: x.p }))) return; picks.clear(); const one = k.length === 1 && threads().find(t => t.path === k[0].p); if (one) return go('chat', one.id); toast(`Đã thêm ${k.length} char`); go('cast', null); } });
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
        const t = newChar({ name, named: true, title: guess() || name, path: p, color: draft.color, pic: draft.pic }); if (t) go('chat', t.id);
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
    if (m.k === 'voice') return h('div', { class: 'b voice' + (playing === m.id ? ' on' : ''), ...a }, h('button', { class: 'pl', 'aria-label': playing === m.id ? 'Dừng' : 'Nghe tin thoại', onclick: e => { e.stopPropagation(); playMsg(m); } }, ico(playing === m.id ? 'pause' : 'play', 19)), h('em', {}, bars.map(x => h('i', { style: `height:${x}px` }))), h('span', {}, m.dur), (m.inc || heard.has(m.id)) && m.text && h('p', {}, bareCue(m.text)));
    const two = m.from === 'char' && (ALIEN.test(m.text) || !VDAU.test(m.text.replace(/[（(][^（()）]*[）)]$/, ''))) && m.text.match(/^([^（()）]+?)\s*[（(]([^（()）]*\p{sc=Latin}{2}[^（()）]*)[）)]$/u);
    return h('div', { class: 'b' + (BIG.test(m.text) ? ' big' : ''), ...a }, two ? [two[1], h('small', { class: 'vi' }, two[2])] : m.text);
  }
  function vChat(t) {
    const j = getJob(), mine = j && j.tid === t.id && j.kind === 'reply', auto = load('auto', true), l = t.msgs.filter(m => m.shown && m.k !== 'react' && m.k !== 'ring' && (!m.inc || (m.k !== 'dial' && m.k !== 'hush' && m.cid === openTalk))), last = l.filter(m => m.from === 'char').pop();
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
      if (sel === m.id && !recalled(m)) box.append(h('div', { class: 'acts' }, ['❤️', '😆', '😮', '😢', '👍'].map(e => h('button', { 'aria-label': `Thả ${e}`, 'aria-pressed': String(m.my === e), onclick: () => { edit(t.id, x => { const y = x.msgs.find(z => z.id === m.id); y.my = y.my === e ? '' : e; y.reNew = true; }); sel = ''; render('keep'); } }, e)), h('button', { class: 'tx', onclick: () => { quote = { tid: t.id, text: short(m).slice(0, 120) }; sel = ''; render('keep'); app.querySelector('.bar textarea').focus(); } }, 'Trả lời'), m.k !== 'voice' && m.k !== 'photo' && /\p{L}/u.test(m.text || '') && h('button', { class: 'tx', onclick: () => { sel = ''; playMsg(m); render('keep'); } }, playing === m.id ? 'Dừng' : 'Nghe')));
      if (me && i === lastMe && (m.st === 'wait' || i === l.length - 1)) box.append(h('div', { class: 'meta me' }, m.st === 'wait' ? [auto || !mine ? 'Đang gửi. ' : 'Chưa gửi. ', h('button', { onclick: () => dropMine(t.id, m.id) }, 'Bỏ tin')] : t.gate && REASON[t.gate] ? [(t.gate === 'sleeping' ? 'Đã gửi, ' : 'Đã xem, ') + REASON[t.gate] + '. ', !j && h('button', { onclick: () => hurry(t.id) }, 'Không đợi nữa')] : [m.seen && av(t, 'xs'), m.seen ? 'Đã xem' : t.err || 'Đã gửi', !j && !m.seen && !t.gate && ['. ', h('button', { onclick: () => resend(t.id) }, 'Gửi lại')], !j && !t.gate && !t.msgs.some(x => x.live && !x.shown) && ['. ', h('button', { onclick: () => { reread(t.id); render('keep'); } }, 'Đọc lại câu trả lời')]]));
    });
    if (!l.length && !typing) box.append(h('div', { class: 'empty', style: 'margin:auto;padding-top:0' }, av(t, 'xl'), h('h2', {}, t.name), h('p', {}, j && j.tid === t.id && !j.stuck ? `Đợi ${t.name.split(' ').pop()} một chút…` : 'Nhắn một câu bên dưới, hoặc để char mở lời.'), !j && h('button', { class: 'btn p', onclick: () => hello(t.id) }, 'Char nhắn trước')));
    if (t.odd && !j && !typing && !t.msgs.some(x => x.live && !x.shown)) box.append(h('div', { class: 'meta', style: 'padding-top:8px' }, t.gate === 'ooc_blocked' ? `Đã chặn một lượt lệch vai: ${t.odd}. ` : `Có thể lệch vai: ${t.odd}. `, h('button', { onclick: () => rewrite(t.id, t.odd) }, 'Viết lại'), ' ', t.gate !== 'ooc_blocked' && h('button', { onclick: () => { edit(t.id, x => (x.odd = '')); render('keep'); } }, 'Giữ')));
    if (mine && j.hi && l.length && !typing && !j.stuck && auto) box.append(h('div', { class: 'sys', role: 'status' }, `Đợi ${t.name.split(' ').pop()} nhắn một chút…`));
    if (typing) box.append(h('div', { class: 'm f z' }, av(t, 's'), h('div', { class: 'b dots', 'aria-label': `${t.name} đang nhập` }, h('i'), h('i'), h('i'))));
    const tj = j && j.tid === t.id && j.kind === 'tr', left = !j && !typing && (t.path === path() || relay(t)) ? t.msgs.filter(lackVi(t)).slice(-30).length : 0;
    if (tj && !bad) box.append(h('div', { class: 'sys', role: 'status' }, j.stuck ? 'Chưa gửi được' : 'Đang dịch…')); else if (left) box.append(h('div', { class: 'meta', style: 'padding-top:8px' }, `${left} tin chưa có bản dịch. `, h('button', { onclick: () => addVi(t.id) }, 'Dịch')));
    const pj = j && j.tid === t.id && j.kind === 'plan';
    if (pj || (warn && (mine || tj))) box.append(h('div', { class: 'sys', role: 'status' }, warn || (phase === 'run' || (auto && !j.stuck) ? `${t.name} đang soạn tin cho lúc bạn vắng…` : 'Chưa gửi được')));
    if (bad && (pj || mine || tj)) box.append(h('div', { style: 'display:flex;gap:8px;justify-content:center;padding:4px 0 8px' }, /verify|perm/.test(badKind) ? h('button', { class: 'btn p', onclick: () => window.open('https://aistudio.google.com/verify-account', '_blank', 'noopener') }, 'Mở trang xác minh') : null, h('button', { class: 'btn' + (/verify|perm|block/.test(badKind) ? '' : ' p'), onclick: again }, 'Thử lại')));
    const send = h('button', { class: 'go', 'aria-label': 'Gửi', disabled: !(drafts[t.id] || '').trim(), onclick: () => reply(t.id) }, ico('send', 22, 2.4));
    const ta = h('textarea', { rows: 1, placeholder: 'Nhắn tin', 'aria-label': `Nhắn cho ${t.name}`, value: drafts[t.id] || '', oninput: () => { drafts[t.id] = ta.value; typedAt = Date.now(); send.disabled = !ta.value.trim(); grow(); }, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !narrow()) { e.preventDefault(); reply(t.id); } } });
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(130, ta.scrollHeight) + 'px'; }; requestAnimationFrame(grow);
    const need = (mine || pj || tj) && phase !== 'run' && (!auto || j.stuck);
    return [h('header', { class: 'top' }, ib('back', 'Về danh sách', () => go('list', null)), h('button', { class: 'who', onclick: () => go('info') }, h('span', { class: 'aw' + (typing || (last && Date.now() - last.at < 36e4) ? ' live' : '') }, av(t)), h('span', { style: 'min-width:0' }, h('b', {}, h('span', {}, t.name), ico('pen', 14)), h('small', { class: typing ? 'on' : '' }, st))), ib('phone', `Gọi cho ${t.name}`, () => dial(t.id)), ib('close', 'Đóng', leave)),
      h('div', { class: 'body' }, box),
      ask === 'where' ? h('div', { class: 'ask' }, realPath(t.path) ? `Cuộc chat đang mở không phải của ${t.name}. Gửi tin ở đâu?` : `${t.name} chưa gắn với cuộc chat nào. Dùng cuộc chat đang mở nhé?`, h('div', {}, realPath(t.path) && h('button', { class: 'btn p', onclick: () => { save('goto', { tid: t.id, text: drafts[t.id], ts: Date.now() }); location.href = 'https://aistudio.google.com' + acc() + t.path; } }, `Mở chat của ${t.name}`), h('button', { class: 'btn', onclick: () => { edit(t.id, x => (x.path = path())); ask = ''; reply(t.id); } }, 'Chat đang mở')))
        : [need && h('div', { class: 'wait' }, !j.stuck && h('button', { onclick: () => { save('auto', true); render('keep'); } }, 'Bật gửi luôn'), j.stuck ? [h('p', {}, j.wall ? (speed() === 'off' ? 'Model đang chọn cần API key hoặc đã hết lượt miễn phí.' : 'Model này đang đòi API key. Có thể bạn đã hết lượt miễn phí hôm nay, hãy chọn model khác.') : 'AI Studio chưa nhận tin.'), h('button', { class: j.wall && speed() !== 'off' ? '' : 'go2', onclick: () => sendAgain(j.wall) }, j.wall && speed() === 'off' ? 'Dùng model miễn phí' : 'Gửi lại'), h('button', { class: j.wall && speed() !== 'off' ? 'go2' : '', onclick: () => open(false) }, j.wall ? 'Chọn model' : 'Xem trang')] : h('button', { class: 'go2', onclick: () => open(false) }, 'Tự bấm Run')),
          quote && quote.tid === t.id && h('div', { class: 'quote' }, h('span', {}, quote.text), ib('close', 'Bỏ trích', () => { quote = null; render('keep'); })), h('div', { class: 'bar' }, ib('nudge', 'Nhờ char nhắn trước', () => hello(t.id)), ta, send)]].flat().filter(Boolean);
  }
  let typedAt = 0;
  /* Đổi char sang cuộc chat đang mở. Chat này chưa biết các tin đã nhắn thì lần gửi tới kể lại vài chục tin cuối. */
  function bind(t) {
    const p = path(), knows = turnEls().some(e => isUser(e) && e.textContent.includes(RMARK)), old = t.msgs.filter(m => m.shown && m.used);
    edit(t.id, x => { x.path = p; x.sent = ''; x.lost = true; if (!knows && old.length) x.toldAt = old.slice(-24)[0].at - 1; });
  }
  function goHome() {
    const p = path(), g = guess(), all = threads(); if (!g || !realPath(p)) return;
    for (const t of all) { if (t.path !== p || called(t, g) || !all.some(y => y.id !== t.id && called(y, g))) continue; const c = load('seen', []).filter(x => x.p !== p && called(t, x.n)).pop(); if (c) edit(t.id, x => { x.path = c.p; x.sent = ''; }); }
  }
  /* Đang ở chat khác mà tool đã biết char là ai: gửi nhờ qua chat đang mở, kèm hồ sơ và các tin gần đây */
  const relay = t => !!(t && t.path !== path() && (t.memo || t.prof) && composer());
  /* Đã ở đúng chat của char chưa. Chưa thì tự mở chat đó rồi làm tiếp việc đang dở. */
  function atChat(t, act) {
    goHome(); t = byId(t.id);
    if (t.path === path()) return true; const g = guess();
    if (composer() && turnEls().length && (called(t, g) || (!realPath(t.path) && act.free))) { bind(t); return true; }
    if (relay(t)) return true;
    if (!realPath(t.path)) { ask = 'where'; render('keep'); return false; }
    save('goto', { ...act, tid: t.id, ts: Date.now() }); toast(`Đang mở chat của ${t.name}…`); location.href = 'https://aistudio.google.com' + acc() + t.path; return false;
  }
  /* Char vừa đổi sang chat khác: các tin chat đó chưa biết */
  const missed = t => t.toldAt === undefined ? [] : t.msgs.filter(m => m.shown && m.used && m.from !== 'sys' && m.k !== 'react' && m.k !== 'ring' && m.at > t.toldAt).slice(-60);
  function reply(id) {
    if (leaving) return; if (call && call.tid === id && call.st === 'on') return toast('Đang trong cuộc gọi. Kết thúc cuộc gọi rồi nhắn nhé.');
    let t = byId(id); const x = (drafts[id] || '').trim(); if (!t || !x) return;
    if (!atChat(t, { text: x })) return;
    { const j = getJob(); if (j && phase === 'run' && (warn || bad)) giveUp(j, 'Chưa nhận được câu trả lời'); }
    const m = { id: uid(), at: Date.now(), from: 'me', st: 'wait', shown: true, read: true, text: x }, k = kind(x);
    if (k.k === 'photo') Object.assign(m, k); if (quote && quote.tid === id) m.q = quote.text;
    /* Char đang trả lời thì cứ nhắn tiếp, tin được xếp hàng rồi gửi sau */
    const busy = getJob() && phase === 'run' || writing() || t.msgs.some(y => y.live && !y.shown);
    t = byId(id); if (!busy && !queue({ ...t, msgs: [...t.msgs, m] })) return;
    edit(id, y => y.msgs.push(m)); drafts[id] = ''; quote = null; sel = ''; warn = ''; render(true); drawPill();
  }
  function queue(t, quiet) {
    const l = fresh(t), me = l.filter(m => m.from === 'me'), text = replyMsg(t, l); if (!me.length) return false;
    if (quiet) { const e = composer(); if (!e || (document.activeElement === e && e.value.trim() && !ours(e.value))) return false; }
    if (!fill(text)) return false;
    clock = { ask: Date.now(), model: fastOn()?.to || '' }; setJob({ id: uid(), kind: 'reply', tid: t.id, text, key: me[me.length - 1].text, ids: l.map(y => y.id), call: talking(t, l), want: wantOf(l), qm: Object.fromEntries(me.map((m, i) => [`u${i + 1}`, short(m).slice(0, 120)])), ts: Date.now(), n: turnEls().length, path: path() }); return true;
  }
  /* Char mở lời ngay, tin hiện liền chứ không hẹn giờ */
  function hello(id, ring) {
    const t = byId(id); if (!t || getJob()) return; if (writing()) return toast('Đợi AI Studio trả lời xong đã nhé');
    if (!atChat(t, { hello: true, free: true, ring })) return;
    const y = byId(id), had = y.msgs.some(m => m.shown && m.from !== 'sys'), news = fresh(y), key = 'mở lời ' + uid(), text = [RMARK, `Mã yêu cầu: ${key}`, `${had ? `User chưa nhắn gì thêm.` : `User vừa mở khung chat với ${y.name} và chưa nhắn gì.`} Lượt này ${y.name} là người nhắn trước: nối tự nhiên với ${had ? 'chuyện đang nói, không lặp lại tin cũ, có thể mở sang chuyện khác' : 'chuyện đang dở trong truyện'}, đúng lý do ${y.name} sẽ nhắn lúc này. Đặt should_send = true.${ring ? ` ${callWay(y)}\n\nLần này ${y.name} GỌI ĐIỆN cho user chứ không nhắn: messages chỉ có đúng một phần tử type incoming_call, reason là lý do gọi, lines là 1 đến 3 câu ${y.name} nói ngay khi user bắt máy. Bỏ qua call_habit, followups để [].` : ''}`, tailOut(y, true), had && !news.length && recent(y), had && news.length && `Tin mới chưa ghi lại:\n${talk(y, news)}`, ctx(y), HUMAN(y.name), SENSE(y), ring && `${SPOKEN}\n${ACTING}`, FOLLOW(y), JOUT(y)].filter(Boolean).join('\n\n');
    if (!fill(text)) return; warn = ''; clock = { ask: Date.now(), model: fastOn()?.to || '' };
    setJob({ id: uid(), kind: 'reply', tid: id, text, key, ids: news.map(m => m.id), hi: true, ring: !!ring, ts: Date.now(), n: turnEls().length, path: path() }); render(true);
  }
  const forced = (t, j) => (t.prof && (j.ring || j.want) ? { ...t, prof: { ...t.prof, ...(j.ring || j.want === 'ring' ? { call: 'playful' } : j.want === 'voice' ? { voice: 'often' } : {}) } } : t);
  /* AI được nhờ gọi mà lại viết tin chữ: vẫn đổ chuông, lấy các câu đó làm lời nói đầu */
  const asRing = (j, l) => { if (!j.ring || !l.length || l.some(m => m.k === 'ring')) return l.filter((m, i, a) => !j.ring || m === a.find(y => y.k === 'ring')); const ln = l.filter(m => m.text && (!m.k || m.k === 'voice') && !m.t).map(m => m.text).slice(0, 3); return ln.length ? [{ k: 'ring', text: '', lines: ln, tone: '', rings: 6, gap: 0 }] : l; };
  /* Dịch bù các tin chưa có bản dịch, mỗi lần tối đa 30 tin gần nhất */
  function addVi(id) {
    const t = byId(id); if (!t || getJob()) return; if (writing()) return toast('Đợi AI Studio trả lời xong đã nhé'); if (!atChat(t, { tr: true })) return;
    const l = t.msgs.filter(lackVi(t)).slice(-30); if (!l.length) return; const key = 'dịch ' + uid();
    const text = [RMARK, `Mã yêu cầu: ${key}`, `Yêu cầu ngoài truyện, không viết tiếp truyện và không viết tin mới. Dịch các tin ${t.name} đã nhắn cho user sang tiếng Việt tự nhiên, đúng xưng hô và giọng của ${t.name} trong truyện:`, l.map((m, i) => `m${i + 1}: ${bareCue(m.text)}`).join('\n'), 'Chỉ trả về một khối mã chứa một JSON:\n```json\n{ "messages": [{ "id": "m1", "vi": "" }] }\n```'].join('\n\n');
    if (!fill(text)) return; warn = ''; setJob({ id: uid(), kind: 'tr', tid: id, text, key, ids: [], map: l.map(m => m.id), ts: Date.now(), n: turnEls().length, path: path() }); render('keep');
  }
  function takeVi(j, o) {
    const got = new Map(arr(o && o.messages).filter(Boolean).map(m => [j.map[+String(m.id || '').replace(/\D/g, '') - 1], clean(str(m.vi, 2000))])); let n = 0;
    edit(j.tid, x => x.msgs.forEach(m => { const v = got.get(m.id), y = v ? joinVi(m.text, v) : m.text; if (y !== m.text) { m.text = y; n++; } })); if (!n) toast('Chưa dịch được. Bấm Dịch thử lại nhé'); render('keep');
  }
  /* Bỏ loạt tin vừa rồi và nhờ AI viết lại, nói rõ vì sao */
  function rewrite(id, why, o = {}) {
    const t = byId(id); if (!t || getJob() || writing()) return; if (!atChat(t, { back: why })) return;
    const key = 'viết lại ' + uid(), text = [RMARK, `Mã yêu cầu: ${key}`, `Bỏ lượt trả lời vừa rồi của ${t.name}, coi như chưa gửi. Lý do: ${why}. Viết lại lượt đó cho đúng vai.`, ctx(t), o.old || '', HUMAN(t.name), SENSE(t), TYPES, FOLLOW(t), JOUT(t)].filter(Boolean).join('\n\n');
    if (!fill(text)) return;
    if (!o.job) edit(id, x => { const i = x.msgs.map(m => m.from).lastIndexOf('me'); x.msgs = x.msgs.filter((m, k) => k <= i || m.keep || m.from !== 'char'); x.odd = ''; x.gate = ''; });
    setJob({ id: uid(), kind: 'reply', tid: id, text, key, ids: [], ts: Date.now(), n: turnEls().length, path: path(), ...o.job }); warn = ''; render(true);
  }
  /* Không đợi char rảnh nữa: cho tin đã hẹn tới ngay */
  const hurry = id => { const t = byId(id), l = t.msgs.filter(m => !m.shown && m.cond), first = l.length && l[0].g; let at = Date.now(); if (!l.length) return rewrite(id, 'user muốn nhận trả lời ngay bây giờ. Hãy coi như lúc này rảnh và đặt should_send = true'); edit(id, x => { x.gate = ''; x.msgs.forEach(m => { if (!m.shown && m.cond && m.g === first) { at += typeMs(m); m.at = at; m.live = true; } }); }); render(true); };
  /* Char chưa trả lời thì gửi lại đúng các tin đó */
  function resend(id) {
    const t = byId(id); if (!t || getJob()) return; if (!atChat(t, { again: true })) return; const i = t.msgs.map(m => m.from === 'char' && m.shown && !m.k).lastIndexOf(true), l = t.msgs.slice(i + 1).filter(m => m.from === 'me' && !m.inc && m.k !== 'dial' && m.k !== 'hush'); if (!l.length) return;
    edit(id, x => { x.err = ''; x.msgs.forEach(m => { if (l.some(y => y.id === m.id)) { m.st = 'wait'; m.used = false; m.seen = false; } }); }); warn = ''; if (!writing()) queue(byId(id)); render(true);
  }
  /* Đọc lại câu trả lời mới nhất ngoài trang, khi lần trước đọc hụt */
  function reread(id) {
    const t = byId(id), m = t && t.msgs.filter(x => x.from === 'me' && x.st === 'sent').pop(); if (!m || getJob()) return;
    if (!atChat(t, { read: true })) return;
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
  const inView = e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && q.right > 4 && q.left < innerWidth - 4 && q.bottom > 0 && q.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
  /* Nút đóng của bảng Run settings, chỉ khi bảng thật sự đang chiếm màn hình */
  function panelShut() {
    return [...document.querySelectorAll('button')].find(b => {
      if (alien(b) || b.closest('.cdk-overlay-container,header')) return false; const n = [b.getAttribute('aria-label'), b.getAttribute('mattooltip'), b.textContent].map(x => (x || '').trim()).find(Boolean) || ''; if (!/^(close|đóng)(?!\p{L})/iu.test(n) || !inView(b)) return false;
      if (/settings|cài đặt/i.test(n) || b.closest('ms-run-settings,ms-right-side-panel,ms-sliding-right-panel')) return true;
      for (let p = b.parentElement, i = 0; p && i < 5; p = p.parentElement, i++) { if (p.querySelector('ms-chat-turn,ms-prompt-box')) return false; if (/run settings|cài đặt chạy/i.test(p.textContent)) return true; } return false;
    }) || null;
  }
  let swapAt = 0;
  async function shutPanel(need) { for (let i = 0, none = 0; i < 9 && none < need; i++) { await nap(i ? 220 : 60); const b = panelShut(); if (b) { none = 0; need = 2; b.click(); } else none++; } swapAt = Date.now(); }
  /* want: hàm chấm tên model, trả về số càng lớn càng hợp, 0 là bỏ */
  async function useModel(want) {
    const focus = shadow.activeElement; let opened = false, b = pickBtn(); pin(true);
    try {
      if (!b) { const g = panelBtn(); if (!g) return ''; g.click(); opened = true; b = await until(pickBtn, 2000); if (!b) return ''; }
      const now = nameOf(b); if (want(now) >= 1e6) return now;
      const before = new Set(document.querySelectorAll('button,[role=option],mat-option')); b.click();
      const rows = () => [...document.querySelectorAll('.cdk-overlay-container button,.cdk-overlay-container [role=option],.cdk-overlay-container mat-option,ms-model-carousel button,ms-model-carousel-row button,ms-sliding-right-panel button,[role=dialog] button,[role=listbox] [role=option]')].filter(e => seen(e) && !alien(e) && !e.closest('ms-model-selector') && (!before.has(e) || e.closest('.cdk-overlay-container'))).map(e => ({ e, n: nameOf(e) })).filter(x => x.n && want(x.n) > 0 && (want(x.n) >= 1e6 || !/\bpaid\b|requires? (an? )?api key|trả phí/i.test(x.e.textContent))).sort((x, y) => want(y.n) - want(x.n));
      if (!(await until(() => rows().length, 2500))) return ''; await nap(150); const hit = rows()[0]; if (!hit) return ''; hit.e.click();
      const same = () => { const y = pickBtn(); return y && nameOf(y) !== now && want(nameOf(y)) > 0 && nameOf(y); };
      return (await until(same, 2500)) || '';
    } catch { return ''; } finally {
      for (let i = 0; i < 2; i++) { const d = [...document.querySelectorAll('.cdk-overlay-backdrop')].filter(seen).pop(); if (!d) break; d.click(); await nap(200); }
      if (opened || innerWidth < 960) { await shutPanel(opened ? 2 : 1); await until(composer, 1200); } pin(false);
      if (focus && focus.isConnected && shadow.activeElement !== focus) focus.focus({ preventScroll: true });
    }
  }
  /* Bạn đang mở Run settings hay một bảng chọn của AI Studio: tool đứng yên, không cuộn, không đổi model */
  let pbAt = 0, pb = false;
  function panelBusy() { const n = Date.now(); if (n - pbAt < 400 && n >= pbAt) return pb; pbAt = n; pb = !swapping && ([...document.querySelectorAll('.cdk-overlay-backdrop')].some(seen) || (innerWidth < 960 && !!panelShut())); return pb; }
  /* Giữ nguyên bề ngang các lượt chat trong lúc bảng mở, để trình duyệt khỏi dàn lại cả cuộc chat */
  let pinAt = 0;
  function pin(on) {
    const d = document.documentElement; if (!on) { pinAt = 0; if (d.hasAttribute('data-ggmsg-pin')) d.removeAttribute('data-ggmsg-pin'); return; } if (innerWidth >= 960 || d.hasAttribute('data-ggmsg-pin')) return;
    const t = turnEls().findLast(x => x.getClientRects().length), w = t ? t.getBoundingClientRect().width : 0; if (w < 200) return; pinAt = Date.now(); d.style.setProperty('--ggw', w + 'px'); d.setAttribute('data-ggmsg-pin', '');
  }
  document.addEventListener('pointerdown', x => { if (innerWidth < 960 && x.target.closest && x.target.closest('button') && x.target.closest('button') === panelBtn()) { pin(true); pbAt = 0; } }, { passive: true, capture: true });
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; pin(false); } }); let lastW = innerWidth;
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
  let leaving = false;
  function leave() {
    if (leaving) return; const f = fastOn(), t = here(); if (!(narrow() && f && f.from) || call || getJob() || writing() || (t && t.msgs.some(m => m.st === 'wait' || (m.live && !m.shown)))) return open(false);
    leaving = true; app.classList.add('off'); goBack(); Promise.race([swapping, nap(6000)]).finally(() => { leaving = false; app.classList.remove('off'); open(false); });
  }
  let shutAt = 0;
  /* Bạn tự chọn model khác thì theo bạn, không trả lại model cũ nữa */
  function ownPick() { shutAt = 0; const f = fastOn(); if (!f || pressAt < swapAt) return; const b = pickBtn(), n = b && nameOf(b); if (n && flat(n) !== flat(f.to) && !flat(n).includes(flat(f.to)) && !flat(f.to).includes(flat(n))) save('fast', null); }
  function restTick() { if (isOpen() || call || getJob() || threads().some(t => t.path === path() && t.msgs.some(m => m.st === 'wait' || (m.live && !m.shown)))) { shutAt = 0; return; } if (!fastOn()) return; if (!shutAt) shutAt = Date.now(); else if (Date.now() - shutAt > 2500 && Date.now() - pressAt > 2500 && !document.hidden) { shutAt = 0; goBack(); } }
  /* AI Studio đòi API key (model trả phí hoặc hết lượt miễn phí): không đụng tới key hay thanh toán,
     chỉ đóng bảng đó rồi chuyển sang model miễn phí và gửi lại một lần. */
  const WALL = /\bapi[\s-]?key\b|khóa api|pay per request|upgrade to continue|out of free|paid (tier|project|model)|billing/i;
  function keyWall() { return [...document.querySelectorAll('mat-dialog-container,[role=dialog],[role=alertdialog],.cdk-overlay-container .cdk-overlay-pane')].filter(e => seen(e) && !alien(e) && e.textContent.length < 3000 && WALL.test(e.textContent)).pop() || null; }
  async function shutWall(d) {
    const b = [...d.querySelectorAll('button')].find(x => seen(x) && [x.getAttribute('aria-label'), x.textContent].some(n => /^\s*(close|cancel|dismiss|not now|no thanks|maybe later|đóng|hủy|huỷ|để sau)\s*$/i.test((n || '').replace(/^(close|cancel)\s+\1$/i, '$1'))));
    if (b) b.click(); else { (document.activeElement && d.contains(document.activeElement) ? document.activeElement : d).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true })); const k = [...document.querySelectorAll('.cdk-overlay-backdrop')].filter(seen).pop(); if (k) k.click(); }
    await until(() => !d.isConnected || !seen(d), 1500);
  }
  function sendAgain(free) {
    const j = getJob(); if (!j || phase === 'run') return; if (free) { if (speed() === 'off') save('speed', 'lite'); swapBad = 0; }
    const e = composer(); if (e && bare(e.value) !== bare(j.text) && !fill(j.text)) return; warn = ''; setJob({ ...j, again: 0, poke: false, pressed: 0, tried: false, stuck: false, wall: false, ts: Date.now() }); render('keep');
  }
  let shutting = false;
  function onWall(j) {
    if (shutting) return true; const d = !j.wall && keyWall(); if (!d) return false; shutting = true;
    shutWall(d).finally(() => { shutting = false; const k = getJob(); if (!k || k.id !== j.id || phase === 'run') return; if (speed() !== 'off' && !k.walled && !fastOn()) { setJob({ ...k, walled: true }); sendAgain(true); } else { setJob({ ...k, stuck: true, wall: true }); render('keep'); } });
    return true;
  }
  /* Chỉ khi bạn đã bật "Gửi luôn": mỗi lần bạn bấm gửi thì bấm Run đúng một lần, sau khi bạn ngừng gõ */
  function autoRun() {
    const j = getJob(); if (j && j.kind === 'story' && j.path === path() && phase !== 'run' && !j.sw && fastOn()) { goBack(); return; } if (!j || j.redo || j.kind === 'story' || j.path !== path() || phase === 'run' || !load('auto', true)) return;
    const now = Date.now(), e = composer(), mine = !!e && bare(e.value) === bare(j.text), again = j.again || 0;
    if (j.stuck) return;
    if (j.pressed) {
      if (onWall(j)) return;
      if (!j.tried && now - j.pressed > 3500 && mine && !writing()) { setJob({ ...j, tried: true }); for (const y of ['keydown', 'keyup']) e.dispatchEvent(new KeyboardEvent(y, { key: 'Enter', code: 'Enter', keyCode: 13, ctrlKey: true, bubbles: true, cancelable: true })); return; }
      if (now - j.pressed > 7000 && (mine || (e && !e.value.trim() && !writing() && !turnEls().some(x => isUser(x) && x.textContent.includes(RMARK) && bare(x.textContent).includes(bare(j.key || '')))))) { if (again < 2) { setBox(e, ''); setBox(e, j.text); setJob({ ...j, pressed: 0, tried: false, again: again + 1, ts: now }); } else { setJob({ ...j, stuck: true }); render('keep'); } }
      return;
    }
    if (swapping || goFast()) return;
    if ((j.kind === 'reply' && (drafts[j.tid] || '').trim() && now - typedAt < 8000) || writing()) return;
    if (!mine) { /* đổi model xong AI Studio có khi xóa trắng ô chat */ if (e && (!e.value.trim() || ours(e.value)) && now - j.ts > 400 && again < 4) { setBox(e, j.text); setJob({ ...j, again: again + 1, ts: now }); } else if (now - j.ts > 9000) { setJob({ ...j, stuck: true }); render('keep'); } return; }
    if (now - j.ts < (j.call ? 100 : speed() === 'off' ? 2200 : 150)) return;
    const b = runBtn(); if (b) { setJob({ ...j, pressed: now }); clock.run = now; b.click(); } else { if (now - j.ts > 2500 && !j.poke) { setBox(e, j.text); setJob({ ...j, poke: true }); } if (now - j.ts > 9000) { setJob({ ...j, pressed: now, stuck: true }); render('keep'); } }
  }
  function dropMine(id, mid) {
    const j = getJob(), t = edit(id, x => (x.msgs = x.msgs.filter(m => m.id !== mid))), left = t.msgs.filter(m => m.st === 'wait');
    if (j && j.tid === id && j.kind === 'reply') { if (phase === 'run') { /* đã gửi đi rồi */ } else if (!left.length) { unfill(j); setJob(null); } else { const l = fresh(t), text = replyMsg(t, l); if (phase !== 'run' && fill(text)) setJob({ ...j, text, key: left[left.length - 1].text, ids: l.map(m => m.id) }); } }
    drawPill(); render(true);
  }
  function toStory(t) {
    const l = [...missed(t), ...fresh(t)].filter((m, i, a) => a.findIndex(y => y.id === m.id) === i).sort((a, b) => a.at - b.at); if (!l.length) return toast('Không có tin nào mới để đưa vào truyện');
    if (t.path !== path()) { if (called(t, guess())) bind(t); else return toast(`Hãy mở cuộc chat của ${t.name} trước`); }
    const text = storyMsg(t, l), n = turnEls().length; if (!fill(text)) return;
    setJob({ id: uid(), kind: 'story', tid: t.id, text, ids: l.map(m => m.id), ts: Date.now(), n, path: path() }); open(false);
  }
  function slowNote() {
    const c = clock, z = c.done || 0; if (!c.ask || !c.run || !z) return ''; const f = x => (Math.max(0, x) / 1000).toFixed(1).replace('.', ',') + ' giây', a = c.first || z, b = c.msg || z;
    return `Lượt gần nhất${fastOn()?.to ? ` (${fastOn().to})` : ''}: chuẩn bị ${f(c.run - c.ask)}, đợi AI bắt đầu viết ${f(a - c.run)}, viết tin đầu ${f(b - a)}, viết nốt ${f(z - b)}.`;
  }
  function vInfo(t) {
    const wait = t.msgs.filter(m => !m.shown).length, show = document.documentElement.hasAttribute('data-ggmsg-show');
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => { const f = file.files[0]; if (f) crop(f).then(p => { edit(t.id, x => (x.pic = p)); render('keep'); }, () => toast('Không đọc được ảnh này')); } });
    const item = (n, f, x, c = '') => h('button', { class: 'item ' + c, onclick: f }, h('span', {}, n), x && h('em', {}, x), !x && !c && ico('right', 18));
    return [h('header', { class: 'top' }, ib('back', 'Quay lại', () => go('chat')), h('div', { class: 'who' }, h('b', {}, 'Thông tin'))),
      h('div', { class: 'body' }, h('div', { class: 'form' }, file, h('button', { class: 'pic', 'aria-label': 'Đổi ảnh đại diện', onclick: () => file.click() }, av(t, 'xl'), h('i', {}, ico('cam', 18))),
        h('label', {}, 'Tên trên tin nhắn', h('input', { type: 'text', value: t.name, enterkeyhint: 'done', onkeydown: e => { if (e.key === 'Enter') e.target.blur(); }, maxlength: 40, onchange: e => { const v = e.target.value.trim(); if (!v) return (e.target.value = byId(t.id).name); app.querySelector('.pic .av').replaceWith(av((rename(t.id, v), byId(t.id)), 'xl')); toast(`Đã đổi tên thành ${v}`); } })),
        t.pic ? h('button', { class: 'btn', style: 'justify-self:center;margin-top:-8px', onclick: () => { edit(t.id, x => (x.pic = '')); render('keep'); } }, themePic(t) ? 'Dùng ảnh của theme' : 'Bỏ ảnh này') : themePic(t) && h('p', { class: 'hint', style: 'text-align:center;margin-top:-10px' }, 'Ảnh lấy từ theme. Chạm vào ảnh để đổi.'),
        h('div', { class: 'lb' }, 'Màu', h('div', { class: 'sws' }, swatches(t.color, c => { edit(t.id, x => (x.color = c)); render('keep'); }))),
        slowNote() && h('p', { class: 'hint' }, slowNote()),
        h('div', { class: 'card' }, item('Gửi luôn, không cần bấm Run', () => { save('auto', !load('auto', true)); render('keep'); }, load('auto', true) ? 'Đang bật' : 'Đang tắt'), item('Model khi nhắn và gọi', () => { const k = Object.keys(SPEED); save('speed', k[(k.indexOf(speed()) + 1) % k.length]); swapBad = 0; render('keep'); }, SPEED[speed()]), item('Tính cách khi nhắn tin', () => { winDraft = null; go('prof'); }), item('Đưa tin nhắn vào truyện', () => toStory(t)), item('Thêm tin viết sẵn', () => go('hand')), item('Tiếng khi nhắn và gọi', () => { const k = ['', ...Object.keys(TONGUE)], v = k[(k.indexOf(t.lang || '') + 1) % k.length]; edit(t.id, x => { x.lang = v; if (!v) { x.langAI = ''; x.langChk = false; } }); render('keep'); }, t.lang ? TONGUE[t.lang][0] : `Tự động${tongue(t) ? ', ' + TONGUE[tongue(t)][0].toLowerCase() : ''}`), item(`Nhờ ${t.name} gọi cho mình`, () => { go('chat'); hello(t.id, true); }), item('Chọn giọng', () => pickVoice(t)), item('Chuông và rung khi có cuộc gọi', () => { save('bell', !load('bell', true)); render('keep'); }, load('bell', true) ? 'Đang bật' : 'Đang tắt'),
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
        ...[['Nhịp nói khi gọi', 'pace', ['Chậm', 'Vừa', 'Nhanh']], ['Độ cao giọng', 'pitch', ['Hơi thấp', 'Vừa', 'Hơi cao']], ['Độ to', 'volume', ['Nhỏ nhẹ', 'Vừa', 'To']], ['Khi gọi thì', 'talk', ['Ít nói', 'Vừa', 'Nói liên tục']]].map(([n, k, l]) => h('div', { class: 'lb' }, n, chips([[`Theo prompt${t.way?.[k] ? ', ' + l[WAY[k].indexOf(t.way[k])].toLowerCase() : ''}`, ''], ...l.map((x, i) => [x, WAY[k][i]])], (t.wayMy || {})[k] || '', v => { edit(t.id, x => (x.wayMy = { ...(x.wayMy || {}), [k]: v })); render('keep'); }))),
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
  function drawBadge() { const n = threads().reduce((a, t) => a + unread(t), 0); const v = n > 99 ? '99+' : String(n); if (badge.hidden !== !n) badge.hidden = !n; if (badge.textContent !== v) badge.textContent = v; }
  let pillSig = '', phase = '';
  function drawPill() {
    const j = getJob(), t = j && byId(j.tid), on = !!t && j.path === path() && !(isOpen() && (narrow() || j.kind === 'reply'));
    const pc = t && picOf(t) ? 1 : 0, x = !on || (!warn && !j.stuck && j.kind !== 'story' && load('auto', true)) ? '' : warn || (phase === 'run' ? (j.kind === 'plan' ? `${t.name} đang soạn tin, bạn đợi một chút` : `${t.name} đang nhập…`) : j.kind === 'tr' ? 'Đã điền yêu cầu dịch. Bấm Run để gửi' : j.kind === 'plan' ? `Đã điền sẵn. Bấm Run để ${t.name} soạn tin` : 'Tin của bạn đã nằm trong ô chat. Bấm Run để gửi');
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
  const outWay = (t, tel) => { const w = wayOf(t); return { pace: w.pace, pitch: w.pitch, volume: w.volume, state: tel && call && call.tid === t.id ? call.state || '' : '' }; };
  function speakOut(t, items, tel, on) { tellWho(t); const id = uid(), v = { id, on }; const old = voiceJob; voiceJob = v; if (old) old.on('stop', 0, ''); send2('say', { id, name: t.name, path: t.path, tel, way: outWay(t, tel), items: items.map(m => ({ text: m.text, tone: m.tone })) }); setTimeout(() => { if (voiceJob === v && !v.heard) { voiceJob = null; on('error', 0, 'Đọc Thoại chưa phản hồi. Hãy tải lại trang.'); } }, 2500); }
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
    if (live) { hush(); beginCall(t, 'ring', { mid: m.id, open: m.lines || [], tone: m.tone, state: m.state || '', until: now + (m.rings || 5) * 5000, by: 'char' }); bell(true); if (t.path === path() && load('auto', true) && !getJob()) goFast(); }
  }
  function beginCall(t, st, o) { call = { tid: t.id, cid: uid(), st, at: Date.now(), lines: [], q: [], mute: false, ...o }; host.style.setProperty('--c', t.color); push.hidden = true; float(); fit(); drawCall(true); }
  function connect() { const t = byId(call.tid); bell(false); call.st = 'on'; call.start = Date.now(); edit(t.id, x => (x.oncall = { cid: call.cid, start: call.start, by: call.by })); }
  function answer() {
    const c = call, t = byId(c.tid); connect(); const ln = c.open.map((text, i) => ({ id: uid(), at: Date.now() + i, from: 'char', k: 'voice', dur: `0:${p2(Math.min(59, Math.max(2, Math.round(bareCue(text).length / 12))))}`, text, tone: c.tone, shown: true, read: true, inc: true, cid: c.cid }));
    edit(t.id, x => { x.msgs = x.msgs.filter(m => m.id !== c.mid); x.msgs.push(...ln); }); drawCall(true); utterAll(ln);
  }
  /* Câu bắt máy có sẵn: AI viết cho từng char một lần, chưa có thì theo thứ tiếng char hay nói. Nhờ vậy không phải đợi AI mới nhấc máy. */
  function helloOf(t) {
    const k = tongue(t), own = arr(t.hello).filter(x => !offTongue(k, x)); if (own.length) return own[Math.floor(Math.random() * own.length)];
    return { ko: '여보세요? (Alo?)', ja: 'もしもし？ (Alo?)', zh: '喂？ (Alo?)', ru: 'Алло? (Alo?)', en: 'Hello? (Alo?)', fr: 'Allô ? (Alo?)' }[k] || 'Alo?';
  }
  const takeWay = (id, o) => { const w = readWay(o.call_style); if (w) edit(id, x => (x.way = w)); };
  function takeTongue(id, o) { takeWay(id, o);
    const k = readLang(o.char_lang), w = str(o.char_traits, 200).trim(), t = byId(id); if (!t) return;
    if (k && !t.lang && k !== t.langAI) edit(id, x => { if (x.langAI) x.langChk = true; x.langAI = k; }); else if (k && k === 'vi') edit(id, x => (x.langChk = true)); if (w.length > 3 && !t.traits) edit(id, x => (x.traits = w));
  }
  /* Báo tính cách cho Tool Voice Char để giọng diễn đúng kiểu người, khỏi phải mở System instructions */
  const told = {}; function tellWho(t) { const x = t.traits || t.style; if (!x || told[t.id] === x + t.name || !canSay()) return; told[t.id] = x + t.name; send2('who', { name: t.name, path: t.path, text: `Tính cách: ${x}` }); }
  function keepHello(id, o) { const l = arr(o.hello_lines).map(y => clean(str(y, 90))).filter(y => y && !META.test(y) && !offTongue(tongue(byId(id)), y)).slice(0, 4); if (l.length) edit(id, y => { y.hello = l; }); }
  function pickUp() {
    const c = call; if (!c || c.st !== 'dial' || !c.hello) return; connect(); const m = { id: uid(), at: Date.now(), from: 'char', k: 'voice', dur: '0:02', text: c.hello, tone: '', shown: true, read: true, used: true, inc: true, cid: c.cid };
    edit(c.tid, x => x.msgs.push(m)); drawCall(true); utterAll([m]);
  }
  function dial(id) {
    let t = byId(id); if (!t || call) return; if (!atChat(t, { dial: true })) return; t = byId(id);
    if (!load('auto', true)) return toast('Bật "Gửi luôn, không cần bấm Run" trong phần thông tin của char để gọi điện');
    if (getJob() || writing()) return toast(`Đợi ${t.name} trả lời xong đã nhé`);
    hush(); const hello = busyAt(t, Date.now()) ? '' : helloOf(t); beginCall(t, 'dial', { by: 'me', hello }); if (!sayMe('gọi điện tới', 'dial')) { call = null; callEl.hidden = true; return; } bell(true); drawCall();
    if (hello) { const c = call; tellWho(t); if (canSay()) send2('warm', { name: t.name, path: t.path, way: outWay(t, true), items: [{ text: hello }] }); setTimeout(() => { if (call === c) pickUp(); }, 1500 + Math.random() * 1100); }
  }
  function sayMe(text, k) {
    const c = call, t = byId(c.tid), m = { id: uid(), at: Date.now(), from: 'me', st: 'wait', shown: true, read: true, text, inc: true, cid: c.cid, ...(k ? { k } : {}) }, busy = getJob() || writing();
    if (!busy && !queue({ ...t, msgs: [...t.msgs, m] })) return false; edit(t.id, x => x.msgs.push(m)); return true;
  }
  function callAnswer(t, o, plainL, j = {}) {
    const c = call; if (t.prof) edit(t.id, y => { y.sent = sentKey(y); });
    if (!c || c.tid !== t.id || c.st === 'ring') return;            // bạn đã cúp máy trước khi char kịp nói
    let l = (plainL || arr(o.messages).slice(j.got || 0).map(m => readMsg(t, m))).filter(m => m && m.text && (!m.k || m.k === 'voice') && !META.test(m.text)).slice(0, 6); if (o.should_send === false) l = [];
    if (c.st === 'dial' && c.hello) pickUp(); takeTongue(t.id, o); keepHello(t.id, o);
    if (c.st === 'dial') { if (!l.length) { const why = REASON[o.gate_reason]; edit(t.id, x => { x.msgs = x.msgs.filter(m => m.cid !== c.cid); x.msgs.push({ id: uid(), at: Date.now(), from: 'char', k: 'call', none: true, shown: true, read: true, used: true }); }); bell(false); call = null; callEl.hidden = true; toast(`${t.name} không bắt máy${why ? ', ' + why : ''}`); view = 'chat'; tid = t.id; if (isOpen()) render(true); else open(true); return; } connect(); }
    c.bye = o.hang_up === true; if (typeof o.voice_state === 'string') c.state = o.voice_state.slice(0, 80); c.sil = c.bye ? [] : readSil(byId(t.id), o); c.idle = 0; if (!l.length) { if (!c.talk && c.bye) hangUp('char'); return drawCall(); } callSay(t, l);
  }
  function callSay(t, l) {
    const c = call; l = l.filter(m => m.text && (!m.k || m.k === 'voice')); if (!l.length) return; if (c.st === 'dial') { if (c.hello) pickUp(); else connect(); }
    if (c.hello && !c.met) { c.met = true; const w = x => bare(bareCue(x).replace(/[（(][^（()）]*[）)]/g, '')); if (w(l[0].text) === w(c.hello)) l = l.slice(1); if (!l.length) return; } const ln = l.map((m, i) => ({ id: uid(), at: Date.now() + i, from: 'char', k: 'voice', dur: `0:${p2(Math.min(59, Math.max(2, Math.round(bareCue(m.text).length / 12))))}`, text: m.text, tone: m.tone || '', shown: true, read: true, used: true, inc: true, cid: c.cid }));
    edit(t.id, x => x.msgs.push(...ln)); drawCall(); utterAll(ln);
  }
  /* Nói lần lượt. Không có Đọc Thoại hoặc đang tắt tiếng thì hiện chữ theo nhịp nói. */
  function utterAll(ln) {
    const c = call; if (!c) return; if (c.talk) { c.q.push(...ln); return; } if (!ln.length) { if (c.bye) hangUp('char'); return; }
    c.talk = true; let shownN = 0; const t = byId(c.tid), show = i => { while (shownN <= i && shownN < ln.length) c.lines.push({ text: ln[shownN++].text }); drawCall(); };
    const over = () => { if (call !== c || !c.talk) return; c.talk = false; show(ln.length - 1); const q = c.q.splice(0); if (q.length) return utterAll(q); if (c.bye) setTimeout(() => { if (call === c) hangUp('char'); }, 900); drawCall(); };
    const byText = () => { const step = () => { if (call !== c || !c.talk) return; if (shownN >= ln.length) return over(); show(shownN); setTimeout(step, Math.min(6000, 1100 + bareCue(ln[shownN - 1].text).length * 65)); }; step(); };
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
      const b = (cls, ic, n, f) => h('button', { class: cls, onclick: f }, h('i', {}, ico(ic, 26)), n), stt = h('p', { class: 'stt', role: 'status' }), cap = h('div', { class: 'cap', 'aria-live': 'polite' }), far = !(t.path === path() || relay(t)) || !load('auto', true);
      const ta = h('textarea', { rows: 1, placeholder: far ? `Mở cuộc chat của ${t.name} để nói tiếp` : 'Gõ lời bạn nói', 'aria-label': 'Lời bạn nói', disabled: far, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); go1(); } } }), go1 = () => { const x = ta.value.trim(); if (!x || !call || call.st !== 'on') return; call.sil = []; call.push = 0; call.idle = 0; if (!sayMe(x)) return; call.lines.push({ me: true, text: x }); ta.value = ''; drawCall(); };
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
  /* Char nói thêm khi bạn im: người nói nhiều thì nói luôn, người khác đợi, thấy bạn đang gõ thì nhường */
  function silence(c) {
    const t = byId(c.tid), chat = wayOf(t).talk === 'chatty', now = Date.now(); if (c.st !== 'on' || c.talk || c.bye || getJob() || writing() || document.hidden || warn || bad) { c.idle = 0; return; }
    if (!chat && callEl.querySelector('textarea')?.value.trim()) { c.idle = now; return; } c.idle = c.idle || now; const gone = now - c.idle, next = (c.sil || [])[0];
    if (next) { if (gone < next.after) return; c.sil.shift(); c.idle = 0; const m = { id: uid(), at: now, from: 'char', k: 'voice', dur: `0:${p2(Math.min(59, Math.max(2, Math.round(bareCue(next.text).length / 12))))}`, text: next.text, tone: next.tone, shown: true, read: true, inc: true, cid: c.cid }; edit(t.id, x => x.msgs.push(m)); utterAll([m]); return; }
    if (chat && (c.push || 0) < 4 && gone > 1800 && load('auto', true) && (t.path === path() || relay(t))) { c.push = (c.push || 0) + 1; c.idle = 0; sayMe('user im lặng', 'hush'); }
  }
  const readSil = (t, o) => arr(o.if_silent).slice(0, 3).map(y => ({ after: Math.min(20, Math.max(.6, +(y || {}).after_sec || 7)) * 1000, text: mend(t, tongue(t), clean(str((y || {}).transcript, 500))), tone: str((y || {}).tone_hint, 120) })).filter(y => y.text && !META.test(y.text));
  function callTick() {
    const c = call; if (!c) return; if (!byId(c.tid)) { bell(false); call = null; callEl.hidden = true; return; }
    if (c.st === 'ring' && Date.now() > c.until) return hangUp('');
    if (c.st === 'dial' && !getJob()) return hangUp(''); silence(c); if (call === c) drawCall();
  }
  /* Trang bị tải lại giữa cuộc gọi: chốt lại thành một cuộc gọi đã xong hoặc gọi nhỡ */
  for (const { id, oncall, msgs } of threads()) if (oncall || msgs.some(m => m.k === 'ring' && m.shown)) edit(id, x => { const o = x.oncall; delete x.oncall; x.msgs.forEach(m => { if (m.k === 'ring' && m.shown) miss(m); }); if (o) { const l = x.msgs.filter(m => m.cid === o.cid), z = l.length ? l[l.length - 1].at : o.start; x.msgs.push({ id: uid(), at: z + 1, from: 'char', k: 'call', len: lenOf(z - o.start), cid: o.cid, shown: true, read: true }); } });

  /* ================= Giữ chỗ đang đọc trong truyện =================
     Lúc nhắn riêng, AI Studio cuộn xuống lượt mới (đang được che) và gỡ chữ của các lượt ở xa, nên thoát ra có thể thấy trang trống.
     Mở khung thì nhớ chỗ đang đọc, đóng khung thì đưa về đúng chỗ và đợi tới khi thấy chữ. */
  let spot = null, eyeTill = Date.now() + 2e4, eyeN = 0, eyeBack = false;
  const tales = () => turnEls().filter(t => !t.hasAttribute('data-ggmsg'));
  let scEl = null, scAt = 0;
  function scroller() { const n = Date.now(); if (scEl && scEl.isConnected && n - scAt < (scEl === document.scrollingElement ? 500 : 4000) && n >= scAt) return scEl; scAt = n; return (scEl = findScroller()); }
  function findScroller() { for (let e = turnEls()[0]?.parentElement; e && e !== document.body; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll|overlay/.test(getComputedStyle(e).overflowY)) return e; return document.scrollingElement; }
  function band() { const e = scroller(), a = e === document.scrollingElement ? { top: 0, bottom: innerHeight } : e.getBoundingClientRect(), c = composer(), y = c ? c.getBoundingClientRect().top : innerHeight; return [Math.max(0, a.top), Math.min(innerHeight, a.bottom, y > innerHeight * .4 ? y : innerHeight)]; }
  const inBand = (t, [a, b]) => { const q = t.getBoundingClientRect(); return q.height > 0 && Math.min(q.bottom, b) - Math.max(q.top, a) > 24; };
  /* AI Studio chừa một khoảng trống lớn dưới lượt cuối để câu trả lời dài có chỗ hiện. Lượt cuối đang được che còn một dòng
     nên khoảng đó thành cả màn hình trắng: đo rồi dẹp đi, còn sót thì không cho cuộn quá cuối truyện. */
  const FULL = 'img,video,canvas,svg,textarea,input,button,iframe,ms-chat-turn';
  function lastHidden() { const l = turnEls(), z = l[l.length - 1]; return z && z.hasAttribute('data-ggmsg') && !document.documentElement.hasAttribute('data-ggmsg-show') ? l.findLast(x => x.getClientRects().length) || z : null; }
  function trimBlank() {
    if (Date.now() - pull.t < 1500) return; const near = lastHidden(); if (near && near.getClientRects().length && near.getBoundingClientRect().bottom > band()[1] + 200) return;
    const z = lastHidden(), e = z && scroller(), was = document.querySelectorAll('[data-ggblank]'); if (!z || !e || writing() || !z.getClientRects().length) { if (!z || writing()) was.forEach(x => x.removeAttribute('data-ggblank')); return; }
    const put = (x, k) => { if (x.getAttribute('data-ggblank') !== k) x.setAttribute('data-ggblank', k); }, box = x => x.getBoundingClientRect();
    for (let p = z; p && p !== e && e.contains(p); p = p.parentElement) {
      for (let q = p.nextElementSibling; q; q = q.nextElementSibling) if (box(q).height > 160 && !q.textContent.trim() && !q.matches(FULL) && !q.querySelector(FULL)) put(q, 'gone');
      const a = p.parentElement; if (!a || a === e) break; let end = 0; for (const c of a.children) { const g = box(c); if (g.height) end = Math.max(end, g.bottom); } const cs = getComputedStyle(a);
      if (box(a).bottom - end > 160 || parseFloat(cs.marginBottom) > 160) put(a, 'slack');
    }
    if (e !== document.scrollingElement && parseFloat(getComputedStyle(e).paddingBottom) > 160) put(e, 'pad');
    clearTimeout(calm); calm = setTimeout(settleEnd, 180);
  }
  /* Đáy thật: ngay dưới lượt cuối (và dòng lưu ý của AI Studio) */
  let holding = false, calm = 0, finger = false;
  const settleEnd = () => { if (finger || panelBusy()) { calm = setTimeout(settleEnd, 180); return; } holdEnd(); };
  document.addEventListener('touchstart', () => { finger = true; }, { passive: true, capture: true });
  for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, x => { finger = x.touches.length > 0; }, { passive: true, capture: true });
  function holdEnd() {
    const z = lastHidden(); if (holding || !z || isOpen() || call || writing() || !z.getClientRects().length) return; const e = scroller(), over = band()[1] - 56 - z.getBoundingClientRect().bottom;
    if (over > (band()[1] - band()[0]) * .3 && e.scrollTop > 1) { holding = true; e.scrollTop -= Math.min(over, e.scrollTop); requestAnimationFrame(() => { holding = false; }); }
  }
  document.addEventListener('scroll', x => { if (!swapping && !(pinAt || pb) && x.target === (scroller() === document.scrollingElement ? document : scEl)) if (!noYank()) { clearTimeout(calm); calm = setTimeout(settleEnd, 180); } }, { capture: true, passive: true });
  /* Phần truyện đang thấy trên màn hình có đủ để đọc không */
  const enough = (l, [a, b]) => { let n = 0, all = 0; for (const t of l) { const q = t.getBoundingClientRect(), v = Math.min(q.bottom, b) - Math.max(q.top, a); all += q.height; if (v > 24 && textOf(t)) n += v; } return n >= Math.min((b - a) * .35, all * .8); };
  function keepView() { const b = band(), t = tales().find(x => inBand(x, b) && textOf(x)); spot = t ? { el: t, id: t.id, top: t.getBoundingClientRect().top, path: path() } : spot && spot.path === path() ? spot : null; }
  function backView() { eyeTill = Date.now() + 2e4; eyeN = 0; eyeBack = true; setTimeout(() => { trimBlank(); lookAgain(); }, 80); }
  function lookAgain() {
    if (isOpen() || call || swapping || document.hidden || Date.now() > eyeTill || eyeN > 9 || writing() || !document.querySelector('ms-chat-turn[data-ggmsg]') || document.documentElement.hasAttribute('data-ggmsg-show')) return;
    const every = tales(), l = every.filter(x => x.getClientRects().length); if (!every.length) return;
    /* Theme ẩn bớt tin cũ và đếm cả lượt nhắn riêng: đoạn truyện bị ẩn hết thì bấm "hiện thêm" của theme */
    if (l.filter(x => !isUser(x)).length < 1) { const m = [...document.querySelectorAll('.lmp-older button')].find(x => /thêm/i.test(x.textContent)) || document.querySelector('.lmp-older button'); eyeN++; if (m) { m.click(); setTimeout(lookAgain, 400); } return; }
    const b = band(); if (!eyeBack && enough(l, b)) return;
    const e = scroller(), at = spot && spot.path === path() && (spot.el.isConnected ? spot.el : spot.id && document.getElementById(spot.id)), t = at && l.includes(at) && eyeN < 4 ? at : l[l.length - 1], q = t.getBoundingClientRect();
    /* Về chỗ cũ; không có chỗ cũ thì cho cuối đoạn truyện nằm ngay trên ô nhập */
    e.scrollTop += t === at ? q.top - spot.top : q.height > b[1] - b[0] ? q.bottom - b[1] + 12 : q.top - b[0] - 12; eyeBack = false; eyeN++;
    if (eyeN > 1) { e.scrollTop += eyeN % 2 ? 6 : -6; window.dispatchEvent(new Event('resize')); } e.dispatchEvent(new Event('scroll', { bubbles: true })); setTimeout(lookAgain, 350);
  }
  /* Theme chỉ giữ vài lượt cuối và đếm cả lượt nhắn riêng đang ẩn, nên có lúc cả màn hình không còn đoạn truyện nào.
     Lúc nào cũng canh: thiếu truyện thì bấm "hiện thêm" của theme, đang trắng thì đưa về cuối truyện. */
  let fillAt = 0, fillN = 0, fillPath = '';
  function fillTale() {
    if (isOpen() || call || document.hidden || writing() || !document.documentElement.hasAttribute('data-ggmsg-rest') || document.documentElement.hasAttribute('data-ggmsg-show') || !document.querySelector('ms-chat-turn[data-ggmsg]')) return;
    const seen = () => { const o = [], l = turnEls(); for (let i = l.length - 1; i >= 0 && o.length < 2; i--) if (!l[i].hasAttribute('data-ggmsg') && l[i].getClientRects().length && !isUser(l[i])) o.unshift(l[i]); return o; }, had = seen().length; if (had >= 2) { fillN = 0; return; }
    if (fillPath !== path()) { fillPath = path(); fillN = 0; } if (fillN > 40 || Date.now() - fillAt < 200) return;
    const bar = [...document.querySelectorAll('.lmp-older button')].find(x => !x.hidden && /hiện thêm/i.test(x.textContent)); if (!bar) return;
    fillAt = Date.now(); fillN++; bar.click(); const l = seen(); if (l.length < 2) setTimeout(fillTale, 220);
    if (!had) wiped = Date.now(); if (l.length && Date.now() - wiped < 1500) toEnd(l[l.length - 1]);
  }
  let wiped = 0;
  function toEnd(z) { const go = () => { if (!z.isConnected || finger) return; const e = scroller(), b = band(); e.scrollTop += z.getBoundingClientRect().bottom - b[1] + 12; }; go(); setTimeout(go, 150); setTimeout(go, 500); }
  /* Bạn tự cuộn thì tool thôi không chỉnh nữa */
  let pull = { t: 0, dir: 0, y: 0 }, lastTop = 0, pressAt = 0;
  const mineOnly = x => x.isTrusted && !x.composedPath().includes(host);
  document.addEventListener('touchstart', x => { if (mineOnly(x)) pull = { t: Date.now(), dir: 0, y: x.touches[0]?.clientY || 0 }; }, { passive: true, capture: true });
  document.addEventListener('pointerdown', x => { if (mineOnly(x)) { pull.dir = 0; pressAt = Date.now(); } }, { passive: true, capture: true });
  for (const n of ['wheel', 'touchmove']) document.addEventListener(n, x => {
    if (!mineOnly(x)) return; eyeTill = 0; eyeBack = false; const y = n === 'wheel' ? 0 : x.touches[0]?.clientY || 0, d = n === 'wheel' ? x.deltaY : pull.y - y; pull = { t: Date.now(), dir: Math.abs(d) > 1 ? Math.sign(d) : pull.dir, y };
  }, { passive: true, capture: true });
  /* Bạn vừa kéo lên mà trang tự nhảy phắt xuống cuối: đưa về chỗ bạn đang đọc */
  function noYank() {
    const e = scroller(), now = e.scrollTop, was = lastTop; lastTop = now; if (now - was < 350 || pull.dir >= 0 || Date.now() - pull.t > 8000 || isOpen() || call || writing() || !lastHidden() || lastHidden().getBoundingClientRect().bottom > innerHeight + 60) return false; e.scrollTop = was; lastTop = was; return true;
  }

  /* ================= Nhịp chạy ================= */
  /* Ngoài trang chỉ để lại một dòng "Đang chat". Các lượt cũ ẩn hẳn. Chỉ ẩn bằng CSS, chat không bị sửa hay xóa. */
  let kept = null;
  const keptIds = () => kept && kept.path === path() ? kept.ids : (kept = { path: path(), ids: new Map((load('hid', {})[path()] || []).map(x => [x, 1])) }).ids;
  function saveKept() { const all = load('hid', {}); delete all[path()]; const ks = Object.keys(all); while (ks.length > 29) delete all[ks.shift()]; const ids = [...keptIds().keys()].slice(-400); if (ids.length) all[path()] = ids; save('hid', all); }
  /* Vị trí của các lượt nhắn riêng, đếm từ đầu chat. Chỉ tin khi mã lượt không còn khớp và đã thấy tận mắt một lượt đúng. */
  let spotP = '', spots = null, spotOk = 0, idWas = new Set();
  function spotsNow(l) {
    if (spotP !== path()) { spotP = path(); spotOk = 0; idWas = new Set(load('hid', {})[path()] || []); const o = load('hix', {})[path()]; spots = o && Array.isArray(o.l) ? { n: o.n, l: new Set(o.l) } : null; }
    if (!spots || spotOk < 0 || l.length < spots.n) return null; if (!spotOk && l.some(t => t.id && idWas.has(t.id))) spotOk = -1; return spotOk > 0 ? spots.l : null;
  }
  function saveSpots(l, on) { const ix = []; l.forEach((t, i) => { if (on.has(t) || (spots && spotOk >= 0 && l.length >= spots.n && spots.l.has(i))) ix.push(i); }); const all = load('hix', {}), o = all[path()]; if (!ix.length || (o && o.n === l.length && o.l.length === ix.length)) return; delete all[path()]; const ks = Object.keys(all); while (ks.length > 29) delete all[ks.shift()]; all[path()] = { n: l.length, l: ix.slice(-600) }; save('hix', all); }
  /* Nhắn xong, đóng khung là đoạn nhắn riêng biến hẳn khỏi trang. Đang đợi char trả lời thì để lại một dòng, vì AI Studio chỉ vẽ chữ của lượt đang thấy. */
  function rest() { const j = getJob(), on = !isOpen() && !call && !(j && j.path === path()), d = document.documentElement; if (d.hasAttribute('data-ggmsg-rest') !== on) d.toggleAttribute('data-ggmsg-rest', on); }
  let again1 = false, wakeT = 0, wakeN = 0;
  /* Vừa giấu xong một loạt thì chỗ trống thành truyện chưa vẽ chữ: gọi AI Studio vẽ ngay, chỉ nhích 1 px để bạn không thấy nhảy */
  function wake(first) {
    if (first) wakeN = 0; clearTimeout(wakeT); wakeT = setTimeout(() => {
      if (isOpen() || call || finger || document.hidden || writing() || panelBusy() || Date.now() - pull.t < 1500) return; fillTale(); const l = tales().filter(x => x.getClientRects().length); if (!l.length || enough(l, band()) || ++wakeN > 14) return;
      const e = scroller(); trimBlank(); holdEnd(); e.scrollTop += wakeN % 2 ? -1 : 1; e.dispatchEvent(new Event('scroll', { bubbles: true })); if (wakeN % 3 === 0) window.dispatchEvent(new Event('resize')); wake();
    }, first ? 40 : 130);
  }
  let look = new WeakMap(), stale = new Set(), anew = true, boxed = false, coverP = '';
  const noTag = x => x.replace(/^\s*(?:user|model|you|bạn|người dùng|mô hình)?\s*[•·|]?\s*(?:\d{1,2}[:h]\d{2}(?:\s*[AP]\.?M\.?)?)?\s*/i, '').trim();
  function glance(t) {
    const c = t.textContent, u = isUser(t), drawn = c.length > 400 || !!noTag(textOf(t)) && !(t.id && keptIds().has(t.id) && c.length < 160 && !c.includes('{'));
    return { u, empty: !drawn, after: !u ? '' : c.includes(MARK) ? 'plan' : c.includes(RMARK) && c.includes('khối mã') ? 'reply' : '', plan: !u && /\d{4}-\d\d-\d\d \d\d:\d\d \|/.test(c), own: !u && c.includes('{') && /"should_send"\s*:|"messages"\s*:\s*\[\s*\{\s*"(?:type|id)"/.test(c) };
  }
  function cover(all) {
    rest(); boxCheck(); if (coverP !== path()) { coverP = path(); all = true; } if (all) { look = new WeakMap(); anew = true; } if (!anew && !stale.size) return;
    let after = '', fresh = false; const list = [], ids = keptIds(), old = stale; stale = new Set(); anew = false;
    const set = (t, k, v) => { if (v === null) { if (t.hasAttribute(k)) t.removeAttribute(k); } else if (t.getAttribute(k) !== v) t.setAttribute(k, v); };
    const every = turnEls(); let ix = -1, near = spotsNow(every), hid = 0, bareU = null;
    for (const t of every) {
      ix++; let g = look.get(t); if (!g || old.has(t)) look.set(t, g = glance(t)); const u = g.u;
      /* Trang có thể tạm gỡ chữ của lượt ở xa: khi đó tin theo dấu đã ghi trước */
      if (g.empty) { const k = t.getAttribute('data-ggkind') || ((t.id && ids.has(t.id)) || near?.has(ix) ? 'reply' : ''); if (u) { after = k; bareU = k ? null : t; } if (k) list.push([t, k]); continue; }
      if (u) {
        after = g.after;
      }
      const k = after || (g.plan ? 'plan' : g.own ? 'reply' : '');
      if (!u && g.own && bareU && !after) { set(bareU, 'data-ggkind', 'reply'); if (bareU.id) { ids.set(bareU.id, 1); fresh = true; } list.push([bareU, 'reply']); } bareU = null;
      if (spots && spotOk >= 0 && every.length >= spots.n && spots.l.has(ix)) { if (k && !spotOk) { spotOk = 1; again1 = true; } else if (!k) { spotOk = -1; near = null; } }
      if (t.id && ids.has(t.id) !== !!k) { fresh = true; if (k) ids.set(t.id, 1); else ids.delete(t.id); }
      set(t, 'data-ggkind', k || null); if (k) list.push([t, k]); else { set(t, 'data-ggmsg', null); set(t, 'data-ggold', null); }
    }
    if (again1) { again1 = false; anew = true; queueMicrotask(() => cover()); }
    list.forEach(([t], i) => { if (!t.hasAttribute('data-ggmsg')) hid++; const last = i === list.length - 1; set(t, 'data-ggold', last ? null : ''); set(t, 'data-ggmsg', last ? 'Đang chat' : ''); }); if (fresh && realPath(path())) saveKept();
    if (list.length && realPath(path())) saveSpots(every, new Set(list.map(x => x[0])));
    if (hid && !isOpen() && !call) wake(true);
  }
  function boxCheck() {
    const j = getJob(); if (!j && !boxed) return; const e = composer(), on = !!(e && j && j.text && j.path === path() && e.value && bare(e.value) === bare(j.text)); if (e && e.hasAttribute('data-ggbox') !== on) e.toggleAttribute('data-ggbox', on); boxed = on;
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
  let quiet = false, awayAt = 0;                                // quiet: tin đã viết xong, AI chỉ còn ghi hồ sơ
  const OUT = ['tr'];                                  // việc ngoài truyện, không đụng tới tin nhắn
  function begun(t, j) {
      if (j.kind !== 'plan' && !OUT.includes(j.kind)) edit(t.id, x => x.msgs.forEach(m => { if ((j.ids || []).includes(m.id)) { m.used = true; if (m.st === 'wait') { m.st = 'sent'; } } m.reNew = false; }));
      if (j.kind === 'reply') edit(t.id, x => { x.err = ''; x.gate = ''; x.odd = ''; });
      if (j.kind !== 'plan' && !OUT.includes(j.kind)) edit(t.id, x => { const n = x.msgs.length; x.msgs = x.msgs.filter(m => m.shown || m.keep || m.live); x.ghost = x.msgs.length < n; if (j.kind === 'reply') x.sent = sentKey(x); });
      if (j.kind === 'reply' && !j.redo) edit(t.id, x => (x.turns = (x.turns || 0) + 1));
      if (j.kind === 'reply' || j.kind === 'story') edit(t.id, x => { if (!j.relay) delete x.toldAt; else { if (x.toldAt === undefined) x.toldAt = Math.min(j.ts, ...x.msgs.filter(m => (j.ids || []).includes(m.id)).map(m => m.at)) - 1; x.via = [...new Set([...(x.via || []), path()])].slice(-12); } if (j.memo) x.memoN = x.turns || 0; if (j.ask) x.nameAsk = true; if (/"char_traits"/.test(j.text || '')) x.traitAsk = true; });
      quiet = false;
  }
  /* Lượt này coi như hỏng: thả ra để các tin sau vẫn gửi được */
  function giveUp(j, why) { const e = composer(); if (e && ours(e.value)) setBox(e, ''); setJob(null); phase = ''; typing = false; redoAt = 0; bad = ''; warn = ''; awayAt = 0; if (j.kind === 'reply') edit(j.tid, x => (x.err = why)); else toast(why); if (j.call && call && call.tid === j.tid) hangUp(''); render('keep'); }
  function watch() {
    const j = getJob(); if (!j) { phase = ''; typing = false; return; }
    const t = byId(j.tid); if (!t) return setJob(null);
    if (Date.now() - j.ts > 864e5) return stop();
    if (j.path !== path()) {
      /* Chat mới được lưu thì địa chỉ đổi từ new_chat sang địa chỉ thật */
      if ((realPath(j.path) && !j.pressed) || !realPath(path()) || !turnEls().some(e => (realPath(j.path) ? j.key && isUser(e) && bare(e.textContent).includes(bare(j.key)) && e.textContent.includes(RMARK) : e.textContent.includes(j.kind === 'plan' ? MARK : RMARK)))) {
        /* Bạn đã sang chat khác giữa chừng: đợi vài giây rồi gửi lại qua chat này */
        if (document.hidden || !composer()) { awayAt = 0; return; } awayAt = awayAt || Date.now(); if (Date.now() - awayAt < 4000 || writing()) return;
        const lost = j.kind === 'reply' && !j.call && !j.redo && !!(j.ids || []).length; giveUp(j, 'Chưa nhận được câu trả lời'); if (lost && relay(byId(j.tid))) resend(j.tid); return;
      }
      if (!j.relay) edit(t.id, x => (x.path = path())); return setJob({ ...j, path: path() });
    }
    const all = turnEls(), key = bare(j.kind === 'plan' ? MARK : j.key || RMARK); let at = -1;
    all.forEach((e, i) => { if (i >= j.n && isUser(e) && bare(e.textContent).includes(key)) at = i; });
    if (j.redo) { redoAt = redoAt || Date.now(); if (at < 0 && Date.now() - redoAt > 2e4) { setJob(null); redoAt = 0; const w = byId(j.tid), last = w.msgs.filter(m => m.shown && m.from !== 'sys').pop(); if (last && last.from === 'me') { toast('Không thấy câu trả lời nên gửi lại'); resend(w.id); } else toast('Không thấy câu trả lời trong cuộc chat này'); return; } }
    awayAt = 0; if (at < 0) { phase = ''; typing = false; if (j.pressed && !j.stuck && Date.now() - j.pressed > 45000 && !writing()) giveUp(j, 'Chưa nhận được câu trả lời'); return; }
    if (phase !== 'run') {
      phase = 'run'; if (!j.seenAt) setJob({ ...j, seenAt: Date.now() }); same = 0; lastRaw = ''; warn = '';
      begun(t, j);
      if (j.kind === 'story') { setJob(null); phase = ''; return drawPill(); }
      if (j.kind === 'reply') { typing = true; view = 'chat'; tid = t.id; if (!isOpen() && Date.now() - pull.t > 4000) open(true); else render(true); }
    }
    const x = all.slice(at + 1).filter(e => !isUser(e)).map(textOf).filter(Boolean).pop() || '';
    if (x !== lastRaw || (writing() && !(j.kind === 'reply' && parseObj(x)))) { lastRaw = x; same = 0; warn = ''; bad = ''; return; }
    /* Giữ yên lượt này: chạy lại xong là tool đọc tiếp được */
    const fl = failText(x); if (fl) { if (same < 2) same++; else { bad = fl; warn = fl; typing = false; } return; }
    /* Có dòng HẾT là chắc chắn viết xong. Chưa có thì đợi lâu hơn, nhất là khi chưa thấy đúng mẫu, để không lấy nhầm chữ lúc AI đang nghĩ. */
    const obj = parseObj(x), done = !!obj || /(^|\s)HẾT(\s|$)/.test(x.normalize('NFC')), form = /"messages"|PHONG CÁCH\s*\||(^|\s)\d{1,3}\s*(s|giây)?\s*\||\d{4}-\d\d-\d\d/.test(x.normalize('NFC'));
    same++; if (!x && same % 5 === 0 && all.length && mayPull()) all[all.length - 1].scrollIntoView({ block: 'end' });
    if (same < (done ? 1 : form ? 6 : x ? 14 : 80)) return;
    const now = Date.now();
    if (j.kind === 'plan') {
      const l = vet(obj && obj.char_profile && !t.prof ? { ...t, prof: mix(t, obj.char_profile) } : t, settle(obj ? arr(obj.messages).map(m => { const o = fromJson(m), d = str(m && m.at, 20).match(/^(\d{4})-(\d\d?)-(\d\d?)[ T]+(\d\d?):(\d\d)/); return o && d && { ...o, at: new Date(+d[1], d[2] - 1, +d[3], +d[4], +d[5]).getTime() }; }).filter(Boolean) : parsePlan(x).map(m => ({ at: m.at, ...kind(m.text) })), j.ts, now)).l;
      if (!l.length) { warn = 'Chưa đọc được tin nào. Bấm chạy lại câu trả lời trong AI Studio nhé'; return; }
      const st = obj ? str((obj.char_profile || {}).texting_summary, 600) : styleOf(x); edit(t.id, y => { if (st && !y.style) y.style = st; if (obj && obj.char_profile && !y.prof) y.prof = mix(y, obj.char_profile); y.msgs = y.msgs.filter(m => m.shown || m.keep); y.msgs.push({ id: uid(), at: now, from: 'sys', shown: true, read: true, text: `${t.name} sẽ tự nhắn cho bạn. Bạn cứ đi đi, lúc nào mở lại AI Studio thì xem.` }, ...l.map(m => ({ ...m, id: uid(), from: 'char' }))); });
      toast(`${t.name} đã soạn xong, tới giờ sẽ nhắn cho bạn`);
    } else {
      if (j.kind === 'tr') { setJob(null); phase = ''; warn = ''; redoAt = 0; takeVi(j, obj); return; }
      if (j.call) { const l = obj ? null : parseReply(x, t.name); if (obj || l.length) { callAnswer(t, obj || {}, l, j); setJob(null); phase = ''; warn = ''; redoAt = 0; typing = false; return; } }
      if (obj) { takeJson(t, j, obj, now); setJob(null); phase = ''; warn = ''; redoAt = 0; return; }
      const l = parseReply(x, t.name), st = styleOf(x);
      if (!l.length) return giveUp(j, 'Chưa nhận được câu trả lời');
      /* Tin sau chỉ tới khi tin trước đã tới và char đã kịp gõ xong. Thời gian AI viết được trừ vào lần chờ đầu. */
      let at = now; const spent = Math.min(20, (now - (j.seenAt || now)) / 1000);
      edit(t.id, y => { y.lost = true; if (st && !y.style) y.style = st; y.msgs.forEach(m => { if (m.from === 'me' && m.st === 'sent') m.seen = true; }); y.msgs.push(...l.map(({ s, ...m }, i) => { at += Math.max(m.k === 'react' ? 500 : typeMs(m), (s - (i ? 0 : spent)) * 1000); return { id: uid(), at, ...m, from: 'char', used: true, live: true }; })); });
    }
    setJob(null); phase = ''; warn = ''; redoAt = 0;
  }
  /* AI viết xong tin nào thì đưa ra tin đó, không đợi viết hết câu trả lời */
  function doneItems(x) {
    const k = x.indexOf('"messages"'), f = x.indexOf('"followups"'); if (k < 0 || (f >= 0 && f < k) || /"should_send"\s*:\s*false/.test(x)) return []; let i = x.indexOf('[', k); if (i < 0) return []; const out = [];
    for (let deep = 0, from = 0, q = false; ++i < x.length;) { const c = x[i]; if (q) { if (c === '\\') i++; else if (c === '"') q = false; continue; } if (c === '"') q = true; else if (c === '{') { if (!deep++) from = i; } else if (c === '}') { if (!--deep) { const y = x.slice(from, i + 1); let o = null; try { o = JSON.parse(y); } catch { try { o = JSON.parse(y.replace(/,(\s*[}\]])/g, '$1').replace(/[\u0000-\u001f]+/g, ' ')); } catch {} } if (!o) return out; out.push(o); } } else if (c === ']' && !deep) break; }
    return out;
  }
  /* Bạn đang đọc truyện thì tuyệt đối không cuộn hộ. Chỉ kéo khi khung nhắn tin hay cuộc gọi đang mở, và chỉ vài lần. */
  let pulls = 0, pullJob = '';
  function mayPull() { const j = getJob(); if (!j || !(isOpen() || call)) return false; if (pullJob !== j.id) { pullJob = j.id; pulls = 0; } return pulls++ < 12; }
  let nudged = 0, clock = {};                                    // giờ từng bước của lượt gần nhất, để biết chậm ở đâu
  const wrongIn = (k, m) => m.k === 'ring' ? m.lines.some(x => offTongue(k, x)) : (!m.k || m.k === 'voice') && !m.t && offTongue(k, m.text);
  function early(j) {
    if (j.call && call && call.tid === j.tid) { const e = turnEls().slice(-1)[0], x = e && !isUser(e) ? textOf(e) : '', a = x.match(/"voice_state"\s*:\s*"([^"]*)"/), b = x.match(/"call_style"\s*:\s*(\{[^{}]*\})/); if (a && j.vs !== 1) { call.state = a[1].slice(0, 80); j = { ...j, vs: 1 }; setJob(j); } if (b && j.vw !== 1) { try { takeWay(j.tid, { call_style: JSON.parse(b[1]) }); } catch {} j = { ...j, vw: 1 }; setJob(j); } }
    const all = turnEls(), l = all[all.length - 1]; if (!l || isUser(l)) return; const x = textOf(l);
    /* Trang chưa vẽ chữ vì lượt cuối nằm ngoài tầm nhìn: kéo nó vào */
    if (!x) { if (Date.now() - nudged > 700 && mayPull()) { nudged = Date.now(); l.scrollIntoView({ block: 'end' }); scroller()?.dispatchEvent(new Event('scroll', { bubbles: true })); } return; }
    if (!quiet && /"memo"\s*:/.test(x)) { quiet = true; tick(); }
    if (!clock.first && x.includes('{')) clock.first = Date.now(); if (speed() === 'off' && !j.call) return;
    { const m = x.match(/"char_lang"\s*:\s*"([^"]+)"/); if (m && !j.heardL) { takeTongue(j.tid, { char_lang: m[1] }); j = { ...j, heardL: 1 }; setJob(j); } }
    const items = doneItems(x), had = j.got || 0; if (items.length <= had) return; const t = forced(byId(j.tid) || {}, j); if (!t.id) return; const lk = j.call ? '' : tongue(t); if (!clock.msg) clock.msg = Date.now();
    /* Gặp tin nghi lệch vai, hoặc chưa có hồ sơ mà tin có emoji hay kiểu lạ, thì để dành tới cuối xét cả lượt */
    const l2 = []; let took = 0; for (const it of items.slice(had)) { const m = readMsg(t, it, j.qm); if (m && (META.test(m.text || '') || (j.ring && m.k !== 'ring') || (lk && wrongIn(lk, m)) || (!t.prof && !j.call && (m.k || m.t || m.act || EMO.test(m.text || ''))))) break; took++; if (m) l2.push(m); } if (!took) return; setJob({ ...j, got: had + took });
    if (j.call) { if (call && call.tid === t.id && call.st !== 'ring') callSay(t, l2); return; }
    const v = vet(t, l2).l; if (!v.length) return; const now = Date.now();
    edit(t.id, y => { let at = Math.max(now, ...y.msgs.filter(m => m.live && !m.shown).map(m => m.at)); y.gate = ''; const z = vet(t, l2).odd; if (z) y.odd = [...new Set([y.odd, z].filter(Boolean))].join(', '); y.msgs.forEach(m => { if (m.from === 'me' && m.st === 'sent') m.seen = true; }); v.forEach(({ gap, t: _, act, ...m }, i) => { at += had || i ? pace(Math.max(typeMs(m) * .7, gap)) : 150; y.msgs.push({ id: uid(), at, ...m, from: 'char', used: true, live: true }); }); });
    tick();
  }
  /* Có việc thì nhìn trang dày hơn, để không mất gần một giây mỗi bước */
  function quick() {
    if (fixLang) doFix(); const j = getJob(); if (!j || document.hidden || j.path !== path()) return; if (phase !== 'run') { autoRun(); if (!j.pressed) return; watch(); return; } if (j.kind !== 'reply') return; early(j);
    const l = turnEls().slice(-1)[0]; if (l && !isUser(l) && l.textContent.includes('}') && parseObj(textOf(l))) { watch(); if (getJob()) watch(); if (!getJob()) { clock.done = Date.now(); tick(); } }
  }
  /* Kiểu nhanh: bớt thời gian giả vờ gõ, vẫn giữ nhịp tin trước tin sau */
  const pace = x => (speed() === 'off' ? x : x * .4);
  let fixLang = null;
  function doFix() { const f = fixLang; if (!f || getJob() || writing()) return; fixLang = null; if (!byId(f.id)) return; rewrite(f.id, `các tin viết sai thứ tiếng. ${byId(f.id).name} phải viết bằng ${TONGUE[f.k][1]} kèm bản dịch tiếng Việt`, { old: `Giữ nguyên ý của lượt cũ:\n${f.old}`, job: { fixL: true, ring: !!f.ring } }); }
  function takeJson(t, j, o, now) {
    takeTongue(t.id, o); keepHello(t.id, o); if (!j.relay) takeName(t.id, o.char_name); { const w = str(o.memo, 9000).trim(); if (w.length > 200 && !j.relay) edit(t.id, x => { x.memo = w; x.memoAt = now; }); }
    const prof = t.prof || (o.char_profile ? mix(t, o.char_profile) : null), who = forced({ ...t, prof }, j), no = o.should_send === false, conv = l => arr(l).map(m => readMsg(byId(t.id), m, j.qm)).filter(Boolean).slice(0, 6);
    const got = j.got || 0, v = no ? { l: [], odd: '' } : vet(who, asRing(j, arr(o.messages).map(m => readMsg({ ...byId(t.id), prof }, m, j.qm)).slice(got).filter(Boolean).slice(0, 6))), failed = !no && !got && ((o.ooc_self_check || {}).passed === false || v.block || !v.l.length);
    /* Char quên tiếng mẹ đẻ: nhờ viết lại đúng một lần, bạn không phải bấm gì */
    const lk = j.call ? '' : tongue(byId(t.id)); if (lk && !no && !got && !failed && !j.fixL && v.l.some(m => wrongIn(lk, m))) { fixLang = { id: t.id, k: lk, ring: j.ring, old: v.l.map(m => (m.lines ? m.lines.join(' ') : m.text)).filter(Boolean).join('\n') }; edit(t.id, y => { if (prof && !y.prof) y.prof = prof; }); return; }
    let gate = no ? oneOf(o.gate_reason, [...Object.keys(REASON), 'ooc_blocked'], 'cooldown') : failed ? 'ooc_blocked' : '', at = now; const spent = Math.min(30, (now - (j.seenAt || now)) / 1000), out = [];
    if (got) at = Math.max(at, ...t.msgs.filter(m => m.live && !m.shown).map(m => m.at));
    if (!failed) v.l.forEach(({ gap, t: _, act, ...m }, i) => { at += i || got ? pace(Math.max(typeMs(m) * .7, gap)) : speed() === 'off' ? Math.max(typeMs(m), (Math.min(60, +o.delivery_delay_sec || 0) - spent) * 1000) : Math.max(300, (Math.min(1.5, +o.delivery_delay_sec || 0) - spent) * 1000); out.push({ id: uid(), at, ...m, from: 'char', used: true, live: true }); });
    /* Tin char tự nhắn nếu bạn im lặng. Bạn nhắn trước thì các tin này tự bỏ. */
    if (gate !== 'ooc_blocked' && (no || !prof || prof.proactive !== 'none')) arr(o.followups).slice(0, 2).forEach((f, g) => { let a = at + Math.min(4320, Math.max(1, +(f || {}).after_minutes || 60)) * 6e4; for (const { gap, t: _, act, ...m } of vet(who, conv(f && f.messages)).l.slice(0, 2)) { out.push({ id: uid(), at: a, ...m, from: 'char', cond: true, g }); a += 4000 + gap; } });
    edit(t.id, y => {
      y.lost = false; const first = !y.prof; if (prof && !y.prof) y.prof = prof; const st = str((o.char_profile || {}).texting_summary, 600); if (st && !y.style) y.style = st; if (first && y.prof) y.sent = sentKey(y);
      y.gate = gate; y.odd = gate === 'ooc_blocked' ? `${v.block || str((o.ooc_self_check || {}).notes, 120) || 'AI tự thấy chưa đúng vai'}` : v.odd || (got ? y.odd || '' : '');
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
    typing = !!t && ((phase === 'run' && !quiet && !!j && j.tid === tid && j.kind === 'reply' && !warn) || t.msgs.some(m => !m.shown && m.k !== 'react' && m.k !== 'photo' && m.k !== 'call' && m.k !== 'ring' && m.at - now < typeMs(m)));
  }
  function resume() {
    const g = load('goto', null); if (!g) return; const t = byId(g.tid);
    if (!t || Date.now() - g.ts > 3e5) return save('goto', null);
    if (t.path !== path()) return; if (!isOpen()) { if (g.text) drafts[t.id] = g.text; tid = t.id; view = 'chat'; open(true); } if (!composer() || !turnEls().length) return;
    save('goto', null); if (g.tr) return addVi(t.id); if (g.read) return reread(t.id); if (g.again) return resend(t.id); if (g.back) return rewrite(t.id, g.back); if (g.dial) return dial(t.id); if (g.hello) { tid = t.id; view = 'chat'; open(true); return hello(t.id, g.ring); } if (g.plan) return; drafts[t.id] = g.text; tid = t.id; view = 'chat'; open(true); reply(t.id);
  }
  /* Tin bạn nhắn thêm lúc char đang trả lời: đợi char nhắn xong rồi gửi tiếp */
  function flush() { if (getJob() || document.hidden) return; const t = threads().find(x => (x.path === path() || relay(x)) && x.msgs.some(m => m.st === 'wait') && !x.msgs.some(m => m.live && !m.shown)); if (t && !writing() && queue(t, true)) { sig = ''; drawPill(); } }
  for (const k of ['gkey', 'gmods']) if (load(k, null)) save(k, null);
  { const j = getJob(); if (j && (j.api || j.kind === 'memo')) setJob(null); }
  let beatN = 0;
  function tick() {
    const n = beatN++, busy = moved || n % 8 === 0; moved = false;
    try { resume(); cover(n % 12 === 0); autoRun(); watch(); unstash(); deliver(); flush(); drawBadge(); drawPill(); callTick(); noteTheme(); if (swapAt && !swapping && innerWidth < 960) { if (Date.now() - swapAt > 15000 || pressAt > swapAt) swapAt = 0; else { const b = panelShut(); if (b) { b.click(); moved = true; } } } const hold = !isOpen() && panelBusy(); if (hold) ownPick(); else { if (pinAt && !swapping && Date.now() - pinAt > 900) pin(false); restTick(); if (busy) { trimBlank(); fillTale(); } lookAgain(); } } catch (e) { console.warn('[Char nhắn trước]', e); }
    const l = threads(), t = l.find(x => x.id === tid), s = !isOpen() ? '' : view === 'list' ? JSON.stringify(l.map(x => [x.id, x.msgs.filter(m => m.shown).length, unread(x)])) : view === 'chat' && t ? JSON.stringify([t.id, typing, warn, phase, (getJob() || {}).stuck, t.gate, t.odd, playing, openTalk, t.msgs.filter(m => m.shown).map(m => m.id + (m.k || '') + (m.st || '') + (m.seen || '') + (m.re || '') + recalled(m))]) : view;
    if (isOpen() && s !== sig) {
      /* Giữ con trỏ và chữ đang gõ khi có tin mới */
      const a = shadow.activeElement, on = a && a.tagName === 'TEXTAREA' && view === 'chat', c = on && [a.selectionStart, a.selectionEnd], b = app.querySelector('.body'), low = !b || b.scrollHeight - b.scrollTop - b.clientHeight < 90, y = b && b.scrollTop;
      if (view === 'chat' || view === 'list') { render(low ? true : 'keep'); if (!low) app.querySelector('.body').scrollTop = y; }
      if (on) { const n = app.querySelector('.bar textarea'); if (n) { n.focus({ preventScroll: true }); n.setSelectionRange(...c); } }
    }
    sig = s; if (!host.isConnected) float();
    if (n % 4) return; const [r, g, bl] = (getComputedStyle(document.body).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number); const de = document.documentElement; host.toggleAttribute('data-lm', !!(getComputedStyle(de).getPropertyValue('--bg-card').trim() && getComputedStyle(de).getPropertyValue('--sky-deep').trim())); host.toggleAttribute('data-dark', de.hasAttribute('data-lmp-mode') ? de.getAttribute('data-lmp-mode') === 'dark' : .299 * r + .587 * g + .114 * bl > 140);
  }
  /* Che ngay khi trang vẽ ra, để không lộ tin sắp tới */
  let cv = 0, cvAt = 0, moved = true;
  const turnIn = l => { for (const n of l) if (n.nodeType === 1 && (n.localName === 'ms-chat-turn' || n.classList.contains('lmp-older') || (n.firstElementChild && n.getElementsByTagName('ms-chat-turn').length))) return true; return false; };
  /* Chữ đang chạy trong một lượt đã nhận mặt thì nửa giây xem một lần là đủ. Có lượt mới thì xem ngay. */
  function later(ms) { const at = Date.now() + ms; if (cv) { if (at >= cvAt) return; clearTimeout(cv); } cvAt = at; cv = setTimeout(() => { cv = 0; const n = anew; cover(); if (n) fillTale(); }, ms); }
  let slowC = 0;
  new MutationObserver(rs => {
    let now = false, soon = false, last = null;
    for (const x of rs) { const e = x.target; if (e === last) continue; last = e; const t = e.closest('ms-chat-turn'); if (t) { if (stale.has(t)) continue; stale.add(t); const g = look.get(t); if (!g || g.empty) now = true; else soon = true; } else { last = null; if (turnIn(x.addedNodes) || turnIn(x.removedNodes)) { anew = now = true; } } }
    if (now || soon) { moved = true; if (now && slowC < 12 && !getJob()) { const a = performance.now(); try { cover(); } catch { anew = true; } slowC = slowC * .7 + (performance.now() - a) * .3; } later(now ? 60 : 500); }
  }).observe(document.body, { childList: true, subtree: true });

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
  noteChats(); setInterval(() => { if (!document.hidden) { noteChats(); if (!getJob()) goHome(); } }, 15000);
  tick(); setInterval(tick, 900); setInterval(() => { try { quick(); } catch (e) { console.warn('[Char nhắn trước]', e); } }, 120); document.addEventListener('visibilitychange', tick);
};
/* Extension phải nạp dữ liệu trước, vì chrome.storage đọc bất đồng bộ */
if (typeof GM_getValue !== 'function' && typeof chrome === 'object' && chrome && chrome.storage && chrome.storage.local) chrome.storage.local.get(null).then(all => {
  const pre = {}; for (const k in all) if (k.startsWith('ggmsg:')) pre[k.slice(6)] = all[k];
  chrome.storage.onChanged.addListener((c, a) => { if (a === 'local') for (const k in c) if (k.startsWith('ggmsg:')) pre[k.slice(6)] = c[k].newValue; });
  main(pre);
}); else main(null);
})();

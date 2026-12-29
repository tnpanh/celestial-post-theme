// ==UserScript==
// @name         Đo nạp tin cũ (tạm)
// @namespace    https://aistudio.google.com/
// @version      2.0
// @description  Tự thử từng cách để biết AI Studio chịu nạp tin cũ khi nào. Không ghi nội dung chat, không gửi đi đâu. Đo xong thì xóa.
// @match        https://aistudio.google.com/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==
(() => {
  'use strict';
  const T0 = performance.now(), log = [], src = new Map();
  const put = s => log.push(((performance.now() - T0) / 1000).toFixed(1) + ' ' + s);
  const W = ms => new Promise(r => setTimeout(r, ms));
  const name = e => !e || !e.tagName ? (e === document ? 'document' : e === window ? 'window' : '?') : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : '');
  const keep = (k, f) => { try { const t = String(f).replace(/\s+/g, ' ').slice(0, 700); if (src.size < 40 && ![...src.values()].includes(t)) src.set(k + ' #' + src.size, t); } catch {} };

  // Mã của trang: phần canh tin đầu và phần nghe chuột (chỉ mã chương trình, không có nội dung chat)
  const IO = window.IntersectionObserver;
  if (IO) window.IntersectionObserver = class extends IO {
    constructor(cb, o) { super(cb, o); if (o && /^100% 0px 0px/.test(o.rootMargin || '')) keep('CANH TIN ĐẦU', cb); }
  };
  const KIND = /^(wheel|mousewheel|touchstart|touchmove|scroll|scrollend|keydown|pointerdown)$/;
  const add0 = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (k, f) {
    if (KIND.test(k) && this instanceof Element && !this.closest('[data-lmp],#donap') && /autoscroll|chat|session/i.test(name(this))) keep('NGHE ' + k + ' trên ' + name(this), f);
    return add0.apply(this, arguments);
  };

  const turns = () => [...document.getElementsByTagName('ms-chat-turn')].filter(t => !t.closest('[data-lmp]'));
  let sc = null;
  const box = () => {
    if (sc && sc.isConnected) return sc;
    for (let p = turns()[0]; p; p = p.parentElement) if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 4) return sc = p;
    return null;
  };
  const zone = () => {
    const f = turns()[0], els = [document, window]; for (let p = f; p; p = p.parentElement) els.push(p);
    for (const e of els) for (const k of Object.getOwnPropertyNames(e)) if (/^__zone_symbol__(wheel|mousewheel|touch(start|move)|scroll|keydown|pointerdown)(true|false)$/.test(k))
      for (const t of [].concat(e[k] || [])) if (t && t.callback) keep('NGHE ' + k.slice(15) + ' trên ' + name(e), t.callback);
  };

  const tgt = () => { const t = turns().find(x => x.getClientRects().length); return (t && t.querySelector('.turn-content')) || t || box(); };
  const pos = () => { const r = box().getBoundingClientRect(); return { clientX: Math.round(r.left + r.width / 2), clientY: Math.round(r.top + Math.min(120, r.height / 2)) }; };
  const fire = (C, k, el, o) => { try { el.dispatchEvent(new C(k, { bubbles: true, cancelable: true, composed: true, view: window, ...pos(), ...o })); } catch (e) { put('  lỗi ' + k + ': ' + e.message); } };
  const wheel = async (el, n = 4, dy = -200) => { for (let i = 0; i < n; i++) { fire(WheelEvent, 'wheel', el, { deltaY: dy }); await W(70); } };
  const move = async (to, each) => { const b = box(); for (let i = 0; i < 40; i++) { const d = to - b.scrollTop; if (Math.abs(d) < 2) break; if (each) each(Math.sign(d) * 200); b.scrollTop += Math.sign(d) * Math.min(Math.abs(d), 260); await W(35); } };
  const trip = async each => { const b = box(), f = turns()[0]; await move(Math.min(b.scrollHeight - b.clientHeight, f.offsetHeight + b.clientHeight * 2.5)); await W(500); await move(0, each); };

  const TESTS = [
    ['0. chỉ cuộn xuống rồi lên', () => trip()],
    ['1. lăn giả tại đầu trang, trên tin', () => wheel(tgt())],
    ['2. lăn giả rồi cuộn xuống, lên', async () => { await wheel(tgt()); await trip(); }],
    ['3. cuộn xuống, lên kèm lăn giả', () => trip(d => fire(WheelEvent, 'wheel', tgt(), { deltaY: d }))],
    ['4. lăn giả trên khung cuộn', async () => { await wheel(box()); await trip(); }],
    ['5. rê chuột + lăn giả', async () => { const t = tgt(); for (const k of ['mouseover', 'mouseenter', 'mousemove']) fire(MouseEvent, k, t); await wheel(t); await trip(); }],
    ['6. phím PageUp / Home / mũi tên', async () => { for (const key of ['ArrowUp', 'PageUp', 'Home']) for (const el of [box(), document.body]) { fire(KeyboardEvent, 'keydown', el, { key, code: key }); fire(KeyboardEvent, 'keyup', el, { key, code: key }); await W(60); } await trip(); }],
    ['7. chạm giả', async () => { const t = tgt(); if (typeof Touch !== 'function') return; const p = pos(); for (const [k, y] of [['touchstart', 0], ['touchmove', 40], ['touchmove', 90], ['touchend', 90]]) { const a = [new Touch({ identifier: 1, target: t, clientX: p.clientX, clientY: p.clientY + y })]; try { t.dispatchEvent(new TouchEvent(k, { bubbles: true, cancelable: true, touches: k === 'touchend' ? [] : a, changedTouches: a, targetTouches: k === 'touchend' ? [] : a })); } catch (e) { put('  lỗi chạm: ' + e.message); } await W(60); } await trip(); }],
    ['8. bấm giữ giả trên khung', async () => { const b = box(); fire(PointerEvent, 'pointerdown', b); fire(MouseEvent, 'mousedown', b); await trip(); fire(PointerEvent, 'pointerup', b); fire(MouseEvent, 'mouseup', b); }],
  ];

  let label, btn, busy = false;
  const say = s => { label.textContent = s; };
  const wait = async (ms, n0) => { for (const e = performance.now() + ms; performance.now() < e;) { if (turns().length !== n0) return true; await W(60); } return false; };
  const settle = async () => { for (let q = 0, a = turns().length, i = 0; q < 6 && i < 80; i++) { await W(100); const b = turns().length; b === a ? q++ : (q = 0, a = b); } };
  const user = new Set(), mark = e => { if (e.isTrusted && busy) user.add(e.type); };
  addEventListener('wheel', mark, { capture: true, passive: true });

  const run = async () => {
    if (busy) return; if (!box()) { say('Chưa thấy chat, mở chat dài rồi bấm lại'); return; }
    busy = true; btn.style.display = 'none';
    put('BẮT ĐẦU · ' + turns().length + ' lượt · chấm mốc ' + document.querySelectorAll('ms-items-scrollbar .items-scrollbar-item button').length);
    for (const [k, f] of TESTS) {
      say('Đang thử ' + k + ' — đừng đụng chuột');
      // về đầu, chờ đến khi trang tự đứng yên
      for (let i = 0; i < 6; i++) { box().scrollTop = 0; const n = turns().length; if (!await wait(1800, n)) break; put('  (tự nạp khi về đầu)'); await settle(); }
      user.clear(); const n = turns().length, t = performance.now(); await f(); const got = await wait(2200, n), ms = Math.round(performance.now() - t); await settle();
      put((got || turns().length !== n ? '✔ NẠP ĐƯỢC ' : '✘ không ') + k + ' · ' + n + ' → ' + turns().length + ' · ' + ms + 'ms' + (user.size ? ' · (CÓ chuột thật xen vào)' : ''));
    }
    for (let i = 0; i < 6; i++) { box().scrollTop = 0; const n = turns().length; if (!await wait(1800, n)) break; await settle(); }
    say('Giờ bạn LĂN CHUỘT LÊN 1 nấc trong khung chat');
    user.clear(); const n = turns().length, got = await wait(30000, n); await settle();
    put((got ? '✔ NẠP ĐƯỢC ' : '✘ không ') + 'lăn chuột THẬT · ' + n + ' → ' + turns().length + ' · thấy: ' + ([...user].join(',') || 'không thấy lăn'));
    busy = false; btn.style.display = ''; btn.textContent = 'Chép kết quả'; btn.onclick = copy; say('Xong! Bấm chép rồi gửi lại');
  };
  const copy = async () => {
    try { zone(); } catch (e) { put('lỗi zone ' + e.message); }
    const t = 'ĐO NẠP TIN CŨ 2.0 · ' + (document.documentElement.hasAttribute('data-lmp-theme') ? 'có theme' : 'không theme') + ' · ' + innerWidth + 'x' + innerHeight + ' · ' + navigator.userAgent + '\n' + log.join('\n') + '\n\n== MÃ CỦA TRANG ==\n' + [...src].map(([k, v]) => k + ': ' + v).join('\n');
    try { await navigator.clipboard.writeText(t); say('✓ Đã chép'); }
    catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'width:260px;height:100px'; label.parentElement.append(a); a.select(); say('Bấm Ctrl+C để chép'); }
  };
  const ui = () => {
    if (!document.body) return setTimeout(ui, 200);
    if (document.getElementById('donap')) return;
    const d = document.createElement('div'); d.id = 'donap'; d.setAttribute('data-lmp', '');
    d.style.cssText = 'position:fixed;left:12px;top:12px;z-index:2147483647;background:#222;color:#fff;font:14px/1.4 system-ui;padding:10px 12px;border-radius:10px;display:flex;gap:10px;align-items:center;max-width:90vw';
    if (!label) { label = document.createElement('span'); label.textContent = 'Mở chat dài, đợi hiện tin rồi bấm'; btn = document.createElement('button'); btn.textContent = 'Bắt đầu đo'; btn.style.cssText = 'font:inherit;padding:5px 12px;border:0;border-radius:7px;background:#ffd98a;color:#222;cursor:pointer'; btn.onclick = run; }
    d.append(label, btn); document.body.append(d);
  };
  ui(); setInterval(ui, 3000);
})();

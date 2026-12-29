// ==UserScript==
// @name         Đo nạp tin cũ (tạm)
// @namespace    https://aistudio.google.com/
// @version      1.0
// @description  Ghi lại cách AI Studio nạp tin cũ: vị trí cuộn, số lượt, tên thẻ. Không ghi nội dung chat, không gửi đi đâu. Đo xong thì xóa.
// @match        https://aistudio.google.com/*
// @run-at       document-start
// @noframes
// @grant        none
// ==/UserScript==
(() => {
  'use strict';
  const T0 = performance.now(), log = [], MAX = 900;
  const put = s => { log.push(((performance.now() - T0) / 1000).toFixed(2) + ' ' + s); if (log.length > MAX) log.splice(60, 1); };
  const name = e => !e || !e.tagName ? (e === document ? 'document' : e === window ? 'window' : '?')
    : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '');
  const turns = () => [...document.getElementsByTagName('ms-chat-turn')].filter(t => !t.closest('[data-lmp]'));
  const isUser = t => !!t.querySelector('.chat-turn-container.user,[data-turn-role=User]');
  let sc = null;
  const box = () => {
    if (sc && sc.isConnected) return sc;
    for (let p = turns()[0]; p; p = p.parentElement) if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 4) return sc = p;
    return null;
  };
  const at = () => { const b = box(); return b ? 'y=' + Math.round(b.scrollTop) + ' cao=' + b.scrollHeight + ' khung=' + b.clientHeight : 'chưa thấy khung'; };

  // 1. Trang đang canh phần tử nào
  const IO = window.IntersectionObserver;
  if (IO) {
    const seen = new WeakMap();
    window.IntersectionObserver = class extends IO {
      constructor(cb, o) {
        const m = (o && o.rootMargin) || '0', th = String((o && o.threshold) ?? 0).slice(0, 20), rt = o && o.root ? name(o.root) : 'màn hình';
        super((es, me) => {
          for (const e of es) {
            const t = e.target;
            if (t.closest && t.closest('[data-lmp],.lmp-root')) continue;
            if (seen.get(t) !== e.isIntersecting) { seen.set(t, e.isIntersecting); put('CANH ' + (e.isIntersecting ? 'vào' : 'ra') + ' ' + name(t) + ' | lề ' + m + ' | gốc ' + rt); }
          }
          return cb.call(me, es, me);
        }, o);
        this.__d = 'lề ' + m + ' ngưỡng ' + th + ' gốc ' + rt;
      }
      observe(t) { const k = name(t); this.__s = this.__s || new Set(); if (!this.__s.has(k) && this.__s.size < 6 && !(t.closest && t.closest('[data-lmp]'))) { this.__s.add(k); put('CANH đặt ' + k + ' | ' + this.__d); } return super.observe(t); }
    };
  }
  // 2. Có gọi mạng khi nạp không (chỉ ghi tên lệnh)
  const tail = u => String((u && u.url) || u).split(/[?#]/)[0].split('/').pop().slice(0, 40);
  const xo = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u) { put('MẠNG ' + tail(u)); return xo.apply(this, arguments); };
  const f0 = window.fetch;
  window.fetch = function (u) { put('MẠNG ' + tail(u)); return f0.apply(this, arguments); };

  // 3. Thao tác thật và giả
  let lastW = 0;
  addEventListener('wheel', e => { const n = performance.now(); if (n - lastW > 250) put((e.isTrusted ? 'LĂN CHUỘT ' : 'lăn giả ') + Math.round(e.deltaY) + ' trên ' + name(e.target)); lastW = n; }, { capture: true, passive: true });
  for (const k of ['pointerdown', 'pointerup']) addEventListener(k, e => { if (!e.target.closest || !e.target.closest('#donap')) put((e.isTrusted ? 'BẤM ' : 'bấm giả ') + (k === 'pointerdown' ? 'xuống ' : 'thả ') + name(e.target)); }, true);
  addEventListener('click', e => { if (!e.isTrusted) put('click giả ' + name(e.target)); }, true);
  addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End)/.test(e.key)) put('PHÍM ' + e.key); }, true);

  // 4. Cuộn + số lượt
  let lastY = null, lastS = 0;
  addEventListener('scroll', e => {
    if (e.target !== box()) return;
    const n = performance.now(), y = sc.scrollTop;
    if (n - lastS > 150 || (y <= 2) !== (lastY <= 2)) { put('cuộn ' + at()); lastS = n; lastY = y; }
  }, { capture: true, passive: true });

  const above = () => {
    const f = turns()[0], b = box(); if (!f || !b) return;
    put('--- PHÍA TRÊN TIN ĐẦU ---');
    for (let p = f; p && p !== b.parentElement; p = p.parentElement) {
      const s = []; for (let q = p.previousElementSibling; q && s.length < 6; q = q.previousElementSibling) s.push(name(q) + ' cao ' + q.offsetHeight + (q.hasAttribute('data-lmp') ? ' (theme)' : ''));
      put('  ' + name(p) + ' cao ' + p.offsetHeight + (s.length ? ' | trước nó: ' + s.join(' ; ') : ''));
    }
    put('  chấm mốc=' + document.querySelectorAll('ms-items-scrollbar .items-scrollbar-item button').length + ' | nút trong khung: ' + [...b.querySelectorAll('button')].filter(x => !x.closest('ms-chat-turn,[data-lmp]')).slice(0, 6).map(name).join(' ; '));
  };
  let first = null, num = 0, done = 0;
  setInterval(() => {
    const l = turns();
    if (l.length !== num || l[0] !== first) {
      put('*** SỐ LƯỢT ' + num + ' → ' + l.length + ' (user ' + l.filter(isUser).length + ')' + (l[0] !== first ? ' · TIN ĐẦU ĐỔI' : '') + ' · ' + at());
      num = l.length; first = l[0]; if (l.length && done++ < 4) above();
    }
  }, 60);

  // 5. Nút chép
  const ui = () => {
    if (!document.body) return setTimeout(ui, 200);
    if (document.getElementById('donap')) return;
    const d = document.createElement('div'); d.id = 'donap'; d.setAttribute('data-lmp', '');
    d.style.cssText = 'position:fixed;left:12px;top:12px;z-index:2147483647;background:#222;color:#fff;font:13px/1.4 system-ui;padding:8px 10px;border-radius:10px;display:flex;gap:8px;align-items:center';
    const s = document.createElement('span'); s.textContent = '● Đang đo';
    const b = document.createElement('button'); b.textContent = 'Chép nhật ký'; b.style.cssText = 'font:inherit;padding:4px 10px;border:0;border-radius:7px;background:#ffd98a;color:#222;cursor:pointer';
    b.onclick = async () => {
      above();
      const v = document.documentElement.hasAttribute('data-lmp-theme') ? 'có theme' : 'không theme';
      const t = 'ĐO NẠP TIN CŨ 1.0 · ' + v + ' · ' + innerWidth + 'x' + innerHeight + ' · ' + navigator.userAgent + '\n' + log.join('\n');
      try { await navigator.clipboard.writeText(t); s.textContent = '✓ Đã chép ' + log.length + ' dòng'; }
      catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'width:260px;height:120px'; d.append(a); a.select(); s.textContent = 'Bấm Ctrl+C để chép'; }
    };
    d.append(s, b); document.body.append(d);
  };
  ui(); setInterval(ui, 3000);
})();

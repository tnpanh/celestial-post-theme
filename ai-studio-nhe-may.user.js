// ==UserScript==
// @name         AI Studio Nhẹ Máy
// @namespace    https://aistudio.google.com/
// @version      1.2.0
// @description  Chạy ngầm, giảm lag / giật cho Google AI Studio trên máy yếu. Không hiện gì trên trang, không ẩn tin nhắn, không gửi dữ liệu đi đâu.
// @updateURL    https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/ai-studio-nhe-may.user.js
// @downloadURL  https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/ai-studio-nhe-may.user.js
// @match        https://aistudio.google.com/*
// @run-at       document-start
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// ==/UserScript==
(function () {
  'use strict';

  /* ---------- Menu (nằm trong Tampermonkey / Violentmonkey, không nằm trên trang) ---------- */
  const OPTS = {
    all: 'BẬT TOÀN BỘ',
    render: 'Bỏ qua vẽ tin ngoài màn hình',
    effects: 'Tắt kính mờ và chuyển động',
    typing: 'Gõ nhẹ (gộp phím khi máy chậm)',
    far: 'Đóng băng tin ở rất xa (Firefox)',
    tokens: 'Chặn đếm token (đỡ tốn mạng, số token sẽ đứng yên)',
  };
  const OFF = { tokens: 1 }; // mặc định tắt
  const get = (k) => { try { return !!GM_getValue(k, !OFF[k]); } catch { return !OFF[k]; } };
  const saved = {}, on = {};
  for (const k in OPTS) {
    saved[k] = get(k);
    on[k] = saved[k] && (k === 'all' || saved.all);
    try {
      GM_registerMenuCommand((saved[k] ? '✅ ' : '⬜ ') + OPTS[k], () => {
        GM_setValue(k, !saved[k]);
        location.reload();
      });
    } catch {}
  }

  /* ---------- 1 + 2. CSS ---------- */
  let css = '';

  // Tin ngoài màn hình vẫn nằm trong trang (tìm, sao chép được); trình duyệt chỉ hoãn
  // tính kiểu, dàn trang và vẽ. Nhường cho Celestial Post nếu có.
  if (on.render) css += `
html:not([data-lmp-theme]) ms-chat-turn {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;
}
/* Hai tin cuối luôn vẽ đủ để mở chat là nằm đúng cuối trang. */
html:not([data-lmp-theme]) ms-chat-turn:nth-last-child(-n+2) {
  content-visibility: visible;
}`;
  if (on.far) css += `
ms-chat-turn[data-nhe-may-xa] > * { display: none !important; }`;

  // Thời lượng cực ngắn thay cho "none" để trang vẫn nhận transitionend / animationend.
  // Bộ chọn cố ý thật đơn giản: chúng chạy trên mọi phần tử của trang.
  if (on.effects) css += `
*, *::before, *::after {
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
  scroll-behavior: auto !important;
  will-change: auto !important;
  transition-duration: .01ms !important;
  transition-delay: 0s !important;
  animation-duration: .01ms !important;
  animation-delay: 0s !important;
  animation-iteration-count: 1 !important;
}
mat-spinner *, mat-progress-spinner *, mat-progress-bar *, [role="progressbar"], [role="progressbar"] * {
  animation-duration: 1.4s !important;
  animation-iteration-count: infinite !important;
}`;

  if (css) {
    const add = () => {
      const style = document.createElement('style');
      style.id = 'ais-nhe-may';
      style.textContent = css;
      (document.head || document.documentElement).appendChild(style);
      if (style.sheet && style.sheet.cssRules.length) return;
      // Trang chặn thẻ <style> (CSP): dùng stylesheet dựng sẵn.
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
      } catch {}
    };
    if (document.documentElement) add();
    else new MutationObserver((_, mo) => {
      if (document.documentElement) { mo.disconnect(); add(); }
    }).observe(document, { childList: true });
  }

  // Chỉ ô nhập của AI Studio, không đụng bảng của userscript khác.
  const isBox = (el) => !!el && el.tagName === 'TEXTAREA' && !!el.closest('ms-app, app-root');

  // Đăng ký trước phần "gõ nhẹ", vì phần đó chặn sự kiện; bình thường không làm gì.
  let probe = null;
  addEventListener('beforeinput', (e) => { if (probe && isBox(e.target)) probe(e); }, true);

  /* ---------- 3. Gõ nhẹ ---------- */
  // Bình thường mỗi phím báo cho trang nhiều lần, lần nào trang cũng tính lại.
  // Khi đo thấy chậm, script giữ các báo hiệu đó và chỉ báo một lần lúc ngừng gõ.
  // Chữ vẫn hiện ngay vì do chính trình duyệt vẽ.
  if (on.typing) {
    const SLOW = 28, FAST = 18;
    let cost = 0, slow = false, measuring = false;
    let pending = null, timer = 0, replaying = false, holdComp = false;

    const measure = () => {
      if (measuring || document.hidden) return;
      measuring = true;
      const t0 = performance.now();
      requestAnimationFrame(() => {
        const ch = new MessageChannel();
        ch.port1.onmessage = () => {
          ch.port1.close();
          measuring = false;
          const d = Math.min(performance.now() - t0, 1500);
          cost = cost ? cost * 0.5 + d * 0.5 : d;
          if (cost > SLOW) slow = true;
          else if (cost < FAST) slow = false;
        };
        ch.port2.postMessage(0);
      });
    };

    const flush = () => {
      clearTimeout(timer);
      const p = pending;
      pending = null;
      if (!p || !p.el.isConnected) return;
      replaying = true;
      try {
        measure();
        p.el.dispatchEvent(new InputEvent('input', {
          bubbles: true, composed: true, inputType: p.type, data: p.data,
        }));
      } finally { replaying = false; }
    };

    addEventListener('input', (e) => {
      if (replaying || !e.isTrusted || !isBox(e.target)) return;
      if (!slow && !holdComp) { measure(); return; }
      e.stopImmediatePropagation();
      if (pending && pending.el !== e.target) flush();
      pending = { el: e.target, type: e.inputType, data: e.data };
      clearTimeout(timer);
      // Máy càng chậm thì chờ càng lâu, để không khựng giữa câu.
      timer = setTimeout(flush, Math.min(1200, Math.max(250, cost * 3)));
    }, true);

    // Phím chữ thường không mang lệnh gì; "/" và "@" thì có thể mở gợi ý nên để nguyên.
    const plain = (e) => !e.ctrlKey && !e.metaKey && !e.altKey &&
      ((e.key.length === 1 && e.key !== '/' && e.key !== '@') ||
        e.key === 'Unidentified' || e.key === 'Process' || e.key === 'Backspace' || e.key === 'Shift');
    for (const t of ['keydown', 'keypress', 'keyup']) addEventListener(t, (e) => {
      if (!e.isTrusted || typeof e.key !== 'string') return;
      if (slow && isBox(e.target) && plain(e)) { e.stopImmediatePropagation(); return; }
      if (pending && t === 'keydown' && (e.key === 'Enter' || e.key === 'Tab' || e.ctrlKey || e.metaKey)) flush();
    }, true);
    addEventListener('beforeinput', (e) => {
      if (slow && e.isTrusted && isBox(e.target)) e.stopImmediatePropagation();
    }, true);

    // Bàn phím điện thoại và bộ gõ tiếng Việt: giữ hoặc thả cả cặp start / end,
    // không bao giờ chỉ một nửa.
    addEventListener('compositionstart', (e) => {
      holdComp = slow && e.isTrusted && isBox(e.target);
      if (holdComp) e.stopImmediatePropagation();
    }, true);
    addEventListener('compositionupdate', (e) => { if (holdComp) e.stopImmediatePropagation(); }, true);
    addEventListener('compositionend', (e) => {
      if (holdComp) { holdComp = false; e.stopImmediatePropagation(); }
    }, true);

    // Trả đủ chữ cho trang trước khi bấm nút, rời ô nhập hoặc rời trang.
    for (const t of ['pointerdown', 'mousedown', 'touchstart', 'click', 'focusout', 'submit', 'pagehide'])
      addEventListener(t, () => { if (pending) flush(); }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (pending) flush(); }, true);
  }

  /* ---------- 4. Đóng băng tin ở rất xa ---------- */
  // Firefox vẫn tính kiểu cho tin ngoài màn hình dù đã hoãn vẽ. Tin cách hơn 2 màn hình được
  // giữ nguyên chiều cao, phần ruột tạm gỡ khỏi việc tính toán, tới gần thì trả lại.
  // Chrome / Edge đã tự làm việc này nên không cần.
  const FAR = 'data-nhe-may-xa';
  if (on.far && (window.__nheMayFar || CSS.supports('-moz-appearance', 'none'))) {
    let io = null, root = null, list = null, mo = null, width = 0, pause = 0;
    const thaw = (t) => {
      if (!t.hasAttribute(FAR)) return;
      t.removeAttribute(FAR);
      t.style.removeProperty('height'); t.style.removeProperty('box-sizing');
    };
    const thawAll = () => document.querySelectorAll('ms-chat-turn[' + FAR + ']').forEach(thaw);
    const seen = (entries) => {
      const sel = getSelection(), work = [];
      for (const { target: t, isIntersecting: near, boundingClientRect: b } of entries) {
        if (near || !t.isConnected) { thaw(t); continue; }
        if (t.hasAttribute(FAR) || !b.height || !t.nextElementSibling) continue;
        if (t.contains(document.activeElement)) continue;
        if (sel && !sel.isCollapsed && sel.containsNode(t, true)) continue;
        work.push([t, b.height]);
      }
      for (const [t, h] of work) {
        t.style.setProperty('box-sizing', 'border-box', 'important');
        t.style.setProperty('height', h + 'px', 'important');
        t.setAttribute(FAR, '');
      }
    };
    const stop = () => { if (io) io.disconnect(); if (mo) mo.disconnect(); thawAll(); io = mo = root = list = null; };
    const start = () => {
      const themed = document.documentElement.hasAttribute('data-lmp-theme');
      if (list && list.isConnected && !themed) return;
      if (list) stop();
      if (themed) return;
      const first = document.querySelector('ms-chat-turn');
      if (!first) return;
      let p = first.parentElement;
      while (p && !/(auto|scroll)/.test(getComputedStyle(p).overflowY)) p = p.parentElement;
      if (!p) return;
      root = p; list = first.parentElement; width = root.clientWidth;
      io = new IntersectionObserver(seen, { root, rootMargin: '200% 0px' });
      const watch = (n) => { if (n.tagName === 'MS-CHAT-TURN') io.observe(n); };
      [...list.children].forEach(watch);
      mo = new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(watch); });
      mo.observe(list, { childList: true });
    };
    setInterval(() => { if (!document.hidden && Date.now() > pause) start(); }, 2000);
    addEventListener('resize', () => { if (root && root.clientWidth !== width) stop(); });
    // Tìm trong trang, chọn tất cả và in cần đủ chữ.
    addEventListener('keydown', (e) => {
      if (e.key === 'F3' || ((e.ctrlKey || e.metaKey) && /^[fagp]$/i.test(e.key))) { stop(); pause = Date.now() + 60000; }
    }, true);
    addEventListener('beforeprint', stop);
  }

  /* ---------- 5. Chặn đếm token (mặc định tắt) ---------- */
  // Sau mỗi lần ngừng gõ, trang gửi lại cả cuộc trò chuyện chỉ để đếm token.
  if (on.tokens) try {
    const w = typeof unsafeWindow === 'undefined' ? window : unsafeWindow;
    const give = (fn) => (typeof exportFunction === 'function' ? exportFunction(fn, w) : fn);
    const hit = (u) => /\/CountTokens(?:[?#]|$)/.test(String(u && u.url || u));
    const xp = w.XMLHttpRequest.prototype, open = xp.open;
    // Đổi sang địa chỉ không tồn tại: trang nhận lỗi mạng bình thường, không có gì gửi đi.
    xp.open = give(function (m, u, ...rest) {
      return open.call(this, m, hit(u) ? 'blob:null/nhe-may' : u, ...rest);
    });
    const f0 = w.fetch;
    w.fetch = give(function (u, o) { return f0.call(w, hit(u) ? 'blob:null/nhe-may' : u, o); });
  } catch {}

  /* ---------- Đo 10 giây (chỉ chạy khi bấm trong menu) ---------- */
  const bench = () => {
    const keys = [], frames = [];
    let last = 0, live = true, long = 0;
    const onKey = (e) => {
      const t0 = e.timeStamp;
      requestAnimationFrame(() => setTimeout(() => keys.push(performance.now() - t0)));
    };
    const tick = (t) => { if (last) frames.push(t - last); last = t; if (live) requestAnimationFrame(tick); };
    let po;
    try { po = new PerformanceObserver((l) => { for (const x of l.getEntries()) long += x.duration; }); po.observe({ entryTypes: ['longtask'] }); } catch {}
    probe = onKey;
    requestAnimationFrame(tick);
    setTimeout(() => {
      live = false;
      probe = null;
      if (po) po.disconnect();
      const q = (a, p) => a.length ? Math.round([...a].sort((x, y) => x - y)[Math.min(a.length - 1, a.length * p | 0)]) + 'ms' : 'chưa gõ';
      prompt('Kết quả đo, chép dòng dưới:', [
        'Nhẹ Máy 1.2 ' + (saved.all ? 'BẬT' : 'TẮT'),
        'gõ TB ' + q(keys, .5) + ' / tệ ' + q(keys, .95) + ' (' + keys.length + ' phím)',
        'khung >50ms: ' + frames.filter((x) => x > 50).length + '/' + frames.length,
        'nghẽn ' + (long / 1000).toFixed(1) + 's',
        document.querySelectorAll('ms-chat-turn').length + ' lượt',
        document.getElementsByTagName('*').length + ' phần tử',
      ].join(' | '));
    }, 10000);
  };
  try { GM_registerMenuCommand('⏱ Đo 10 giây (bấm rồi gõ và cuộn)', bench); } catch {}
})();

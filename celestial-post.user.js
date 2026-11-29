// ==UserScript==
// @name         Celestial Post - AI Studio Theme
// @namespace    http://tampermonkey.net/
// @version      2.5
// @description  Giao diện thư tay & kính mờ cho Google AI Studio
// @author       tnpanh
// @match        https://aistudio.google.com/*
// @require      https://cdn.jsdelivr.net/gh/tnpanh/celestial-post-theme@main/Theme
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_xmlhttpRequest
// @run-at       document-idle
// ==/UserScript==

(function() {
    'use strict';
    // 1. Lớp giả lập hàm GM_* cho các app trên iOS (Userscripts, Stay, ProxyVN...)
    if (typeof window.GM_addStyle === 'undefined') {
        window.GM_addStyle = function(css) {
            const style = document.createElement('style');
            style.textContent = css;
            (document.head || document.documentElement).appendChild(style);
            return style;
        };
    }
    if (typeof window.GM_getValue === 'undefined') {
        window.GM_getValue = function(key, def) {
            try {
                const val = localStorage.getItem('CP_GM_' + key);
                return val !== null ? JSON.parse(val) : def;
            } catch (e) { return def; }
        };
    }
    if (typeof window.GM_setValue === 'undefined') {
        window.GM_setValue = function(key, val) {
            try { localStorage.setItem('CP_GM_' + key, JSON.stringify(val)); } catch (e) {}
        };
    }
    if (typeof window.GM_deleteValue === 'undefined') {
        window.GM_deleteValue = function(key) {
            try { localStorage.removeItem('CP_GM_' + key); } catch (e) {}
        };
    }

    // 2. Tự động tải code từ GitHub nếu app bỏ qua thẻ @require
    if (!window.__CELESTIAL_POST_LOADED__) {
        fetch('https://cdn.jsdelivr.net/gh/tnpanh/celestial-post-theme@main/Theme?t=' + Date.now())
            .then(res => res.text())
            .then(code => {
                if (!window.__CELESTIAL_POST_LOADED__) {
                    window.__CELESTIAL_POST_LOADED__ = true;
                    const s = document.createElement('script');
                    s.textContent = code;
                    document.documentElement.appendChild(s);
                }
            })
            .catch(err => console.error('[Celestial Post] Lỗi tải giao diện:', err));
    }
})();

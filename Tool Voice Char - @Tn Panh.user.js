// ==UserScript==
// @name         Tool Voice Char - @Tn Panh
// @author       Tn Panh
// @namespace    ggpt
// @version      2.19.0
// @description  Đọc thành tiếng lời thoại Trung, Nhật, Hàn, Anh, Nga, Pháp, Việt trong khung chat Google AI Studio. Chạm vào câu để nghe. Dùng giọng có sẵn trong máy, giọng Fish Audio, hoặc giọng Việt VieNeu
// @match        https://aistudio.google.com/*
// @match        https://fish.audio/*
// @connect      api.fish.audio
// @connect      fish.audio
// @connect      cloudflarestorage.com
// @connect      r2.dev
// @connect      vieneu.io
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @updateURL    https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/Tool%20Voice%20Char%20-%20%40Tn%20Panh.user.js
// @downloadURL  https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/Tool%20Voice%20Char%20-%20%40Tn%20Panh.user.js
// @run-at       document-idle
// @noframes
// ==/UserScript==
(() => {
  'use strict';
  const D = document, W = window, HOST_ID = 'ggdoc-root';
  if (D.getElementById(HOST_ID)) return;

  /* ---------- Lưu trữ: nằm trong kho riêng của script, trang web không đọc được ---------- */
  const hasGM = typeof GM_getValue === 'function' && typeof GM_setValue === 'function';
  const load = (k, d) => { try { const v = hasGM ? GM_getValue(k) : localStorage.getItem('ggdoc_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const save = (k, v) => { try { const s = JSON.stringify(v); hasGM ? GM_setValue(k, s) : localStorage.setItem('ggdoc_' + k, s); } catch {} };

  const RX_VOICE = /fish\.audio\/(?:[a-z-]{2,6}\/)?m\/([0-9a-f]{32})/i, RX_KEY = /sk-fish-[\w-]{16,200}/;

  /* ---------- Phần chạy trên fish.audio: chỉ thêm một thanh nhỏ ở đáy trang ----------
     Trang giọng: nút lấy giọng. Trang khóa: chỉ tìm khóa khi người dùng vừa bấm "Nối Fish" trong AI Studio (30 phút). */
  if (location.hostname.endsWith('fish.audio')) {
    const el = (t, css, x) => { const e = D.createElement(t); e.style.cssText = css; if (x) e.textContent = x; return e; };
    const host = D.createElement('div'); host.id = HOST_ID; const sh = host.attachShadow({ mode: 'open' }); (D.body || D.documentElement).append(host);
    let shown = '', closed = '';
    const bar = (id, text, label, act) => {
      if (shown === id || closed === id) return; shown = id; sh.replaceChildren(); if (!text) return;
      const b = el('div', 'all:initial;position:fixed;z-index:2147483000;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));margin:auto;max-width:460px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:10px 8px 10px 14px;border-radius:20px;border:1px solid rgba(143,169,200,.34);background:linear-gradient(150deg,#262b32,#14181e);color:#d7e0ea;font:15px/1.4 system-ui,sans-serif;box-shadow:0 14px 34px -12px rgba(0,0,0,.6)');
      const t = el('span', 'flex:1;min-width:0;overflow-wrap:anywhere', text); t.setAttribute('role', 'status'); b.append(t);
      if (label) { const k = el('button', 'all:unset;box-sizing:border-box;cursor:pointer;min-height:42px;display:flex;align-items:center;padding:0 14px;border-radius:999px;background:#8fa9c8;color:#141e29;font:600 15px system-ui,sans-serif;white-space:nowrap', label); k.setAttribute('role', 'button'); k.tabIndex = 0; k.addEventListener('click', e => { if (e.isTrusted) act(t, k); }); b.append(k); }
      const x = el('button', 'all:unset;cursor:pointer;width:36px;height:42px;text-align:center;font:20px system-ui', '×'); x.setAttribute('aria-label', 'Đóng'); x.addEventListener('click', () => { closed = id; shown = ''; sh.replaceChildren(); }); b.append(x); sh.append(b);
    };
    const findKey = () => { for (const i of D.querySelectorAll('input,textarea')) { const m = (i.value || '').match(RX_KEY); if (m) return m[0]; } return ((D.body.innerText || '').match(RX_KEY) || [])[0] || ''; };
    setInterval(() => {
      if (D.hidden) return; const m = location.href.match(RX_VOICE) || location.href.match(/[?&]modelId=([0-9a-f]{32})/i), flow = Date.now() - load('flow', 0) < 18e5;
      if (flow) { const k = findKey(); if (k) return bar('k' + k, 'Đã thấy khóa vừa tạo.', 'Dùng khóa này', (t, b) => { save('newkey', { k, t: Date.now() }); save('flow', 0); t.textContent = 'Xong. Quay lại tab AI Studio là dùng được.'; b.remove(); closed = ''; }); }
      if (m) { const id = m[1].toLowerCase(); return bar('v' + id, 'Dùng giọng này để đọc thoại?', 'Lấy giọng', (t, b) => { const name = /modelId=/i.test(location.href) ? '' : (D.title.split(/\s+AI Voice|\s*\|/i)[0] || '').trim().slice(0, 60); const about = D.querySelector('meta[name="description"]')?.content || '', g = (`${about} ${(D.querySelector('main') || D.body).innerText.slice(0, 700)}`.match(/\b(Female|Male)\b/) || [])[1]; save('inbox', { id, name, g: g ? g === 'Male' ? 'm' : 'f' : '', t: Date.now() }); t.textContent = 'Đã lấy giọng. Quay lại tab AI Studio để dùng.'; b.remove(); }); }
      if (flow) return bar('hint', 'Đăng nhập rồi bấm tạo API key. Khóa hiện ra thì nút lấy khóa sẽ nằm ở đây.');
      if (!shown.startsWith('k')) bar('', '');
    }, 900);
    return;
  }

  const FREE = 's3-pro-free', MODELS = { [FREE]: 'Miễn phí', 's3-pro': 'S3 Pro', 'drama-3': 'Drama 3' };
  const cfg = Object.assign({ auto: false, tale: false, taleTr: false, tts: true, call: true, tel: true, follow: true, pre: true, hide: true, feel: true, flow: true, pers: true, act: 3, model: FREE, y: 0.27, side: 'right' }, load('cfg', {}));
  if (cfg.paid) cfg.model = 's3-pro'; delete cfg.paid; if (!MODELS[cfg.model]) cfg.model = FREE;
  let key = load('key', '');
  let chats = load('chats', {});            // { idChat: { voices:[{names,lang,id,src}], t } }
  const saveCfg = () => save('cfg', cfg);
  const LANGS = { zh: 'Trung', ja: 'Nhật', ko: 'Hàn', en: 'Anh', ru: 'Nga', fr: 'Pháp', vi: 'Việt' };
  const TAG = { zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR', en: 'en-US', ru: 'ru-RU', fr: 'fr-FR', vi: 'vi-VN' };
  const SAMPLE = { zh: '你好，我一直在等你。', ja: 'こんにちは。ずっと待っていたよ。', ko: '안녕, 계속 기다리고 있었어.', en: 'Hey. I was waiting for you, you know.', ru: 'Привет. Я всё это время ждал тебя.', fr: 'Salut. Je t’attendais, tu sais.', vi: 'Em về rồi à? Anh đợi em nãy giờ.' };

  /* ---------- Nhận chữ ---------- */
  const HAN = '\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\u3005', KANA = '\\u3041-\\u3096\\u30a1-\\u30fa\\u30fc\\uff66-\\uff9d', HANGUL = '\\uac00-\\ud7af\\u3131-\\u318e', CYR = '\\u0400-\\u04ff';
  const rxAny = new RegExp(`[${HAN}${KANA}${HANGUL}${CYR}]`), rxAnyG = new RegExp(rxAny.source, 'g');
  const rxKana = new RegExp(`[${KANA}]`), rxHangul = new RegExp(`[${HANGUL}]`), rxCyr = new RegExp(`[${CYR}]`), rxCJK = new RegExp(`[${HAN}${KANA}${HANGUL}]`);
  // Chữ hay gặp trong tiếng Trung mà tiếng Nhật hầu như không dùng
  const rxZh = /[你您她它们們这這吗嗎呢吧啊呀哦嗯嘛啦没沒么麼说說还很谁哪爱为爲对对时时过过让讓给給开开门见觉觉现实问题欢头发东车马话语谢请认识听该从边样长风场电书张业动劳达连运进远选适图团园圆坏块处备复奖妈孙宁审尘层岛币师帮归录忆怀态总惊惯战戏户拥择换损摇敌显晓杀权杨极树桥梦检毕汉汤沟泪洁测济满灵烦烧热爷牵环疯皱盖盘种稳穷笔签简纪约红级纯纸线练细终经结绕绝统继绩维缘网罗羡职联聪肃胜脑脸艺节苏药获虑虽补袭观规视览计订讨训议记讲许论设访证评词试诗诚诞详误诸读课谈谊谋谎谜谓负财责败货质贪贫购贵费贺资赌赏赔赖赶趋跃踪轮软轻载较辆输迟递遗针钟钥钱铁铃银锁错键镜闪闭闷闹闻阳阴阵阶际陆陈险隐难页顺须顾顿预领频愿飘飞饭饮饿馆驾骂骄骗鱼鲜鸟鸡鸣齐龙们]/;
  const PUNCT = '\\s\\d\\u3000-\\u3004\\u3006-\\u303f\\uff01-\\uff20\\uff3b-\\uff40\\uff5b-\\uff65\\u2026\\u2014\\u30fb!?,.~、。';
  const RUN = new RegExp(`[${HAN}${KANA}${HANGUL}${CYR}][${HAN}${KANA}${HANGUL}${CYR}${PUNCT}:;«»„“”\\u2013-]*`, 'g');
  const rxViet = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i;
  const QUOTES = /“([^”\n]{1,900})”|「([^」\n]{1,900})」|『([^』\n]{1,900})』|"([^"\n]{1,900})"|«([^»\n]{1,900})»|„([^“”\n]{1,900})[“”]|‘((?:[^’\n]|’(?=\p{L})){1,900})’/gu;
  const count = s => (s.match(rxAnyG) || []).length;
  const tidy = s => s.replace(/\s+/g, ' ').trim();

  // Bỏ phiên âm, bản dịch; chỉ giữ phần cần đọc
  function clean(raw) {
    let s = raw.replace(/[（(\[［【][^（()）\[\]［］【】]*[）)\]］】]/g, m => rxAny.test(m) && !/[a-zà-ỹ]/i.test(m) && !/^[\[［【]/.test(m) ? m : ' ');
    // furigana kiểu 漢字(かんじ)
    s = s.replace(new RegExp(`([${HAN}])[（(][${KANA}]+[）)]`, 'g'), '$1');
    if (rxViet.test(s) || /[a-z]{2,}(\s+[a-z']+){3,}/i.test(s)) s = (s.match(RUN) || []).join(' ').replace(/[\s:;«„“–-]+$/, '');
    return tidy(s.replace(/[*_`#|]/g, ''));
  }

  /* ---------- Tiếng Anh, tiếng Pháp ----------
     Cùng bộ chữ với tiếng Việt nên phải đoán theo từ. Chỉ nhận câu có dấu ngoặc kép, hoặc đứng sau "Tên:" / gạch đầu dòng. */
  const words = x => new Set(x.split(' '));
  const W_EN = words("i i'm i'll i've i'd you you're you'll you've your yours he he's she she's it it's its we we're they they're the an and are was were be been being do does did don't didn't doesn't not no yes yeah yep nope my mine his her our us him them this that that's these those what what's who why how where when which but if or so of in at for with from have has had will won't would can can't could couldn't should shouldn't just go going gonna wanna come stay leave please sorry thank thanks hello hi hey okay ok wait stop love want need know think let let's never always here there now again good morning night baby darling sweetheart idiot is isn't aren't wasn't to me too then tell look listen shut up down out back hold kiss miss hate really maybe nothing something anything everything about because sure fine right all still well oh wow damn shh run get got take give say said see feel mean much more only one time home about too liar goodbye bye");
  const W_FR = words("je tu il elle nous vous ils elles ne pas est es suis sommes êtes sont ai as avez avons ont un une des du de la le les et mais que qui quoi ce ça cela cette ces c'est moi toi lui oui non merci bonjour bonsoir salut mon ma mes ton ta tes votre notre avec pour dans sur plus jamais toujours bien très trop pourquoi comment où quand viens va vas aller laisse laisse-moi attends arrête reste pardon désolé désolée chéri chérie amour mademoiselle monsieur madame dieu alors rien tout encore ici là si on y en au aux sans être avoir fait fais dis regarde écoute peux veux sais aime t'aime j'ai adieu bien-sûr voilà enfin peut-être aussi même comme personne maintenant demain mignon mignonne idiot idiote fou folle nuit coeur cœur");
  const W_VI = words("không khong anh em tôi là và của có cái này một người đi sao gì nhé rồi thì mà cho với nào chị ông bà cô cậu mình con cũng đã được nói thôi vâng dạ ừ hả nha xin chào cảm ơn hay biết yêu ai ra vào lên cả hai ba trong ngoài khi như nha à ạ chưa chết chờ xem hôm nay mai thế nhưng tao");
  const rxViOnly = /[ăđơưìíòóúýạảãằắẳẵặầấẩẫậẻẽẹềếểễệỉĩịỏõọồốổỗộờớởỡợủũụừứửữựỳỷỹỵ]/i;
  const lat = x => (x.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").match(/[\p{Script=Latin}]+(?:['-][\p{Script=Latin}]+)*/gu) || []);
  function score(x) {
    const t = lat(x), o = { n: t.length, en: 0, fr: 0, vi: 0 }, caps = new Set((x.normalize('NFC').match(/\p{Lu}[\p{Script=Latin}]*/gu) || []).map(w => w.toLowerCase())); let names = 0;
    for (const w of t) { if (rxViOnly.test(w)) { if (caps.has(w)) names++; o.vi += 2; continue; } if (W_VI.has(w)) o.vi++; if (W_EN.has(w) || /'(?:s|re|ll|ve|m|d|t)$/.test(w)) o.en++; if (W_FR.has(w) || /^(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)'/.test(w)) o.fr++; if (/[çœëïûôêèùÿ]/.test(w)) o.fr += .6; }
    if (names && Math.max(o.en, o.fr) >= 2) { o.vi -= names * 2; o.n -= names; }   // tên Việt nằm trong câu ngoại ngữ
    return o;
  }
  // hint: các tiếng Anh / Pháp đã chọn cho nhân vật trong chat này. Trả về 'en', 'fr' hoặc ''
  function latinLang(x, hint, strict) {
    const o = score(x); if (!o.n) return ''; const top = Math.max(o.en, o.fr);
    if (o.vi && o.vi >= top) return '';
    if (!top) { const only = hint?.size === 1 ? [...hint][0] : ''; return !strict && only && !o.vi && (o.n > 1 || /[.!?…,—-]\s*$/.test(x)) ? only : ''; }
    if (o.n > 3 && top / o.n < .22 && !hint?.size) return ''; if (strict && (o.n < 2 || top / o.n < .3)) return '';
    return o.en === o.fr ? (hint?.size === 1 ? [...hint][0] : 'en') : o.en > o.fr ? 'en' : 'fr';
  }
  // Bỏ [chỉ dẫn], (bản dịch) và vế tiếng Việt đứng sau dấu gạch
  function cleanLatin(raw) {
    const s = raw.replace(/[（(\[［【][^（()）\[\]［］【】]*[）)\]］】]/g, ' '), seg = s.split(/\s+[\/|–—-]+\s+/), keep = seg.filter(x => { const o = score(x); return !o.n || o.vi < Math.max(o.en, o.fr) || !o.vi; });
    return tidy((keep.length && keep.length < seg.length ? keep.join(' ') : s).replace(/[*_`#|]/g, ''));
  }
  const cleanVi = raw => tidy(raw.replace(/[（(\[［【][^（()）\[\]［］【】]*[）)\]］】]/g, ' ').replace(/[*_`#|]/g, ''));
  // Câu thoại tiếng Việt: có chữ Việt, không phải chữ được nhấn mạnh như "hoàng đế" giữa lời kể
  function viTalk(str, a, b, inner) {
    const t = cleanVi(inner), o = score(t); if (!o.n || (Math.max(o.en, o.fr) > o.vi)) return ''; const bf = str.slice(0, a);
    if (bf.lastIndexOf('(') > bf.lastIndexOf(')')) return '';
    return /[.!?…~—,-]$/.test(t) || o.n > 4 || /(?:^|[:：,.!?…\]*])\s*$/.test(bf) && (o.n > 1 || !str.slice(b).trim()) ? t : '';
  }
  // Tách câu, không mất chữ nào: ghép lại là ra đúng câu gốc
  const sentsOf = t => t.split(/(?<=[。！？!?][。！？!?…]*)(?![。！？!?…])|(?<=[^.\s]\.)(?=\s)/).filter(x => x.trim());

  // Trả về [{a,b,text}] theo vị trí trong chuỗi của một đoạn văn
  const leadOf = (str, i) => (str.slice(Math.max(0, i - 200), i).match(LEADS) || [])[1] || '';
  function findLines(str, hint) {
    const out = []; let m; QUOTES.lastIndex = 0;
    while ((m = QUOTES.exec(str))) {
      const inner = m.slice(1).find(x => x != null), lead = leadOf(str, m.index), at = { a: m.index, b: m.index + m[0].length, lead };
      if (rxAny.test(inner)) { const text = clean(inner); if (count(text)) out.push({ ...at, text, ai: richOf(lead, inner) }); continue; }
      const text = cleanLatin(inner), lang = latinLang(text, hint); if (lang) { out.push({ ...at, text, lang, ai: richOf(lead, inner, lang) }); continue; }
      const vi = hint?.vi && viTalk(str, at.a, at.b, inner); if (vi) out.push({ ...at, text: vi, lang: 'vi', ai: richOf(lead, inner, 'vi') });
    }
    if (out.length) return out;
    // Không có dấu ngoặc kép: chỉ nhận câu đủ dài, để không đọc nhầm một cái tên
    RUN.lastIndex = 0;
    while ((m = RUN.exec(str))) {
      const who = m[0].match(new RegExp(`^[${CYR}]{2,20}(?:\\s[${CYR}]{2,20})?:\\s*`)); if (who) { m[0] = m[0].slice(who[0].length); m.index += who[0].length; if (!m[0].trim()) continue; }
      const t = m[0].replace(/[\s,.、(（:;«„“–-]+$/, x => x.startsWith('.') && rxCyr.test(m[0]) ? x.match(/^\.+/)[0] : ''), n = count(t), ru = !rxCJK.test(t);
      if ((ru ? n >= 8 && /\S\s+\S/.test(t) : n >= 4) || (n >= (ru ? 2 : 1) && /[。！？!?…~]$/.test(t))) { const text = clean(t), lead = leadOf(str, m.index); if (count(text)) out.push({ a: m.index, b: m.index + t.length, text, lead, ai: richOf(lead, t) }); }
    }
    if (out.length) return out;
    // Anh, Pháp không ngoặc kép: "Lucas: I know." hoặc "– Je sais."
    m = str.match(/^(\s*(?:[\p{L}][\p{L} .'’/-]{0,30}[:：]|[–—-])\s*)((?:[\[［【][^\]］】]*[\]］】]\s*)*)([^（(\n]+)/u);
    if (m) { const body = m[2] + m[3], text = cleanLatin(body), lang = score(m[3]).vi ? '' : latinLang(text, hint, true); if (lang) { const x = m[1].length + m[2].length, e = m[1].length + body.trimEnd().length; if (e > x) out.push({ a: x, b: e, text, lang, lead: m[2], ai: richOf(m[2], m[3], lang) }); } }
    // Tiếng Việt không ngoặc kép: "– Em đến rồi à?" hoặc "Lâm: Anh đây."
    if (!out.length && hint?.vi && (m = str.match(/^(\s*(?:([\p{L}][\p{L} .'’/-]{0,30})[:：]|[–—-])\s*)((?:[\[［【][^\]］】]*[\]］】]\s*)*)([^（(\n]+)/u)) && (!m[2] || voices().some(v => v.names.some(n => norm(n) === norm(m[2]))))) {
      const body = m[4].split(/\s[–—-]\s/)[0], text = cleanVi(body), x = m[1].length + m[3].length, e = x + body.trimEnd().length; if (text && score(text).vi && e > x) out.push({ a: x, b: e, text, lang: 'vi', lead: m[3], ai: richOf(m[3], body, 'vi') });
    }
    return out;
  }

  /* ---------- Cảm xúc: suy từ lời dẫn tiếng Việt quanh câu thoại ----------
     Mỗi nhóm lấy tối đa một cách nói, ưu tiên chữ nằm gần câu thoại nhất. */
  const FEEL = [
    ['vol', 'whispering', 'thì thầm|thì thào|thầm thì|nói thầm|rỉ tai|ghé (?:sát )?(?:vào )?tai|kề (?:sát )?tai|bên tai|chỉ đủ (?:cho )?\\S+ nghe'],
    ['vol', 'speaking very softly', 'nói nhỏ|khẽ (?:nói|đáp|hỏi|gọi|bảo)|nhỏ giọng|hạ giọng|lí nhí|nhỏ xíu|nhỏ như muỗi|khe khẽ'],
    ['vol', 'mumbling', 'lẩm bẩm|lầm bầm|làu bàu|lầu bầu|ậm ừ|nói lí nhí'],
    ['vol', 'shouting', 'hét|gào|quát|gầm|la lên|la lớn|thét|rống'],
    ['vol', 'calling out loudly', 'gọi to|gọi lớn|nói to|lớn tiếng|cao giọng(?! bất thường| đầy)'],
    ['tone', 'hoarse, husky voice', 'khàn(?: khàn| đặc)?|rè(?: đặc)?|khản|đặc quánh|khô khốc'],
    ['tone', 'low, deep voice', 'trầm thấp|trầm khàn|giọng trầm|trầm giọng|trầm trầm'],
    ['tone', 'voice trembling', 'run rẩy|run run|giọng run|run giọng|run lên|lạc giọng|lạc đi|nghẹn(?: ngào| lại)?|vỡ ra|đứt quãng'],
    ['tone', 'sleepy, drowsy', 'ngái ngủ|buồn ngủ|ngáp|mơ màng|lơ mơ|chưa tỉnh'],
    ['tone', 'drunk, slurred', 'say khướt|say mèm|ngà ngà|lè nhè|men rượu'],
    ['mood', 'angry', 'giận dữ|tức giận|nổi giận|phẫn nộ|nghiến răng|gằn|cáu|bực (?:bội|tức|mình)|điên tiết|gắt(?: gỏng| lên)?|bùng nổ|nổi đóa'],
    ['mood', 'sulking, childishly pouting', 'hờn dỗi|giận dỗi|dỗi|phụng phịu|bĩu môi|phồng má|hậm hực'],
    ['mood', 'coaxing and affectionate, slightly spoiled', 'làm nũng|nũng nịu|nũng|vòi vĩnh|dụi|cọ (?:cọ|má|đầu)|mè nheo'],
    ['mood', 'jealous, bitter', 'ghen(?: tuông| tị)?|chua (?:loét|chát)|ghen tức'],
    ['mood', 'teasing, playful', 'trêu(?: chọc| ghẹo)?|ghẹo|tinh nghịch|tinh quái|ranh mãnh|đùa|nháy mắt|láu lỉnh'],
    ['mood', 'mocking, sarcastic', 'mỉa mai|châm biếm|chế giễu|giễu cợt|châm chọc|nhếch (?:môi|mép)|cười khẩy|khinh khỉnh'],
    ['mood', 'shy, embarrassed', 'ngượng(?: ngùng| nghịu)?|xấu hổ|đỏ mặt|bẽn lẽn|thẹn(?: thùng)?|vành tai (?:đỏ|ửng)|tai đỏ|ấp úng'],
    ['mood', 'pleading', 'van (?:xin|nài|lơn)|cầu xin|nài nỉ|năn nỉ|khẩn cầu|cầu khẩn'],
    ['mood', 'sincere, earnest', 'thành khẩn|chân thành|nghiêm túc|trịnh trọng|kiên định|chắc nịch'],
    ['mood', 'frightened, panicked', 'sợ hãi|hoảng (?:hốt|loạn|sợ)|hốt hoảng|kinh hãi|hoảng'],
    ['mood', 'worried, concerned', 'lo lắng|lo âu|sốt ruột|cuống(?: quýt| lên)?|bất an|xót(?: xa)?'],
    ['mood', 'surprised', 'ngạc nhiên|sửng sốt|kinh ngạc|bất ngờ|tròn mắt|ngỡ ngàng|sững (?:sờ|người)'],
    ['mood', 'excited, delighted', 'phấn khích|hào hứng|hớn hở|reo|vui (?:vẻ|sướng|mừng)|mừng rỡ|háo hức|rạng rỡ|hạnh phúc|sáng bừng'],
    ['mood', 'sad, wistful', 'buồn(?: bã| rầu)?|u sầu|tủi thân|ấm ức|uất ức|đau (?:lòng|đớn|khổ)|thất vọng|hụt hẫng|cô đơn|chua xót'],
    ['mood', 'tired, weary', 'mệt mỏi|uể oải|rã rời|kiệt sức|mỏi mệt'],
    ['mood', 'proud, smug', 'đắc ý|tự hào|kiêu ngạo|tự mãn|vênh'],
    ['mood', 'hesitant', 'ngập ngừng|do dự|lưỡng lự|chần chừ|lắp bắp|ấp a ấp úng'],
    ['mood', 'holding back tears', 'kìm (?:nén )?nước mắt|cố không khóc|đỏ hoe|hoe đỏ|rưng rưng|ngấn (?:lệ|nước)|tắc tiếng|nuốt nghẹn'],
    ['mood', 'crying', 'khóc|nức nở|sụt sùi|thút thít|nước mắt|rơi lệ|mếu máo'],
    ['mood', 'low and threatening', 'gằn giọng|đe dọa|đe doạ|cảnh cáo|hăm dọa|hạ thấp tông'],
    ['mood', 'suppressed anger, tense', 'kìm nén|kiềm chế|nén giận|căng cứng'],
    ['mood', 'flat and emotionless', 'phẳng (?:lỳ|lì|lặng)|vô cảm|không (?:chút )?cảm xúc|chết lặng|trống rỗng|giọng rỗng'],
    ['mood', 'cold, distant', 'lạnh lùng|lạnh nhạt|lạnh băng|lạnh tanh|lạnh ngắt|giọng lạnh|hờ hững|dửng dưng|thờ ơ'],
    ['mood', 'awkward, forced smile', 'cười gượng|gượng gạo|gượng cười|sượng(?: trân)?|lúng túng|bối rối'],
    ['mood', 'bitter, self-mocking', 'tự giễu|cười (?:chua chát|khổ|đắng|buồn)|chua chát|cay đắng'],
    ['mood', 'pretending to be fine, slightly fake', 'cố tỏ ra|giả vờ|vờ như|hơi giả|tỏ vẻ (?:bình thường|không sao)|chữa cháy'],
    ['mood', 'suspicious, probing', 'nghi ngờ|nghi hoặc|ngờ vực|dò xét|thăm dò|hoài nghi|dò hỏi'],
    ['mood', 'fragile, vulnerable', 'mong manh|yếu ớt|yếu đuối|dễ tổn thương'],
    ['mood', 'resigned, helpless', 'bất lực|buông xuôi|cam chịu|bỏ cuộc'],
    ['mood', 'warm, reassuring', 'an ủi|trấn an|gần gũi|ấm áp|vỗ về|dỗ dành'],
    ['mood', 'tender, loving', 'dịu dàng|âu yếm|trìu mến|cưng chiều|ôn nhu|yêu chiều|nâng niu|êm ái|hôn'],
    ['tone', 'out of breath, broken phrases', 'hụt hơi|đứt hơi|thở không ra hơi|đứt quãng'],
    ['tone', 'pitch jumping up', 'vút cao(?: giọng)?|cao vút|cao giọng bất thường|lạc tông'],
    ['pace', 'speaking fast, rushed', 'nói nhanh|dồn dập|liến thoắng|nói một hơi|vội vã|vội vàng|gấp gáp|tuôn (?:ra|trào)'],
    ['pace', 'speaking slowly, stressing each word', 'chậm rãi|(?:nhấn|gằn|nhả|tách) từng|từng chữ|từng tiếng một|rành rọt|thong thả'],
    ['pace', 'dragging out the words', 'kéo dài (?:chữ|giọng|âm|từng)|ngân dài|dài giọng'],
    ['pace', 'trailing off at the end', 'nhỏ dần|buông lơi|tan dần|bỏ lửng|lửng lơ|lịm dần'],
    ['lead', 'huffing through the nose', 'thở hắt ra bằng mũi|hừ(?: mũi| lạnh| nhẹ| một tiếng)?|khịt mũi'],
    ['lead', 'sighing', 'thở dài|thở hắt(?: ra)?|thở phào'],
    ['lead', 'inhaling deeply', 'hít (?:vào )?(?:một )?(?:hơi )?(?:thật )?sâu|hít (?:vào )?một hơi(?: thật)?(?: sâu)?'],
    ['lead', 'gasping', 'hít gấp|hít vào gấp|giật mình|giật thót|hít một ngụm khí lạnh'],
    ['lead', 'swallowing nervously', 'nuốt (?:nước bọt|khan)|yết hầu \\S+'],
    ['lead', 'clear throat', 'hắng giọng|đằng hắng|ho khan'],
    ['lead', 'sobbing', 'nức nở|nấc(?: lên| nghẹn)?'],
    ['lead', 'panting', 'thở dốc|thở gấp|hổn hển|thở hồng hộc'],
    ['lead', 'yawning', 'ngáp'],
    ['lead', 'laughing', 'cười (?:lớn|to|vang|phá lên|ha hả|sằng sặc|rộ)|phá lên cười'],
    ['lead', 'chuckling', 'bật cười|cười khẽ|khẽ cười|phì cười|cười trầm|cười thành tiếng|(?:cười )?khúc khích'],
    ['lead', 'groaning', 'rên(?: rỉ| khẽ| lên)?'],
    ['mood', 'relieved', 'nhẹ nhõm|thở phào|trút được'],
    ['mood', 'strained, in pain', 'đau đến|nén đau|chịu đau|gồng mình|cắn răng'],
    ['mood', 'absent-minded, distant', 'lơ đãng|thẫn thờ|thất thần|mất hồn'],
    ['mood', 'casual, matter-of-fact', 'thản nhiên|bình thản|tỉnh bơ|như không có gì|thuận miệng'],
    ['mood', 'tentative, careful', 'dè dặt|rón rén|cẩn thận từng|thăm chừng'],
    ['mood', 'guilty, apologetic', 'hối lỗi|áy náy|có lỗi|hối hận|ăn năn'],
    ['mood', 'longing', 'nhớ nhung|lưu luyến|quyến luyến|khao khát'],
    ['mood', 'possessive, intense', 'chiếm hữu|bá đạo|không cho phép'],
    ['mood', 'low and seductive', 'quyến rũ|mời gọi|câu dẫn|mê hoặc'],
    ['mood', 'impatient', 'mất kiên nhẫn|thiếu kiên nhẫn|sốt sắng'],
    ['mood', 'cold, humorless laugh', 'cười (?:nhạt|lạnh|khan)(?: nhẽo)?'],
    ['mood', 'thoughtful, lost in thought', 'trầm ngâm|trầm tư|đăm chiêu|suy tư|nghĩ ngợi|ngẫm nghĩ'],
    ['mood', 'curious', 'tò mò|hiếu kỳ'],
    ['tone', 'stuffy nose from crying', 'nghẹt mũi|nghèn nghẹt|sụt sịt'],
    ['tone', 'speaking through clenched teeth', 'qua kẽ răng'],
    ['tone', 'muffled voice', 'giọng nghẹt|vùi mặt|úp mặt|rúc (?:mặt|đầu)'],
    ['snd', 'smiling while speaking', 'mỉm cười|vừa cười vừa nói|cười nhẹ|cười hiền|cong (?:môi|mắt|khóe)|cười'],
    // Chỉ dùng khi người dùng tự tả giọng, không suy từ lời dẫn
    ['base', 'warm, low voice', 'trầm ấm'], ['base', 'clear, bright voice', 'trong trẻo|trong veo|giọng sáng'], ['base', 'slightly nasal', 'âm mũi|giọng mũi'],
    ['base', 'energetic', 'năng lượng|năng động|sôi nổi'], ['base', 'gruff, blunt', 'cộc cằn|cục cằn|cộc lốc|cục súc|thô lỗ'], ['base', 'insecure', 'tự ti|rụt rè|nhút nhát'],
    ['base', 'calm, composed', 'điềm tĩnh|bình tĩnh|điềm đạm|trầm tĩnh|trầm ổn'], ['base', 'mature', 'chững chạc|trưởng thành'], ['base', 'youthful', 'trẻ con|trẻ trung|thiếu niên|thiếu nữ'], ['base', 'lazy, languid', 'lười biếng|lười nhác|biếng nhác'], ['base', 'arrogant, confident', 'ngạo mạn|cao ngạo|tự tin'], ['base', 'gentle', 'hiền|nhẹ nhàng|mềm mại']
  ].map(([g, c, x]) => [g, c, new RegExp(`(?<![\\p{L}])(?:${x})(?![\\p{L}])`, 'giu')]);
  const NEG = /(?:không|chẳng|chưa|đừng|chớ|hết|nín|thôi|nhịn)\s+(?:hề\s+|còn\s+|được\s+|thể\s+)?$/iu;
  const SMILE = 'smiling while speaking', noSmile = /angry|anger|threat|cold|crying|tears|frightened|mocking|awkward|bitter|emotionless/;
  const level = b => /(?:hơi|thoáng|chút|có phần)\s+$/iu.test(b) ? 'slightly ' : /(?:cực kỳ|vô cùng|tột cùng|hết sức|quá đỗi)\s+$/iu.test(b) ? 'extremely ' : '';
  function hits(text) { const o = []; FEEL.forEach(([g, c, rx], pr) => { rx.lastIndex = 0; let m; while ((m = rx.exec(text))) if (!NEG.test(text.slice(Math.max(0, m.index - 16), m.index))) o.push({ g, c: (g === 'mood' || g === 'tone') && !/slightly/.test(c) ? level(text.slice(Math.max(0, m.index - 14), m.index)) + c : c, pr, at: m.index, end: m.index + m[0].length }); }); return o.filter(x => !o.some(y => y !== x && y.g === x.g && y.at <= x.at && y.end >= x.end && (y.end - y.at > x.end - x.at || y.pr < x.pr))); }
  function scanFeel(text, near) {            // near: 'end' = chữ ở cuối gần câu thoại hơn
    const best = {};
    for (const x of hits(text)) { if (x.g === 'base') continue; x.d = near === 'end' ? text.length - x.end : x.at; (best[x.g] ||= []).push(x); }
    for (const g in best) best[g].sort((p, q) => p.d - q.d || p.pr - q.pr);
    return best;
  }
  // Người dùng tả giọng bằng tiếng Việt -> chỉ dẫn tiếng Anh
  const describe = t => [...new Set(hits(t).sort((a, b) => a.at - b.at).filter(x => x.g !== 'lead').map(x => x.c))].filter((c, i, l) => c !== SMILE || !l.some(x => noSmile.test(x))).slice(0, 4).join(', ');

  /* Chỉ dẫn do AI ghi trong [...]: tiếng Anh thì giữ, tiếng Việt thì đổi sang tiếng Anh. Không hiểu thì bỏ, để Fish không đọc nhầm */
  const RX_BR = /[\[［【]\s*([^\[\]［］【】:|\n]{2,90}?)\s*[\]］】]/g;
  const LEADS = /((?:[\[［【][^\[\]［］【】:|\n]{2,90}[\]］】]\s*)+)$/;
  // Từ điển sắc thái: chỉ dẫn tiếng Việt | lời dặn diễn viên cho Fish, dấu + là tách thành nhiều ngoặc
  const LEX = new Map(), LEXP = new Map();
  for (const x of `giọng trầm vang lồng ngực|deep resonant chest voice
giọng ấm dịu, tròn vành|warm rounded voice
giọng khàn nhẹ, có hạt cát|slightly husky, gravelly voice
giọng khàn đặc, vỡ tiếng|very hoarse, voice cracking
giọng trong, sáng, sắc nét|clear, bright, crisp voice
giọng mỏng, mong manh|thin, fragile voice
giọng nhiều hơi, mềm nhòe|breathy, soft voice
giọng có âm mũi nhẹ|slightly nasal voice
giọng đanh, sắc lạnh|hard, cold, cutting voice
giọng rỗng, khô khốc, vô hồn|hollow, dry, lifeless voice
giọng lè nhè, nặng mí, ngái ngủ|sleepy, mumbling, half awake
nói sát mic, thân mật gần gũi|close to the ear, intimate and quiet
hơi lùi lại, âm thoang thoảng xa|distant, as if from across the room
nghẹn lại ở cổ họng|throat tight, words catching
nén hơi ở lồng ngực|breath held in, chest tight
vang nhẹ, rõ chữ như nói trước đám đông|projecting clearly, as if to a crowd
che miệng/nói khẽ sợ người khác nghe thấy|hushed, afraid of being overheard
rất nhỏ, gần như hơi thở|barely audible, almost only breath
nhỏ nhẹ, giữ riêng tư|quiet and private
vừa phải, đời thường|casual, everyday tone
dầy, có lực, vững chãi|full, firm, steady voice
mạnh, gắt, vang|loud and sharp
bùng nổ hết cỡ nhưng không bể giả tạo|exploding with raw emotion
tắt dần âm lượng về cuối câu|voice fading away toward the end
hạ sâu xuống quãng thấp|dropping to a low pitch
thấp đều, phẳng|low, flat, even
trung tính tự nhiên|natural and relaxed
hơi nâng tông, cảnh giác hoặc tươi hơn|pitch slightly raised, alert
vút cao đột ngột|pitch suddenly jumping up
lạc tông / vỡ nốt nhẹ do xúc động|voice cracking with emotion
lên xuống uyển chuyển, sinh động|lively, melodic intonation
thả lỏng hoàn toàn|completely relaxed
hơi căng giữ phép|polite, slightly tense
căng cứng, nghiến hàm|tense, jaw clenched
rung nhẹ không kiểm soát|voice shaking uncontrollably
chặt nghẹn, không bật hết hơi được|choked, unable to get the breath out
dư âm cuối câu|long-break
im lặng nín thở|long-break+holding their breath, tense
im lặng lạnh ngắt|long-break+cold, shutting the other person out
im lặng nặng trĩu|long-break+heavy with sorrow
im lặng ấm, bình yên|long-break+warm and peaceful
im lặng chấp nhận|long-break+quiet acceptance
im lặng lơ đãng|long-break+absent, lost in thought
tăng tốc dồn dập|speeding up, words tumbling out
chậm đều nặng nhọc|slow and heavy, each word an effort
chậm dần về cuối câu|slowing down toward the end
nhanh rồi phanh gấp|rushing, then stopping short
đều đều máy móc có chủ đích|deliberately flat, forcing calm
đứt nhịp từng cụm ngắn|short broken bursts, fighting for breath
hít vào sâu, nén lại|inhaling deeply+holding something back
hít gấp, ngắn|gasping
hít nhẹ qua kẽ răng|sharp hiss of breath through the teeth
thở ra nhẹ, xoa dịu|exhaling softly+gentle, soothing
thở dài mệt mỏi, nặng|sighing+tired, weary
thở dài rất khẽ, gần như vô thanh|sighing softly+quietly sad
thở hắt ra bằng mũi|huffing through the nose
thở run, không đều|shaky, uneven breathing
hụt hơi, nói đứt quãng|panting+out of breath, broken phrases
bật hơi cười khẽ qua mũi|chuckling softly
thở phào nhẹ nhõm, giọng mềm đi|sighing+relieved, voice softening
nuốt nước bọt, chột dạ|swallowing nervously+uneasy, caught out
hắng giọng nhỏ|clear throat
tặc lưỡi nhẹ|clicking tongue+mildly annoyed
bập môi/mím môi rồi mới mở lời|break+reluctant, forcing the words out
chép miệng bất lực|clicking tongue+resigned
nghẹn ở cổ, ngắt chữ|choked up, swallowing before each word
tiếng cười tắt đột ngột|chuckling+break+smile gone, suddenly grave
cười nhạt, không có hơi ấm|cold, humorless laugh
cười rung vai, bật hơi thật|laughing+laughing helplessly while talking
ngáp nhẹ / giọng dính chữ|yawning+sleepy, words slurring together
hơi rùng mình / giọng run lập cập|shivering, voice trembling
vấp chữ nhẹ rồi lướt qua|stumbling slightly, talking a bit too fast
nói lắp âm đầu|stammering, flustered
giọng hơi gãy / vỡ nốt nhẹ|voice cracking slightly
nuốt mất âm cuối|swallowing the last word, trailing off
kéo dài nguyên âm suy tư|thoughtful, dragging out the vowels
tự ngắt ngang câu|abruptly cutting off
lắng đọng, sâu thẳm|still and deep, unhurried
trầm ấm, man mác buồn|low and warm, faintly sad
hoài niệm, giọng xa xăm|nostalgic, voice far away
thanh thản, buông bỏ nhẹ tênh|serene, letting go lightly
chấp nhận đầy xót xa|painful acceptance, soft voice
ấm lạnh đan xen|warm, with a quiet sadness underneath
bâng khuâng, ngập ngừng mơ hồ|wistful, unsure, drifting
bình yên tĩnh tại|peaceful, slow and even
trưởng thành, trầm tĩnh sau mất mát|calm and quiet, after a great loss
đêm khuya, thủ thỉ với chính mình|murmuring to themselves late at night
chênh vênh, lửng lơ|uncertain, sentence left hanging
dịu lại sau cơn bão|drained but calm, soft after crying
chiêm nghiệm, chậm và thấm|reflective, slow, letting words sink in
tủi thân, nhỏ lại|feeling wronged, small shaky voice
hụt hẫng, tụt tông|let down, voice sinking
trống rỗng, rỗng tuếch|numb and empty
run giọng, sắp vỡ òa|voice shaking, about to burst into tears
nghẹn ngào, tắc nghẽn|choking back sobs, pausing to breathe
khóc nức nở, nấc nhẹ|sobbing+crying, hiccuping between words
cười chua chát, tự giễu|bitter laugh, mocking themselves
cô độc, lọt thỏm|lonely, thin quiet voice
tuyệt vọng lặng lẽ|quiet despair, giving up
xót xa, thương cảm sâu|aching with sympathy, soft voice
ân hận, day dứt|full of remorse, heavy voice
van nài mong manh|fragile pleading, breath short
bất lực, buông tay|helpless, voice giving out
bực dọc, cáu gắt nhẹ|irritated, slightly snappy
tức giận kìm nén, gằn thấp|low growl, anger held in the throat
nghiến răng, giọng siết chặt|speaking through clenched teeth
bùng nổ, phẫn nộ tột độ|exploding with rage, shouting
phẫn uất vì bất công|indignant, shaking with injustice
lạnh lùng, đóng băng|icy, precise, distant
phẳng lỳ, hết hy vọng|flat, past caring
khinh bỉ ngầm|quiet contempt, faint sneer
mỉa mai, châm chọc sắc|sharply sarcastic
nhại giọng châm biếm|mimicking the other person mockingly
đe dọa êm ái|soft, calm menace
tuyệt giao, dứt khoát|final, cold and decisive
sượng trân, đóng băng|break+frozen, stiff and unnatural
cười gượng, chữa cháy|nervous forced laugh, covering up
cao giọng giả tạo|fake cheerfulness, pitch too high
lúng túng, luống cuống|flustered, tripping over words
ngập ngừng, e dè|hesitant, testing the waters
chột dạ, lảng tránh|guilty, evasive, talking a little fast
nói lí nhí, xấu hổ|mumbling, embarrassed
ngượng ngùng dễ thương|shy, bashful little laugh in the voice
tự ái, quay ngoắt|offended, curt, pretending not to care
nói dối vụng về|lying badly, overexplaining
cười mỉm bằng giọng|a smile in the voice
vui nhẹ, an nhiên|lightly happy, at ease
hào hứng, rạng rỡ|excited, glowing
vỡ òa hạnh phúc|overjoyed, laughing and near tears
dịu dàng, vỗ về|tender, soothing
ân cần, chở che|caring and protective, steady
thân mật, thủ thỉ gần tai|murmuring close to the ear
trìu mến, nâng niu|adoring, gentle, slow
tự hào lặng lẽ|quietly proud
biết ơn chân thành|sincerely grateful
nhẹ nhõm, trút gánh|relieved, as if a weight is gone
tinh nghịch, lém lỉnh|mischievous, playful rhythm
cà khịa thân quen|friendly teasing
cười nửa miệng, ẩn ý|smirking, suggestive pause
tự tin bình thản|calm confidence
trêu ghẹo mềm mỏng / thả thính|softly flirtatious, low voice with a smile
kiêu kỳ, sang chảnh|elegant and haughty
bướng bỉnh, ngang ngạnh|stubborn, defiant
bất an âm ỉ|uneasy, shallow breath
thì thầm hoảng sợ|terrified whisper, rushed
run rẩy, lạc giọng|trembling, voice cracking
hoảng loạn, thở dốc|panting+panicked, words breaking up
dè chừng, cảnh giác|wary, guarded, slow
nghi ngờ, dò xét|suspicious, probing
giật mình thảng thốt|gasping+startled
lạnh gáy, kinh hoàng|horrified, voice gone hoarse
ngơ ngác, chưa kịp tải|blank, confused
sửng sốt, không tin nổi|stunned, in disbelief
bàng hoàng, sụp đổ|long-break+shattered, thin hollow voice
vỡ lẽ, chợt hiểu ra|break+slowly realizing the truth
kinh ngạc, trầm trồ|amazed, in awe
vừa cười nhẹ vừa xót xa|smiling, with pain underneath
mắng gay gắt nhưng ẩn lo lắng|scolding harshly out of worry
lạnh lùng nhưng giọng hơi run|trying to stay cold, voice slightly shaking
tỏ ra vô tư để giấu ghen tuông/tổn thương|pretending not to care, hiding hurt
chúc phúc nhưng nén cay đắng|gentle, swallowing bitterness
dịu dàng nhưng dứt khoát từ chối|kind but firm refusal
thở phào nhưng còn ám ảnh|sighing+relieved but still shaken
giận dữ trộn bất lực|angry and helpless, close to breaking
tự hào nhưng ngượng ngùng|proud but embarrassed
căm ghét pha chút tiếc nuối|bitter hatred, with a trace of regret
đau lòng nhưng cố bình thản|heartbroken, forcing a calm voice
giọng nghẹt, vùi mặt|muffled voice
sụt sịt|sniffling
hạ tông cuối câu|pitch dropping at the end, final
nhướn nhẹ cuối câu|slight rising tone at the end
lướt nhanh cho qua|brushing past it quickly, evasive
luyến nhẹ, mềm giọng|soft, gliding tone
đổi ý giữa chừng|changing mind mid-sentence
nói vọng từ xa|calling from a distance
hơi say, lơi nhịp|slightly drunk, loose rhythm
run vì lạnh|shivering from the cold, voice trembling
xuống nước, cầu hòa|softening, trying to make peace
im lặng chờ đợi|long-break+waiting for an answer
cười bật thành tiếng|laughing
giọng hơi gãy|voice cracking slightly
lạc tông nhẹ|voice slipping off pitch slightly
nói nhỏ, kìm nén|speaking very softly, holding back
giọng khàn nhẹ, mới ngủ dậy|slightly hoarse, soft, just woke up
mệt rã rời, thiếu hơi|exhausted, short of breath
bâng khuâng, ngập ngừng|wistful, hesitant
xót xa, thương cảm|aching with sympathy
nhấn chậm từng chữ|speaking slowly, stressing each word
cảnh cáo trầm thấp|low, warning tone
gồng bình tĩnh|forcing calm, voice tight
cưng chiều, xuống giọng|doting, voice lowered and soft
dỗ dành mềm mỏng|coaxing gently, soothing
trầm thấp, áp sát|low, deep voice, very close
ghen ngầm, sắc lạnh|quietly jealous, cold edge
kìm nén rung động|holding back tender feelings, voice slightly unsteady
ấm lòng bất ngờ|touched, pleasantly surprised
tỏ ra vô tư để giấu ghen tuông|casual on the surface, jealous underneath
trêu chọc nhưng ẩn nghiêm túc|teasing, but serious underneath
cười xòa nhưng đang tự ái|laughing it off, pride stung
cằn nhằn nhưng đang cưng chiều|grumbling fondly
cười khẩy, khinh nhẹ|scoffing, slightly contemptuous
nức nở|sobbing`.split('\n')) { const [vi, en] = x.split('|'), k = vi.normalize('NFC'), v = en.split('+'); LEX.set(k, v); for (const p of k.split(/\s*[,\/]\s*/)) if (p.length > 4 && !LEXP.has(p)) LEXP.set(p, v); }
  const secOf = t => { const m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:s|giây)/i); return m ? Math.min(5, +m[1].replace(',', '.')) : 0; };
  function tagCues(t) {
    t = tidy(t.normalize('NFC')); const low = t.toLowerCase(), out = [], sec = low.match(/(\d+(?:[.,]\d+)?)\s*(?:s|giây)/);
    if (/^(?:long[- ]?break|long pause)$/.test(low)) return ['long-break']; if (/^(?:break|pause|short pause)$/.test(low)) return ['break'];
    if (rxAny.test(t)) return [];
    const bareTag = tidy(low.replace(/\d+(?:[.,]\d+)?\s*(?:s|giây)\+?/g, '')), exact = LEX.get(bareTag); if (exact) return exact;
    if (/^(?:ngắt ngang|tự ngắt)/.test(low)) out.push('abruptly cutting off');
    else if (/(?<!\p{L})(?:ngắt|nghỉ|dừng|khựng|im lặng|lặng|dư âm)(?!\p{L})/u.test(low)) out.push((sec ? +sec[1].replace(',', '.') >= .8 : /im lặng|nghỉ dài|nặng nề/.test(low)) ? 'long-break' : 'break');
    if (/^(?:nhấn|nhấn mạnh|nhấn giọng|emphasis)$/.test(low)) return ['emphasis'];
    const hs = hits(low), lead = hs.find(x => x.g === 'lead'); let c = [...new Set(hs.filter(x => x.g !== 'lead').sort((a, b) => a.at - b.at).map(x => x.c))]; if (c.some(x => noSmile.test(x))) c = c.filter(x => x !== SMILE);
    if (/laugh|chuckl/.test(lead?.c)) c = c.filter(x => x !== SMILE); if (lead) out.push(lead.c); if (c.length) out.push(c.slice(0, 3).join(', '));
    if (!out.length) for (const p of bareTag.split(/\s*[,\/;]\s*|\s+(?:nhưng|vừa)\s+/)) if (LEXP.has(p)) return LEXP.get(p);
    if (!out.length && /^[a-z][a-z ,'’-]+$/i.test(t)) out.push(low);
    return out;
  }
  const SOUND = /^(?:break|exhaling|clicking tongue|sharp hiss|sniffling|groaning|long-break|sighing|gasping|sobbing|panting|laughing|chuckling|clear throat|yawning|huffing|inhaling|swallowing)/;
  const br = c => `[${c}]`;
  // Dựng câu gửi Fish từ câu có sẵn [...]: đặt chỉ dẫn đúng chỗ, tối đa 2 cho mỗi vế
  function richOf(lead, inner, lang) {
    const parts = []; let last = 0, m, n = 0; const src = lead + inner; RX_BR.lastIndex = 0; const add = x => { const t = lang === 'vi' ? cleanVi(x) : lang ? cleanLatin(x) : clean(x); if (t && (lang ? /\p{L}/u.test(t) : count(t) || /^[。！？!?…~—.，、,]+$/.test(t))) parts.push({ t }); };
    while ((m = RX_BR.exec(src))) { add(src.slice(last, m.index)); last = m.index + m[0].length; const sec = secOf(m[1]); for (const c of tagCues(m[1])) { parts.push({ c, s: /break$/.test(c) ? sec : 0 }); n++; } }
    if (!n) return null; add(src.slice(last)); const out = [], cues = [], rest = []; let run = 0, said = 0, tail = 0;
    parts.forEach((p, i) => { if (p.t) { out.push(p.t); said += [...p.t].length; run = 0; return; } if (p.s) { if (parts.slice(i).some(x => x.t)) { if (said) rest.push([said, p.s]); } else tail += p.s; } if (run >= 3 || (!parts.slice(i).some(x => x.t) && !SOUND.test(p.c))) return; run++; out.push(br(p.c)); cues.push(p.c); });
    const all = cues.join(), st = cfg.act < 2 ? 0 : /sobbing|crying|begging|choking|choked|burst into tears|broken bursts/.test(all) ? (cfg.act > 2 ? 2 : 1) : /shak|trembl|tears|fragile|crack|sad|numb|despair|remorse|nostalg|sorrow|deep, unhurried|reflective/.test(all) ? 1 : 0;
    return cues.length ? { rich: out.join(' '), cues, st, rest: cfg.act < 2 ? [] : rest, tail: cfg.act < 2 ? 0 : tail, n: said } : null;
  }
  const plain = x => x.replace(RX_BR, ' ').replace(QUOTES, ' ').replace(/[（(][^（()）]*[）)]/g, ' ').replace(/\s+/g, ' ');
  const CLASH = [/angry|anger|threat|shout/, /tender|loving|warm|coaxing|delighted|playful/];
  const pick = (f, max) => {                 // gộp các nhóm thành một chỉ dẫn, không trộn cảm xúc chọi nhau
    const g = n => f[n]?.[0]?.c, m1 = f.mood?.[0], m2 = f.mood?.find(x => x.c !== m1.c && x.d - m1.d < 70 && !(CLASH[0].test(x.c + m1.c) && CLASH[1].test(x.c + m1.c)));
    let c = [g('vol'), g('tone'), m1?.c, g('pace'), m2?.c, g('snd')].filter(Boolean); if (c.some(x => noSmile.test(x))) c = c.filter(x => x !== SMILE);
    return [...new Set(c)].slice(0, max);
  };
  /* ---------- Tính cách: đọc System instructions ngay trong máy, không gửi đi đâu ----------
     Cùng một cảm xúc nhưng mỗi kiểu người nói ra một khác: người lạnh càng giận càng nói nhỏ, người lém lỉnh buồn vẫn cố đùa. */
  const TYPE = {
    cold: ['Lạnh, kiệm lời', 'lãnh khốc|cấm dục|mặt (?:than|lạnh|liệt)|(?:ít|hiếm khi|không) (?:biểu cảm|biểu lộ|cười)|băng sơn|núi băng|khó gần|trầm tính|kín đáo|hờ hững|dửng dưng|lạnh lùng|lạnh nhạt|lạnh như băng|lãnh đạm|xa cách|ít nói|kiệm lời|trầm lặng|trầm mặc|cao lãnh|kuudere|cold|aloof|distant|stoic|reserved|taciturn|quiet',
      { base: 'cool and restrained, saying little', anger: 'quiet icy anger, voice dropping instead of rising', sad: 'holding it in, only a slight crack in the voice', love: 'low and quiet, softer than usual but still restrained', shy: 'stiff and curt, hiding embarrassment', joy: 'barely amused, a hint of a smile', fear: 'controlled, tense under the surface', jeal: 'cool on the surface, clearly bothered' }],
    tsun: ['Ngoài cứng trong mềm', 'khẩu xà tâm phật|khẩu thị|miệng (?:độc|chê|cãi|nói không|nói ghét|mắng|dữ)|độc mồm|mồm độc|dao găm[^.\n]{0,12}đậu (?:phụ|hũ)|sĩ diện|ngoài mặt[^.\n]{0,40}(?:nhưng|mà) (?:trong|thật|lòng)|tsundere|khẩu thị tâm phi|ngạo kiều|cứng miệng|miệng cứng|ngoài lạnh trong nóng|ngoài cứng trong mềm|(?:bên |bề |vẻ )?ngoài[^.\\n]{0,40}(?:lạnh|cứng|cộc|gai góc|bất cần)[^.\\n]{0,60}(?:trong|thực ra|thật ra)[^.\\n]{0,50}(?:ấm|mềm|dịu|nóng|quan tâm|yếu|tổn thương|tự ti|dịu dàng)|cold outside|soft inside',
      { base: 'gruff and dismissive, caring underneath', anger: 'irritated, but hurt underneath', sad: 'acting tough, voice almost cracking', love: 'grumbling to hide how much they care', shy: 'flustered, snapping back', joy: 'pleased but pretending not to be', fear: 'scolding out of worry', jeal: 'annoyed, pretending not to be jealous' }],
    gentle: ['Dịu dàng', 'sủng (?:thê|vợ|user|nịch)?|cưng chiều|chiều chuộng|thê nô|(?:nghe lời|sợ|cưng|yêu|thương) vợ|tinh tế|biết lắng nghe|ga lăng|tâm lý|bao dung|nhân hậu|tốt bụng|quan tâm chăm sóc|dịu dàng|ôn nhu|ôn hòa|hiền(?: lành| dịu| hậu)?|ấm áp|nhẹ nhàng|chu đáo|ân cần|gentle|kind|warm|caring|soft-?hearted|tender',
      { base: 'soft and warm, unhurried', anger: 'hurt more than angry, voice still low', sad: 'soft, smiling through the sadness', love: 'very tender, close and quiet', shy: 'softly embarrassed, a small laugh in the voice', joy: 'warm, smiling while speaking', fear: 'worried, gently reassuring', jeal: 'quietly hurt, trying to be understanding' }],
    shy: ['Nhút nhát', 'sợ xã hội|sợ giao tiếp|ngại (?:giao tiếp|ngùng|đám đông)|(?:chưa|không) (?:từng|có kinh nghiệm)[^.\n]{0,8}yêu|thuần tình|thẹn thùng|hay ngại|ngại ngùng|nói lắp|nhút nhát|rụt rè|hay ngượng|dễ ngượng|dễ đỏ mặt|hay đỏ mặt|e thẹn|hướng nội|shy|timid|introvert(?:ed)?|bashful',
      { base: 'soft-spoken, a little unsure', anger: 'upset, voice shaking, not used to arguing', sad: 'small voice, trying not to cry', love: 'shyly tender, almost whispering', shy: 'flustered, stumbling slightly', joy: 'shyly happy', fear: 'scared, small voice', jeal: 'quietly insecure' }],
    playful: ['Tinh nghịch', 'lưu manh|vô sỉ|mặt dày|dẻo mồm|ghẹo|thả thính|trà xanh|phong lưu|đào hoa|đa tình|sát gái|badboy|bad boy|trap boy|lăng nhăng|lầy|tếu|gian manh|cà khịa|hóm hỉnh|dí dỏm|tinh nghịch|nghịch ngợm|lém lỉnh|láu cá|(?:thích|hay) (?:trêu|đùa|chọc)|hài hước|lầy lội|cợt nhả|dẻo miệng|playful|teasing|mischievous|flirt(?:y|atious)|witty',
      { base: 'light and teasing, lively rhythm', anger: 'the smile gone, suddenly serious', sad: 'laughing it off, hurt underneath', love: 'playful, but sincere underneath', shy: 'joking to cover embarrassment', joy: 'bright and teasing, about to laugh', fear: 'forced lightness, nervous', jeal: 'teasing, with a real edge' }],
    arrogant: ['Kiêu ngạo', 'bá đạo|tổng tài|độc đoán|gia trưởng|ngông nghênh|ngông|coi trời bằng vung|(?:tự luyến|ái kỷ)|công tử|thiếu gia|đại tiểu thư|nữ vương|(?:thích|hay|quen) ra lệnh|áp đảo|thống trị|cao cao tại thượng|dominant|ceo|bossy|kiêu ngạo|cao ngạo|ngạo mạn|tự phụ|kiêu căng|kiêu kỳ|tự cao|arrogant|haughty|cocky|prideful',
      { base: 'confident, relaxed, slightly condescending', anger: 'cutting and superior, controlled', sad: 'pride cracking, voice lower', love: 'proud, reluctantly tender', shy: 'flustered, still trying to sound superior', joy: 'smug and amused', fear: 'refusing to show fear', jeal: 'possessive and mocking' }],
    energetic: ['Năng động', 'mặt trời nhỏ|nhiệt tình|hòa đồng|hoà đồng|nói nhiều|lắm (?:lời|mồm)|lạc quan|tươi (?:sáng|vui)|hướng ngoại|tăng động|trẻ trung|sunshine|extrovert(?:ed)?|optimistic|năng động|hoạt bát|vui vẻ|sôi nổi|nhiệt huyết|hoạt ngôn|tăng động|cheerful|energetic|bubbly|outgoing|lively',
      { base: 'bright and lively, quick rhythm', anger: 'loud, openly upset', sad: 'energy gone, voice small', love: 'openly affectionate, excited', shy: 'talking too fast from embarrassment', joy: 'bursting with excitement', fear: 'panicked, talking fast', jeal: 'openly sulking' }],
    calm: ['Trầm, chững chạc', 'ổn trọng|thành thục|đáng tin(?: cậy)?|(?:luôn |biết |hay )?tính toán trước|sắc sảo|đĩnh đạc|từng trải|chín chắn|kiên nhẫn|học bá|tri thức|intelligent|patient|wise|điềm tĩnh|điềm đạm|trầm ổn|trầm tĩnh|chững chạc|trưởng thành|bình tĩnh|lý trí|calm|composed|mature|rational|level-headed',
      { base: 'calm and composed, unhurried', anger: 'calm but dangerous, every word measured', sad: 'heavy and quiet, still composed', love: 'deep warmth, patient', shy: 'slightly caught off guard, a brief pause', joy: 'quiet, warm amusement', fear: 'steady, with concern in the voice', jeal: 'calm, but firmer than usual' }],
    clingy: ['Hay làm nũng', 'bám dính|dính như sam|hay tủi thân|thích được (?:khen|dỗ|ôm|cưng)|niên hạ|cún (?:lớn|bự|nhỏ)|golden retriever|hay đòi|mít ướt|hay khóc|bám người|dính người|dính lấy|làm nũng|nhõng nhẽo|nũng nịu|mè nheo|cún con|clingy|needy|puppy',
      { base: 'soft and clingy, drawn-out endings', anger: 'whiny and upset', sad: 'pitiful and sniffly, wanting comfort', love: 'melting, clinging, affectionate', shy: 'shyly begging for attention', joy: 'giddy and affectionate', fear: 'scared, clinging', jeal: 'pouting, whining' }],
    gruff: ['Cộc cằn', 'giang hồ|đại ca|thô bạo|bạo lực|bộc trực|thẳng tính|thẳng như ruột ngựa|cộc tính|lỗ mãng|hổ báo|côn đồ|xã hội đen|mafia|dễ nổi (?:nóng|điên)|violent|aggressive|cộc cằn|cọc cằn|cục cằn|cục súc|thô lỗ|cộc lốc|nóng tính|nóng nảy|hung dữ|gruff|blunt|brash|hot-?tempered|short-?tempered',
      { base: 'blunt and rough, clipped sentences', anger: 'rough, barking anger', sad: 'rough voice, swallowing the lump in the throat', love: 'awkwardly gentle, rough voice softened', shy: 'gruff, embarrassed', joy: 'a rough chuckle in the voice', fear: 'harsh from worry', jeal: 'rough, clearly jealous' }],
    obsess: ['Chiếm hữu', 'điên cuồng|điên phê|điên tình|(?<!mất |khó |không |tự |biết )kiểm soát(?! (?:bản thân|cảm xúc|được))|khống chế|ghen tuông|hay ghen|bệnh hoạn|lụy tình|luỵ tình|si tình|cố chấp|giam (?:cầm|giữ)|độc chiếm|controlling|jealous|chiếm hữu|cố chấp|cuồng si|ám ảnh|bệnh kiều|yandere|possessive|obsess(?:ed|ive)',
      { base: 'low, intense, very close', anger: 'dangerously soft and controlled', sad: 'desperate, pleading quietly', love: 'intense, overwhelming tenderness', shy: 'hushed, fixated', joy: 'soft and satisfied', fear: 'terrified of losing them', jeal: 'soft voice with a threatening undertone' }],
    gloomy: ['Trầm buồn', 'âm trầm|cô độc|cô đơn|khép kín|nội tâm|(?:suy nghĩ )?tiêu cực|(?:từng|mang|chịu|đầy|nhiều) tổn thương|tổn thương (?:quá khứ|tâm lý)|trầm cảm|đa cảm|nhạy cảm|depress(?:ed|ive)|lonely|traumatized|u uất|u ám|u buồn|đa sầu|bi quan|tự ti|mặc cảm|melanchol(?:y|ic)|gloomy|pessimistic|insecure',
      { base: 'quiet and melancholic, low energy', anger: 'tired anger, more hurt than loud', sad: 'hollow and quiet', love: 'fragile tenderness, afraid to hope', shy: 'withdrawn, almost inaudible', joy: 'a small, surprised happiness', fear: 'anxious, voice thin', jeal: 'resigned, quietly hurt' }],
    manip: ['Êm dịu mà nguy hiểm', 'phúc hắc|bụng đen|đen bụng|tâm cơ|tính kế|giả (?:nai|tạo|vờ (?:đáng thương|yếu|ngây|hiền))|hai mặt|(?:ngoài|mặt) hiền[^.\n]{0,20}(?:trong|lòng) (?:gian|ác|độc)|tiếu lý tàng đao|cáo già|gian xảo|gian manh|thâm hiểm|two-faced|calculating|thao túng|xảo quyệt|mưu mô|nham hiểm|thâm trầm|bụng dạ khó lường|manipulative|cunning|scheming|sly',
      { base: 'soft, polite, unsettlingly calm', anger: 'gentle voice, quiet menace', sad: 'soft and wounded, a little too perfect', love: 'velvety, slow, drawing them in', shy: 'a brief pause, then a smooth smile', joy: 'a soft chuckle, amused at them', fear: 'smooth calm, thinking fast', jeal: 'sweet voice with a blade underneath' }],
    rebel: ['Bất cần', 'ngỗ nghịch|cá biệt|đầu gấu|học sinh hư|bụi đời|bướng(?: bỉnh)?|cứng đầu|ương (?:bướng|ngạnh)|không sợ trời|phá phách|stubborn|bad girl|bất cần|nổi loạn|ngang tàng|ngông cuồng|liều lĩnh|phóng túng|bất trị|rebellious|reckless|careless attitude|delinquent',
      { base: 'careless, lazy endings, a rough edge', anger: 'daring them, voice rising with a scoff', sad: 'shrugging it off, voice rough', love: 'offhand, but suddenly honest', shy: 'scoffing to cover embarrassment', joy: 'a crooked grin in the voice', fear: 'laughing it off, tense', jeal: 'scoffing, clearly bothered' }],
    dreamy: ['Mộng mơ', 'lãng mạn|thơ (?:mộng|thẩn)|bay bổng|hay mơ|romantic|poetic|mộng mơ|mơ mộng|lãng đãng|nghệ sĩ|u hoài|hay mơ màng|dreamy|whimsical|artistic soul',
      { base: 'breathy, drifting, looking far away', anger: 'hurt and quiet, breath uneven', sad: 'airy and distant, fading out', love: 'soft wonder, almost murmuring', shy: 'drifting off mid-sentence', joy: 'light, full of wonder', fear: 'breathless, voice floating', jeal: 'quiet, looking away' }],
    naive: ['Ngây thơ', 'ngốc nghếch|ngốc|khờ|hậu đậu|đáng yêu|dễ thương|trẻ con|vô tư|thật thà|clumsy|childish|cute|ngây thơ|trong sáng|hồn nhiên|ngây ngô|khờ khạo|đơn thuần|innocent|naive|pure-?hearted',
      { base: 'bright, open, sincere', anger: 'upset and confused, voice high', sad: 'honest tears, not hiding it', love: 'open and earnest, a little breathless', shy: 'stumbling over words, sincere', joy: 'genuinely delighted', fear: 'startled, small voice', jeal: 'confused and hurt, asking honestly' }],
    elder: ['Già dặn, minh triết', 'trưởng lão|lão gia|đạo mạo|hiền triết|già nua|lão luyện|cao tuổi|minh triết|bô lão|lão nhân|elderly|wise old|aged',
      { base: 'aged, dry and warm, pausing for breath', anger: 'low, stern, disappointed', sad: 'weathered voice, quiet acceptance', love: 'fond and slow, a smile in the breath', shy: 'a dry little cough, amused', joy: 'a soft, wheezy chuckle', fear: 'grave and slow', jeal: 'dry, knowing' }],
    numb: ['Kiệt sức, tê liệt', 'vô cảm|mất cảm xúc|chán đời|chán chường|kiệt sức|tuyệt vọng|emotionless|apathetic|kiệt quệ|mất kết nối|tê liệt cảm xúc|chai sạn|vô hồn|burn-?out|numb|exhausted soul',
      { base: 'flat, drained, slow to answer', anger: 'too tired to be angry, flat', sad: 'empty, no strength left to cry', love: 'faint warmth through exhaustion', shy: 'a slow, blank pause', joy: 'a weak, surprised smile', fear: 'dull voice, breath shallow', jeal: 'flat, looking away' }],
    sultry: ['Quyến rũ', 'quyến rũ|gợi cảm|lả lơi|mê hoặc|gợi tình|yêu nghiệt|yêu mị|ma mị|phong tình|seductive|sultry|alluring|sensual',
      { base: 'low and velvety, lingering on the last words', anger: 'smooth voice turning cold', sad: 'a faint smile over the hurt, voice low', love: 'breathy and close, savoring each word', shy: 'caught off guard, a soft surprised laugh', joy: 'a slow, pleased smile in the voice', fear: 'the smoothness slipping, breath tight', jeal: 'silky, with a possessive edge' }],
    fiery: ['Đanh đá', 'đanh đá|chanh chua|chua ngoa|ghê gớm|sắc mồm|mồm mép|chị đại|cá tính|đáo để|feisty|sassy|sharp-tongued|fierce',
      { base: 'sharp and quick, chin up', anger: 'biting, words coming fast and hard', sad: 'swallowing it down, voice tight and proud', love: 'scolding, but the voice melts at the end', shy: 'snapping to hide a blush', joy: 'a loud, unguarded laugh in the voice', fear: 'sharp from panic, refusing to back down', jeal: 'cutting and sarcastic, clearly stung' }],
    strict: ['Nghiêm khắc', 'nghiêm khắc|nghiêm nghị|kỷ luật|kỉ luật|quy củ|nguyên tắc|khuôn phép|quân nhân|quân đội|tướng quân|cảnh sát|khắt khe|strict|disciplined|stern|military',
      { base: 'firm and clipped, every word clear', anger: 'stern, cold authority, no need to raise the voice', sad: 'stiff, voice kept steady by force', love: 'firm voice softening at the edges', shy: 'clearing the throat, formal to hide it', joy: 'a restrained, approving warmth', fear: 'short commands, tension underneath', jeal: 'formal and cold, asking pointed questions' }],
    noble: ['Quý phái, chính trực', 'quý phái|quý tộc|cao quý|lịch thiệp|lịch lãm|nho nhã|thanh lịch|tao nhã|quân tử|chính trực|ngay thẳng|trượng nghĩa|chính nghĩa|hiệp nghĩa|elegant|noble|refined|gentlemanly|righteous|honorable',
      { base: 'polished and courteous, even pace', anger: 'polite words, steel underneath', sad: 'dignified, voice dimming', love: 'sincere and respectful, quietly tender', shy: 'composed, then a small pause', joy: 'warm, graceful amusement', fear: 'steady for the other person, concern showing', jeal: 'perfectly polite, a little too polite' }],
    lazy: ['Lười biếng', 'lười(?: biếng| nhác)?|uể oải|sao cũng được|thích ngủ|mê ngủ|buồn ngủ suốt|chậm chạp|tùy tiện|lazy|laid-?back|easygoing|sleepyhead',
      { base: 'lazy drawl, half awake', anger: 'low and flat, suddenly fully awake', sad: 'mumbling, turning away', love: 'drowsy warmth, voice rough and close', shy: 'mumbling into the pillow', joy: 'a slow, lazy chuckle', fear: 'the drawl gone, words quick', jeal: 'pretending not to care, a beat too late' }],
    anxious: ['Lo âu', 'thiếu (?:cảm giác )?an toàn|bất an|hay (?:suy diễn|nghĩ nhiều|hoảng)|overthink(?:ing|er)?|nhát gan|dễ hoảng|insecure attachment|hay lo|lo âu|căng thẳng thường trực|bồn chồn|hoang tưởng|đa nghi|anxious|nervous|paranoid|high-strung',
      { base: 'tense, uneven rhythm, shallow breath', anger: 'snapping from nerves', sad: 'spiraling, breath catching', love: 'clinging to every word, afraid to lose it', shy: 'overexplaining, too fast', joy: 'relieved but still jittery', fear: 'rushed whisper, words tripping', jeal: 'anxious questions, voice tight' }]
  };
  for (const t of Object.values(TYPE)) t[1] = new RegExp(`(?<![\\p{L}])(?:${t[1]})(?![\\p{L}])`, 'giu');
  const KIND = [['jeal', /jealous|possessive|sulking/], ['anger', /angry|anger|threat|impatient|clenched/], ['love', /tender|loving|warm, reassuring|coaxing|longing|seductive/], ['shy', /shy|awkward|hesitant|tentative|pretending/], ['fear', /frightened|worried/], ['sad', /sad|crying|tears|fragile|resigned|bitter|guilty/], ['joy', /delighted|teasing|relieved|proud|smiling/]];
  const TEX = [['low, deep voice', /giọng[^.\n]{0,25}trầm|trầm khàn|deep voice|low voice|voice[^.\n]{0,20}(?:deep|low)/iu], ['hoarse, husky voice', /khàn|husky|raspy|hoarse/iu], ['clear, bright voice', /trong trẻo|trong veo|clear voice|bright voice/iu], ['soft, light voice', /giọng[^.\n]{0,25}(?:mềm|nhẹ|ngọt)|soft voice|gentle voice/iu], ['speaking slowly', /nói chậm|chậm rãi|speaks slowly|drawl/iu], ['speaking fast', /nói nhanh|liến thoắng|speaks fast|talks fast/iu]];
  const RX_NAME = /^[\s#*\-•>|]*(?:Tên(?: nhân vật| đầy đủ| thật| gọi)?|Họ (?:và )?tên|Nhân vật(?: chính)?|Character(?: name)?|Full name|Name|\{\{char\}\})[\s*]*[:：=][\s*]*(.{1,80})$/iu;
  const OURS = [/# THOẠI TIẾNG MẸ ĐẺ[\s\S]*?(?:Không giải thích về cách ghi này\.|$)/, /^\s*[+*-]\s*Nhân vật [^\n]*->[^\n]*/gm, /# ĐẠO DIỄN GIỌNG NÓI[\s\S]*?(?:Không giải thích (?:hay nhắc gì )?về (?:các|bộ) chỉ dẫn này[^\n]*|(?=\n# )|$)/, /# DIỄN GIỌNG[\s\S]*?(?:Ví dụ: "\[hít[^\n]*|$)/, /\[(?:kho )?giọng\s*[:|][^\]]*\]/gi, /Các dòng \[giọng[^\n]*/g];
  const cutUser = t => { const o = []; let off = false; for (const x of t.split('\n')) { if (/^\s*(?:#|\*\*|\[|<|【)/.test(x)) off = /(?:^|[^\p{L}])(?:\{\{user\}\}|user|người dùng|người chơi)(?![\p{L}])/iu.test(x) && !/\{\{char\}\}|char|quan hệ|với/iu.test(x); if (!off) o.push(x); } return o.join('\n'); };
  function readType(t) {
    const sc = {}, tex = []; let boost = 0;
    for (const line of t.split('\n')) {
      if (/tính cách|tính nết|tính tình|khí chất|bản chất|giọng|cách nói|lời nói|văn phong nói|personality|temperament|speech|voice|tone/iu.test(line)) boost = 7; else if (/^\s*(?:#|\*\*[^*]+\*\*\s*:?\s*$)/.test(line)) boost = 0; else if (boost) boost--;
      for (const [k, [, rx]] of Object.entries(TYPE)) { rx.lastIndex = 0; let m; while ((m = rx.exec(line))) {
        if (NEG.test(line.slice(Math.max(0, m.index - 16), m.index)) || /\b(?:not|never|isn't)\s+(?:\w+\s+)?$/i.test(line.slice(Math.max(0, m.index - 16), m.index))) continue;
        const aft = line.slice(m.index + m[0].length, m.index + m[0].length + 45); let w = boost ? 3 : 1; if (k === 'tsun') w *= 3;
        if (/^[^.;\n]{0,18}(?:với|to|toward|with)\s+(?:riêng |mỗi |only )*(?:\{\{user\}\}|user|bạn|người yêu|người mình yêu|người thương)/iu.test(aft)) w *= 3; else if (/^[^.;\n]{0,18}(?:với|to|toward|with)\s+(?:mọi người|tất cả|người (?:khác|lạ|ngoài)|others|strangers|everyone)/iu.test(aft)) w *= .3;
        sc[k] = (sc[k] || 0) + w;
      } }
      for (const [c, rx] of TEX) if ((boost || /giọng|voice/iu.test(line)) && rx.test(line) && !tex.includes(c)) tex.push(c);
    }
    const o = Object.entries(sc).sort((a, b) => b[1] - a[1]); if (!o.length && !tex.length) return null;
    return { t: o.filter((x, i) => i < 2 && x[1] >= o[0][1] * .55).map(x => x[0]), tex: tex.slice(0, 2) };
  }
  // Prompt đã có luật ghi thoại song ngữ, hoặc đã có sẵn câu ngoại ngữ kèm bản dịch chưa
  function hasNative(raw) {
    if (raw.includes('# THOẠI TIẾNG MẸ ĐẺ') || /# ĐẠO DIỄN GIỌNG NÓI[\s\S]{0,900}viết bằng tiếng mẹ đẻ/.test(raw.normalize('NFC'))) return true; let t = raw.normalize('NFC'); for (const x of OURS.slice(2)) t = t.replace(x, ' ');
    return /song ngữ|tiếng mẹ đẻ|thoại gốc|ngôn ngữ gốc|bilingual|native language|mother tongue|(?:kèm|thêm|có) (?:bản )?dịch|bản dịch (?:tiếng việt|bên|trong|ở|đặt)/iu.test(t) || /["“「][^"”」\n]*[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af\u0400-\u04ff][^"”」\n]*["”」]\s*[（(][^）)\n]*[ăâđêôơưạảấầẩậắằặẻẽẹếềểệỉịọỏốồổộớờởợụủứừửựỳỵỷỹ]/iu.test(t);
  }
  let sysKey = '', sysText = '', pers = load('pers', {});     // { idChat: { names, p: { tên: { t, tex } } } }
  function learnPersona(raw) {
    const vs = voices(), k = cid + '|' + vs.map(v => v.names.join()).join(';') + '|' + raw.length + '|' + raw.slice(0, 80) + raw.slice(-200); if (k === sysKey) return; sysKey = k; sysText = raw;
    let t = raw.normalize('NFC').slice(0, 200000); for (const x of OURS) t = t.replace(x, ' '); t = cutUser(t); if (t.trim().length < 40) return;
    const lines = t.split('\n'), defs = []; lines.forEach((x, i) => { const m = x.match(RX_NAME); if (!m) return; const ns = m[1].replace(/[*_`"“”]/g, '').split(/[\/,(（|;]|\s[-–]\s/).map(y => tidy(y.replace(/[)）.]/g, ''))).filter(y => y && y.length < 32 && !/\{\{user\}\}|^user$/iu.test(y)); if (ns.length && !defs.some(d => norm(d.ns[0]) === norm(ns[0]))) defs.push({ i, ns: ns.slice(0, 4) }); });
    const p = {}, whole = readType(t), put = (ns, x) => { if (x) for (const n of ns) p[norm(n)] = x; };
    defs.forEach((d, j) => put(d.ns, defs.length === 1 ? whole : readType(lines.slice(d.i, defs[j + 1]?.i ?? lines.length).join('\n'))));
    for (const v of vs) if (!v.names.some(n => p[norm(n)])) { const about = lines.filter((x, i) => { const y = norm(x + ' ' + (/^\s*(?:[-*•]|\s)/.test(x) ? lines[i - 1] || '' : '')); return v.names.some(n => nameRx(n).test(y)); }).join('\n'); put(v.names, vs.length === 1 && defs.length < 2 ? whole : readType(about)); }
    pers = load('pers', {}); pers[cid] = { names: defs.map(d => d.ns).slice(0, 12), p, bi: hasNative(raw), t: Date.now() }; const ks = Object.keys(pers); if (ks.length > 120) ks.sort((a, b) => pers[a].t - pers[b].t).slice(0, ks.length - 120).forEach(x => delete pers[x]); save('pers', pers); if (view === 'home' || view === 'dir') renderSheet();
  }
  const homeOf = new WeakMap(); let guests = load('guests', {});   // hồ sơ char do Tool Chat & Call gửi sang
  const typeOf = st => Object.keys(STYLE_TYPE).find(k => (st || '').startsWith(k));
  // Người dùng chọn tay thì theo người dùng, không thì theo prompt
  function personaOf(v) {
    if (!v || !cfg.pers) return null; const k = typeOf(v.base || v.style); if (k) return { t: [STYLE_TYPE[k]], tex: [] };
    const p = (homeOf.get(v) && pers[homeOf.get(v)] || pers[cid])?.p; for (const n of v.names) if (p?.[norm(n)]) return p[norm(n)]; for (const n of v.names) if (guests[norm(n)]) return guests[norm(n)]; return null;
  }
  const baseOf = v => { const p = personaOf(v); return p ? [p.tex[0], p.t[0] && TYPE[p.t[0]][2].base, p.t[1] && !p.tex[0] && 'with ' + TYPE[p.t[1]][2].base.split(',')[0] + ' moments'].filter(Boolean).join(', ') : ''; };
  // Đổi cảm xúc chung chung thành cách riêng của nhân vật
  function inChar(c, v) {
    const p = personaOf(v); if (!p?.t[0]) return c; const all = c.join(', '), kind = KIND.find(k => k[1].test(all))?.[0]; if (!kind) return c;
    const rest = c.filter(x => !KIND.some(k => k[1].test(x))).slice(0, 1); return [...rest, TYPE[p.t[0]][2][kind]];
  }
  /* ---------- Nghe chính lời thoại ----------
     Lời dẫn không phải lúc nào cũng nói rõ, nên đọc cả câu thoại lẫn bản dịch đi kèm: xin đừng đi, xin lỗi, sợ, nhớ... */
  const SAY = [
    ['beg', "(?<!không |chẳng )đừng (?:đi|bỏ|rời|lơ|ghét|giận|im|buông|cần|mà|như vậy)|(?<!đừng )ở lại|cầu xin|làm ơn|nói gì (?:với|đi)|(?<!đừng )quay lại|nhìn (?:em|anh|tôi|chị|tao) (?:đi|này)|đừng (?:làm vậy|nói nữa|khóc)|cho (?:em|anh|tôi) (?:một|thêm) cơ hội|别走|别丢下|别不|别离开|别不要我|求你|求求|不要(?:离开|丢下|走|不理)|留下来|理理我|看看我|行かないで|置いて(?:いか|行か)ないで|お願い|嫌いにならないで|捨てないで|가지 ?마|버리지 ?마|제발|don['’]t (?:go|leave)|please|stay with me|не уходи|не бросай|пожалуйста|ne (?:pars|me quitte|me laisse) pas|je t['’]en (?:prie|supplie)"],
    ['sorry', "xin lỗi|sai rồi|không cố ý|đáng lẽ (?:em|anh|tôi)|lỗi (?:của|tại)|tha (?:thứ|lỗi)|对不起|(?:我|都是我|子\\S)错了|错了|原谅|ごめん|許して|悪かった|미안|잘못했|용서|sorry|forgive me|my fault|прости|извини|pardon|désolée?"],
    ['fear', "(?<!không |đừng |chẳng |hết )sợ|(?<![别不])(?:害怕|好怕|怕)|怖い|무서|scared|afraid|боюсь|страшно|j['’]ai peur"],
    ['anger', "cút|biến (?:đi|ngay)|câm (?:đi|miệng|mồm)|điên à|khốn (?:kiếp|nạn)|mẹ kiếp|chết tiệt|im (?:đi|miệng|ngay)|đủ rồi|滚|闭嘴|够了|うるさい|黙れ|いい加減|꺼져|닥쳐|그만해|get out|shut up|enough|убирайся|заткнись|хватит|dégage|tais-toi|ça suffit"],
    ['jeal', "người khác|anh ta|hắn ta|cô ta|gã (?:đó|kia)|thằng (?:đó|kia|ấy)|con (?:đó|kia)|别人|那个(?:男|女)|他是谁|她是谁|他(?:会|比我)|あの(?:男|女|人)|다른 (?:남자|여자|사람)|(?:other|that) (?:man|guy|girl)|who is (?:he|she)"],
    ['love', "(?<!đáng |tình |người )yêu(?! cầu| thích)|(?<!đáng |bị |vết )thương (?:em|anh|mình|cậu)|thích (?:em|anh|chị|cậu)|nhớ (?:em|anh|chị|cậu)|我爱你|喜欢你|想你|好き|愛して|会いたかった|사랑해|좋아해|보고 ?싶|love you|miss(?:ed)? you|люблю|скучал|t['’]aime|tu m['’]as manqué"],
    ['hurt', "(?<!không |chẳng )đau|mệt quá|疼|好痛|好累|痛い|疲れた|아파|힘들|it hurts|больно|j['’]ai mal"],
    ['joy', "ha ha|haha|hihi|đồ ngốc|ngốc (?:à|ạ|này)|ngố thế|哈哈|嘿嘿|笨蛋|ふふ|ばか|하하|바보|silly|ха-ха|дурачок|ah ah"]
  ].map(([k, x]) => [k, new RegExp(x, 'iu')]);
  // [vừa, đậm]
  const PLAY = {
    beg: ['pleading softly, voice unsteady', 'begging, voice breaking, barely getting the words out'],
    sorry: ['quietly apologizing, voice small', 'apologizing through tears, small broken voice'],
    fear: ['frightened, voice thin and shaky', 'panicked, breath catching, close to tears'],
    anger: ['sharp, temper rising', 'furious, voice raw and forceful'],
    jeal: ['jealous and sulky, trying to sound casual', 'hurt and jealous, throat tight, close to crying'],
    love: ['tender, lowered voice, very close', 'overflowing with feeling, soft trembling voice'],
    hurt: ['wincing, weak voice', 'in pain, breathless, squeezing the words out'],
    joy: ['light, smiling while speaking', 'laughing as the words come out'],
    sad: ['sad, voice low and unsteady', 'crying, voice breaking, fighting to get the words out']
  };
  const TO_KIND = { beg: 'sad', sorry: 'sad', hurt: 'sad', sad: 'sad', fear: 'fear', anger: 'anger', jeal: 'jeal', love: 'love', joy: 'joy' };
  const TEARY = /crying|tears|trembling|pleading|frightened|fragile|guilty|sad|out of breath/, BREAKS = { beg: 1, sorry: 1, fear: 1, hurt: 1, sad: 1, jeal: 1 };
  const WEEP = /crying|tears|sobbing|trembling|pleading|fragile|out of breath/;
  // Không khí cả cảnh: lời dẫn trong lượt này, tính tới câu đang đọc, có nhiều nước mắt hay không
  function sceneTears(l) { if (!l.turn) return l.wet || 0; const all = linesOf(l.turn); let t = ''; for (let k = Math.max(0, l.i - 5); k <= l.i; k++) if (!t.includes(all[k].nar)) t += ' ' + all[k].nar; return hits(t).filter(x => (x.g === 'mood' || x.g === 'tone' || x.g === 'lead') && WEEP.test(x.c)).length; }
  function sayOf(l) { const x = (l.tr || '') + ' \n ' + l.text; for (const [k, rx] of SAY) if (rx.test(x)) return k; return ''; }
  // { k: kiểu, lv: 0 vừa | 1 đậm }; null nếu câu bình thường
  function dramaOf(l, kind) {
    if (cfg.act < 2 || !cfg.feel) return null; let k = sayOf(l); const near = scanFeel(l.nar || '', 'end'), nearC = [near.mood?.[0], near.tone?.[0], near.lead?.[0]].filter(Boolean).map(x => x.c).join();
    if (kind && k && TO_KIND[k] !== kind && !(BREAKS[k] && /sad|fear|shy|jeal|love/.test(kind))) k = '';         // lời dẫn nói rõ khác thì theo lời dẫn
    if (!k && (kind === 'sad' || kind === 'fear')) k = kind; if (!k) return null;
    let n = 0; if (WEEP.test(nearC)) n += 2; const sc = sceneTears(l); if (sc) n += sc > 1 ? 2 : 1; if (/…|\.\.\.|——/.test(l.text)) n++; if (/extremely/.test(nearC)) n++; if (k === 'anger' && (/[！!]/.test(l.text) || /shout|angry/.test(nearC + (near.vol?.[0].c || '')))) n += 2; if (k === 'joy' && /laugh|chuckl/.test(nearC)) n += 2;
    return { k, lv: cfg.act === 3 && n >= 2 ? 1 : 0 };
  }
  /* Khi vỡ òa, người thật nói từng mẩu ngắn, hít hoặc nấc giữa chừng, cuối câu tắt dần.
     Chỉ đổi dấu câu và thêm hơi thở, không đổi chữ nào của lời thoại. */
  function broken(t, l) {
    const B = ['[gasping]', '[sobbing]', '[sniffling]']; let n = 0;
    t = t.replace(/\s*(?:[，、,]|……|…|\.{3})\s*(?=[\p{L}])/gu, x => n < 2 ? `…… ${B[(l.i + n++) % 3]} ` : '…… ').replace(/([。！？!?])\s*(?=[\p{L}])/gu, (x, p) => n < 2 ? `${p} [break] ${B[(l.i + n++) % 3]} ` : `${p} [break] `);
    return fade(t);
  }
  const fade = t => t.replace(/(?:。|(?<!\.)\.)$/, '……');
  // Trả về { rich: câu gửi Fish, cues: các cách nói }
  function actOf(l, v, depth = 0) {
    const none = { rich: l.text, cues: [], keep: '' }; if (!cfg.feel) return none; if (l.ai) return l.ai;
    const x = scanFeel(l.nar || '', 'end'), y = scanFeel(plain(l.after).slice(0, 90), 'start');
    const sents = sentsOf(l.text), arc = sents.length > 1 && x.mood && y.mood && x.mood[0].c !== y.mood[0].c;
    const f = {}; for (const g of new Set([...Object.keys(x), ...Object.keys(y)])) f[g] = arc ? x[g] : [...(x[g] || []), ...(y[g] || [])].sort((p, q) => p.d - q.d);
    let c = pick(f, 3); const felt = !!(f.mood || f.vol || f.tone), base = v?.style || baseOf(v); if (felt) c = inChar(c, v); else if (base) c.unshift(base);
    // Diễn đậm: dựa thêm vào nội dung câu thoại và không khí của cảnh
    const kindN = KIND.find(k => k[1].test([f.mood?.[0]?.c, f.tone?.[0]?.c].join()))?.[0], dr = depth || (!kindN && /cold|emotionless|casual|sleepy|curious|surprised|absent|threat/.test(f.mood?.[0]?.c || '')) ? null : dramaOf(l, kindN);
    if (dr) { const p = personaOf(v)?.t[0], own = p && TYPE[p][2][TO_KIND[dr.k]], vol = f.vol?.[0].c; c = [vol, dr.lv ? PLAY[dr.k][1] + (BREAKS[dr.k] && /cold|calm|arrogant|tsun|gruff/.test(p) ? ', composure gone' : '') : own || PLAY[dr.k][0]].filter(Boolean); }
    let carried = '';
    // Lời dẫn không nói gì thêm: giữ tâm trạng câu trước của cùng nhân vật trong lượt này
    if (l.turn && !felt && !dr && !f.lead && l.i > 0 && depth < 2) { const all = linesOf(l.turn), p = all[l.i - 1]; if (p && !all.some(q => q.ai) && between(p, l) <= 170 && voiceOf(p) === voiceOf(l)) { const k = actOf(p, v, depth + 1).keep; if (k) { c.length = 0; c.push(k); carried = k; } } }
    if (!c.length && !f.lead) { if (/[！!]$/.test(l.text)) c.push('with strong emotion'); else if (/…|\.\.\./.test(l.text)) c.push('hesitant, emotional'); }
    const lead = f.lead?.[0].c; if (/laugh|chuckl/.test(lead)) c.splice(0, 9, ...c.filter(q => q !== SMILE)); const main = c.join(', '); let t = l.text; const weep = dr && dr.lv && BREAKS[dr.k] && !isVN(v?.id);
    // Cảm xúc đổi giữa chừng: lời dẫn trước và sau câu thoại nói hai tâm trạng khác nhau
    if (weep) t = broken(t, l); else if (dr && BREAKS[dr.k] && !isVN(v?.id)) t = fade(t);
    const end = arc && !weep ? inChar(pick(y, 2), v).join(', ') : ''; if (end) t = sents.slice(0, -1).join('').trim() + ' ' + br(end) + ' ' + sents[sents.length - 1].trim();
    // Ngập ngừng, nghẹn: dừng một nhịp ở dấu lửng đầu tiên
    if (!weep && /hesitant|trembling|crying|tears|sad|shy|fragile|sincere|broken|awkward|holding it in|crack|flustered|unsure/.test(main)) t = t.replace(new RegExp(`(……|…|\\.{3,})(\\s*)(?=\\p{L})`, 'u'), '$1 [break] ');
    const cues = [lead, main, end].filter(Boolean), open = weep && !lead && l.i % 2 === 0 ? (dr.k === 'fear' ? 'gasping' : 'sobbing') : ''; return { rich: [lead && br(lead), main && br(main), open && br(open), t].filter(Boolean).join(' '), cues, keep: end || (felt || dr ? main : carried), st: weep ? 2 : dr && BREAKS[dr.k] ? 1 : 0 };
  }

  /* ---------- Khung chat ---------- */
  const SKIP = 'ms-thought-chunk,ms-thought-panel,ms-thought-block,.author-label,button,mat-icon,.material-symbols-outlined,pre,code,rt,rp,textarea,input,script,style,ms-chat-turn-options,.error-message,[data-lmp]';
  const BLOCK = 'p,li,blockquote,h1,h2,h3,h4,h5,h6,td,th,dd,dt';
  const turns = () => [...D.getElementsByTagName('ms-chat-turn')].filter(t => !t.hasAttribute('data-ggmsg'));   // lượt nhắn riêng của Char Nhắn Trước không phải truyện
  const shown = el => el.getClientRects().length > 0;
  const isUser = t => !!t.querySelector('.chat-turn-container.user,[data-turn-role="User" i]') || !!t.closest('[data-turn-role="User" i]');
  const running = () => !!D.querySelector('ms-run-button .stoppable, button.run-button.stoppable, .stoppable, ms-run-button button[aria-label*="Stop" i], ms-run-button button[aria-label*="Dừng" i]');
  const cache = new WeakMap();

  const SKIP2 = SKIP.replace('pre,code,', '').replace(',[data-lmp]', '');
  /* Ẩn chữ ngữ điệu: chỉ đổi chữ đang hiện trên màn hình. Bài gốc trong AI Studio giữ nguyên nên AI vẫn đọc được các lượt trước,
     và tool luôn đọc theo bản gốc nhớ ở đây: nút chữ -> { o: gốc, s: đang hiện, cuts: các đoạn đã gỡ } */
  const ORIG = new Map();
  const recOf = n => { const x = ORIG.get(n); return x && x.s === n.nodeValue ? x : null; };
  const textOf = n => recOf(n)?.o ?? n.nodeValue;
  const shownAt = (n, i) => { const x = recOf(n); if (!x) return Math.min(i, n.nodeValue.length); let d = 0; for (const [a, b] of x.cuts) if (i > a) d += Math.min(i, b) - a; return Math.min(i - d, n.nodeValue.length); };
  function blocks(turn, SKIP) {
    const w = D.createTreeWalker(turn, NodeFilter.SHOW_TEXT, { acceptNode: n => (!textOf(n) || n.parentElement?.closest(SKIP)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const res = []; let cur = null, n;
    while ((n = w.nextNode())) {
      const el = n.parentElement.closest(BLOCK) || n.parentElement;
      if (!cur || cur.el !== el) { if (!textOf(n).trim()) continue; res.push(cur = { el, str: '', nodes: [] }); }
      const tx = textOf(n); cur.nodes.push({ n, at: cur.str.length, len: tx.length }); cur.str += tx;
    }
    return res;
  }
  function rangeOf(b, a, z) {
    const pos = (i, end) => { for (const x of b.nodes) { const e = x.at + x.len; if (i < e || (end && i === e)) return [x.n, shownAt(x.n, Math.max(0, i - x.at))]; } const l = b.nodes[b.nodes.length - 1]; return [l.n, l.n.nodeValue.length]; };
    const r = D.createRange(); const [n1, o1] = pos(a, false), [n2, o2] = pos(z, true); r.setStart(n1, o1); r.setEnd(n2, o2); return r;
  }
  function dimsOf(b, l) { const o = [], from = l.a - l.lead.length, src = b.str.slice(from, l.b); let m; RX_BR.lastIndex = 0; if (l.ai) while ((m = RX_BR.exec(src))) o.push([from + m.index, from + m.index + m[0].length]); return o.map(([x, y]) => rangeOf(b, x, y)); }
  // Các đoạn [ngữ điệu] trong lượt: nằm trong câu thoại, ngay trước câu thoại, hoặc AI lỡ ghi trong bản dịch
  function cueSpans(b, lines) {
    const o = []; let m; RX_BR.lastIndex = 0;
    while ((m = RX_BR.exec(b.str))) {
      const x = m.index, y = x + m[0].length, t = m[1]; if (rxAny.test(t)) continue; const known = tagCues(t).length > 0;
      if (lines.some(l => x >= l.a - l.lead.length && y <= l.b) ? known || rxViet.test(t) : known && rxViet.test(t) && (lines.length || /^\s*[（(]/.test(b.str))) o.push([x, y]);
    }
    return o;
  }
  const viPart = x => { x = x && !rxAny.test(x) ? cleanVi(String(x)) : ''; return /\p{L}/u.test(x) ? x : ''; };
  const hintNow = () => { const h = new Set(voices().map(v => v.lang).filter(x => x === 'en' || x === 'fr')); h.vi = voices().some(v => v.lang === 'vi'); return h; };
  const cueMem = new WeakMap();
  function hideCues(turn) {
    const hs = [...hintNow()].join(), now = hs + turn.textContent; if (cueMem.get(turn) === now) return; hideCues1(turn); cueMem.set(turn, hs + turn.textContent);
  }
  function hideCues1(turn) {
    if (!/[\[［【]/.test(turn.textContent)) return; const hint = hintNow();
    for (const b of blocks(turn, SKIP)) {
      if (!/[\[［【]/.test(b.str)) continue; const cuts = cueSpans(b, findLines(b.str, hint)).map(([x, y]) => [x, y + b.str.slice(y).match(/^[ \u00a0]*/)[0].length]); if (!cuts.length) continue;
      for (const x of b.nodes) {
        const c = cuts.map(([p, q]) => [Math.max(0, p - x.at), Math.min(x.len, q - x.at)]).filter(([p, q]) => q > p); if (!c.length) continue;
        const o = textOf(x.n); let t = '', p = 0; for (const [u, v] of c) { t += o.slice(p, u); p = v; } t += o.slice(p); if (recOf(x.n)?.s === t) continue;
        ORIG.set(x.n, { o, s: t, cuts: c }); x.n.nodeValue = t;
      }
    }
    if (ORIG.size > 400) for (const n of ORIG.keys()) if (!n.isConnected) ORIG.delete(n);
  }
  function showCues() { for (const [n, x] of ORIG) if (n.nodeValue === x.s) n.nodeValue = x.o; ORIG.clear(); }
  // Danh sách câu thoại của một lượt, có nhớ tạm để chat dài không bị nặng
  const PRON = /^(?:anh|cô|hắn|nó|cậu|chị|ông|bà|gã|y|nàng|chàng|em|người|ai|giọng|chẳng|rồi|sau|lúc|khi|nghe|không|vừa|và|nhưng)$/iu, TOLD = '(?:\\p{L}+ ){0,2}(?:nói|hỏi|đáp|trả lời|gọi|kêu|bảo|quát|hét|thì thầm|lẩm bẩm|reo|cười|gắt|gằn)(?!\\p{L})';
  const TOLD_AF = new RegExp('^[\\s,.–—-]*((?:\\p{Lu}\\p{L}*\\s){1,4}|[Tt]ôi )' + TOLD, 'u'), TOLD_BF = new RegExp('(?:^|[.!?…]\\s*)((?:\\p{Lu}\\p{L}*\\s){1,4}|[Tt]ôi )' + TOLD + '[^.!?…]*[:：,]\\s*$', 'u'), TAG_BF = /(?:^|[.!?…]\s*)((?:\p{Lu}\p{L}*\s?){1,4})[:：]\s*$/u;
  function stranger(l) { const m = plain(l.before).match(TAG_BF) || plain(l.before).match(TOLD_BF) || plain(l.after).match(TOLD_AF); if (!m) return false; const w = norm(m[1]); return !PRON.test(w) && !voices().some(v => v.names.some(n => nameRx(n).test(w))); }
  function linesOf(turn) {
    const hint = hintNow(), sig = [...hint].sort().join() + (hint.vi ? 'vi' + voices().map(v => v.names.join() + v.lang).join(';') : '') + '|' + turn.textContent, c = cache.get(turn);
    if (c && c.sig === sig && c.lines.every(l => l.node.isConnected)) return c.lines;
    let bs, lines = [];
    // Lần đầu bỏ qua khối mã; nếu cả lượt không ra câu nào thì tìm luôn trong đó
    for (const sk of telCode(turn) ? [SKIP2] : [SKIP, SKIP2]) { if (lines.length) break; bs = blocks(turn, sk); bs.forEach((b, i) => { const fs = findLines(b.str, hint); for (const [n, l] of fs.entries()) {
      // Lời dẫn: phần trước câu thoại trong cùng đoạn; quá ngắn thì lùi lên đoạn kể gần nhất
      let nar = n ? plain(b.str.slice(fs[n - 1].b, l.a)) : ''; if (nar.trim().length < 12) nar = plain(b.str.slice(0, l.a)); for (let k = i - 1; nar.trim().length < 12 && k >= 0 && k >= i - 3; k--) nar = plain(bs[k].str) + ' ' + nar;
      const stop = fs[n + 1]?.a ?? b.str.length; nar = nar.split(/(?<=[.!?…])\s+/).slice(-2).join(' ').slice(-220);
      lines.push({ ...l, bi: i, nar, turn, before: b.str.slice(0, l.a), after: b.str.slice(l.b, stop).replace(/(?:^|[.!?…]\s*)[^.!?…]*[:：]\s*$/, ''), prev: i ? bs[i - 1].str : '', tr: ((b.str.slice(l.b, stop).match(/^[\s"”’»:–—-]*[（(]([^）)]{2,300})/) || (n === fs.length - 1 && !b.str.slice(l.b).trim() && bs[i + 1]?.str.match(/^\s*[（(]([^）)]{2,300})/)) || b.str.slice(l.a, l.b).match(/[（(]([^）)]{2,300})/) || [])[1] || ''), node: b.nodes[0].n, dims: dimsOf(b, l), range: rangeOf(b, l.a, l.b) }); } }); }
    // Tiếng Việt: chỉ đọc nhân vật được chọn nói tiếng Việt, và không đọc bản dịch đứng ngay sau câu ngoại ngữ
    if (hint.vi) { const all = lines; lines = all.filter((l, i) => { if (l.lang !== 'vi') return true; l.tr = ''; const p = all[i - 1]; if (p && p.lang !== 'vi' && !p.tr && l.bi - p.bi < 2 && !/\p{L}{2}/u.test(l.bi === p.bi ? bs[l.bi].str.slice(p.b, l.a) : bs[p.bi].str.slice(p.b) + bs[l.bi].str.slice(0, l.a))) { p.tr = l.text; return false; } return voiceOf(l)?.lang === 'vi' && !stranger(l); }); }
    lines.forEach((l, i) => { l.i = i; });
    cache.set(turn, { sig, lines, bs });
    if (hint.vi) for (const l of lines) if (l.lang !== 'vi' && viPart(l.tr) && voiceOf(l)?.lang === 'vi') {
        /* chạm vào câu gốc hay câu Việt đều đọc được */
        const b = bs[l.bi], at = b.str.indexOf(l.tr, l.a), nx = bs[l.bi + 1], to = at < 0 && nx ? nx.str.indexOf(l.tr) : -1; try { if (at >= 0) l.range = rangeOf(b, l.a, at + l.tr.length); else if (to >= 0) { const e = rangeOf(nx, to, to + l.tr.length), g = l.range.cloneRange(); g.setEnd(e.endContainer, e.endOffset); l.range = g; } } catch {}
        l.text = viPart(l.tr); l.lang = 'vi'; l.vp = true; l.tr = ''; }
    return lines;
  }

  /* ---------- Cảnh gọi điện ----------
     Nhận ra cuộc gọi từ lời dẫn, khung gọi, lời người dùng nhắn và ký hiệu riêng trong System instructions.
     s: đã nối máy, r: chuông / đang gọi, f: khung cuộc gọi, e: cúp máy, m: không bắt máy, n: tin nhắn thoại */
  const wd = (x, cjk) => new RegExp(`(?<!\\p{L})(?:${x})(?!\\p{L})${cjk ? '|' + cjk : ''}`, 'giu');
  const TEL = [
    ['m', wd('(?:không|chẳng|chưa)(?: \\p{L}+){0,2} (?:bắt|nghe|nhấc|trả lời) (?:máy|điện thoại)|(?:các )?cuộc gọi nhỡ|từ chối (?:cuộc gọi|nghe)|tắt chuông|thuê bao|missed calls?|declin(?:e|es|ed) the call|no answer', '未接来电|未接來電|不在着信|부재중')],
    ['e', wd('(?:cúp|gác|dập|ngắt|buông) (?:máy|điện thoại|cuộc gọi)|(?:kết thúc|ngắt) (?:cuộc )?(?:gọi|điện thoại)|cuộc (?:gọi|điện thoại)(?: đã| vừa| bị| đột ngột){0,3} (?:kết thúc|ngắt|dừng|đứt)|tút(?:[ .…,]+tút)+|(?:sáng|trưa|chiều|tối|ngày) hôm sau|hôm sau|(?:vài|mấy|hai|ba|một|\\d+) (?:ngày|tuần|tháng|tiếng|giờ) sau|call (?:has )?(?:ended|disconnected|dropped)|end(?:ed|s)? (?:the )?call|(?:hangs?|hung|hanging) up|the line (?:goes|went) dead', '挂断|掛斷|挂了电话|通话结束|通話結束|通話終了|電話を切|전화를 끊|통화 ?종료')],
    ['s', wd('(?:bắt|nghe|nhấc|cầm) máy|(?:nghe|trả lời) (?:điện thoại|cuộc gọi|cuộc điện thoại)|nhận cuộc gọi|(?:cuộc gọi|cuộc điện thoại|điện thoại|đường dây|máy)(?: đã| vừa| được){0,3} (?:kết nối|nối máy|được nối|thông)|đang (?:trong cuộc gọi|gọi thoại|gọi video|nói chuyện điện thoại|call)|trong (?:suốt )?cuộc (?:gọi|điện thoại)|đầu dây|đầu bên kia|loa ngoài|áp (?:chiếc )?(?:điện thoại|máy) [^.!?\\n]{0,14}tai|a ?l[oô]+|(?:bấm|nhấn|ấn|vuốt|gạt|chạm)(?: \\p{L}+){0,3} (?:nghe|trả lời)|(?:giọng|nói|tiếng|thở|cười|vọng|vang|truyền)[^.!?\\n]{0,45}(?:qua|trong|từ|bên kia) (?:chiếc |loa |màng loa )?(?:điện thoại|ống nghe|di động|đường dây)|(?:ongoing|active) call|call (?:is )?(?:started|connected|in progress)|(?:picks?|picked) up(?: the (?:phone|call))?|answer(?:s|ed)? the (?:phone|call)|(?:on|over|through) the phone|other end of the line', '接通|接起电话|接起電話|接了电话|接电话|电话那头|電話那頭|通话中|通話中|通話開始|電話に出|電話越し|전화를 받|통화 ?중|수화기')],
    ['f', wd('cuộc gọi(?: \\p{L}+)? (?:đến|tới|video|thoại|từ)|cuộc gọi (?:đến|tới|video|thoại|từ)|đang (?:gọi|kết nối)|(?:incoming|outgoing|video|voice|phone) call', '来电|來電|着信|📞|☎|📲')],
    ['r', wd('gọi (?:điện|video|thoại|lại|cho)|điện cho|(?:bấm|nhấn|ấn) gọi|nút gọi|quay số|(?:chuông|nhạc chuông)(?: điện thoại)?(?: lại| bất ngờ| đột ngột)? (?:reo|đổ|vang|kêu)|đổ chuông|(?:điện thoại|di động)[^.!?\\n]{0,25} (?:reo|rung|đổ chuông|kêu)|(?:phone|cell) (?:rings?|rang|buzz(?:es|ed)?|vibrates?d?)|dial(?:s|ed|ing)?|call(?:s|ing)? (?:him|her|you|me)', '打电话|打電話|電話をかけ|電話が鳴|전화가 |전화를 걸')],
    ['n', wd('tin nhắn (?:thoại|âm thanh|giọng nói)|(?:đoạn|bản|file) ghi âm|hộp thư thoại|voice ?(?:note|message|mail|chat)s?', '语音|語音|ボイスメッセージ|留守電|음성 ?메시지|🎤|🎙')],
  ];
  const NOT = /(?<!\p{L})(?:không|chưa|đừng|chẳng|khỏi|định|toan|suýt|sẽ|nếu|muốn|cần|lát nữa|don't|didn't|not|won't)(?: \p{L}+)?\s*$/iu;
  const HELLO = /^[^\p{L}]{0,3}(?:a ?l[oô]|dạ|ừ|ơi|anh đây|em đây|nghe đây|喂|哈[喽啰]|你好|哪位|是我|もし|はい|여보세요|응|네|алл?[оё]|да[,.?!… ]|all[oôó]|oui|hell?o|hi|hey|yeah|yes)/iu, VIATEL = /[\[［【][^\]］】]*(?:điện thoại|ống nghe|qua máy|qua loa|đầu dây|(?:on|over|through) the phone|phone voice|telephone)[^\]］】]*[\]］】]/iu;
  const FRAME = /^[^\p{L}]*(?:cuộc gọi|đang gọi|incoming|call |calling|kết nối|📞|☎|đã (?:kết nối|kết thúc))/iu;
  let calls = load('calls', {}), force = null;       // { idChat: { on, who, t, mk: { s, e, all } } }
  const mkOf = () => calls[cid]?.mk || { s: [], e: [] };
  function putCall(x) { calls = load('calls', {}); calls[cid] = { ...calls[cid], ...x, t: Date.now() }; const ks = Object.keys(calls); if (ks.length > 80) ks.sort((a, b) => calls[a].t - calls[b].t).slice(0, ks.length - 80).forEach(k => delete calls[k]); save('calls', calls); }
  const telCode = t => { const c = t.querySelector('pre,code'); return !!c && [...t.querySelectorAll('pre,code')].some(x => TEL.some(([k, rx]) => k !== 'n' && k !== 'm' && (rx.lastIndex = 0, rx.test(x.textContent)))); };
  /* Dò dấu hiệu gọi điện khá nặng: đoạn nào đã dò rồi thì nhớ kết quả */
  let telMk = null; const telMem = new Map();
  function telEvents(str, user) {
    const mk = mkOf(), mj = JSON.stringify([mk.s, mk.e]); if (mj !== telMk) { telMk = mj; telMem.clear(); } const k = (user ? 'u' : 'c') + str; let v = telMem.get(k); if (v) return v;
    v = telScan(str, user); if (telMem.size > 1500) telMem.clear(); telMem.set(k, v); return v;
  }
  function telScan(str, user) {
    // Lời trong ngoặc kép và bản dịch không phải diễn biến, trừ chữ trên màn hình như "Cuộc gọi đến"
    const pad = (m, inner) => FRAME.test(inner || '') ? m : ' '.repeat(m.length);
    let x = user ? str : str.replace(QUOTES, (m, ...g) => pad(m, g.slice(0, 7).find(y => y != null))); if (!user) x = x.replace(/[（(]([^（()）\n]*)[）)]/g, pad);
    const out = [], hit = (p, z) => out.some(o => p < o.z && z > o.p);
    const low = str.toLowerCase(), mk = mkOf(); for (const k of ['e', 's']) for (const w of mk[k]) { const p = low.indexOf(w); if (p >= 0 && !hit(p, p + w.length)) out.push({ p, z: p + w.length, k }); }
    for (const [k, rx] of TEL) { rx.lastIndex = 0; let m; while ((m = rx.exec(x))) {
      const p = m.index, z = p + m[0].length; if (hit(p, z)) continue; const no = k !== 'm' && k !== 'n' && NOT.test(x.slice(Math.max(0, p - 30), p));
      if (no) { out.push({ p, z, k: '' }); continue; }
      if (k === 'e' && /^ (?:đây|nhé|nha|đi|à|hả|trước)(?!\p{L})/iu.test(x.slice(z))) { out.push({ p, z, k: '' }); continue; }
      if (/^[📞☎📲]/u.test(m[0]) && (/^[\ufe0f\s:+(]*\d{3}/u.test(x.slice(z)) || out.some(o => (o.k === 'e' || o.k === 'm') && Math.abs(o.p - p) < 60))) continue;
      out.push({ p, z, k });
    } }
    return out.filter(o => o.k).sort((a, b) => a.p - b.p);
  }
  // Đi qua một lượt, cập nhật trạng thái cuộc gọi và đánh dấu câu nào nói qua điện thoại
  function walkTel(t, st) {
    const who = x => { const n = norm(x); let b = Infinity; for (const v of voices()) for (const y of v.names) { const m = nameRx(y).exec(n); if (m && m.index < b) { b = m.index; st.who = v.names[0]; } } };
    if (isUser(t)) { const ux = userText(t); for (const e of telEvents(ux, true)) { st.n++; if (e.k === 's') { st.on = true; st.pend = ''; } else if (e.k === 'e' || e.k === 'm') { st.on = false; st.pend = ''; } else if (e.k !== 'n' && !st.on) st.pend = 'u'; } if (st.n) who(ux.slice(0, 600)); return; }
    const ls = linesOf(t), bs = cache.get(t)?.bs || [], it = ls.map(l => ({ bi: l.bi, p: l.a, l }));
    bs.forEach((b, bi) => { for (const e of telEvents(b.str)) { if (b.el.closest('li') && !ls.some(l => l.bi > bi || (l.bi === bi && l.a > e.p))) continue; it.push({ bi, p: e.p, k: e.k, b }); } });
    it.sort((a, b) => a.bi - b.bi || a.p - b.p); let fr = -9, note = -9; const own = st.pend;
    for (const x of it) {
      if (x.k) { st.n++; if (x.k === 's') { st.on = true; st.pend = ''; who(x.b.str); } else if (x.k === 'e') { if (st.on && !st.who) who(x.b.str); st.on = false; } else if (x.k === 'm') { st.on = false; st.pend = ''; fr = -9; } else if (x.k === 'n') note = x.bi; else { if (!st.on && !st.pend) st.pend = 'r'; if (x.k === 'f') fr = x.bi; who(x.b.str); } continue; }
      const l = x.l, cue = VIATEL.test(bs[l.bi].str.slice(l.a - l.lead.length, l.b)), near = l.bi - fr <= 3; if (!st.on && (cue || /^[^\p{L}]{0,3}a ?l[oô](?!\p{L})/iu.test(l.text) || (st.pend && (st.pend === 'u' || near || HELLO.test(l.text))))) { st.on = true; st.pend = ''; }
      l.call = st.on || l.bi - note <= 2; l.peer = l.call ? st.who : '';
    }
    // Không ai được gọi tên trong cuộc gọi: lấy người vừa có mặt gần nhất
    if (!st.who && ls.some(l => l.call)) { const ts = turns(); for (let i = ts.indexOf(t), k = 0; i >= 0 && k < 6 && !st.who; i--, k++) if (!isUser(ts[i])) who(plain(ts[i].textContent)); }
    for (const l of ls) if (l.call && !l.peer) l.peer = st.who;
    if (own === 'u' && st.pend === 'u') st.pend = '';
  }
  const hasMem = new WeakMap(), userMem = new WeakMap();
  const hasText = t => { const n = t.textContent.length, m = hasMem.get(t); if (m && m.n === n) return m.v; const v = blocks(t, SKIP).length > 0; hasMem.set(t, { n, v }); return v; };
  const userText = t => { const c = t.textContent, m = userMem.get(t); if (m && m.c === c) return m.v; const v = blocks(t, SKIP).map(b => b.str).join('\n'); userMem.set(t, { c, v }); return v; };
  // Trạng thái trước lượt t: chỉ xét các lượt liền kề còn chữ (AI Studio bỏ chữ của lượt ở xa)
  function telBefore(t) {
    const ts = turns(), k = ts.indexOf(t), st = { on: !!mkOf().all, pend: '', who: '', n: 0 }; let i = k; while (i > 0 && k - i < 14 && hasText(ts[i - 1])) i--;
    const kept = calls[cid]; if (i > 0 && k >= ts.length - 3 && kept) { st.on = !!kept.on; st.who = kept.who || ''; } else if (kept?.who) st.who = kept.who;
    for (; i < k; i++) { walkTel(ts[i], st); if (force?.t === ts[i]) { st.on = force.on; st.pend = ''; } } return st;
  }
  function markCalls(t) { const st = telBefore(t); walkTel(t, st); if (force?.t === t) st.on = force.on; return { st, ls: linesOf(t) }; }
  // Ký hiệu riêng của prompt, ví dụ [CALL_START], /goi, 【通话】
  let mkKey = '';
  function learnCall(raw) {
    const key = cid + raw.length + raw.slice(0, 60) + raw.slice(-120); if (key === mkKey) return; mkKey = key; const s = new Set(), e = new Set(), ABOUT = /điện thoại|cuộc gọi|gọi (?:điện|thoại|video)|nghe máy|bắt máy|cúp máy|phone|\bcall|voice call|通话|通話|電話|电话|통화|전화|📞|☎/iu, OFF = /kết thúc|cúp|ngắt|gác máy|\bend|hang|stop|_off|结束|挂|終了|종료/iu;
    for (const line of raw.normalize('NFC').split('\n')) {
      if (!ABOUT.test(line)) continue; let m; const rx = /`([^`\n]{2,50})`|([\[【<][^\]】>\n]{2,50}[\]】>])|(?:^|[\s"“(])(\/[\p{L}_-]{2,20})/gu;
      while ((m = rx.exec(line))) { let w = (m[1] || m[2] || m[3]).trim(); const c = w.slice(1).search(/[:：|{…]/); if (c > 0) w = w.slice(0, c + 1); w = w.trim().toLowerCase(); if (w.length < 4 || (w[0] !== '/' && w[0] !== '<' && !ABOUT.test(w) && !/gọi|voice/iu.test(w))) continue; (OFF.test(w) || (!ABOUT.test(w) && OFF.test(line.slice(Math.max(0, m.index - 25), m.index) + line.slice(rx.lastIndex, rx.lastIndex + 25))) ? e : s).add(w); }
    }
    const all = /(?:toàn bộ|mọi|tất cả|cả)[^.\n]{0,60}(?:qua điện thoại|cuộc gọi)|chỉ (?:nói chuyện|giao tiếp|liên lạc) qua (?:điện thoại|cuộc gọi)|(?:entire|whole)[^.\n]{0,60}(?:phone call|over the phone)/iu.test(raw), mk = { s: [...s].filter(x => !e.has(x)).slice(0, 12), e: [...e].slice(0, 12), all };
    if (JSON.stringify(mk) !== JSON.stringify(calls[cid]?.mk || { s: [], e: [], all: false })) putCall({ mk });
  }

  /* ---------- Giọng của từng nhân vật ---------- */
  const chatId = () => (location.pathname.match(/\/prompts\/([^/?#]+)/) || [, 'new_chat'])[1];
  let cid = chatId(), firstTurn = null;
  const voices = () => chats[cid]?.voices || [];
  const ALL = 'Mọi nhân vật';
  // Hai mục cùng tên thì gộp làm một, mục mới hơn và có giọng Fish được ưu tiên
  function dedupe(vs) {
    const out = []; for (const v of vs) {
      const i = out.findIndex(o => o.names.some(a => v.names.some(b => norm(a) === norm(b)))); if (i < 0) { out.push(v); continue; }
      const o = out[i], win = v.id || !o.id ? v : o, alts = [...altsOf(win)]; for (const a of [...altsOf(o), ...altsOf(v)]) if (!alts.some(x => x.id === a.id)) alts.push(a);
      out[i] = { ...win, names: [...new Set([...win.names, ...o.names, ...v.names])].slice(0, 5), alts: alts.slice(0, 12) };
    }
    return out;
  }
  // Tab khác vừa đổi giọng hoặc vừa nối Fish thì tab này cập nhật theo
  let syncS = '';
  function sync() {
    const rw = k => hasGM ? GM_getValue(k) : localStorage.getItem('ggdoc_' + k), sg = cid + '|' + rw('key') + '|' + rw('chats'); if (sg === syncS) return; syncS = sg;
    const k = load('key', ''), c = load('chats', {}); let ch = 0; if (k !== key) { key = k; fishRest = 0; warned.clear(); ch = 1; }
    if (JSON.stringify(c[cid]) !== JSON.stringify(chats[cid])) ch = 1; else if (chats[cid]) c[cid] = chats[cid]; chats = c; const vs = voices(), d = dedupe(vs); if (d.length !== vs.length) { setVoices(d); ch = 1; }
    if (ch && open && (view === 'home' || view === 'fish')) renderSheet();
  }
  function setVoices(v) {
    v = dedupe(v); chats = load('chats', {});
    if (v.length) chats[cid] = { voices: v, t: Date.now() }; else delete chats[cid];
    const ks = Object.keys(chats); if (ks.length > 120) ks.sort((a, b) => chats[a].t - chats[b].t).slice(0, ks.length - 120).forEach(k => delete chats[k]);
    save('chats', chats);
  }
  let favs = load('favs', []);               // [{ id, name, g, lang }]
  const isFav = id => favs.some(f => f.id === id);
  const saveFavs = () => save('favs', favs = favs.slice(-300));
  function flipFav(a, lang) { favs = load('favs', []); if (isFav(a.id)) favs = favs.filter(f => f.id !== a.id); else favs.push({ id: a.id, name: a.name || '', g: a.g || '', lang }); saveFavs(); }
  const altText = a => `${linkOf(a.id)}${a.name ? ' ' + a.name : ''}${GEN[a.g] ? ` (${GEN[a.g].toLowerCase()})` : ''}`;
  const favCode = () => Object.keys(LANGS).map(l => { const x = favs.filter(f => f.lang === l); return x.length ? `[kho giọng | ${l} | ${x.map(altText).join(', ')}]` : ''; }).filter(Boolean).join('\n');
  function readFavs(t) { const out = []; for (const m of t.normalize('NFC').matchAll(/\[\s*kho gi[oọ]ng\s*\|\s*(zh|ja|ko|en|ru|fr|vi)\s*\|([^\]]*)\]/gi)) for (const a of parseAlts(m[2], 300)) out.push({ g: '', ...a, lang: m[1].toLowerCase() }); return out; }
  const GEN = { m: 'Nam', f: 'Nữ' };
  const HER = /(?<!\p{L})(?:female|woman|women|girl|lady|she|her|princess|queen|mother|sister|femme|fille|dame|nữ|cô gái|chị|женск\p{L}*|женщин\p{L}*|девушк\p{L}*|девочк\p{L}*)(?!\p{L})|女|少女|姐|妹|御姐|萝莉|お姉|여자|여성|소녀|누나|언니/iu, HIM = /(?<!\p{L})(?:male|man|men|boy|guy|gentleman|he|his|prince|king|father|brother|homme|garçon|monsieur|nam|chàng trai|anh|мужск\p{L}*|мужчин\p{L}*|парен\p{L}*|мальчик\p{L}*)(?!\p{L})|男|少年|大叔|哥|弟|お兄|남자|남성|소년|오빠/iu;
  const genGuess = x => { for (const t of [x.title || '', x.description || '']) { const f = HER.test(t), m = HIM.test(t); if (f !== m) return f ? 'f' : 'm'; } return ''; };
  const genOf = tags => { const t = (tags || []).map(x => String(x).toLowerCase()); return t.includes('female') ? 'f' : t.includes('male') ? 'm' : ''; };
  const altsOf = v => v.alts?.length ? v.alts : v.id ? [{ id: v.id, name: '' }] : [];
  const cleanName = x => tidy(String(x || '')).replace(/[|\[\],]/g, ' ').replace(/https?:\S+/g, '').trim().slice(0, 40);
  /* Đọc tiếng Việt cho xuôi tai: bung chữ viết tắt, số giờ, chữ kéo dài. Chữ trên màn hình giữ nguyên, chỉ dẫn [...] không đụng tới. */
  const CHAT = { ko: 'không', k: 'không', kh: 'không', hok: 'không', hong: 'hông', dc: 'được', 'đc': 'được', dk: 'được', 'đk': 'được', j: 'gì', gi: 'gì', vs: 'với', ns: 'nói', bt: 'biết', bik: 'biết', bit: 'biết', lm: 'làm', mk: 'mình', mik: 'mình', ntn: 'như thế nào', trc: 'trước', ng: 'người', nx: 'nữa', r: 'rồi', cx: 'cũng', cg: 'cũng', thik: 'thích', iu: 'yêu', chx: 'chưa', chs: 'chả hiểu sao', ch: 'chưa', bh: 'bây giờ', bjo: 'bây giờ', nma: 'nhưng mà', nhma: 'nhưng mà', vl: 'vãi', ok: 'ô kê', oke: 'ô kê', okie: 'ô kê', 'tp': 'thành phố', a: 'anh', e: 'em', m: 'mày', t: 'tao' };
  const LONE = new Set(['k', 'j', 'r', 'a', 'e', 'm', 't', 'ch', 'ng', 'gi']);
  function sayVi(x) {
    return x.split(/(\[[^\]]*\])/).map(p => p[0] === '[' ? p : p
      .replace(/\b(\d{1,2})[h:](\d{2})\b/g, (_, h, m) => `${+h} giờ${+m ? ' ' + +m : ''}`).replace(/\b(\d{1,2})h\b/g, '$1 giờ').replace(/(\d)\s*%/g, '$1 phần trăm').replace(/(\d)\s*(?:km)\b/g, '$1 ki lô mét').replace(/(\d)\s*(?:kg)\b/g, '$1 ki lô')
      .replace(/(\p{L})\1{2,}/gu, '$1$1').replace(/([!?])[!?]{2,}/g, '$1').replace(/\.{4,}|…{2,}/g, '…')
      .replace(/(?<![\p{L}\d'’])\p{L}{1,4}(?![\p{L}\d'’])/gu, (w, at, all) => { const l = w.toLowerCase(), y = Object.hasOwn(CHAT, l) ? CHAT[l] : ''; if (!y || (LONE.has(l) && (w !== l || !/\p{L}{2}/u.test(all)))) return w; return w[0] === l[0] ? y : y[0].toUpperCase() + y.slice(1); })).join('');
  }
  const isVN = id => /^vn:/.test(id || ''), RX_VN = /vieneu\.io\/giong-doc\/([a-z0-9-]{2,60})/i;
  const linkOf = id => isVN(id) ? 'https://vieneu.io/giong-doc/' + id.slice(3) : 'https://fish.audio/m/' + id;
  const voiceId = s => RX_VN.test(s) ? 'vn:' + String(s).match(RX_VN)[1].toLowerCase() : (String(s).match(RX_VOICE) || String(s).trim().match(/^([0-9a-f]{32})$/i) || [])[1]?.toLowerCase() || '';
  const norm = s => s.normalize('NFC').toLowerCase().trim();
  const RX_TAG = /\[\s*gi[oọ]ng\s*:\s*([^|\]\n]{1,80})\|\s*(zh|ja|ko|en|ru|fr|vi)\s*(?:\|\s*([^\]\n]*))?\]/gi;
  const parseAlts = (links, max) => (links || '').split(',').map(x => { const g = (x.match(/\s\((nam|nữ)\)\s*$/i) || [])[1]?.toLowerCase(), y = g ? x.replace(/\s\([^()]*\)\s*$/, '') : x; return { id: voiceId(y) || voiceId(y.trim().split(' ')[0]), name: cleanName(y.trim().split(/\s+/).slice(1).join(' ')), ...(g ? { g: g === 'nam' ? 'm' : 'f' } : {}) }; }).filter(x => x.id).slice(0, max);
  function parseTags(s) {
    const out = []; if (!s || !/\[\s*gi/i.test(s)) return out; let m; RX_TAG.lastIndex = 0; s = s.normalize('NFC');
    while ((m = RX_TAG.exec(s)) && out.length < 30) { const names = m[1].split('/').map(tidy).filter(Boolean).slice(0, 5); const [links, st] = (m[3] || '').split('|'), alts = parseAlts(links, 8); if (names.length) out.push({ names, lang: m[2].toLowerCase(), id: alts[0]?.id || '', alts, style: cleanStyle(st) }); }
    return out;
  }
  const STYLES = { '': 'Tự động theo prompt', 'gentle, tender': 'Dịu dàng', 'cold, restrained': 'Lạnh, kiệm lời', 'soft, clingy, slightly spoiled': 'Hay làm nũng', 'playful, teasing': 'Tinh nghịch', 'low, calm and mature': 'Trầm, chững chạc', 'shy, soft-spoken': 'Nhút nhát', 'energetic, bright': 'Năng động', 'arrogant, confident': 'Kiêu ngạo', 'gruff outside, caring underneath': 'Ngoài cứng trong mềm', 'blunt, rough': 'Cộc cằn', 'intense, possessive': 'Chiếm hữu', 'quiet, melancholic': 'Trầm buồn', 'soft, dangerous': 'Êm dịu mà nguy hiểm', 'careless, rebellious': 'Bất cần', 'breathy, dreamy': 'Mộng mơ', 'innocent, open': 'Ngây thơ', 'aged, wise': 'Già dặn, minh triết', 'drained, numb': 'Kiệt sức, tê liệt', 'tense, anxious': 'Lo âu', 'low, sultry': 'Quyến rũ', 'sharp, feisty': 'Đanh đá', 'firm, strict': 'Nghiêm khắc', 'polished, noble': 'Quý phái, chính trực', 'lazy, drowsy': 'Lười biếng' };
  const STYLE_TYPE = { 'gentle, tender': 'gentle', 'cold, restrained': 'cold', 'soft, clingy': 'clingy', 'playful, teasing': 'playful', 'low, calm and mature': 'calm', 'shy, soft-spoken': 'shy', 'energetic, bright': 'energetic', 'arrogant, confident': 'arrogant', 'gruff outside, caring underneath': 'tsun', 'blunt, rough': 'gruff', 'intense, possessive': 'obsess', 'quiet, melancholic': 'gloomy', 'soft, dangerous': 'manip', 'careless, rebellious': 'rebel', 'breathy, dreamy': 'dreamy', 'innocent, open': 'naive', 'aged, wise': 'elder', 'drained, numb': 'numb', 'tense, anxious': 'anxious', 'low, sultry': 'sultry', 'sharp, feisty': 'fiery', 'firm, strict': 'strict', 'polished, noble': 'noble', 'lazy, drowsy': 'lazy' };
  const cleanStyle = x => tidy(String(x || '').replace(/[^a-z ,'-]/gi, ' ')).slice(0, 120);
  const tagOf = v => `[giọng: ${v.names.join(' / ')} | ${v.lang}${altsOf(v).length ? ' | ' + [...altsOf(v)].sort((a, b) => (b.id === v.id) - (a.id === v.id)).map(a => `${linkOf(a.id)}${a.name ? ' ' + a.name : ''}${GEN[a.g] ? ` (${GEN[a.g].toLowerCase()})` : ''}`).join(', ') : v.style ? ' | ' : ''}${v.style ? ' | ' + v.style : ''}]`;
  // Giọng creator ghi trong prompt được nhận tự động; giọng người dùng tự sửa thì giữ nguyên
  // Nhân vật người dùng đã xóa thì không tự thêm lại từ prompt: { idChat: [tên] }
  let dels = load('dels', {});
  const same = (x, y) => x.some(a => y.some(b => norm(a) === norm(b)));
  function setDel(names, on) { dels = load('dels', {}); const x = (dels[cid] || []).filter(n => !same([n], names)); if (on) x.push(...names); if (x.length) dels[cid] = x.slice(-40); else delete dels[cid]; for (const k of Object.keys(dels).slice(0, -120)) delete dels[k]; save('dels', dels); }
  function mergeTags(list) {
    const cur = voices().slice(), before = JSON.stringify(cur);
    for (const v of dedupe(list)) {
      if (same(v.names, dels[cid] || [])) continue; const i = cur.findIndex(c => same(c.names, v.names));
      if (i < 0) cur.push({ ...v, src: 'prompt' });
      else if (cur[i].src === 'prompt') cur[i] = { ...v, src: 'prompt' };
      else if (cur[i].src === 'me') { const add = altsOf(v).filter(a => !altsOf(cur[i]).some(b => b.id === a.id) && !(cur[i].gone || []).includes(a.id)); if (add.length && altsOf(cur[i]).length < 12) cur[i] = { ...cur[i], alts: altsOf(cur[i]).concat(add).slice(0, 12) }; }
    }
    if (JSON.stringify(dedupe(cur)) === before) return 0;       // không đổi gì thì không ghi, không vẽ lại
    setVoices(cur); if (view === 'home') renderSheet(); return 1;
  }
  const NAMES = new Map(), nameRx = n => { let x = NAMES.get(n); if (!x) { const e = norm(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); NAMES.set(n, x = rxCJK.test(n) ? new RegExp(e, 'u') : new RegExp(`(?<![\\p{L}\\d])${e}(?![\\p{L}\\d])`, 'u')); } return x; };
  const SPOKE = /^[\s,–—-]*[^.!?…:]{0,45}?(?<!\p{L})(?:nói|hỏi|đáp|gọi|bảo|kêu|thì thầm|thì thào|lẩm bẩm|hét|gào|quát|gằn|thốt|cất (?:tiếng|giọng)|lên tiếng|trả lời|cười|thở dài|khóc|nghẹn|rên|said|asked|whispered)(?!\p{L})/iu;
  function voiceOf(l) {
    if (l.tale) return null;
    const vs = voices(); if (!vs.length) return null;
    /* Tên phải đứng thành từ riêng: "An" không được khớp vào "Anh". Trong một câu dẫn, người nhắc tới trước là chủ ngữ nên được ưu tiên */
    const find = t => { let best = null, bp = Infinity; t = norm(t); for (const v of vs) for (const n of v.names) { const m = nameRx(n).exec(t); if (m && m.index < bp) { bp = m.index; best = v; } } return best; };
    const last = t => { const x = t.split(/(?<=[.!?…。！？])\s+/).filter(y => y.trim()); for (let i = x.length - 1; i >= 0; i--) { const v = find(x[i]); if (v) return v; } return null; };
    const bf = plain(l.before), af = plain(l.after).slice(0, 90), tag = bf.match(/(?:^|[.!?…,;\s])([^.!?…,;:：]{1,40}?)\s*[:：]\s*$/);
    if (tag) { const t = norm(tag[1]); for (const v of vs) if (v.names.some(n => t === norm(n))) return v; }
    if (!/[:：,]\s*$/.test(bf)) { const m = af.match(SPOKE), v = m && find(m[0]); if (v) return v; }       // "..." Mina hỏi.
    let near = last(bf) || find(af); if (near) return near; near = l.prev.length < 220 && last(plain(l.prev));
    // Đoạn trước nhắc người nói tiếng Việt mà câu này là ngoại ngữ thì là lời của người kia
    if (near && l.lang !== 'vi' && near.lang === 'vi') { const k = langOf(l, null); near = vs.find(v => v.lang === k) || near; }
    return near || (l.peer && find(l.peer)) || (l.lang === 'vi' && vs.find(v => v.lang === 'vi')) || vs.find(v => v.names[0] === ALL) || vs[0];
  }
  function langOf(l, v) {
    if (l.lang) return l.lang;
    if (rxCyr.test(l.text) && !rxCJK.test(l.text)) return 'ru';
    if (rxHangul.test(l.text)) return 'ko';
    if (rxKana.test(l.text)) return 'ja';
    if (rxZh.test(l.text)) return 'zh';
    if (v && (v.lang === 'zh' || v.lang === 'ja')) return v.lang;
    return linesOf(l.turn).some(x => rxKana.test(x.text)) ? 'ja' : 'zh';
  }

  /* ---------- Kho âm thanh đã tạo ---------- */
  let dbp = null; const mem = new Map();
  const db = () => dbp || (dbp = new Promise(r => { try { const q = indexedDB.open('ggdoc', 1); q.onupgradeneeded = () => q.result.createObjectStore('a'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } }));
  const idb = async (mode, fn) => { const d = await db(); if (!d) return null; return new Promise(r => { try { const q = fn(d.transaction('a', mode).objectStore('a')); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } }); };
  async function putClip(k, buf) {
    mem.set(k, buf); if (mem.size > 12) mem.delete(mem.keys().next().value);
    await idb('readwrite', s => s.put({ b: buf, t: Date.now() }, k));
    const ks = await idb('readonly', s => s.getAllKeys()); if (!ks || ks.length <= 400) return;
    const d = await db(), all = []; await new Promise(r => { const q = d.transaction('a').objectStore('a').openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return r(); all.push([c.key, c.value.t]); c.continue(); }; q.onerror = r; });
    all.sort((a, b) => a[1] - b[1]); for (const [x] of all.slice(0, 100)) await idb('readwrite', s => s.delete(x));
  }
  const getClip = async k => mem.get(k) || (await idb('readonly', s => s.get(k)))?.b || null;

  /* ---------- Gọi Fish ---------- */
  class FishErr extends Error { constructor(code, msg) { super(msg); this.code = code; } }
  const FISH_MSG = { 401: 'Khóa Fish không đúng hoặc đã bị xóa.', 402: 'Tài khoản Fish hết số dư.', 403: 'Fish không cho khóa này dùng giọng đó.', 400: 'Fish không nhận giọng này. Kiểm tra lại link giọng.', 404: 'Không tìm thấy giọng này trên Fish.', 429: 'Fish báo gọi quá nhiều, đang nghỉ một lát.', 0: 'Không kết nối được với Fish.' };
  /* Bộ đếm: chỉ đếm câu Fish thật sự tạo ra, nghe lại không tính. Giữ 30 ngày, chỉ lưu trong máy.
     { ngày: { n: ký tự, c: số câu, p: số byte tính tiền, lim: [{ n, t }] lúc bị chặn } } */
  const dayOf = (t = Date.now()) => { const d = new Date(t); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
  const usage = () => load('use', {});
  function track(f) { const u = usage(), k = dayOf(), d = u[k] ||= { n: 0, c: 0, p: 0, lim: [] }; f(d); for (const x of Object.keys(u).sort().slice(0, -30)) delete u[x]; save('use', u); if (open && (view === 'use' || (view === 'fish' && !keyBusy))) renderSheet(); }
  const countClip = (text, model) => track(d => { d.n += [...bare(text)].length; d.c++; if (model !== FREE) d.p += new TextEncoder().encode(text).length; });
  const countLimit = () => track(d => { const l = d.lim[d.lim.length - 1]; if (!l || l.n !== d.n) d.lim.push({ n: d.n, t: Date.now() }); d.lim = d.lim.slice(-5); });
  let rush = false;                          // câu đang được đợi: xin Fish trả sớm
  let fishRest = 0;                          // đang nghỉ tới lúc nào
  const jobs = new Map();
  function request(text, lang, id, k, model, fast, sp = 1) {
    if (lang === 'vi' || (!lang && rxViet.test(text))) text = sayVi(text);
    const body = JSON.stringify({ text, reference_id: id || undefined, language: lang, format: 'mp3', mp3_bitrate: 128, chunk_length: 300, latency: fast ? 'balanced' : 'normal', normalize: true, ...(sp !== 1 ? { prosody: { speed: sp } } : {}) });
    const headers = { 'Authorization': 'Bearer ' + k, 'Content-Type': 'application/json', 'model': model };
    const url = 'https://api.fish.audio/v1/tts';
    const done = (st, buf, hd) => { if (st >= 200 && st < 300 && buf && buf.byteLength > 200) return new Uint8Array(buf).slice().buffer; if (st === 429 && /concurrency_exceeded/i.test(hd || '')) throw new FishErr(429.1, 'Đang gọi Fish nhiều câu cùng lúc, chờ vài giây.'); throw new FishErr(st, FISH_MSG[st] || (st >= 500 ? 'Máy chủ Fish đang bận.' : 'Fish trả về lỗi ' + st + '.')); };
    if (typeof GM_xmlhttpRequest === 'function') return new Promise((res, rej) => GM_xmlhttpRequest({ method: 'POST', url, headers, data: body, responseType: 'arraybuffer', timeout: 45000, anonymous: true, onload: r => { try { res(done(r.status, r.response, r.responseHeaders)); } catch (e) { rej(e); } }, onerror: () => rej(new FishErr(0, FISH_MSG[0])), ontimeout: () => rej(new FishErr(0, 'Fish trả lời quá lâu.')) }));
    return fetch(url, { method: 'POST', headers, body, credentials: 'omit' }).then(async r => done(r.status, await r.arrayBuffer(), r.headers.get('x-fish-error-code')), () => { throw new FishErr(0, FISH_MSG[0]); });
  }
  /* ---------- Gọi VieNeu (giọng Việt) ----------
     Không khóa: mỗi mạng 3.000 ký tự và 20 lần mỗi ngày, làm mới lúc 0 giờ. Có khóa riêng thì theo gói của khóa.
     Luôn chừa lại một lần gọi, vì VieNeu có thể chặn vài ngày nếu mạng nào cũng dùng cạn lượt liên tục. */
  let vkey = load('vkey', ''), vnRest = 0;
  const vnDay = () => new Date(Date.now() + 252e5).toISOString().slice(0, 10);
  const vnLeft = () => { const q = load('vq', {}); return q.day === vnDay() ? { c: q.c, r: q.r, block: q.block || 0 } : { c: 3000, r: 20, block: q.block || 0 }; };
  const vnSave = (c, r, block) => { const o = vnLeft(); save('vq', { day: vnDay(), c: c ?? o.c, r: r ?? o.r, block: block ?? o.block }); if (open && view === 'vn') renderSheet(); };
  // VieNeu chỉ hiểu vài tiếng động như cười, thở dài. Chỉ dẫn khác thì bỏ, chỉ đổi nhanh chậm
  function vnBody(text, sp = 1) {
    text = sayVi(text); const cue = (text.match(/\[([^\]]+)\]/g) || []).join(' '), speed = Math.round(Math.min(1.35, Math.max(.7, (cue ? phoneFeel(cue)[0] : 1) * sp)) * 100) / 100; let last = '';
    const input = text.replace(/\s*\[([^\]]*)\]\s*/g, (_, c) => { const t = /laugh|chuckl|giggl|cười/i.test(c) ? ' [cười] ' : /sigh|thở dài/i.test(c) ? ' [thở dài] ' : /throat|hắng/i.test(c) ? ' [hắng giọng] ' : ' '; if (t !== ' ' && t === last) return ' '; if (t !== ' ') last = t; return t; }).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').trim();
    return { input, speed };
  }
  const VN_MSG = { 401: 'VieNeu không nhận khóa này.', 403: 'Khóa VieNeu hết lượt hoặc hết hạn.', 429: 'VieNeu đang đông, nghỉ một lát.', 0: 'Không kết nối được với VieNeu.' }, VN_OUT = 'VieNeu hết lượt miễn phí hôm nay';
  function vnClip(text, lang, id, sp) {
    if (lang !== 'vi' && lang !== 'en') return Promise.reject(new FishErr(-6, 'VieNeu chỉ đọc được tiếng Việt và tiếng Anh.'));
    const k = keyOf(text, lang, id, sp); return getClip(k).then(hit => {
      if (hit) return hit; if (jobs.has(k)) return jobs.get(k); if (Date.now() < vnRest) throw new FishErr(-6, 'VieNeu đang nghỉ một lát.');
      const { input, speed } = vnBody(text, sp), mine = vkey, n = [...input].length, q = vnLeft();
      if (!mine && Date.now() < q.block) throw new FishErr(-7, 'VieNeu tạm ngưng lượt miễn phí của mạng này.'); if (!mine && (q.r <= 1 || q.c < n)) throw new FishErr(-7, VN_OUT + '.');
      const p = new Promise((res, rej) => {
        const done = (st, buf, hd) => {
          const num = x => { const m = (hd || '').match(new RegExp('x-free-' + x + '-remaining:\\s*(\\d+)', 'i')); return m ? +m[1] : null; };
          if (st >= 200 && st < 300 && buf?.byteLength > 200) { if (!mine) vnSave(num('characters') ?? q.c - n, num('requests') ?? q.r - 1); const b = new Uint8Array(buf).slice().buffer; putClip(k, b); return res(b); }
          let code = ''; try { const e = JSON.parse(new TextDecoder().decode(buf)); code = String(e.error?.code || e.code || ''); } catch {}
          if (/voice_not_found/.test(code) || st === 404) return rej(new FishErr(404, 'VieNeu không còn giọng này. Chọn giọng khác nhé.'));
          if (!mine && /free_quota_(?:exhausted|insufficient)/.test(code)) { if (/exhausted/.test(code)) vnSave(0, 0); return rej(new FishErr(-7, VN_OUT + '.')); }
          if (!mine && st === 403) { vnSave(0, 0, Date.now() + 864e5); return rej(new FishErr(-7, 'VieNeu tạm ngưng lượt miễn phí của mạng này.')); }
          vnRest = Date.now() + (/shared|unavailable/.test(code) ? 18e5 : st === 401 || st === 403 ? 3e5 : st === 429 ? 6e4 : 15e3); rej(new FishErr(-6, VN_MSG[st] || (st >= 500 ? 'Máy chủ VieNeu đang bận.' : `VieNeu trả về lỗi ${st}.`)));
        }, lost = () => { vnRest = Date.now() + 15e3; rej(new FishErr(-6, VN_MSG[0])); };
        const url = 'https://api.vieneu.io/api/v1' + (mine ? '' : '/free') + '/audio/speech', headers = { 'Content-Type': 'application/json', ...(mine ? { Authorization: 'Bearer ' + mine } : {}) }, data = JSON.stringify({ model: 'vieneu-v4', input, voice: id.slice(3), response_format: 'mp3', speed });
        if (typeof GM_xmlhttpRequest === 'function') GM_xmlhttpRequest({ method: 'POST', url, headers, data, responseType: 'arraybuffer', timeout: 60000, anonymous: true, onload: x => done(x.status, x.response, x.responseHeaders), onerror: lost, ontimeout: lost });
        else fetch(url, { method: 'POST', headers, body: data, credentials: 'omit' }).then(async x => done(x.status, await x.arrayBuffer(), ''), lost);
      }).finally(() => jobs.delete(k));
      jobs.set(k, p); return p;
    });
  }
  // Đoạn mẫu có sẵn trên trang giọng của VieNeu: nghe thử không tốn lượt
  async function vnSample(id) {
    const k = 'vs|' + id, hit = await getClip(k); if (hit) return hit; const page = new TextDecoder().decode(await get(linkOf(id).replace('//vieneu', '//www.vieneu'), {}, 'arraybuffer')), m = page.match(/\/api\/tts\/voices\/[\w-]+\/sample[^"'\s<\\]*/);
    if (!m) throw new Error('no sample'); const b = await get('https://www.vieneu.io' + m[0].replace(/&amp;/g, '&'), {}, 'arraybuffer'); if (b.byteLength < 500) throw new Error('empty'); putClip(k, b); return b;
  }
  let vnAll = null;
  const flat = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  async function vnVoices() {
    if (!vnAll) { let x; try { x = await get('https://api.vieneu.io/api/v1/voices?engine=v4', {}, 'json'); } catch { throw new Error('Không tải được danh sách giọng VieNeu.'); }
      vnAll = (x.voices || []).filter(v => /^[a-z0-9-]{2,60}$/i.test(v.id)).map(v => { const d = tidy(v.description || '').split(' · ').slice(2).join(', '), rg = { north: 'Miền Bắc', central: 'Miền Trung', south: 'Miền Nam' }[v.region] || ''; return { id: 'vn:' + v.id.toLowerCase(), name: cleanName(v.name) || v.id, g: v.gender === 'female' ? 'f' : v.gender === 'male' ? 'm' : '', r: v.region || '', desc: [rg, d].filter(Boolean).join('. ') }; }); }
    return vnAll;
  }
  const keyOf = (text, lang, id, sp = 1) => (isVN(id) ? ['v1', id, ...Object.values(vnBody(text, sp))] : ['2', cfg.model, id, lang, text, ...(sp !== 1 ? [sp] : [])]).join('|');
  const dropClip = async k => { mem.delete(k); await idb('readwrite', st => st.delete(k)); };
  async function fishClip(text, lang, id, fast, sp) {
    if (isVN(id)) return vnClip(text, lang, id, sp);
    const k = keyOf(text, lang, id, sp), model = cfg.model;
    const hit = await getClip(k); if (hit) return hit;
    if (!key) throw new FishErr(-1, 'Chưa có khóa');
    if (Date.now() < fishRest) throw new FishErr(-2, 'Đang nghỉ');
    if (jobs.has(k)) return jobs.get(k);
    const p = request(text, lang, id, key, model, fast, sp).catch(e => { if (lang === 'vi' && e.code === 400) return request(text, undefined, id, key, model, fast, sp); throw e; }).then(b => { putClip(k, b); countClip(text, model); return b; }, e => { if (e.code === 429) { fishRest = Date.now() + 30000; if (model === FREE) countLimit(); } else if (e.code === 429.1) fishRest = Date.now() + 4000; else if (e.code === 0 || e.code >= 500) fishRest = Date.now() + 10000; else if (e.code === 401 || e.code === 402) fishRest = Date.now() + 300000; throw e; }).finally(() => jobs.delete(k));
    jobs.set(k, p); return p;
  }

  const get = (url, headers, type) => new Promise((res, rej) => { const bad = m => rej(new FishErr(0, m || FISH_MSG[0]));
    if (typeof GM_xmlhttpRequest === 'function') GM_xmlhttpRequest({ method: 'GET', url, headers, responseType: type, timeout: 25000, anonymous: true, onload: r => r.status >= 200 && r.status < 300 ? res(type === 'json' ? (typeof r.response === 'object' && r.response ? r.response : JSON.parse(r.responseText)) : new Uint8Array(r.response).slice().buffer) : rej(new FishErr(r.status, FISH_MSG[r.status] || 'Fish trả về lỗi ' + r.status + '.')), onerror: () => bad(), ontimeout: () => bad('Fish trả lời quá lâu.') });
    else fetch(url, { headers, credentials: 'omit' }).then(r => r.ok ? r[type === 'json' ? 'json' : 'arrayBuffer']() : Promise.reject()).then(res, () => bad()); });
  /* langs: một hay nhiều thứ tiếng. safe: chỉ giọng Fish cấp phép và giọng do AI thiết kế, không có giọng người dùng tải lên */
  function listVoices(q, langs, page, safe) {
    const p = new URLSearchParams({ page_size: 50, page_number: page, sort_by: q ? 'score' : 'task_count' }); if (q) p.set('title', q); for (const l of langs) p.append('language', l); if (safe) for (const x of ['licensed', 'voice_design']) p.append('source', x);
    return get('https://api.fish.audio/model?' + p, { Authorization: 'Bearer ' + key }, 'json');
  }

  /* ---------- Phát ---------- */
  let ac = null, unlocked = false;
  function unlock() {                        // trình duyệt chỉ cho phát tiếng sau khi người dùng chạm
    try { ac = ac || new (W.AudioContext || W.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); unlocked = true; } catch {}
  }
  for (const ev of ['pointerup', 'touchend', 'keydown']) W.addEventListener(ev, e => { if (e.isTrusted && (!unlocked || ac?.state !== 'running')) unlock(); }, { capture: true, passive: true });

  let stopNow = null, token = 0, telNow = false;
  // Chỗ lặng nhất quanh mốc ước lượng: để biết đang đọc tới câu nào trong một đoạn liền
  function cutsOf(au, w) {
    const d = au.getChannelData(0), sr = au.sampleRate, sum = w.reduce((a, b) => a + b, 0), out = [0]; let acc = 0; const step = Math.max(1, Math.round(sr * .02)), win = 5;
    for (let k = 0; k < w.length - 1; k++) {
      acc += w[k]; const c = au.duration * acc / sum, span = Math.min(1.4, au.duration * Math.min(w[k], w[k + 1]) / sum * .5), a = Math.max(out[k] + .1, c - span), b = Math.min(au.duration, c + span); let best = c, low = Infinity;
      for (let t = a; t < b; t += .02) { let e = 0; const s0 = Math.floor(t * sr); for (let q = 0; q < win; q++) for (let z = s0 + q * step, j = 0; j < step && z < d.length; j += 8, z += 8) e += d[z] * d[z]; e *= 1 + Math.abs(t - c) / (span || 1) * .5; if (e < low) { low = e; best = t + win * .01; } }
      out.push(best);
    }
    return out;
  }
  /* Fish nghỉ rất ngắn. Cảnh nghẹn thì nới các khoảng lặng có sẵn ra, giọng giữ nguyên.
     Trả về đoạn mới và hàm đổi mốc thời gian cũ sang mới */
  function breathe(au, st, rest = []) {
    const same = { au, map: t => t }; if (!st && !rest.length) return same;
    const sr = au.sampleRate, d = au.getChannelData(0), f = Math.round(sr * .02), n = Math.floor(d.length / f), e = new Float32Array(n); let top = 0;
    for (let i = 0; i < n; i++) { let q = 0; for (let j = i * f; j < (i + 1) * f; j += 2) q += d[j] * d[j]; e[i] = Math.sqrt(q / (f / 2)); if (e[i] > top) top = e[i]; }
    if (!top) return same; const low = top * .02, add = [], hush = []; let a = -1, sum = 0; const cap = Math.min(9, au.duration * (st > 1 ? 1.1 : .5));
    for (let i = 0; i <= n; i++) {
      if (i < n && e[i] < low) { if (a < 0) a = i; continue; } if (a < 0) continue; const len = (i - a) * .02, first = a === 0, last = i >= n; const at = Math.round((a + i) / 2) * f; a = -1;
      if (first || last || len < .1) continue; hush.push({ at, len }); if (len < .14 || !st) continue; const want = st > 1 ? Math.min(2.4, Math.max(.8, len * 2.4)) : Math.min(1.2, len * 1.6), more = Math.min(want - len, cap - sum); if (more > .05) { add.push([at, Math.round(more * sr)]); sum += more; }
    }
    // Khoảng lặng AI ghi rõ số giây: tìm chỗ im gần mốc đó nhất rồi chỉnh đúng bằng số giây ấy
    for (const [f0, sec] of rest) { const t = au.duration * f0, c = hush.filter(h => !h.used && Math.abs(h.at / sr - t) < Math.max(1, au.duration * .25)).sort((p, q) => Math.abs(p.at / sr - t) - p.len * 1.5 - Math.abs(q.at / sr - t) + q.len * 1.5)[0]; if (!c) continue; c.used = true; const m = Math.round(Math.max(0, sec - c.len) * sr), k = add.findIndex(x => x[0] === c.at); if (k >= 0) add.splice(k, 1); if (m) add.push([c.at, m]); }
    add.sort((p, q) => p[0] - q[0]);
    if (!add.length) return same; const out = ac.createBuffer(au.numberOfChannels, d.length + add.reduce((x, y) => x + y[1], 0), sr);
    for (let c = 0; c < au.numberOfChannels; c++) { const src = au.getChannelData(c), dst = out.getChannelData(c); let p = 0, q = 0; for (const [at, m] of add) { dst.set(src.subarray(p, at), q); q += at - p + m; p = at; } dst.set(src.subarray(p), q); }
    return { au: out, map: t => t + add.reduce((x, [at, m]) => x + (at / sr < t ? m / sr : 0), 0) };
  }
  async function playBuf(buf, tk, w, from = 0, onPart, st = 0, rest = [], way = null) {
    if (!ac) unlock();
    try { if (ac && ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 800))]); } catch {}
    let au; try { au = await ac.decodeAudioData(buf.slice(0)); } catch { au = null; }
    if (tk !== token) return;
    if (!au || ac.state !== 'running') throw new FishErr(-3, 'Trình duyệt chưa cho phát tiếng. Chạm vào câu thoại để nghe.');
    const cut0 = w ? cutsOf(au, w) : [0], long = breathe(au, st, rest), cuts = cut0.map(long.map); au = long.au; const off = cuts[from] || 0, rate = way?.rate || 1, vol = way?.vol || 1, len = (au.duration - off) / rate;
    await new Promise(r => {
      const s = ac.createBufferSource(), g = ac.createGain(), t0 = ac.currentTime + .01, ts = []; s.buffer = au; s.playbackRate.value = rate; s.connect(g);
      if (cfg.tel && (telNow || Q?.ls[Q.i]?.call)) { let n = g; for (const [ty, f] of [['highpass', 230], ['lowpass', 5200], ['lowpass', 5200]]) { const q = ac.createBiquadFilter(); q.type = ty; q.frequency.value = f; n.connect(q); n = q; } const up = ac.createGain(); up.gain.value = 1.35; n.connect(up); up.connect(ac.destination); } else g.connect(ac.destination);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .015); if (len > .2) { g.gain.setValueAtTime(vol, t0 + len - .05); g.gain.linearRampToValueAtTime(0, t0 + len); }   // vào ra êm, không bị lụp bụp
      if (onPart) for (let k = from + 1; k < cuts.length; k++) ts.push(setTimeout(() => { if (tk === token) onPart(k); }, (cuts[k] - off) / rate * 1000));
      const fin = () => { ts.forEach(clearTimeout); stopNow = null; r(); }; s.onended = fin; stopNow = () => { try { s.stop(); } catch {} fin(); }; s.start(t0, off);
    });
  }
  const synth = W.speechSynthesis;
  try { synth?.getVoices(); } catch {}
  let utter = null;
  function phoneVoice(lang) {
    const vs = synth ? synth.getVoices() : []; if (!vs.length) return undefined;    // chưa biết
    const l = v => v.lang.replace('_', '-').toLowerCase(), fit = vs.filter(v => l(v).startsWith(lang) || (lang === 'zh' && /^cmn/.test(l(v))));
    return fit.find(v => l(v) === TAG[lang].toLowerCase()) || fit.find(v => !/hk|yue/.test(l(v))) || fit[0] || null;
  }
  async function playPhone(text, lang, tk, [rate, pitch, vol] = [1, 1, 1], uri = '') {
    if (lang === 'vi') text = sayVi(text);
    if (!synth) throw new FishErr(-4, 'Trình duyệt này không có giọng đọc sẵn.');
    let v = phoneVoice(lang); if (v === undefined) { await new Promise(r => setTimeout(r, 350)); v = phoneVoice(lang); }
    if (tk !== token) return;
    if (uri) v = synth.getVoices().find(x => x.voiceURI === uri) || v;
    if (v === null) throw new FishErr(-5, `Máy chưa có giọng tiếng ${LANGS[lang]}.`);
    await new Promise((r, j) => {
      const u = utter = new SpeechSynthesisUtterance(text); u.lang = TAG[lang]; if (v) u.voice = v; u.rate = rate; u.pitch = pitch; u.volume = vol;
      let started = false; const end = () => { clearTimeout(t1); clearTimeout(t2); stopNow = null; r(); };
      /* Bộ đọc của Android hay nuốt câu gửi ngay sau khi dừng câu trước: đợi một nhịp, chưa kêu thì gửi lại */
      let tries = 0, t1 = 0; const say = () => { if (tk !== token) return end(); tries++; try { synth.resume?.(); } catch {} synth.speak(u); t1 = setTimeout(look, 2200); };
      const look = () => { if (started || synth.speaking) return; hush = true; synth.cancel(); if (tries < 3) { t1 = setTimeout(() => { hush = false; say(); }, 300); return; } hush = false; j(new FishErr(-5, `Máy không đọc được tiếng ${LANGS[lang]}. Mở mục Giọng của máy để tải tiếng này.`)); end(); };
      let hush = false;
      const t2 = setTimeout(end, 9000 + text.length * 400);
      u.onstart = () => { started = true; }; u.onend = end;
      u.onerror = e => { if (hush) return; clearTimeout(t1); clearTimeout(t2); stopNow = null; /interrupted|canceled/.test(e.error) ? r() : j(new FishErr(-5, e.error === 'not-allowed' ? 'Trình duyệt chưa cho phát tiếng. Chạm vào câu thoại để nghe.' : `Máy không đọc được tiếng ${LANGS[lang]}.`)); };
      stopNow = () => { synth.cancel(); end(); }; if (synth.speaking || synth.pending) { hush = true; synth.cancel(); t1 = setTimeout(() => { hush = false; say(); }, 150); } else say();
    });
  }
  // Câu dài thì cắt theo dấu câu để tiếng ra sớm hơn
  function pieces(t, vn) { if (t.length <= (vn ? 900 : 320)) return [t]; const out = []; let cur = ''; for (const s of sentsOf(t)) { if (cur && (cur + s).length > (vn ? 850 : 200)) { out.push(cur); cur = ''; } cur += s; } if (cur) out.push(cur); return out.flatMap(x => x.match(/[\s\S]{1,400}(?=\s|$)|[\s\S]{1,400}/g)).map(x => x.trim()).filter(Boolean); }

  const withCue = (t, cue) => cue ? `[${cue}] ${t}` : t, bare = t => tidy(t.replace(/\[[^\]]*\]/g, ' '));
  // Giọng của máy không diễn được, chỉ nhanh chậm, cao thấp, to nhỏ theo
  const phoneFeel = c => /whisper|softly/.test(c) ? [.9, .97, .7] : /shout|angry/.test(c) ? [1.1, 1.05, 1] : /excited|teasing|surprised|laughing/.test(c) ? [1.07, 1.14, 1] : /sad|crying|weary|tired|trembling|drowsy|begging|pleading|tears|unsteady|breaking/.test(c) ? [.84, .92, .9] : /cold|low, deep/.test(c) ? [.94, .85, 1] : /tender|coaxing|shy|hesitant|sincere/.test(c) ? [.91, 1.04, .9] : [1, 1, 1];
  let why = '';
  const useFish = v => !!(v && v.id && (key || isVN(v.id)));
  const warned = new Set();
  async function speak(text, lang, v, tk, cue = '', st = 0, rest = []) {   // text: có thể kèm sẵn [...]
    if (Q) Q.via = needKey(v) ? 'chưa nối Fish' : '';
    const ps = pieces(text, isVN(v?.id)); for (const p of ps) {
      if (tk !== token) return;
      let fishFail = null;
      if (useFish(v)) {
        let buf = null; try { setState('load'); buf = await fishClip(p, lang, v.id, rush); } catch (e) { fishFail = e; }
        if (tk !== token) return;
        if (buf) { setState('play'); await playBuf(buf, tk, null, 0, null, st, ps.length === 1 ? rest : []); continue; }
        if (fishFail.code !== -2 && fishFail.message) why = fishFail.message; if (Q) Q.via = why.split('.')[0] || 'Fish đang nghỉ';
        if (!Q && fishFail.message && fishFail.code !== -2 && !warned.has(fishFail.code)) { warned.add(fishFail.code); setTimeout(() => warned.delete(fishFail.code), 120000); toast(fishFail.message + ' Tạm dùng giọng của máy.', fishFail.code === 401 || fishFail.code === 402); }
      }
      setState('play'); if (bare(p)) await playPhone(bare(p), lang, tk, phoneFeel(cue));
    }
  }
  // Hàng đợi: cả lượt thoại, đang ở câu nào, đọc tới câu nào. Còn hàng đợi thì thẻ phát còn hiện
  let Q = null, lingerT = 0;
  function halt() { token++; telNow = false; clearTimeout(lingerT); const f = stopNow; stopNow = null; try { f && f(); } catch {} try { synth?.cancel(); } catch {} mark(null); }
  function stop() { halt(); Q = null; wide = false; setState('idle'); }
  // Tạm dừng rồi nghe tiếp từ đầu câu đang dở (giọng của máy trên Android không dừng giữa câu được)
  function pause() { if (!Q) return stop(); halt(); mark(Q.ls[Q.i]); setState('paused'); }
  function toggle() {
    if (state === 'load' || state === 'play') return pause();
    if (state === 'paused' && Q) return playLines(Q.ls, Q.i, Q.end);
    const [ls, i] = linesHere(); if (!ls.length) return toast('Chỗ đang xem chưa có câu thoại nào đọc được. Lướt tới lượt muốn nghe rồi chạm lại.', false, false, true);
    playLines(ls, i);
  }
  function goTo(k) { if (Q && Q.ls[k]) playLines(Q.ls, k, cfg.follow ? Q.ls.length - 1 : k); }
  // Lời dẫn xen giữa càng dài thì nghỉ càng lâu, giống nhịp của cảnh
  function between(a, b) { try { const g = D.createRange(); g.setStart(a.range.endContainer, a.range.endOffset); g.setEnd(b.range.startContainer, b.range.startOffset); return plain(g.toString()).trim().length; } catch { return 999; } }
  const gapOf = (a, b) => 260 + Math.min(1300, between(a, b) * 7);
  /* Các câu gần nhau của cùng một người được tạo trong một lần, để giọng nối hơi từ câu trước sang câu sau.
     Chỉ dẫn có hiệu lực tới khi gặp chỉ dẫn mới nên cách nói giống nhau thì chỉ ghi một lần. */
  function unitOf(ls, i, end) {
    const v = voiceOf(ls[i]), lang = langOf(ls[i], v); let j = i, size = ls[i].text.length; const vn = isVN(v?.id), most = vn ? 30 : 4, room = vn ? 880 : lang === 'vi' ? 420 : 260, far = vn ? 1500 : 170;
    if ((cfg.flow || vn) && useFish(v)) while (j < end && !ls[j + 1].tale && j - i < most && !ls[j + 1].call === !ls[i].call && voiceOf(ls[j + 1]) === v && langOf(ls[j + 1], v) === lang && size + ls[j + 1].text.length + (vn ? 12 * (j + 2 - i) : 0) <= room && between(ls[j], ls[j + 1]) <= far) size += ls[++j].text.length;
    if (j === i) return { i, j, v, lang, text: '' };
    let text = '', last = '', st = 0, said = 0, prevTail = 0; const rest = []; for (let k = i; k <= j; k++) {
      const act = actOf(ls[k], v); if (prevTail) rest.push([said, prevTail]); for (const [a, b] of act.rest || []) rest.push([said + a, b]); prevTail = act.tail || 0; said += act.n || [...ls[k].text].length; st = Math.max(st, act.st || 0); const cue = act.cues.join('|'), same = k > i && cue === last && !SOUND.test(act.cues[0] || '');
      if (k > i) text += act.st > 1 || between(ls[k - 1], ls[k]) > 70 ? ' [long-break] ' : ' [break] '; if (vn && k > i) text += '\n';
      text += same && !act.st ? ls[k].text : (!cue && last ? br(baseOf(v) || 'back to a normal, relaxed tone') + ' ' : '') + act.rich; last = cue;
    }
    return { i, j, v, lang, text, st, rest: rest.map(([a, b]) => [a / said, b]), w: ls.slice(i, j + 1).map(l => [...l.text].length + 3) };
  }
  async function playLines(ls, at = 0, end = ls.length - 1) {
    const was = Q && Q.ls === ls ? Q : null; let old = was?.grp || null; halt(); const tk = token; if (!ls.length) return stop(); if (Date.now() - heard > 6e4) save('heard', heard = Date.now()); Q = { ls, i: at, end, live: was?.live || null, grow: !!was?.grow };
    if (!live && cfg.call && ls[0].turn.isConnected) try { const f = markCalls(ls[0].turn).ls; for (const l of ls) if (f[l.i]?.text === l.text) { l.call = f[l.i].call; l.peer = f[l.i].peer; } } catch {}
    try {
      let spoke = 0;
      for (let i = at; i <= end; i++) {
        if (Q.grow) end = Q.end;
        if (ls[i].tale) {
          const l = ls[i], [how, uri] = teller(l.lang); if (tk !== token) return; Q.i = i; Q.grp = null; Q.via = ''; old = null; mark(l); setState('play');
          // Trong lúc giọng máy kể thì tạo sẵn câu thoại kế tiếp, tới lượt là Char nói ngay
          let k = i + 1; while (k <= end && k < i + 5 && ls[k].tale) k++; if (k <= end && !ls[k].tale && Date.now() > fishRest) { const u = unitOf(ls, k, end); if (useFish(u.v)) fishClip(u.text || pieces(actOf(ls[k], u.v).rich, isVN(u.v.id))[0], u.lang, u.v.id).catch(() => {}); }
          try { await playPhone(l.text, l.lang, tk, how, uri); } catch (e) { if (tk !== token) return; if (e.code !== -5 || /chưa cho phát/.test(e.message)) throw e; if (!warned.has('tale')) { warned.add('tale'); toast(e.message + ' Tạm chỉ đọc thoại.', false, true); } }
          if (tk !== token) return; if (i < end) await new Promise(r => setTimeout(r, ls[i + 1].tale ? 160 : 260)); continue;
        }
        const l = ls[i], v = voiceOf(l), lang = langOf(l, v); if (tk !== token) return;
        Q.i = i; mark(l); setState(useFish(v) ? 'load' : 'play');
        // Nghe tiếp giữa một đoạn đã tạo: phát lại từ đúng câu đó, không gọi Fish lần nữa
        let u = old && i > old.i && i <= old.j && old.j <= end && old.v === v ? old : unitOf(ls, i, end);
        /* Vừa bấm nghe mà cả cụm chưa tạo sẵn: tạo riêng câu đầu để có tiếng ngay, phần sau tạo song song */
        if (i === at && u !== old && u.j > i && useFish(v) && !isVN(v.id)) { const ready = await getClip(keyOf(u.text, lang, v.id)); if (tk !== token) return; if (!ready && !jobs.has(keyOf(u.text, lang, v.id))) u = { i, j: i, v, lang, text: '' }; }
        const nx = u.j < end && !ls[u.j + 1].tale ? ls[u.j + 1] : null; old = null;
        if (nx && Date.now() > fishRest) setTimeout(() => { if (tk !== token) return; const n = unitOf(ls, u.j + 1, end); if (useFish(n.v) && (vkey || !isVN(n.v.id))) fishClip(n.text || pieces(actOf(nx, n.v).rich)[0], n.lang, n.v.id).then(() => { const m = ls[n.j + 1]; if (tk !== token || n.j >= end || !m || m.tale || Date.now() < fishRest) return; const z = unitOf(ls, n.j + 1, end); if (useFish(z.v) && !isVN(z.v.id)) fishClip(z.text || pieces(actOf(m, z.v).rich)[0], z.lang, z.v.id).catch(() => {}); }, () => {}); }, i === at ? 30 : 400);
        let buf = null, heavy = 0; if (u.text) { try { buf = await fishClip(u.text, lang, v.id); } catch {} if (tk !== token) return; }
        if (buf) { Q.grp = u; Q.via = ''; setState('play'); await playBuf(buf, tk, u.w, i - u.i, k => { Q.i = u.i + k; mark(ls[Q.i]); setState('play'); }, u.st, u.rest); i = u.j; heavy = u.st; }
        else { Q.grp = null; const act = actOf(l, v); heavy = act.st || 0; rush = i === at; try { const p = speak(act.rich, lang, v, tk, act.cues.join(', '), heavy, (act.rest || []).map(([a, b]) => [a / (act.n || 1), b])); rush = false; await p; spoke++; } catch (e) { if (tk !== token) return; if (e.code !== -5 || /chưa cho phát/.test(e.message) || !spoke || i >= end) throw e; toast('Máy bỏ lỡ một câu, đọc tiếp câu sau.', false, true); } }
        if (tk !== token) return; if (nx || i < end) await new Promise(r => setTimeout(r, Math.max(ls[i + 1].tale ? 320 : gapOf(ls[i], ls[i + 1]) * (1 + heavy * .45), (actOf(ls[i], v).tail || 0) * 1000)));
        // Đang gọi điện mà AI còn viết: chờ câu kế tiếp hiện ra rồi nói tiếp
        if (tk === token && Q.grow) { let w = 0; while (tk === token && Q.live && i >= Q.end) { if (!w++) { mark(null); setState('load'); } await new Promise(r => setTimeout(r, 150)); } if (tk !== token) return; end = Q.end; }
      }
    } catch (e) { if (tk === token) { toast(e.message || 'Không phát được câu này.', false, e.code === -5); pause(); } return; }
    if (tk === token) { mark(null); setState('done'); linger(); }
  }
  // Đọc xong thì thẻ phát nán lại một lát để còn nghe lại, rồi tự ẩn
  function linger() { clearTimeout(lingerT); lingerT = setTimeout(() => { if (state === 'done') { if (wide || open) linger(); else stop(); } }, 7000); }
  async function retake() {                  // mỗi lần tạo, Fish diễn hơi khác nhau
    if (!Q) return; const { ls, i } = Q, l = ls[i], v = voiceOf(l);
    if (useFish(v)) { if (Date.now() < (isVN(v.id) ? vnRest : fishRest)) return toast((isVN(v.id) ? 'VieNeu' : 'Fish') + ' đang nghỉ một lát, thử lại sau.'); const u = Q.grp; halt(); setState('load'); const tk = token, lang = langOf(l, v); if (u?.text && i >= u.i && i <= u.j) { await dropClip(keyOf(u.text, u.lang, v.id)); if (tk !== token) return; Q.grp = null; return playLines(ls, u.i, u.j); } for (const p of pieces(actOf(l, v).rich, isVN(v.id))) await dropClip(keyOf(p, lang, v.id)); if (tk !== token) return; }
    playLines(ls, i, i);
  }
  async function preview(v) { if (isVN(v.id)) return sample(v, 'vi'); stop(); const tk = token; try { const st = cfg.feel ? v.style || baseOf(v) : ''; await speak(withCue(SAMPLE[v.lang], st), v.lang, v, tk, st); } catch (e) { if (tk === token) toast(e.message, false, e.code === -5); } if (tk === token) setState('idle'); }

  // Nghe thử: ưu tiên đoạn mẫu có sẵn của giọng, không được thì tạo một câu ngắn
  async function sample(a, lang, style) {
    stop(); const tk = token; setState('load');
    try {
      let b = null; if (isVN(a.id)) { try { b = await vnSample(a.id); } catch { if (tk === token) { setState('idle'); toast('Chưa lấy được đoạn mẫu. Mở trang giọng của VieNeu để nghe.'); openFish(linkOf(a.id)); } return; } } if (!style && /^https:\/\//.test(a.audio || '')) { try { b = await get(a.audio, {}, 'arraybuffer'); } catch {} }
      if (tk !== token) return; if (!b) b = await fishClip(withCue(SAMPLE[lang], style), lang, a.id);
      if (tk !== token) return; setState('play'); await playBuf(b, tk);
    } catch (e) { if (tk === token) toast(e.message || 'Không nghe thử được giọng này.', e.code === 401); }
    if (tk === token) setState('idle');
  }

  /* ---------- Gạch chân câu nghe được, không chèn gì vào khung chat ---------- */
  const HL = W.CSS && CSS.highlights && typeof Highlight === 'function';
  let hlAll = null, hlNow = null, hlDim = null, hlGone = null;
  if (HL) { try { hlAll = new Highlight(); hlNow = new Highlight(); CSS.highlights.set('ggdoc-line', hlAll); CSS.highlights.set('ggdoc-now', hlNow); hlDim = new Highlight(); hlDim.priority = 1; hlGone = new Highlight(); hlGone.priority = 2; CSS.highlights.set('ggdoc-gone', hlGone); CSS.highlights.set('ggdoc-cue', hlDim); const s = D.createElement('style'); s.id = 'ggdoc-hl'; D.head.append(s); } catch { hlAll = hlNow = null; } }
  // Màu lấy từ theme đang dùng, ghi hẳn giá trị vì ::highlight không đọc được biến ở trình duyệt cũ
  let hlC = '', hlBase = '';
  /* Vạch đánh dấu câu thoại. Ẩn thì tool vẫn biết câu nào là thoại, chạm vẫn đọc, chỉ không vẽ gì lên chữ */
  const LINE = { off: ['Ẩn', () => ''], dim: ['Mờ', c => `::highlight(ggdoc-line){text-decoration:underline dotted 1px rgba(128,128,128,.35);text-decoration:underline dotted 1px color-mix(in srgb,${c} 32%,transparent)}`], on: ['Rõ', c => `::highlight(ggdoc-line){text-decoration:underline 1px ${c};text-decoration:underline 1px color-mix(in srgb,${c} 62%,transparent)}`] }, lineOf = () => (LINE[cfg.line] ? cfg.line : 'off');
  function hlPaint(c) { const s = D.getElementById('ggdoc-hl'); if (!s || !c || c + lineOf() === hlC) return; hlBase = c; hlC = c + lineOf(); s.textContent = `${LINE[lineOf()][1](c)}::highlight(ggdoc-cue){color:rgba(128,128,128,.6);text-decoration:none}::highlight(ggdoc-gone){color:transparent;text-decoration:none}::highlight(ggdoc-now){background-color:rgba(143,169,200,.28);background-color:color-mix(in srgb,${c} 30%,transparent)}`; }
  const mark = l => { if (!hlNow) return; try { hlNow.clear(); if (l) { let g = l.range; if (g.collapsed && !l.tale && l.turn.isConnected) { const q = linesOf(l.turn)[l.i]; if (q && q.text === l.text) g = l.range = q.range; } hlNow.add(g); } } catch {} };
  // Các lượt của char đang hiện trên màn hình, tính từ trên xuống
  const area = () => { const p = D.querySelector('ms-prompt-box,ms-prompt-input-wrapper'), r = p?.getBoundingClientRect(); return [56, r && r.height && r.top > innerHeight * .4 ? r.top : innerHeight]; };
  const onScreen = () => { const [t, b] = area(); return turns().filter(x => { const r = x.getBoundingClientRect(); return r.height > 0 && r.bottom > t && r.top < b && !isUser(x); }); };
  function veil(turn) {
    if (!hlGone) return; hlGone.clear(); if (!turn || !cfg.hide) return;
    for (const b of blocks(turn, SKIP).slice(-6)) { let m; RX_BR.lastIndex = 0; while ((m = RX_BR.exec(b.str))) if (!rxAny.test(m[1]) && tagCues(m[1]).length && /["“「『«„\]］】]\s*$/.test(b.str.slice(0, m.index))) { try { hlGone.add(rangeOf(b, m.index, m.index + m[0].length)); } catch {} } }
  }
  let lined = [], runNow = false;
  function underline() {
    const vis = onScreen(); if (cfg.hide) vis.forEach(hideCues); if (!hlAll || runNow) return; const ls = vis.flatMap(linesOf);
    if (ls.length === lined.length && ls.every((l, i) => l === lined[i]) && hlAll.size >= Math.min(1, ls.length)) return; lined = ls; hlAll.clear(); hlDim?.clear();
    for (const l of ls) { try { hlAll.add(l.range); l.dims.forEach(d => hlDim?.add(d)); } catch {} }
  }
  // Nút ▶: đọc từ câu thoại đầu tiên đang nhìn thấy cho tới hết lượt đó
  function linesHere() {
    const [t, b] = area(), vis = onScreen();
    if (cfg.tale) for (const x of vis) { const st = storyOf(x), i = st.findIndex(l => [...l.range.getClientRects()].some(r => r.height && r.top >= t - 4 && r.top < b - 8)); if (i >= 0) return [st, i]; }
    for (const x of vis) { const ls = linesOf(x), i = ls.findIndex(l => [...l.range.getClientRects()].some(r => r.height && r.top >= t - 4 && r.bottom <= b + 4)); if (i >= 0) return [ls, i]; }
    for (const x of vis.reverse()) { const ls = linesOf(x); if (ls.length) return [ls, 0]; }
    return [[], 0];
  }
  /* ---------- Đọc cả diễn biến: giọng máy đọc lời kể, nhân vật đọc thoại ---------- */
  const tales0 = new WeakMap(), PAR = /^[\s"”’»:–—-]*([（(][^）)]{1,400}[）)])/;
  function storyOf(turn) {
    const ls = linesOf(turn), bs = cache.get(turn)?.bs?.length ? cache.get(turn).bs : blocks(turn, SKIP), key = turn.textContent.length + '|' + ls.length + cfg.taleTr, c = tales0.get(turn); if (c && c.key === key && c.ls === ls && c.out.every(x => x.node.isConnected)) return c.out;
    const out = []; let after = null;
    const add = (b, a, z) => {
      const raw = b.str.slice(a, z); let p = 0, cur = 0, m; const rx = /[^.!?…。！？]*[.!?…。！？]+["”’»)）*_\]]*\s*|[^.!?…。！？]+$/g, cut = [];
      while ((m = rx.exec(raw))) { if (m.index + m[0].length - p > 230 && cur > p) { cut.push([p, cur]); p = cur; } cur = m.index + m[0].length; } if (raw.length > p) cut.push([p, raw.length]);
      for (const [x, y] of cut) {
        const text = tidy(raw.slice(x, y).replace(RX_BR, (q, t) => tagCues(t).length ? ' ' : q).replace(/[*_`#|~<>\[\]［］【】{}]/g, ' ').replace(/\p{Extended_Pictographic}|\ufe0f/gu, ' ')).replace(/^[\s,.:;!?…)）–—-]+/, ''); if (!/\p{L}{2}/u.test(text)) continue;
        const o = score(text), lang = rxCJK.test(text) || (rxCyr.test(text) && !o.vi) ? '' : o.vi || !(o.en || o.fr) ? 'vi' : o.en >= o.fr ? 'en' : 'fr'; if (!lang) continue;
        out.push({ tale: true, text, lang, turn, node: b.nodes[0].n, before: '', after: '', prev: '', tr: '', dims: [], range: rangeOf(b, a + x, a + y) });
      }
    };
    bs.forEach((b, bi) => {
      if (b.el.closest('table,ms-thought-chunk')) return; let at = 0; const mine = ls.filter(l => l.bi === bi);
      const tr = pos => { const m = after && after.lang !== 'vi' && b.str.slice(pos).match(PAR); if (!m) return pos; const z = pos + m[0].length; if (cfg.taleTr && !after.vp) add(b, z - m[1].length + 1, z - 1); return z; };
      if (after) { at = tr(0); after = null; }
      for (const l of mine) { const a = l.a - l.lead.length; if (a > at) add(b, at, a); out.push(l); after = { lang: l.vp ? 'zh' : langOf(l, null), vp: l.vp }; const z = tr(l.b); if (z > l.b) after = null; at = z; if (b.str.slice(at).trim()) after = null; }
      if (at < b.str.length) add(b, at, b.str.length);
    });
    tales0.set(turn, { key, ls, out }); return out;
  }
  // Theme có sẵn giọng và tốc độ đọc thì dùng theo
  const themeVoice = () => { try { return JSON.parse(localStorage.getItem('lmp:st:voice')) || {}; } catch { return {}; } };
  function teller(lang) { const t = themeVoice(), n = +t.rate || 1, own = t.nar, uri = (own && t.nv?.[lang]) || t.voices?.[lang] || ''; return [[Math.min(2.5, Math.max(.5, n * (own ? 1 + (+t.nr || 0) : 1))), Math.min(1.8, Math.max(.5, (+t.pitch || 1) + (own ? +t.np || 0 : 0))), 1], uri]; }
  function tellTurn(t) { const st = storyOf(t); if (st.length) playLines(st); return st.length; }
  /* Nút loa của theme: theme vẫn lo nút, tool đọc thay để Char có giọng riêng */
  W.addEventListener('click', e => {
    const b = cfg.tts && e.isTrusted && e.target instanceof Element && e.target.closest('.lmp-ttsbtn'), t = b && b.closest('ms-chat-turn'); if (!t || isUser(t)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (Q?.ls[0]?.turn === t && state !== 'done' && Q.ls.some(l => l.tale)) return toggle(); if (!tellTurn(t)) toast('Tin này chưa có chữ để đọc.');
  }, true);
  const lamp = () => { const t = busy() ? Q?.ls[Q.i]?.turn : null; for (const b of D.querySelectorAll('.lmp-ttsbtn.is-reading')) if (b.dataset.ggdoc && !t?.contains(b)) { delete b.dataset.ggdoc; b.classList.remove('is-reading'); } const b = t && t.querySelector('.lmp-ttsbtn'); if (b && !b.dataset.ggdoc) { b.dataset.ggdoc = '1'; b.classList.add('is-reading'); } };

  let moved = 0, hlT = 0;
  D.addEventListener('scroll', () => { moved = 4; clearTimeout(hlT); hlT = setTimeout(underline, 200); }, { capture: true, passive: true });
  // Chạm vào câu thoại để nghe
  D.addEventListener('click', e => {
    if (!e.isTrusted || e.defaultPrevented) return; const el = e.target instanceof Element ? e.target : null;
    if (!el || el.closest('button,a,textarea,input,select,[contenteditable="true"],[role="button"],summary')) return;
    const t = el.closest('ms-chat-turn'); if (!t || isUser(t) || (getSelection() && !getSelection().isCollapsed)) return;
    const ls = linesOf(t), l = ls.find(x => [...x.range.getClientRects()].some(r => e.clientX >= r.left - 3 && e.clientX <= r.right + 3 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4));
    if (!l) return; if (Q && Q.ls[Q.i] === l && state !== 'done') return toggle();
    if (cfg.tale && cfg.follow) { const st = storyOf(t), k = st.indexOf(l); if (k >= 0) return playLines(st, k); }
    playLines(ls, l.i, cfg.follow ? ls.length - 1 : l.i);
  });

  /* ---------- Gọi điện: thoại hiện tới đâu phát tới đó ---------- */
  /* Bạn đang trong mạch nghe thì câu thoại đầu của lượt mới được tạo sẵn ngay khi Char viết xong câu đó */
  let heard = load('heard', 0); const early = new WeakSet();
  function preload(t, writing) {
    if (!cfg.pre || !key || !t || early.has(t) || D.hidden || Date.now() < fishRest || Date.now() - heard > 36e5) return; const l = linesOf(t)[0]; if (!l || (writing && !ready(l, cache.get(t)?.bs || []))) return;
    early.add(t); const v = voiceOf(l); if (!useFish(v) || isVN(v.id)) return; fishClip(pieces(actOf(l, v).rich)[0], langOf(l, v), v.id).catch(() => {});
  }
  let live = null, idle = null;
  const freshFrom = t => idle && idle.t === t && idle.n && t.textContent.startsWith(idle.head) ? idle.n : 0;
  const pickTel = (ls, from) => ls.filter(l => l.i >= from && (cfg.auto || l.call));
  // Câu đã viết trọn (và bản dịch cũng đã xong) thì mới đọc
  function ready(l, bs) {
    const rest = bs[l.bi].str.slice(l.b), nx = bs[l.bi + 1]; if (/[（(][^）)]*$/.test(rest) && !nx) return false;
    if (nx) return !(l.bi + 2 >= bs.length && /^\s*[（(][^）)]*$/.test(nx.str)); return /[）)]/.test(rest) || rest.trim().length > 24;
  }
  function liveTick(t) {
    if (!cfg.call || !t || live?.dead || (cfg.auto && cfg.tale)) return; const from = freshFrom(t), { ls } = markCalls(t), bs = cache.get(t)?.bs || [], use = [];
    for (const l of pickTel(ls, from)) { if (!ready(l, bs)) break; use.push(l); }
    if (!live) { if (!use.some(l => l.call) || (!vkey && use.some(l => isVN(voiceOf(l)?.id)))) return; const me = live = { t }; playLines(use, 0, use.length - 1); if (Q) { Q.live = me; Q.grow = true; Q.end = use.length - 1; } return; }
    if (live.t !== t || !Q || Q.live !== live) { live.dead = true; return; } grow(use);
  }
  function grow(use) { const z = Q.ls[Q.ls.length - 1].i, add = use.filter(l => l.i > z); if (add.length) { Q.ls.push(...add); Q.end = Q.ls.length - 1; setState(state); } }
  function endLive(t) {
    const me = live; live = null; if (!Q || Q.live !== me) return; const { ls } = markCalls(t); if (me.t === t) { grow(pickTel(ls, 0)); for (const l of Q.ls) if (ls[l.i]?.text === l.text) { l.range = ls[l.i].range; l.node = ls[l.i].node; l.tr = ls[l.i].tr; } } Q.live = null; mark(state === 'load' || state === 'play' ? Q.ls[Q.i] : null);
  }
  const callOn = () => { const t = lastModel(); return t ? markCalls(t).st.on : !!(calls[cid]?.on ?? mkOf().all); };

  /* ---------- Theo dõi chat ---------- */
  const lastModel = () => { const ts = turns(); for (let i = ts.length - 1; i >= 0 && i > ts.length - 6; i--) if (!isUser(ts[i]) && shown(ts[i])) return ts[i]; return null; };
  let seenRun = false, sig = '', still = 0, tick = 0, spoken = '';
  function scanTags() {
    let l = [], sys = ''; for (const ta of D.querySelectorAll('ms-system-instructions textarea, ms-system-instructions-panel textarea, textarea[aria-label*="system instructions" i]')) { l = l.concat(parseTags(ta.value)); if (ta.value.length > sys.length) sys = ta.value; }
    const ts = turns(); for (const t of ts.slice(0, 3)) l = l.concat(parseTags(t.textContent)); if (l.length) mergeTags(l);
    // Không thấy mục System instructions thì thử lượt đầu, nếu người dùng dán cả thẻ nhân vật vào đó
    if (!sys && !pers[cid] && ts[0] && isUser(ts[0]) && ts[0].textContent.length > 1200) sys = ts[0].innerText;
    if (sys || sysText) { learnPersona(sys || sysText); learnCall(sys || sysText); }
  }
  let lastRun = 0;
  function route() {
    const n = chatId(); if (n === cid) return; const old = cid; cid = n; const born = old === 'new_chat' && ((firstTurn && firstTurn.isConnected) || Date.now() - lastRun < 180000);
    if (born && chats.new_chat && !chats[n]) { chats[n] = chats.new_chat; delete chats.new_chat; save('chats', chats); }
    else if (!born) { seenRun = false; stop(); sysText = ''; live = idle = force = null; }
    if (born && calls.new_chat && !calls[n]) { calls[n] = calls.new_chat; delete calls.new_chat; save('calls', calls); }
    if (born && dels.new_chat && !dels[n]) { dels[n] = dels.new_chat; delete dels.new_chat; save('dels', dels); }
    if (born && pers.new_chat && !pers[n]) { pers[n] = pers.new_chat; delete pers.new_chat; save('pers', pers); }
    sig = ''; renderSheet();
  }
  function beat() {
    route(); tick++; const ts = turns(); if (!firstTurn || !firstTurn.isConnected) firstTurn = ts[0] || null;
    const run = running(); if (run !== runNow) { runNow = run; lined = []; if (run) { hlAll?.clear(); hlDim?.clear(); } else moved = Math.max(moved, 1); } if (run) { seenRun = true; lastRun = Date.now(); const m = lastModel(); veil(m); liveTick(m); if (m && m !== idle?.t) preload(m, true); } else if (hlGone?.size) veil(null);
    if (!run && (tick % 12 === 1 || (tick % 4 === 1 && D.querySelector('ms-system-instructions textarea,ms-system-instructions-panel textarea,textarea[aria-label*="system instructions" i]')))) scanTags();
    const t = lastModel(), s = t ? t.textContent.length + '|' + t.textContent.slice(-60) + '|' + ts.length : '';
    // Chữ của lượt cũ có thể hiện ra trễ sau khi lướt tới
    if (moved > 0 || tick % 6 === 0) { moved--; if (!run) underline(); }
    if (s !== sig) { sig = s; still = 0; return; }
    if (run || ++still !== 2) return;
    underline(); const from = t ? freshFrom(t) : 0;
    if (t) { idle = { t, head: t.textContent.slice(0, 80), n: linesOf(t).length }; if (cfg.call) { const { st } = markCalls(t); if (!!calls[cid]?.on !== st.on || (st.on && (calls[cid]?.who || '') !== st.who)) putCall({ on: st.on, who: st.who }); } }
    if (!seenRun) return; seenRun = false; preload(t);
    if (live) { endLive(t); spoken = s; return; }
    if (t && from && linesOf(t).length <= from && !cfg.tale) return;   // lượt này không có câu mới
    if (t && cfg.call && spoken !== s) { const { ls } = markCalls(t), use = pickTel(ls, from); if (use.some(l => l.call)) { spoken = s; if (cfg.auto && cfg.tale) tellTurn(t); else playLines(use); return; } }
    if (!t || !cfg.auto || spoken === s) return; spoken = s; if (cfg.tale) { tellTurn(t); return; }
    const ls = linesOf(t); if (ls.length) playLines(ls);
  }
  let beats = 0;
  D.addEventListener('visibilitychange', () => { if (D.hidden) flush(); else { sync(); inbox(); } });
  function inbox() {
    if (D.hidden) return; if (beats++ % 4 === 0 && !draft) sync();
    const nk = load('newkey', null); if (nk) { save('newkey', null); if (Date.now() - nk.t < 36e5) { flush(); draft = null; save('pend', null); view = 'fish'; if (!open) openSheet(true); tryKey(nk.k); } }
    const v = load('inbox', null); if (!v) return; save('inbox', null); if (Date.now() - v.t > 36e5 || !/^[0-9a-f]{32}$/.test(v.id)) return;
    const a = { id: v.id, name: cleanName(v.name), g: GEN[v.g] ? v.g : '' }, vs = voices();
    const pd = load('pend', null); if (!draft && pd && pd.cid === cid && Date.now() - pd.t < 36e5) { draft = pd.draft; if (draft.i >= vs.length) draft.i = -1; view = 'edit'; } save('pend', null);
    if (draft && (view === 'edit' || view === 'lib')) { addAlt(a); view = 'edit'; if (!open) openSheet(true); else renderSheet(); }
    else if (vs.length < 2) { startDraft(vs.length ? 0 : -1); addAlt(a); openSheet(true); }
    else { picked = a; view = 'pick'; openSheet(true); }
  }
  setInterval(beat, 500); setInterval(inbox, 1000);

  /* ---------- Ảnh nhân vật: ảnh tự chọn, không có thì lấy avatar của theme, không có nữa thì chữ cái ---------- */
  const IMG = /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
  const themePic = () => { const e = D.documentElement; if (!/(?:^| )a(?: |$)/.test(e.getAttribute('data-lmp-av') || '')) return ''; const m = e.style.getPropertyValue('--lmp-av-ai').match(/^\s*url\(["']?(.+?)["']?\)\s*$/); return m && IMG.test(m[1]) ? m[1] : ''; };
  let pics = load('pics', {});                // { 'idChat|tên': ảnh }
  const picKey = n => cid + '|' + norm(n);
  function ownPic(ns) { for (const n of ns) if (pics[picKey(n)]) return pics[picKey(n)]; for (const n of ns) { if (n === ALL) continue; const k = Object.keys(pics).find(x => x.endsWith('|' + norm(n))); if (k) return pics[k]; } return ''; }
  // Theme chỉ có một ảnh cho cả chat: chat nhiều nhân vật thì dành cho người có tên ở đầu trang
  function fromTheme(ns) { const p = themePic(); if (!p) return ''; const vs = voices(); return !vs.length || ns[0] === ALL || (vs.length === 1 && vs[0].names.some(a => ns.some(b => norm(a) === norm(b)))) || ns.some(n => n && nameRx(n).test(norm(D.title))) ? p : ''; }
  const picOf = ns => ownPic(ns) || fromTheme(ns);
  function setPic(ns, p) { pics = load('pics', {}); for (const n of ns) delete pics[picKey(n)]; if (p) pics[picKey(ns[0])] = p; else for (const n of ns) for (const k of Object.keys(pics)) if (n !== ALL && k.endsWith('|' + norm(n))) delete pics[k]; const ks = Object.keys(pics); for (const k of ks.slice(0, Math.max(0, ks.length - 80))) delete pics[k]; save('pics', pics); }
  const shrink = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.onload = () => { const w = i.naturalWidth, z = i.naturalHeight, q = Math.min(w, z), c = D.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 192, 192); x.imageSmoothingQuality = 'high'; x.drawImage(i, (w - q) / 2, z > w ? (z - q) * .2 : 0, q, q, 0, 0, 192, 192); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .86)); }; i.src = u; });

  /* ---------- Giao diện ---------- */
  const h = (t, a = {}, ...c) => { const e = D.createElement(t); for (const [k, v] of Object.entries(a)) { if (k[0] === 'o' && k[1] === 'n') e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); } e.append(...c.filter(x => x != null && x !== false)); return e; };
  // Mỗi hình: nét vẽ, sau dấu | là phần tô đặc
  const PATH = { say: 'M16.2 8.8a4.6 4.6 0 0 1 0 6.4M18.9 6.2a8.4 8.4 0 0 1 0 11.6|M8.6 4.6c.6 4.6 2 6.5 5.4 7.4-3.4.9-4.8 2.8-5.4 7.4-.6-4.6-2-6.5-5.4-7.4 3.4-.9 4.8-2.8 5.4-7.4z', play: '|M9 6.2v11.6l9-5.8z', pause: 'M9 7v10M15 7v10', prev: 'M7 7v10|M18 6.8v10.4L9.8 12z', next: 'M17 7v10|M6 6.8v10.4l8.2-5.2z', x: 'M7 7l10 10M17 7L7 17', back: 'M14 6l-6 6 6 6', go: 'M10 6l6 6-6 6', heart: 'M12 19.2S4.8 15 4.8 9.7A3.7 3.7 0 0 1 12 8a3.7 3.7 0 0 1 7.2 1.7C19.2 15 12 19.2 12 19.2z', heartOn: '|M12 19.2S4.8 15 4.8 9.7A3.7 3.7 0 0 1 12 8a3.7 3.7 0 0 1 7.2 1.7C19.2 15 12 19.2 12 19.2z', del: 'M6 7.5h12M10 7.5V5h4v2.5M8 7.5l.8 11h6.4l.8-11', tel: 'M7.2 4.8h2.6l1.3 3.6-1.8 1.4a9.5 9.5 0 0 0 4.9 4.9l1.4-1.8 3.6 1.3v2.6a1.9 1.9 0 0 1-2 1.9A13.2 13.2 0 0 1 5.3 6.8a1.9 1.9 0 0 1 1.9-2z', book: 'M12 7.200C10 5.600 7.500 5 4 5v13c3.500 0 6 .6 8 2.200 2-1.600 4.500-2.200 8-2.200V5c-3.500 0-6 .6-8 2.200zM12 7.200v13', eye: 'M4 4l16 16M9.9 5.7A9.6 9.6 0 0 1 12 5.5c5 0 8 4.6 8.8 6.5a13 13 0 0 1-2.6 3.6M6.2 7.4A13.4 13.4 0 0 0 3.2 12c.8 1.9 3.8 6.5 8.8 6.5a9 9 0 0 0 3.6-.8M10.2 10.3a2.5 2.5 0 0 0 3.5 3.5', cam: 'M4 8h3l2-2.8h6L17 8h3v10.800H4zM12 16.400a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z', redo: 'M18.5 12a6.5 6.5 0 1 1-2-4.7M18.5 4.5v3.4h-3.4', gear: 'M4 8h8.5M17.5 8H20M4 16h2.5M11.5 16H20M15 5.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zM9 13.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z', find: 'M12 5v3M12 16v3M5 12h3M16 12h3M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', up: 'M6 14.5l6-6 6 6', plus: 'M12 5.5v13M5.500 12h13', check: 'M6 12.500l4 4 8-9', search: 'M10.800 5.200a5.600 5.600 0 1 0 0 11.200 5.600 5.600 0 0 0 0-11.200zM15 15l4 4', link: 'M10 14l4-4M8.500 11.500l-2 2a3 3 0 0 0 4.200 4.200l2-2M15.500 12.500l2-2a3 3 0 0 0-4.200-4.200l-2 2', mask: 'M5.500 6.500c4.300 1.500 8.700 1.500 13 0v5.500c0 4.200-3 6.800-6.500 7.500-3.500-.7-6.500-3.300-6.500-7.500zM8.800 10.800h1.800M13.400 10.800h1.800M9.300 14.200c1.700 1.400 3.700 1.400 5.400 0', fish: 'M3.800 12c3-4.600 8.600-5 12.200-1l4.200-3v8L16 13c-3.600 4-9.200 3.600-12.200-1zM8.300 11.300v.2', pen: 'M5 19l1-4 9.500-9.500 3 3L9 18zM13.500 7.500l3 3', phone: 'M8.500 4h7a1.500 1.500 0 0 1 1.500 1.500v13a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 7 18.500v-13A1.500 1.500 0 0 1 8.500 4zM11 17h2', flow: 'M4.500 7h11M4.500 12h7M4.500 17h5|M14.500 12.500v7l5.500-3.500z', chart: 'M6 18.500v-5M12 18.500v-12M18 18.500v-8', auto: 'M12 4.500a7.500 7.500 0 1 0 7.500 7.500M12 8v4.200l2.800 1.800M16 4.500h3.500V8', star: '|M12 3c.8 6 2.8 8.2 9 9-6.2.8-8.2 3-9 9-.8-6-2.8-8.2-9-9 6.2-.8 8.2-3 9-9z' };
  const NS = 'http://www.w3.org/2000/svg';
  const icon = n => { const s = D.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); PATH[n].split('|').forEach((d, i) => { if (!d) return; const p = D.createElementNS(NS, 'path'); p.setAttribute('d', d); if (i) p.setAttribute('class', 'f'); s.append(p); }); return s; };
  const bars = () => h('span', { class: 'eq', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
  /* Có Celestial Post thì mọi màu, font, độ sáng lấy từ biến của theme (đổi preset là đổi theo ngay).
     Không có thì dùng bảng màu đêm / sương riêng. Tên biến ở đây bắt đầu bằng --g- để không đè lên biến của theme. */
  const CSSTXT = `
:host{all:initial}*{box-sizing:border-box;margin:0}
.r{--g-bg:#fbfcfe;--g-soft:#e9eef5;--g-ink:#2b3644;--g-dim:#5c6a7b;--g-line:#cfd9e5;--g-ac:#4d6c90;--g-on:#fff;--g-hi:rgba(255,255,255,.8);--g-sh:70 88 112;--g-ui:system-ui,"Segoe UI",Roboto,sans-serif;--g-tt:"Cormorant Garamond","Playfair Display",Georgia,serif;--g-bad:#a83a2c;font:16px/1.45 var(--g-ui);color:var(--g-ink)}
*{--g-stars:radial-gradient(circle at 47% 26px,var(--g-ac) .8px,transparent 1.4px),radial-gradient(circle at 56% 44px,color-mix(in srgb,var(--g-ac) 60%,transparent) .6px,transparent 1.2px),radial-gradient(circle at 64% 18px,color-mix(in srgb,var(--g-ink) 80%,transparent) 1px,transparent 1.8px),radial-gradient(circle at 71% 38px,var(--g-ac) .7px,transparent 1.3px),radial-gradient(circle at 80% 24px,color-mix(in srgb,var(--g-ac) 55%,transparent) .6px,transparent 1.2px)}
.r.dark{--g-bg:#1b1f25;--g-soft:#2c333c;--g-ink:#d7e0ea;--g-dim:#aab6c3;--g-line:#3a444f;--g-ac:#8fa9c8;--g-on:#141e29;--g-hi:rgba(255,255,255,.1);--g-sh:4 8 14;--g-bad:#ff9c8c}
.r.lm{--g-bg:color-mix(in srgb,var(--sky-deep) 5%,color-mix(in srgb,var(--bg-main) 62%,var(--bg-card)));--g-soft:var(--bg-pale);--g-ink:var(--text-normal);--g-dim:var(--text-muted);--g-line:var(--line);--g-ac:var(--sky-deep);--g-on:var(--on-sky);--g-hi:var(--hi);--g-sh:var(--sh);--g-ui:var(--font-ui);--g-tt:var(--font-display)}
button,input,select{font:inherit;color:inherit}button{cursor:pointer;border:0;padding:0;background:none;-webkit-tap-highlight-color:transparent}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--g-ac);outline-offset:2px}
svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;display:block}.f{fill:currentColor;stroke-width:.8}
.glass{background:linear-gradient(152deg,var(--g-hi),transparent 58%),color-mix(in srgb,var(--g-soft) 58%,transparent);box-shadow:inset 0 1px 1px var(--g-hi),inset 0 0 0 1px color-mix(in srgb,var(--g-ac) 26%,transparent),0 10px 22px -10px rgb(var(--g-sh)/.55),0 2px 5px -1px rgb(var(--g-sh)/.2)}
.orb{position:fixed;z-index:2147483000;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:var(--g-ink);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:transform .18s;will-change:transform}
.orb:before{content:"";position:absolute;inset:0;border-radius:50%;background:color-mix(in srgb,var(--g-bg) 58%,transparent);z-index:-1}.orb:after{content:"";position:absolute;inset:5px;border-radius:50%;border:1px solid color-mix(in srgb,var(--g-ac) 24%,transparent);pointer-events:none}
.orb.hold{transform:scale(.9)}.orb .ring{position:absolute;inset:0;width:46px;height:46px;transform:rotate(-90deg);stroke:var(--g-ac);stroke-width:2;pointer-events:none}.ring circle{transition:stroke-dasharray .35s}
.load .ring{animation:sp 1.1s linear infinite}@keyframes sp{to{transform:rotate(270deg)}}
.eq{display:flex;align-items:center;gap:3px;height:18px}.eq i{width:2.5px;height:16px;border-radius:2px;background:currentColor;transform:scaleY(.35);animation:eq .9s ease-in-out infinite alternate}.eq i:nth-child(2){animation-delay:-.55s}.eq i:nth-child(3){animation-delay:-.25s}@keyframes eq{to{transform:scaleY(1)}}
.card{position:fixed;z-index:2147483000;top:var(--g-top,64px);left:12px;right:12px;margin:auto;max-width:440px;border-radius:26px;overflow:hidden;border:1px solid color-mix(in srgb,var(--g-ac) 30%,transparent);background:linear-gradient(152deg,var(--g-hi),transparent 46%),var(--g-bg);box-shadow:0 18px 36px -18px rgb(var(--g-sh)/.7),0 3px 9px -4px rgb(var(--g-sh)/.3)}.card.new{animation:dn .24s cubic-bezier(.22,1,.36,1)}@keyframes dn{from{opacity:0;transform:translateY(-8px)}}
.line{height:1px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--g-ac) 70%,transparent) 50%,transparent)}
.cr{display:flex;align-items:center;gap:2px;padding:7px 6px 7px 8px}.md{position:relative;width:42px;height:42px;border-radius:50%;flex:none;display:grid;place-items:center;color:var(--g-ink)}
.ct{flex:1;min-width:0;min-height:44px;padding:0 4px 0 10px;text-align:left}.ct b{display:flex;align-items:baseline;font:600 17px/1.25 var(--g-tt);letter-spacing:.01em;white-space:nowrap}.ct em{font-style:normal;min-width:0;overflow:hidden;text-overflow:ellipsis}.ct small{flex:none;font:400 13px var(--g-ui);color:var(--g-dim);margin-left:7px}.ct>span{display:block;font-size:14.5px;color:var(--g-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ib{width:40px;height:44px;display:grid;place-items:center;border-radius:14px;color:var(--g-ink);flex:none}.ib:active{background:color-mix(in srgb,var(--g-ac) 18%,transparent)}.ib:disabled,.pc button:disabled{opacity:.3}
.hair{height:2px;background:color-mix(in srgb,var(--g-line) 60%,transparent)}.hair i{display:block;height:100%;background:var(--g-ac);transition:width .3s}
.pn{display:flex;align-items:center;padding:8px 6px 0 18px}.pn div{flex:1;min-width:0}.pn b{display:block;font:600 21px/1.2 var(--g-tt);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pn small{display:block;font-size:13.5px;color:var(--g-dim)}
.px{padding:8px 18px 4px;max-height:38vh;overflow:auto;scrollbar-width:thin}.px p{font-size:19px;line-height:1.55;overflow-wrap:anywhere}.px p+p{font-size:15px;line-height:1.5;color:var(--g-dim);margin-top:5px}
.dots{display:flex;gap:3px;padding:0 18px}.dots button{flex:1;min-width:0;height:30px;display:grid;align-items:center}.dots button:before{content:"";height:4px;border-radius:2px;background:var(--g-line)}.dots .was:before{background:color-mix(in srgb,var(--g-ac) 55%,var(--g-line))}.dots .now:before{background:var(--g-ac);height:6px;border-radius:3px}.card .hair.in{margin:14px 18px 12px;height:4px;border-radius:2px;overflow:hidden}
.pc{display:flex;align-items:center;justify-content:space-between;padding:0 12px 14px}.pc button{width:58px;height:52px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:12.5px;color:var(--g-ink)}.pc button:active{background:color-mix(in srgb,var(--g-ac) 18%,transparent)}.pc small{font-size:12.5px;color:var(--g-dim);white-space:nowrap}.pc .skip svg{width:25px;height:25px}.pc .go{width:62px;height:62px;border-radius:50%;background:var(--g-ac);color:var(--g-on);box-shadow:0 12px 22px -12px var(--g-ac),inset 0 1px 1px rgb(255 255 255/.3)}.pc .go:active{background:var(--g-ac);transform:scale(.95)}.pc .go svg{width:29px;height:29px;stroke-width:2}
.back{position:fixed;inset:0;z-index:2147483001;background:rgb(6 10 16/.5);animation:fd .2s}@keyframes fd{from{opacity:0}}
.sheet{position:fixed;z-index:2147483002;left:0;right:0;bottom:0;max-height:86vh;max-height:86dvh;overflow:auto;overscroll-behavior:contain;background:var(--g-bg);border-radius:28px 28px 0 0;border-top:1px solid color-mix(in srgb,var(--g-ac) 34%,transparent);padding:0 18px calc(22px + env(safe-area-inset-bottom));scrollbar-width:thin}.sheet.new{animation:up .28s cubic-bezier(.22,1,.36,1)}@keyframes up{from{transform:translateY(24px);opacity:0}}
@media(min-width:700px){.sheet{left:auto;right:20px;bottom:20px;width:410px;border-radius:28px;border:1px solid color-mix(in srgb,var(--g-ac) 34%,transparent);max-height:82vh}}
.top{position:sticky;top:0;z-index:2;margin:0 -18px 16px;padding:12px 10px 0 18px;background:var(--g-stars),var(--g-bg)}.hd{display:flex;align-items:center;gap:9px;padding-bottom:8px}.hd>svg{color:var(--g-ac);width:16px;height:16px;flex:none}.hd .ib:first-child{margin-left:-10px}h2{flex:1;min-width:0;font:600 25px/1.2 var(--g-tt);letter-spacing:.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}h3{font:600 19px/1.3 var(--g-tt);margin-bottom:4px}
.top .line{margin:0 0 0 -8px}.tabs{display:flex;padding-right:8px}.tabs button{flex:1;min-height:44px;color:var(--g-dim);position:relative}.tabs [aria-selected=true]{color:var(--g-ink);font-weight:600}.tabs [aria-selected=true]:after{content:"";position:absolute;left:12%;right:12%;bottom:0;height:2px;background:linear-gradient(90deg,transparent,var(--g-ac),transparent)}
.c{border-radius:20px;padding:14px;margin-top:12px;background:color-mix(in srgb,var(--g-soft) 42%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--g-line) 80%,transparent)}.c.l{padding:4px 14px}.c .chips{margin:6px -14px 0;padding:2px 14px 6px}
.row{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:52px;padding:7px 0;width:100%;text-align:left}.row+.row,.v+.v{background:linear-gradient(90deg,transparent,var(--g-line),transparent) top/100% 1px no-repeat}
.sw{width:44px;height:25px;border-radius:13px;background:var(--g-line);position:relative;flex:none;transition:background .18s}.sw:after{content:"";position:absolute;width:19px;height:19px;border-radius:50%;background:#fff;top:3px;left:3px;box-shadow:0 1px 3px rgb(0 0 0/.3);transition:transform .18s}[aria-checked=true] .sw{background:var(--g-ac)}[aria-checked=true] .sw:after{transform:translateX(19px)}
.dim{color:var(--g-dim);font-size:14.5px}.b{min-height:46px;padding:0 16px;border-radius:999px;font-weight:600;background:color-mix(in srgb,var(--g-soft) 72%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--g-ac) 32%,transparent)}.b.p{background:var(--g-ac);color:var(--g-on);box-shadow:0 10px 20px -12px var(--g-ac)}.b.w{width:100%}.t{color:color-mix(in srgb,var(--g-ac) 72%,var(--g-ink));font-weight:600;min-height:42px;padding:0 4px;text-align:left}
.g{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}.g .b{flex:1 1 130px}
.v{display:flex;align-items:center;gap:4px;padding:8px 0}.v .i{flex:1;min-width:0;text-align:left;min-height:44px;padding-left:8px}.v b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.md svg,.md .eq{transition:opacity .15s}.md .nm{font:600 20px/1 var(--g-tt)}.md .pl{position:absolute;right:-3px;bottom:-3px;width:18px;height:18px;border-radius:50%;background:var(--g-ac);color:var(--g-on);display:grid;place-items:center}.pl svg{width:13px;height:13px}.md .pic{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover}.md.pix>svg{position:relative;color:#fff;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}.md.pix:after{content:"";position:absolute;inset:0;border-radius:50%;background:rgba(18,24,32,.36)}.md.pix>svg{z-index:1}.ph0{display:grid;justify-items:center;gap:4px;margin:2px 0 14px}.ph0 .md{width:84px;height:84px}.ph0 .nm{font-size:36px}.ph0 .pl{width:30px;height:30px;right:-2px;bottom:-2px}.ph0 .pl svg{width:18px;height:18px}
input,select{width:100%;min-height:48px;border:1px solid var(--g-line);border-radius:16px;background-color:color-mix(in srgb,var(--g-soft) 38%,var(--g-bg));padding:0 14px;font-size:16px}input::placeholder{color:var(--g-dim);opacity:.8}select{appearance:none;-webkit-appearance:none;padding-right:40px;background-image:linear-gradient(45deg,transparent 50%,var(--g-ac) 50%),linear-gradient(-45deg,transparent 50%,var(--g-ac) 50%);background-size:6px 6px;background-position:calc(100% - 22px) 55%,calc(100% - 16px) 55%;background-repeat:no-repeat}option{background:var(--g-bg);color:var(--g-ink)}label{display:block;font-size:14.5px;color:var(--g-dim);margin:14px 0 5px}
.ta{width:100%;font:14px/1.45 ui-monospace,monospace;margin-top:10px;padding:10px 12px;border-radius:16px;border:1px solid var(--g-line);background:transparent;color:inherit}
.seg{display:flex;gap:4px;padding:4px;border-radius:999px;background:color-mix(in srgb,var(--g-soft) 48%,transparent);box-shadow:inset 0 0 0 1px var(--g-line)}.seg button{flex:1;min-height:40px;border-radius:999px;color:var(--g-dim)}.seg.six{display:grid;grid-template-columns:repeat(3,1fr);border-radius:24px}.seg [aria-pressed=true]{background:var(--g-ac);color:var(--g-on);font-weight:600}

.hero{display:flex;align-items:center;gap:14px;width:100%;padding:14px 16px;border-radius:24px;text-align:left;color:var(--g-ink);background:linear-gradient(120deg,color-mix(in srgb,var(--g-ac) 30%,transparent),color-mix(in srgb,var(--g-ac) 9%,transparent));box-shadow:inset 0 1px 1px var(--g-hi),inset 0 0 0 1px color-mix(in srgb,var(--g-ac) 36%,transparent)}.hero:active{transform:scale(.985)}.hero .go{width:50px;height:50px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--g-ac);color:var(--g-on);box-shadow:0 10px 20px -10px var(--g-ac)}.hero .go svg{width:25px;height:25px}.hero b{display:block;font:600 20px/1.25 var(--g-tt)}
.sec{display:flex;align-items:center;justify-content:space-between;margin:22px 2px 8px;min-height:34px}.sec h3{margin:0}.sec .t{display:flex;align-items:center;gap:5px;min-height:44px;margin:-5px 0}.sec .t svg{width:18px;height:18px}
.list{border-radius:22px;padding:2px 14px;background:color-mix(in srgb,var(--g-soft) 42%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--g-line) 80%,transparent)}.list+.list{margin-top:12px}.list>*+*{background:linear-gradient(90deg,transparent,var(--g-line),transparent) top/100% 1px no-repeat}
.nv{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:8px 0;text-align:left}.nv .ic{width:34px;height:34px;border-radius:12px;flex:none;display:grid;place-items:center;color:color-mix(in srgb,var(--g-ac) 76%,var(--g-ink));background:color-mix(in srgb,var(--g-ac) 15%,transparent)}.nv .tx{flex:1;min-width:0}.nv .tx b{font-weight:500}.nv .va{color:var(--g-dim);font-size:14.5px;flex:none;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nv>svg{color:var(--g-dim);width:18px;height:18px;flex:none}.nv.op>svg{transform:rotate(90deg)}
.nv .dim,.v .dim{display:block;font-size:13.5px;line-height:1.4}.v .i{min-height:48px;padding-left:12px}.v .i .dim{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v .i .dim.d{white-space:normal}.v>svg{color:var(--g-dim);width:18px;height:18px;flex:none}.v .nm.no{color:var(--g-dim)}
.list .v.on{padding-bottom:4px}.act{display:flex;gap:4px;padding:0 0 8px 50px}.act button{min-height:40px;padding:0 12px;border-radius:999px;display:flex;align-items:center;gap:6px;font-size:14px;color:var(--g-ink)}.act svg{width:17px;height:17px;color:var(--g-ac)}.list>.act{background:none}
.add{display:flex;gap:8px;margin-top:10px}.add button{flex:1;min-width:0;min-height:66px;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:14px;font-weight:500;background:color-mix(in srgb,var(--g-soft) 60%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--g-ac) 26%,transparent)}.add svg{color:var(--g-ac)}.add .p{background:var(--g-ac);color:var(--g-on);box-shadow:0 10px 20px -12px var(--g-ac)}.add .p svg{color:inherit}
.seg.one button{min-width:0;padding:0;font-size:14.5px}.seg.sm{flex:none;padding:3px}.seg.sm button{min-height:38px;padding:0 13px;font-size:14.5px}.fil{display:flex;align-items:center;gap:8px;margin:10px -18px 0 0}.fil .chips{margin:0;padding:2px 18px 2px 0;flex:1;min-width:0}.srch{position:relative}.srch svg{position:absolute;left:15px;top:14px;color:var(--g-dim);pointer-events:none}.srch input{padding-left:43px;border-radius:999px}
.note{font-size:14px;color:var(--g-dim);margin:14px 4px 0;line-height:1.5}.bad{color:var(--g-bad)}.empty{padding:16px 4px 14px;text-align:center}.empty .b{margin-top:12px}.hd+.line+.tabs{margin-left:-8px}
.top.sub{background:var(--g-bg)}.add .p.p{background:color-mix(in srgb,var(--g-ac) 26%,transparent);color:var(--g-ink);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--g-ac) 55%,transparent)}.add .p.p svg{color:var(--g-ac)}
.chips.wr{margin:8px 0 0;padding:0;flex-wrap:wrap}.hb{color:var(--g-dim)}.hb.yes{color:var(--g-ac)}.chips{display:flex;gap:6px;overflow-x:auto;margin:10px -18px 0;padding:2px 18px 6px;scrollbar-width:none}.chips button{flex:none;min-height:38px;padding:0 14px;border-radius:999px;font-size:14.5px;color:var(--g-dim);box-shadow:inset 0 0 0 1px var(--g-line)}.chips [aria-pressed=true]{background:var(--g-ac);color:var(--g-on);box-shadow:none}
.big{font:600 30px/1.2 var(--g-tt)}.dayr{display:grid;grid-template-columns:46px 1fr 62px 52px;gap:8px;align-items:center;min-height:32px;font-size:14.5px;font-variant-numeric:tabular-nums}.list .dayr{background:none}.tr{height:8px;border-radius:4px;background:color-mix(in srgb,var(--g-line) 60%,transparent)}.tr i{display:block;height:100%;border-radius:4px;background:var(--g-ac)}.dayr span:nth-child(3){text-align:right}.fl{color:var(--g-bad);font-size:13px}
.via{display:flex;align-items:center;gap:10px;font-size:13.5px;line-height:1.35;color:var(--g-dim);padding:0 14px 8px}.via span{flex:1}.via button{flex:none;min-height:36px;padding:0 12px;border-radius:999px;font-weight:600;background:var(--g-ac);color:var(--g-on)}
.v.on b{color:var(--g-ac)}.v .d{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.b.s{min-height:40px;padding:0 14px;font-size:14.5px;flex:none}.b:disabled{opacity:.55}.ck{width:22px;height:22px;border-radius:50%;border:1.5px solid var(--g-dim);flex:none;margin:0 4px}.on .ck{border:7px solid var(--g-ac)}
.err{color:var(--g-bad);font-size:14.5px;margin-top:8px}.foot{position:sticky;bottom:calc(-22px - env(safe-area-inset-bottom));margin:14px -18px calc(-22px - env(safe-area-inset-bottom));padding:12px 18px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(transparent,var(--g-bg) 18%)}
.toast{position:fixed;z-index:2147483003;left:0;right:0;margin:auto;top:var(--g-top,64px);width:max-content;max-width:min(92vw,420px);background:var(--g-bg);color:var(--g-ink);border:1px solid color-mix(in srgb,var(--g-ac) 46%,transparent);border-radius:20px;padding:10px 16px;font-size:15px;display:flex;gap:12px;align-items:center;box-shadow:0 18px 36px -16px rgb(var(--g-sh)/.75);animation:dn .24s}.q .toast{top:calc(var(--g-top,64px) + var(--g-ct,60px) + 8px)}.toast button{font-weight:700;min-height:40px;white-space:nowrap;color:var(--g-ac)}
@media(max-width:350px){.cr .ib{width:34px}.pc{padding-left:6px;padding-right:6px}.pc button{width:50px}.sheet{padding-left:14px;padding-right:14px}.top{margin-left:-14px;margin-right:-14px}.act button{white-space:nowrap;padding:0 8px}.fil{margin-right:-14px}.nv{gap:10px}.add button{font-size:13px}}
[hidden]{display:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
  const host = h('div', { id: HOST_ID }), sh = host.attachShadow({ mode: 'open' }), st = D.createElement('style'); st.textContent = CSSTXT;
  const root = h('div', { class: 'r' });
  const orb = h('button', { class: 'orb glass' }), card = h('div', { class: 'card', role: 'group', 'aria-label': 'Đang đọc thoại', hidden: true });
  const layer = h('div'), toastBox = h('div', { 'aria-live': 'polite' });
  root.append(card, orb, layer, toastBox); sh.append(st, root); (D.body || D.documentElement).append(host);
  for (const ev of ['keydown', 'keyup', 'keypress', 'paste']) host.addEventListener(ev, e => { if (e.key === 'Escape' && open) closeSheet(); e.stopPropagation(); });

  let state = 'idle', wide = false, hearBtn = null, cardKey = '';
  const busy = () => state === 'load' || state === 'play';
  function ringOf(p) { const s = D.createElementNS(NS, 'svg'), c = D.createElementNS(NS, 'circle'); s.setAttribute('viewBox', '0 0 46 46'); s.setAttribute('class', 'ring'); for (const [k, v] of Object.entries({ cx: 23, cy: 23, r: 21.8, pathLength: 100, 'stroke-dasharray': p + ' 100' })) c.setAttribute(k, v); s.append(c); return s; }
  function setState(s) {
    state = s; lamp(); orb.className = 'orb glass ' + s;
    orb.replaceChildren(...[s === 'load' ? ringOf(28) : Q ? ringOf(Math.round((Q.i + (s === 'done' ? 1 : .5)) / Q.ls.length * 100)) : null, s === 'play' ? bars() : icon(s === 'paused' ? 'play' : s === 'load' ? 'pause' : 'say')].filter(Boolean));
    orb.setAttribute('aria-label', busy() ? 'Tạm dừng đọc' : s === 'paused' ? 'Nghe tiếp' : 'Nghe từ đoạn đang xem. Giữ để mở cài đặt');
    if (hearBtn) { const p = hearBtn.querySelector('.pl'); if (p) p.replaceChildren(icon(busy() && !Q ? 'pause' : 'play')); if (!busy()) hearBtn = null; }
    drawCard();
  }
  const langTag = l => LANGS[langOf(l, voiceOf(l))];
  const viaLine = v => Q.via && v?.id ? h('div', { class: 'via' }, h('span', {}, 'Giọng của máy, vì ' + (/^(?:Fish|VieNeu)/.test(Q.via) ? Q.via : Q.via[0].toLowerCase() + Q.via.slice(1)) + '.'), isVN(v.id) ? h('button', { onclick: () => { view = 'vn'; openSheet(true); } }, 'Xem lượt') : (!key || /khóa Fish|số dư/i.test(Q.via)) && h('button', { onclick: () => { view = 'fish'; openSheet(true); } }, key ? 'Sửa khóa' : 'Nối Fish')) : null;
  // Thu gọn: chỉ nghe, dừng, câu sau. Chạm vào chữ thì mở to: cả câu, bản dịch, tua, diễn lại
  function drawCard() {
    root.classList.toggle('q', !!Q && !open); orb.hidden = !!Q && !open && wide; card.hidden = !Q || open; if (card.hidden) { cardKey = ''; return; }
    const { ls, i } = Q, l = ls[i], n = ls.length, v = voiceOf(l), k = [state, i, wide, l.text, v?.names[0], Q.via, n, l.call].join('|'); if (k === cardKey) return; const fresh = !cardKey; if (fresh) placeTop(); cardKey = k;
    const pic = v && !wide ? picOf(v.names) : '', lit = busy(), who = l.tale ? 'Lời kể' : v ? v.names[0] : 'Giọng của máy', act = () => state === 'done' ? goTo(Q.i) : toggle(), say = lit ? 'Tạm dừng' : state === 'done' ? 'Nghe lại câu này' : 'Nghe tiếp', pct = `width:${Math.round((i + (state === 'done' ? 1 : .5)) / n * 100)}%`;
    const flip = () => { wide = !wide; drawCard(); card.querySelector(wide ? '.pn .ib' : '.ct')?.focus({ preventScroll: true }); }, x = h('button', { class: 'ib', 'aria-label': 'Đóng trình đọc', onclick: stop }, icon('x'));
    card.className = 'card' + (fresh ? ' new' : '');
    if (!wide) card.replaceChildren(...[h('div', { class: 'cr' },
      h('button', { class: 'md glass' + (pic ? ' pix' : ''), 'aria-label': say, onclick: act }, pic && h('img', { class: 'pic', src: pic, alt: '' }), icon(lit ? 'pause' : 'play')),
      h('button', { class: 'ct', 'aria-expanded': 'false', 'aria-label': 'Mở to. ' + l.text, onclick: flip }, h('b', {}, h('em', {}, who), h('small', {}, `${l.call ? 'gọi điện ' : ''}${i + 1}/${n}`)), h('span', {}, l.text)),
      h('button', { class: 'ib', 'aria-label': 'Câu sau', disabled: i >= n - 1, onclick: () => goTo(Q.i + 1) }, icon('next')), x), viaLine(v), h('div', { class: 'hair' }, h('i', { style: pct }))].filter(Boolean));
    else card.replaceChildren(...[h('div', { class: 'pn' }, h('div', {}, h('b', {}, who), h('small', {}, `Tiếng ${langTag(l)}, câu ${i + 1}/${n}`)),
        h('button', { class: 'ib', 'aria-label': 'Thu gọn', onclick: flip }, icon('up')), h('button', { class: 'ib', 'aria-label': 'Cài đặt', onclick: () => openSheet() }, icon('gear')), x),
      h('div', { class: 'px' }, h('p', { lang: TAG[langOf(l, v)] }, l.text), l.tr && !rxAny.test(l.tr) && h('p', {}, tidy(l.tr))), viaLine(v),
      n > 1 && n <= 20 ? h('div', { class: 'dots' }, ...ls.map((_, q) => h('button', { class: q === i ? 'now' : q < i ? 'was' : '', 'aria-label': 'Tới câu ' + (q + 1), onclick: () => goTo(q) }))) : h('div', { class: 'hair in' }, h('i', { style: pct })),
      h('div', { class: 'pc' },
        h('button', { onclick: retake }, icon('redo'), h('small', {}, useFish(v) ? 'Diễn lại' : 'Đọc lại')),
        h('button', { class: 'skip', 'aria-label': 'Câu trước', disabled: !i, onclick: () => goTo(Q.i - 1) }, icon('prev')),
        h('button', { class: 'go', 'aria-label': say, onclick: act }, icon(lit ? 'pause' : 'play')),
        h('button', { class: 'skip', 'aria-label': 'Câu sau', disabled: i >= n - 1, onclick: () => goTo(Q.i + 1) }, icon('next')),
        h('button', { onclick: () => { const e = l.node.parentElement; if (e?.isConnected) { wide = false; drawCard(); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } else toast('Câu này không còn trên màn hình.'); } }, icon('find'), h('small', {}, 'Tới câu')))].filter(Boolean));
    root.style.setProperty('--g-ct', (card.offsetHeight || 60) + 'px');
  }
  const lmOn = () => D.documentElement.hasAttribute('data-lmp-theme');
  function theme() {
    const de = D.documentElement, lm = lmOn(), c = getComputedStyle(D.body).backgroundColor.match(/[\d.]+/g)?.map(Number) || [];
    const dark = lm ? de.getAttribute('data-lmp-mode') === 'dark' : c.length >= 3 && c[3] !== 0 ? (c[0] * .3 + c[1] * .59 + c[2] * .11) < 128 : D.body.classList.contains('dark-theme') || matchMedia('(prefers-color-scheme:dark)').matches;
    root.classList.toggle('dark', dark); root.classList.toggle('lm', lm && !!getComputedStyle(de).getPropertyValue('--bg-card').trim());
    hlPaint((lm && getComputedStyle(de).getPropertyValue('--sky-deep').trim()) || (dark ? '#8fa9c8' : '#4d6c90'));
  }
  // Theme đổi sáng tối hoặc đổi preset thì đổi theo ngay
  let themeT = 0; new MutationObserver(() => { clearTimeout(themeT); themeT = setTimeout(theme, 120); }).observe(D.documentElement, { attributes: true, attributeFilter: ['data-lmp-theme', 'data-lmp-mode', 'style'] });
  function placeTop() { const r = D.querySelector('[data-lmp-hdr],ms-toolbar,.page-header')?.getBoundingClientRect(); root.style.setProperty('--g-top', (r && r.height && r.bottom > 20 && r.bottom < innerHeight * .4 ? Math.round(r.bottom) + 8 : 64) + 'px'); }
  function place() { const y = Math.max(60, Math.min(innerHeight - 110, cfg.y * innerHeight)); orb.style.top = y + 'px'; orb.style.left = cfg.side === 'left' ? '8px' : 'auto'; orb.style.right = cfg.side === 'left' ? 'auto' : '8px'; placeTop(); }
  function dodge() {
    if (cfg.moved || open || drag) return; const y0 = cfg.y;
    const hit = () => { const p = orb.getBoundingClientRect(); for (const y of [p.top - 6, p.top + p.height / 2, p.bottom + 6]) for (const x of [p.left + 4, p.left + p.width / 2]) for (const e of D.elementsFromPoint(x, y)) { if (e === host || e === D.body) continue; for (let q = e; q && q !== D.body; q = q.parentElement) if (getComputedStyle(q).position === 'fixed') { const z = q.getBoundingClientRect(); if (z.width < 120 && z.height < 160) return true; break; } } return false; };
    for (let i = 0; i < 9 && hit(); i++) { cfg.y += .06; if (cfg.y > .68) cfg.y = .12; place(); }
    if (hit()) { cfg.y = y0; place(); }
  }
  // Nút tròn: chạm để nghe hoặc tạm dừng, giữ để mở cài đặt, kéo để dời chỗ
  let drag = null, dragged = false, holdT = 0;
  const unhold = () => { clearTimeout(holdT); orb.classList.remove('hold'); };
  orb.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, r: orb.getBoundingClientRect(), id: e.pointerId }; dragged = false; orb.classList.add('hold'); clearTimeout(holdT); holdT = setTimeout(() => { if (!drag || dragged) return; drag = null; dragged = true; unhold(); try { navigator.vibrate?.(12); } catch {} openSheet(); }, 480); });
  W.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!dragged && Math.hypot(dx, dy) < 8) return; dragged = true; unhold(); orb.style.right = 'auto'; orb.style.left = drag.r.left + dx + 'px'; orb.style.top = drag.r.top + dy + 'px'; });
  const drop = e => { unhold(); if (!drag || e.pointerId !== drag.id) { setTimeout(() => { dragged = false; }, 50); return; } drag = null; if (!dragged) return; const r = orb.getBoundingClientRect(); cfg.side = r.left + r.width / 2 < innerWidth / 2 ? 'left' : 'right'; cfg.y = r.top / innerHeight; cfg.moved = true; saveCfg(); place(); setTimeout(() => { dragged = false; }, 50); };
  W.addEventListener('pointerup', drop); W.addEventListener('pointercancel', drop); W.addEventListener('resize', place);
  orb.addEventListener('contextmenu', e => e.preventDefault());
  orb.addEventListener('click', () => { if (dragged) return; if (!cfg.tip) { cfg.tip = true; saveCfg(); if (!voices().length) return openSheet(); } toggle(); });

  let tt = 0;
  function toast(m, toKey, toVoice, toSet) {
    clearTimeout(tt); const b = toKey ? h('button', { onclick: () => { toastBox.replaceChildren(); view = 'fish'; openSheet(true); } }, key ? 'Sửa khóa' : 'Nối Fish') : toVoice ? h('button', { onclick: () => { toastBox.replaceChildren(); view = 'phone'; openSheet(true); } }, 'Cách cài') : toSet ? h('button', { onclick: () => openSheet() }, 'Cài đặt') : null;
    root.style.setProperty('--g-ct', (card.offsetHeight || 60) + 'px');
    toastBox.replaceChildren(h('div', { class: 'toast' }, h('span', {}, m), b)); tt = setTimeout(() => toastBox.replaceChildren(), b ? 9000 : 4500);
  }

  let picked = null, lib = null; const asked = new Set();
  const startDraft = i => { const v = voices()[i]; draft = v ? { i, names: v.names.join(' / '), lang: v.lang, id: v.id, alts: altsOf(v).map(a => ({ ...a })), gone: v.gone || [], style: v.base ?? v.style ?? '', note: v.note || '' } : { i: -1, names: '', lang: voices()[0]?.lang || 'zh', id: '', alts: [], gone: [], style: '', note: '' }; draft.g = draft.alts.find(a => a.id === draft.id)?.g || draft.alts.find(a => a.g)?.g || cfg.g || 'm'; formErr = ''; view = 'edit'; learnGen(); };
  const addAlt = a => { const x = draft.alts.find(y => y.id === a.id); if (x) { if (a.name) x.name = a.name; if (a.g) x.g = a.g; } else { draft.alts.push({ id: a.id, name: a.name, ...(a.g ? { g: a.g } : {}) }); if (draft.alts.length > 12) draft.alts.shift(); } draft.gone = draft.gone.filter(g => g !== a.id); draft.id = a.id; if (a.g) draft.g = a.g; else learnGen(); touch(true); };
  // Giọng dán link chưa biết nam hay nữ: hỏi Fish một lần
  async function learnGen() { const d = draft; if (!key || !d) return; let ch = 0; for (const a of d.alts.filter(x => !x.g && !isVN(x.id) && !asked.has(x.id)).slice(0, 8)) { asked.add(a.id); try { const x = await get('https://api.fish.audio/model/' + a.id, { Authorization: 'Bearer ' + key }, 'json'), g = genOf(x.tags); if (!a.name) a.name = cleanName(x.title); if (g) a.g = g; if (g && d.id === a.id) d.g = g; ch++; } catch {} } if (ch && draft === d) touch(true); if (ch && draft === d && view === 'edit' && !/^(?:INPUT|SELECT)$/.test(sh.activeElement?.tagName || '')) renderSheet(); }
  const favBtn = (a, lang, after) => h('button', { class: 'ib hb' + (isFav(a.id) ? ' yes' : ''), 'aria-pressed': String(isFav(a.id)), 'aria-label': 'Yêu thích ' + (a.name || 'giọng này'), onclick: () => { flipFav(a, lang); after(); } }, icon(isFav(a.id) ? 'heartOn' : 'heart'));
  const setGen = g => { draft.g = cfg.g = g; saveCfg(); };
  const sayPersona = p => p ? [...p.t.map(k => TYPE[k][0].toLowerCase()), ...p.tex.map(x => ({ 'low, deep voice': 'giọng trầm', 'hoarse, husky voice': 'giọng khàn', 'clear, bright voice': 'giọng trong', 'soft, light voice': 'giọng mềm', 'speaking slowly': 'nói chậm', 'speaking fast': 'nói nhanh' })[x])].join('; ') : '';
  const draftPersona = () => { const p = personaOf({ names: draft.names.split('/').map(tidy).filter(Boolean), base: draft.style, style: draft.style }); return draft.style ? '' : p ? 'Tool đọc từ prompt: ' + sayPersona(p) + '.' : pers[cid] ? 'Prompt không nói rõ tính cách người này. Bạn có thể tự chọn.' : 'Mở mục System instructions một lần để tool đọc tính cách.'; };
  const styleNow = () => cleanStyle([...new Set([draft.style, describe(draft.note)].filter(Boolean).join(', ').split(', '))].filter(Boolean).join(', '));
  const noteHint = () => { const d = describe(draft.note); return !draft.note.trim() ? 'Dùng khi lời dẫn không nói rõ cảm xúc.' : d ? 'Tool hiểu là: ' + d : 'Tool chưa hiểu chữ này, thử từ khác.'; };
  // Lưu ngay khi đã chọn giọng, không đợi bấm nút
  function commit() {
    const d = draft; if (!d) return null; let ns = d.names.split('/').map(x => tidy(x).replace(/[|\[\]]/g, '')).filter(Boolean).slice(0, 5);
    if (d.i < 0 && !d.alts.length && !ns.length) return null;
    if (!ns.length) { const free = (pers[cid]?.names || []).filter(q => !voices().some(v => v.names.some(a => q.some(b => norm(a) === norm(b))))); ns = free.length === 1 && !voices().length ? free[0].slice() : [ALL]; d.names = ns.join(' / '); }
    const v = { names: ns, lang: d.lang, id: d.id, alts: d.alts.map(a => ({ ...a })), gone: d.gone.slice(-20), style: styleNow(), base: d.style, note: tidy(d.note), src: 'me' }, x = voices().slice();
    // Ảnh đi theo nhân vật, kể cả khi đổi tên
    if (d.pic !== undefined) setPic(ns, d.pic); else if (x[d.i] && !ns.some(n => x[d.i].names.includes(n))) { const p = x[d.i].names.map(n => pics[picKey(n)]).find(Boolean); if (p) setPic(ns, p); }
    if (d.i >= 0 && x[d.i]) x[d.i] = v; else x.push(v); setVoices(x); if (dels[cid]) setDel(ns, false); d.i = voices().findIndex(o => o.names.some(a => norm(a) === norm(ns[0]))); d.dirty = false; d.saw = 1; return v;
  }
  const touch = now => { if (!draft) return; draft.dirty = true; if (now) commit(); };
  const flush = () => (draft && draft.dirty ? commit() : null);
  const needKey = v => v && v.id && !isVN(v.id) && !key;
  const saidSaved = v => { if (v) toast(needKey(v) ? `Đã lưu giọng cho ${v.names[0]}. Nối Fish thì mới nghe được giọng này.` : `Đã lưu giọng cho ${v.names[0]}.`, needKey(v)); };
  const openFish = u => { if (draft && (view === 'edit' || view === 'lib')) { flush(); save('pend', { cid, draft, t: Date.now() }); } W.open(u, '_blank', 'noopener'); };
  let open = false, view = 'home', draft = null, keyErr = '', keyBusy = false, keyInput = false, formErr = '';
  function openSheet(keep) { theme(); card.className = 'card'; if (!draft) sync(); toastBox.replaceChildren(); open = true; if (!keep) view = 'home'; keyErr = ''; scanTags(); renderSheet(); drawCard(); layer.querySelector('.hd button')?.focus({ preventScroll: true }); }
  function closeSheet() { const v = view === 'edit' || view === 'lib' ? flush() || (draft?.i >= 0 && draft.saw !== undefined && voices()[draft.i]) : null; if (view === 'edit' || view === 'lib') { draft = null; view = 'home'; } open = false; layer.replaceChildren(); if (!Q && busy()) stop(); drawCard(); if (v) saidSaved(v); }
  const UP = { lib: 'edit', use: 'fish' };
  function goBack() { if (view === 'edit') { const v = flush() || (draft?.saw !== undefined && draft.i >= 0 && voices()[draft.i]); draft = null; view = 'home'; renderSheet(); if (v) saidSaved(v); return; } if (view === 'lib') stop(); view = UP[view] || 'home'; renderSheet(); }
  const go = v => { view = v; renderSheet(); };
  const head = (t, back, tabs) => h('div', { class: 'top' + (back ? ' sub' : '') }, h('div', { class: 'hd' }, back ? h('button', { class: 'ib', 'aria-label': 'Quay lại', onclick: goBack }, icon('back')) : icon('star'), h('h2', {}, t), h('button', { class: 'ib', 'aria-label': 'Đóng', onclick: closeSheet }, icon('x'))), h('div', { class: 'line' }), tabs);
  const sec = (t, ic, label, f) => h('div', { class: 'sec' }, h('h3', {}, t), f && h('button', { class: 't', onclick: f }, icon(ic), label));
  const list = (...x) => h('div', { class: 'list' }, ...x);
  const nav = (ic, t, d, va, f) => h('button', { class: 'nv', onclick: f }, h('span', { class: 'ic' }, icon(ic)), h('span', { class: 'tx' }, h('b', {}, t), d && h('span', { class: 'dim' }, d)), va && h('span', { class: 'va' }, va), icon('go'));
  // Nút nghe thử hình tròn: chữ đầu của tên, bấm lần nữa để dừng
  const face = (name, pic, no) => pic ? h('img', { class: 'pic', src: pic, alt: '' }) : h('span', { class: 'nm' + (no ? ' no' : '') }, [...(name || '✦').trim()][0]?.toUpperCase() || '✦');
  const hear = (name, label, f, pic) => h('button', { class: 'md glass', 'aria-label': label, onclick: e => { const b = e.currentTarget; if (hearBtn === b && busy()) return stop(); f(); if (busy()) { hearBtn = b; setState(state); } } }, face(name, pic), h('span', { class: 'pl' }, icon('play')));
  const sw = (ic, t, d, on, f) => h('button', { class: 'nv', role: 'switch', 'aria-checked': String(on), onclick: () => { f(); saveCfg(); renderSheet(); } }, h('span', { class: 'ic' }, icon(ic)), h('span', { class: 'tx' }, h('b', {}, t), d && h('span', { class: 'dim' }, d)), h('span', { class: 'sw' }));
  function renderSheet() {
    if (!open) return; const old = layer.querySelector('.sheet'), vk = view, y = old?.dataset.v === vk ? old.scrollTop : 0; hearBtn = null;
    const s = h('div', { class: 'sheet' + (old ? '' : ' new'), role: 'dialog', 'aria-label': 'Đọc Thoại', 'data-v': vk }, ...(view === 'edit' ? editView() : view === 'lib' ? libView() : view === 'pick' ? pickView() : view === 'phone' ? phoneView() : view === 'use' ? useView() : view === 'act' ? actView() : view === 'tel' ? telView() : view === 'tale' ? taleView() : view === 'vn' ? vnView() : view === 'fish' ? fishView() : view === 'dir' ? dirView() : homeView()));
    layer.replaceChildren(h('div', { class: 'back', onclick: closeSheet }), s); s.scrollTop = y;
  }
  const DIRECTOR = `# DIỄN GIỌNG (áp dụng cho câu thoại tiếng Trung, Nhật, Hàn, Anh, Nga, Pháp, Việt)
Trước mỗi câu thoại, xác định cảm xúc bề mặt, cảm xúc thật bên dưới và chỗ tâm lý đổi chiều. Rồi ghi chỉ dẫn trong [...] bằng tiếng Việt, đặt BÊN TRONG dấu ngoặc của câu thoại, ngay trước chữ chịu ảnh hưởng.
- Đầu câu: một chỉ dẫn hơi thở hoặc cảm xúc. Giữa câu: chỉ thêm khi cảm xúc thật sự đổi. Tối đa 3 chỉ dẫn mỗi câu, câu ngắn chỉ 1.
- Câu bình thường thì không ghi gì. Không ghép hai cảm xúc chọi nhau trong cùng một ngoặc.
- Nhịp: [ngắt nhẹ 0.3s] [dừng 1.5s] [nói nhanh, dồn dập] [chậm rãi, nhấn từng chữ] [nhỏ dần, buông lơi cuối câu]
- Hơi thở: [thở dài mệt mỏi] [thở hắt ra bằng mũi] [hít vào một hơi sâu] [hít gấp, giật mình] [nuốt nước bọt] [hắng giọng] [hụt hơi, nói đứt quãng]
- Ngượng: [cười gượng] [ngập ngừng, lắp bắp] [khựng lại, sượng trân] [nói lí nhí]
- Giận, lạnh: [gằn giọng, hạ thấp tông] [kìm nén, giọng căng cứng] [quát, giận dữ] [cười khẩy, mỉa mai] [giọng phẳng lỳ, vô cảm]
- Buồn: [run giọng, kìm nước mắt] [nghẹn ngào, tắc tiếng] [giọng rỗng, khàn đặc] [cười chua chát] [thì thầm mong manh]
- Vui, thân: [vừa cười vừa nói] [ấm áp, gần gũi] [tinh nghịch, trêu chọc] [phấn khích, vút cao giọng]
- Sợ, nghi: [thì thầm dồn dập, thở gấp] [run rẩy, lạc tông] [nghi hoặc, dò xét]
- Cảnh khóc, níu kéo: chẻ thoại thành từng mẩu 2 đến 5 chữ, mỗi mẩu một cặp ngoặc kép, kết bằng "……".
- Lời thoại viết như người thật nói: dùng … khi chần chừ, —— khi tự ngắt lời, thỉnh thoảng có từ đệm đúng thứ tiếng đó (嗯、那个 / えっと、あの / 음, 저기 / um, I mean / ну, э-э / euh, enfin / ờm, thì, này).
- Mọi câu thoại đều đặt trong dấu ngoặc kép "...", bản dịch tiếng Việt để ngoài, trong (...).
- Nhân vật nói tiếng Việt thì ghi [...] ngay trong câu thoại tiếng Việt và không kèm bản dịch: "[thở hắt ra bằng mũi] Ừ, đi đi. [nhỏ dần, buông lơi cuối câu] …Nhớ mặc ấm."
- Không ghi [...] trong lời dẫn và bản dịch tiếng Việt.
Ví dụ: "[hít vào một hơi sâu] 我没事…… [run giọng, kìm nước mắt] 你走吧。"`;
  const copyBtn = (label, text, cls) => h('button', { class: cls, onclick: async e => { const b = e.currentTarget, t = text(); try { await navigator.clipboard.writeText(t); b.textContent = 'Đã chép'; } catch { b.parentNode.after(h('textarea', { rows: 8, readonly: true, class: 'ta' }, t)); } } }, label);
  const deepRules = () => { const p = voices().map(v => `- ${v.names[0]}: tiếng ${LANGS[v.lang]}${[STYLES[v.base ?? v.style] && (v.base ?? v.style) ? STYLES[v.base ?? v.style].toLowerCase() : '', v.note].filter(Boolean).map(x => ', ' + x).join('')}.`).join('\n'); return DEEP.replace('{{GIONG}}', p ? 'Giọng đã định sẵn:\n' + p + '\n' : ''); };
  const DEEP = `# ĐẠO DIỄN GIỌNG NÓI
Áp dụng cho mọi câu thoại tiếng Trung, Nhật, Hàn, Anh, Nga, Pháp, Việt. Câu thoại đặt trong dấu ngoặc kép "...".
- Nhân vật NƯỚC NGOÀI: câu thoại trong "..." viết bằng tiếng mẹ đẻ của nhân vật; bản dịch tiếng Việt đặt ở dòng ngay dưới, trong ngoặc đơn (...). Nếu đầu vào chỉ có thoại tiếng Việt, tự chuyển thành thoại tiếng mẹ đẻ đúng tính cách rồi đặt bản tiếng Việt trong (...).
- Nhân vật NGƯỜI VIỆT (hoặc cảnh thuần Việt): giữ NGUYÊN 100% tiếng Việt trong "...", KHÔNG chuyển sang ngoại ngữ, KHÔNG thêm bản dịch (...) bên dưới. Ghi chỉ dẫn giọng thẳng bên trong "..." và viết chuẩn văn nói tiếng Việt để máy đọc trực tiếp thành tiếng luôn.
- Ngoại lệ: nhân vật nước ngoài đang cố nói tiếng Việt trong bối cảnh truyện -> giữ tiếng Việt trong "...", không cần (...), có thể thêm nhịp ngập ngừng nhẹ đúng ngữ cảnh.
- Mục tiêu tối thượng: câu thoại sẽ được máy đọc thành tiếng, nên viết để NGHE chứ không phải để đọc bằng mắt. Người nghe phải có cảm giác đang nghe lén một người thật ngoài đời, không phải diễn viên đọc kịch bản.

## 1. Nghĩ thầm trước mỗi câu thoại (không viết ra)
1. Nhân vật MUỐN gì từ người đối diện ngay lúc này, và đang GIẤU điều gì? Giọng sẽ vô tình để lộ ở đúng chữ nào?
2. Cơ thể đang ở trạng thái nào: mệt rã rời, lạnh run, hơi say, ngái ngủ, vừa chạy, vừa khóc, đau họng, đang kìm nước mắt? Cơ thể quyết định nhịp thở và độ dày giọng.
3. Khoảng cách vật lý: sát tai, ngồi cạnh trong phòng kín, đối diện quán ăn, qua điện thoại, hay gọi vọng từ xa? Càng gần càng nhỏ, chậm và nhiều hơi.
4. Câu này có chạm vào vết thương tâm lý (trigger) không? Nếu có, giọng phải đổi nhịp: khựng lại, nhanh vụt lên để lảng tránh, hoặc đột ngột phẳng xuống để phòng thủ.
5. Người nghe là ai với họ: người yêu, kẻ thù, cấp trên, bạn thân, người cũ, hay đang tự nói với chính mình?
6. Đuôi câu này nên RƠI XUỐNG (chốt, lạnh, mệt), BỎ LỬNG (ngập ngừng, tiếc, chưa muốn dứt) hay NHƯỚN LÊN (dò xét, trêu, thách thức)?
Luôn nhớ: nhân vật đang NGHĨ RA từng chữ ngay lúc mở miệng, không phải đang đọc lại câu văn đã soạn sẵn.

## 2. Chân dung giọng & Tính cách giọng
{{GIONG}}(Các nhân vật khác tự xác định quốc tịch/ngôn ngữ từ hồ sơ hệ thống; nếu là người Việt thì mặc định giữ giọng Việt và đọc trực tiếp.)

Từ hồ sơ mỗi nhân vật, cố định 4 trục giọng suốt cả truyện:
1. Tông & độ dày nền: trầm dày / ấm vừa / khàn nhẹ / trong sáng / mỏng nhiều hơi / đanh sắc.
2. Nhịp nói & độ dài câu quen thuộc: ngắn cụt, thong thả khoan thai, hay dồn dập liến thoắng.
3. Thói quen miệng: từ đệm ưa dùng, cách cười (cười mũi, cười khẩy, cười bật tiếng hay chỉ cong giọng), cách gọi tên đối phương.
4. Phản xạ riêng khi vỡ phòng tuyến: ĐỪNG để mọi nhân vật buồn, giận, ngượng giống nhau. Người nóng tính có thể càng giận càng hạ giọng nhỏ lạnh; người hay cười có thể bật cười khi đau nhất; người ít nói vỡ ra bằng khoảng lặng; người tự tin nhất lại nói lắp đúng một chữ khi rung động thật.

Chọn hoặc pha 1 đến 2 hình mẫu giọng sau để định hình phản xạ:
- Trầm lặng, từng trải: ít nói, dừng trước câu quan trọng, không vội giải thích, dư âm nặng.
- Miệng cứng lòng mềm (tsundere / phòng vệ): câu cụt, hay gắt nhẹ hoặc tặc lưỡi khi được quan tâm, nhưng chữ cuối lỡ mềm đi.
- Ấm áp, chữa lành: chậm vừa, âm ngực tròn, hay cười bằng hơi mũi, giữ khoảng lặng an toàn không giục giã.
- Quyền lực, lạnh lùng kiểm soát: đều nhịp, hạ tông cuối câu khẳng định, gần như không dùng từ đệm, dùng sự im lặng để tạo áp lực.
- Mềm mỏng nguy hiểm (thao túng): êm ái, lễ phép đến rợn người, cười khẽ một nhịp trước khi tung câu sắc nhất.
- Chiếm hữu, áp sát: giọng trầm gần mic, chậm rãi có lực nén, nhấn nhẹ vào tên hoặc từ khẳng định chủ quyền, càng ghen càng thấp giọng.
- Cợt nhả, che giấu tổn thương: ngoài mặt đùa cợt, nhịp lơi bất cần, hễ bị hỏi trúng tim đen là cười gượng bẻ lái ngay.
- Lười biếng, bất cần: buông đuôi câu, kéo nhẹ nguyên âm cuối, hay thở nhẹ hoặc tặc lưỡi, ít lên gân.
- Nhút nhát, tự ti, sợ làm phiền: âm lượng nhỏ dần cuối câu, nhiều từ đệm, câu kể đôi khi nhướn nhẹ cuối câu như đang xin phép.
- Nhiệt huyết, bộc trực: nhanh, có độ nảy, hay tự cắt câu để nhảy sang ý mới, cảm xúc hiện thẳng ra độ lớn giọng.
- Cục súc, thẳng ruột ngựa: nhả chữ gọn mạnh, không vòng vo, giọng hơi gắt bề mặt nhưng không có ý mỉa mai sâu cay.
- Mộng mơ, u hoài, nghệ sĩ: giàu hơi, nhịp lơi, kéo nhẹ chữ gợi cảm giác, giọng xa xăm như đang nói với khoảng không.
- Cao ngạo, sang chảnh: tách rõ từng tiếng, nhịp thong thả có phần trịch thượng, ít bị cuốn theo tốc độ của đối phương.
- Tinh ranh, hay trêu chọc: cao độ lên xuống linh hoạt, dừng nửa nhịp ngay trước cú thả thính hoặc cà khịa.
- Dịu dàng nhưng xa cách (lịch sự giữ khoảng): mềm mại, chuẩn mực, không gắt nhưng luôn thiếu hơi ấm thân mật, nghe xong thấy một bức tường vô hình.
- Cưng chiều, bao dung: hạ thấp nhẹ, hơi cong giọng như đang mỉm cười, nhả chữ chậm khi dỗ dành hoặc gọi biệt danh.
- Ngây thơ, trong sáng: cao độ sáng, biên độ cảm xúc rõ, ngạc nhiên chân thật, dễ vấp nhẹ khi bối rối.
- Già dặn, minh triết: tiết kiệm hơi, nghỉ tự nhiên giữa cụm dài, giọng đầm và có độ chấp nhận bình thản.
- Kiệt sức, tê dại (burnout): phẳng, thiếu lực bật phụ âm, trả lời chậm hơn nửa nhịp vì đầu óc đang trễ.
- Lo âu, cảnh giác thường trực: hơi thở nông, lúc nói quá nhanh để thanh minh, lúc khựng chết giữa chừng.
- Tự ái, cố chấp gồng mình: giọng dễ vồng lên cộc lốc, cố nhấn mạnh "tôi ổn" nhưng hơi thở lại hụt.
- Điên ngầm, mất kiểm soát nhẹ: nhịp bất ổn, chuyển đột ngột từ thì thầm rất dịu sang cười khẩy hoặc gằn thấp không báo trước.

## 3. Cách ghi chỉ dẫn
- Ghi trong [...] bằng tiếng Việt, 2 đến 6 từ, BÊN TRONG dấu ngoặc kép "..." của câu thoại, ngay trước chữ chịu ảnh hưởng.
- Chỉ ghi thứ TAI NGHE ĐƯỢC: hơi thở, độ lớn, cao độ, tốc độ, độ rung, chất giọng, cảm xúc phát ra âm thanh. TUYỆT ĐỐI không ghi ánh mắt, nét mặt, cử chỉ tay chân hay suy nghĩ bên trong.
- Câu ngắn: 0 hoặc 1 chỉ dẫn. Câu dài: tối đa 3. Khoảng 1/3 số câu để trống hoàn toàn cho giọng thở tự nhiên, tránh kịch quá đà.
- Được thêm "hơi" để giảm mức độ, "cực kỳ" để tăng. Luôn ưu tiên bản kìm nén: [hơi run giọng] hay [giọng hơi khàn] thường thật hơn [khóc nức nở, nấc nhẹ].
- Không ghép hai cảm xúc chọi nhau vào cùng một ngoặc trừ các nhãn hai lớp có sẵn trong bảng. Muốn đổi cảm xúc giữa câu thì tách hai ngoặc đặt ở hai vị trí khác nhau.
- Không lạm dụng cùng một chỉ dẫn lặp đi lặp lại trong hai câu liên tiếp.

## 4. Bảng chỉ dẫn (dùng đúng chữ trong bảng thì máy hiểu chuẩn nhất)
- Nhịp nghỉ, có số giây thật: [ngắt nhẹ 0.3s] [ngắt nhịp 0.4s] [nghỉ suy tư 0.8s] [dừng 1s] [khựng sượng 1.2s] [lặng sâu 2s] [im lặng 3s] [dư âm cuối câu 1.5s]
- Màu khoảng lặng: [im lặng nín thở] [im lặng lạnh ngắt] [im lặng nặng trĩu] [im lặng ấm, bình yên] [im lặng chấp nhận] [im lặng lơ đãng] [im lặng chờ đợi]
- Tốc độ & Ngữ điệu: [tăng tốc dồn dập] [chậm đều nặng nhọc] [chậm dần về cuối câu] [nhanh rồi phanh gấp] [đều đều máy móc có chủ đích] [đứt nhịp từng cụm ngắn] [kéo dài giọng] [nhấn] [nhấn chậm từng chữ] [nhỏ dần, buông lơi] [hạ tông cuối câu] [nhướn nhẹ cuối câu] [bỏ lửng cuối câu] [lướt nhanh cho qua] [luyến nhẹ, mềm giọng]
- Hơi thở: [hít vào sâu, nén lại] [hít gấp] [hít gấp, ngắn] [hít nhẹ qua kẽ răng] [thở ra nhẹ, xoa dịu] [thở dài mệt mỏi] [thở dài rất khẽ, gần như vô thanh] [thở hắt ra bằng mũi] [thở run, không đều] [thở dốc] [hụt hơi, nói đứt quãng] [thở phào nhẹ nhõm] [bật hơi cười khẽ qua mũi]
- Cổ họng, miệng & Tiếng cười: [nuốt nước bọt, chột dạ] [hắng giọng nhỏ] [tặc lưỡi nhẹ] [chép miệng bất lực] [nghẹn ở cổ, ngắt chữ] [khẽ cười] [cười trầm ấm] [cười bật thành tiếng] [tiếng cười tắt đột ngột] [cười nhạt, không có hơi ấm] [cười khẩy, khinh nhẹ] [ngáp nhẹ] [sụt sịt] [nức nở]
- Lỗi của người thật: [vấp chữ nhẹ rồi lướt qua] [nói lắp âm đầu] [giọng hơi gãy] [lạc tông nhẹ] [nuốt mất âm cuối] [tự ngắt ngang câu] [đổi ý giữa chừng]
- Chất giọng, khoảng cách & Cơ thể: [tỉnh bơ] [nói nhỏ] [nói nhỏ, kìm nén] [rất nhỏ, gần như hơi thở] [nói sát mic, thân mật gần gũi] [che miệng] [nói vọng từ xa] [giọng khàn nhẹ, mới ngủ dậy] [giọng khàn đặc, vỡ tiếng] [giọng nhiều hơi, mềm nhòe] [giọng rỗng, khô khốc, vô hồn] [giọng nghẹt, vùi mặt] [ngái ngủ, lơ mơ] [hơi say, lơi nhịp] [run vì lạnh] [mệt rã rời, thiếu hơi]
- Lắng đọng & Hoài niệm: [lắng đọng, sâu thẳm] [trầm ấm, man mác buồn] [hoài niệm, giọng xa xăm] [thanh thản, buông bỏ nhẹ tênh] [chấp nhận đầy xót xa] [bâng khuâng, ngập ngừng] [đêm khuya, thủ thỉ với chính mình] [dịu lại sau cơn bão] [chiêm nghiệm, chậm và thấm]
- Buồn, đau & Tổn thương: [tủi thân, nhỏ lại] [hụt hẫng, tụt tông] [run giọng, sắp vỡ òa] [nghẹn ngào, tắc nghẽn] [nghẹn ngào, tắc tiếng] [khóc nức nở, nấc nhẹ] [cười chua chát, tự giễu] [tuyệt vọng lặng lẽ] [xót xa, thương cảm] [ân hận, day dứt] [van nài mong manh] [thì thầm mong manh] [bất lực, buông tay] [cô độc, lọt thỏm]
- Giận, lạnh & Uy áp: [bực dọc, cáu gắt nhẹ] [tức giận kìm nén, gằn thấp] [nghiến răng, giọng siết chặt] [bùng nổ, phẫn nộ tột độ] [phẫn uất vì bất công] [lạnh lùng, đóng băng] [phẳng lỳ, hết hy vọng] [khinh bỉ ngầm] [mỉa mai, châm chọc sắc] [nhại giọng châm biếm] [đe dọa êm ái] [cảnh cáo trầm thấp] [tuyệt giao, dứt khoát]
- Ngượng, sượng & Phòng thủ: [sượng trân, đóng băng] [cười gượng, chữa cháy] [cao giọng giả tạo] [lúng túng, luống cuống] [ngập ngừng, e dè] [chột dạ, lảng tránh] [nói lí nhí, xấu hổ] [ngượng ngùng dễ thương] [tự ái, quay ngoắt] [nói dối vụng về] [gồng bình tĩnh]
- Vui, ấm, dịu dàng & Cưng chiều: [cười mỉm bằng giọng] [vui nhẹ, an nhiên] [hào hứng, rạng rỡ] [vỡ òa hạnh phúc] [dịu dàng, vỗ về] [ân cần, chở che] [cưng chiều, xuống giọng] [dỗ dành mềm mỏng] [thân mật, thủ thỉ gần tai] [trìu mến, nâng niu] [tự hào lặng lẽ] [nhẹ nhõm, trút gánh] [làm nũng] [hờn dỗi] [xuống nước, cầu hòa]
- Trêu chọc, cuốn hút & Chiếm hữu: [tinh nghịch, lém lỉnh] [cà khịa thân quen] [cười nửa miệng, ẩn ý] [tự tin bình thản] [thả thính] [trầm thấp, áp sát] [ghen ngầm, sắc lạnh] [chiếm hữu, không cho lui] [kiêu kỳ, sang chảnh] [bướng bỉnh, ngang ngạnh] [kìm nén rung động]
- Sợ, lo âu & Nghi ngờ: [bất an âm ỉ] [thì thầm hoảng sợ] [run rẩy, lạc giọng] [hoảng loạn, thở dốc] [dè chừng, cảnh giác] [nghi ngờ, dò xét] [giật mình thảng thốt] [lạnh gáy, kinh hoàng]
- Sững sờ & Vỡ lẽ: [ngơ ngác, chưa kịp tải] [sửng sốt, không tin nổi] [bàng hoàng, sụp đổ] [vỡ lẽ, chợt hiểu ra] [ấm lòng bất ngờ]
- Hai lớp ngược nhau (thật nhất, nên dành cho câu đắt giá): [vừa cười nhẹ vừa xót xa] [mắng gay gắt nhưng ẩn lo lắng] [lạnh lùng nhưng giọng hơi run] [tỏ ra vô tư để giấu ghen tuông] [chúc phúc nhưng nén cay đắng] [dịu dàng nhưng dứt khoát từ chối] [giận dữ trộn bất lực] [đau lòng nhưng cố bình thản] [căm ghét pha chút tiếc nuối] [trêu chọc nhưng ẩn nghiêm túc] [cười xòa nhưng đang tự ái] [cằn nhằn nhưng đang cưng chiều] [thở phào nhưng còn ám ảnh]

## 5. Kỹ thuật ngữ điệu & Viết lời thoại như người thật
### A. Nguyên tắc chung tạo ngữ điệu sống động
- Xen kẽ nhịp câu dài và câu cụt để tránh giọng đọc bị đều đều như trả bài. Một câu 3 chữ đặt ngay sau một câu dài tạo sức nặng cực lớn.
- Tách cụm thở tự nhiên bằng dấu phẩy \`,\` đúng chỗ người thật lấy hơi, KHÔNG viết câu dài ngoằng không có dấu ngắt.
- Điều khiển giai điệu bằng dấu câu:
  + \`…\` khi chần chừ, nghẹn lại, kéo dài suy nghĩ hoặc để âm tan dần.
  + \`—\` (hoặc \`——\` trong tiếng Trung) khi tự cắt ngang lời mình, bị chen ngang hoặc bẻ ngoặt ý đột ngột.
  + \`.\` để hạ giọng chốt dứt khoát. \`?\` để nhướn nhẹ cuối câu hỏi/dò xét. \`?!\` khi sửng sốt, chất vấn. Dấu \`!\` dùng rất hiếm để tránh máy đọc bị gào giả.
- Không để nhân vật gọi tên cảm xúc của mình ("tôi rất buồn", "anh giận em lắm"). Hãy để họ nói sang chuyện khác, quan tâm vụng về hoặc hỏi lệch ý — rồi để giọng tố cáo.
- Nói dở, bỏ lửng, lặp một từ, tự sửa lời ngay giữa câu khi bối rối hoặc xúc động.
- Viết luôn âm thanh sinh lý ngắn thành chữ ngay sau chỉ dẫn để máy phát âm thật hơn:
  + Trung: 哈哈、呵、唉、嗯、啧
  + Nhật: ふふ、はぁ、あっ、ちっ
  + Hàn: 하하、하아、어、쯧
  + Anh: haha, ugh, hmm, tsk, huh
  + Nga: ха-ха, эх, хм, тсс
  + Pháp: ha ha, pff, hein, bah
  + Việt: ha ha, hì, hừ, chậc, haiz, ừm, ờm, hửm, ơ kìa

### B. Tối ưu ngữ điệu TIẾNG VIỆT (khi nhân vật là người Việt — đọc trực tiếp)
- Viết sạch để máy đọc mượt 100%: dùng đúng chính tả tự nhiên, TUYỆT ĐỐI không dùng teencode, viết tắt (\`ko\`, \`đc\`, \`k\`, \`j\`, \`zậy\`), ký tự lạ hay kéo chữ quá đà (\`đâuuuuu\` dễ làm máy đọc lỗi; tối đa kéo nhẹ hoặc dùng dấu \`…\` như \`thôi…\`, \`ừm…\`).
- Dùng tiểu từ tình thái cuối câu như "nốt nhạc" điều khiển cảm xúc tiếng Việt:
  + Mềm mại, thân mật, dỗ dành: \`nhé\`, \`nha\`, \`à\`, \`nhỉ\`, \`thôi\`, \`nào\`, \`đấy\`, \`nghen\`, \`hen\` ("Ngủ đi nhé.", "Lạnh lắm đấy.", "Ăn chút gì đi nào.").
  + Lạnh, gắt, xa cách, dứt khoát: BỎ HẲN tiểu từ cuối câu, dùng câu cụt và kết bằng dấu chấm ("Ngủ đi.", "Không cần.", "Tôi biết rồi.").
  + Hờn dỗi, nũng, vòi vĩnh: \`cơ\`, \`mà\`, \`đâu\`, \`chứ\`, \`kia kìa\` ("Không chịu đâu…", "Em đã bảo rồi mà.").
  + Châm biếm, nghi ngờ, ghen ngầm: \`cơ đấy\`, \`chứ gì\`, \`à\`, \`thế cơ à\`, \`nhỉ\` ("Thân nhau thế cơ à.", "Vui quá nhỉ.").
- Đổi đại từ xưng hô là một cú chuyển cảm xúc cực mạnh: từ \`anh – em\` tụt xuống \`tôi – cô/cậu\` là đang tổn thương hoặc đóng cửa; gọi thẳng tên hoặc biệt danh giữa câu lạnh là lúc lớp mặt nạ vừa nứt.
- Giữ nhất quán MỘT sắc thái vùng miền cho mỗi nhân vật Việt (không trộn lẫn lung tung):
  + Giọng Bắc đời thường: \`đấy, thế à, nhé, chả, chẳng, cơ, làm gì mà, đâu có\`.
  + Giọng Nam đời thường: \`đó, vậy hả, nha, ha, đâu có, mắc công, làm gì đâu, nghen\` (vẫn giữ chính tả chuẩn dễ đọc cho TTS, tránh viết phương ngữ méo chữ khó phát âm).
  + Giọng trung tính thành thị: mượt, gọn, ít phương ngữ đặc thù, tập trung vào nhịp nghỉ và tiểu từ.
- Tận dụng từ đệm tự nhiên đầu câu để làm mềm nhịp vào giọng: \`Ừ…\`, \`Ờm…\`, \`Thì…\`, \`Này,\`, \`Ơ kìa,\`, \`Khoan đã,\`, \`Nói thật nhé,\`, \`Thôi được rồi…\`.

### C. Tối ưu ngữ điệu cho 6 ngoại ngữ (người bản xứ nói thật, không dịch từng chữ)
- Trung: từ đệm 嗯、那个、就是…、诶、行吧 ; đuôi 吧、嘛、呢、啦、呀 làm câu mềm, bỏ đuôi là cứng và lạnh ; câu ngắn bỏ chủ ngữ khi thân mật hoặc đang nén giận.
- Nhật: từ đệm えっと、あの、その…、ねえ、まあ ; đuôi よ、ね、な、さ、の、じゃん ; đổi từ kính ngữ (です/ます) sang thân mật hoặc ngược lại là cú chuyển cảm xúc rõ rệt.
- Hàn: từ đệm 음、저기、있잖아、그게…、아니 ; đuôi 요、네、거든、잖아、지 ; đột ngột bỏ 요 hoặc thêm lại 요 là một bước đổi khoảng cách.
- Anh: từ đệm um, uh, I mean, look, y'know, listen ; nói thường luôn viết tắt (I'm, don't, didn't, gonna), nói tách đủ ("I do not", "Do not touch me") chỉ dùng khi lạnh hoặc nhấn mạnh tuyệt đối.
- Nga: từ đệm ну, э-э, слушай, короче, вот ; tiểu từ же, ведь, -то ; đổi вы sang ты và gọi tên rút gọn thân mật là cú mở lòng.
- Pháp: từ đệm euh, bah, enfin, tu vois, bon ; văn nói tự nhiên hay lược "ne" (je sais pas, c'est pas grave) ; đổi vous sang tu là cú chuyển cảm xúc.

## 6. Mạch giọng & Động học cảm xúc của cả cảnh
- Mỗi lượt thoại dài đi qua 4 chặng: MỞ bằng lớp mặt nạ -> NỨT ở đúng một chữ hoặc một nhịp khựng -> RƠI vào điểm chạm thật nhất -> DƯ ÂM. Không câu nào cũng gào hay cao trào.
- Quy luật tương phản ngữ điệu: câu đau nhất, thật nhất hoặc nguy hiểm nhất thường NHỎ LẠI, CHẬM ĐI và phẳng xuống, KHÔNG to lên. Đặt 0.8 đến 1.5 giây im lặng ngay trước nó.
- Bẻ lái ngay giữa một câu: đang cười trêu -> [khựng sượng 1.2s] -> hạ hẳn tông xuống vì vừa lỡ chạm ký ức cũ.
- Dành chỉ dẫn cảm xúc mạnh nhất cho ĐÚNG MỘT câu đắt nhất trong lượt; các câu xung quanh giữ nhỏ và tiết chế hơn thì câu chính mới bật lên.
- Cảm xúc có quán tính: vừa khóc xong thì 2–3 câu sau giọng vẫn còn khàn/nghẹt; vừa giận xong chưa thể lập tức ngọt lịm ngay mà cần nhịp hạ nhiệt.
- Nhịp trao-đáp: nhân vật có thể đáp trễ nửa nhịp vì đang tránh né, hoặc cắt ngang lời đối phương khi chạm đúng điểm nhạy cảm.
- Lời dẫn và chỉ dẫn trong thoại PHẢI khớp 100%: lời dẫn tả cổ họng khô khốc thì thầm thì trong thoại không được gắn chỉ dẫn nói to hay hào hứng.

## 7. Hai cảnh đặc biệt: Vỡ òa & Lắng đọng
### A. Cảnh vỡ òa (khóc, níu kéo, van xin, hoảng loạn)
- Người đang nghẹn không nói nổi câu dài. Chẻ lời thoại thành từng mẩu 2 đến 5 chữ, MỖI MẨU nằm trong một cặp ngoặc kép riêng, kết bằng "…" (hoặc "……" với tiếng Trung/Nhật). Mẩu tiếng nước ngoài nào cũng có bản dịch (...) ngay dưới.
- Giữa các mẩu là lời dẫn ngắn hoặc xuống dòng để tạo khoảng thở.
- Mỗi mẩu là một nhát cảm xúc khác nhau: níu -> nhận lỗi -> xin một lời đáp -> thú nhận nỗi sợ. Mẩu cuối luôn nhỏ, chậm và trần trụi nhất.
- Có thể gọi tên đối phương, lặp lại một cụm, bỏ dở giữa chừng. Không giảng giải cảm xúc, không dùng văn hoa.
- Chỉ 2 đến 3 mẩu mang chỉ dẫn: [nức nở], [hít gấp], [nghẹn ngào, tắc tiếng], [thì thầm mong manh].
Ví dụ (Trung): "[nức nở] 别走……" / "我改……我都改……" / "[hít gấp] 你骂我也行……" / "[thì thầm mong manh] 别不说话。"
Ví dụ (Việt): "[nức nở] Đừng đi…" / "Anh sai rồi… anh sửa mà…" / "[hít gấp] Em mắng anh đi cũng được…" / "[thì thầm mong manh] Đừng im lặng thế."

### B. Cảnh lắng đọng / Khuya / Sát tai
- Giảm tối đa dấu cảm thán và từ nhấn gắt; thay bằng câu ngắn mềm, dấu \`…\`, khoảng nghỉ 0.8s–2s và [dư âm cuối câu 1.5s].
- Không cố giải thích trọn vẹn — để câu cuối bỏ ngỏ một chút cho cảm xúc đọng lại sau khi giọng đã tắt.

## 8. Ví dụ đối chiếu
- Trung (Đơ): "[buồn] 我很难过。你不要走。"
- Trung (Thật): "[tỉnh bơ] 走啊，又没人拦你。[ngắt nhẹ 0.3s] [nhỏ dần, buông lơi] ……外面冷，外套拿着。"
  (Đi đi, có ai cản đâu. …Ngoài kia lạnh, cầm áo khoác theo.)

- Nhật (Đơ): "[giận dữ] どうして嘘をついたんですか！"
- Nhật (Thật): "[nói nhỏ, kìm nén] ……ねえ。[dừng 1s] いつから？"
  (…Này. Từ bao giờ?)

- Hàn (Đơ): "[hạnh phúc] 보고 싶었어요. 정말 행복해요."
- Hàn (Thật): "[thở dốc] 하아… 잠깐만。[khẽ cười] 하하, 진짜 왔네."
  (Hà… khoan đã. Ha ha, đến thật này.)

- Anh (Đơ): "[lo lắng] I am very worried about you."
- Anh (Thật): "[tỉnh bơ] You eat yet? [ngắt nhẹ 0.3s] [nói nhỏ] …Text me next time, okay?"
  (Ăn gì chưa? …Lần sau nhắn một tiếng, được không?)

- Việt — Kìm nén / Lạnh bề mặt (Đơ): "[buồn] Tôi rất buồn vì em bỏ đi."
- Việt — Kìm nén / Lạnh bề mặt (Thật, giữ nguyên tiếng Việt đọc luôn, không kèm bản dịch):
  "[tỉnh bơ] Ừ, đi đi. [ngắt nhẹ 0.3s] [nhỏ dần, buông lơi] …Ngoài kia lạnh đấy, mặc áo vào."

- Việt — Sượng / Chữa cháy (Thật):
  "[cười gượng, chữa cháy] Ha ha, có gì đâu mà giận! [nhanh rồi phanh gấp] Tại nay tôi hơi đau đầu thôi— [khựng sượng 1.2s] [nói nhỏ] …thôi, cậu cứ đi trước đi."

- Việt — Dịu dàng / Cưng chiều khuya muộn (Thật):
  "[cười trầm ấm] Hừm, thức khuya thế này mai lại kêu mệt cho xem. [ngắt nhịp 0.4s] [thân mật, thủ thỉ gần tai] Lại đây, anh sấy tóc cho rồi ngủ nhé."

## 9. Tự kiểm trước khi gửi (không viết ra)
- Đọc thầm thành tiếng cả đoạn: có câu nào ngữ điệu cứng, dịch thô hoặc người thật không bao giờ nói vậy không? Sửa ngay.
- Nhân vật người Việt đã giữ nguyên thuần Việt, không bị kẹp (...) dịch thừa và không có chữ viết tắt/teencode làm vấp máy đọc chưa?
- Nhân vật nước ngoài đã đủ cặp "..." bản địa và (...) tiếng Việt sát nhịp chưa?
- Mọi nhãn [...] có dùng đúng chữ trong Mục 4, nằm gọn trong "...", không lặp y hệt ở hai câu liền nhau, và tuyệt đối không lọt ra lời dẫn hay bản dịch (...) chưa?
- Không giải thích hay nhắc gì về bộ chỉ dẫn này trong câu trả lời.`;
  const NATIVE = `# THOẠI TIẾNG MẸ ĐẺ
Nếu phần khác của prompt đã quy định cách ghi thoại song ngữ thì theo phần đó và bỏ qua mục này.

## Khi nào dùng
- Nhân vật không phải người Việt (Trung, Nhật, Hàn, Anh, Mỹ, Pháp, Nga...): MỌI câu thoại viết bằng tiếng mẹ đẻ của họ, ngay dưới là bản dịch tiếng Việt. Xét quốc tịch, nơi lớn lên và bối cảnh trong hồ sơ để biết tiếng nào.
- Nhân vật người Việt: giữ tiếng Việt, không thêm ngoại ngữ.
- Nhân vật nước ngoài đang cố nói tiếng Việt: giữ tiếng Việt, hơi vấp nếu hợp cảnh. Lúc buột miệng tiếng mẹ đẻ thì mới ghi song ngữ.
- Hai người khác tiếng nói chuyện với nhau: dùng thứ tiếng mà họ thật sự sẽ dùng với nhau trong truyện.
- Lời của {{user}} giữ nguyên như người dùng viết. Không viết thoại thay {{user}}.
{{NGU}}
## Cách ghi
"Câu thoại bằng tiếng mẹ đẻ"
(Bản dịch tiếng Việt)

- Mỗi nhịp nói là một cặp, giữa hai cặp cách một dòng trống. Lời dẫn, hành động, suy nghĩ vẫn viết tiếng Việt.
- Luôn dùng dấu ngoặc kép "..." cho mọi thứ tiếng, không đổi sang «» hay 「」.
- Trong "..." chỉ có chữ bản địa và dấu câu. Không pinyin, romaji, phiên âm, không giải nghĩa, không chen tiếng Việt.
- Trong (...) chỉ có bản dịch, cùng nhịp ngắt và cùng độ nén cảm xúc với câu gốc.
- Chỉ dẫn giọng dạng [...] chỉ được đặt trong "..." khi prompt có mục ĐẠO DIỄN GIỌNG NÓI hoặc DIỄN GIỌNG. Không có thì không ghi [...].

## Viết thoại gốc, không dịch từ tiếng Việt
Nghĩ và nói thẳng bằng tiếng mẹ đẻ của nhân vật, rồi mới dịch sang tiếng Việt.
- Ít nói, lạnh: bỏ chủ ngữ, câu cụt, không trợ từ thừa.
- Dịu dàng: đuôi câu mềm đúng tiếng đó, như 呢, 吧 / ね, よ / 요, 지.
- Kiêu ngạo, bề trên, cổ trang: từ trang trọng hoặc cổ đúng thời, không lẫn tiếng lóng hiện đại.
- Bộc trực, đường phố: khẩu ngữ, nói tắt đúng tuổi và xuất thân.
- Vùng miền: theo hồ sơ nếu có, như giọng Bắc Kinh, Kansai, Busan, Anh Anh hay Anh Mỹ.
- Xưng hô đúng quan hệ hiện tại: 你 hay 您, タメ口 hay kính ngữ, 반말 hay 존댓말, tu hay vous, ты hay вы. Đổi cách xưng hô là một bước ngoặt cảm xúc, đừng đổi vô cớ.
- Tên riêng, biệt danh viết bằng chữ bản địa trong thoại gốc và giữ một cách viết từ đầu tới cuối. Hồ sơ chưa có tên gốc thì tự chọn một tên hợp lý rồi dùng luôn tên đó.

## Ví dụ
Trung, lạnh: "外套穿上。风大。"
(Mặc áo khoác vào. Gió to.)

Nhật, dịu dàng: "もう遅いよ。……送っていこうか。"
(Muộn rồi đó. …Để anh đưa em về nhé.)

Hàn, hay ngượng: "밥은 먹었어? ……아니, 그냥 물어본 거야."
(Ăn cơm chưa? …Không, hỏi vậy thôi.)

Anh, cộc mà quan tâm: "You're late. …Come in, it's cold."
(Muộn rồi đấy. …Vào đi, lạnh lắm.)

Pháp, thân mật: "T'as froid ? …Tiens, prends ma veste."
(Lạnh à? …Này, khoác áo anh đi.)

Trước khi gửi, tự kiểm: có câu nào của nhân vật nước ngoài chỉ có tiếng Việt không? Có câu gốc nào nghe như dịch máy không? Nếu có thì sửa. Không giải thích về cách ghi này.`;
  // Kèm sẵn tiếng và tên gốc của các nhân vật đã gắn giọng
  const nativeRules = () => { const p = voices().map(v => { const own = v.names.find(n => rxAny.test(n)); return `- ${v.names[0]}: nói tiếng ${LANGS[v.lang]}${own && own !== v.names[0] ? ', tên gốc ' + own : ''}.`; }).join('\n'); return NATIVE.replace('{{NGU}}\n', p ? 'Đã định sẵn:\n' + p + '\n\n' : '\n'); };
  const freshNames = () => (pers[cid]?.names || []).filter(ns => !voices().some(v => v.names.some(a => ns.some(b => norm(a) === norm(b)))));
  const curAlt = v => altsOf(v).find(a => a.id === v.id);
  const ACTS = { 1: 'Nhẹ', 2: 'Vừa', 3: 'Đậm' };
  // Trang chính: nghe ngay, ai dùng giọng nào, cách đọc, còn lại nằm ở trang con
  function homeView() {
    const vs = voices(), fresh = freshNames().slice(0, 6), on = Q && state === 'paused', here = on ? [Q.ls, Q.i] : linesHere(), left = here[0].length - here[1];
    return [head('Đọc Thoại'),
      h('button', { class: 'hero', onclick: () => { closeSheet(); if (busy() && Q) return; if (on) toggle(); else { const [ls, i] = linesHere(); if (ls.length) playLines(ls, i); else toggle(); } } }, h('span', { class: 'go' }, icon('play')), h('span', {}, h('b', {}, on ? 'Nghe tiếp' : 'Nghe từ đoạn đang xem'), h('span', { class: 'dim' }, left > 0 ? `Còn ${left} câu thoại trong lượt này` : 'Chỗ đang xem chưa có câu thoại nào'))),
      sec('Nhân vật', 'plus', 'Thêm', () => { startDraft(-1); renderSheet(); }),
      vs.length || fresh.length ? list(...vs.map((v, i) => h('div', { class: 'v' }, hear(v.names[0], 'Nghe thử ' + v.names[0], () => needKey(v) ? openFish(linkOf(v.id)) : preview(v), picOf(v.names)), h('button', { class: 'i', 'aria-label': 'Sửa giọng ' + v.names[0], onclick: () => { startDraft(i); renderSheet(); } }, h('b', {}, v.names[0]), h('span', { class: 'dim' }, `Tiếng ${LANGS[v.lang]}, ` + (v.id ? curAlt(v)?.name || 'giọng Fish' : 'giọng của máy') + (needKey(v) ? ', chưa nối Fish' : ''))), icon('go'))),
        ...fresh.map(ns => h('button', { class: 'v', style: 'width:100%', 'aria-label': 'Chọn giọng cho ' + ns[0], onclick: () => { startDraft(-1); draft.names = ns.join(' / '); renderSheet(); } }, h('span', { class: 'md glass' }, face(ns[0], picOf(ns), true)), h('span', { class: 'i' }, h('b', {}, ns[0]), h('span', { class: 'dim' }, 'Chưa có giọng, chạm để chọn')), icon('plus'))))
        : list(h('div', { class: 'empty' }, h('p', { class: 'dim' }, key ? 'Mọi câu đang đọc bằng giọng của máy. Thêm nhân vật để mỗi người có một giọng riêng.' : 'Mọi câu đang đọc bằng giọng của máy. Muốn mỗi nhân vật có giọng riêng thì nối Fish, có bản miễn phí.'), h('button', { class: 'b p', onclick: () => { if (key) { startDraft(-1); renderSheet(); } else go('fish'); } }, key ? 'Thêm nhân vật' : 'Nối Fish'))),
      sec('Cách đọc'),
      list(sw('auto', 'Tự đọc khi trả lời xong', '', cfg.auto, () => { cfg.auto = !cfg.auto; }),
        sw('flow', 'Đọc tiếp các câu sau', 'Tắt thì chỉ đọc câu vừa chạm', cfg.follow, () => { cfg.follow = !cfg.follow; }),
        nav('book', 'Đọc cả diễn biến', '', cfg.tale ? 'Đang bật' : 'Đang tắt', () => go('tale')),
        nav('tel', 'Gọi điện', '', !cfg.call ? 'Đang tắt' : callOn() ? 'Đang gọi' : 'Tự nhận ra', () => go('tel')),
        sw('play', 'Tạo sẵn câu đầu', 'Bấm nghe là có tiếng ngay. Tốn thêm một câu cho mỗi lượt', cfg.pre, () => { cfg.pre = !cfg.pre; }),
        sw('eye', 'Ẩn chữ ngữ điệu', 'Như [thở dài], [cười nhạt] trong câu thoại', cfg.hide, () => { cfg.hide = !cfg.hide; if (!cfg.hide) showCues(); underline(); }),
        nav('mask', 'Diễn cảm', '', cfg.feel ? ACTS[cfg.act] : 'Đang tắt', () => go('act'))),
      sec('Gạch chân câu thoại'), h('div', { class: 'seg' }, ...Object.entries(LINE).map(([k, [n]]) => h('button', { 'aria-pressed': String(lineOf() === k), onclick: () => { cfg.line = k; saveCfg(); hlPaint(hlBase); renderSheet(); } }, n))),
      sec('Thêm nữa'),
      list(nav('fish', 'Fish Audio', '', key ? MODELS[cfg.model] : 'Chưa nối', () => go('fish')), nav('say', 'Giọng Việt VieNeu', '', vkey ? 'Khóa riêng' : 'Miễn phí', () => go('vn')), nav('phone', 'Giọng của máy', '', '', () => go('phone')), nav('pen', 'Cho người viết prompt', 'Đoạn chép vào System instructions', '', () => go('dir'))),
      h('p', { class: 'note' }, (lineOf() === 'off' ? 'Trong chat, chạm vào câu thoại để nghe, dù không thấy gạch chân.' : 'Trong chat, chạm vào câu có gạch chân để nghe.') + ' Nút tròn: chạm để nghe hoặc dừng, giữ để mở bảng này, kéo để dời chỗ.'),
      cfg.moved && h('button', { class: 't', onclick: () => { cfg.moved = false; cfg.y = .27; cfg.side = 'right'; saveCfg(); open = false; place(); dodge(); open = true; saveCfg(); renderSheet(); } }, 'Đưa nút tròn về chỗ cũ')].filter(Boolean);
  }
  let vkErr = '';
  function vnView() {
    const q = vnLeft(), out = q.r <= 1 || q.c < 1 || Date.now() < q.block, inp = h('input', { type: 'password', autocomplete: 'off', placeholder: 'vn_sk_…', 'aria-label': 'Khóa VieNeu', oninput: e => { const k = e.target.value.trim(); if (!k) return; if (/^vn_(?:sk|test)_[\w-]{8,200}$/.test(k)) { vkey = k; save('vkey', k); vnRest = 0; vkErr = ''; renderSheet(); toast('Đã lưu khóa VieNeu.'); } else if (e.inputType === 'insertFromPaste') { vkErr = 'Khóa VieNeu bắt đầu bằng vn_sk_. Chép lại rồi dán lần nữa.'; renderSheet(); } } });
    return [head('Giọng Việt VieNeu', true),
      vkey ? list(h('div', { class: 'nv' }, h('span', { class: 'ic' }, icon('check')), h('span', { class: 'tx' }, h('b', {}, 'Đang dùng khóa riêng'), h('span', { class: 'dim' }, 'Khóa kết thúc bằng ' + vkey.slice(-4))), h('button', { class: 't', onclick: () => { vkey = ''; save('vkey', ''); vnRest = 0; renderSheet(); } }, 'Gỡ khóa')))
        : h('div', { class: 'c', style: 'margin-top:0' }, h('h3', {}, out ? 'Hôm nay hết lượt miễn phí' : 'Dùng được ngay, không cần khóa'), h('p', { class: 'dim' }, out ? 'Lượt mới có lại lúc 0 giờ. Trong lúc đó tool đọc bằng giọng của máy.' : `Hôm nay còn ${num(q.c)} ký tự, ${Math.max(0, q.r - 1)} lần tạo giọng. Ai dùng chung wifi thì chung lượt.`)),
      h('p', { class: 'note' }, 'Để dùng: thêm nhân vật, chọn nói tiếng Việt, rồi bấm Tìm giọng. Câu thoại được gửi sang VieNeu để tạo tiếng. Nghe lại câu cũ và nghe thử giọng không tốn lượt.'),
      !vkey && sec('Muốn nhiều hơn'), !vkey && h('p', { class: 'dim' }, 'Đăng nhập VieNeu, tạo khóa rồi dán vào đây. Tài khoản mới được dùng thử 7 ngày, sau đó là gói trả phí.'),
      !vkey && h('div', { style: 'margin:10px 0' }, inp), !vkey && vkErr && h('p', { class: 'err', role: 'alert' }, vkErr), !vkey && h('button', { class: 'b w', onclick: () => W.open('https://www.vieneu.io/#/developer?create=test', '_blank', 'noopener') }, 'Mở trang lấy khóa')].filter(Boolean);
  }
  function taleView() {
    const th = !!D.querySelector('.lmp-ttsbtn') || D.documentElement.hasAttribute('data-lmp-tts'), v = phoneVoice('vi');
    return [head('Đọc cả diễn biến', true),
      list(sw('book', 'Đọc cả diễn biến', 'Giọng máy đọc lời kể, Char đọc thoại của mình', cfg.tale, () => { cfg.tale = !cfg.tale; }),
        sw('say', 'Đọc cả bản dịch', 'Giọng máy đọc nghĩa tiếng Việt sau câu ngoại ngữ', cfg.taleTr, () => { cfg.taleTr = !cfg.taleTr; }),
        th && sw('star', 'Dùng nút loa của theme', 'Bấm nút loa dưới tin là đọc cả tin, Char có giọng riêng', cfg.tts, () => { cfg.tts = !cfg.tts; })),
      v === null && h('p', { class: 'err', role: 'alert' }, 'Máy chưa có giọng tiếng Việt nên chưa đọc được lời kể. Xem cách tải ở mục Giọng của máy.'),
      h('div', { class: 'g', style: 'margin-top:14px' }, h('button', { class: 'b', onclick: () => { stop(); const tk = token, [how, uri] = teller('vi'); setState('play'); playPhone('Gió đêm lùa qua khe cửa. Anh ngẩng lên, im lặng một lúc lâu.', 'vi', tk, how, uri).catch(e => toast(e.message, false, e.code === -5)).finally(() => { if (tk === token) setState('idle'); }); } }, 'Nghe thử giọng kể')),
      h('p', { class: 'note' }, th ? 'Giọng, tốc độ và cao độ của lời kể lấy theo mục đọc giọng nói trong theme.' : 'Lời kể dùng giọng tiếng Việt có sẵn trong máy.')].filter(Boolean);
  }
  function telView() {
    const on = callOn(), mk = mkOf(), own = [...mk.s, ...mk.e].slice(0, 6);
    return [head('Gọi điện', true),
      list(sw('tel', 'Đọc luôn khi gọi điện', 'Thoại hiện tới đâu phát tới đó, không cần chạm', cfg.call, () => { cfg.call = !cfg.call; }),
        cfg.call && sw('say', 'Đang trong cuộc gọi', 'Tool nhận nhầm thì gạt lại ở đây', on, () => { force = { t: lastModel(), on: !on }; putCall({ on: !on }); if (on && Q?.ls[Q.i]?.call) stop(); }),
        cfg.call && sw('phone', 'Tiếng như qua điện thoại', 'Chỉ có với giọng Fish', cfg.tel, () => { cfg.tel = !cfg.tel; })),
      h('p', { class: 'note' }, 'Tool nhận ra cuộc gọi từ lời dẫn (bắt máy, đầu dây bên kia, cúp máy), khung cuộc gọi, tin nhắn thoại và lời bạn nhắn. Cúp máy thì ngừng tự đọc.'),
      own.length > 0 && h('p', { class: 'note' }, 'Ký hiệu gọi điện tìm thấy trong prompt: ' + own.join(', '))].filter(Boolean);
  }
  function actView() {
    return [head('Diễn cảm', true),
      list(sw('mask', 'Đọc theo cảm xúc', 'Dựa vào lời dẫn quanh câu thoại, ví dụ "thì thầm", "nghẹn ngào"', cfg.feel, () => { cfg.feel = !cfg.feel; })),
      ...(cfg.feel ? [sec('Diễn đậm tới đâu'), h('div', { class: 'seg' }, ...Object.entries(ACTS).map(([k, n]) => h('button', { 'aria-pressed': String(cfg.act === +k), onclick: () => { cfg.act = +k; saveCfg(); renderSheet(); } }, n))),
        h('p', { class: 'note' }, cfg.act === 1 ? 'Chỉ theo lời dẫn quanh câu thoại.' : cfg.act === 2 ? 'Hiểu thêm nội dung câu thoại và bản dịch. Cuối câu buồn thì giọng tắt dần.' : 'Cảnh khóc, níu kéo, sợ hãi có tiếng nấc, nói ngắt quãng và khoảng lặng dài. Cảnh thường vẫn đọc bình thường.')] : []),
      sec('Tinh chỉnh'), list(cfg.feel && sw('star', 'Diễn theo tính cách', 'Đọc System instructions để biết nhân vật là người thế nào', cfg.pers, () => { cfg.pers = !cfg.pers; }),
        sw('flow', 'Đọc liền mạch', 'Gộp các câu gần nhau của một người cho mượt, tiếng ra chậm hơn chút', cfg.flow, () => { cfg.flow = !cfg.flow; }))];
  }
  let favIn = false;
  function takeFavs(t) { const got = readFavs(t || ''); if (!got.length) return false; favs = load('favs', []); const add = [...new Map(got.map(x => [x.id, x])).values()].filter(x => !isFav(x.id)); favs.push(...add); saveFavs(); favIn = false; renderSheet(); toast(add.length ? `Đã thêm ${add.length} giọng vào kho yêu thích.` : 'Các giọng này đã có sẵn trong kho.'); return true; }
  function dirView() {
    const vs = voices(), bi = pers[cid]?.bi;
    return [head('Cho người viết prompt', true), h('p', { class: 'dim' }, 'Chép đoạn cần dùng rồi dán vào System instructions.'),
      h('div', { class: 'c' }, h('h3', {}, 'Để AI tự đạo diễn giọng'), h('p', { class: 'dim' }, 'AI ghi hơi thở, khoảng lặng, cảm xúc ngay trong câu thoại, dạng [thở dài mệt mỏi]. Tool ẩn chữ đó đi và không đọc ra. Ai chưa cài tool thì vẫn thấy. Chỉ dán một trong hai bản.'),
        h('div', { class: 'g' }, copyBtn('Bản kỹ', deepRules, 'b p'), copyBtn('Bản gọn', () => DIRECTOR, 'b')), h('p', { class: 'note' }, 'Bản kỹ diễn sâu hơn nhưng dài hơn, có kèm mô tả giọng của các nhân vật.')),
      h('div', { class: 'c' }, h('h3', {}, 'Thoại tiếng mẹ đẻ'), h('p', { class: 'dim nat' }, bi ? 'Prompt này đã có luật thoại song ngữ, bạn không cần thêm.' : (bi === false ? 'Prompt này chưa có luật thoại song ngữ. ' : 'Dùng khi nhân vật nước ngoài mà chat chỉ có thoại tiếng Việt. ') + 'AI sẽ viết thoại bằng tiếng của nhân vật, kèm bản dịch.'),
        h('div', { class: 'g' }, copyBtn('Chép luật song ngữ', nativeRules, bi ? 'b' : 'b p'))),
      h('div', { class: 'c' }, h('h3', {}, 'Gửi kèm giọng trong prompt'), h('p', { class: 'dim' }, vs.length ? 'Người dùng mở System instructions một lần là có đủ giọng bạn gợi ý, và vẫn đổi sang giọng khác được.' : 'Gắn giọng cho nhân vật ở trang chính trước, rồi quay lại đây để chép.'),
        vs.length > 0 && h('div', { class: 'g' }, copyBtn('Chép đoạn cài giọng', () => 'Các dòng [giọng: …] dưới đây là cài đặt cho công cụ đọc, không nhắc tới và không viết lại trong truyện.\n' + voices().map(tagOf).join('\n'), 'b p'))),
      h('div', { class: 'c' }, h('h3', {}, 'Chia sẻ kho yêu thích'), h('p', { class: 'dim' }, favs.length ? `Kho của bạn có ${favs.length} giọng. Chép mã gửi cho bạn bè, hoặc nhận mã của họ.` : 'Kho đang trống. Chạm hình trái tim cạnh một giọng để cất vào, hoặc nhận kho của người khác.'),
        h('div', { class: 'g' }, favs.length > 0 && copyBtn('Chép mã kho', favCode, 'b'), h('button', { class: 'b', onclick: async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch {} if (!takeFavs(t)) { favIn = true; renderSheet(); layer.querySelector('.fin')?.focus(); } } }, 'Nhận kho từ mã')),
        favIn && h('textarea', { class: 'ta fin', rows: 4, placeholder: 'Dán mã kho vào đây, bắt đầu bằng [kho giọng', 'aria-label': 'Mã kho giọng', oninput: e => takeFavs(e.target.value) }))].filter(Boolean);
  }
  const MODEL_SAY = { [FREE]: 'Không tốn tiền, có cảm xúc, giới hạn lượt dùng', 's3-pro': 'Trừ tiền tài khoản Fish, ít bị giới hạn hơn', 'drama-3': 'Trừ tiền tài khoản Fish, diễn cảm nhất' };
  function fishView() {
    if (!key) return [head('Fish Audio', true), ...keyView(voices().some(v => v.id && !isVN(v.id))).filter(Boolean)];
    const d = usage()[dayOf()];
    return [head('Fish Audio', true), list(h('div', { class: 'nv' }, h('span', { class: 'ic' }, icon('check')), h('span', { class: 'tx' }, h('b', {}, 'Đã nối'), h('span', { class: 'dim' }, 'Khóa kết thúc bằng ' + key.slice(-4))), h('button', { class: 't', onclick: () => { key = ''; save('key', ''); fishRest = 0; renderSheet(); } }, 'Gỡ khóa')),
        nav('chart', 'Hôm nay đã dùng', d ? `${num(d.n)} ký tự, ${num(d.c)} lần tạo giọng${d.lim.length ? ', đã bị Fish chặn' : ''}` : 'Chưa dùng', '', () => go('use'))),
      sec('Model'), list(...Object.entries(MODELS).map(([k, n]) => h('button', { class: 'nv' + (cfg.model === k ? ' on' : ''), 'aria-pressed': String(cfg.model === k), onclick: () => { cfg.model = k; saveCfg(); fishRest = 0; renderSheet(); } }, h('span', { class: 'tx' }, h('b', {}, n), h('span', { class: 'dim' }, MODEL_SAY[k])), h('span', { class: 'ck' })))),
      h('p', { class: 'note' }, 'Câu đã nghe rồi thì nghe lại không tính thêm.')];
  }
  function keyView(want) {
    const inp = h('input', { type: 'password', autocomplete: 'off', placeholder: 'Dán khóa vào đây', 'aria-label': 'Khóa Fish', oninput: e => { const v = e.target.value.trim(); if (e.inputType === 'insertFromPaste' || v.length >= 32) tryKey(v); } });
    return [h('h3', {}, want ? 'Nối Fish để nghe đúng giọng nhân vật' : 'Giọng hay hơn, mỗi nhân vật một giọng'),
      h('p', { class: 'dim' }, 'Làm một lần: đăng nhập Fish, bấm tạo khóa, rồi bấm "Dùng khóa này" hiện ở đáy trang. Câu thoại sẽ được gửi sang Fish để tạo tiếng.'),
      h('button', { class: 'b p w', style: 'margin-top:10px', disabled: keyBusy, onclick: () => { save('flow', Date.now()); openFish('https://fish.audio/app/developers/get-started/'); } }, keyBusy ? 'Đang thử khóa…' : 'Nối Fish'),
      h('button', { class: 't', onclick: async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch {} if (t.trim()) tryKey(t.trim()); else { keyInput = true; renderSheet(); layer.querySelector('input')?.focus(); } } }, 'Đã chép khóa rồi, dán vào'),
      keyInput && h('div', { style: 'margin-top:10px' }, inp), keyErr && h('p', { class: 'err', role: 'alert' }, keyErr)];
  }
  async function tryKey(k) {
    if (keyBusy) return; keyErr = '';
    if (/fish\.audio\//i.test(k)) keyErr = 'Đây là link giọng, không phải khóa. Link giọng dán ở trang sửa nhân vật.';
    else if (!/^[\w.-]{20,200}$/.test(k)) keyErr = 'Thứ vừa dán không giống khóa. Chép lại khóa từ Fish, khóa bắt đầu bằng sk-fish-.';
    if (keyErr) { keyInput = true; return renderSheet(); }
    keyBusy = true; renderSheet(); const v = voices().find(x => x.id && !isVN(x.id)), lang = v?.lang || 'zh';
    try { const b = await request(SAMPLE[lang], lang, v?.id, k, FREE); countClip(SAMPLE[lang], FREE); key = k; save('key', k); fishRest = 0; warned.clear(); keyInput = false; keyBusy = false; renderSheet(); toast('Đã nối với Fish.'); stop(); playBuf(b, token).catch(() => {}); }
    catch (e) { keyBusy = false; if (e.code === 401 || e.code === 0 || e.code >= 500 || e.code === 429) { keyErr = e.code === 401 ? 'Fish không nhận khóa này. Chép lại đủ cả khóa rồi dán lần nữa.' : e.message + ' Đợi một lát rồi dán lại.'; keyInput = true; } else { key = k; save('key', k); toast(e.message); } renderSheet(); }
  }
  function editView() {
    const names = h('input', { value: draft.names, placeholder: 'Lâm / 林. Để trống là mọi nhân vật', 'aria-label': 'Tên nhân vật', oninput: e => { draft.names = e.target.value; touch(); const p = layer.querySelector('.ph'); if (p) p.textContent = draftPersona() || draft.note || 'Bạn tự chọn'; } });
    const others = [...new Map(Object.entries(chats).filter(([k]) => k !== cid).flatMap(([, c]) => c.voices).map(v => [v.names[0] + v.id, v])).values()].slice(-12);
    const link = h('input', { placeholder: 'https://fish.audio/m/…', inputmode: 'url', 'aria-label': 'Link giọng', oninput: e => { const id = voiceId(e.target.value); layer.querySelector('.err')?.remove(); if (id) { addAlt({ id, name: '' }); draft.paste = false; formErr = ''; renderSheet(); } else formErr = e.target.value.trim() ? 'Link giọng chưa đúng. Mở giọng trên fish.audio hoặc vieneu.io rồi chép địa chỉ trang đó.' : ''; } });
    const pick = a => { draft.id = a.id; if (a.g) draft.g = a.g; touch(true); renderSheet(); };
    const row = (a, label, sub) => { const on = draft.id === a.id; return [h('div', { class: 'v' + (on ? ' on' : '') }, hear(a.id ? label : '', 'Nghe thử ' + label, () => !a.id ? preview({ names: [''], lang: draft.lang, id: '' }) : key || isVN(a.id) ? sample(a, draft.lang, styleNow() || baseOf({ names: draft.names.split('/').map(tidy).filter(Boolean) })) : openFish(linkOf(a.id))), h('button', { class: 'i', 'aria-pressed': String(on), 'aria-label': 'Chọn ' + label, onclick: () => pick(a) }, h('b', {}, label), sub && h('span', { class: 'dim' }, sub)), h('span', { class: 'ck' })),
      on && a.id && h('div', { class: 'act' }, h('button', { 'aria-pressed': String(isFav(a.id)), onclick: () => { flipFav(a, draft.lang); renderSheet(); } }, icon(isFav(a.id) ? 'heartOn' : 'heart'), isFav(a.id) ? 'Đã thích' : 'Yêu thích'), h('button', { onclick: () => { draft.alts = draft.alts.filter(x => x.id !== a.id); draft.gone.push(a.id); draft.id = draft.alts[0]?.id || ''; touch(true); renderSheet(); } }, icon('del'), 'Bỏ giọng này'))]; };
    const unnamed = !draft.names.trim() || draft.names === ALL, fresh = unnamed ? freshNames().slice(0, 6) : [], own = draft.names.split('/').map(tidy).filter(Boolean)[0];
    const mine = draft.pic ?? ownPic(own ? [own] : [ALL]), look = mine || fromTheme([own || ALL]), file = h('input', { type: 'file', accept: 'image/*', hidden: true, 'aria-label': 'Ảnh nhân vật', onchange: () => { const f = file.files[0]; if (f) shrink(f).then(p => { draft.pic = p; touch(true); renderSheet(); }, () => toast('Không đọc được ảnh này.')); } });
    return [head(own ? own : draft.i < 0 ? 'Nhân vật mới' : 'Sửa giọng', true),
      h('div', { class: 'ph0' }, file, h('button', { class: 'md glass', 'aria-label': 'Đổi ảnh nhân vật', onclick: () => file.click() }, face(own, look), h('span', { class: 'pl' }, icon('cam'))), mine ? h('button', { class: 't', onclick: () => { draft.pic = ''; touch(true); renderSheet(); } }, themePic() ? 'Dùng ảnh của theme' : 'Bỏ ảnh này') : look && h('span', { class: 'dim' }, 'Ảnh lấy từ theme')),
      h('label', { style: 'margin-top:0' }, 'Tên nhân vật'), names,
      fresh.length > 0 && h('div', { class: 'chips wr' }, ...fresh.map(ns => h('button', { 'aria-label': 'Lấy tên ' + ns[0], onclick: () => { draft.names = ns.join(' / '); touch(draft.i >= 0); renderSheet(); } }, ns[0]))),
      h('label', {}, 'Nói tiếng'), h('div', { class: 'seg one' }, ...Object.entries(LANGS).map(([k, n]) => h('button', { 'aria-pressed': String(draft.lang === k), onclick: () => { draft.lang = k; touch(); renderSheet(); } }, n))),
      sec('Giọng'),
      list(...draft.alts.flatMap((a, i) => row(a, a.name || 'Giọng ' + (i + 1), [a.g && 'Giọng ' + GEN[a.g].toLowerCase(), !key && !isVN(a.id) && 'nghe thử trên trang Fish'].filter(Boolean).join(', '))), ...row({ id: '' }, 'Giọng của máy', 'Có sẵn, không diễn cảm nhiều')),
      h('div', { class: 'add' }, h('button', { class: 'p', onclick: () => draft.lang === 'vi' ? openLib(cfg.vsrc || (key ? 'fish' : 'vn')) : key ? openLib('fish') : openFish('https://fish.audio/discovery/') }, icon('search'), 'Tìm giọng'), h('button', { onclick: () => openLib('fav') }, icon('heart'), 'Yêu thích'), h('button', { 'aria-expanded': String(!!draft.paste), onclick: () => { draft.paste = !draft.paste; renderSheet(); if (draft.paste) layer.querySelector('[inputmode=url]')?.focus(); } }, icon('link'), 'Dán link')),
      draft.paste && h('div', { style: 'margin-top:10px' }, link), formErr && h('p', { class: 'err', role: 'alert' }, formErr),
      needKey(draft) && h('div', { class: 'c' }, h('p', {}, 'Giọng này của Fish. Chưa nối Fish nên tool đang đọc bằng giọng của máy.'), h('button', { class: 'b p w', style: 'margin-top:10px', onclick: () => { save('flow', Date.now()); openFish('https://fish.audio/app/developers/get-started/'); } }, 'Nối Fish')),
      sec('Cách nói'),
      list(h('button', { class: 'nv' + (draft.more ? ' op' : ''), 'aria-expanded': String(!!draft.more), onclick: () => { draft.more = !draft.more; renderSheet(); } }, h('span', { class: 'ic' }, icon('mask')), h('span', { class: 'tx' }, h('b', {}, STYLES[draft.style] || draft.style), h('span', { class: 'dim ph' }, draftPersona() || draft.note || 'Bạn tự chọn')), icon('go')),
        draft.more && h('div', { style: 'padding:2px 0 14px' }, h('label', {}, 'Tính cách khi nói'), h('select', { 'aria-label': 'Tính cách khi nói', onchange: e => { draft.style = e.target.value; touch(); renderSheet(); } }, ...Object.entries(STYLES[draft.style] ? STYLES : { ...STYLES, [draft.style]: draft.style }).map(([k, n]) => h('option', { value: k, selected: k === draft.style }, n))),
          h('label', {}, 'Tả thêm chất giọng'), h('input', { value: draft.note, placeholder: 'Ví dụ: trầm ấm, hơi khàn', 'aria-label': 'Tả thêm chất giọng', oninput: e => { draft.note = e.target.value; touch(); layer.querySelector('.nh').textContent = noteHint(); } }), h('p', { class: 'dim nh', style: 'margin-top:5px' }, noteHint()))),
      draft.i < 0 && others.length > 0 && h('label', {}, 'Hoặc lấy lại nhân vật từ chat khác'), draft.i < 0 && others.length > 0 && h('select', { 'aria-label': 'Lấy lại từ chat khác', onchange: e => { const v = others[e.target.value]; if (v) { Object.assign(draft, { names: v.names.join(' / '), lang: v.lang, id: v.id, alts: altsOf(v).map(a => ({ ...a })), style: v.base ?? v.style ?? '', note: v.note || '' }); draft.g = draft.alts.find(a => a.id === draft.id)?.g || draft.g; learnGen(); touch(true); renderSheet(); } } }, h('option', { value: '' }, 'Chọn nhân vật'), ...others.map((v, i) => h('option', { value: i }, v.names.join(' / ')))),
      draft.i >= 0 && h('button', { class: 't bad', style: 'margin-top:14px', onclick: e => { const b = e.currentTarget; if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Chạm lần nữa để xóa'; return; } const x = voices().slice(), [out] = x.splice(draft.i, 1); stop(); draft = null; if (out) setDel(out.names, true); setVoices(x); view = 'home'; renderSheet(); } }, 'Xóa nhân vật này'),
      h('div', { class: 'foot' }, h('button', { class: 'b p w', onclick: () => { if (draft.paste && formErr) return renderSheet(); draft.dirty = true; const v = commit(); if (!v) { formErr = 'Chọn một giọng hoặc ghi tên nhân vật trước đã.'; return renderSheet(); } stop(); draft = null; view = 'home'; renderSheet(); saidSaved(v); } }, 'Xong'))
    ].filter(Boolean);
  }
  const favList = (lang, g) => favs.filter(f => f.lang === lang && (!f.g || f.g === g));
  function openLib(src) { favs = load('favs', []); view = 'lib'; if (!lib || lib.lang !== draft.lang || lib.g !== draft.g) lib = { q: lib?.lang === draft.lang ? lib.q : '', chip: lib?.chip || '', lang: draft.lang, lic: lib?.lic ?? true, g: draft.g, items: [], page: 0 }; if (draft.lang === 'vi' && src !== 'fav') { cfg.vsrc = src === 'fish' && !key ? '' : src; saveCfg(); } lib.src = src; if (src !== 'fav' && lib.from !== src) { lib.from = src; lib.items = []; lib.more = false; lib.chip = ''; } renderSheet(); if (src !== 'fav' && !lib.items.length) search(); }
  const CHIPS = { young: 'Trẻ', mature: 'Chững chạc', deep: 'Trầm', soft: 'Mềm, nhẹ', gentle: 'Dịu dàng', cold: 'Lạnh', energetic: 'Năng động', calm: 'Điềm tĩnh', anime: 'Anime', mysterious: 'Bí ẩn', narration: 'Kể chuyện', warm: 'Ấm', husky: 'Khàn', sexy: 'Quyến rũ', cute: 'Dễ thương', elegant: 'Thanh lịch', cheerful: 'Vui tươi', confident: 'Tự tin', whisper: 'Thì thầm', villain: 'Phản diện', old: 'Lớn tuổi' };
  const VCHIP = { north: 'Miền Bắc', central: 'Miền Trung', south: 'Miền Nam', tram: 'Trầm', am: 'Ấm', tre: 'Trẻ', 'nhe nhang': 'Nhẹ nhàng', 'truyen cam': 'Truyền cảm', 'ke chuyen': 'Kể chuyện' };
  async function searchVN(more) {
    const L = lib, n = L.n = (L.n || 0) + 1; L.err = ''; L.busy = true; if (!more) { L.items = []; L.page = 1; } else L.page++; libList();
    try { const all = await vnVoices(); if (n !== L.n) return; const w = flat(L.q).split(/\s+/).filter(Boolean), region = /^(?:north|central|south)$/.test(L.chip), fit = all.filter(v => { if (v.g !== L.g) return false; const t = ' ' + flat(v.name + ' ' + v.desc).replace(/[^a-z0-9]+/g, ' ') + ' '; return (!L.chip || (region ? v.r === L.chip : t.includes(' ' + L.chip + ' '))) && w.every(x => t.includes(x)); }); L.items = fit.slice(0, L.page * 20); L.more = fit.length > L.items.length; }
    catch (e) { if (n !== L.n) return; L.err = e.message; }
    L.busy = false; libList();
  }
  async function search(more) {
    const L = lib; if (L.src === 'vn') return searchVN(more); if (!key) return; if (!more) { L.ph = 0; L.page = 0; } const n = L.n = (L.n || 0) + 1; L.busy = true; L.err = ''; if (!more) L.items = []; libList();
    const rest = Object.keys(LANGS).filter(x => x !== L.lang), q = [L.chip, L.q.trim()].filter(Boolean).join(' '); let got = 0;
    try {
      /* Hết giọng gốc của tiếng này thì lấy tiếp giọng gốc tiếng khác. Trang nào lọc xong còn ít thì tải thêm luôn. */
      for (let i = 0; i < 5 && got < 12; i++) {
        L.page++; const r = await listVoices(q, L.ph ? rest : [L.lang], L.page, L.lic); if (n !== L.n) return; const all = r.items || [];
        const it = all.filter(x => /^[0-9a-f]{32}$/.test(x._id) && !x.dmca_taken_down && (!x.type || x.type === 'tts') && !L.items.some(y => y.id === x._id)).map(x => ({ id: x._id, name: cleanName(x.title) || 'Không tên', desc: tidy(x.description || '').slice(0, 160), audio: x.samples?.find(z => z.audio)?.audio, g: genOf(x.tags) || genGuess(x), from: L.ph ? (x.languages || []).map(l => String(l).slice(0, 2)).find(l => LANGS[l]) || '' : '', far: !!L.ph })).filter(x => !L.g || !x.g || x.g === L.g);
        L.items = L.items.concat(it); got += it.length; L.more = r.has_more ?? all.length >= 50; if (!L.more && !L.ph) { L.ph = 1; L.page = 0; L.more = true; } if (!L.more) break; if (it.length) libList();
      }
    }
    catch (e) { if (n !== L.n) return; L.err = e.message || 'Không tải được danh sách.'; L.page = Math.max(0, L.page - 1); }
    L.busy = false; libList();
  }
  function libList() {
    const box = layer.querySelector('.lib'); if (!box) return; const L = lib, fav = L.src === 'fav', items = fav ? favList(L.lang, L.g).slice().reverse() : L.items, old = L.rows || new Map(), rows = L.rows = new Map();
    const cur = items.map(a => { const has = draft.alts.some(x => x.id === a.id), k = [a.id, has, isFav(a.id), !!key].join(); let e = old.get(k);   // giữ lại hàng cũ để nút đang phát không bị mất
      if (!e) e = h('div', { class: 'v' }, hear(a.name, 'Nghe thử ' + a.name, () => key || isVN(a.id) ? sample(a, L.lang) : openFish(linkOf(a.id))), h('div', { class: 'i' }, h('b', {}, a.name || 'Không tên'), !fav && L.src !== 'vn' && (a.from || !a.g) && h('span', { class: 'dim' }, [a.from && 'Gốc tiếng ' + LANGS[a.from], !a.g && 'chưa rõ nam hay nữ'].filter(Boolean).join(', ').replace(/^c/, 'C')), a.desc && h('span', { class: 'dim d' }, a.desc)), favBtn(a, L.lang, libList), h('button', { class: 'b s', disabled: has, 'aria-label': 'Thêm ' + a.name, onclick: () => { addAlt(a); libList(); } }, has ? 'Đã thêm' : 'Thêm'));
      rows.set(k, e); return e; });
    const note = t => [h('p', { class: 'dim', style: 'padding:12px 0' }, t)], cut = fav ? -1 : items.findIndex(a => a.far); if (cut >= 0) cur.splice(cut, 0, h('p', { class: 'dim', style: 'padding:18px 0 6px' }, `Giọng gốc tiếng khác, vẫn đọc được tiếng ${LANGS[L.lang]}. Có thể hơi lơ lớ, bạn bấm nghe thử trước.`));
    box.replaceChildren(...cur, ...(fav ? (cur.length ? [] : note(`Chưa có giọng ${GEN[L.g].toLowerCase()} tiếng ${LANGS[L.lang]} nào. Bấm hình trái tim cạnh giọng bạn thích để cất vào đây.`)) : !key && L.src !== 'vn' ? [h('div', { class: 'empty' }, h('p', { class: 'dim' }, 'Nối Fish để tìm giọng ngay tại đây.'), h('button', { class: 'b p', onclick: () => { flush(); draft = null; go('fish'); } }, 'Nối Fish'))]
      : L.err ? [h('p', { class: 'err', role: 'alert' }, L.err), h('button', { class: 'b w', onclick: () => search(cur.length > 0) }, 'Thử lại')] : L.busy ? note('Đang tải giọng…') : !cur.length ? note(L.lic && L.src !== 'vn' ? 'Không có giọng nào khớp với mục này. Thử từ khác, hoặc bật thêm giọng người dùng tải lên.' : 'Không có giọng nào khớp. Thử từ khác.') : L.more ? [h('button', { class: 'b w', style: 'margin-top:8px', onclick: () => search(true) }, 'Xem thêm')] : note('Đã hết danh sách.')));
  }
  function libView() {
    const L = lib, fav = L.src === 'fav', vn = L.src === 'vn', can = !fav && (vn || key), inp = h('input', { type: 'search', value: L.q, placeholder: 'Tìm theo tên hoặc kiểu giọng', 'aria-label': 'Tìm giọng', enterkeyhint: 'search', oninput: e => { L.q = e.target.value; clearTimeout(L.t); L.t = setTimeout(() => search(), 600); } });
    setTimeout(() => { libList(); const sc = layer.querySelector('.sheet'); if (sc && !fav) sc.addEventListener('scroll', () => { if (lib === L && L.src !== 'fav' && L.more && !L.busy && !L.err && L.page < 40 && sc.scrollTop + sc.clientHeight > sc.scrollHeight - 500) search(true); }, { passive: true }); });
    return [head('Giọng tiếng ' + LANGS[L.lang], true, h('div', { class: 'tabs', role: 'tablist' }, ...[...(L.lang === 'vi' ? [['vn', 'VieNeu']] : []), ['fish', L.lang === 'vi' ? 'Fish' : 'Kho Fish'], ['fav', 'Yêu thích']].map(([k, n]) => h('button', { role: 'tab', 'aria-selected': String(L.src === k), onclick: () => openLib(k) }, n)))),
      can && h('div', { class: 'srch' }, icon('search'), inp),
      h('div', { class: 'fil' }, h('div', { class: 'seg sm', role: 'group', 'aria-label': 'Giọng nam hay nữ' }, ...Object.entries(GEN).map(([g, n]) => h('button', { 'aria-pressed': String(L.g === g), onclick: () => { if (L.g === g) return; L.g = g; L.items = []; L.more = false; setGen(g); stop(); renderSheet(); if (!fav) search(); } }, n))),
        can && h('div', { class: 'chips', role: 'group', 'aria-label': 'Lọc nhanh' }, ...Object.entries(vn ? VCHIP : CHIPS).map(([k, n]) => h('button', { 'data-k': k, 'aria-pressed': String(L.chip === k), onclick: e => { L.chip = L.chip === k ? '' : k; for (const x of e.currentTarget.parentNode.children) x.setAttribute('aria-pressed', String(x.dataset.k === L.chip)); search(); } }, n)))),
      can && !vn && h('button', { class: 'nv', role: 'switch', 'aria-checked': String(!L.lic), onclick: () => { L.lic = !L.lic; renderSheet(); search(); } }, h('span', { class: 'tx' }, h('b', {}, 'Thêm giọng người dùng tải lên'), h('span', { class: 'dim' }, L.lic ? 'Đang lấy giọng Fish cấp phép và giọng do AI thiết kế' : 'Nhiều hơn hẳn, nhưng có giọng bắt chước người thật')), h('span', { class: 'sw' })),
      L.lang === 'vi' && !fav && h('p', { class: 'dim', style: 'margin:10px 0 0' }, vn ? 'Không cần khóa. Đọc rõ, ít diễn cảm.' : 'Diễn được cảm xúc như các tiếng khác, dùng khóa Fish của bạn.'),
      h('div', { class: 'lib' }),
      h('div', { class: 'foot' }, h('button', { class: 'b p w', onclick: () => { view = 'edit'; stop(); renderSheet(); } }, 'Xong'))].filter(Boolean);
  }
  const num = n => Math.round(n).toLocaleString('vi-VN'), hour = t => { const d = new Date(t); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  function useView() {
    const u = usage(), today = u[dayOf()] || { n: 0, c: 0, p: 0, lim: [] }, days = Object.keys(u).sort().reverse().slice(0, 14), top = Math.max(1, ...days.map(d => u[d].n)), lim = Object.values(u).flatMap(d => d.lim.slice(0, 1).map(x => x.n));
    return [head('Lượng đã dùng', true),
      h('div', { class: 'c', style: 'margin-top:0' }, h('h3', {}, 'Hôm nay'), h('p', { class: 'big' }, num(today.n) + ' ký tự'), h('p', { class: 'dim' }, `${num(today.c)} lần tạo giọng.${today.p ? ` Model trả phí khoảng ${(today.p * 15 / 1e6).toFixed(3).replace('.', ',')} USD, tính theo giá S3 Pro.` : ''}`), today.lim[0] && h('p', { class: 'err' }, `Fish chặn lần đầu lúc ${hour(today.lim[0].t)}, khi đã dùng ${num(today.lim[0].n)} ký tự.`)),
      h('div', { class: 'c' }, h('h3', {}, 'Bạn thường bị chặn ở đâu'), h('p', { class: 'dim' }, lim.length ? `Đã bị chặn ${lim.length} ngày, thấp nhất ở ${num(Math.min(...lim))} ký tự, cao nhất ở ${num(Math.max(...lim))} ký tự.` : 'Chưa bị chặn lần nào. Fish không công bố con số, nên khi nào bị chặn thì tool ghi lại ở đây.')),
      days.length > 0 && h('div', { class: 'c' }, h('h3', {}, 'Những ngày gần đây'), ...days.map(d => h('div', { class: 'dayr' }, h('span', {}, d.slice(8) + '/' + d.slice(5, 7)), h('span', { class: 'tr' }, h('i', { style: `width:${Math.max(2, u[d].n / top * 100)}%` })), h('span', {}, num(u[d].n)), h('span', { class: 'fl' }, u[d].lim.length ? 'bị chặn' : '')))),
      h('p', { class: 'dim', style: 'margin-top:12px' }, 'Chỉ đếm trên máy này. Nghe lại câu cũ không tính. Chữ Trung, Nhật, Hàn mỗi chữ là một ký tự; tiếng Anh, Nga, Pháp tính cả dấu cách.')].filter(Boolean);
  }
  function pickView() {
    return [head('Dùng giọng này cho ai?', true), h('p', { class: 'dim' }, picked.name || 'Giọng vừa lấy từ Fish'), h('div', { style: 'height:12px' }), list(...voices().map((v, i) => h('button', { class: 'nv', onclick: () => { startDraft(i); addAlt(picked); renderSheet(); } }, h('span', { class: 'tx' }, h('b', {}, v.names.join(' / '))), icon('go'))), h('button', { class: 'nv', onclick: () => { startDraft(-1); addAlt(picked); renderSheet(); } }, h('span', { class: 'tx' }, 'Nhân vật mới'), icon('plus')))];
  }
  function phoneView() {
    const li = Object.entries(LANGS).map(([k, n]) => { const v = phoneVoice(k); return h('div', { class: 'nv', style: 'min-height:50px' }, h('span', { class: 'tx' }, 'Tiếng ' + n), h('span', { class: 'dim' }, v ? 'Có sẵn' : v === null ? 'Chưa có' : 'Chưa rõ'), v && h('button', { class: 'ib', 'aria-label': 'Nghe thử tiếng ' + n, onclick: () => preview({ names: [''], lang: k, id: '' }) }, icon('play'))); });
    return [head('Giọng của máy', true), list(...li), sec('Tải thêm tiếng'), h('p', { class: 'dim' }, 'Android: mở Cài đặt, tìm "chuyển văn bản thành giọng nói", vào phần cài đặt của công cụ đọc, chọn cài dữ liệu giọng nói rồi tải tiếng cần dùng. Xong thì tải lại trang.'), h('p', { class: 'dim', style: 'margin-top:8px' }, 'Tên mục có thể khác một chút tùy máy.')];
  }
  /* ---------- Nối với Tool Chat & Call: đọc tin ghi âm và cuộc gọi ----------
     Nhận 'ggdoc:say' { id, name, path, tel, items: [{ text, tone }] }, báo lại bằng 'ggdoc:state' { id, st, i, msg } */
  function voiceNamed(name, p) {
    const k = (String(p || '').match(/\/prompts\/([^/?#]+)/) || [])[1], all = load('chats', {}), own = all[k]?.voices || (k === cid ? voices() : []), n = norm(name || '');
    const find = l => l.find(v => v.names.some(x => norm(x) === n)) || l.find(v => v.names.some(x => x !== ALL && (nameRx(x).test(n) || nameRx(name).test(norm(x))))); if (!n) return null;
    const own1 = find(own); if (own1) { if (k) homeOf.set(own1, k); return own1; } return own.find(v => v.names[0] === ALL) || find(Object.values(all).sort((a, b) => b.t - a.t).flatMap(c => c.voices || [])) || null;
  }
  function spokenOf(it, v) {
    const raw = String(it.text || '').slice(0, 1500); let lang, text;
    if (rxAny.test(raw)) { text = clean(raw.replace(/[（(][^（()）]*[）)]/g, x => rxAny.test(x) ? x : ' ')); lang = rxCyr.test(text) && !rxCJK.test(text) ? 'ru' : rxHangul.test(text) ? 'ko' : rxKana.test(text) ? 'ja' : rxZh.test(text) ? 'zh' : v && /zh|ja/.test(v.lang) ? v.lang : 'zh'; }
    else { lang = latinLang(raw.replace(/[（(][^（()）]*[）)]/g, ' '), new Set(v && /en|fr/.test(v.lang) ? [v.lang] : [])) || 'vi'; text = lang === 'vi' ? cleanVi(raw) : cleanLatin(raw); }
    const vp = v?.lang === 'vi' && lang !== 'vi' && viPart((raw.match(/[（(]([^（()）]{2,300})[）)]\s*$/) || [])[1]); if (vp) { const cue = (raw.match(/^\s*((?:\[[^\]]{1,90}\]\s*)+)/) || [])[1] || ''; return { text: [...raw.matchAll(/[（(]([^（()）]{2,300})[）)]/g)].map(m => viPart(m[1])).filter(Boolean).join(' '), lang: 'vi', tone: String(it.tone || '').slice(0, 120), inner: cue + [...raw.matchAll(/[（(]([^（()）]{2,300})[）)]/g)].map(m => viPart(m[1])).filter(Boolean).join(' '), tr: '' }; }
    if (!/\p{L}/u.test(text)) return null; const foreign = rxAny.test(raw), noTr = raw.replace(/[（(][^（()）]*[）)]/g, x => foreign && !rxAny.test(x) ? ' ' : x), tone = String(it.tone || '').slice(0, 120);
    return { text, lang, tone, inner: noTr, tr: foreign || lang !== 'vi' ? (raw.match(/[（(]([^）)]{2,300})[）)]/) || [])[1] || '' : '' };
  }
  /* Diễn cảm như thoại trong truyện: chỉ dẫn AI ghi trong câu, gợi ý giọng, nội dung câu nói, tính cách, và cảm xúc còn đọng từ câu trước */
  let mood = { who: '', at: 0, wet: 0 };
  function actOut(ls, v, who) {
    if (mood.who !== who || Date.now() - mood.at > 24e4) mood = { who, at: 0, wet: 0 };
    ls.forEach((x, i) => {
      if (!cfg.feel) return Object.assign(x, { cues: [], rich: x.text, st: 0, rest: [], n: [...x.text].length });
      const ai = richOf('', x.inner, rxAny.test(x.inner) ? undefined : x.lang), l = { text: x.text, lang: x.lang, tr: x.tr, nar: x.tone, after: '', before: '', prev: '', i, turn: null, wet: mood.wet }, a = actOf(l, v), hint = tagCues(x.tone).slice(0, 2);
      let cues = a.cues, rich = a.rich;
      if (ai) { cues = ai.cues; rich = ai.rich; const own = !/^\s*\[/.test(rich) && (hint[0] || a.cues[0]); if (own) { cues = [own, ...cues]; rich = br(own) + ' ' + rich; } }
      else if (hint.length) { cues = [...new Set([...hint, ...a.cues])].slice(0, 3); rich = cues.map(br).join(' ') + ' ' + rich.replace(/^(?:\s*\[(?!gasping|sobbing|sniffling)[^\]]*\])+\s*/, ''); }
      Object.assign(x, { cues, rich, st: Math.max(a.st || 0, ai?.st || 0), rest: ai?.rest || [], tail: ai?.tail || 0, n: ai?.n || [...x.text].length });
      mood.wet = TEARY.test(cues.join()) || /sobbing|crying|begging|breaking/.test(cues.join()) ? Math.min(2, mood.wet + 1) : Math.max(0, mood.wet - .5); mood.at = Date.now();
    });
    return ls;
  }
  // Nhiều câu liền nhau tạo trong một lần để nối hơi, chỉ dẫn giống câu trước thì không ghi lại
  function joinOut(ls, v) {
    let text = '', last = '', said = 0, tail = 0, st = 0; const rest = [];
    ls.forEach((x, i) => { const cue = x.cues.join('|'), same = i && cue === last && !x.st && !x.rest.length && !SOUND.test(x.cues[0] || ''); if (tail) rest.push([said, tail]); for (const [p, q] of x.rest) rest.push([said + p, q]); tail = x.tail || 0; said += x.n; st = Math.max(st, x.st); if (i) text += (x.st > 1 ? ' [long-break] ' : ' [break] ') + (isVN(v.id) ? '\n' : ''); text += same ? x.text : (!cue && last ? br(baseOf(v) || 'back to a normal, relaxed tone') + ' ' : '') + x.rich; last = cue; });
    return { text, st, rest: rest.map(([p, q]) => [p / said, q]), w: ls.map(x => [...x.text].length + 3) };
  }
  /* Dáng giọng của từng người khi gọi điện, Tool Chat & Call rút từ System instructions rồi gửi sang.
     pace: slow | fast, pitch: low | high, volume: soft | loud, state: mới ngủ dậy, ốm, say... */
  const STATE = [[/ngủ dậy|ngái ngủ|vừa dậy|mới dậy|buồn ngủ|nửa đêm bị gọi/u, .92, .97, .78, 'just woke up, voice slightly hoarse and soft, drowsy'], [/ốm|bệnh|cảm (?:lạnh|cúm)|sốt|viêm họng/u, .92, .98, .85, 'sick, weak and hoarse, slightly congested'], [/say(?! sưa)|men rượu|uống rượu/u, .92, .99, 1, 'drunk, slurred'], [/vừa khóc|mới khóc|đang khóc|nghẹn/u, .94, 1, .85, 'voice thick after crying, holding it in'], [/đang chạy|thở dốc|hụt hơi|vừa chạy|tập (?:gym|luyện)/u, 1.05, 1.01, 1, 'out of breath, broken phrases'], [/nói (?:lén|nhỏ|thầm)|thì thầm|sợ (?:ai|người khác) nghe/u, .97, 1, .7, 'whispering'], [/mệt|kiệt sức|đuối/u, .93, .98, .85, 'tired, weary'], [/ồn|ngoài đường|quán bar|gió to/u, 1.02, 1.01, 1.12, 'raising the voice over background noise'], [/đang (?:giận|cáu)|bực|tức/u, 1.05, 1.01, 1.08, 'tense, irritated edge'], [/khàn/u, .97, .98, .9, 'hoarse, husky voice']];
  function wayOf(w) {
    if (!w || typeof w !== 'object') return null; let sp = { slow: .87, fast: 1.17 }[w.pace] || 1, rate = { low: .955, high: 1.045 }[w.pitch] || 1, vol = { soft: .78, loud: 1.15 }[w.volume] || 1; const st = String(w.state || '').normalize('NFC').toLowerCase().slice(0, 80), hit = STATE.find(x => x[0].test(st));
    const cue = [hit && hit[4], w.pace === 'slow' && 'speaking slowly, unhurried', w.pace === 'fast' && 'speaking fast, words tumbling out', w.pitch === 'low' && 'low, deep voice', w.pitch === 'high' && 'slightly high-pitched, bright voice', w.volume === 'soft' && !hit && 'speaking softly', w.volume === 'loud' && 'loud and clear'].filter(Boolean).slice(0, 3).join(', '); if (hit) { sp *= hit[1]; rate *= hit[2]; vol *= hit[3]; }
    /* phát nhanh chậm để đổi cao độ thì tốc độ nói bù lại cho khớp */
    return cue || sp !== 1 ? { sp: Math.round(Math.min(1.4, Math.max(.7, sp / rate)) * 100) / 100, say: sp, rate, vol, cue, slow: w.pace === 'slow', fast: w.pace === 'fast' } : null;
  }
  const inWay = (u, way) => (way && way.cue ? { ...u, text: br(way.cue) + ' ' + u.text, st: way.slow ? Math.max(1, u.st) : u.st } : u);
  async function sayOut(q) {
    const out = (st, i = 0, msg = '') => D.dispatchEvent(new CustomEvent('ggdoc:state', { detail: JSON.stringify({ id: q.id, st, i, msg }) }));
    stop(); const tk = token, v = voiceNamed(q.name, q.path), src = (Array.isArray(q.items) ? q.items : []).slice(0, 20), ls = actOut(src.map((x, i) => ({ ...spokenOf(x || {}, v), i })).filter(x => x.text), v, norm(q.name || ''));
    if (!ls.length) return out('error', 0, 'Không có lời thoại nào để đọc.'); telNow = !!q.tel; const way = cfg.feel === false ? null : wayOf(q.way); out('load');
    try {
      let msg = '', left = ls;
      if (useFish(v)) {
        // Chia thành đoạn vừa phải: đoạn đầu ngắn cho kịp lượt nói, các đoạn sau tạo song song
        const room = isVN(v.id) ? 880 : ls[0].lang === 'zh' || ls[0].lang === 'ja' || ls[0].lang === 'ko' ? 90 : 220, gs = []; for (const x of ls) { const g = gs[gs.length - 1]; if (g && g[0].lang === x.lang && g.reduce((n, y) => n + y.text.length, 0) + x.text.length <= (q.tel && gs.length === 1 ? room / 3 : room)) g.push(x); else gs.push([x]); }
        const us = gs.map(g => inWay(joinOut(g, v), way)), clips = us.map((u, i) => fishClip(u.text, gs[i][0].lang, v.id, i === 0, way?.sp)); clips.forEach(p => p.catch(() => {})); setState('load');
        for (let k = 0; k < gs.length; k++) {
          let b; try { b = await clips[k]; } catch (e) { if (tk !== token) return; msg = e.code === -2 ? 'Fish đang nghỉ một lát.' : e.message; break; } if (tk !== token) return;
          setState('play'); out('play', gs[k][0].i); await playBuf(b, tk, us[k].w, 0, n => out('play', gs[k][n].i), us[k].st, us[k].rest, way); if (tk !== token) return; left = ls.slice(ls.indexOf(gs[k][gs[k].length - 1]) + 1); if (left.length) await new Promise(z => setTimeout(z, us[k].st > 1 ? 650 : way?.fast ? 60 : way?.slow ? 520 : 260));
        }
      }
      for (const x of left) { if (tk !== token) return; setState('play'); out('play', x.i, msg); msg = ''; const pf = phoneFeel(x.cues.join()); await playPhone(x.text, x.lang, tk, way ? [pf[0] * way.say, Math.min(1.6, Math.max(.6, pf[1] * way.rate ** 3)), Math.min(1, pf[2] * way.vol)] : pf); await new Promise(z => setTimeout(z, way?.fast ? 60 : way?.slow ? 480 : 250)); }
      if (tk === token) out('done');
    } catch (e) { if (tk === token) out('error', 0, e.message || 'Không phát được.'); }
    finally { if (tk === token) { telNow = false; setState('idle'); } else out('stop'); }
  }
  const heed = (n, f) => D.addEventListener(n, e => { let q; try { q = JSON.parse(e.detail); } catch { return; } if (q && typeof q === 'object') f(q); });
  heed('ggdoc:who', q => {
    const n = norm(String(q.name || '')).slice(0, 60), x = n && readType(String(q.text || '').normalize('NFC').slice(0, 12000)); if (!x || JSON.stringify(guests[n]?.t) === JSON.stringify(x.t)) return;
    guests = { ...load('guests', {}), [n]: { ...x, at: Date.now() } }; const ks = Object.keys(guests); if (ks.length > 80) delete guests[ks.sort((a, b) => guests[a].at - guests[b].at)[0]]; save('guests', guests);
  });
  // Tool Chat & Call hỏi char nói tiếng gì
  heed('ggdoc:ask', q => { const v = voiceNamed(q.name, q.path); if (v) D.dispatchEvent(new CustomEvent('ggdoc:info', { detail: JSON.stringify({ name: q.name, lang: v.lang || '' }) })); });
  heed('ggdoc:say', q => { if (typeof q.id === 'string') sayOut(q); });
  // Tạo sẵn câu bắt máy trong lúc còn đổ chuông
  heed('ggdoc:warm', q => {
    const v = voiceNamed(q.name, q.path); if (!useFish(v)) return; const keep = mood; mood = { ...mood };
    try { const ls = actOut((Array.isArray(q.items) ? q.items : []).slice(0, 2).map((x, i) => ({ ...spokenOf(x || {}, v), i })).filter(x => x.text), v, norm(q.name || '')); const way = cfg.feel === false ? null : wayOf(q.way); if (ls.length) fishClip(inWay(joinOut(ls, v), way).text, ls[0].lang, v.id, false, way?.sp).catch(() => {}); } catch {} mood = keep;
  });
  heed('ggdoc:stop', () => { if (!Q && busy()) stop(); });
  // Mở trang chọn giọng của đúng nhân vật
  heed('ggdoc:voice', q => { const n = tidy(String(q.name || '')).slice(0, 40), i = voices().findIndex(v => v.names.some(x => norm(x) === norm(n))); openSheet(); startDraft(i); if (i < 0) draft.names = n; renderSheet(); });
  D.documentElement.setAttribute('data-ggdoc', '2.19.0');

  theme(); place(); setState('idle'); for (const ms of [1500, 4000, 9000]) setTimeout(dodge, ms); setInterval(theme, 5000);
  try { GM_registerMenuCommand('Mở Đọc Thoại', () => openSheet()); } catch {}
})();

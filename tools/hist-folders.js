/* ===================== v3.119 · THƯ MỤC CHO LỊCH SỬ PHIÊN (trang History + menu trái) =====================
   Module ĐỘC LẬP (IIFE riêng, try/catch riêng) — không dùng biến nào của phần còn lại, nên lỗi ở đây không lan sang tính năng khác.
   Nguyên tắc an toàn:
   - KHÔNG di chuyển / sửa / xóa thẻ gốc của AI Studio (Angular quản lý). Chỉ thêm khung riêng (data-lmp) và ẩn thẻ gốc bằng thuộc tính + CSS.
   - Mở phiên trong thư mục → bấm ngầm vào thẻ gốc (giữ định tuyến SPA); thẻ gốc chưa tải thì mở thẳng /prompts/<id>.
   - Trang History: kiểu Drive — mục gốc hiện thẻ thư mục + các phiên chưa xếp; mở thư mục thì chỉ hiện phiên bên trong; đang gõ tìm trong ô Search gốc thì hiện tất cả phiên khớp.
   - Chỉ theo dõi vùng cần thiết, gộp nhịp, so chữ ký trước khi vẽ lại, tạm dừng khi tab ẩn.
   - Dữ liệu lưu cục bộ (GM_setValue / localStorage), khóa "lmp:hf1" (dùng chung cho menu trái & trang History). Dọn sạch khi bản script bị thay thế. */
;(function(){
 try{
  "use strict";
  if(window.__LMP_HF_STOP__)try{window.__LMP_HF_STOP__()}catch(e){}
  const KEY="lmp:hf1",ID_RE=/\/prompts\/([^/?#]+)/,SKIP_ID=/^new_chat$/i,MIME="text/x-lmp-hf";
  const COLORS=["#6f8fc9","#d98aa6","#e0a64a","#6fb58f","#9a86d6","#d17b5b"];
  const A_SEL='a[href*="/prompts/"]';
  let st=null,nav=null,sidePanel=null,libPanel=null,fabEl=null,sheetEl=null,sheetOpen=false,libMode="",moS=null,moL=null,tm=0,busy=false,editing=false,menuEl=null,dragKey=null,sigS="",sigL="",q="",stopped=false,view="",lastPath="";
  const timers=[],offs=[];

  /* ---------- lưu trữ ---------- */
  const load=()=>{
   let v=null;
   try{const r=typeof GM_getValue==="function"?GM_getValue(KEY):localStorage.getItem(KEY);v=r==null?null:JSON.parse(r)}catch(e){v=null}
   if(!v||typeof v!=="object"||!Array.isArray(v.f)||typeof v.m!=="object"||!v.m)v={v:1,f:[],m:{}};
   return v;
  };
  let saveT=0;
  const save=()=>{
   clearTimeout(saveT);
   saveT=setTimeout(()=>{
    const s=JSON.stringify(st);
    try{if(typeof GM_setValue==="function"){GM_setValue(KEY,s);return}}catch(e){}
    try{localStorage.setItem(KEY,s)}catch(e){}
   },120);
  };
  const uid=()=>"f"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d");
  const tkey=t=>"t:"+norm(t).slice(0,120);
  /* một phiên được nhận diện bằng id (ưu tiên) hoặc tiêu đề; chuyển khóa tiêu đề → id khi thấy id */
  const entryKey=it=>{
   const tk=tkey(it.t);
   if(it.id){
    if(st.m[it.id])return it.id;
    if(st.m[tk]){st.m[it.id]=st.m[tk];delete st.m[tk];save();return it.id}
    return it.id;
   }
   return tk;
  };
  const lookupKey=it=>it.id&&st.m[it.id]?it.id:(st.m[tkey(it.t)]?tkey(it.t):null);
  const folderOf=it=>{const k=lookupKey(it);return k?st.f.find(f=>f.id===st.m[k].f)||null:null};
  const inFolder=fid=>Object.keys(st.m).filter(k=>st.m[k].f===fid);
  /* v3.118.193 · màu nhấn của phiên: phiên nằm trong thư mục nào thì dải mảnh trên cùng trang mang màu thư mục đó (tắt/bật trong menu ⋮ của thư mục) */
  const accent=()=>{
   try{
    const R=document.documentElement,id=curId(),e=id&&st&&st.m[id],f=e&&st.f.find(x=>x.id===e.f);
    if(f&&st.a!==0&&!isLib()){const c=COLORS[f.c%COLORS.length];if(R.getAttribute("data-lmp-hfa")!==c){R.setAttribute("data-lmp-hfa",c);R.style.setProperty("--lmp-hfa",c)}}
    else if(R.hasAttribute("data-lmp-hfa")){R.removeAttribute("data-lmp-hfa");R.style.removeProperty("--lmp-hfa")}
   }catch(x){}
  };

  /* ---------- đọc thẻ ---------- */
  const getNav=()=>document.querySelector("nav:has(ms-nav-items-v2)")||document.querySelector("nav");
  const isLib=()=>/\/library(\/|$)/.test(location.pathname);
  const curId=()=>{const m=ID_RE.exec(location.pathname);return m&&!SKIP_ID.test(m[1])?m[1]:""};
  const textLines=c=>{
   const out=[],w=document.createTreeWalker(c,4);let n;
   while((n=w.nextNode())){
    const p=n.parentElement;
    if(!p||p.closest('[data-lmp],script,style,.material-symbols-outlined,.material-symbols-rounded,.material-icons,mat-icon,[class*="icon" i]'))continue;
    const t=n.nodeValue.replace(/\s+/g," ").trim();if(t)out.push(t);
   }
   return out;
  };
  const idOfEl=c=>{
   const a=c.matches&&c.matches(A_SEL)?c:(c.querySelector(A_SEL)||(c.closest&&c.closest(A_SEL)));
   if(!a)return{a:null,id:""};
   const m=ID_RE.exec(a.getAttribute("href")||"");
   return{a,id:m&&!SKIP_ID.test(m[1])?m[1]:""};
  };
  /* menu trái */
  const sideItems=()=>{
   if(!nav)return[];
   const out=[],seen=new Set();
   for(const a of nav.querySelectorAll(A_SEL)){
    if(a.closest("[data-lmp]"))continue;
    const m=ID_RE.exec(a.getAttribute("href")||"");
    if(!m||SKIP_ID.test(m[1])||seen.has(m[1]))continue;
    seen.add(m[1]);
    const te=a.querySelector(".nav-item-main-text")||a;
    out.push({id:m[1],a,el:a,href:a.getAttribute("href"),t:(te.textContent||"").replace(/\s+/g," ").trim()});
   }
   return out;
  };
  /* trang History: thẻ do phần theme đã đánh dấu (data-lmp-lib="card"); không có thì dò theo liên kết /prompts/ */
  const libItems=()=>{
   if(!isLib())return[];
   let cs=[...document.querySelectorAll('[data-lmp-lib="card"]')].filter(c=>!c.closest("[data-lmp]")&&!(c.parentElement&&c.parentElement.closest('[data-lmp-lib="card"]')));
   if(!cs.length){
    const set=new Set();
    for(const a of document.querySelectorAll(A_SEL)){
     if(a.closest("[data-lmp],nav,.cdk-overlay-container"))continue;
     const c=a.closest('tr,mat-row,[role="row"],li,mat-card,[class*="card" i]')||a.parentElement;
     if(c&&!c.closest("[data-lmp]"))set.add(c);
    }
    cs=[...set].filter(c=>![...set].some(o=>o!==c&&c.contains(o)));
   }
   const out=[],seen=new Set();
   for(const c of cs){
    const ln=textLines(c);if(!ln.length)continue;
    const ui=ln.findIndex(x=>/^updated\b/i.test(x));
    const t=ln[0],{a,id}=idOfEl(c);
    const sub=(ui>1?ln.slice(1,ui):ln.slice(1,3)).join(" ").slice(0,160);
    let u=ui>=0?(ln[ui].replace(/^updated\b[:\s]*/i,"")||ln.slice(ui+1).join(" ")):"";u=u.slice(0,40);
    const k=id||tkey(t);if(seen.has(k))continue;seen.add(k);
    out.push({id,a,el:c,t,s:sub,u,href:a?a.getAttribute("href"):""});
   }
   return out;
  };
  /* hàng gốc = tổ tiên cao nhất chỉ chứa đúng 1 mục (không ẩn lây tiêu đề / nút anh em) */
  const rowOf=(el,sel,root)=>{
   let r=el;
   while(r.parentElement&&r.parentElement!==root&&r.parentElement!==document.body){
    const p=r.parentElement;
    if(p.querySelectorAll(sel).length!==1)break;
    if(Array.from(p.children).some(c=>c!==r&&!c.hasAttribute("data-lmp")&&(c.textContent||"").trim()))break;
    r=p;
   }
   return r;
  };
  const insertionPoint=(els,sel,root)=>{
   if(!els.length)return null;
   const first=els[0],last=els[els.length-1];
   if(first===last)return rowOf(first,sel,root);
   let p=first;
   while(p&&p!==root&&!p.contains(last))p=p.parentElement;
   if(!p||p===first)return rowOf(first,sel,root);
   let c=first;while(c.parentElement&&c.parentElement!==p)c=c.parentElement;
   return c;
  };
  /* ô Search gốc của trang History */
  const nativeSearch=()=>{
   for(const i of document.querySelectorAll('input[type="search"],input[type="text"],input:not([type])')){
    if(i.closest("[data-lmp],nav,.cdk-overlay-container"))continue;
    const h=(i.getAttribute("placeholder")||"")+" "+(i.getAttribute("aria-label")||"");
    if(/search|tìm/i.test(h))return i;
   }
   return null;
  };

  /* ---------- CSS ---------- */
  const CSS=`
[data-lmp-fh]{display:none!important}
[data-lmp-fx]{display:none!important}
.lmp-hf,.lmp-hf *{box-sizing:border-box}
.lmp-hf button{font:inherit;color:inherit;cursor:pointer}
.lmp-hf-svg{flex:none;display:block}
/* ---- menu trái (cùng vibe thẻ airmail của History) ---- */
.lmp-hf{position:relative;min-width:0;max-width:100%;overflow:hidden;margin:8px 6px 10px;padding:14px 10px 10px;border-radius:22px;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 55%,transparent));background-color:var(--v13-glass,color-mix(in srgb,var(--bg-card,#fff) 64%,transparent));background-image:var(--v13-sheen,none),var(--airmail,none);background-size:100% 100%,calc(100% - 64px) 3px;background-position:0 0,32px 7px;background-repeat:no-repeat;box-shadow:var(--v13-rim,none),var(--v15-sh,0 8px 20px -10px rgb(0 0 0 / .3));-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);font:13px/1.35 var(--font-ui,system-ui,sans-serif);color:var(--text-normal,inherit);user-select:none;-webkit-user-select:none}
.lmp-hf-top{display:flex;align-items:center;gap:8px;margin:2px 2px 8px}
.lmp-hf-kick{flex:1;min-width:0;display:flex;align-items:center;gap:7px;overflow:hidden;white-space:nowrap;font:700 10.5px/1.2 var(--font-mono,ui-monospace,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--text-muted,#7b8794)}
.lmp-hf-kick::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:var(--pop,#6f8fc9);box-shadow:0 0 0 2px var(--sky-soft,#dbe7ff)}
.lmp-hf-kick::after{content:"";flex:1;min-width:10px;border-top:1px dashed color-mix(in srgb,var(--sky-deep,#6f8fc9) 40%,transparent)}
.lmp-hf-add{flex:none;display:grid;place-items:center;width:34px;height:34px;padding:0;border-radius:50%;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent));background-color:var(--v13-glass,color-mix(in srgb,var(--bg-card,#fff) 64%,transparent));background-image:var(--v13-sheen,none);box-shadow:var(--v13-rim,none),0 6px 12px -8px rgb(var(--sh,40 60 90) / .35);color:var(--pop-deep,var(--text-normal,#334))}
.lmp-hf-add:active{transform:scale(.94)}
.lmp-hf-sw{position:relative;display:flex;align-items:center;margin:0 2px 8px}
.lmp-hf-sw .lmp-hf-svg{position:absolute;left:12px;opacity:.55;pointer-events:none}
.lmp-hf-q{width:100%;min-width:0;height:38px;padding:0 12px 0 34px;border-radius:999px;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent));background:color-mix(in srgb,var(--bg-card,#fff) 72%,transparent);color:inherit;font:inherit;outline:none;user-select:text;-webkit-user-select:text;text-overflow:ellipsis}
.lmp-hf-q:focus{border-color:var(--pop,#6f8fc9);box-shadow:0 0 0 3px color-mix(in srgb,var(--pop,#6f8fc9) 22%,transparent)}
.lmp-hf-q::placeholder{color:var(--text-muted,#7b8794)}
.lmp-hf-q::-webkit-search-cancel-button{-webkit-appearance:none}
.lmp-hf-list{display:grid;grid-template-columns:minmax(0,1fr);gap:5px}
.lmp-hf-f{min-width:0;overflow:hidden;border-radius:16px;border:.6px solid transparent;background:color-mix(in srgb,var(--bg-card,#fff) 40%,transparent);transition:border-color .2s,background-color .2s}
.lmp-hf-f.is-open{background:color-mix(in srgb,var(--bg-card,#fff) 58%,transparent);border-color:color-mix(in srgb,var(--c,#6f8fc9) 24%,transparent)}
.lmp-hf-f.is-over{border-color:var(--pop,#6f8fc9);background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent);box-shadow:0 0 0 2px color-mix(in srgb,var(--pop,#6f8fc9) 35%,transparent)}
.lmp-hf-h{display:flex;align-items:center;gap:9px;min-height:42px;padding:5px 4px 5px 7px;border-radius:16px;cursor:pointer}
@media (hover:hover){.lmp-hf-h:hover{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 55%,transparent)}}
.lmp-hf-ic{flex:none;width:28px;height:28px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--c,#6f8fc9) 22%,transparent);color:var(--c,#6f8fc9);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c,#6f8fc9) 30%,transparent)}
.lmp-hf-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;font-size:13.5px;color:var(--ink,var(--text-normal,inherit))}
.lmp-hf-nm-in{flex:1;min-width:0;height:30px;padding:0 8px;border-radius:9px;border:1px solid var(--pop,#6f8fc9);background:var(--bg-card,#fff);color:inherit;font:inherit;outline:none;user-select:text;-webkit-user-select:text}
.lmp-hf-n{flex:none;min-width:20px;padding:3px 6px;border-radius:999px;text-align:center;background:color-mix(in srgb,var(--c,#6f8fc9) 16%,transparent);font:700 10.5px/1 var(--font-mono,ui-monospace,monospace);color:var(--text-normal,inherit)}
.lmp-hf-car{flex:none;display:grid;place-items:center;width:18px;opacity:.6;transition:transform .2s}
.lmp-hf-f.is-open>.lmp-hf-h .lmp-hf-car{transform:rotate(90deg)}
.lmp-hf-b{flex:none;display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:transparent;font-size:15px;line-height:1;opacity:.7;color:var(--icon,inherit)}
.lmp-hf-b:hover,.lmp-hf-b:focus-visible{opacity:1;background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
.lmp-hf-items{display:none;min-width:0;margin:0 8px 8px 20px;padding-left:10px;border-left:2px solid color-mix(in srgb,var(--c,#6f8fc9) 45%,transparent)}
.lmp-hf-f.is-open>.lmp-hf-items{display:block}
.lmp-hf-i{display:flex;align-items:center;gap:4px;min-height:36px;padding:3px 3px 3px 9px;margin:2px 0;border-radius:12px;border:.6px solid transparent;color:inherit;text-decoration:none;cursor:pointer;font-size:13px}
@media (hover:hover){.lmp-hf-i:hover{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 60%,transparent)}}
.lmp-hf-i.is-on{background:var(--tab-ai,var(--sky-soft,#dbe7ff));border-color:color-mix(in srgb,var(--pop,#6f8fc9) 38%,transparent);box-shadow:inset 3px 0 0 var(--pop,#6f8fc9);font-weight:700}
.lmp-hf-i.is-drag{opacity:.45}
.lmp-hf-i .lmp-hf-b{width:26px;height:26px;font-size:13px;opacity:.5}
.lmp-hf-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hf-e{margin:2px 0 4px;padding:9px 10px;border:1.5px dashed color-mix(in srgb,var(--sky-deep,#6f8fc9) 30%,transparent);border-radius:12px;text-align:center;font-size:12px;color:var(--text-muted,#7b8794)}
.lmp-hf-list>.lmp-hf-e{margin:0;padding:16px 10px}
.lmp-hf-un{display:none;margin-top:8px;padding:12px;border:1.5px dashed color-mix(in srgb,var(--pop,#6f8fc9) 60%,transparent);border-radius:14px;text-align:center;font-size:12px}
.lmp-hf.is-drag .lmp-hf-un{display:block}
.lmp-hf.is-drag .lmp-hf-un.is-over{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
/* ---- trang History ---- */
.lmp-hl{display:block;margin:14px 0 12px;font:14px/1.4 var(--font-ui,system-ui,sans-serif);color:var(--text-normal,inherit);user-select:none;-webkit-user-select:none}
.lmp-hl *{box-sizing:border-box}
.lmp-hl button{font:inherit;color:inherit;cursor:pointer}
.lmp-hl-bar{display:flex;align-items:center;gap:10px;margin:0 2px 10px;min-height:34px}
.lmp-hl-kick{flex:1;min-width:0;font:700 11px/1.2 var(--font-mono,ui-monospace,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--text-muted,#7b8794);display:flex;align-items:center;gap:8px;overflow:hidden;white-space:nowrap}
.lmp-hl-kick::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;background:var(--pop,#6f8fc9);box-shadow:0 0 0 2px var(--sky-soft,#dbe7ff)}
.lmp-hl-kick::after{content:"";flex:1;min-width:12px;border-top:1px dashed color-mix(in srgb,var(--sky-deep,#6f8fc9) 40%,transparent)}
.lmp-hl-pill{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 14px;border-radius:999px;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent));background-color:var(--v13-glass,color-mix(in srgb,var(--bg-card,#fff) 64%,transparent));background-image:var(--v13-sheen,none);box-shadow:var(--v13-rim,none),0 6px 12px -8px rgb(var(--sh,40 60 90) / .35);font-weight:700;font-size:13px;color:var(--pop-deep,var(--text-normal,#334))}
.lmp-hl-pill:active{transform:scale(.97)}
.lmp-hl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.lmp-hl-card{position:relative;display:flex;align-items:center;gap:12px;min-height:74px;padding:16px 10px 14px 14px;border-radius:22px;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent));background-color:var(--v13-glass,color-mix(in srgb,var(--bg-card,#fff) 64%,transparent));background-image:var(--v13-sheen,none),var(--airmail,none);background-size:100% 100%,calc(100% - 64px) 3px;background-position:0 0,32px 7px;background-repeat:no-repeat;box-shadow:var(--v13-rim,none),var(--v15-sh,0 8px 20px -10px rgb(0 0 0 / .3));-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);cursor:pointer;transition:transform .25s ease,box-shadow .3s ease,border-color .2s}
@media (hover:hover){.lmp-hl-card:hover{transform:translateY(-1px)}}
.lmp-hl-card:active{transform:scale(.985)}
.lmp-hl-card.is-over{border-color:var(--pop,#6f8fc9);box-shadow:0 0 0 2px color-mix(in srgb,var(--pop,#6f8fc9) 45%,transparent),var(--v15-sh,none)}
.lmp-hl-ic{flex:none;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--c,#6f8fc9) 22%,transparent);color:var(--c,#6f8fc9);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c,#6f8fc9) 32%,transparent)}
.lmp-hl-tx{flex:1;min-width:0}
.lmp-hl-nm{font-family:var(--font-display,var(--font-ui,inherit));font-weight:700;font-size:15px;line-height:1.25;color:var(--ink,var(--text-normal,inherit));overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}
.lmp-hl-ct{margin-top:2px;font:600 11px/1.2 var(--font-mono,ui-monospace,monospace);color:var(--text-muted,#7b8794)}
.lmp-hl-mo{flex:none;width:34px;height:34px;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;color:var(--icon,inherit);font-size:20px;line-height:1;letter-spacing:0}
.lmp-hl-mo:hover{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 70%,transparent)}
.lmp-hl-new{border-style:dashed;background-image:none;box-shadow:none;justify-content:center;color:var(--text-muted,#7b8794);font-weight:600;min-height:74px;padding:10px}
.lmp-hl-back{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 14px 0 10px;border-radius:999px;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent));background-color:var(--v13-glass,color-mix(in srgb,var(--bg-card,#fff) 64%,transparent));font-weight:700;font-size:13px}
.lmp-hl-cur{flex:1;min-width:0;display:flex;align-items:center;gap:10px}
.lmp-hl-cur .lmp-hl-ic{width:34px;height:34px;border-radius:11px}
.lmp-hl-cur .lmp-hl-nm{font-size:17px;-webkit-line-clamp:1}
.lmp-hl-list{display:grid;gap:10px}
.lmp-hl-item{position:relative;display:block;padding:22px 16px 12px;border-radius:22px;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent));background-color:var(--v13-glass,color-mix(in srgb,var(--bg-card,#fff) 64%,transparent));background-image:var(--v13-sheen,none),var(--airmail,none);background-size:100% 100%,calc(100% - 96px) 3px;background-position:0 0,48px 8px;background-repeat:no-repeat;box-shadow:var(--v13-rim,none),var(--v15-sh,0 8px 20px -10px rgb(0 0 0 / .3));-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);color:inherit;text-decoration:none;cursor:pointer;transition:transform .25s ease}
@media (hover:hover){.lmp-hl-item:hover{transform:translateY(-1px)}}
.lmp-hl-item:active{transform:scale(.992)}
.lmp-hl-item.is-drag{opacity:.45}
.lmp-hl-it{display:flex;align-items:center;gap:8px}
.lmp-hl-it b{flex:1;min-width:0;font-weight:700;font-size:16px;color:var(--ink,var(--text-normal,inherit));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hl-is{margin-top:3px;font-size:13px;color:var(--text-normal,inherit);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hl-iu{margin-top:10px;padding-top:9px;border-top:1px dashed var(--nv-stitch,color-mix(in srgb,var(--sky-deep,#6f8fc9) 35%,transparent));display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--text-muted,#7b8794)}
.lmp-hl-x{flex:none;width:32px;height:32px;border:0;border-radius:50%;background:transparent;font-size:15px;opacity:.7}
.lmp-hl-x:hover{opacity:1;background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 70%,transparent)}
.lmp-hl-empty{padding:26px 12px;text-align:center;font-size:13px;color:var(--text-muted,#7b8794);border:1.5px dashed color-mix(in srgb,var(--sky-deep,#6f8fc9) 35%,transparent);border-radius:20px}
.lmp-hl-un{display:none;margin-top:10px;padding:13px;border:1.5px dashed color-mix(in srgb,var(--pop,#6f8fc9) 60%,transparent);border-radius:18px;text-align:center;font-size:13px}
.lmp-hl.is-drag .lmp-hl-un{display:block}
.lmp-hl.is-drag .lmp-hl-un.is-over{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
.lmp-hl-tip{margin:8px 4px 0;font-size:11.5px;color:var(--text-muted,#7b8794)}
/* tờ nổi (khi không thể chèn khung vào bố cục trang) */
.lmp-hl-fab{position:fixed;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:2147481000;display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 16px 0 13px;border-radius:999px;border:.6px solid var(--nv-edge,color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent));background-color:color-mix(in srgb,var(--bg-card,#fff) 84%,transparent);-webkit-backdrop-filter:blur(14px) saturate(1.5);backdrop-filter:blur(14px) saturate(1.5);box-shadow:0 10px 24px -10px rgb(var(--sh,40 60 90) / .45);font:700 13px/1 var(--font-ui,system-ui,sans-serif);color:var(--pop-deep,var(--text-normal,#334));cursor:pointer}
.lmp-hl-fab:active{transform:scale(.96)}
.lmp-hl-sheet{position:fixed;inset:0;z-index:2147481500}
.lmp-hl-bd{position:absolute;inset:0;background:rgb(20 30 50 / .34)}
.lmp-hl-sh{position:absolute;left:0;right:0;bottom:0;max-height:84vh;overflow:auto;overscroll-behavior:contain;padding:34px 14px calc(env(safe-area-inset-bottom,0px) + 18px);border-radius:26px 26px 0 0;background-color:color-mix(in srgb,var(--bg-card,#fff) 95%,transparent);background-image:var(--airmail,none),var(--v13-sheen,none);background-size:calc(100% - 96px) 3px,100% 100%;background-position:48px 10px,0 0;background-repeat:no-repeat;box-shadow:0 -14px 40px rgb(0 0 0 / .25);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);animation:lmp-hl-up .22s ease-out}
@keyframes lmp-hl-up{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.lmp-hl-grab{position:absolute;left:50%;top:10px;width:40px;height:4px;margin-left:-20px;border-radius:4px;background:color-mix(in srgb,var(--text-muted,#7b8794) 45%,transparent)}
.lmp-hl-close{position:absolute;right:10px;top:8px;width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:15px;cursor:pointer;opacity:.7}
.lmp-hl.is-sheet{margin:0}
.lmp-hl-sub{margin:16px 4px 8px;font:700 10.5px/1.2 var(--font-mono,ui-monospace,monospace);letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted,#7b8794)}
.lmp-hl-rows{display:grid;gap:6px}
.lmp-hl-row{display:flex;align-items:center;gap:4px;border-radius:16px;border:.6px solid color-mix(in srgb,var(--line-strong,#8aa0c8) 38%,transparent);background:color-mix(in srgb,var(--bg-card,#fff) 60%,transparent)}
.lmp-hl-rt{flex:1;min-width:0;display:block;padding:10px 6px 10px 14px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.lmp-hl-rt b{display:block;font-weight:700;font-size:14.5px;color:var(--ink,var(--text-normal,inherit));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hl-rt small{display:block;margin-top:2px;font-size:12px;color:var(--text-muted,#7b8794);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hl-rm{flex:none;display:grid;place-items:center;width:44px;height:44px;margin-right:4px;border:0;border-radius:14px;background:transparent;color:var(--pop,#6f8fc9);cursor:pointer}
.lmp-hl-rm:active{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
/* menu nổi */
.lmp-hf-menu{position:fixed;z-index:2147483000;min-width:190px;max-width:270px;max-height:60vh;overflow:auto;padding:6px;border-radius:16px;border:.6px solid var(--nv-edge,var(--line-strong,#8aa0c8));background:color-mix(in srgb,var(--bg-card,#fff) 94%,transparent);color:var(--text-normal,#222);box-shadow:0 14px 34px rgb(0 0 0 / .28);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);font:14px/1.35 var(--font-ui,system-ui,sans-serif)}
.lmp-hf-menu .t{padding:4px 8px 6px;font-size:11px;opacity:.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hf-menu button{display:flex;align-items:center;gap:8px;width:100%;min-height:38px;padding:5px 10px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.lmp-hf-menu button:hover{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
.lmp-hf-menu button.is-cur{font-weight:700}
.lmp-hf-menu .sw{flex:none;width:11px;height:11px;border-radius:4px;background:var(--c,#6f8fc9)}
.lmp-hf-menu hr{border:0;border-top:1px solid color-mix(in srgb,var(--line-strong,#8aa0c8) 40%,transparent);margin:4px 0}
@media (prefers-reduced-motion:reduce){.lmp-hf-car,.lmp-hl-card,.lmp-hl-item{transition:none}}
html[data-lmp-hfa]::before{content:"";position:fixed;left:0;right:0;top:0;height:3px;z-index:2147480000;pointer-events:none;background:linear-gradient(90deg,transparent,var(--lmp-hfa) 14%,var(--lmp-hfa) 86%,transparent);opacity:.9;box-shadow:0 0 10px color-mix(in srgb,var(--lmp-hfa) 55%,transparent)}
`;
  let styleEl=null;
  const ensureStyle=()=>{
   if(styleEl&&styleEl.isConnected)return;
   styleEl=document.createElement("style");styleEl.setAttribute("data-lmp","hf-css");styleEl.textContent=CSS;
   (document.head||document.documentElement).appendChild(styleEl);
  };

  /* ---------- tiện ích DOM ---------- */
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const SVGNS="http://www.w3.org/2000/svg";
  const svgFolder=(sz,fill)=>{
   const s=document.createElementNS(SVGNS,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("width",sz);s.setAttribute("height",sz);s.setAttribute("aria-hidden","true");s.setAttribute("class","lmp-hf-svg");
   const p=document.createElementNS(SVGNS,"path");p.setAttribute("d","M3 7a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z");
   p.setAttribute("fill",fill?"currentColor":"none");p.setAttribute("fill-opacity",".25");p.setAttribute("stroke","currentColor");p.setAttribute("stroke-width","1.7");p.setAttribute("stroke-linejoin","round");
   s.appendChild(p);return s;
  };
  const svgIcon=(sz,d,w)=>{
   const s=document.createElementNS(SVGNS,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("width",sz);s.setAttribute("height",sz);s.setAttribute("aria-hidden","true");s.setAttribute("class","lmp-hf-svg");
   const p=document.createElementNS(SVGNS,"path");p.setAttribute("d",d);p.setAttribute("fill","none");p.setAttribute("stroke","currentColor");p.setAttribute("stroke-width",w||2);p.setAttribute("stroke-linecap","round");p.setAttribute("stroke-linejoin","round");
   s.appendChild(p);return s;
  };
  const svgPlus=sz=>svgIcon(sz,"M12 5v14M5 12h14",2.2);
  const svgChev=sz=>svgIcon(sz,"M9 6l6 6-6 6",2.2);
  const svgSearch=sz=>svgIcon(sz,"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",2);
  const closeMenu=()=>{if(menuEl){menuEl.remove();menuEl=null}};
  const place=(m,x,y)=>{
   document.body.appendChild(m);
   const w=m.offsetWidth,h=m.offsetHeight;
   m.style.left=Math.max(6,Math.min(x,innerWidth-w-6))+"px";
   m.style.top=Math.max(6,Math.min(y,innerHeight-h-6))+"px";
   menuEl=m;
  };

  /* ---------- thao tác dữ liệu ---------- */
  const toItem=it=>({id:it.id||"",t:it.t||"",s:it.s||"",u:it.u||""});
  const assign=(it,fid)=>{
   if(!it||!(it.id||it.t))return;
   const k=entryKey(it),old=st.m[k];
   if(!fid){if(old){delete st.m[k];save();renderAll(true)}return}
   if(old&&old.f===fid){old.t=it.t||old.t;old.s=it.s||old.s;old.u=it.u||old.u;save();return}
   st.m[k]={f:fid,t:it.t||(old&&old.t)||k,s:it.s||(old&&old.s)||"",u:it.u||(old&&old.u)||"",i:it.id||(old&&old.i)||""};
   const f=st.f.find(x=>x.id===fid);if(f)f.o=1;
   save();renderAll(true);
  };
  const addFolder=name=>{
   name=String(name||"").trim().slice(0,40);if(!name)return null;
   const f={id:uid(),n:name,c:st.f.length%COLORS.length,o:1};
   st.f.push(f);save();renderAll(true);return f;
  };
  const renameFolder=(f,name)=>{name=String(name||"").trim().slice(0,40);if(name&&name!==f.n){f.n=name;save()}renderAll(true)};
  const deleteFolder=f=>{
   const ks=inFolder(f.id);
   if(ks.length&&!confirm("Xóa thư mục \""+f.n+"\"?\n"+ks.length+" phiên bên trong KHÔNG bị xóa, chỉ trở về danh sách thường."))return;
   for(const k of ks)delete st.m[k];
   st.f=st.f.filter(x=>x.id!==f.id);if(view===f.id)view="";
   save();renderAll(true);
  };
  const recolor=f=>{f.c=(f.c+1)%COLORS.length;save();renderAll(true)};
  const askName=(init,cb)=>{const v=prompt("Tên thư mục:",init||"");if(v!=null)cb(v)};
  /* ---------- menu nổi ---------- */
  const openMoveMenu=(it,x,y)=>{
   closeMenu();
   const m=el("div","lmp-hf-menu");m.setAttribute("data-lmp","hf-menu");
   m.appendChild(el("div","t","Chuyển \""+(it.t||it.id)+"\" vào…"));
   const cur=folderOf(it);
   for(const f of st.f){
    const b=el("button",cur&&cur.id===f.id?"is-cur":"");b.style.setProperty("--c",COLORS[f.c%COLORS.length]);
    b.append(el("span","sw"),el("span","",(cur&&cur.id===f.id?"✓ ":"")+f.n));
    b.addEventListener("click",()=>{closeMenu();assign(it,f.id)});
    m.appendChild(b);
   }
   if(st.f.length)m.appendChild(document.createElement("hr"));
   const nb=el("button","","＋ Thư mục mới…");
   nb.addEventListener("click",()=>{closeMenu();askName("",v=>{const f=addFolder(v);if(f)assign(it,f.id)})});
   m.appendChild(nb);
   if(cur){const rb=el("button","","↩ Bỏ khỏi thư mục");rb.addEventListener("click",()=>{closeMenu();assign(it,null)});m.appendChild(rb)}
   place(m,x,y);
  };
  const openFolderMenu=(f,x,y)=>{
   closeMenu();
   const m=el("div","lmp-hf-menu");m.setAttribute("data-lmp","hf-menu");
   m.appendChild(el("div","t",f.n));
   const r=el("button","","✎ Đổi tên");r.addEventListener("click",()=>{closeMenu();askName(f.n,v=>renameFolder(f,v))});
   const c=el("button","","◐ Đổi màu");c.addEventListener("click",()=>{closeMenu();recolor(f)});
   const d=el("button","","✕ Xóa thư mục");d.addEventListener("click",()=>{closeMenu();deleteFolder(f)});
   const ax=el("button","",(st.a===0?"▭ Bật":"▭ Tắt")+" dải màu trên trang");ax.addEventListener("click",()=>{closeMenu();st.a=st.a===0?1:0;save();accent()});
   m.append(r,c,ax,d);place(m,x,y);
  };

  /* ===================== MENU TRÁI ===================== */
  const matchQ=(f,t)=>!q||norm(t).includes(q)||(f&&norm(f.n).includes(q));
  const sideSig=list=>list.length+"|"+list.map(n=>n.id+":"+n.t).join("|")+"|"+curId();
  function buildSide(){
   const p=el("div","lmp-hf");p.setAttribute("data-lmp","hf");
   const top=el("div","lmp-hf-top");
   const add=el("button","lmp-hf-add");add.type="button";add.title="Tạo thư mục mới";add.setAttribute("aria-label","Tạo thư mục mới");
   add.appendChild(svgPlus(16));
   add.addEventListener("click",()=>askName("",v=>{addFolder(v)}));
   top.append(el("div","lmp-hf-kick","Thư mục"),add);
   const sw=el("div","lmp-hf-sw");
   const inp=el("input","lmp-hf-q");inp.type="search";inp.placeholder="Tìm phiên, thư mục…";inp.setAttribute("aria-label","Tìm trong lịch sử");inp.autocomplete="off";inp.value=q;
   let it=0;
   inp.addEventListener("input",()=>{clearTimeout(it);it=setTimeout(()=>{q=norm(inp.value.trim());renderAll(true)},160)});
   for(const t of["keydown","keyup","keypress"])inp.addEventListener(t,e=>e.stopPropagation());
   sw.append(svgSearch(16),inp);
   const list=el("div","lmp-hf-list");
   const un=el("div","lmp-hf-un","Thả vào đây để bỏ khỏi thư mục");
   p.append(top,sw,list,un);
   wireUnzone(un);
   return p;
  }
  function wireUnzone(un){
   un.addEventListener("dragover",e=>{if(dragKey){e.preventDefault();un.classList.add("is-over")}});
   un.addEventListener("dragleave",()=>un.classList.remove("is-over"));
   un.addEventListener("drop",e=>{e.preventDefault();un.classList.remove("is-over");const it=dragged();endDrag();if(it)assign(it,null)});
  }
  function fillSide(items){
   const listEl=sidePanel.querySelector(".lmp-hf-list");
   const cur=curId(),frag=document.createDocumentFragment();let shown=0;
   const byId=new Map(items.map(n=>[n.id,n]));
   for(const f of st.f){
    const ents=inFolder(f.id).map(k=>({k,...st.m[k]}));
    const vis=q?ents.filter(i=>matchQ(f,i.t)):ents;
    if(q&&!vis.length&&!norm(f.n).includes(q))continue;
    shown++;
    const open=q?true:!!f.o;
    const box=el("div","lmp-hf-f"+(open?" is-open":""));box.dataset.fid=f.id;box.style.setProperty("--c",COLORS[f.c%COLORS.length]);
    const h=el("div","lmp-hf-h");h.tabIndex=0;h.setAttribute("role","button");h.setAttribute("aria-expanded",open?"true":"false");
    const ic=el("span","lmp-hf-ic");ic.appendChild(svgFolder(18,true));
    const nm=el("span","lmp-hf-nm",f.n);nm.title=f.n;
    const car=el("span","lmp-hf-car");car.appendChild(svgChev(14));
    const cnt=el("span","lmp-hf-n",String(ents.length));
    const mo=el("button","lmp-hf-b","⋮");mo.type="button";mo.title="Tùy chọn thư mục";mo.setAttribute("aria-label","Tùy chọn thư mục");
    h.append(ic,nm,cnt,mo,car);
    const toggle=()=>{f.o=f.o?0:1;save();renderAll(true)};
    h.addEventListener("click",e=>{if(e.target.closest(".lmp-hf-b"))return;toggle()});
    h.addEventListener("keydown",e=>{if(e.target!==h)return;if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle()}});
    mo.addEventListener("click",e=>{e.stopPropagation();const r=mo.getBoundingClientRect();openFolderMenu(f,r.left-150,r.bottom+4)});
    h.addEventListener("contextmenu",e=>{e.preventDefault();e.stopPropagation();openFolderMenu(f,e.clientX,e.clientY)});
    box.appendChild(h);
    const body=el("div","lmp-hf-items");
    if(!vis.length)body.appendChild(el("div","lmp-hf-e",q?"Không khớp":"Trống — kéo phiên vào đây"));
    for(const i of vis){
     const nat=(i.i&&byId.get(i.i))||items.find(n=>tkey(n.t)===i.k);
     const pid=i.i||(nat&&nat.id)||"";
     const a=el("a","lmp-hf-i"+(pid&&pid===cur?" is-on":""));a.href=nat?nat.href:(pid?"/prompts/"+pid:"#");a.dataset.k=i.k;a.draggable=true;a.title=i.t;
     if(pid&&pid===cur)a.setAttribute("aria-current","page");
     a.appendChild(el("span","lmp-hf-t",i.t));
     const rb=el("button","lmp-hf-b","↩");rb.type="button";rb.title="Bỏ khỏi thư mục";rb.setAttribute("aria-label","Bỏ khỏi thư mục");
     rb.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();delete st.m[i.k];save();renderAll(true)});
     a.appendChild(rb);body.appendChild(a);
    }
    box.appendChild(body);
    const isMine=e=>dragKey||(e.dataTransfer&&Array.from(e.dataTransfer.types||[]).includes(MIME));
    const over=e=>{if(isMine(e)){e.preventDefault();box.classList.add("is-over")}};
    box.addEventListener("dragenter",over);box.addEventListener("dragover",over);
    box.addEventListener("dragleave",e=>{if(!box.contains(e.relatedTarget))box.classList.remove("is-over")});
    box.addEventListener("drop",e=>{e.preventDefault();box.classList.remove("is-over");const it=dragged();endDrag();if(it)assign(it,f.id)});
    frag.appendChild(box);
   }
   if(!shown)frag.appendChild(el("div","lmp-hf-e",q?"Không có thư mục khớp":"Chưa có thư mục — bấm ＋ để tạo"));
   listEl.replaceChildren(frag);
  }
  function renderSide(){
   nav=getNav();
   if(!nav)return;
   const items=sideItems();
   let dirty=false;
   for(const n of items){const k=lookupKey(n);if(k){const m=st.m[k];if(n.t&&m.t!==n.t){m.t=n.t;dirty=true}if(!m.i){m.i=n.id;dirty=true}}}
   if(dirty)save();
   const point=insertionPoint(items.map(n=>n.a),A_SEL,nav);
   if(!sidePanel||!sidePanel.isConnected)sidePanel=buildSide();
   for(const x of document.querySelectorAll('[data-lmp="hf"]'))if(x!==sidePanel)x.remove();
   fillSide(items);
   if(point&&point.parentElement){
    if(sidePanel.nextSibling!==point||sidePanel.parentElement!==point.parentElement)point.parentElement.insertBefore(sidePanel,point);
   }else if(!sidePanel.isConnected){(nav.querySelector("ms-nav-items-v2")||nav).appendChild(sidePanel)}
   const keep=new Set();
   for(const n of items){
    const row=rowOf(n.a,A_SEL,nav),f=folderOf(n);
    const hide=!!f,fx=!!q&&!f&&!matchQ(null,n.t);
    if(hide!==row.hasAttribute("data-lmp-fh"))hide?row.setAttribute("data-lmp-fh",""):row.removeAttribute("data-lmp-fh");
    if(fx!==row.hasAttribute("data-lmp-fx"))fx?row.setAttribute("data-lmp-fx",""):row.removeAttribute("data-lmp-fx");
    keep.add(row);
   }
   for(const e of nav.querySelectorAll("[data-lmp-fh],[data-lmp-fx]"))if(!keep.has(e)){e.removeAttribute("data-lmp-fh");e.removeAttribute("data-lmp-fx")}
   sigS=sideSig(items)+"|"+q;
  }

  /* ===================== TRANG HISTORY ===================== */
  const libSearchText=()=>{const i=nativeSearch();return i?norm(i.value.trim()):""};
  const libSig=items=>items.length+"|"+items.map(n=>(n.id||"")+":"+n.t).join("|")+"|"+view+"|"+libSearchText();
  function buildLib(){
   const p=el("div","lmp-hl");p.setAttribute("data-lmp","hl");
   p.append(el("div","lmp-hl-bar"),el("div","lmp-hl-body"));
   const un=el("div","lmp-hl-un","Thả vào đây để bỏ khỏi thư mục");wireUnzone(un);
   p.appendChild(un);
   return p;
  }
  const scrollToPanel=()=>setTimeout(()=>{try{libPanel&&libPanel.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(e){}},60);
  function folderCard(f){
   const c=el("div","lmp-hl-card");c.dataset.fid=f.id;c.tabIndex=0;c.setAttribute("role","button");c.style.setProperty("--c",COLORS[f.c%COLORS.length]);
   const ic=el("span","lmp-hl-ic");ic.appendChild(svgFolder(24,true));
   const tx=el("div","lmp-hl-tx");tx.append(el("div","lmp-hl-nm",f.n),el("div","lmp-hl-ct",inFolder(f.id).length+" phiên"));
   const mo=el("button","lmp-hl-mo","⋮");mo.type="button";mo.setAttribute("aria-label","Tùy chọn thư mục");
   c.append(ic,tx,mo);
   const go=()=>{view=f.id;renderAll(true);scrollToPanel()};
   c.addEventListener("click",e=>{if(e.target.closest(".lmp-hl-mo"))return;go()});
   c.addEventListener("keydown",e=>{if(e.target===c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();go()}});
   mo.addEventListener("click",e=>{e.stopPropagation();const r=mo.getBoundingClientRect();openFolderMenu(f,r.left-120,r.bottom+4)});
   c.addEventListener("contextmenu",e=>{e.preventDefault();e.stopPropagation();openFolderMenu(f,e.clientX,e.clientY)});
   const isMine=e=>dragKey||(e.dataTransfer&&Array.from(e.dataTransfer.types||[]).includes(MIME));
   const over=e=>{if(isMine(e)){e.preventDefault();c.classList.add("is-over")}};
   c.addEventListener("dragenter",over);c.addEventListener("dragover",over);
   c.addEventListener("dragleave",e=>{if(!c.contains(e.relatedTarget))c.classList.remove("is-over")});
   c.addEventListener("drop",e=>{e.preventDefault();c.classList.remove("is-over");const it=dragged();endDrag();if(it)assign(it,f.id)});
   return c;
  }
  function entryCard(i,items){
   const nat=items.find(n=>(i.i&&n.id===i.i)||tkey(n.t)===i.k);
   const pid=i.i||(nat&&nat.id)||"";
   const a=el("a","lmp-hl-item");a.dataset.k=i.k;a.draggable=true;a.href=nat&&nat.href?nat.href:(pid?"/prompts/"+pid:"#");
   const it=el("div","lmp-hl-it");it.appendChild(el("b","",i.t));
   const x=el("button","lmp-hl-x","↩");x.type="button";x.title="Bỏ khỏi thư mục";x.setAttribute("aria-label","Bỏ khỏi thư mục");
   x.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();delete st.m[i.k];save();renderAll(true)});
   it.appendChild(x);a.appendChild(it);
   if(i.s)a.appendChild(el("div","lmp-hl-is",i.s));
   const u=el("div","lmp-hl-iu");u.append(el("span","","Updated"),el("span","",(nat&&nat.u)||i.u||""));a.appendChild(u);
   return a;
  }
  function fillLib(items,searching,sheet){
   const bar=libPanel.querySelector(".lmp-hl-bar"),body=libPanel.querySelector(".lmp-hl-body");
   const f=view?st.f.find(x=>x.id===view):null;
   if(view&&!f)view="";
   if(searching&&!sheet){libPanel.style.display="none";return}  /* đang tìm bằng ô Search gốc → hiện kết quả gốc */
   libPanel.style.display="";
   libPanel.classList.toggle("is-sheet",!!sheet);
   if(f){
    const back=el("button","lmp-hl-back");back.type="button";back.append(el("span","","‹"),el("span","","Tất cả"));
    back.addEventListener("click",()=>{view="";renderAll(true)});
    const cur=el("div","lmp-hl-cur");cur.style.setProperty("--c",COLORS[f.c%COLORS.length]);
    const ic=el("span","lmp-hl-ic");ic.appendChild(svgFolder(20,true));
    cur.append(ic,el("div","lmp-hl-nm",f.n));
    const mo=el("button","lmp-hl-pill","⋮");mo.type="button";mo.setAttribute("aria-label","Tùy chọn thư mục");
    mo.addEventListener("click",()=>{const r=mo.getBoundingClientRect();openFolderMenu(f,r.left-150,r.bottom+4)});
    bar.replaceChildren(back,cur,mo);
    const ents=inFolder(f.id).map(k=>({k,...st.m[k]}));
    const list=el("div","lmp-hl-list");
    if(!ents.length)list.appendChild(el("div","lmp-hl-empty","Thư mục trống. Giữ lâu / chuột phải / kéo thả một phiên vào đây, hoặc dùng nút thư mục ở danh sách \"Chưa xếp\"."));
    for(const i of ents)list.appendChild(entryCard(i,items));
    body.replaceChildren(list);
   }else{
    const add=el("button","lmp-hl-pill");add.type="button";add.append(el("span","","＋"),el("span","","Thư mục mới"));
    add.addEventListener("click",()=>askName("",v=>{addFolder(v)}));
    bar.replaceChildren(el("div","lmp-hl-kick","Thư mục"),add);
    const grid=el("div","lmp-hl-grid");
    for(const x of st.f)grid.appendChild(folderCard(x));
    if(!st.f.length){
     const n=el("div","lmp-hl-card lmp-hl-new","＋ Tạo thư mục đầu tiên");n.tabIndex=0;n.setAttribute("role","button");
     n.addEventListener("click",()=>askName("",v=>{addFolder(v)}));
     grid.appendChild(n);
    }
    body.replaceChildren(grid);
    if(sheet){
     const un=items.filter(n=>!folderOf(n));
     if(un.length){
      body.appendChild(el("div","lmp-hl-sub","Chưa xếp thư mục · "+un.length));
      const rows=el("div","lmp-hl-rows");
      for(const n of un){
       const r=el("div","lmp-hl-row");
       const tt=el("button","lmp-hl-rt");tt.type="button";tt.appendChild(el("b","",n.t));if(n.s)tt.appendChild(el("small","",n.s));
       tt.addEventListener("click",()=>{toggleSheet(false);(n.a||n.el).click()});
       const mv=el("button","lmp-hl-rm");mv.type="button";mv.title="Chuyển vào thư mục";mv.setAttribute("aria-label","Chuyển vào thư mục");mv.appendChild(svgFolder(20,false));
       mv.addEventListener("click",e=>{e.stopPropagation();const rc=mv.getBoundingClientRect();openMoveMenu(toItem(n),rc.left-170,rc.bottom+4)});
       r.append(tt,mv);rows.appendChild(r);
      }
      body.appendChild(rows);
     }
    }else if(st.f.length&&items.length)body.appendChild(el("div","lmp-hl-tip","Giữ lâu (hoặc chuột phải / kéo thả) một phiên bên dưới để chuyển vào thư mục."));
   }
  }
  /* ---- chế độ tờ nổi: không chèn gì vào bố cục trang, chỉ có nút nổi + tờ trượt từ dưới ---- */
  function toggleSheet(on){
   sheetOpen=!!on;
   if(sheetEl)sheetEl.style.display=on?"block":"none";
   if(on)renderAll(true);
  }
  function mountSheet(){
   if(!fabEl||!fabEl.isConnected){
    fabEl=el("button","lmp-hl-fab");fabEl.type="button";fabEl.setAttribute("data-lmp","hl-fab");fabEl.setAttribute("aria-label","Mở thư mục lịch sử");
    fabEl.append(svgFolder(18,true),el("span","","Thư mục"));
    fabEl.addEventListener("click",()=>toggleSheet(true));
    document.body.appendChild(fabEl);
   }
   if(!sheetEl||!sheetEl.isConnected){
    sheetEl=el("div","lmp-hl-sheet");sheetEl.setAttribute("data-lmp","hl-sheet");sheetEl.style.display=sheetOpen?"block":"none";
    const bd=el("div","lmp-hl-bd");bd.addEventListener("click",()=>toggleSheet(false));
    const box=el("div","lmp-hl-sh");
    const x=el("button","lmp-hl-close","✕");x.type="button";x.setAttribute("aria-label","Đóng");x.addEventListener("click",()=>toggleSheet(false));
    box.append(el("div","lmp-hl-grab"),x,libPanel);
    sheetEl.append(bd,box);document.body.appendChild(sheetEl);
   }
  }
  /* khung chèn trong trang chỉ được giữ nếu không làm xô lệch bố cục: thẻ không bị bóp hẹp, khung nằm ngay phía trên thẻ, cùng bề rộng */
  const flowOk=(ref,w0)=>{
   try{
    const pr=libPanel.getBoundingClientRect(),cr=ref.getBoundingClientRect();
    return Math.abs(cr.width-w0)<=3&&pr.width>=cr.width*.8&&pr.width<=cr.width*1.25&&Math.abs(pr.left-cr.left)<=40&&pr.bottom<=cr.top+8;
   }catch(e){return false}
  };
  function renderLib(){
   if(!isLib()){if(libPanel||fabEl||document.querySelector("[data-lmp-hfc]"))cleanupLib();return}
   const items=libItems();
   if(!items.length)return;
   let dirty=false;
   for(const n of items){const k=lookupKey(n);if(k){const m=st.m[k];if(n.t&&m.t!==n.t){m.t=n.t;dirty=true}if(n.s&&m.s!==n.s){m.s=n.s;dirty=true}if(n.u&&m.u!==n.u){m.u=n.u;dirty=true}if(n.id&&m.i!==n.id){m.i=n.id;dirty=true}}}
   if(dirty)save();
   const searching=!!libSearchText();
   for(const n of items)n.el.setAttribute("data-lmp-hfc","");
   if(!libPanel)libPanel=buildLib();
   for(const x of document.querySelectorAll('[data-lmp="hl"]'))if(x!==libPanel)x.remove();
   const folderView=!searching&&!!view&&!!st.f.find(x=>x.id===view);
   /* ẩn thẻ gốc đã xếp thư mục (hoặc tất cả khi đang mở một thư mục) */
   const keep=new Set();let ref=null;
   for(const n of items){
    const row=rowOf(n.el,"[data-lmp-hfc]",document.body);
    const hide=!searching&&(folderView||!!folderOf(n));
    if(hide!==row.hasAttribute("data-lmp-fh"))hide?row.setAttribute("data-lmp-fh",""):row.removeAttribute("data-lmp-fh");
    keep.add(row);
    if(!hide&&!ref)ref=n.el;
   }
   for(const e of document.querySelectorAll("[data-lmp-fh]"))if(!keep.has(e)&&!e.closest("nav"))e.removeAttribute("data-lmp-fh");
   if(libMode!=="sheet"){
    const point=insertionPoint(items.map(n=>n.el),"[data-lmp-hfc]",document.body);
    if(point&&point.parentElement){
     const moved=libPanel.nextSibling!==point||libPanel.parentElement!==point.parentElement;
     const w0=ref?ref.getBoundingClientRect().width:0;
     fillLib(items,searching,false);
     if(moved)point.parentElement.insertBefore(libPanel,point);
     if(moved&&ref&&w0&&libPanel.style.display!=="none"&&!flowOk(ref,w0))libMode="sheet";
    }else libMode="sheet";
   }
   if(libMode==="sheet"){
    if(libPanel.parentElement&&!libPanel.closest(".lmp-hl-sheet"))libPanel.remove();
    mountSheet();
    fillLib(items,searching,true);
   }
   sigL=libSig(items);
  }
  function cleanupLib(){
   try{document.querySelectorAll('[data-lmp="hl"],[data-lmp="hl-fab"],[data-lmp="hl-sheet"]').forEach(x=>x.remove())}catch(e){}
   libPanel=null;fabEl=null;sheetEl=null;sheetOpen=false;libMode="";sigL="";view="";
   try{document.querySelectorAll("[data-lmp-hfc]").forEach(e=>e.removeAttribute("data-lmp-hfc"))}catch(e){}
   try{document.querySelectorAll("[data-lmp-fh]").forEach(e=>{if(!e.closest("nav"))e.removeAttribute("data-lmp-fh")})}catch(e){}
  }

  /* ---------- vẽ chung ---------- */
  function renderAll(force){
   if(stopped||busy||(editing&&!force))return;
   busy=true;
   try{
    if(moS)moS.disconnect();if(moL)moL.disconnect();
    ensureStyle();
    accent();
    try{renderSide()}catch(e){}
    try{renderLib()}catch(e){}
   }catch(e){}
   finally{busy=false;watch()}
  }

  /* ---------- kéo thả / chuột phải / giữ lâu (ủy quyền sự kiện) ---------- */
  const on=(t,ev,fn,o)=>{t.addEventListener(ev,fn,o);offs.push(()=>t.removeEventListener(ev,fn,o))};
  /* từ một phần tử bất kỳ → mục phiên (thẻ trong khung của mình, thẻ gốc ở menu trái hoặc trang History) */
  const itemFrom=target=>{
   if(!target||!target.closest)return null;
   const mine=target.closest(".lmp-hf-i,.lmp-hl-item");
   if(mine){const e=st.m[mine.dataset.k];return e?{k:mine.dataset.k,id:e.i||"",t:e.t,s:e.s,u:e.u}:null}
   if(target.closest("[data-lmp]"))return null;
   const a=target.closest(A_SEL);
   if(a&&nav&&nav.contains(a)){
    const m=ID_RE.exec(a.getAttribute("href")||"");if(!m||SKIP_ID.test(m[1]))return null;
    const te=a.querySelector(".nav-item-main-text")||a;
    return{id:m[1],t:(te.textContent||"").replace(/\s+/g," ").trim()};
   }
   if(isLib()){
    const c=target.closest("[data-lmp-hfc]");
    if(c){const n=libItems().find(x=>x.el===c);if(n)return toItem(n)}
   }
   return null;
  };
  const dragged=()=>dragKey?toItem(dragKey):null;
  const endDrag=()=>{dragKey=null;for(const p of[sidePanel,libPanel])if(p)p.classList.remove("is-drag");for(const e of document.querySelectorAll(".lmp-hf .is-over,.lmp-hl .is-over,.lmp-hf-i.is-drag,.lmp-hl-item.is-drag"))e.classList.remove("is-over","is-drag")};
  on(document,"dragstart",e=>{
   try{
    const it=itemFrom(e.target);if(!it)return;
    dragKey=it;
    try{e.dataTransfer.setData(MIME,"1");e.dataTransfer.effectAllowed="move"}catch(x){}
    const m=e.target.closest(".lmp-hf-i,.lmp-hl-item");if(m)m.classList.add("is-drag");
    for(const p of[sidePanel,libPanel])if(p)p.classList.add("is-drag");
   }catch(x){}
  },true);
  on(document,"dragend",endDrag,true);
  on(document,"drop",()=>setTimeout(endDrag,0),true);

  on(document,"contextmenu",e=>{
   try{
    const it=itemFrom(e.target);if(!it)return;
    e.preventDefault();e.stopPropagation();
    openMoveMenu(it,e.clientX,e.clientY);
   }catch(x){}
  },true);

  /* giữ lâu trên cảm ứng (iOS không bắn contextmenu) */
  let lp=0,lpx=0,lpy=0,lpFired=false;
  const lpClear=()=>{clearTimeout(lp);lp=0};
  on(document,"pointerdown",e=>{
   try{
    lpFired=false;
    if(e.pointerType!=="touch")return;
    if(e.target.closest&&e.target.closest("button,input"))return;
    const it=itemFrom(e.target);if(!it)return;
    lpx=e.clientX;lpy=e.clientY;lpClear();
    lp=setTimeout(()=>{lp=0;lpFired=true;openMoveMenu(it,lpx,lpy)},520);
   }catch(x){}
  },{capture:true,passive:true});
  on(document,"pointermove",e=>{if(lp&&(Math.abs(e.clientX-lpx)>8||Math.abs(e.clientY-lpy)>8))lpClear()},{capture:true,passive:true});
  for(const t of["pointerup","pointercancel"])on(document,t,lpClear,{capture:true,passive:true});

  /* mở phiên: thẻ của mình → bấm ngầm thẻ gốc (SPA); chưa tải thì mở thẳng liên kết */
  const openEntry=k=>{
   const m=st.m[k];if(!m)return;
   const pool=[...sideItems(),...libItems()];
   const n=pool.find(x=>(m.i&&x.id===m.i)||tkey(x.t)===k);
   if(n){(n.a||n.el).click();return}
   if(m.i)location.assign("/prompts/"+m.i);
  };
  on(document,"click",e=>{
   try{
    if(lpFired){lpFired=false;if(e.target.closest&&e.target.closest(".lmp-hf-i,.lmp-hl-item,[data-lmp-hfc]")){e.preventDefault();e.stopPropagation();return}}
    if(menuEl&&!menuEl.contains(e.target))closeMenu();
    const a=e.target&&e.target.closest&&e.target.closest(".lmp-hf-i,.lmp-hl-item");
    if(!a||e.target.closest(".lmp-hf-b,.lmp-hl-x"))return;
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();e.stopPropagation();
    openEntry(a.dataset.k);if(sheetOpen)toggleSheet(false);
    setTimeout(()=>schedule(0),350);
   }catch(x){}
  },true);
  on(document,"keydown",e=>{if(e.key==="Escape"){if(menuEl)closeMenu();else if(sheetOpen)toggleSheet(false)}},true);
  on(window,"resize",closeMenu,{passive:true});
  on(window,"popstate",()=>schedule(120),{passive:true});
  /* gõ vào ô Search gốc của trang History → cập nhật chế độ hiển thị */
  on(document,"input",e=>{const t=e.target;if(t&&t.tagName==="INPUT"&&isLib()&&!t.closest("[data-lmp]"))schedule(120)},{capture:true,passive:true});

  /* ---------- theo dõi: gộp nhịp, tạm dừng khi tab ẩn ---------- */
  function schedule(delay){
   if(stopped||tm)return;
   tm=setTimeout(()=>{tm=0;if(stopped||editing||document.hidden)return;
    accent();
    nav=getNav();
    let need=false;
    if(nav){if(!sidePanel||!sidePanel.isConnected)need=true;else if(sideSig(sideItems())+"|"+q!==sigS)need=true}
    if(isLib()){
     const it=libItems();
     if(it.length){
      if(!libPanel||!libPanel.isConnected)need=true;
      else if(libSig(it)!==sigL)need=true;
      else{const fv=!!view&&!!st.f.find(x=>x.id===view);if(!fv&&it.some(n=>!hasBdg(n.el)))need=true}
     }
    }else if(libPanel)need=true;
    if(need)renderAll(true);
   },delay==null?250:delay);
  }
  const relevant=rs=>{
   for(const r of rs){
    const t=r.target;
    if(t&&t.nodeType===1&&t.closest&&t.closest("[data-lmp]"))continue;
    if(r.type==="childList"){
     const all=[...r.addedNodes,...r.removedNodes];
     if(all.length&&all.every(n=>n.nodeType!==1||n.hasAttribute&&n.hasAttribute("data-lmp")||n.closest&&n.closest("[data-lmp]")))continue;
    }
    return true;
   }
   return false;
  };
  function watch(){
   if(stopped)return;
   try{
    if(moS)moS.disconnect();
    if(nav){
     if(!moS)moS=new MutationObserver(rs=>{if(relevant(rs))schedule()});
     moS.observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:["class","href","aria-current"]});
    }
    if(moL)moL.disconnect();
    if(isLib()){
     if(!moL)moL=new MutationObserver(rs=>{if(relevant(rs))schedule(300)});
     moL.observe(document.body,{childList:true,subtree:true});
    }
   }catch(e){}
  }

  /* ---------- khởi động / dọn dẹp ---------- */
  const stop=()=>{
   stopped=true;
   try{if(moS)moS.disconnect();if(moL)moL.disconnect()}catch(e){}
   clearTimeout(tm);clearTimeout(saveT);for(const t of timers)clearInterval(t);
   for(const f of offs.splice(0))try{f()}catch(e){}
   closeMenu();
   try{const R=document.documentElement;R.removeAttribute("data-lmp-hfa");R.style.removeProperty("--lmp-hfa")}catch(e){}
   try{document.querySelectorAll("[data-lmp-fh],[data-lmp-fx],[data-lmp-hfc]").forEach(e=>{e.removeAttribute("data-lmp-fh");e.removeAttribute("data-lmp-fx");e.removeAttribute("data-lmp-hfc")})}catch(e){}
   try{document.querySelectorAll('[data-lmp="hf"],[data-lmp="hl"],[data-lmp="hf-menu"],[data-lmp="hf-css"],[data-lmp="hl-fab"],[data-lmp="hl-sheet"]').forEach(x=>x.remove())}catch(e){}
   try{if(window.__LMP_HF_STOP__===stop)delete window.__LMP_HF_STOP__}catch(e){}
  };
  window.__LMP_HF_STOP__=stop;
  try{const prev=window.__LMP7_STOP__;if(typeof prev==="function"){window.__LMP7_STOP__=function(){try{stop()}catch(e){}return prev.apply(this,arguments)}}}catch(e){}

  const init=()=>{
   if(stopped||window.__LUNA_MIDNIGHT_POST__!=="7")return;
   st=load();lastPath=location.pathname;
   /* nhịp kiểm tra thưa (4s, mọi thay đổi thật đã có bộ theo dõi lo): đổi trang / nav bị dựng lại / khung bị gỡ thì vẽ lại; không làm gì khi tab ẩn */
   timers.push(setInterval(()=>{
    if(stopped||document.hidden||editing)return;
    if(location.pathname!==lastPath){lastPath=location.pathname;if(!isLib())view=""}
    schedule(0);
   },4000));
   schedule(600);
  };
  if(document.body)setTimeout(init,900);else document.addEventListener("DOMContentLoaded",()=>setTimeout(init,900),{once:true});
 }catch(e){}
})();
/* ===================== THƯ MỤC CHO LỊCH SỬ PHIÊN — END ===================== */

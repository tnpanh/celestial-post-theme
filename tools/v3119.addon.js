/* ===================== v3.119 · THANH HẢO CẢM · NỀN CHAT · TÌM TIN · NGỤY TRANG · DẢI MÀU THƯ MỤC — START =====================
   Khối độc lập: chỉ dùng vài hàm sẵn có (sget/sset, stBoard, stCfg, rbSiRead, F, C, DG, lmpAP, barsId, Wt, H, Rt, St).
   Mỗi tính năng bọc trong v9Safe(): lỗi ở một tính năng không kéo theo tính năng khác và không chặn phần còn lại của script.
   Không đụng vào DOM của AI Studio (chỉ thêm phần tử riêng có data-lmp); tô sáng kết quả tìm bằng CSS Custom Highlight API (không sửa chữ). */
const v9$=(t,a,...k)=>{const e=document.createElement(t);if(a)for(const n in a){const v=a[n];if(v==null||v===false)continue;if(n==="class")e.className=v;else if(n==="style")e.style.cssText=v;else if(n.slice(0,2)==="on")e.addEventListener(n.slice(2),v);else e.setAttribute(n,v===true?"":v)}for(const c of k.flat(2))if(c!=null&&c!==false)e.append(c.nodeType?c:document.createTextNode(String(c)));return e};
const v9Safe=(n,f)=>{try{return f()}catch(e){try{Rt(e)}catch(x){}try{console.error("[LMP·v3.119·"+n+"]",e)}catch(x){}}};
const v9Cfg=(k,d)=>{let v=null;try{v=sget("v9:"+k,null)}catch(e){}return v&&typeof v==="object"&&!Array.isArray(v)?Object.assign({},d,v):Object.assign({},d)};
const v9Save=(k,v)=>{try{sset("v9:"+k,v)}catch(e){Rt(e)}};
const v9Say=m=>{try{H(m)}catch(e){}};
const v9Clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const v9Norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d");
const v9Sleep=ms=>new Promise(r=>setTimeout(r,ms));
const v9OnChat=()=>!!(nt(C.scroller)||nt(C.turn));
const V9S={css:null,hc:null,fs:null,fd:null,cv:null,timers:[]};
const V9_CSS=`
.lmp-hc{position:fixed;z-index:900;left:12px;width:calc(100vw - 24px);top:56px;font:600 11.5px/1.25 var(--font-ui,system-ui,sans-serif);color:var(--ink,#2a3350);pointer-events:none}
.lmp-hc[hidden]{display:none!important}
.lmp-hc *{box-sizing:border-box}
.lmp-hc>*{pointer-events:auto}
.lmp-hc-row{position:relative;display:flex;align-items:center;gap:8px;width:100%;height:28px;padding:0 12px 0 11px;margin:0;border:1px solid color-mix(in srgb,var(--c,#ec4f86) 20%,var(--line,#c8d5ee));border-top:0;border-radius:0 0 15px 15px;background:linear-gradient(180deg,color-mix(in srgb,var(--c,#ec4f86) 7%,var(--bg-card,#fff)),color-mix(in srgb,var(--bg-card,#fff) 94%,transparent));color:inherit;font:inherit;cursor:pointer;box-shadow:0 5px 12px -9px color-mix(in srgb,var(--c,#ec4f86) 70%,#000),inset 0 -1px 0 rgb(255 255 255 / .5);text-align:left;-webkit-tap-highlight-color:transparent}
.lmp-hc-hr{flex:0 0 auto;color:var(--c,#ec4f86);font-size:13px;line-height:1;filter:drop-shadow(0 1px 2px color-mix(in srgb,var(--c,#ec4f86) 45%,transparent))}
.lmp-hc-nm{flex:0 1 auto;max-width:34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;font-size:11.5px;letter-spacing:.015em;opacity:.82}
.lmp-hc-tr{position:relative;flex:1 1 auto;min-width:40px;height:5px;border-radius:99px;background:color-mix(in srgb,var(--c,#ec4f86) 13%,var(--bg-pale,#e6edfa))}
.lmp-hc-tr::after{content:"";position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:currentColor;opacity:.28}
.lmp-hc-fl{position:absolute;top:0;height:100%;left:min(50%,var(--p,50%));width:calc(max(50%,var(--p,50%)) - min(50%,var(--p,50%)));border-radius:inherit;background:linear-gradient(90deg,color-mix(in srgb,var(--c,#ec4f86) 45%,#fff),var(--c,#ec4f86));transition:width .5s ease}
.lmp-hc-kn{position:absolute;top:50%;left:var(--p,0%);width:11px;height:11px;transform:translate(-50%,-50%);border-radius:50%;background:#fff;border:2px solid var(--c,#ec4f86);box-shadow:0 1px 4px color-mix(in srgb,var(--c,#ec4f86) 55%,transparent);transition:left .5s ease}
.lmp-hc-v{flex:0 0 auto;font:700 13px/1 var(--font-mono,ui-monospace,monospace);font-variant-numeric:tabular-nums;min-width:2ch;text-align:right;color:var(--c,#ec4f86)}
.lmp-hc-d{flex:0 0 auto;font-size:10px;font-variant-numeric:tabular-nums;opacity:.9}
.lmp-hc-d:empty{display:none}
.lmp-hc-d.is-up{color:#1f9d61}.lmp-hc-d.is-dn{color:#d14b4b}
.lmp-hc-ch{flex:0 0 auto;width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg) translate(-2px,-2px);opacity:.45;transition:transform .2s}
.lmp-hc.is-open .lmp-hc-ch{transform:rotate(225deg) translate(-2px,-2px)}
.lmp-hc-p{margin:0;padding:11px 13px 12px;border:1px solid color-mix(in srgb,var(--c,#ec4f86) 18%,var(--line,#c8d5ee));border-top:0;border-radius:0 0 16px 16px;background:color-mix(in srgb,var(--bg-card,#fff) 98%,transparent);box-shadow:0 14px 28px -16px rgb(40 60 90 / .5);max-height:min(58vh,420px);overflow:auto;font-weight:500}
.lmp-hc-bd{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}
.lmp-hc-bd b{font-size:13px}.lmp-hc-bd small{opacity:.7;font-size:11px}
.lmp-hc-ds{margin:0 0 9px;font-size:12.5px;line-height:1.5;opacity:.92;white-space:pre-wrap}
.lmp-hc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:7px 12px;margin:0 0 9px}
.lmp-hc-gi{display:flex;flex-direction:column;gap:3px;font-size:11px}
.lmp-hc-gi>span{display:flex;justify-content:space-between;gap:6px}
.lmp-hc-gt{height:5px;border-radius:99px;background:var(--bg-pale,#e6edfa);overflow:hidden}
.lmp-hc-gt i{display:block;height:100%;width:var(--p,0%);background:var(--c,#7488ad);border-radius:inherit}
.lmp-hc-sm{display:block;margin:0 0 8px;font-size:11px;opacity:.75;line-height:1.45}
.lmp-hc-ac{display:flex;flex-wrap:wrap;gap:6px}
.lmp-hc-sp{display:block;width:100%;height:46px;margin:2px 0 8px}
.lmp-hc-sp .z{stroke:currentColor;stroke-opacity:.25;stroke-dasharray:3 3}
.lmp-hc-sp .l{fill:none;stroke:var(--c,#ec4f86);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.lmp-hc-sp .d{fill:var(--c,#ec4f86)}
.lmp-hc-tl{display:flex;flex-direction:column;gap:3px;margin:0 0 9px}
.lmp-hc-ti{display:flex;align-items:baseline;gap:7px;font-size:11.5px;line-height:1.4}
.lmp-hc-ti b{flex:0 0 auto;font-variant-numeric:tabular-nums}.lmp-hc-ti b.is-up{color:#1f9d61}.lmp-hc-ti b.is-dn{color:#d14b4b}
.lmp-hc-ti span{flex:0 0 auto;opacity:.7;font-variant-numeric:tabular-nums}
.lmp-hc-ti em{font-style:normal;opacity:.85;min-width:0}
.lmp-hc-edit{margin:0 0 8px;align-items:center}.lmp-hc-edit input{width:84px;padding:4px 8px;border:1px solid var(--line,#c8d5ee);border-radius:9px;background:var(--bg-soft,#f6f9ff);color:inherit;font:inherit}
.lmp-hc-b{padding:5px 11px;border:1px solid var(--line,#c8d5ee);border-radius:999px;background:transparent;color:inherit;font:600 11.5px var(--font-ui,system-ui,sans-serif);cursor:pointer}
.lmp-hc-b:hover{background:var(--bg-pale,#e6edfa)}
.lmp-hc-b:disabled{opacity:.5;cursor:default}
.lmp-v9m{position:fixed;z-index:2147483200;left:50%;top:50%;transform:translate(-50%,-50%);width:min(380px,calc(100vw - 24px));max-height:calc(100vh - 40px);overflow:auto;padding:14px 14px 12px;border:1px solid var(--line,#c8d5ee);border-radius:18px;background:var(--bg-card,#fff);color:var(--ink,#2a3350);box-shadow:0 18px 50px -14px rgb(20 30 60 / .55);font:500 13px/1.45 var(--font-ui,system-ui,sans-serif)}
.lmp-v9m[hidden]{display:none!important}
.lmp-v9m h4{margin:0 0 8px;font:700 14px var(--font-ui,system-ui,sans-serif)}
.lmp-v9m label{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:12.5px}
.lmp-v9m input[type=color]{width:38px;height:28px;padding:0;border:1px solid var(--line,#c8d5ee);border-radius:8px;background:none}
.lmp-v9m input[type=range]{flex:1}
.lmp-v9m select,.lmp-v9m input[type=text],.lmp-v9m textarea{flex:1;min-width:0;padding:6px 8px;border:1px solid var(--line,#c8d5ee);border-radius:9px;background:var(--bg-soft,#f6f9ff);color:inherit;font:inherit}
.lmp-v9m textarea{width:100%;min-height:120px;resize:vertical}
.lmp-v9-pv{height:44px;border-radius:12px;border:1px solid var(--line,#c8d5ee);margin:8px 0}
.lmp-v9-r{display:flex;gap:6px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap}
.lmp-v9-sw{display:flex;gap:7px;flex-wrap:wrap;margin:6px 0}
.lmp-v9-sw button{width:26px;height:26px;border-radius:50%;border:2px solid transparent;cursor:pointer;padding:0}
.lmp-v9-sw button.is-on{border-color:var(--ink,#2a3350)}
.lmp-fd{position:fixed;z-index:2147483150;left:50%;top:60px;transform:translateX(-50%);width:min(470px,calc(100vw - 16px));display:flex;flex-direction:column;gap:5px;padding:8px 10px;border:1px solid var(--line,#c8d5ee);border-radius:16px;background:var(--bg-card,#fff);color:var(--ink,#2a3350);box-shadow:0 14px 40px -14px rgb(20 30 60 / .55);font:500 12.5px/1.3 var(--font-ui,system-ui,sans-serif)}
.lmp-fd[hidden]{display:none!important}
.lmp-fd-r{display:flex;align-items:center;gap:6px}
.lmp-fd input{flex:1;min-width:0;height:32px;padding:0 10px;border:1px solid var(--line,#c8d5ee);border-radius:10px;background:var(--bg-soft,#f6f9ff);color:inherit;font:inherit;font-size:14px}
.lmp-fd button{height:30px;min-width:30px;padding:0 9px;border:1px solid var(--line,#c8d5ee);border-radius:9px;background:transparent;color:inherit;font:600 12px var(--font-ui,system-ui,sans-serif);cursor:pointer}
.lmp-fd button:hover{background:var(--bg-pale,#e6edfa)}
.lmp-fd-n{font-variant-numeric:tabular-nums;opacity:.8;min-width:5.5ch;text-align:center}
.lmp-fd-s{font-size:11px;opacity:.7;min-height:14px}
::highlight(lmp-find){background-color:#ffe27a;color:#1c1c1c}
::highlight(lmp-find-cur){background-color:#ff9a3d;color:#111}
.lmp-fd-sc{display:flex;gap:4px}
.lmp-fd-sc button{flex:1;height:26px;font-size:11.5px}
.lmp-fd-sc button.is-on{background:var(--bg-pale,#e6edfa);border-color:var(--ink,#2a3350)}
.lmp-fd.is-all .lmp-fd-nv{display:none}
.lmp-fd-l{display:flex;flex-direction:column;gap:4px;max-height:46vh;overflow:auto}
.lmp-fd-l:empty{display:none}
.lmp-fd-l .lmp-fd-it{display:flex;flex-direction:column;align-items:flex-start;gap:2px;height:auto;min-height:0;padding:7px 10px;text-align:left;font-weight:500;line-height:1.35}
.lmp-fd-it b{font-size:12.5px;word-break:break-word}
.lmp-fd-it small{opacity:.65;font-size:10.5px}
.lmp-fd-sn{font-size:11.5px;opacity:.85;word-break:break-word}
.lmp-fd-sn mark{background:#ffe27a;color:#1c1c1c;border-radius:3px;padding:0 1px}
.lmp-fd-em{padding:8px 4px;font-size:12px;opacity:.7}
[data-lmp-lfh]{display:none!important}
.lmp-lf-b{position:absolute;left:50%;bottom:9px;transform:translateX(-50%);z-index:2;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 9px;border:1px solid var(--c);border-radius:999px;background:color-mix(in srgb,var(--c) 12%,var(--bg-card,#fff));color:var(--c);font:700 10.5px var(--font-ui,system-ui,sans-serif);pointer-events:none}
.lmp-lf-b::before{content:attr(data-t)}
[data-lmp-lfrow]{-webkit-touch-callout:none}
.lmp-lfs{grid-column:1/-1;width:100%;margin:4px 0 14px;color:var(--ink,#2a3350);font-family:var(--font-ui,system-ui,sans-serif)}
.lmp-lfs *{box-sizing:border-box}
.lmp-lfs-h{display:flex;align-items:center;gap:10px;margin:2px 4px 12px}
.lmp-lfs-h i{width:9px;height:9px;border-radius:50%;background:var(--pop,#e9608f);flex:0 0 auto}
.lmp-lfs-h b{font:800 13px var(--font-ui,system-ui,sans-serif);letter-spacing:.16em;opacity:.8}
.lmp-lfs-h .ln{flex:1;border-top:1.5px dashed color-mix(in srgb,var(--pop,#e9608f) 40%,transparent)}
.lmp-lfs-add{flex:0 0 auto;padding:9px 16px;border:1px solid var(--line,#c8d5ee);border-radius:999px;background:color-mix(in srgb,var(--bg-card,#fff) 94%,transparent);color:inherit;font:600 14px var(--font-ui,system-ui,sans-serif);cursor:pointer;box-shadow:0 6px 14px -10px rgb(40 60 90 / .45)}
.lmp-lfs-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.lmp-lfs-c{position:relative;display:flex;align-items:center;gap:12px;min-width:0;padding:22px 10px 16px 14px;border:1px solid color-mix(in srgb,var(--c) 18%,var(--line,#e6d6e6));border-radius:24px;background:linear-gradient(90deg,transparent 22%,var(--c) 22% 36%,transparent 36% 44%,color-mix(in srgb,var(--c) 55%,transparent) 44% 58%,transparent 58%) 50% 8px/70% 3px no-repeat,color-mix(in srgb,var(--bg-card,#fff) 94%,transparent);box-shadow:0 10px 22px -16px rgb(60 30 60 / .5);cursor:pointer;-webkit-tap-highlight-color:transparent}
.lmp-lfs-c.is-on{box-shadow:0 0 0 2px var(--c),0 10px 22px -16px rgb(60 30 60 / .5)}
.lmp-lfs-c .ic{flex:0 0 auto;display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:color-mix(in srgb,var(--c) 18%,var(--bg-card,#fff));border:1px solid color-mix(in srgb,var(--c) 32%,transparent)}
.lmp-lfs-c .ic svg{width:28px;height:28px;fill:color-mix(in srgb,var(--c) 22%,transparent);stroke:var(--c);stroke-width:1.6;stroke-linejoin:round}
.lmp-lfs-c .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.lmp-lfs-c .tx b{font:700 17px/1.2 var(--font-display,Georgia,serif);overflow-wrap:anywhere}
.lmp-lfs-c .tx small{font-size:13px;opacity:.65}
.lmp-lfs-c .mn{flex:0 0 auto;width:30px;height:34px;border:0;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;opacity:.7}
.lmp-lfs-t{margin:12px 4px 0;font-size:14px;line-height:1.5;opacity:.7}
.lmp-hc-pri{background:var(--pop,#e9608f)!important;border-color:transparent!important;color:#fff!important}
.lmp-lf-l{display:flex;flex-direction:column;gap:5px;margin:8px 0;max-height:40vh;overflow:auto}
.lmp-lf-r{display:flex;align-items:center;gap:5px}
.lmp-lf-r .lmp-lf-i{flex:1}
.lmp-lf-r input[type=color]{width:30px;height:26px;flex:0 0 auto}
.lmp-lf-i{display:flex;align-items:center;gap:8px;width:100%;padding:7px 10px;border:1px solid var(--line,#c8d5ee);border-radius:11px;background:var(--bg-soft,#f6f9ff);color:inherit;font:600 12.5px var(--font-ui,system-ui,sans-serif);text-align:left;cursor:pointer}
.lmp-lf-i i{flex:0 0 auto;width:12px;height:12px;border-radius:50%}
.lmp-lf-i span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-lf-i small{opacity:.6;font-weight:500}
.lmp-lf-i.is-on,.lmp-lf-r.is-on .lmp-lf-i{border-color:var(--ink,#2a3350);box-shadow:inset 0 0 0 1px var(--ink,#2a3350)}
ms-chat-turn.lmp-fd-hit{outline:2px solid #ff9a3d!important;outline-offset:-3px}
.lmp-fs{position:fixed;z-index:2147482500;left:0;right:0;top:0;height:4px;pointer-events:none;background:var(--lmp-fs,transparent)}
.lmp-fs[hidden]{display:none!important}
.lmp-fs::after{content:"";position:absolute;left:0;right:0;top:0;height:16px;pointer-events:auto;cursor:pointer}
.lmp-fs-t{position:fixed;z-index:2147482500;left:50%;top:5px;transform:translateX(-50%);padding:1px 9px;border-radius:0 0 9px 9px;background:var(--lmp-fs,#999);color:#fff;font:700 10px/1.5 var(--font-ui,system-ui,sans-serif);letter-spacing:.03em;text-shadow:0 1px 1px rgb(0 0 0 / .3);pointer-events:none;opacity:0;transition:opacity .2s}
.lmp-fs-t.is-in{opacity:.95}
.lmp-cv{position:fixed;z-index:2147483600;inset:0;overflow:auto;background:#fff;color:#1f2328;-webkit-overflow-scrolling:touch;font:400 16px/1.65 "Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;touch-action:pan-y;-webkit-user-select:text;user-select:text}
.lmp-cv[hidden]{display:none!important}
.lmp-cv-in{max-width:840px;margin:0 auto;padding:28px 22px 90px}
.lmp-cv h1{font:700 26px/1.3 Georgia,"Times New Roman",serif;margin:0 0 6px;color:#14213d}
.lmp-cv h2{font:700 20px/1.35 Georgia,"Times New Roman",serif;margin:26px 0 8px;color:#14213d;border-bottom:1px solid #dde3ee;padding-bottom:4px}
.lmp-cv h3{font:700 17px/1.4 "Segoe UI",Roboto,Arial,sans-serif;margin:18px 0 6px;color:#1d3557}
.lmp-cv p{margin:8px 0}
.lmp-cv ul,.lmp-cv ol{margin:8px 0 8px 1.3em;padding:0}
.lmp-cv li{margin:3px 0}
.lmp-cv blockquote{margin:10px 0;padding:6px 14px;border-left:4px solid #8da9c4;background:#f3f6fb;color:#33415c}
.lmp-cv code{font:14px Consolas,Menlo,monospace;background:#eef1f6;padding:1px 5px;border-radius:4px}
.lmp-cv hr{border:0;border-top:1px solid #dde3ee;margin:18px 0}
.lmp-cv-tw{margin:12px 0;overflow-x:auto}.lmp-cv table{border-collapse:collapse;width:100%;font-size:14.5px}
.lmp-cv th,.lmp-cv td{border:1px solid #cfd8e6;padding:6px 10px;text-align:left;vertical-align:top}
.lmp-cv th{background:#eaf0f9;color:#14213d}
.lmp-cv tr:nth-child(even) td{background:#f8fafd}
.lmp-cv-meta{color:#6b7a90;font-size:13px;margin-bottom:14px}
html[data-lmp-cover] body>[data-lmp]:not(.lmp-cv),html[data-lmp-cover] .lmp-root:not(.lmp-cv){visibility:hidden!important}
.lmp-cvp-l{display:flex;flex-direction:column;gap:5px;margin:8px 0;max-height:36vh;overflow:auto}
.lmp-cvp-i{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid var(--line,#c8d5ee);border-radius:11px;cursor:pointer;background:var(--bg-soft,#f6f9ff)}
.lmp-cvp-i.is-on{border-color:var(--ink,#2a3350);box-shadow:inset 0 0 0 1px var(--ink,#2a3350)}
.lmp-cvp-i b{flex:1;font-size:12.5px}
.lmp-cvp-i small{opacity:.65;font-size:10.5px}
.lmp-cvp-i button{padding:2px 7px;border:1px solid var(--line,#c8d5ee);border-radius:8px;background:transparent;color:inherit;font-size:11px;cursor:pointer}
.lmp-v9m{padding:22px 16px 14px;border-radius:26px;border-color:color-mix(in srgb,var(--pop,#e9608f) 22%,var(--line,#c8d5ee));background:linear-gradient(90deg,transparent 12%,var(--pop,#e9608f) 12% 20%,transparent 20% 24%,color-mix(in srgb,var(--pop,#e9608f) 50%,transparent) 24% 32%,transparent 32% 68%,color-mix(in srgb,var(--pop,#e9608f) 50%,transparent) 68% 76%,transparent 76% 80%,var(--pop,#e9608f) 80% 88%,transparent 88%) 50% 8px/100% 4px no-repeat,var(--bg-card,#fff);box-shadow:0 22px 56px -16px rgb(60 20 50 / .5)}
.lmp-v9m h4{margin:0 0 10px;font:700 18px/1.3 var(--font-display,Georgia,serif);letter-spacing:.01em}
.lmp-v9m h4::before{content:"♥";margin-right:8px;color:var(--pop,#e9608f);font-size:14px}
.lmp-v9m input[type=checkbox]{accent-color:var(--pop,#e9608f);width:18px;height:18px}
.lmp-cvp-i{padding:10px 12px;border-radius:16px;background:color-mix(in srgb,var(--pop,#e9608f) 6%,var(--bg-soft,#f6f9ff));border-color:color-mix(in srgb,var(--pop,#e9608f) 14%,var(--line,#c8d5ee))}
.lmp-cvp-i .n{flex:0 0 auto;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:color-mix(in srgb,var(--pop,#e9608f) 16%,var(--bg-card,#fff));color:var(--pop,#e9608f);font:700 11px var(--font-mono,ui-monospace,monospace);font-style:normal}
.lmp-cvp-i.is-on{border-color:var(--pop,#e9608f);background:color-mix(in srgb,var(--pop,#e9608f) 13%,var(--bg-card,#fff));box-shadow:0 0 0 1px var(--pop,#e9608f)}
.lmp-cvp-i.is-on .n{background:var(--pop,#e9608f);color:#fff}
.lmp-cvp-hint{display:block;padding:9px 11px;border-radius:13px;background:color-mix(in srgb,var(--pop,#e9608f) 7%,transparent);border:1px dashed color-mix(in srgb,var(--pop,#e9608f) 28%,transparent);opacity:.9!important}
.lmp-v9m .lmp-hc-b{padding:8px 15px;border-radius:999px;font-size:12.5px}
.lmp-v9m .lmp-v9-r{gap:8px}
@media (prefers-reduced-motion:reduce){.lmp-hc-fl,.lmp-hc-ch,.lmp-fs-t{transition:none}}
`;
/* ---------- 0 · giảm blur khi AI đang trả lời hoặc khi đang cuộn ---------- */
const V9_CSS_PERF=`
html:is([data-lmp-gen],[data-lmp-scrolling]) ms-chat-turn *,html:is([data-lmp-gen],[data-lmp-scrolling]) ms-chat-turn *::before,html:is([data-lmp-gen],[data-lmp-scrolling]) ms-chat-turn *::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
`;
function v9Perf(){
 let last=null;
 const tick=()=>{const on=!!Wt();if(on!==last){last=on;document.documentElement.toggleAttribute("data-lmp-gen",on)}};
 const iv=setInterval(()=>{if(document.hidden)return;lmpAP("v9gen",()=>v9Safe("gen",tick))},700);
 St(()=>{clearInterval(iv);document.documentElement.removeAttribute("data-lmp-gen")});
}
/* ---------- 1 · THANH HẢO CẢM ---------- */
const AF_CUT=[-59,-14,15,40,70];
const AF_LBL=["Thù hận · căm ghét","Ác cảm · đề phòng","Người lạ · xã giao","Quen biết · bạn bè","Cảm nắng · thích thầm","Yêu sâu đậm · gắn bó"];
const afStage=v=>{let i=0;while(i<AF_CUT.length&&v>=AF_CUT[i])i++;return AF_LBL[i]};
const afFmt=v=>(v>0?"+":v<0?"−":"")+Math.abs(Math.round(v));
const afRx=s=>new RegExp("(?:^|[^a-z0-9])(?:"+s+")(?![a-z0-9])");
/* các mốc quan hệ (diacritic đã bỏ) → điểm khởi điểm theo thang −100…+100 */
const AF_TIER=[
 [-80,afRx("cam ghet|han thu|ke thu|khong doi troi chung|thu gia toc|oan han|muon giet|thu dich|truy sat|ke phan boi")],
 [-35,afRx("ghet|khong ua|chan ghet|khinh|ghe tom|lanh nhat|de phong|kho chiu|doi thu|canh giac|nghi ky|nghi ngo|de chung|ac cam|khong tin")],
 [0,afRx("nguoi la|xa la|chua tung quen|lan dau gap|moi gap|chua quen|xa giao|khong quen")],
 [27,afRx("ban hoc|dong nghiep|ban be|ban than|dong minh|hang xom|quen biet|anh em|chi em|thanh mai|truc ma|dong doi|tin tuong|quy men")],
 [55,afRx("crush|thich tham|yeu tham|cam nang|tsundere|rung dong|say nang|map mo|phai long|thien cam dac biet|quan tam dac biet")],
 [85,afRx("nguoi yeu|ban gai|ban trai|vo chong|vo yeu|chong yeu|hon the|hon phu|ban doi|yeu nhau|dinh hon|ket hon|yeu sau dam|tinh nhan|tri ky|dinh menh|than thiet nhat")]
];
const AF_HIDE=afRx("ngoai mat|khong thua nhan|giau tinh cam|che giau|ngoai mieng|cung mieng|choi bo|tsundere|chi nghi trong long|van lanh lung|khong dam noi");
const AF_NEG=/(?:^|[^a-z])(?:khong|chua|chang|cha|dung|cho)\s+(?:con\s+|phai\s+|la\s+|co\s+|he\s+)?$/;
const AF_WORD={"rat thap":-80,"cuc thap":-90,"thap":-35,"trung binh":0,"vua":0,"kha":30,"cao":60,"rat cao":85,"cuc cao":95,"toi da":100};
const AF_USER=/(?:^|[^a-z])(?:user|nguoi dung|nguoi choi|ban|cau|em|anh|chi|\{\{user\}\}|\{user\}|<user>)(?![a-z])/;
/* đọc quan hệ khởi điểm giữa nhân vật và user từ System instructions → {s,why,hidden,name,hit} */
function afSeed(tx){
 tx=String(tx||"").slice(0,60000);
 const out={s:0,why:"Chưa thấy mô tả quan hệ trong System instructions — mặc định 0 (người lạ / xã giao).",hidden:false,name:"",hit:0};
 if(!tx.trim())return out;
 const nt_=v9Norm(tx);
 let m=/(?:^|[^a-z])(?:diem\s+)?(?:hao cam|thien cam|affection|diem than mat|do yeu thich)[^\d\n+\-−]{0,30}?[:=]?\s*([+\-−]?)\s*(\d{1,3})\s*(?:%|\/\s*100|diem)?/.exec(nt_);
 if(m){let v=+m[2];if(m[1]==="-"||m[1]==="−")v=-v;if(v>=-100&&v<=100){out.s=v;out.why="System instructions ghi sẵn hảo cảm "+afFmt(v);out.hit=1}}
 if(!out.hit){
  m=/(?:hao cam|thien cam|affection)[^.\n]{0,24}?(?:ban dau|khoi dau|mac dinh|luc dau|hien tai)?[^.\n:=\d]{0,10}[:=\-–]?\s*(rat thap|cuc thap|trung binh|rat cao|cuc cao|toi da|thap|vua|kha|cao)(?![a-z])/.exec(nt_);
  if(m&&AF_WORD[m[1]]!=null){out.s=AF_WORD[m[1]];out.why="System instructions mô tả hảo cảm ở mức “"+m[1]+"”";out.hit=1}
 }
 if(!out.hit){
  /* mỗi câu một phiếu; câu nhắc tới user tính gấp đôi; có phủ định thì kéo về mức trung tính */
  const sents=nt_.split(/[\n.!?;]+/).map(x=>x.trim()).filter(x=>x.length>3&&x.length<400);
  const orig=tx.split(/[\n.!?;]+/).map(x=>x.trim()).filter(x=>x.length>3&&x.length<400);
  let sum=0,wsum=0,first="",hid=false,crush=0;
  sents.forEach((s,si)=>{
   for(const[v,re]of AF_TIER){
    const mm=re.exec(s);if(!mm)continue;
    const before=s.slice(Math.max(0,mm.index-14),mm.index+1);
    let val=v;if(AF_NEG.test(before))val=v>=40?5:v<0?12:0;
    const w=AF_USER.test(s)?2:1;sum+=val*w;wsum+=w;if(!first)first=(orig[si]||s).slice(0,90);
    if(v===55){crush+=w;if(AF_HIDE.test(s))hid=true}
    break;
   }
  });
  if(wsum){
   out.s=Math.round(v9Clamp(sum/wsum,-95,95));out.hit=wsum;
   out.why="Suy ra từ mô tả quan hệ trong System instructions"+(first?": “"+first+"…”":"");
   if(hid&&out.s>=35&&out.s<=70){out.hidden=true;out.s=v9Clamp(out.s,45,65)}
  }
 }
 const nm=/(?:^|\n|[.;]\s*)(?:t[êe]n|name|character|char)\s*[:：\-–]\s*([^\n,;.(]{2,40})/i.exec(tx)||/(?:b[ạa]n (?:l[àa]|đóng vai|sẽ đóng vai)|you are|roleplay as|đóng vai)\s+([A-ZÀ-Ỹ][\p{L}'’-]+(?:\s[A-ZÀ-Ỹ][\p{L}'’-]+){0,2})/u.exec(tx);
 if(nm){const n=nm[1].replace(/[*_`"“”]+/g,"").trim().slice(0,40);if(!/^(chính|phụ|của|là)\b/i.test(n))out.name=n}
 return out;
}
function hcSiText(){
 try{
  const ta=document.querySelector(SI_TA);if(ta&&!ta.closest("[data-lmp]")){const v=siVal(ta);if(v&&v.trim())return v}
  const cid=siCid(),m=sget("si:mem",{})||{};
  return m[cid]&&m[cid].t||"";
 }catch(e){return""}
}
/* ----- đánh giá biến động theo từng lượt (cục bộ, không gọi AI) ----- */
const AF_PU=[["quan tâm, chăm sóc",afRx("quan tam|cham soc|lo cho|lo lang|hoi han|co sao khong|an com chua|giu am|khoac ao|dua ve")],["che chở, bảo vệ",afRx("che cho|bao ve|dung sau|dung truoc|co toi o day|co anh o day|khong de ai|chan truoc")],["âu yếm, thân mật",afRx("om|nam tay|xoa dau|hon|vuot ve|dua dau|ngui|ap sat|tua vao")],["lời yêu thương",afRx("yeu em|yeu anh|yeu ban|thuong em|thuong anh|nho em|nho anh|thich em|thich anh|thich ban|cam on")],["quà, hành động tử tế",afRx("tang|mua cho|nau cho|giup|chia se|nhuong")],["xin lỗi chân thành",afRx("xin loi|toi sai|anh sai|em sai|do loi|tha loi")]];
const AF_NU=[["xúc phạm, quát mắng",afRx("chui|do ngu|ngu ngoc|im di|cam mom|bien di|cut di|di chet|khon nan|dien a|ranh ma|dom dang")],["bạo lực",afRx("tat|danh|da ban|bop co|doa giet|giet|xo day")],["phản bội, lừa dối",afRx("phan boi|lua doi|noi doi|bo roi|vut bo|lang nhang|ngoai tinh|bo roi")],["khinh thường, lạnh nhạt",afRx("khinh|coi thuong|ghet|chan ghet|khong quan tam|mac ke|chang can")]];
const AF_PA=afRx("do mat|tim dap|tim lo mot nhip|mim cuoi|cuoi nhe|cam dong|am ap|ngai ngung|noi nghen|rung dong|nhe nhom|hanh phuc|tin tuong|xuc dong|ngoan ngoan|dua vao");
const AF_NA=afRx("gian du|buc boi|lanh lung nhin|that vong|dau long|ghe tom|quay di|nghien rang|khinh bi|so hai|lui lai|ne tranh|gat tay|tuc gian|ghet|that thanh");
function afDelta(u,a){
 const nu=v9Norm(u),na=v9Norm(a);let pos=[],neg=[];
 for(const[l,re]of AF_PU)if(re.test(nu))pos.push(l);
 for(const[l,re]of AF_NU)if(re.test(nu))neg.push(l);
 let pa=0,ng=0;
 {const g=new RegExp(AF_PA.source,"g");let x;while((x=g.exec(na))&&pa<3)pa++}
 {const g=new RegExp(AF_NA.source,"g");let x;while((x=g.exec(na))&&ng<3)ng++}
 let d=pos.length*2-neg.length*4+pa-ng*2;
 if(pos.length>=2&&pa>=2)d+=2;
 let why="";
 if(d>0)why=(pos.length?pos.join(", "):"Nhân vật tỏ ra mềm lòng")+(pa?" · nhân vật có phản ứng tốt":"");
 else if(d<0)why=(neg.length?neg.join(", "):"Nhân vật bị tổn thương / khó chịu")+(ng?" · nhân vật phản ứng tiêu cực":"");
 else if(na.length>300&&!ng){d=1;why="Trò chuyện bình thường"}
 else why="Trò chuyện bình thường";
 return{d:v9Clamp(d,-15,15),why};
}
/* ----- trạng thái từng phiên: localStorage v9:aff gắn theo ID phiên ----- */
let AFC=null,AFBusy=false,AFLast="";
const afStore=()=>{if(!AFC){const c=v9Cfg("aff",{});if(!c.chats||typeof c.chats!=="object"||Array.isArray(c.chats))c.chats={};AFC=c}return AFC};
const afSave=()=>{const S=afStore(),ks=Object.keys(S.chats);if(ks.length>80){ks.sort((a,b)=>(S.chats[a].at||0)-(S.chats[b].at||0)).slice(0,ks.length-70).forEach(k=>delete S.chats[k])}v9Save("aff",S)};
const afCur=st=>v9Clamp(Math.round(st.base.s+st.dsum+(st.adj||0)),-100,100);
const afIsUser=t=>{try{return t.matches('[data-turn-role="User"],.lmp-user')||!!t.querySelector(".chat-turn-container.user")}catch(e){return false}};
const afHash=s=>String(ar(String(s||"").slice(0,300)));
function afTag(x){
 const m=/AFF\s*:\s*(\{[^{}]{0,400}\})/.exec(x||"");if(!m)return null;
 try{const o=JSON.parse(m[1]);return o&&typeof o==="object"?o:null}catch(e){return null}
}
/* xóa dòng ghi chú ẩn <!--AFF:…--> khỏi khung chat nếu nó bị hiện ra như chữ */
function afHideTag(t){
 try{
  const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);const hit=[];
  for(let n=w.nextNode();n;n=w.nextNode())if(n.data.indexOf("AFF")>=0&&/(?:<!--\s*)?AFF\s*:\s*\{[^{}]*\}\s*(?:-->)?/.test(n.data))hit.push(n);
  for(const n of hit)n.data=n.data.replace(/(?:<!--\s*)?AFF\s*:\s*\{[^{}]*\}\s*(?:-->)?/g,"");
 }catch(e){}
}
function afItems(){
 return F(C.turn).filter(t=>!t.closest("[data-lmp]")).map(t=>({t,u:afIsUser(t),x:gxTurnText(t)}));
}
/* gộp các lượt từ chỉ số `from` vào st (chỉ lượt model đã có chữ) */
function afFold(st,items,from){
 let pu="";
 for(let i=0;i<items.length;i++){
  const it=items[i];
  if(it.u){pu=it.x;continue}
  if(i<from||!it.x)continue;
  const tg=afTag(it.x);let d,why;
  if(tg&&(tg.score!=null||tg.delta!=null)){
   const cur=st.base.s+st.dsum+(st.adj||0);
   if(tg.score!=null&&isFinite(+tg.score))d=v9Clamp(+tg.score,-100,100)-cur;
   else d=parseFloat(String(tg.delta).replace("−","-"))||0;
   d=Math.round(d);why=String(tg.reason||tg.stage||"AI ghi trạng thái").slice(0,120);afHideTag(it.t);
  }else{const r=afDelta(pu,it.x);d=r.d;why=r.why}
  pu="";
  st.dsum+=d;
  if(d!==0){st.hist.push({i,d,s:afCur(st),w:why});if(st.hist.length>150)st.hist.splice(0,st.hist.length-150)}
 }
 st.n=items.length;st.h0=items.length?afHash(items[0].x):"";
}
function afBase(st,tx,man){
 const r=afSeed(tx);
 st.base={s:r.s,why:r.why,hidden:r.hidden,name:r.name||(st.base&&st.base.name)||"",src:man?"quét tay":tx?"System instructions":"mặc định",at:E(),sig:tx?afHash(tx):"",hit:r.hit};
 return r;
}
async function afSync(force){
 if(AFBusy)return;
 const cid=barsId();if(!cid||!v9OnChat())return;
 if(Wt()&&!force)return;
 const S=afStore();let st=S.chats[cid];
 const turns=F(C.turn).filter(t=>!t.closest("[data-lmp]"));
 if(!turns.length&&!st)return;
 AFBusy=true;
 try{
  const tx=hcSiText();
  if(!st){
   st=S.chats[cid]={base:{s:0},dsum:0,adj:0,n:0,h0:"",hist:[],at:E()};afBase(st,tx,false);
   const items=[];const all=afItems();
   for(let i=0;i<all.length;i++){items.push(all[i]);if(i%25===24)await v9Sleep(0);if(barsId()!==cid)return}
   afFold(st,items,0);st.at=E();afSave();return;
  }
  /* System instructions đổi / mới đọc được → tính lại điểm khởi điểm, giữ nguyên diễn biến */
  if(tx&&st.base.src!=="quét tay"&&st.base.sig!==afHash(tx)){afBase(st,tx,false);st.at=E();afSave()}
  const items=afItems();
  if(!items.length)return;
  if(items.length<st.n&&!force)return;
  if(force||(items.length>=st.n&&st.h0&&st.h0!==afHash(items[0].x))){
   st.dsum=0;st.hist=[];afFold(st,items,0);st.at=E();afSave();return;
  }
  if(items.length>st.n){afFold(st,items,st.n);st.at=E();afSave()}
 }finally{AFBusy=false}
}
/* dữ liệu cho thanh và bảng */
function afView(){
 const cid=barsId(),S=afStore(),st=cid&&S.chats[cid];
 let name="";try{const b=stBoard(cid),c=b&&b.chars&&(b.chars[b.cur]||Object.values(b.chars)[0]);name=c&&c.name||""}catch(e){}
 if(!st)return{cid,st:null,has:false,v:0,name:name||"Nhân vật",color:"#ec4f86"};
 const v=afCur(st),last=st.hist.length?st.hist[st.hist.length-1]:null;
 let color="#ec4f86";try{const b=stBoard(cid),c=b&&b.chars&&(b.chars[b.cur]||Object.values(b.chars)[0]);if(c&&c.color)color=c.color}catch(e){}
 return{cid,st,has:true,v,stage:afStage(v),name:st.base.name||name||"Nhân vật",color,last};
}
const hcState=afView;
function hcMake(){
 const root=v9$("div",{class:"lmp-root lmp-hc","data-lmp":"hc",hidden:true,role:"region","aria-label":"Thanh hảo cảm"});
 const row=v9$("button",{type:"button",class:"lmp-hc-row","aria-expanded":"false",title:"Hảo cảm — chạm để xem chi tiết"},
  v9$("span",{class:"lmp-hc-hr"},"♥"),v9$("span",{class:"lmp-hc-nm"},""),v9$("span",{class:"lmp-hc-tr"},v9$("i",{class:"lmp-hc-fl"}),v9$("i",{class:"lmp-hc-kn"})),
  v9$("span",{class:"lmp-hc-v"},""),v9$("span",{class:"lmp-hc-d"},""),v9$("i",{class:"lmp-hc-ch"}));
 const pn=v9$("div",{class:"lmp-hc-p",hidden:true});
 row.addEventListener("click",()=>{const on=pn.hidden;pn.hidden=!on;root.classList.toggle("is-open",on);row.setAttribute("aria-expanded",String(on));if(on)hcPaint(true)});
 root.append(row,pn);document.body.append(root);
 root.__r={row,pn,hr:row.children[0],nm:row.children[1],fl:row.children[2].firstChild,v:row.children[3],d:row.children[4]};
 return root;
}
/* tìm thanh tiêu đề thật: phần tử rộng, sát mép trên, cao vừa phải tại vài điểm ngang đầu trang → lấy đáy thấp nhất (gồm cả dòng đếm token) */
function hcHeader(){
 let best=null;
 try{
  for(const fx of[.5,.3,.7])for(const e of document.elementsFromPoint(Math.round(innerWidth*fx),22)){
   if(e.closest&&e.closest("[data-lmp]"))continue;
   const r=e.getBoundingClientRect();
   if(r.top<=40&&r.height>=32&&r.height<=260&&r.width>=innerWidth*.45&&(!best||r.bottom>best.bottom))best=r;
  }
 }catch(e){}
 if(!best){
  for(const e of document.querySelectorAll("ms-toolbar,ms-header-toolbar,header.toolbar,.playground-header,header,.toolbar")){
   if(e.closest("[data-lmp],nav,ms-navbar,ms-run-settings"))continue;
   const r=e.getBoundingClientRect();
   if(r.height>=30&&r.height<=260&&r.top<40&&r.width>innerWidth*.4){best=r;break}
  }
 }
 return best?{bottom:Math.round(best.bottom),left:Math.round(best.left),width:Math.round(best.width)}:{bottom:56,left:0,width:innerWidth};
}
const hcHeaderBottom=()=>hcHeader().bottom;
/* màn hẹp: panel Run settings / ngăn kéo menu đang phủ trang thì ẩn thanh để khỏi đè lên chúng */
function hcCovered(){
 if(innerWidth>=900)return false;
 if(document.querySelector("[data-lmp-navw]"))return true;
 const P=document.querySelector("ms-run-settings,ms-right-side-panel");
 if(P&&!P.closest("[data-lmp]")){const r=P.getBoundingClientRect();if(r.width>120&&r.height>120&&r.right>40&&r.left<innerWidth-40)return true}
 return false;
}
let hcSig="";
function hcPlace(root){
 const h=hcHeader(),w=Math.min(h.width-48,560),l=h.left+Math.round((h.width-w)/2);
 root.style.top=(h.bottom-1)+"px";root.style.left=Math.max(4,l)+"px";root.style.width=Math.max(220,w)+"px";
}
const AF_TAG_PROMPT='[Chỉ thị ẩn] Cuối MỖI phản hồi, thêm đúng một dòng ghi chú ẩn, không giải thích gì thêm: <!--AFF:{"score":<hảo cảm hiện tại của nhân vật với tôi, số từ -100 đến 100>,"delta":"<+n hoặc -n so với lượt trước>","stage":"<giai đoạn quan hệ>","reason":"<lý do ngắn>"}-->';
function hcSpark(st){
 const pts=[st.base.s];let s=st.base.s;for(const h of st.hist)pts.push(h.s);
 const a=pts.slice(-40),W=240,H=46,n=a.length;
 const X=i=>n<2?W/2:Math.round(i*(W-8)/(n-1))+4,Y=v=>Math.round((100-v)/200*(H-8))+4;
 const ns="http://www.w3.org/2000/svg",sv=document.createElementNS(ns,"svg");
 sv.setAttribute("viewBox","0 0 "+W+" "+H);sv.setAttribute("class","lmp-hc-sp");sv.setAttribute("role","img");sv.setAttribute("aria-label","Diễn biến hảo cảm");
 const z=document.createElementNS(ns,"line");z.setAttribute("x1","0");z.setAttribute("x2",String(W));z.setAttribute("y1",String(Y(0)));z.setAttribute("y2",String(Y(0)));z.setAttribute("class","z");sv.append(z);
 const pl=document.createElementNS(ns,"polyline");pl.setAttribute("points",a.map((v,i)=>X(i)+","+Y(v)).join(" "));pl.setAttribute("class","l");sv.append(pl);
 const c=document.createElementNS(ns,"circle");c.setAttribute("cx",String(X(n-1)));c.setAttribute("cy",String(Y(a[n-1])));c.setAttribute("r","3");c.setAttribute("class","d");sv.append(c);
 return sv;
}
function hcPaint(force){
 const root=V9S.hc;if(!root)return;
 const cfg=v9Cfg("hc",{on:true});
 if(!Wt()&&E()-AFLast>(force?0:2500)){AFLast=E();afSync(false).then(()=>{if(!AFBusy)hcPaint(false)}).catch(()=>{})}
 const show=cfg.on&&v9OnChat()&&!hcCovered()&&!document.documentElement.hasAttribute("data-lmp-cover");
 root.hidden=!show;if(!show)return;
 const V=afView(),st=V.st;
 const sig=[V.cid,V.v,V.name,V.has,st&&st.hist.length,st&&st.base.s,st&&st.adj,!root.__r.pn.hidden,root.__r.ed].join("|");
 hcPlace(root);
 if(!force&&sig===hcSig)return;hcSig=sig;
 const R=root.__r,v=V.v,neg=v<0;
 root.style.setProperty("--c",neg?"#6f7fb8":V.color);
 R.nm.textContent=V.name;
 R.fl.parentNode.style.setProperty("--p",(V.has?(v+100)/2:50)+"%");
 R.fl.style.setProperty("--f0",v<0?(v+100)/2+"%":"50%");
 R.row.title=V.has?"Hảo cảm "+afFmt(v)+" · "+V.stage+" — chạm để xem chi tiết":"Hảo cảm — chạm để xem chi tiết";
 R.v.textContent=V.has?afFmt(v):"—";
 const dl=V.last?V.last.d:null;R.d.textContent=dl?(dl>0?"▲"+dl:"▼"+Math.abs(dl)):"";R.d.className="lmp-hc-d"+(dl>0?" is-up":dl<0?" is-dn":"");
 if(R.pn.hidden)return;
 R.pn.textContent="";
 if(!V.has){R.pn.append(v9$("p",{class:"lmp-hc-ds"},"Chưa có dữ liệu cho phiên này. Mở ô System instructions rồi bấm “Quét lại từ đầu phiên chat”."));}
 else{
  R.pn.append(v9$("div",{class:"lmp-hc-bd"},v9$("b",{},"Hảo cảm "+afFmt(v)+" / ±100"),v9$("small",{},V.stage)));
  if(st.base.hidden)R.pn.append(v9$("small",{class:"lmp-hc-sm"},"Ngoài mặt có thể lạnh lùng, nhưng điểm thật bên trong là "+afFmt(v)+" (thích thầm)."));
  R.pn.append(v9$("p",{class:"lmp-hc-ds"},"Khởi điểm: "+afFmt(st.base.s)+" · "+afStage(st.base.s)+"\n"+st.base.why+(st.base.src?" ["+st.base.src+"]":"")));
  if(st.hist.length||true)R.pn.append(hcSpark(st));
  const lst=v9$("div",{class:"lmp-hc-tl"});
  for(const h of st.hist.slice(-8).reverse())lst.append(v9$("div",{class:"lmp-hc-ti"},v9$("b",{class:h.d>0?"is-up":"is-dn"},(h.d>0?"▲+":"▼−")+Math.abs(h.d)),v9$("span",{},"→ "+afFmt(h.s)),v9$("em",{},h.w)));
  if(!st.hist.length)lst.append(v9$("div",{class:"lmp-hc-ti"},v9$("em",{},"Chưa có biến động nào kể từ khởi điểm.")));
  R.pn.append(v9$("small",{class:"lmp-hc-sm"},"Diễn biến theo từng chặng (ước lượng cục bộ sau khi AI trả lời xong):"),lst);
 }
 const ac=v9$("div",{class:"lmp-hc-ac"});
 const rs=v9$("button",{type:"button",class:"lmp-hc-b"},"Quét lại từ đầu phiên chat");
 rs.addEventListener("click",async()=>{
  rs.disabled=true;rs.textContent="Đang quét…";
  try{
   try{await fdLoadAll()}catch(e){}
   const tx=hcSiText();const S=afStore(),cid=barsId();
   if(cid&&S.chats[cid]&&tx&&S.chats[cid].base.src!=="quét tay")afBase(S.chats[cid],tx,false);
   AFBusy=false;await afSync(true);
   const w=afView();v9Say("Đã quét "+(w.st?w.st.n:0)+" tin · hảo cảm hiện tại "+afFmt(w.v)+" ("+(w.stage||"")+")");
  }catch(e){Rt(e)}
  rs.disabled=false;rs.textContent="Quét lại từ đầu phiên chat";hcPaint(true);
 });
 const sc=v9$("button",{type:"button",class:"lmp-hc-b"},"Quét System instructions");
 sc.addEventListener("click",async()=>{
  sc.disabled=true;sc.textContent="Đang đọc…";
  try{
   let tx=hcSiText();
   if(!tx){tx=await Promise.race([rbSiRead(),v9Sleep(8000).then(()=>null)])||""}
   if(!tx.trim())v9Say("Không đọc được System instructions — hãy mở ô System instructions của AI Studio rồi thử lại.");
   else{const cid=barsId(),S=afStore();if(!S.chats[cid]){AFBusy=false;await afSync(true)}const c=S.chats[cid];if(c){const r=afBase(c,tx,false);c.at=E();afSave();v9Say("Khởi điểm: "+afFmt(r.s)+" — "+r.why)}}
  }catch(e){Rt(e)}
  sc.disabled=false;sc.textContent="Quét System instructions";hcPaint(true);
 });
 const ed=v9$("button",{type:"button",class:"lmp-hc-b"},"Chỉnh tay");
 ed.addEventListener("click",()=>{R.ed=!R.ed;hcPaint(true)});
 const cp=v9$("button",{type:"button",class:"lmp-hc-b",title:"Dán vào System instructions để AI tự ghi điểm sau mỗi lượt; thanh sẽ đọc và ẩn dòng đó"},"Chép chỉ thị tag AI");
 cp.addEventListener("click",async()=>{try{await copyText(AF_TAG_PROMPT);v9Say("Đã chép chỉ thị. Dán vào cuối System instructions — AI sẽ ghi tag ẩn, thanh tự đọc và ẩn nó.")}catch(e){v9Say("Không chép được")}});
 const bk=v9$("button",{type:"button",class:"lmp-hc-b"},"Bảng ký ức");bk.addEventListener("click",()=>{try{stOpenBoard()}catch(e){Rt(e)}});
 const hide=v9$("button",{type:"button",class:"lmp-hc-b"},"Ẩn thanh");hide.addEventListener("click",()=>{v9Save("hc",{on:false});hcPaint(true);v9Say("Đã ẩn thanh hảo cảm — bật lại ở Studio › Giao diện › Thanh hảo cảm")});
 ac.append(rs,sc,ed,cp,bk,hide);
 if(R.ed&&V.has){
  const inp=v9$("input",{type:"number",min:-100,max:100,step:1,value:String(v),"aria-label":"Hảo cảm (-100 đến 100)"}),ok=v9$("button",{type:"button",class:"lmp-hc-b"},"Lưu");
  const sv=()=>{const x=Math.round(+inp.value);if(!isFinite(x)||x<-100||x>100){v9Say("Nhập số từ -100 đến 100");return}
   st.adj=(st.adj||0)+(x-afCur(st));st.hist.push({i:st.n,d:x-v,s:x,w:"Chỉnh tay"});st.at=E();afSave();R.ed=false;hcPaint(true)};
  ok.addEventListener("click",sv);inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();sv()}e.stopPropagation()});
  R.pn.append(v9$("div",{class:"lmp-hc-ac lmp-hc-edit"},v9$("span",{},"Hảo cảm = "),inp,ok));
 }
 R.pn.append(ac);
}
function v9Hc(){
 V9S.hc=hcMake();
 const iv=setInterval(()=>{if(document.hidden)return;if(DG.idle("v9hc",3000))return;lmpAP("v9hc",()=>v9Safe("hc",()=>hcPaint(false)))},1000);
 gtSafe(window,"resize",()=>v9Safe("hc",()=>hcPaint(true)));
 St(()=>{clearInterval(iv);V9S.hc&&V9S.hc.remove();V9S.hc=null});
 v9Safe("hc",()=>hcPaint(true));
}
function gtSafe(t,ev,fn,o){try{t.addEventListener(ev,fn,o);St(()=>t.removeEventListener(ev,fn,o))}catch(e){}}
/* ---------- 2 · MÀU NỀN CHAT (nằm trong Studio › giao diện › nền trang) ---------- */
const CB_DEF={m:"none",c1:"#fdf3d9",c2:"#dbe9ff",a:160};
const cbCfg=()=>v9Cfg("cbg",CB_DEF);
function cbApply(){
 const c=cbCfg(),de=document.documentElement;
 let st=document.querySelector('style[data-lmp="v9-cbg"]');
 if(c.m==="none"){de.removeAttribute("data-lmp-cbg");if(st)st.remove();return}
 const bg=c.m==="grad"?"linear-gradient("+(+c.a||160)+"deg,"+c.c1+","+c.c2+")":c.c1;
 if(!st){st=document.createElement("style");st.setAttribute("data-lmp","v9-cbg");document.head.append(st)}
 st.textContent="html[data-lmp-cbg]{background:"+bg+"!important;background-attachment:fixed!important}";
 de.setAttribute("data-lmp-cbg",c.m);
}
/* các hàng chèn vào mục "Nền trang" của Studio, dùng đúng bộ điều khiển có sẵn của Studio */
function v9StudioRows(repaint){
 const c=cbCfg(),sv=()=>{v9Save("cbg",c);cbApply()};
 return[
  rowSeg("Màu nền khung chat",[["none","Không"],["solid","Một màu"],["grad","Gradient"]],()=>c.m,v=>{c.m=v;sv();repaint()}),
  c.m!=="none"&&rowColor("Màu nền chat 1",()=>c.c1,v=>{c.c1=v||CB_DEF.c1;sv()},"--bg-main",CB_DEF.c1),
  c.m==="grad"&&rowColor("Màu nền chat 2",()=>c.c2,v=>{c.c2=v||CB_DEF.c2;sv()},"--sky-soft",CB_DEF.c2),
  c.m==="grad"&&rowRange({label:"Góc gradient",min:0,max:360,def:160,step:5,get:()=>c.a,set:v=>{c.a=v==null?160:v;sv()},fmt:v=>v+"°"})
 ].filter(Boolean);
}
/* mục "Thanh hảo cảm" trong Studio › Giao diện (bật/tắt + quét lại) */
function v9HcSec(repaint){
 const set=(k,v)=>{const c=v9Cfg("hc",{on:true});c[k]=v;v9Save("hc",c);try{hcPaint(true)}catch(e){}};
 return sec("Thanh hảo cảm","sparkle",
  rowSwitch("Hiện thanh hảo cảm","Thanh nhỏ ngay dưới thanh tiêu đề, thang −100…+100: chạm để xem khởi điểm, diễn biến và chỉnh tay",()=>v9Cfg("hc",{on:true}).on!==false,v=>set("on",v)),
  h("div",{class:"lmp-acts"},j("quét lại từ đầu phiên chat","is-sm",()=>{
   v9Safe("hcscan",async()=>{try{await fdLoadAll()}catch(e){}const tx=hcSiText(),S=afStore(),cid=barsId();
    if(cid&&S.chats[cid]&&tx&&S.chats[cid].base.src!=="quét tay")afBase(S.chats[cid],tx,false);
    AFBusy=false;await afSync(true);const w=afView();v9Say(w.has?"Hảo cảm hiện tại "+afFmt(w.v)+" ("+w.stage+")":"Mở một phiên chat trước nhé.");try{hcPaint(true)}catch(e){}})})));
}
/* ---------- 3 · TÌM TRONG CHAT ---------- */
const FD={q:"",hits:[],cur:-1,busy:0,loaded:"",cache:new WeakMap(),scope:"cur"};
const fdNormChar=(()=>{const m=new Map();return ch=>{let r=m.get(ch);if(r==null){r=ch.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d");if(m.size<5000)m.set(ch,r)}return r}})();
function fdTurnIndex(t){
 const sg=DG.stamp(t),c=FD.cache.get(t);if(c&&c.sg===sg)return c;
 const nodes=[],ns=[],mp=[];let s="";
 const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;if(!p)return NodeFilter.FILTER_REJECT;if(p.closest("[data-lmp],script,style,button,"+C.thought))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});
 for(let n=w.nextNode();n;n=w.nextNode()){
  const d=n.data,ni=nodes.push(n)-1;
  for(let i=0;i<d.length;i++){const r=fdNormChar(d[i]);for(let j=0;j<r.length;j++){s+=r[j];mp.push(ni,i)}}
  s+=" ";mp.push(ni,d.length);
 }
 const o={sg,s,mp,nodes};FD.cache.set(t,o);return o;
}
function fdMarkTurn(t,on){try{t.classList.toggle("lmp-fd-hit",!!on)}catch(e){}}
async function fdRun(q){
 const my=++FD.busy;FD.q=q;
 for(const h of FD.hits)fdMarkTurn(h.t,false);
 FD.hits=[];FD.cur=-1;fdPaint();
 const nq=v9Norm(q).replace(/\s+/g," ").trim();
 if(nq.length<1){fdHl();fdInfo("");fdCount();return}
 const turns=F(C.turn).filter(t=>!t.closest("[data-lmp]"));
 let i=0;
 while(i<turns.length){
  const end=Math.min(turns.length,i+25);
  for(;i<end;i++){
   const t=turns[i],ix=fdTurnIndex(t);let from=0,p;
   while((p=ix.s.indexOf(nq,from))>=0&&FD.hits.length<4000){
    from=p+Math.max(1,nq.length);
    const a=ix.mp[p*2],ao=ix.mp[p*2+1],lp=p+nq.length-1,b=ix.mp[lp*2],bo=ix.mp[lp*2+1];
    if(a==null||b==null)continue;
    try{const r=document.createRange();r.setStart(ix.nodes[a],ao);r.setEnd(ix.nodes[b],Math.min(bo+1,ix.nodes[b].data.length));FD.hits.push({r,t})}catch(e){}
   }
  }
  if(my!==FD.busy)return;
  await v9Sleep(0);
 }
 if(my!==FD.busy)return;
 fdHl();fdCount();
 if(FD.hits.length){FD.cur=0;fdGo(0)}
}
function fdHl(){
 try{
  if(!(window.CSS&&CSS.highlights&&typeof Highlight!=="undefined"))return;
  CSS.highlights.delete("lmp-find");CSS.highlights.delete("lmp-find-cur");
  if(!FD.hits.length)return;
  CSS.highlights.set("lmp-find",new Highlight(...FD.hits.map(h=>h.r)));
 }catch(e){}
}
function fdGo(d){
 const n=FD.hits.length;if(!n)return;
 FD.cur=(FD.cur+d+n)%n;
 const h=FD.hits[FD.cur];
 try{
  if(!h.r.startContainer.isConnected){fdRun(FD.q);return}
  if(window.CSS&&CSS.highlights&&typeof Highlight!=="undefined")CSS.highlights.set("lmp-find-cur",new Highlight(h.r));
  for(const x of FD.hits)if(x.t!==h.t)fdMarkTurn(x.t,false);
  const supported=window.CSS&&CSS.highlights&&typeof Highlight!=="undefined";
  fdMarkTurn(h.t,!supported);
  const el=h.r.startContainer.parentElement||h.t;
  el.scrollIntoView({block:"center",inline:"nearest"});
 }catch(e){Rt(e)}
 fdCount();
}
function fdCount(){const c=V9S.fd&&V9S.fd.__n;if(!c)return;c.textContent=FD.hits.length?(FD.cur+1)+"/"+FD.hits.length:(FD.q?"0":"")}
function fdInfo(m){const s=V9S.fd&&V9S.fd.__s;if(s)s.textContent=m||""}
function fdPaint(){fdCount()}
/* tải hết tin cũ: mở tin đang bị ẩn bởi "chỉ hiện N tin gần nhất" rồi cuộn lên đầu cho tới khi số lượt không tăng nữa, xong trả lại vị trí đang đọc */
async function fdLoadAll(){
 const cid=barsId();if(FD.loaded===cid&&FD.loadedN===F(C.turn).length)return;
 try{globalThis.__lmpRcAll&&globalThis.__lmpRcAll()}catch(e){}
 const first=F(C.turn).find(t=>!t.closest("[data-lmp]"));if(!first)return;
 let sc=null;try{sc=xn(first)}catch(e){}
 if(!sc||sc===document.body||sc===document.documentElement)sc=document.scrollingElement||document.documentElement;
 const an=F(C.turn).find(t=>{const r=t.getBoundingClientRect();return r.bottom>40&&r.height>0})||first,off=an.getBoundingClientRect().top;
 let last=-1,same=0;
 for(let k=0;k<45&&same<3&&V9S.fd&&!V9S.fd.hidden;k++){
  sc.scrollTop=0;fdInfo("Đang tải tin cũ… "+F(C.turn).length+" tin");
  await v9Sleep(380);
  const n=F(C.turn).length;if(n===last)same++;else{same=0;last=n}
 }
 try{if(an.isConnected)sc.scrollTop+=an.getBoundingClientRect().top-off}catch(e){}
 FD.loaded=cid;FD.loadedN=F(C.turn).length;
 fdInfo("Đã tải "+FD.loadedN+" tin");
}
function fdMake(){
 const inp=v9$("input",{type:"search",placeholder:"Tìm (không phân biệt dấu)…","aria-label":"Tìm trong chat",autocomplete:"off",spellcheck:"false"});
 const n=v9$("span",{class:"lmp-fd-n"},""),s=v9$("div",{class:"lmp-fd-s"},""),l=v9$("div",{class:"lmp-fd-l"});
 const bp=v9$("button",{type:"button",class:"lmp-fd-nv",title:"Kết quả trước (Shift+Enter)","aria-label":"Kết quả trước"},"▲"),bn=v9$("button",{type:"button",class:"lmp-fd-nv",title:"Kết quả sau (Enter)","aria-label":"Kết quả sau"},"▼"),bx=v9$("button",{type:"button",title:"Đóng (Esc)","aria-label":"Đóng"},"✕");
 const sc=v9$("div",{class:"lmp-fd-sc",role:"group","aria-label":"Phạm vi tìm"},v9$("button",{type:"button","data-s":"cur"},"Phiên này"),v9$("button",{type:"button","data-s":"all"},"Mọi phiên"));
 const root=v9$("div",{class:"lmp-root lmp-fd","data-lmp":"fd",hidden:true,role:"search"},v9$("div",{class:"lmp-fd-r"},inp,n,bp,bn,bx),sc,s,l);
 root.__n=n;root.__s=s;root.__i=inp;root.__l=l;root.__sc=sc;
 const run=v=>FD.scope==="all"?gxRun(v):fdRun(v);
 let tm=0;
 inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(()=>v9Safe("find",()=>run(inp.value)),FD.scope==="all"?260:180)});
 inp.addEventListener("keydown",e=>{
  if(e.key==="Enter"){e.preventDefault();e.stopPropagation();clearTimeout(tm);if(FD.scope==="all"||FD.q!==inp.value)v9Safe("find",()=>run(inp.value));else fdGo(e.shiftKey?-1:1)}
  else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fdClose()}
 });
 sc.addEventListener("click",e=>{const b=e.target.closest("button[data-s]");if(!b||(b.dataset.s==="cur"&&!v9OnChat()))return;FD.scope=b.dataset.s;fdScope();v9Safe("find",()=>{if(FD.scope==="cur"){fdLoadAll().then(()=>run(inp.value))}else run(inp.value)})});
 bp.addEventListener("click",()=>fdGo(-1));bn.addEventListener("click",()=>fdGo(1));bx.addEventListener("click",fdClose);
 document.body.append(root);return root;
}
/* đổi phạm vi: bỏ tô sáng cũ, bật/tắt nút ▲▼ và danh sách kết quả toàn cục */
function fdScope(){
 const r=V9S.fd;if(!r)return;
 r.classList.toggle("is-all",FD.scope==="all");
 for(const b of r.__sc.children)b.classList.toggle("is-on",b.dataset.s===FD.scope);
 FD.busy++;
 try{CSS.highlights.delete("lmp-find");CSS.highlights.delete("lmp-find-cur")}catch(e){}
 for(const h of FD.hits)fdMarkTurn(h.t,false);FD.hits=[];FD.cur=-1;
 r.__l.textContent="";r.__n.textContent="";fdInfo("");
}
function fdClose(){
 const r=V9S.fd;if(!r||r.hidden)return;r.hidden=true;FD.busy++;
 try{CSS.highlights.delete("lmp-find");CSS.highlights.delete("lmp-find-cur")}catch(e){}
 for(const h of FD.hits)fdMarkTurn(h.t,false);FD.hits=[];FD.cur=-1;
}
function fdOpen(q){
 const r=V9S.fd||(V9S.fd=fdMake());
 const chat=v9OnChat();
 if(!chat)FD.scope="all";
 try{const hp=V9S.hc&&V9S.hc.__r&&V9S.hc.__r.pn;if(hp&&!hp.hidden)V9S.hc.__r.row.click()}catch(e){}
 r.style.top=(hcHeaderBottom()+(V9S.hc&&!V9S.hc.hidden?40:8))+"px";
 if(chat&&typeof q!=="string"&&r.hidden)FD.scope="cur";
 r.hidden=false;fdScope();
 if(typeof q==="string")r.__i.value=q;
 r.__i.focus();r.__i.select();
 if(FD.scope==="cur")v9Safe("find",async()=>{await fdLoadAll();if(!r.hidden&&r.__i.value)fdRun(r.__i.value);gxIndex(true).catch(()=>{})});
 else if(r.__i.value)v9Safe("find",()=>gxRun(r.__i.value));
}
function fdToggle(){const r=V9S.fd;if(r&&!r.hidden)fdClose();else fdOpen()}
/* ---------- 4 · NGỤY TRANG ---------- */
const CV_DEF=[
{id:"d1",t:"Sinh học 11 — Quang hợp ở thực vật",b:`# Quang hợp ở thực vật
Sinh học 11 · Chuyển hóa vật chất và năng lượng · Bản ghi chép ôn tập

## 1. Khái niệm và phương trình tổng quát
Quang hợp là quá trình sinh vật tự dưỡng (thực vật, tảo, một số vi khuẩn) sử dụng **năng lượng ánh sáng** để tổng hợp chất hữu cơ từ CO2 và nước, đồng thời giải phóng O2. Phương trình tổng quát:

> 6CO2 + 12H2O + năng lượng ánh sáng → C6H12O6 + 6O2 + 6H2O

Quá trình diễn ra chủ yếu ở **lục lạp** của tế bào mô giậu trong lá. Sắc tố chính là diệp lục a, diệp lục b (hấp thụ mạnh ánh sáng đỏ và xanh tím) và nhóm carotenoid (hấp thụ ánh sáng xanh, bảo vệ diệp lục khỏi cường độ sáng quá cao).

## 2. Hai pha của quang hợp
| Đặc điểm | Pha sáng | Pha tối (chu trình Calvin) |
|---|---|---|
| Vị trí | Màng tilacoit | Chất nền (stroma) |
| Điều kiện | Cần ánh sáng | Không cần ánh sáng trực tiếp, cần sản phẩm của pha sáng |
| Nguyên liệu | H2O, ADP, NADP+ | CO2, ATP, NADPH |
| Sản phẩm | ATP, NADPH, O2 | Đường (C6H12O6), ADP, NADP+ |
| Nguồn gốc O2 | Từ quang phân li nước | Không tạo O2 |

Trong pha sáng, diệp lục hấp thụ photon, electron được kích thích đi qua chuỗi truyền electron, tạo gradient proton để tổng hợp ATP. Trong pha tối, enzim RuBisCO gắn CO2 vào hợp chất 5 carbon RuBP, tạo APG (3 carbon), sau đó APG bị khử thành AlPG nhờ ATP và NADPH; một phần AlPG tạo glucôzơ, phần còn lại tái sinh RuBP.

## 3. So sánh thực vật C3, C4 và CAM
| Tiêu chí | Thực vật C3 | Thực vật C4 | Thực vật CAM |
|---|---|---|---|
| Đại diện | Lúa, đậu, rau muống | Ngô, mía, cao lương | Xương rồng, dứa, thuốc bỏ |
| Chất nhận CO2 đầu tiên | RuBP | PEP | PEP (ban đêm) |
| Sản phẩm cố định đầu tiên | APG (3C) | Axit oxaloaxetic (4C) | Axit oxaloaxetic → malat |
| Hô hấp sáng | Có, làm giảm năng suất | Gần như không có | Không đáng kể |
| Môi trường sống | Ôn đới, đủ nước | Nhiệt đới, cường độ sáng cao | Hoang mạc, khô hạn |

## 4. Các yếu tố ảnh hưởng đến quang hợp
- **Ánh sáng:** cường độ tăng thì quang hợp tăng đến điểm bão hòa ánh sáng; sau đó không tăng nữa. Ánh sáng đỏ và xanh tím hiệu quả nhất.
- **Nồng độ CO2:** tăng đến điểm bão hòa CO2 (khoảng 0,05–0,1%) thì quang hợp tăng; vượt ngưỡng sẽ không còn tác dụng.
- **Nước:** thiếu nước làm khí khổng đóng, giảm lượng CO2 vào lá.
- **Nhiệt độ:** tối ưu khoảng 25–35°C với đa số cây; quá cao làm enzim biến tính.
- **Chất khoáng:** Mg là thành phần của diệp lục; N, P, K ảnh hưởng đến tổng hợp enzim và ATP.

## 5. Ý nghĩa
1. Cung cấp chất hữu cơ làm thức ăn cho mọi sinh vật.
2. Biến đổi năng lượng ánh sáng thành hóa năng tích lũy trong chất hữu cơ.
3. Điều hòa không khí: giữ cân bằng tỉ lệ O2 và CO2 trong khí quyển.

## Câu hỏi tự kiểm tra
1. Vì sao pha tối vẫn cần pha sáng dù không dùng ánh sáng trực tiếp?
2. Giải thích vì sao thực vật C4 có năng suất cao hơn C3 ở vùng nắng nóng.
3. Nếu khí khổng đóng lâu ngày, nồng độ CO2 trong lá thay đổi ra sao và ảnh hưởng thế nào tới chu trình Calvin?`},
{id:"d2",t:"Vật lí 10 — Ba định luật Newton và các lực cơ học",b:`# Động lực học chất điểm
Vật lí 10 · Ba định luật Newton và các lực cơ học thường gặp

## 1. Ba định luật Newton
**Định luật I (quán tính):** Nếu một vật không chịu tác dụng của lực nào hoặc chịu tác dụng của các lực có hợp lực bằng 0 thì nó giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều.

**Định luật II:** Gia tốc của vật cùng hướng với lực tác dụng lên vật, có độ lớn tỉ lệ thuận với độ lớn của lực và tỉ lệ nghịch với khối lượng của vật.

> a = F / m, hay F = m·a (F là hợp lực, đơn vị N; m tính bằng kg; a tính bằng m/s²)

**Định luật III:** Khi vật A tác dụng lên vật B một lực thì vật B cũng tác dụng lại vật A một lực. Hai lực này **cùng giá, cùng độ lớn, ngược chiều** và đặt vào hai vật khác nhau nên không triệt tiêu nhau.

## 2. Các lực cơ học thường gặp
| Lực | Công thức | Đặc điểm |
|---|---|---|
| Trọng lực | P = m·g | Hướng xuống, g ≈ 9,8 m/s² (thường lấy 10 m/s² khi tính nhanh) |
| Lực đàn hồi của lò xo | F = k·Δl | Ngược hướng biến dạng; Δl là độ biến dạng, k là độ cứng (N/m) |
| Lực ma sát trượt | Fms = μ·N | Ngược chiều chuyển động, μ là hệ số ma sát trượt |
| Lực hấp dẫn | F = G·m1·m2 / r² | G = 6,67·10⁻¹¹ N·m²/kg² |
| Lực hướng tâm | Fht = m·v²/r = m·ω²·r | Hướng vào tâm quỹ đạo tròn |

## 3. Phương pháp giải bài toán động lực học
1. Vẽ hình, chọn hệ trục tọa độ (một trục theo hướng chuyển động).
2. Xác định và biểu diễn **tất cả** các lực tác dụng lên vật.
3. Viết phương trình định luật II dạng vectơ: ΣF = m·a.
4. Chiếu phương trình lên các trục, giải hệ để tìm đại lượng cần tìm.

## 4. Ví dụ mẫu
Một vật khối lượng 2 kg đặt trên mặt phẳng ngang, được kéo bằng lực 10 N theo phương ngang. Hệ số ma sát trượt μ = 0,2 và g = 10 m/s². Tính gia tốc của vật.

- Phản lực: N = P = m·g = 2·10 = 20 N.
- Lực ma sát: Fms = μ·N = 0,2·20 = 4 N.
- Hợp lực theo phương chuyển động: F − Fms = 10 − 4 = 6 N.
- Gia tốc: a = 6 / 2 = **3 m/s²**.

## 5. Chuyển động thẳng biến đổi đều (nhắc lại)
| Đại lượng | Công thức |
|---|---|
| Vận tốc | v = v0 + a·t |
| Quãng đường | s = v0·t + ½·a·t² |
| Hệ thức độc lập thời gian | v² − v0² = 2·a·s |

## Lưu ý khi làm bài
- Luôn đổi đơn vị về hệ SI trước khi thay số.
- Hai lực trực đối (định luật III) tác dụng lên hai vật khác nhau, không cộng lại trong cùng một phương trình.
- Khi vật trên mặt phẳng nghiêng góc α: P chia thành P·sinα (dọc mặt phẳng) và P·cosα (vuông góc mặt phẳng).`},
{id:"d3",t:"Lịch sử 12 — Cách mạng tháng Tám năm 1945",b:`# Cách mạng tháng Tám năm 1945
Lịch sử 12 · Việt Nam 1939–1945 · Tóm tắt kiến thức và dòng thời gian

## 1. Bối cảnh
- Chiến tranh thế giới thứ hai kết thúc ở châu Á: ngày **15/8/1945** Nhật Bản tuyên bố đầu hàng Đồng minh vô điều kiện. Quân Nhật ở Đông Dương hoang mang, chính quyền tay sai rệu rã.
- Ở trong nước, nhân dân ta chịu hai tầng áp bức Pháp – Nhật; nạn đói cuối năm 1944 đầu năm 1945 làm hơn hai triệu người chết.
- Mặt trận Việt Minh (thành lập 19/5/1941) đã xây dựng lực lượng chính trị, lực lượng vũ trang và căn cứ địa Việt Bắc; cao trào kháng Nhật cứu nước nổ ra sau cuộc đảo chính Nhật – Pháp ngày 9/3/1945.

## 2. Dòng thời gian chính
| Thời gian | Sự kiện |
|---|---|
| 9/3/1945 | Nhật đảo chính Pháp, Đảng ra chỉ thị “Nhật – Pháp bắn nhau và hành động của chúng ta” |
| 13/8/1945 | Ủy ban khởi nghĩa toàn quốc thành lập, ra Quân lệnh số 1 |
| 14–15/8/1945 | Hội nghị toàn quốc của Đảng họp tại Tân Trào, quyết định phát động Tổng khởi nghĩa |
| 16/8/1945 | Quốc dân đại hội Tân Trào tán thành chủ trương Tổng khởi nghĩa, thông qua 10 chính sách của Việt Minh, bầu Ủy ban dân tộc giải phóng do Hồ Chí Minh làm Chủ tịch |
| 19/8/1945 | Khởi nghĩa thắng lợi ở Hà Nội |
| 23/8/1945 | Khởi nghĩa thắng lợi ở Huế |
| 25/8/1945 | Khởi nghĩa thắng lợi ở Sài Gòn |
| 30/8/1945 | Vua Bảo Đại thoái vị |
| 2/9/1945 | Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình, khai sinh nước Việt Nam Dân chủ Cộng hòa |

## 3. Nguyên nhân thắng lợi
1. **Truyền thống yêu nước** của dân tộc và sự chuẩn bị lâu dài qua ba cao trào cách mạng (1930–1931, 1936–1939, 1939–1945).
2. **Sự lãnh đạo sáng suốt của Đảng Cộng sản Đông Dương** đứng đầu là Chủ tịch Hồ Chí Minh, đường lối giải phóng dân tộc đúng đắn.
3. **Mặt trận Việt Minh** tập hợp được đông đảo quần chúng, xây dựng lực lượng vũ trang và căn cứ địa cách mạng.
4. **Thời cơ cách mạng:** Nhật đầu hàng Đồng minh, kẻ thù trực tiếp của nhân dân ta gục ngã; Đảng nắm bắt đúng thời cơ “ngàn năm có một”.

## 4. Ý nghĩa lịch sử
- Phá tan xiềng xích thực dân gần 100 năm và ách phát xít Nhật, lật đổ chế độ quân chủ hàng nghìn năm.
- Lập ra nước Việt Nam Dân chủ Cộng hòa, nhà nước dân chủ nhân dân đầu tiên ở Đông Nam Á.
- Mở ra kỷ nguyên mới: độc lập dân tộc gắn liền với chủ nghĩa xã hội; cổ vũ phong trào giải phóng dân tộc trên thế giới.

## 5. Bài học kinh nghiệm
- Kết hợp đúng đắn nhiệm vụ dân tộc và dân chủ; nắm vững thời cơ; kết hợp lực lượng chính trị với lực lượng vũ trang; xây dựng khối đại đoàn kết toàn dân.

## Câu hỏi ôn tập
1. Vì sao nói Tổng khởi nghĩa tháng Tám nổ ra đúng thời cơ?
2. So sánh vai trò của Hội nghị toàn quốc của Đảng và Quốc dân đại hội Tân Trào.
3. Nêu ý nghĩa quốc tế của Cách mạng tháng Tám.`},
{id:"d4",t:"Toán 10 — Hàm số bậc hai và đồ thị parabol",b:`# Hàm số bậc hai
Toán 10 · y = ax² + bx + c (a ≠ 0) · Tổng hợp lí thuyết và bài tập mẫu

## 1. Đồ thị là một parabol
Đồ thị hàm số y = ax² + bx + c là một **parabol** có:
- Đỉnh I(−b/(2a); −Δ/(4a)), với Δ = b² − 4ac.
- Trục đối xứng là đường thẳng x = −b/(2a).
- Bề lõm quay lên nếu a > 0, quay xuống nếu a < 0.
- Cắt trục tung tại điểm (0; c).

## 2. Bảng biến thiên
| Trường hợp | a > 0 | a < 0 |
|---|---|---|
| Khoảng nghịch biến | (−∞; −b/(2a)) | (−b/(2a); +∞) |
| Khoảng đồng biến | (−b/(2a); +∞) | (−∞; −b/(2a)) |
| Giá trị cực trị | Giá trị nhỏ nhất y = −Δ/(4a) tại x = −b/(2a) | Giá trị lớn nhất y = −Δ/(4a) tại x = −b/(2a) |

## 3. Số giao điểm với trục hoành
| Biệt thức | Số nghiệm của ax² + bx + c = 0 | Vị trí parabol so với trục Ox |
|---|---|---|
| Δ > 0 | Hai nghiệm phân biệt x1,2 = (−b ± √Δ)/(2a) | Cắt Ox tại hai điểm |
| Δ = 0 | Nghiệm kép x = −b/(2a) | Tiếp xúc Ox tại đỉnh |
| Δ < 0 | Vô nghiệm | Không cắt Ox |

## 4. Các bước khảo sát và vẽ parabol
1. Xác định hệ số a, b, c và chiều bề lõm.
2. Tìm tọa độ đỉnh và trục đối xứng.
3. Tìm giao điểm với các trục tọa độ (nếu có).
4. Lập bảng giá trị với vài điểm đối xứng qua trục.
5. Vẽ đồ thị đi qua các điểm đã tìm, nhớ nét cong trơn ở đỉnh.

## 5. Bài tập mẫu
**Bài 1.** Khảo sát và vẽ đồ thị hàm số y = x² − 4x + 3.
- a = 1 > 0 nên bề lõm quay lên.
- Hoành độ đỉnh x = −(−4)/(2·1) = 2; tung độ đỉnh y = 2² − 4·2 + 3 = −1. Vậy đỉnh I(2; −1).
- Δ = 16 − 12 = 4 > 0: cắt Ox tại x = 1 và x = 3; cắt Oy tại (0; 3).

| x | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| y | 3 | 0 | −1 | 0 | 3 |

**Bài 2.** Tìm m để parabol y = x² − 2x + m cắt trục Ox tại hai điểm phân biệt.
- Δ' = 1 − m > 0 ⇔ **m < 1**.

**Bài 3.** Tìm giá trị lớn nhất của y = −2x² + 8x − 3.
- Đỉnh có x = −8/(2·(−2)) = 2, y = −8 + 16 − 3 = 5. Vậy giá trị lớn nhất bằng **5** khi x = 2.

## Lỗi thường gặp
- Quên đổi dấu của b khi tính hoành độ đỉnh.
- Nhầm khoảng đồng biến, nghịch biến khi a < 0.
- Tính sai Δ do bỏ sót dấu âm của hệ số.`},
{id:"d5",t:"Ngữ văn 11 — Phân tích truyện ngắn “Chí Phèo” (Nam Cao)",b:`# Phân tích truyện ngắn “Chí Phèo” — Nam Cao
Ngữ văn 11 · Dàn ý chi tiết và luận điểm trọng tâm

## 1. Tác giả và tác phẩm
- **Nam Cao** (1915–1951), tên khai sinh Trần Hữu Tri, quê ở Hà Nam, là nhà văn hiện thực xuất sắc trước Cách mạng tháng Tám.
- Tác phẩm ra đời năm 1941, ban đầu có tên “Cái lò gạch cũ”, sau đổi thành “Đôi lứa xứng đôi”, từ năm 1946 mang tên **“Chí Phèo”**.
- Đề tài: người nông dân nghèo bị đẩy vào con đường bị tha hóa trong xã hội nông thôn Việt Nam trước 1945.

## 2. Tóm tắt cốt truyện
Chí Phèo là đứa trẻ bị bỏ rơi ở lò gạch cũ, lớn lên đi ở cho nhiều nhà. Bá Kiến vì ghen tuông vô cớ đã đẩy Chí vào tù. Ra tù, Chí biến thành một con quỷ dữ, chuyên rạch mặt ăn vạ và làm tay sai cho Bá Kiến. Gặp Thị Nở, Chí được chăm sóc bằng bát cháo hành, thức tỉnh khát vọng làm người lương thiện nhưng bị bà cô Thị Nở ngăn cấm. Tuyệt vọng, Chí xách dao đến nhà Bá Kiến, giết hắn rồi tự sát.

## 3. Bố cục và giá trị nội dung
| Phần | Nội dung chính | Nghệ thuật tiêu biểu |
|---|---|---|
| Mở đầu | Tiếng chửi của Chí Phèo trong cơn say | Mở đầu độc đáo, gây ấn tượng mạnh |
| Phát triển | Quá trình tha hóa, cuộc gặp Thị Nở, sự thức tỉnh | Miêu tả tâm lí tinh tế, ngôn ngữ đa giọng |
| Kết thúc | Cái chết của Chí Phèo; hình ảnh lò gạch cũ | Kết cấu vòng tròn, gợi ý nghĩa về bi kịch tiếp diễn |

## 4. Các luận điểm trọng tâm
1. **Bi kịch bị cự tuyệt quyền làm người:** Chí bị tha hóa cả nhân hình (cái mặt “câng câng”) lẫn nhân tính; khi thức tỉnh lại bị xã hội cự tuyệt.
2. **Tố cáo xã hội:** chế độ phong kiến, thực dân nửa phong kiến đã đẩy người lương thiện vào con đường cùng; Bá Kiến tiêu biểu cho giai cấp thống trị xảo quyệt.
3. **Giá trị nhân đạo:** Nam Cao phát hiện phần người ngay trong con quỷ dữ, trân trọng khát vọng hướng thiện; lời kêu cứu “Ai cho tao lương thiện?” là tiếng kêu đau đớn của người bị tước quyền sống.
4. **Nghệ thuật:** xây dựng điển hình, nhân vật độc đáo; kết cấu đảo tuyến thời gian; giọng điệu vừa lạnh lùng vừa đầy thương cảm.

## 5. Nhân vật
| Nhân vật | Vai trò | Đặc điểm |
|---|---|---|
| Chí Phèo | Nhân vật chính | Từ người nông dân lương thiện thành quỷ dữ rồi thức tỉnh |
| Bá Kiến | Kẻ áp bức | Lí trưởng gian hùng, đại diện cường hào |
| Thị Nở | Người đánh thức | Xấu xí, ngờ nghệch nhưng chân thành |
| Bà cô Thị Nở | Lực cản | Đại diện cho định kiến xã hội |

## 6. Gợi ý mở bài
“Nam Cao là cây bút hiện thực xuất sắc với nhiều tác phẩm đi sâu vào số phận người nông dân nghèo. Truyện ngắn ‘Chí Phèo’ là kiệt tác, khắc họa bi kịch bị tha hóa và cự tuyệt quyền làm người, qua đó thể hiện tư tưởng nhân đạo sâu sắc.”`},
{id:"d6",t:"Văn phòng — Báo cáo quý III và kế hoạch quý IV (Phòng Hành chính – Nhân sự)",b:`# Báo cáo kết quả hoạt động quý III và kế hoạch quý IV
Phòng Hành chính – Nhân sự · Kỳ báo cáo: 01/07 – 30/09 · Người lập: Trưởng phòng HC–NS · Gửi: Ban Giám đốc

## 1. Tóm tắt điều hành
- Quý III hoàn thành **92%** kế hoạch đề ra; 11/12 đầu việc trọng tâm đúng hạn, 1 đầu việc (nâng cấp phần mềm chấm công) lùi sang quý IV do chờ phê duyệt ngân sách.
- Chi phí vận hành văn phòng thấp hơn dự toán **4,3%** nhờ đàm phán lại hợp đồng văn phòng phẩm và điện nước.
- Tỷ lệ nghỉ việc trong quý là **2,1%** (mục tiêu dưới 3%); thời gian tuyển dụng trung bình rút từ 38 xuống 31 ngày.
- Đề xuất ưu tiên quý IV: hoàn tất số hóa hồ sơ nhân sự, đào tạo hội nhập cho nhân viên mới và chuẩn bị đánh giá năng lực cuối năm.

## 2. Kết quả theo chỉ tiêu chính
| Chỉ tiêu | Kế hoạch | Thực hiện | Mức đạt | Ghi chú |
| --- | --- | --- | --- | --- |
| Tuyển dụng nhân sự mới | 14 người | 13 người | 93% | Còn 1 vị trí kế toán thuế |
| Thời gian tuyển dụng trung bình | 35 ngày | 31 ngày | Vượt | Dùng thêm kênh giới thiệu nội bộ |
| Tỷ lệ nghỉ việc | Dưới 3% | 2,1% | Đạt | 3 trường hợp, đã phỏng vấn thôi việc |
| Giờ đào tạo bình quân | 6 giờ/người | 5,4 giờ/người | 90% | Hai lớp kỹ năng mềm dời sang tháng 10 |
| Hồ sơ nhân sự đã số hóa | 70% | 64% | 91% | Thiếu nhân lực nhập liệu |
| Phản hồi yêu cầu hành chính trong 24 giờ | 95% | 97% | Vượt | Dùng phiếu yêu cầu trực tuyến |

## 3. Ngân sách vận hành quý III
| Khoản mục | Dự toán (triệu đồng) | Thực chi (triệu đồng) | Chênh lệch |
| --- | --- | --- | --- |
| Văn phòng phẩm và vật tư | 48 | 44 | -4 |
| Điện, nước, internet | 120 | 117 | -3 |
| Đào tạo và phát triển | 85 | 72 | -13 |
| Phúc lợi và sự kiện nội bộ | 150 | 158 | +8 |
| Bảo trì thiết bị văn phòng | 60 | 55 | -5 |
| **Tổng cộng** | **463** | **446** | **-17** |

> Khoản phúc lợi vượt dự toán 8 triệu đồng do tổ chức thêm buổi gặp mặt tổng kết nửa năm; đã được Giám đốc duyệt bổ sung bằng văn bản.

## 4. Các công việc đã hoàn thành
1. Rà soát và cập nhật nội quy lao động, thang bảng lương theo quy định hiện hành; phổ biến đến toàn bộ nhân viên trong tháng 8.
2. Ký lại hợp đồng dịch vụ vệ sinh, bảo vệ và văn phòng phẩm với mức giá thấp hơn bình quân 6%.
3. Triển khai phiếu yêu cầu hành chính trực tuyến, giảm đáng kể số yêu cầu qua điện thoại và tin nhắn.
4. Tổ chức 2 đợt kiểm tra sức khỏe định kỳ và 1 buổi diễn tập phòng cháy chữa cháy.
5. Hoàn tất kế hoạch đào tạo hội nhập 30 ngày cho nhân viên mới, kèm bảng theo dõi do người hướng dẫn cập nhật hàng tuần.

## 5. Tồn tại và nguyên nhân
- **Số hóa hồ sơ chậm:** khối lượng hồ sơ giấy tồn từ các năm trước lớn hơn ước tính ban đầu khoảng 20%.
- **Phần mềm chấm công:** bản hiện tại chưa tích hợp với bảng lương, phải đối chiếu thủ công cuối tháng, mất bình quân 2 ngày công.
- **Đào tạo:** lịch học trùng với cao điểm cuối quý của các phòng kinh doanh và kế toán nên nhiều người vắng mặt.

## 6. Đánh giá rủi ro
| Rủi ro | Mức độ | Khả năng xảy ra | Biện pháp phòng ngừa |
| --- | --- | --- | --- |
| Thiếu nhân sự kế toán thuế cuối năm | Cao | Trung bình | Thuê ngoài tạm thời, đẩy nhanh tuyển dụng |
| Sai lệch dữ liệu chấm công và lương | Trung bình | Cao | Nâng cấp phần mềm, đối chiếu hai lớp |
| Nghỉ việc tập trung sau thưởng cuối năm | Trung bình | Trung bình | Trao đổi sớm với nhân sự chủ chốt, rà soát lương thưởng |
| Hồ sơ giấy hư hỏng hoặc thất lạc | Thấp | Thấp | Ưu tiên số hóa hồ sơ quan trọng trước |

## 7. Kế hoạch quý IV
| Nhiệm vụ | Phụ trách | Bắt đầu | Hạn hoàn thành | Sản phẩm bàn giao |
| --- | --- | --- | --- | --- |
| Nâng cấp phần mềm chấm công và tích hợp bảng lương | Chuyên viên nhân sự | 10/10 | 30/11 | Hệ thống chạy thử, hướng dẫn sử dụng |
| Số hóa 100% hồ sơ nhân sự đang làm việc | Nhân viên hành chính | 05/10 | 15/12 | Kho dữ liệu có phân quyền |
| Tuyển vị trí kế toán thuế | Chuyên viên tuyển dụng | 01/10 | 31/10 | Thư mời nhận việc đã ký |
| Đào tạo hội nhập và kỹ năng mềm | Trưởng phòng | 15/10 | 20/12 | Báo cáo kết quả và phản hồi học viên |
| Đánh giá năng lực cuối năm | Trưởng phòng, các trưởng bộ phận | 01/12 | 31/12 | Bảng xếp loại và đề xuất khen thưởng |
| Lập dự toán ngân sách năm tới | Trưởng phòng, Kế toán | 01/11 | 30/11 | Dự toán trình Ban Giám đốc |

## 8. Kiến nghị
- Phê duyệt ngân sách nâng cấp phần mềm chấm công (dự kiến 36 triệu đồng) để triển khai ngay đầu quý IV.
- Cho phép thuê thêm 1 nhân viên thời vụ nhập liệu trong 8 tuần để kịp tiến độ số hóa hồ sơ.
- Thống nhất khung giờ đào tạo cố định vào chiều thứ Năm hàng tuần, tránh các ngày chốt số liệu.

## 9. Mẫu biên bản họp giao ban tuần
- **Thời gian, địa điểm:** 08:30 thứ Hai, phòng họp tầng 2.
- **Thành phần:** Trưởng phòng, chuyên viên nhân sự, nhân viên hành chính, đại diện kế toán.
- **Nội dung:** kiểm điểm công việc tuần trước; thông báo kế hoạch tuần này; vướng mắc cần hỗ trợ.
- **Kết luận và phân công:** ghi rõ người phụ trách, hạn hoàn thành; người ghi biên bản gửi email cho các bên trong ngày.

## 10. Danh mục kiểm tra trước khi nộp báo cáo
- Số liệu khớp với báo cáo của kế toán và phần mềm nhân sự.
- Mọi bảng đều có đơn vị tính và kỳ báo cáo.
- Đã gửi bản nháp cho các trưởng bộ phận góp ý ít nhất 2 ngày làm việc trước hạn.
- Đã lưu bản cuối ở dạng PDF và bản chỉnh sửa được vào thư mục chung của phòng.`}
];
const cvCfg=()=>{const c=v9Cfg("cv",{sel:"d1",mine:[],tap3:true});if(!Array.isArray(c.mine))c.mine=[];return c};
const cvAll=c=>CV_DEF.concat(c.mine.map(x=>({id:x.id,t:x.t,b:x.b,own:true})));
/* trình hiển thị văn bản kiểu Markdown gọn (tiêu đề, danh sách, bảng, trích dẫn, in đậm/nghiêng/mã) — chỉ dựng bằng textContent, không innerHTML */
function cvInline(parent,s){
 const re=/(\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|`([^`]+)`)/g;let i=0,m;
 while((m=re.exec(s))){
  if(m.index>i)parent.append(document.createTextNode(s.slice(i,m.index)));
  if(m[2]!=null)parent.append(v9$("strong",{},m[2]));else if(m[3]!=null)parent.append(v9$("em",{},m[3]));else parent.append(v9$("code",{},m[4]));
  i=m.index+m[0].length;
 }
 if(i<s.length)parent.append(document.createTextNode(s.slice(i)));
}
function cvRender(md){
 const root=document.createDocumentFragment(),L=String(md||"").replace(/\r/g,"").split("\n");
 const cells=l=>{let t=l.trim();if(t[0]==="|")t=t.slice(1);if(t.slice(-1)==="|")t=t.slice(0,-1);return t.split("|").map(x=>x.trim())};
 const isSep=l=>/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
 for(let i=0;i<L.length;){
  const l=L[i];
  if(!l.trim()){i++;continue}
  let m;
  if((m=/^(#{1,3})\s+(.*)$/.exec(l))){const h=v9$("h"+m[1].length);cvInline(h,m[2]);root.append(h);i++;continue}
  if(/^\s*(-{3,}|\*{3,})\s*$/.test(l)){root.append(v9$("hr"));i++;continue}
  if(/^\s*\|/.test(l)&&i+1<L.length&&isSep(L[i+1])){
   const hd=cells(l),tb=v9$("table"),th=v9$("thead"),tr=v9$("tr");
   for(const c of hd){const e=v9$("th");cvInline(e,c);tr.append(e)}th.append(tr);tb.append(th);
   const tbd=v9$("tbody");i+=2;
   while(i<L.length&&/^\s*\|/.test(L[i])){const r=v9$("tr");for(const c of cells(L[i])){const e=v9$("td");cvInline(e,c);r.append(e)}tbd.append(r);i++}
   tb.append(tbd);root.append(v9$("div",{class:"lmp-cv-tw"},tb));continue;
  }
  if(/^\s*>/.test(l)){const q=v9$("blockquote"),buf=[];while(i<L.length&&/^\s*>/.test(L[i])){buf.push(L[i].replace(/^\s*>\s?/,""));i++}const p=v9$("p");cvInline(p,buf.join(" "));q.append(p);root.append(q);continue}
  if(/^\s*([-*•])\s+/.test(l)){const u=v9$("ul");while(i<L.length&&/^\s*([-*•])\s+/.test(L[i])){const li=v9$("li");cvInline(li,L[i].replace(/^\s*([-*•])\s+/,""));u.append(li);i++}root.append(u);continue}
  if(/^\s*\d+[.)]\s+/.test(l)){const o=v9$("ol");while(i<L.length&&/^\s*\d+[.)]\s+/.test(L[i])){const li=v9$("li");cvInline(li,L[i].replace(/^\s*\d+[.)]\s+/,""));o.append(li);i++}root.append(o);continue}
  const buf=[];
  while(i<L.length&&L[i].trim()&&!/^(#{1,3}\s|\s*>|\s*([-*•])\s+|\s*\d+[.)]\s+|\s*\|)/.test(L[i])){buf.push(L[i]);i++}
  if(!buf.length){buf.push(L[i]);i++}
  const p=v9$("p");cvInline(p,buf.join(" "));root.append(p);
 }
 return root;
}
function cvBuild(){
 const c=cvCfg(),it=cvAll(c).find(x=>x.id===c.sel)||CV_DEF[0];
 const box=V9S.cv||(V9S.cv=v9$("div",{class:"lmp-root lmp-cv","data-lmp":"cv",hidden:true,role:"document"}));
 box.textContent="";
 const meta=v9$("div",{class:"lmp-cv-meta"},"Tài liệu ôn tập · cuộn để đọc");
 box.append(v9$("div",{class:"lmp-cv-in"},meta,cvRender(it.b)));
 if(!box.isConnected)document.body.append(box);
 box.scrollTop=0;return box;
}
let cvLp=null;
function cvOn(){
 if(document.documentElement.hasAttribute("data-lmp-cover"))return;
 const box=cvBuild();box.hidden=false;document.documentElement.setAttribute("data-lmp-cover","");
 try{sessionStorage.setItem("lmp:v9:cv","1")}catch(e){}
 try{if(V9S.fd&&!V9S.fd.hidden)fdClose()}catch(e){}
 if(V9S.hc)V9S.hc.hidden=true;
}
function cvOff(){
 const box=V9S.cv;document.documentElement.removeAttribute("data-lmp-cover");
 try{sessionStorage.removeItem("lmp:v9:cv")}catch(e){}
 if(box)box.hidden=true;
 hcSig="";v9Safe("hc",()=>hcPaint(true));
}
const cvToggle=()=>document.documentElement.hasAttribute("data-lmp-cover")?cvOff():cvOn();
/* nhấn giữ trên màn che ~0,6 giây để gỡ (không nhầm với cuộn / bôi chữ); Esc hoặc Ctrl+Shift+X cũng gỡ */
function cvBindHold(box){
 if(box.__hold)return;box.__hold=true;
 let t=0,x0=0,y0=0;
 const stop=()=>{clearTimeout(t);t=0};
 box.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button)return;stop();x0=e.clientX;y0=e.clientY;t=setTimeout(()=>{t=0;if(!window.getSelection||!String(getSelection()).trim())cvOff()},650)});
 box.addEventListener("pointermove",e=>{if(t&&Math.hypot(e.clientX-x0,e.clientY-y0)>8)stop()});
 for(const ev of["pointerup","pointercancel","pointerleave"])box.addEventListener(ev,stop);
 box.addEventListener("scroll",stop,{passive:true});
 box.addEventListener("contextmenu",e=>e.preventDefault());
}
function cvPicker(){
 let m=document.querySelector(".lmp-v9m[data-v9=cv]");if(m)m.remove();
 const c=cvCfg();
 const list=v9$("div",{class:"lmp-cvp-l"});
 const draw=()=>{
  list.textContent="";
  let ni=0;for(const it of cvAll(c)){
   const row=v9$("div",{class:"lmp-cvp-i"+(it.id===c.sel?" is-on":""),role:"radio","aria-checked":String(it.id===c.sel),tabindex:"0"},v9$("em",{class:"n"},String(++ni)),v9$("b",{},it.t),v9$("small",{},it.own?"của tôi":"mẫu"));
   const pick=()=>{c.sel=it.id;v9Save("cv",c);draw()};
   row.addEventListener("click",pick);row.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick()}});
   if(it.own){
    const ed=v9$("button",{type:"button"},"sửa"),dl=v9$("button",{type:"button"},"xóa");
    ed.addEventListener("click",e=>{e.stopPropagation();form(it)});
    dl.addEventListener("click",e=>{e.stopPropagation();c.mine=c.mine.filter(x=>x.id!==it.id);if(c.sel===it.id)c.sel="d1";v9Save("cv",c);draw()});
    row.append(ed,dl);
   }
   list.append(row);
  }
 };
 const form=it=>{
  const ti=v9$("input",{type:"text",placeholder:"Tiêu đề",maxlength:80}),ta=v9$("textarea",{placeholder:"Dán nội dung học tập của bạn. Hỗ trợ # tiêu đề, - danh sách, **đậm**, > trích dẫn và bảng | a | b |"});
  ti.value=it?it.t:"";ta.value=it?it.b:"";
  const ok=v9$("button",{type:"button",class:"lmp-hc-b"},"Lưu"),no=v9$("button",{type:"button",class:"lmp-hc-b"},"Hủy");
  const f=v9$("div",{},ti,ta,v9$("div",{class:"lmp-v9-r"},no,ok));
  const hold=m.querySelector(".lmp-cvp-w");hold.hidden=true;m.append(f);
  no.addEventListener("click",()=>{f.remove();hold.hidden=false});
  ok.addEventListener("click",()=>{
   const t=ti.value.trim()||"Văn bản của tôi",b=ta.value.trim();if(!b){v9Say("Chưa có nội dung.");return}
   if(it){const x=c.mine.find(y=>y.id===it.id);if(x){x.t=t;x.b=b}}
   else{if(c.mine.length>=30){v9Say("Tối đa 30 văn bản.");return}const id="u"+E().toString(36);c.mine.push({id,t,b});c.sel=id}
   v9Save("cv",c);f.remove();hold.hidden=false;draw();
  });
 };
 const t3=v9$("input",{type:"checkbox"});t3.checked=!!c.tap3;t3.addEventListener("change",()=>{c.tap3=t3.checked;v9Save("cv",c)});
 const add=v9$("button",{type:"button",class:"lmp-hc-b"},"+ Thêm văn bản của tôi"),go=v9$("button",{type:"button",class:"lmp-hc-b lmp-hc-pri"},"Che ngay"),cl=v9$("button",{type:"button",class:"lmp-hc-b"},"Đóng");
 add.addEventListener("click",()=>form(null));cl.addEventListener("click",()=>m.remove());go.addEventListener("click",()=>{m.remove();cvOn()});
 m=v9$("div",{class:"lmp-root lmp-v9m","data-lmp":"cvp","data-v9":"cv",role:"dialog","aria-label":"Chọn văn bản ngụy trang"},
  v9$("h4",{},"Ngụy trang — chọn văn bản"),
  v9$("div",{class:"lmp-cvp-w"},list,
   v9$("label",{style:"display:flex;gap:8px;align-items:center;margin:6px 0;font-size:12.5px"},t3,"Chạm 3 lần liên tiếp vào khung chat để che ngay"),
   v9$("small",{class:"lmp-hc-sm lmp-cvp-hint"},"Che nhanh: chạm 3 lần liên tiếp vào một chỗ trong khung chat (hoặc Ctrl+Shift+X). Gỡ: nhấn giữ ~0,6 giây trên màn che, hoặc Esc / Ctrl+Shift+X. Ctrl+Shift+Alt+X mở bảng này."),
   v9$("div",{class:"lmp-v9-r"},add,cl,go)));
 document.body.append(m);draw();
}
function v9Cover(){
 const box=cvBuild();cvBindHold(box);
 try{if(sessionStorage.getItem("lmp:v9:cv")==="1"){box.hidden=false;document.documentElement.setAttribute("data-lmp-cover","")}}catch(e){}
 gtSafe(document,"keydown",e=>{
  const k=(e.key||"").toLowerCase();
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&(k==="x"||e.code==="KeyX")){
   e.preventDefault();e.stopPropagation();
   if(e.altKey)cvPicker();else cvToggle();
  }else if(k==="escape"&&document.documentElement.hasAttribute("data-lmp-cover")){e.preventDefault();e.stopPropagation();cvOff()}
 },true);
 St(()=>{try{box.remove()}catch(e){}V9S.cv=null;document.documentElement.removeAttribute("data-lmp-cover")});
}
/* chạm 3 lần liên tiếp (cùng một chỗ, trong ~0,7 giây) vào khung chat = che ngay. Bỏ qua nút, ô nhập, liên kết, menu, hộp thoại */
function v9Triple(){
 let taps=[];
 const SKIP="[data-lmp],button,a,input,textarea,select,summary,[role=button],[role=menuitem],[role=dialog],[contenteditable],ms-prompt-input-wrapper,ms-prompt-box,.cdk-overlay-container,ms-run-settings,ms-right-side-panel,nav,ms-navbar,ms-toolbar,header,video,audio";
 gtSafe(document,"pointerup",e=>{
  if(document.documentElement.hasAttribute("data-lmp-cover")||!v9OnChat()||!cvCfg().tap3){taps=[];return}
  if(e.pointerType==="mouse"&&e.button)return;
  const t=e.target;if(!t||!t.closest||t.closest(SKIP)){taps=[];return}
  const n=E();taps=taps.filter(x=>n-x.t<700&&Math.hypot(x.x-e.clientX,x.y-e.clientY)<46);
  taps.push({t:n,x:e.clientX,y:e.clientY});
  if(taps.length>=3){taps=[];try{getSelection().removeAllRanges()}catch(x){}cvOn()}
 },true);
}
/* ---------- 5 · DẢI MÀU THƯ MỤC ---------- */
const FS_DEF={map:{},folders:{},manual:{}};
const fsStore=()=>{const c=v9Cfg("fs",FS_DEF);for(const k of["map","folders","manual"])if(!c[k]||typeof c[k]!=="object"||Array.isArray(c[k]))c[k]={};return c};
const fsRgb=s=>{const m=String(s||"").match(/-?[\d.]+/g);if(!m||m.length<3)return null;const a=m.length>3?+m[3]:1;return{r:+m[0],g:+m[1],b:+m[2],a}};
const fsHex=o=>"#"+[o.r,o.g,o.b].map(x=>Math.round(v9Clamp(x,0,255)).toString(16).padStart(2,"0")).join("");
const fsIsFolderIcon=e=>{const t=(e.textContent||"").trim();if(/^folder(_open|_special|_shared|_copy|_zip)?$/i.test(t))return true;if(/folder/i.test(e.getAttribute&&(e.getAttribute("fonticon")||e.getAttribute("data-mat-icon-name")||e.getAttribute("aria-label")||"")||""))return true;const c=typeof e.className==="string"?e.className:(e.className&&e.className.baseVal)||"";return /folder/i.test(c)&&e.children.length<=3};
/* màu thật của một biểu tượng thư mục: ưu tiên màu chữ/tô của chính nó, rồi nền của chấm/nhãn đi kèm; bỏ qua màu mặc định (xám/đen/trắng của giao diện) */
function fsColorOf(icon){
 const cands=[];
 const cs=getComputedStyle(icon);cands.push(cs.color,cs.fill,cs.backgroundColor);
 try{const sv=icon.querySelector&&icon.querySelector("svg,path");if(sv){const s2=getComputedStyle(sv);cands.push(s2.fill,s2.color)}}catch(e){}
 const p=icon.parentElement;if(p){const s3=getComputedStyle(p);cands.push(s3.backgroundColor,s3.color)}
 for(const c of cands){
  const o=fsRgb(c);if(!o||o.a<.3)continue;
  const mx=Math.max(o.r,o.g,o.b),mn=Math.min(o.r,o.g,o.b);
  if(mx-mn<26)continue; /* xám/đen/trắng = màu mặc định, không phải màu thư mục */
  return fsHex(o);
 }
 return"";
}
function fsNameNear(icon,row){
 let t="";const p=icon.closest("a,button,[role=button],[role=row],tr,mat-chip,.mat-mdc-chip,[class*=chip i],[class*=folder i]")||icon.parentElement||row;
 t=(p&&p.textContent||"");const lig=(icon.textContent||"").trim();if(/^folder/i.test(lig))t=t.replace(lig,"");t=t.replace(/\s+/g," ").trim();
 return t.slice(0,48);
}
function fsScanFolders(root){
 const found=[];
 for(const e of root.querySelectorAll('mat-icon,.material-symbols-outlined,.material-symbols-rounded,.material-icons,[class*="folder" i],svg')){
  if(e.closest("[data-lmp]"))continue;
  if(!fsIsFolderIcon(e))continue;
  const c=fsColorOf(e);if(c)found.push({e,c,n:fsNameNear(e,root)});
  if(found.length>60)break;
 }
 return found;
}
function fsScan(){
 const S=fsStore();let ch=false;const cid=barsId();
 const lib=/\/library(\/|$)/.test(location.pathname);
 if(lib){
  /* 1) gom màu theo TÊN thư mục (ô thư mục trong trang History) */
  for(const f of fsScanFolders(document.body)){if(f.n&&(!S.folders[f.n]||S.folders[f.n].c!==f.c)){S.folders[f.n]={c:f.c,at:E()};ch=true}}
  /* 2) mỗi dòng phiên chat: tìm biểu tượng / nhãn thư mục cùng dòng, hoặc đang ở trong một thư mục thì lấy màu thư mục đó */
  const inName=(()=>{const q=new URLSearchParams(location.search);const idk=q.get("folder")||q.get("folderId");const h=document.querySelector("h1,h2,[class*=breadcrumb i] :last-child");return{id:idk||"",t:(h&&h.textContent||"").replace(/\s+/g," ").trim().slice(0,48)}})();
  for(const a of document.querySelectorAll('a[href*="/prompts/"]')){
   if(a.closest("[data-lmp],nav,ms-navbar"))continue;
   const id=((/\/prompts\/([^/?#]+)/.exec(a.getAttribute("href")||""))||[])[1];if(!id||/^new_chat$/i.test(id))continue;
   let col="",nm="";
   for(let p=a,i=0;p&&i<6&&!col;p=p.parentElement,i++){
    const f=fsScanFolders(p)[0];if(f){col=f.c;nm=f.n}
    if(p.matches&&p.matches("tr,[role=row],li,mat-card,[class*=row i],[class*=card i]"))break;
   }
   if(!col&&inName.t&&S.folders[inName.t]){col=S.folders[inName.t].c;nm=inName.t}
   if(col&&(!S.map[id]||S.map[id].c!==col)){S.map[id]={c:col,n:nm,at:E()};ch=true}
   if(Object.keys(S.map).length>600)break;
  }
 }else if(cid){
  /* trong menu trái (lịch sử): dòng của phiên hiện tại nằm dưới một thư mục có màu */
  const nav=document.querySelector("nav,ms-navbar");
  if(nav){
   const a=[...nav.querySelectorAll('a[href*="/prompts/'+cid+'"]')][0];
   if(a){
    let col="",nm="";
    for(let p=a,i=0;p&&p!==nav&&i<7&&!col;p=p.parentElement,i++){const f=fsScanFolders(p)[0];if(f){col=f.c;nm=f.n}}
    if(col&&(!S.map[cid]||S.map[cid].c!==col)){S.map[cid]={c:col,n:nm,at:E()};ch=true}
   }
  }
 }
 const ks=Object.keys(S.map);if(ks.length>600){ks.sort((a,b)=>S.map[a].at-S.map[b].at).slice(0,ks.length-500).forEach(k=>delete S.map[k]);ch=true}
 if(ch)v9Save("fs",S);
}
function fsPaint(){
 const el=V9S.fs;if(!el)return;
 const cid=barsId(),S=fsStore(),own=cid&&lfOf(cid),m=cid&&(own?{c:own.c,n:own.n}:(S.manual[cid]||S.map[cid])),on=S.on!==false&&v9OnChat()&&!!m&&!document.documentElement.hasAttribute("data-lmp-cover");
 el.hidden=!on;if(V9S.fst)V9S.fst.hidden=!on;if(!on)return;
 const c=typeof m==="string"?m:m.c;
 el.style.setProperty("--lmp-fs","linear-gradient(90deg,"+c+","+c+"cc 60%,"+c+"88)");
 if(V9S.fst){V9S.fst.style.setProperty("--lmp-fs",c);V9S.fst.textContent=(typeof m==="object"&&m.n)||"thư mục"}
}
function fsOpen(){
 let m=document.querySelector(".lmp-v9m[data-v9=fs]");if(m){m.remove();return}
 const cid=barsId();if(!cid){v9Say("Mở một phiên chat trước nhé.");return}
 const S=fsStore(),cur=S.manual[cid]||(S.map[cid]&&S.map[cid].c)||"";
 const cols=["#e5484d","#f76b15","#f5b301","#30a46c","#12a594","#3e63dd","#8e4ec6","#d6409f","#8b8d98"];
 const sw=v9$("div",{class:"lmp-v9-sw"});
 for(const c of cols){const b=v9$("button",{type:"button","aria-label":c,style:"background:"+c,class:c===cur?"is-on":""});b.addEventListener("click",()=>{S.manual[cid]=c;v9Save("fs",S);fsPaint();m.remove()});sw.append(b)}
 const det=S.map[cid];
 const own=lfOf(cid),fb=v9$("button",{type:"button",class:"lmp-hc-b"},own?"Thư mục: "+own.n:"Chuyển vào thư mục…");fb.addEventListener("click",()=>{m.remove();lfPick(cid)});
 const au=v9$("button",{type:"button",class:"lmp-hc-b"},"Theo thư mục tự dò"),cl=v9$("button",{type:"button",class:"lmp-hc-b"},"Đóng"),dg=v9$("button",{type:"button",class:"lmp-hc-b"},"Sao chép thông tin dò");
 au.addEventListener("click",()=>{delete S.manual[cid];v9Save("fs",S);fsPaint();m.remove()});cl.addEventListener("click",()=>m.remove());
 dg.addEventListener("click",async()=>{try{await copyText(fsDump());v9Say("Đã chép thông tin dò thư mục")}catch(e){v9Say("Không chép được")}});
 m=v9$("div",{class:"lmp-root lmp-v9m","data-lmp":"fsm","data-v9":"fs",role:"dialog","aria-label":"Dải màu thư mục"},
  v9$("h4",{},"Dải màu thư mục"),
  v9$("small",{class:"lmp-hc-sm"},det?"Tự dò: thư mục “"+(det.n||"?")+"” · "+det.c:"Chưa dò được thư mục của phiên này. Mở trang History (thư viện) một lần để Celestial đọc màu thư mục, hoặc chọn màu bên dưới."),
  v9$("div",{},"Chọn tay màu cho phiên này:"),sw,
  v9$("div",{class:"lmp-v9-r"},fb,dg,au,cl));
 document.body.append(m);
}
function fsDump(){
 const S=fsStore(),cid=barsId(),o=["Celestial v3.119 · dò thư mục","trang: "+location.pathname+location.search,"phiên: "+cid,"thủ công: "+JSON.stringify(S.manual[cid]||null),"tự dò: "+JSON.stringify(S.map[cid]||null),"thư mục đã thấy: "+JSON.stringify(S.folders)];
 try{const fl=fsScanFolders(document.body).slice(0,12);o.push("biểu tượng thư mục thấy trên trang ("+fl.length+"):");for(const f of fl)o.push(" - "+f.c+" · "+f.n+" · <"+f.e.tagName.toLowerCase()+" class=\""+(typeof f.e.className==="string"?f.e.className:"")+"\"> cha: <"+(f.e.parentElement?f.e.parentElement.tagName.toLowerCase()+" class=\""+(typeof f.e.parentElement.className==="string"?f.e.parentElement.className:"")+"\"":"")+">")}catch(e){}
 return o.join("\n");
}
function v9Fs(){
 const el=v9$("div",{class:"lmp-root lmp-fs","data-lmp":"fs",hidden:true,title:"Dải màu thư mục — chạm để chỉnh"}),tg=v9$("div",{class:"lmp-root lmp-fs-t","data-lmp":"fst",hidden:true});
 document.body.append(el,tg);V9S.fs=el;V9S.fst=tg;
 el.addEventListener("click",()=>v9Safe("fs",fsOpen));
 let hv=0;el.addEventListener("pointerenter",()=>{tg.classList.add("is-in");clearTimeout(hv);hv=setTimeout(()=>tg.classList.remove("is-in"),1800)});
 const iv=setInterval(()=>{if(document.hidden)return;if(DG.idle("v9fs",4000))return;lmpAP("v9fs",()=>v9Safe("fs",()=>{fsScan();fsPaint()}))},1500);
 gtSafe(window,"popstate",()=>v9Safe("fs",fsPaint));
 St(()=>{clearInterval(iv);el.remove();tg.remove();V9S.fs=null;V9S.fst=null});
 v9Safe("fs",fsPaint);
}
/* ---------- 6 · THƯ MỤC CỦA CELESTIAL (trang History) + CHỈ MỤC TÌM TOÀN BỘ PHIÊN ---------- */
const LF_COLS=["#e5484d","#f76b15","#f5b301","#30a46c","#12a594","#3e63dd","#8e4ec6","#d6409f","#8b8d98"];
const lfIsLib=()=>/\/library(\/|$)/.test(location.pathname);
let LFC=null;
const v9lfStore=()=>{if(!LFC){const c=v9Cfg("lf",{});if(!Array.isArray(c.folders))c.folders=[];for(const k of["map","titles"])if(!c[k]||typeof c[k]!=="object"||Array.isArray(c[k]))c[k]={};if(typeof c.sel!=="string")c.sel="";LFC=c}return LFC};
const lfSave=()=>{if(LFC)v9Save("lf",LFC)};
const lfOf=id=>{const S=v9lfStore(),f=id&&S.map[id];return f?S.folders.find(x=>x.id===f)||null:null};
const lfIdOf=a=>{const m=/\/prompts\/([^/?#]+)/.exec(a.getAttribute("href")||"");return m&&!/^new_chat$/i.test(m[1])?m[1]:""};
function lfRowOf(a){
 let r=a.closest("tr,[role=row],li,mat-card,[class*=row i],[class*=card i]")||a;
 if(r!==a){const ids=new Set();for(const x of r.querySelectorAll('a[href*="/prompts/"]')){const i=lfIdOf(x);if(i)ids.add(i)}if(ids.size>1)r=a}
 return r;
}
function lfAssign(id,fid){
 const S=v9lfStore();if(fid)S.map[id]=fid;else delete S.map[id];
 try{const F2=fsStore();if(F2.manual[id]){delete F2.manual[id];v9Save("fs",F2)}}catch(e){}
 lfSave();v9lfScan(true);fsPaint();
}
function lfNew(name,id){
 const S=v9lfStore(),n=String(name||"").replace(/\s+/g," ").trim().slice(0,40);if(!n)return null;
 const ex=S.folders.find(f=>v9Norm(f.n)===v9Norm(n));if(ex)return ex;
 const f={id:"f"+Math.random().toString(36).slice(2,8),n,c:LF_COLS[S.folders.length%LF_COLS.length]};S.folders.push(f);lfSave();return f;
}
function lfDlg(key,title,...kids){
 const old=document.querySelector('.lmp-v9m[data-v9="'+key+'"]');if(old)old.remove();
 const m=v9$("div",{class:"lmp-root lmp-v9m","data-lmp":key,"data-v9":key,role:"dialog","aria-label":title},v9$("h4",{},title),...kids);
 document.body.append(m);return m;
}
/* chọn thư mục cho một phiên (dùng ở trang History và ở chip trong chat) */
function lfPick(id,after){
 const S=v9lfStore(),cur=S.map[id]||"";
 const list=v9$("div",{class:"lmp-lf-l"});
 const row=(f)=>{const b=v9$("button",{type:"button",class:"lmp-lf-i"+((f?f.id:"")===cur?" is-on":"")},v9$("i",{style:"background:"+(f?f.c:"transparent")+(f?"":";border:1px dashed currentColor")}),v9$("span",{},f?f.n:"Không thư mục"));b.addEventListener("click",()=>{lfAssign(id,f?f.id:"");m.remove();after&&after()});return b};
 list.append(row(null));for(const f of S.folders)list.append(row(f));
 const inp=v9$("input",{type:"text",placeholder:"Tên thư mục mới (vd: Truyện cổ đại)",maxlength:40,"aria-label":"Tên thư mục mới"}),go=v9$("button",{type:"button",class:"lmp-hc-b"},"Tạo & chuyển vào"),cl=v9$("button",{type:"button",class:"lmp-hc-b"},"Đóng");
 const mk=()=>{const f=lfNew(inp.value);if(f){lfAssign(id,f.id);m.remove();after&&after()}};
 go.addEventListener("click",mk);inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();mk()}e.stopPropagation()});cl.addEventListener("click",()=>m.remove());
 const t=(S.titles[id]&&S.titles[id].t)||"";
 const m=lfDlg("lfp","Chuyển phiên vào thư mục",t?v9$("small",{class:"lmp-hc-sm"},t):null,list,v9$("label",{},inp),v9$("div",{class:"lmp-v9-r"},go,cl));
}
const lfIco=()=>{const ns="http://www.w3.org/2000/svg",s=document.createElementNS(ns,"svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");const p=document.createElementNS(ns,"path");p.setAttribute("d","M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z");s.append(p);return s};
function lfSwatches(get,set){
 const sw=v9$("div",{class:"lmp-v9-sw"});
 for(const c of LF_COLS){const b=v9$("button",{type:"button","aria-label":c,style:"background:"+c,class:c===get()?"is-on":""});b.addEventListener("click",()=>{set(c);for(const x of sw.children)x.classList.toggle("is-on",x===b)});sw.append(b)}
 return sw;
}
/* tạo thư mục mới */
function lfNewDlg(){
 const S=v9lfStore();let col=LF_COLS[S.folders.length%LF_COLS.length];
 const inp=v9$("input",{type:"text",placeholder:"Tên thư mục (vd: Truyện cổ đại)",maxlength:40,"aria-label":"Tên thư mục"});
 const go=v9$("button",{type:"button",class:"lmp-hc-b lmp-hc-pri"},"Tạo thư mục"),cl=v9$("button",{type:"button",class:"lmp-hc-b"},"Đóng");
 const mk=()=>{const f=lfNew(inp.value);if(!f){v9Say("Nhập tên thư mục");return}f.c=col;lfSave();m.remove();v9lfScan(true)};
 go.addEventListener("click",mk);inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();mk()}e.stopPropagation()});cl.addEventListener("click",()=>m.remove());
 const m=lfDlg("lfn","Thư mục mới",v9$("label",{},inp),v9$("small",{class:"lmp-hc-sm"},"Màu thư mục"),lfSwatches(()=>col,c=>{col=c}),v9$("div",{class:"lmp-v9-r"},cl,go));
 setTimeout(()=>inp.focus(),50);
}
/* đổi tên / màu / xóa một thư mục */
function lfFolderMenu(f){
 const S=v9lfStore();let col=f.c;
 const inp=v9$("input",{type:"text",value:f.n,maxlength:40,"aria-label":"Tên thư mục"});
 const sv=v9$("button",{type:"button",class:"lmp-hc-b lmp-hc-pri"},"Lưu"),dl=v9$("button",{type:"button",class:"lmp-hc-b"},"Xóa thư mục"),cl=v9$("button",{type:"button",class:"lmp-hc-b"},"Đóng");
 sv.addEventListener("click",()=>{const n=inp.value.replace(/\s+/g," ").trim().slice(0,40);if(n)f.n=n;f.c=col;lfSave();m.remove();v9lfScan(true);fsPaint()});
 dl.addEventListener("click",()=>{if(!confirm("Xóa thư mục “"+f.n+"”? Các phiên chat bên trong không bị xóa."))return;S.folders=S.folders.filter(x=>x!==f);for(const k in S.map)if(S.map[k]===f.id)delete S.map[k];if(S.sel===f.id)S.sel="";lfSave();m.remove();v9lfScan(true);fsPaint()});
 cl.addEventListener("click",()=>m.remove());inp.addEventListener("keydown",e=>e.stopPropagation());
 const m=lfDlg("lfm","Thư mục “"+f.n+"”",v9$("label",{},inp),v9$("small",{class:"lmp-hc-sm"},"Màu thư mục"),lfSwatches(()=>col,c=>{col=c}),v9$("div",{class:"lmp-v9-r"},dl,cl,sv));
}
/* khối "THƯ MỤC" chèn ngay đầu danh sách phiên ở trang History */
function lfSection(parent){
 let sec=V9S.lfSec;
 if(!sec){
  sec=V9S.lfSec=v9$("section",{class:"lmp-root lmp-lfs","data-lmp":"lfsec","aria-label":"Thư mục chat"});
  sec.addEventListener("click",e=>{
   const mn=e.target.closest(".mn");const c=e.target.closest(".lmp-lfs-c");
   if(e.target.closest(".lmp-lfs-add")){lfNewDlg();return}
   if(!c)return;const S=v9lfStore(),f=S.folders.find(x=>x.id===c.dataset.id);if(!f)return;
   if(mn){e.stopPropagation();lfFolderMenu(f);return}
   S.sel=S.sel===f.id?"":f.id;lfSave();v9lfScan(true);
  });
 }
 if(sec.parentElement!==parent||parent.firstChild!==sec){parent.insertBefore(sec,parent.firstChild);V9S.lfSig=""}
 const S=v9lfStore(),cnt={};for(const k in S.map)cnt[S.map[k]]=(cnt[S.map[k]]||0)+1;
 const sig=S.folders.map(f=>f.id+f.n+f.c+(cnt[f.id]||0)).join("|")+"|"+S.sel;
 if(sig===V9S.lfSig)return;V9S.lfSig=sig;
 sec.textContent="";
 const add=v9$("button",{type:"button",class:"lmp-lfs-add"},"＋ Thư mục mới");
 sec.append(v9$("div",{class:"lmp-lfs-h"},v9$("i"),v9$("b",{},"THƯ MỤC"),v9$("span",{class:"ln"}),add));
 if(S.folders.length){
  const g=v9$("div",{class:"lmp-lfs-g"});
  for(const f of S.folders){
   const c=v9$("div",{class:"lmp-lfs-c"+(S.sel===f.id?" is-on":""),"data-id":f.id,style:"--c:"+f.c,role:"button",tabindex:"0"},
    v9$("span",{class:"ic"},lfIco()),v9$("span",{class:"tx"},v9$("b",{},f.n),v9$("small",{},(cnt[f.id]||0)+" phiên")),v9$("button",{type:"button",class:"mn","aria-label":"Tùy chọn thư mục"},"⋮"));
   c.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();c.click()}});
   g.append(c);
  }
  sec.append(g);
 }
 sec.append(v9$("p",{class:"lmp-lfs-t"},S.sel?"Đang chỉ hiện phiên trong thư mục đã chọn — chạm lại thư mục để xem tất cả.":"Giữ lâu (hoặc chuột phải) một phiên bên dưới để chuyển vào thư mục."));
}
function lfClear(){
 V9S.lfOn=false;for(const e of document.querySelectorAll("[data-lmp-lfh]"))e.removeAttribute("data-lmp-lfh");
 for(const e of document.querySelectorAll(".lmp-lf-b"))e.remove();for(const e of document.querySelectorAll("[data-lmp-lfrow]"))e.removeAttribute("data-lmp-lfrow");
 if(V9S.lfSec){V9S.lfSec.remove();V9S.lfSig=""}
}
function v9lfScan(force){
 if(!lfIsLib()){if(V9S.lfOn)lfClear();return}
 V9S.lfOn=true;
 const S=v9lfStore();let ch=false;
 const rows=[];
 for(const a of document.querySelectorAll('a[href*="/prompts/"]')){
  if(a.closest("[data-lmp],nav,ms-navbar"))continue;
  const id=lfIdOf(a);if(!id)continue;
  const row=lfRowOf(a);if(rows.length>400)break;rows.push([id,row,a]);
 }
 for(const[id,row,a]of rows){
  const t=(a.textContent||row.textContent||"").replace(/\s+/g," ").trim().slice(0,90);
  if(t&&(!S.titles[id]||S.titles[id].t!==t)){S.titles[id]={t,at:E()};ch=true}
  const f=lfOf(id);
  const hide=!!S.sel&&(!f||f.id!==S.sel);
  if(row.hasAttribute("data-lmp-lfh")!==hide)row.toggleAttribute("data-lmp-lfh",hide);
  if(row.getAttribute("data-lmp-lfrow")!==id)row.setAttribute("data-lmp-lfrow",id);
  let b=row.querySelector(":scope>.lmp-lf-b");
  if(f){
   if(!b){b=v9$("span",{class:"lmp-lf-b","data-lmp":"lfb"});try{if(getComputedStyle(row).position==="static")row.style.position="relative"}catch(e){}row.append(b)}
   const nm="▤ "+f.n;if(b.dataset.t!==nm){b.dataset.t=nm;b.style.setProperty("--c",f.c)}
  }else if(b)b.remove();
 }
 if(rows.length){const p=rows[0][1].parentElement;if(p&&p!==document.body)lfSection(p)}
 if(Object.keys(S.titles).length>1500){const ks=Object.keys(S.titles).sort((x,y)=>S.titles[x].at-S.titles[y].at);for(const k of ks.slice(0,300))delete S.titles[k];ch=true}
 if(ch)lfSave();
}
function v9Lf(){
 const iv=setInterval(()=>{if(document.hidden)return;if(!lfIsLib()&&!V9S.lfOn)return;if(DG.idle("v9lf",2500))return;lmpAP("v9lf",()=>v9Safe("lf",()=>v9lfScan(false)))},1200);
 /* giữ lâu / chuột phải một phiên → chọn thư mục */
 let h=null,sx=0,sy=0,sup=0;
 const rowOf=e=>{if(!lfIsLib())return null;const t=e.target;if(!t||!t.closest||t.closest(".lmp-root,button,input,[role=menuitem],mat-menu"))return null;return t.closest("[data-lmp-lfrow]")};
 const stop=()=>{clearTimeout(h);h=null};
 gtSafe(document,"pointerdown",e=>{const r=rowOf(e);if(!r||(e.pointerType==="mouse"&&e.button))return;sx=e.clientX;sy=e.clientY;stop();const id=r.getAttribute("data-lmp-lfrow");h=setTimeout(()=>{h=null;sup=E();try{navigator.vibrate&&navigator.vibrate(14)}catch(x){}v9Safe("lf",()=>lfPick(id))},550)},true);
 gtSafe(document,"pointermove",e=>{if(h&&Math.hypot(e.clientX-sx,e.clientY-sy)>10)stop()},true);
 for(const ev of["pointerup","pointercancel","scroll"])gtSafe(document,ev,stop,true);
 gtSafe(document,"click",e=>{if(sup&&E()-sup<900){sup=0;e.preventDefault();e.stopPropagation()}},true);
 gtSafe(document,"contextmenu",e=>{const r=rowOf(e);if(!r)return;e.preventDefault();e.stopPropagation();sup=E();v9Safe("lf",()=>lfPick(r.getAttribute("data-lmp-lfrow")))},true);
 St(()=>{clearInterval(iv);stop();lfClear()});
 v9Safe("lf",()=>v9lfScan(true));
}
/* ----- chỉ mục chữ của các phiên đã mở → tìm "Mọi phiên" ----- */
const GX_CHAT=240000,GX_ALL=1000000;
let GXC=null,GXN=null,GXBusy=false;const GXT=new WeakMap();
const gxLoad=()=>{if(!GXC){const c=v9Cfg("gx",{});if(!c.chats||typeof c.chats!=="object"||Array.isArray(c.chats))c.chats={};GXC=c;GXN={}}return GXC};
function gxN(s){let o="";for(let i=0;i<s.length;i++){const r=fdNormChar(s[i]);o+=r.length===1?r:(r[0]||" ")}return o}
function gxTurnText(t){
 const sg=DG.stamp(t),c=GXT.get(t);if(c&&c.sg===sg)return c.s;
 const p=[];const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const e=n.parentElement;if(!e)return NodeFilter.FILTER_REJECT;if(e.closest("[data-lmp],script,style,button,"+C.thought))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});
 for(let n=w.nextNode();n;n=w.nextNode()){const d=n.data.replace(/\s+/g," ").trim();if(d)p.push(d)}
 const s=p.join(" ");GXT.set(t,{sg,s});return s;
}
function gxTitle(cid){
 try{for(const a of document.querySelectorAll('nav a[href*="/prompts/'+cid+'"],ms-navbar a[href*="/prompts/'+cid+'"]')){const t=(a.textContent||"").replace(/\s+/g," ").trim();if(t)return t.slice(0,90)}}catch(e){}
 const S=v9lfStore();if(S.titles[cid]&&S.titles[cid].t)return S.titles[cid].t;
 return(document.title||"").replace(/\s*[|·–-]\s*Google AI Studio.*$/i,"").trim().slice(0,90)||cid;
}
async function gxIndex(force){
 if(GXBusy)return;const cid=barsId();if(!cid||!v9OnChat())return;
 if(!force&&Wt())return;
 const turns=F(C.turn).filter(t=>!t.closest("[data-lmp]"));if(!turns.length)return;
 const G=gxLoad(),old=G.chats[cid],last=turns[turns.length-1];
 const sig=turns.length+":"+(last.textContent||"").length;
 if(old&&old.sig===sig&&!force)return;
 if(old&&turns.length<old.n&&!force)return;
 GXBusy=true;
 try{
  const parts=[];
  for(let i=0;i<turns.length;i++){const x=gxTurnText(turns[i]);if(x)parts.push(x);if(i%20===19)await v9Sleep(0);if(barsId()!==cid)return}
  let x=parts.join(" | ");if(x.length>GX_CHAT)x=x.slice(x.length-GX_CHAT);
  G.chats[cid]={t:gxTitle(cid),at:E(),n:turns.length,sig,x};delete GXN[cid];
  let tot=0;const ks=Object.keys(G.chats).sort((a,b)=>G.chats[b].at-G.chats[a].at);
  for(const k of ks){tot+=G.chats[k].x.length;if(tot>GX_ALL){delete G.chats[k];delete GXN[k]}}
  v9Save("gx",G);
 }finally{GXBusy=false}
}
function gxSearch(q){
 const nq=gxN(q).replace(/\s+/g," ").trim();if(!nq)return[];
 const G=gxLoad(),S=v9lfStore(),out=[],seen=new Set();
 for(const id in G.chats){
  const c=G.chats[id];seen.add(id);
  const nx=GXN[id]||(GXN[id]=gxN(c.x)),fo=lfOf(id),nt=gxN((c.t||"")+" "+(S.titles[id]&&S.titles[id].t||"")+" "+(fo?fo.n:""));
  let n=0,from=0,p,first=-1;while((p=nx.indexOf(nq,from))>=0&&n<999){if(first<0)first=p;n++;from=p+nq.length}
  const tm=nt.indexOf(nq)>=0;
  if(n||tm){const sn=first>=0?{s:Math.max(0,first-45),e:Math.min(c.x.length,first+nq.length+90),a:first,l:nq.length}:null;out.push({id,t:(S.titles[id]&&S.titles[id].t)||c.t||id,n,tm,sn,x:c.x,at:c.at})}
 }
 for(const id in S.titles){if(seen.has(id))continue;if(gxN(S.titles[id].t+" "+((lfOf(id)||{}).n||"")).indexOf(nq)>=0)out.push({id,t:S.titles[id].t,n:0,tm:true,sn:null,x:"",at:S.titles[id].at})}
 out.sort((a,b)=>(b.n+(b.tm?3:0))-(a.n+(a.tm?3:0))||b.at-a.at);
 return out.slice(0,40);
}
function gxRender(list,q,box){
 box.textContent="";
 if(!list.length){box.append(v9$("div",{class:"lmp-fd-em"},"Không thấy trong các phiên đã lưu chỉ mục."));return}
 const cur=barsId();
 for(const r of list){
  const f=lfOf(r.id);
  const sn=v9$("span",{class:"lmp-fd-sn"});
  if(r.sn){sn.append((r.sn.s>0?"…":"")+r.x.slice(r.sn.s,r.sn.a),v9$("mark",{},r.x.slice(r.sn.a,r.sn.a+r.sn.l)),r.x.slice(r.sn.a+r.sn.l,r.sn.e)+(r.sn.e<r.x.length?"…":""))}
  else sn.append("khớp tên phiên");
  const it=v9$("button",{type:"button",class:"lmp-fd-it"},
   v9$("b",{},(f?"▤ "+f.n+" · ":"")+r.t),v9$("small",{},(r.n?r.n+" kết quả":"")+(r.id===cur?" · phiên này":"")),sn);
  it.addEventListener("click",()=>v9Safe("find",()=>{
   if(r.id===cur){FD.scope="cur";fdScope();fdRun(q);return}
   try{sessionStorage.setItem("lmp:v9:fdgo",JSON.stringify({q,id:r.id,at:E()}))}catch(e){}
   location.assign(location.origin+"/prompts/"+r.id);
  }));
  box.append(it);
 }
}
async function gxRun(q){
 const r=V9S.fd;if(!r)return;const my=++FD.busy;FD.q=q;
 if(!String(q).trim()){r.__l.textContent="";fdInfo("");r.__n.textContent="";return}
 if(v9OnChat()){try{await gxIndex(true)}catch(e){}}
 if(my!==FD.busy)return;
 const list=gxSearch(q);gxRender(list,q,r.__l);
 r.__n.textContent=list.length+" phiên";
 fdInfo("Tìm trong "+Object.keys(gxLoad().chats).length+" phiên đã mở (phiên chưa mở sau khi cài thì chỉ khớp theo tên).");
}
function v9Gx(){
 const iv=setInterval(()=>{if(document.hidden||!v9OnChat()||Wt())return;if(DG.idle("v9gx",20000))return;lmpAP("v9gx",()=>v9Safe("gx",()=>gxIndex(false)))},12000);
 St(()=>clearInterval(iv));
 /* vừa chuyển từ kết quả "Mọi phiên" sang đây: mở thanh tìm với từ khóa đó */
 let go=null;try{go=JSON.parse(sessionStorage.getItem("lmp:v9:fdgo")||"null");sessionStorage.removeItem("lmp:v9:fdgo")}catch(e){}
 if(go&&go.q&&E()-go.at<90000){
  let tries=0;const w=setInterval(()=>{tries++;if(barsId()===go.id&&F(C.turn).length){clearInterval(w);FD.scope="cur";v9Safe("find",()=>fdOpen(go.q))}else if(tries>40)clearInterval(w)},500);
  St(()=>clearInterval(w));
 }
}
/* ---------- khởi động ---------- */
function v9Init(){
 if(V9S.on)return;V9S.on=true;
 v9Safe("css",()=>{const x=document.createElement("style");x.setAttribute("data-lmp","v9");x.textContent=V9_CSS+V9_CSS_PERF;(document.head||document.documentElement).append(x);V9S.css=x;St(()=>x.remove())});
 v9Safe("perf",v9Perf);
 v9Safe("cbg",cbApply);
 v9Safe("hc",v9Hc);
 v9Safe("fs",v9Fs);
 v9Safe("lf",v9Lf);
 v9Safe("gx",v9Gx);
 v9Safe("cover",v9Cover);
 v9Safe("tap3",v9Triple);
 v9Safe("keys",()=>gtSafe(document,"keydown",e=>{
  const k=(e.key||"").toLowerCase();
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&!e.altKey&&(k==="f"||e.code==="KeyF")){e.preventDefault();e.stopPropagation();v9Safe("find",fdToggle)}
 },true));
 globalThis.__lmpV9={find:()=>v9Safe("find",fdToggle),cover:()=>v9Safe("cover",cvPicker),coverNow:()=>v9Safe("cover",cvToggle),hc:()=>v9Safe("hc",()=>{const c=v9Cfg("hc",{on:true});v9Save("hc",{on:!c.on});hcPaint(true);v9Say(c.on?"Đã ẩn thanh hảo cảm":"Đã hiện thanh hảo cảm")}),folder:()=>v9Safe("fs",fsOpen),lf:{store:v9lfStore,assign:lfAssign,new:lfNew,scan:v9lfScan,sheet:lfNewDlg},gx:{index:gxIndex,search:gxSearch},seedParse:afSeed,af:{sync:afSync,view:afView,delta:afDelta,store:afStore},render:cvRender,state:hcState,dbg:()=>({FD,turns:F(C.turn).length})};
}
/* ===================== v3.119 — END ===================== */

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
.lmp-hc{position:fixed;z-index:900;left:12px;width:calc(100vw - 24px);top:56px;font:600 12px/1.25 var(--font-ui,system-ui,sans-serif);color:var(--ink,#2a3350);pointer-events:none}
.lmp-hc[hidden]{display:none!important}
.lmp-hc *{box-sizing:border-box}
.lmp-hc>*{pointer-events:auto}
.lmp-hc-row{position:relative;display:flex;align-items:center;gap:9px;width:100%;height:32px;padding:0 12px 3px 8px;margin:0;border:1px solid var(--line,#c8d5ee);border-top:0;border-radius:0 0 18px 18px;background:var(--airmail,none) left bottom / 100% 3px no-repeat,color-mix(in srgb,var(--bg-card,#fff) 96%,transparent);color:inherit;font:inherit;cursor:pointer;box-shadow:0 6px 14px -10px rgb(40 60 90 / .55);text-align:left;-webkit-tap-highlight-color:transparent}
.lmp-hc-hr{flex:0 0 auto;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:color-mix(in srgb,var(--c,#ec4f86) 16%,var(--bg-card,#fff));font-size:11px;line-height:1}
.lmp-hc-nm{flex:0 1 auto;max-width:30%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700;letter-spacing:.01em}
.lmp-hc-tr{position:relative;flex:1 1 auto;min-width:36px;height:8px;border-radius:99px;background:color-mix(in srgb,var(--c,#ec4f86) 14%,var(--bg-pale,#e6edfa));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c,#ec4f86) 18%,transparent)}
.lmp-hc-fl{display:block;height:100%;width:var(--p,0%);border-radius:inherit;background:linear-gradient(90deg,color-mix(in srgb,var(--c,#ec4f86) 40%,#fff),var(--c,#ec4f86));transition:width .5s ease}
.lmp-hc-kn{position:absolute;top:50%;left:var(--p,0%);width:14px;height:14px;display:grid;place-items:center;transform:translate(-50%,-50%);border-radius:50%;background:var(--bg-card,#fff);border:1.5px solid var(--c,#ec4f86);color:var(--c,#ec4f86);font-size:8px;line-height:1;transition:left .5s ease}
.lmp-hc-v{flex:0 0 auto;font:800 14px/1 var(--font-mono,ui-monospace,monospace);font-variant-numeric:tabular-nums;min-width:2ch;text-align:right}
.lmp-hc-d{flex:0 0 auto;font-size:10.5px;font-variant-numeric:tabular-nums}
.lmp-hc-d.is-up{color:#1f9d61}.lmp-hc-d.is-dn{color:#d14b4b}
.lmp-hc-ch{flex:0 0 auto;width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translate(-2px,-2px);opacity:.55;transition:transform .2s}
.lmp-hc.is-open .lmp-hc-ch{transform:rotate(225deg) translate(-2px,-2px)}
.lmp-hc-p{margin:0;padding:11px 13px 12px;border:1px solid var(--line,#c8d5ee);border-top:0;border-radius:0 0 18px 18px;background:color-mix(in srgb,var(--bg-card,#fff) 97%,transparent);box-shadow:0 14px 28px -16px rgb(40 60 90 / .55);max-height:min(58vh,420px);overflow:auto;font-weight:500}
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
const HC_TIER=[
 [8,"căm ghét|hận thù|kẻ thù|muốn giết|oán hận|thù địch"],
 [15,"ghét|không ưa|chán ghét|khinh|ghê tởm|lạnh nhạt với"],
 [25,"dè chừng|cảnh giác|nghi kỵ|nghi ngờ|người lạ|xa lạ|chưa từng quen|lần đầu gặp|mới gặp|e ngại|xa cách|lạnh lùng với"],
 [40,"bình thường|đồng nghiệp|hàng xóm|quen biết|bạn học|trung lập|xã giao|khách hàng"],
 [55,"bạn bè|bạn thân|thân thiết|tin tưởng|quý mến|có cảm tình|thiện cảm|anh em|chị em|thanh mai|trúc mã"],
 [70,"crush|phải lòng|thích thầm|yêu thầm|rung động|say nắng|mập mờ|tình cảm đặc biệt|quan tâm đặc biệt"],
 [88,"người yêu|bạn gái|bạn trai|vợ chồng|vợ yêu|chồng yêu|hôn thê|hôn phu|bạn đời|yêu nhau|đính hôn|kết hôn|yêu sâu đậm|tình nhân"]
].map(([v,s])=>[v,new RegExp("(?:^|[^\\p{L}\\p{N}])(?:"+s+")(?![\\p{L}\\p{N}])","u")]);
const HC_WORD={"rat thap":8,"cuc thap":5,"thap":22,"trung binh":45,"vua":45,"kha":58,"cao":75,"rat cao":90,"cuc cao":95,"toi da":98};
const HC_NEG=/(?:không|chưa|chẳng|chả|đừng|chớ)\s+(?:còn\s+|phải\s+|là\s+|có\s+)?$/u;
const HC_USER=/\{\{\s*user\s*\}\}|\{user\}|<user>|(?:^|[^\p{L}])(?:user|người dùng|người chơi|bạn|cậu|em|anh|chị)(?![\p{L}])/u;
/* đọc "hảo cảm ban đầu" của nhân vật với user từ văn bản System instructions → {like,s,why,name,hit} */
function hcSeedParse(tx){
 tx=String(tx||"").slice(0,60000);
 const out={like:null,s:{},why:"",name:"",hit:0};
 if(!tx.trim())return out;
 const low=tx.toLowerCase().normalize("NFC"),nt_=v9Norm(tx);
 /* 1) số ghi sẵn: "Hảo cảm: 20", "Hảo cảm ban đầu = 15/100", "Tin tưởng 30%" */
 try{
  const got=lcStats(tx);
  for(const k of["like","intim","trust","guard"])if(got&&got.set&&got.set[k]!=null)out.s[k]=got.set[k];
 }catch(e){}
 const KEY={like:"hao cam|thien cam|do yeu thich|muc yeu thich",intim:"than mat|do than thiet",trust:"tin tuong|do tin cay",guard:"canh giac|de phong"};
 for(const k in KEY){
  if(out.s[k]!=null)continue;
  const m=new RegExp("(?:^|[^a-z])(?:"+KEY[k]+")[^\\d\\n.!?]{0,28}?[:=\\-–]?\\s*(\\d{1,3})\\s*(?:%|/\\s*100|diem)?").exec(nt_);
  if(m&&+m[1]<=100)out.s[k]=+m[1];
 }
 if(out.s.like!=null){out.like=out.s.like;out.why="System instructions ghi sẵn Hảo cảm "+out.like;out.hit=1}
 if(out.like==null){
  const m=/(?:hao cam|thien cam|than mat|tin tuong|do yeu thich)[^.\n]{0,24}?(?:ban dau|khoi dau|mac dinh|luc dau|hien tai)?[^.\n:=\d]{0,10}[:=\-–]?\s*(rat thap|cuc thap|trung binh|rat cao|cuc cao|toi da|thap|vua|kha|cao)(?![a-z])/.exec(nt_);
  if(m&&HC_WORD[m[1]]!=null){out.like=HC_WORD[m[1]];out.why="System instructions mô tả hảo cảm ở mức “"+m[1]+"”";out.hit=1}
 }
 if(out.like==null){
  /* mỗi câu một phiếu; câu nhắc tới user được tính gấp đôi; có phủ định thì kéo về mức trung tính */
  const sents=low.split(/[\n.!?;]+/).map(x=>x.trim()).filter(x=>x.length>3&&x.length<400);
  let sum=0,wsum=0,first="";
  for(const s of sents){
   for(const[v,re]of HC_TIER){
    const m=re.exec(s);if(!m)continue;
    const before=s.slice(Math.max(0,m.index-14),m.index+1);
    let val=v;if(HC_NEG.test(before))val=v>=50?35:45;
    const w=HC_USER.test(s)?2:1;sum+=val*w;wsum+=w;if(!first)first=s.slice(0,90);
    break;
   }
  }
  if(wsum){out.like=Math.round(v9Clamp(sum/wsum,5,95));out.hit=wsum;out.why="Suy ra từ mô tả quan hệ trong System instructions"+(first?": “"+first+"…”":"")}
 }
 const nm=/(?:^|\n|[.;]\s*)(?:t[êe]n|name|nh[âa]n v[ậa]t|character|char)\s*[:：\-–]\s*([^\n,;.(]{2,40})/i.exec(tx)||/(?:b[ạa]n (?:l[àa]|đóng vai|sẽ đóng vai)|you are|roleplay as|đóng vai)\s+([A-ZÀ-Ỹ][\p{L}'’-]+(?:\s[A-ZÀ-Ỹ][\p{L}'’-]+){0,2})/u.exec(tx);
 if(nm)out.name=nm[1].replace(/[*_`"“”]+/g,"").trim().slice(0,40);
 return out;
}
function hcSiText(){
 try{
  const ta=document.querySelector(SI_TA);if(ta&&!ta.closest("[data-lmp]")){const v=siVal(ta);if(v&&v.trim())return v}
  const cid=siCid(),m=sget("si:mem",{})||{};
  return m[cid]&&m[cid].t||"";
 }catch(e){return""}
}
function hcApplySeed(tx,manual){
 const cid=barsId()||siCid(),b=stBoard(cid),r=hcSeedParse(tx);
 if(r.like==null){return{ok:false,why:"Không thấy mô tả hảo cảm hay quan hệ trong System instructions."}}
 const s=Object.assign({like:r.like},r.s);
 if(s.like!=null&&s.intim==null)s.intim=Math.round(v9Clamp(s.like*.55,3,80));
 if(s.trust==null)s.trust=Math.round(v9Clamp(s.like*.8+8,8,85));
 b.hcSeed={s,why:r.why,name:r.name,at:E(),src:manual?"quét tay":"tự động",sig:ar(String(tx).slice(0,4000))};
 stSave();return{ok:true,like:r.like,why:r.why};
}
function hcCur(b){
 const ks=Object.keys(b.chars||{}),c=b.chars[b.cur]||(ks.length?b.chars[ks[0]]:null);
 return c&&c.snaps&&c.snaps.length?c:(c||null);
}
function hcState(){
 const cid=barsId()||siCid(),b=stBoard(cid),c=hcCur(b),sn=c&&c.snaps&&c.snaps.length?c.snaps[c.snaps.length-1]:null;
 const o={cid,b,c,name:c&&c.name||(b.hcSeed&&b.hcSeed.name)||"Nhân vật",emoji:c&&c.emoji||"💗",color:c&&c.color||"#ec4f86",s:{},d:{},why:"",mood:c&&c.mood||b.now&&b.now.mood||"",like:null,src:"",seed:b.hcSeed||null};
 if(sn){o.s=sn.s||{};o.d=sn.d||{};o.why=sn.why||"";o.src=sn.read&&sn.read.length?"truyện ghi":sn.src==="ai"?"AI ghi":"ước lượng"}
 if(o.s.like!=null)o.like=o.s.like;
 else{const ks=["intim","like","trust"].filter(k=>o.s[k]!=null);if(ks.length)o.like=Math.round(ks.reduce((a,k)=>a+o.s[k],0)/ks.length)}
 if(o.like==null&&o.seed){o.like=o.seed.s.like;o.s=Object.assign({},o.seed.s);o.why=o.seed.why;o.src="ban đầu · "+o.seed.src}
 return o;
}
const hcBand=v=>v<12?"thù địch":v<28?"xa cách":v<45?"dè dặt":v<60?"thân thiện":v<75?"quý mến":v<90?"rung động":"gắn bó sâu đậm";
function hcMake(){
 const root=v9$("div",{class:"lmp-root lmp-hc","data-lmp":"hc",hidden:true,role:"region","aria-label":"Thanh hảo cảm"});
 const row=v9$("button",{type:"button",class:"lmp-hc-row","aria-expanded":"false",title:"Hảo cảm — chạm để xem chi tiết"},
  v9$("span",{class:"lmp-hc-hr"},"💗"),v9$("span",{class:"lmp-hc-nm"},""),v9$("span",{class:"lmp-hc-tr"},v9$("i",{class:"lmp-hc-fl"}),v9$("i",{class:"lmp-hc-kn"},"♥")),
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
let hcSig="",hcSeedTry=0;
function hcPlace(root){
 const h=hcHeader(),w=Math.min(h.width-24,720),l=h.left+Math.round((h.width-w)/2);
 root.style.top=(h.bottom-1)+"px";root.style.left=Math.max(4,l)+"px";root.style.width=Math.max(220,w)+"px";
}
function hcPaint(force){
 const root=V9S.hc;if(!root)return;
 const cfg=v9Cfg("hc",{on:true}),st=hcState();
 /* chưa có hảo cảm nào: thử lấy từ System instructions đã đọc (không mở ô gì cả) */
 if(st.like==null&&!st.seed&&E()-hcSeedTry>6000){hcSeedTry=E();const tx=hcSiText();if(tx){const a=hcApplySeed(tx,false);if(a.ok)return hcPaint(true)}}
 const show=cfg.on&&v9OnChat()&&!hcCovered()&&!document.documentElement.hasAttribute("data-lmp-cover");
 root.hidden=!show;if(!show)return;
 const sig=[st.cid,st.like,st.name,st.mood,st.why,JSON.stringify(st.s),!root.__r.pn.hidden,st.seed&&st.seed.at,stCfg.auto].join("|");
 hcPlace(root);
 if(!force&&sig===hcSig)return;hcSig=sig;
 const R=root.__r,v=st.like,has=v!=null,col=st.color||"#ec4f86";
 root.style.setProperty("--c",col);
 R.hr.textContent=st.emoji||"💗";R.nm.textContent=st.name;
 R.fl.parentNode.style.setProperty("--p",(has?v9Clamp(v,0,100):0)+"%");
 R.v.textContent=has?String(Math.round(v)):"—";
 const dl=st.d&&st.d.like!=null?st.d.like:null;R.d.textContent=dl?(dl>0?"▲"+dl:"▼"+Math.abs(dl)):"";R.d.className="lmp-hc-d"+(dl>0?" is-up":dl<0?" is-dn":"");
 if(R.pn.hidden)return;
 R.pn.textContent="";
 const bd=v9$("div",{class:"lmp-hc-bd"},v9$("b",{},has?"Hảo cảm "+Math.round(v)+"/100 · "+hcBand(v):"Chưa có hảo cảm"),st.src?v9$("small",{},st.src):null);
 R.pn.append(bd);
 const ds=[st.why,st.mood?"Tâm trạng: "+st.mood:""].filter(Boolean).join("\n");
 if(ds)R.pn.append(v9$("p",{class:"lmp-hc-ds"},ds));
 else R.pn.append(v9$("p",{class:"lmp-hc-ds"},has?"Chưa có mô tả cho lần cập nhật này.":"Chưa đọc được hảo cảm ban đầu. Bấm “Quét System instructions” để lấy điểm xuất phát, sau đó thanh sẽ tự tăng giảm theo diễn biến."));
 const keys=stOrder(Object.keys(st.s).filter(k=>k!=="like"&&st.s[k]!=null));
 if(keys.length){
  const g=v9$("div",{class:"lmp-hc-g"});
  for(const k of keys){const d=stDefOf(k),x=st.s[k],dd=st.d&&st.d[k];g.append(v9$("div",{class:"lmp-hc-gi",style:"--c:"+d.c+";--p:"+v9Clamp(x,0,100)+"%"},v9$("span",{},d.e+" "+d.n,v9$("b",{},String(x)+(dd?(dd>0?" ▲"+dd:" ▼"+Math.abs(dd)):""))),v9$("div",{class:"lmp-hc-gt"},v9$("i"))))}
  R.pn.append(g);
 }
 if(st.seed&&st.seed.s&&st.seed.s.like!=null)R.pn.append(v9$("small",{class:"lmp-hc-sm"},"Hảo cảm ban đầu (System instructions): "+st.seed.s.like+" · "+st.seed.src));
 if(!stCfg.auto)R.pn.append(v9$("small",{class:"lmp-hc-sm"},"Đang tắt tự đọc diễn biến nên thanh không tự tăng giảm."));
 const ac=v9$("div",{class:"lmp-hc-ac"});
 const scan=v9$("button",{type:"button",class:"lmp-hc-b"},"Quét System instructions");
 scan.addEventListener("click",async()=>{
  scan.disabled=true;scan.textContent="Đang đọc…";
  try{
   let tx=hcSiText();
   if(!tx){tx=await Promise.race([rbSiRead(),v9Sleep(8000).then(()=>null)])||""}
   if(!tx.trim())v9Say("Không đọc được System instructions — hãy mở ô System instructions của AI Studio rồi thử lại.");
   else{const a=hcApplySeed(tx,true);v9Say(a.ok?"Hảo cảm ban đầu: "+a.like+" — "+a.why:a.why)}
  }catch(e){Rt(e)}
  scan.disabled=false;scan.textContent="Quét System instructions";hcPaint(true);
 });
 ac.append(scan);
 if(!stCfg.auto){const on=v9$("button",{type:"button",class:"lmp-hc-b"},"Bật tự cập nhật");on.addEventListener("click",()=>{stCfg.auto=true;stCfgSave();v9Say("Đã bật tự đọc diễn biến");hcPaint(true)});ac.append(on)}
 const ed=v9$("button",{type:"button",class:"lmp-hc-b"},"Chỉnh số");ed.addEventListener("click",()=>{try{stOpenStats()}catch(e){Rt(e)}});ac.append(ed);
 const bk=v9$("button",{type:"button",class:"lmp-hc-b"},"Bảng ký ức");bk.addEventListener("click",()=>{try{stOpenBoard()}catch(e){Rt(e)}});ac.append(bk);
 const hide=v9$("button",{type:"button",class:"lmp-hc-b"},"Ẩn thanh");hide.addEventListener("click",()=>{v9Save("hc",{on:false});hcPaint(true);v9Say("Đã ẩn thanh hảo cảm — bật lại từ menu nút nổi › hảo cảm")});ac.append(hide);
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
/* ---------- 3 · TÌM TRONG CHAT ---------- */
const FD={q:"",hits:[],cur:-1,busy:0,loaded:"",cache:new WeakMap()};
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
 const inp=v9$("input",{type:"search",placeholder:"Tìm trong chat (không phân biệt dấu)…","aria-label":"Tìm trong chat",autocomplete:"off",spellcheck:"false"});
 const n=v9$("span",{class:"lmp-fd-n"},""),s=v9$("div",{class:"lmp-fd-s"},"");
 const bp=v9$("button",{type:"button",title:"Kết quả trước (Shift+Enter)","aria-label":"Kết quả trước"},"▲"),bn=v9$("button",{type:"button",title:"Kết quả sau (Enter)","aria-label":"Kết quả sau"},"▼"),bx=v9$("button",{type:"button",title:"Đóng (Esc)","aria-label":"Đóng"},"✕");
 const root=v9$("div",{class:"lmp-root lmp-fd","data-lmp":"fd",hidden:true,role:"search"},v9$("div",{class:"lmp-fd-r"},inp,n,bp,bn,bx),s);
 root.__n=n;root.__s=s;root.__i=inp;
 let tm=0;
 inp.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(()=>v9Safe("find",()=>fdRun(inp.value)),180)});
 inp.addEventListener("keydown",e=>{
  if(e.key==="Enter"){e.preventDefault();e.stopPropagation();clearTimeout(tm);if(FD.q!==inp.value)v9Safe("find",()=>fdRun(inp.value));else fdGo(e.shiftKey?-1:1)}
  else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fdClose()}
 });
 bp.addEventListener("click",()=>fdGo(-1));bn.addEventListener("click",()=>fdGo(1));bx.addEventListener("click",fdClose);
 document.body.append(root);return root;
}
function fdClose(){
 const r=V9S.fd;if(!r||r.hidden)return;r.hidden=true;FD.busy++;
 try{CSS.highlights.delete("lmp-find");CSS.highlights.delete("lmp-find-cur")}catch(e){}
 for(const h of FD.hits)fdMarkTurn(h.t,false);FD.hits=[];FD.cur=-1;
}
function fdOpen(){
 if(!v9OnChat()){v9Say("Mở một cuộc trò chuyện rồi hãy tìm tin nhé.");return}
 const r=V9S.fd||(V9S.fd=fdMake());
 try{const hp=V9S.hc&&V9S.hc.__r&&V9S.hc.__r.pn;if(hp&&!hp.hidden)V9S.hc.__r.row.click()}catch(e){}
 r.style.top=(hcHeaderBottom()+(V9S.hc&&!V9S.hc.hidden?40:8))+"px";
 r.hidden=false;r.__i.focus();r.__i.select();
 v9Safe("find",async()=>{await fdLoadAll();if(!r.hidden&&r.__i.value)fdRun(r.__i.value)});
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
{id:"d6",t:"Hóa học 10 — Bảng tuần hoàn và liên kết hóa học",b:`# Bảng tuần hoàn và liên kết hóa học
Hóa học 10 · Xu hướng biến đổi tuần hoàn và các loại liên kết

## 1. Cấu tạo bảng tuần hoàn
- Các nguyên tố được xếp theo chiều **tăng dần của điện tích hạt nhân**.
- **Chu kì:** hàng ngang, gồm các nguyên tố có cùng số lớp electron; số thứ tự chu kì bằng số lớp electron.
- **Nhóm:** cột dọc, gồm các nguyên tố có cấu hình electron lớp ngoài cùng tương tự nhau; với nhóm A, số thứ tự nhóm bằng số electron lớp ngoài cùng.

## 2. Xu hướng biến đổi tính chất
| Đại lượng | Trong một chu kì (trái → phải) | Trong một nhóm A (trên → dưới) |
|---|---|---|
| Bán kính nguyên tử | Giảm | Tăng |
| Độ âm điện | Tăng | Giảm |
| Năng lượng ion hóa thứ nhất | Nhìn chung tăng | Giảm |
| Tính kim loại | Giảm | Tăng |
| Tính phi kim | Tăng | Giảm |
| Tính bazơ của oxit và hiđroxit | Giảm | Tăng |

## 3. Quy tắc bát tử
Nguyên tử có xu hướng nhường, nhận hoặc góp chung electron để đạt cấu hình bền của khí hiếm (8 electron ở lớp ngoài cùng, riêng He là 2).

## 4. Các loại liên kết hóa học
| Loại liên kết | Cách hình thành | Hiệu độ âm điện (Δχ) | Ví dụ |
|---|---|---|---|
| Liên kết ion | Cho – nhận electron giữa kim loại điển hình và phi kim điển hình | Δχ ≥ 1,7 | NaCl, MgO, CaF2 |
| Cộng hóa trị phân cực | Dùng chung electron, cặp electron lệch về nguyên tử có độ âm điện lớn hơn | 0,4 ≤ Δχ < 1,7 | H2O, HCl, NH3 |
| Cộng hóa trị không phân cực | Dùng chung electron, cặp electron nằm giữa | Δχ < 0,4 | H2, O2, N2, CH4 |
| Liên kết kim loại | Các electron tự do gắn kết ion dương kim loại | — | Fe, Cu, Al |

## 5. Ví dụ tính toán
- Độ âm điện: Na = 0,93; Cl = 3,16 ⇒ Δχ = 2,23 ≥ 1,7 nên NaCl có liên kết **ion**.
- Độ âm điện: H = 2,20; O = 3,44 ⇒ Δχ = 1,24 nên liên kết O–H trong nước là **cộng hóa trị phân cực**.
- Phân tử N2: N≡N có ba cặp electron dùng chung, liên kết ba rất bền nên N2 trơ ở điều kiện thường.

## 6. Tính chất hợp chất theo loại liên kết
| Tính chất | Hợp chất ion | Hợp chất cộng hóa trị |
|---|---|---|
| Trạng thái ở điều kiện thường | Rắn, tinh thể | Rắn, lỏng hoặc khí |
| Nhiệt độ nóng chảy | Cao | Thường thấp |
| Dẫn điện | Dẫn khi nóng chảy hoặc tan trong nước | Thường không dẫn điện |
| Độ tan | Thường tan trong dung môi phân cực như nước | Tùy mức phân cực |

## Câu hỏi tự kiểm tra
1. Vì sao bán kính nguyên tử giảm dần trong một chu kì?
2. Sắp xếp theo thứ tự tăng dần độ phân cực: HF, HCl, HBr.
3. Giải thích vì sao NaCl rắn không dẫn điện nhưng dung dịch NaCl dẫn điện.`}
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
  for(const it of cvAll(c)){
   const row=v9$("div",{class:"lmp-cvp-i"+(it.id===c.sel?" is-on":""),role:"radio","aria-checked":String(it.id===c.sel),tabindex:"0"},v9$("b",{},it.t),v9$("small",{},it.own?"của tôi":"mẫu"));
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
 const add=v9$("button",{type:"button",class:"lmp-hc-b"},"+ Thêm văn bản của tôi"),go=v9$("button",{type:"button",class:"lmp-hc-b"},"Che ngay"),cl=v9$("button",{type:"button",class:"lmp-hc-b"},"Đóng");
 add.addEventListener("click",()=>form(null));cl.addEventListener("click",()=>m.remove());go.addEventListener("click",()=>{m.remove();cvOn()});
 m=v9$("div",{class:"lmp-root lmp-v9m","data-lmp":"cvp","data-v9":"cv",role:"dialog","aria-label":"Chọn văn bản ngụy trang"},
  v9$("h4",{},"Ngụy trang — chọn văn bản"),
  v9$("div",{class:"lmp-cvp-w"},list,
   v9$("label",{style:"display:flex;gap:8px;align-items:center;margin:6px 0;font-size:12.5px"},t3,"Chạm 3 lần liên tiếp vào khung chat để che ngay"),
   v9$("small",{class:"lmp-hc-sm"},"Che nhanh: chạm 3 lần liên tiếp vào một chỗ trong khung chat (hoặc Ctrl+Shift+X). Gỡ: nhấn giữ ~0,6 giây trên màn che, hoặc Esc / Ctrl+Shift+X. Ctrl+Shift+Alt+X mở bảng này."),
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
 const cid=barsId(),S=fsStore(),m=cid&&(S.manual[cid]||S.map[cid]),on=S.on!==false&&v9OnChat()&&!!m&&!document.documentElement.hasAttribute("data-lmp-cover");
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
 const au=v9$("button",{type:"button",class:"lmp-hc-b"},"Theo thư mục tự dò"),cl=v9$("button",{type:"button",class:"lmp-hc-b"},"Đóng"),dg=v9$("button",{type:"button",class:"lmp-hc-b"},"Sao chép thông tin dò");
 au.addEventListener("click",()=>{delete S.manual[cid];v9Save("fs",S);fsPaint();m.remove()});cl.addEventListener("click",()=>m.remove());
 dg.addEventListener("click",async()=>{try{await copyText(fsDump());v9Say("Đã chép thông tin dò thư mục")}catch(e){v9Say("Không chép được")}});
 m=v9$("div",{class:"lmp-root lmp-v9m","data-lmp":"fsm","data-v9":"fs",role:"dialog","aria-label":"Dải màu thư mục"},
  v9$("h4",{},"Dải màu thư mục"),
  v9$("small",{class:"lmp-hc-sm"},det?"Tự dò: thư mục “"+(det.n||"?")+"” · "+det.c:"Chưa dò được thư mục của phiên này. Mở trang History (thư viện) một lần để Celestial đọc màu thư mục, hoặc chọn màu bên dưới."),
  v9$("div",{},"Chọn tay màu cho phiên này:"),sw,
  v9$("div",{class:"lmp-v9-r"},dg,au,cl));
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
/* ---------- khởi động ---------- */
function v9Init(){
 if(V9S.on)return;V9S.on=true;
 v9Safe("css",()=>{const x=document.createElement("style");x.setAttribute("data-lmp","v9");x.textContent=V9_CSS+V9_CSS_PERF;(document.head||document.documentElement).append(x);V9S.css=x;St(()=>x.remove())});
 v9Safe("perf",v9Perf);
 v9Safe("cbg",cbApply);
 v9Safe("hc",v9Hc);
 v9Safe("fs",v9Fs);
 v9Safe("cover",v9Cover);
 v9Safe("tap3",v9Triple);
 v9Safe("keys",()=>gtSafe(document,"keydown",e=>{
  const k=(e.key||"").toLowerCase();
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&!e.altKey&&(k==="f"||e.code==="KeyF")&&v9OnChat()){e.preventDefault();e.stopPropagation();v9Safe("find",fdToggle)}
 },true));
 globalThis.__lmpV9={find:()=>v9Safe("find",fdToggle),cover:()=>v9Safe("cover",cvPicker),coverNow:()=>v9Safe("cover",cvToggle),hc:()=>v9Safe("hc",()=>{const c=v9Cfg("hc",{on:true});v9Save("hc",{on:!c.on});hcPaint(true);v9Say(c.on?"Đã ẩn thanh hảo cảm":"Đã hiện thanh hảo cảm")}),folder:()=>v9Safe("fs",fsOpen),seedParse:hcSeedParse,render:cvRender,state:hcState,dbg:()=>({FD,turns:F(C.turn).length})};
}
/* ===================== v3.119 — END ===================== */

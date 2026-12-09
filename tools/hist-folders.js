/* ===================== v3.119 · THƯ MỤC CHO LỊCH SỬ PHIÊN (kéo thả + tìm kiếm) =====================
   Module ĐỘC LẬP (IIFE riêng, try/catch riêng) — không dùng biến nào của phần còn lại, nên lỗi ở đây không lan sang tính năng khác.
   Nguyên tắc an toàn:
   - KHÔNG di chuyển / sửa / xóa thẻ gốc của AI Studio (Angular quản lý). Chỉ thêm 1 khung riêng (data-lmp) và ẩn thẻ gốc bằng thuộc tính + CSS.
   - Nhấp vào phiên trong thư mục → bấm ngầm vào thẻ gốc (giữ nguyên định tuyến SPA, không tải lại trang).
   - Chỉ theo dõi <nav> (không phải cả trang), gộp nhịp 250ms, so chữ ký danh sách trước khi vẽ lại; tạm dừng khi tab ẩn.
   - Dữ liệu lưu cục bộ (GM_setValue / localStorage), khóa "lmp:hf1". Dọn sạch khi bản script bị thay thế (__LMP7_STOP__). */
;(function(){
 try{
  "use strict";
  if(window.__LMP_HF_STOP__)try{window.__LMP_HF_STOP__()}catch(e){}
  const KEY="lmp:hf1",ID_RE=/\/prompts\/([^/?#]+)/,SKIP_ID=/^new_chat$/i;
  const MIME="text/x-lmp-hf";
  const COLORS=["#6f8fc9","#d98aa6","#e0a64a","#6fb58f","#9a86d6","#d17b5b"];
  let st=null,nav=null,panel=null,mo=null,tm=0,busy=false,editing=false,menuEl=null,dragId=null,sig="",q="",stopped=false;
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
  const folderOf=id=>{const m=st.m[id];return m?st.f.find(f=>f.id===m.f):null};

  /* ---------- đọc danh sách thẻ gốc ---------- */
  const getNav=()=>document.querySelector("nav:has(ms-nav-items-v2)")||document.querySelector("nav");
  const natives=()=>{
   if(!nav)return[];
   const out=[],seen=new Set();
   for(const a of nav.querySelectorAll('a[href*="/prompts/"]')){
    if(a.closest("[data-lmp]"))continue;
    const m=ID_RE.exec(a.getAttribute("href")||"");
    if(!m||SKIP_ID.test(m[1])||seen.has(m[1]))continue;
    seen.add(m[1]);
    const te=a.querySelector(".nav-item-main-text")||a;
    out.push({id:m[1],a,href:a.getAttribute("href"),t:(te.textContent||"").replace(/\s+/g," ").trim()});
   }
   return out;
  };
  /* hàng gốc = tổ tiên cao nhất chỉ chứa ĐÚNG 1 thẻ phiên (không bao giờ ẩn cả nhóm) */
  const rowOf=a=>{
   let r=a;
   while(r.parentElement&&r.parentElement!==nav){
    const p=r.parentElement;
    if(p.querySelectorAll('a[href*="/prompts/"]').length!==1)break;
    if(Array.from(p.children).some(c=>c!==r&&!c.hasAttribute('data-lmp')&&(c.textContent||'').trim()))break; /* không ẩn lây tiêu đề / nút anh em */
    r=p;
   }
   return r;
  };
  const insertionPoint=list=>{
   if(!list.length)return null;
   const first=list[0].a,last=list[list.length-1].a;
   if(first===last)return rowOf(first);
   let p=first;
   while(p&&p!==nav&&!p.contains(last))p=p.parentElement;
   if(!p||p===first)return rowOf(first);
   let c=first;while(c.parentElement&&c.parentElement!==p)c=c.parentElement;
   return c;
  };
  const curId=()=>{const m=ID_RE.exec(location.pathname);return m&&!SKIP_ID.test(m[1])?m[1]:""};
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d");

  /* ---------- CSS ---------- */
  const CSS=`
[data-lmp-fh]{display:none!important}
[data-lmp-fx]{display:none!important}
.lmp-hf{box-sizing:border-box;margin:6px 6px 8px;padding:8px;border-radius:16px;border:1px solid color-mix(in srgb,var(--line-strong,#8aa0c8) 55%,transparent);background:color-mix(in srgb,var(--bg-card,#fff) 55%,transparent);font:13px/1.35 var(--font-ui,system-ui,sans-serif);color:var(--text-normal,inherit);user-select:none;-webkit-user-select:none}
.lmp-hf *{box-sizing:border-box}
.lmp-hf-top{display:flex;gap:6px;align-items:center}
.lmp-hf-q{flex:1;min-width:0;height:32px;padding:0 10px;border-radius:10px;border:1px solid color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent);background:color-mix(in srgb,var(--bg-card,#fff) 80%,transparent);color:inherit;font:inherit;outline:none;user-select:text;-webkit-user-select:text}
.lmp-hf-q:focus{border-color:var(--pop,#6f8fc9)}
.lmp-hf-q::placeholder{color:var(--text-muted,#7b8794)}
.lmp-hf button{font:inherit;color:inherit;cursor:pointer}
.lmp-hf-add{flex:none;width:32px;height:32px;border-radius:10px;border:1px solid color-mix(in srgb,var(--line-strong,#8aa0c8) 60%,transparent);background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 70%,transparent);font-size:17px;line-height:1;padding:0}
.lmp-hf-add:hover{background:var(--sky-soft,#dbe7ff)}
.lmp-hf-list{margin-top:6px}
.lmp-hf-f{margin:2px 0;border-radius:11px;border:1px solid transparent}
.lmp-hf-f.is-over{border-color:var(--pop,#6f8fc9);background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
.lmp-hf-h{display:flex;align-items:center;gap:6px;min-height:34px;padding:4px 6px;border-radius:11px;cursor:pointer}
.lmp-hf-h:hover{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 55%,transparent)}
.lmp-hf-dot{flex:none;width:10px;height:10px;border-radius:3px;background:var(--c,#6f8fc9)}
.lmp-hf-car{flex:none;width:14px;text-align:center;font-size:10px;opacity:.7;transition:transform .15s}
.lmp-hf-f.is-open>.lmp-hf-h .lmp-hf-car{transform:rotate(90deg)}
.lmp-hf-nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
.lmp-hf-nm-in{flex:1;min-width:0;height:26px;padding:0 6px;border-radius:7px;border:1px solid var(--pop,#6f8fc9);background:var(--bg-card,#fff);color:inherit;font:inherit;outline:none;user-select:text;-webkit-user-select:text}
.lmp-hf-n{flex:none;font:700 10px/1 var(--font-mono,ui-monospace,monospace);opacity:.65}
.lmp-hf-b{flex:none;width:22px;height:22px;padding:0;border:0;border-radius:6px;background:transparent;font-size:12px;line-height:1;opacity:0}
.lmp-hf-h:hover .lmp-hf-b,.lmp-hf-i:hover .lmp-hf-b,.lmp-hf-b:focus-visible{opacity:.75}
@media (hover:none){.lmp-hf-b{opacity:.55}}
.lmp-hf-b:hover{opacity:1!important;background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
.lmp-hf-items{display:none;padding:0 0 4px 14px}
.lmp-hf-f.is-open>.lmp-hf-items{display:block}
.lmp-hf-i{display:flex;align-items:center;gap:4px;min-height:32px;padding:3px 6px 3px 8px;margin:1px 0;border-radius:9px;border:1px solid transparent;color:inherit;text-decoration:none;cursor:pointer}
.lmp-hf-i:hover{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 60%,transparent)}
.lmp-hf-i.is-on{background:var(--tab-ai,var(--sky-soft,#dbe7ff));border-color:color-mix(in srgb,var(--pop,#6f8fc9) 40%,transparent);box-shadow:inset 3px 0 0 var(--pop,#6f8fc9)}
.lmp-hf-i.is-drag{opacity:.45}
.lmp-hf-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hf-e{padding:6px 10px;font-size:12px;opacity:.65}
.lmp-hf-hint{margin-top:6px;padding:0 4px;font-size:11px;opacity:.6}
.lmp-hf-un{display:none;margin-top:6px;padding:9px;border:1.5px dashed color-mix(in srgb,var(--pop,#6f8fc9) 60%,transparent);border-radius:11px;text-align:center;font-size:12px}
.lmp-hf.is-drag .lmp-hf-un{display:block}
.lmp-hf.is-drag .lmp-hf-un.is-over{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
.lmp-hf.is-drag .lmp-hf-hint{display:none}
.lmp-hf-menu{position:fixed;z-index:2147483000;min-width:190px;max-width:260px;max-height:60vh;overflow:auto;padding:6px;border-radius:14px;border:1px solid var(--line-strong,#8aa0c8);background:var(--bg-card,#fff);color:var(--text-normal,#222);box-shadow:0 14px 34px rgb(0 0 0 / .28);font:13px/1.35 var(--font-ui,system-ui,sans-serif)}
.lmp-hf-menu .t{padding:4px 8px 6px;font-size:11px;opacity:.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lmp-hf-menu button{display:flex;align-items:center;gap:8px;width:100%;min-height:34px;padding:5px 8px;border:0;border-radius:9px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.lmp-hf-menu button:hover{background:color-mix(in srgb,var(--sky-soft,#dbe7ff) 80%,transparent)}
.lmp-hf-menu button.is-cur{font-weight:700}
.lmp-hf-menu hr{border:0;border-top:1px solid color-mix(in srgb,var(--line-strong,#8aa0c8) 40%,transparent);margin:4px 0}
@media (prefers-reduced-motion:reduce){.lmp-hf-car{transition:none}}
`;
  let styleEl=null;
  const ensureStyle=()=>{
   if(styleEl&&styleEl.isConnected)return;
   styleEl=document.createElement("style");styleEl.setAttribute("data-lmp","hf-css");styleEl.textContent=CSS;
   (document.head||document.documentElement).appendChild(styleEl);
  };

  /* ---------- tiện ích DOM ---------- */
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const closeMenu=()=>{if(menuEl){menuEl.remove();menuEl=null}};

  /* ---------- thao tác dữ liệu ---------- */
  const assign=(id,fid,title)=>{
   if(!id)return;
   const old=st.m[id];
   if(!fid){if(old){delete st.m[id];save();render(true)}return}
   if(old&&old.f===fid)return;
   const nt=title||(old&&old.t)||(natives().find(n=>n.id===id)||{}).t||id;
   st.m[id]={f:fid,t:nt};
   const f=st.f.find(x=>x.id===fid);if(f)f.o=1;
   save();render(true);
  };
  const addFolder=name=>{
   name=String(name||"").trim().slice(0,40);if(!name)return null;
   const f={id:uid(),n:name,c:st.f.length%COLORS.length,o:1};
   st.f.push(f);save();render(true);return f;
  };
  const renameFolder=(f,name)=>{name=String(name||"").trim().slice(0,40);if(name&&name!==f.n){f.n=name;save()}render(true)};
  const deleteFolder=f=>{
   const n=Object.keys(st.m).filter(k=>st.m[k].f===f.id).length;
   if(n&&!confirm("Xóa thư mục \""+f.n+"\"?\n"+n+" phiên bên trong KHÔNG bị xóa, chỉ trở về danh sách thường."))return;
   for(const k of Object.keys(st.m))if(st.m[k].f===f.id)delete st.m[k];
   st.f=st.f.filter(x=>x.id!==f.id);save();render(true);
  };
  /* sửa tên tại chỗ */
  const inlineEdit=(host,init,done)=>{
   editing=true;
   const inp=el("input","lmp-hf-nm-in");inp.value=init;inp.maxLength=40;inp.setAttribute("aria-label","Tên thư mục");
   host.replaceWith(inp);inp.focus();inp.select();
   let fin=false;
   const end=ok=>{if(fin)return;fin=true;editing=false;done(ok?inp.value:null)};
   inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"){e.preventDefault();end(true)}else if(e.key==="Escape"){e.preventDefault();end(false)}});
   inp.addEventListener("keyup",e=>e.stopPropagation());
   inp.addEventListener("blur",()=>end(true));
   inp.addEventListener("click",e=>e.stopPropagation());
  };

  /* ---------- menu "chuyển vào thư mục" ---------- */
  const openMenu=(id,title,x,y)=>{
   closeMenu();
   const m=el("div","lmp-hf-menu");m.setAttribute("data-lmp","hf-menu");
   m.appendChild(el("div","t","Chuyển \""+(title||id)+"\" vào…"));
   const cur=folderOf(id);
   for(const f of st.f){
    const b=el("button",cur&&cur.id===f.id?"is-cur":"",(cur&&cur.id===f.id?"✓ ":"▪ ")+f.n);
    b.style.setProperty("--c",COLORS[f.c%COLORS.length]);
    b.addEventListener("click",()=>{closeMenu();assign(id,f.id,title)});
    m.appendChild(b);
   }
   if(st.f.length)m.appendChild(document.createElement("hr"));
   const nb=el("button","","＋ Thư mục mới…");
   nb.addEventListener("click",()=>{
    closeMenu();
    const name=prompt("Tên thư mục mới:","");
    const f=addFolder(name);if(f)assign(id,f.id,title);
   });
   m.appendChild(nb);
   if(cur){const rb=el("button","","↩ Bỏ khỏi thư mục");rb.addEventListener("click",()=>{closeMenu();assign(id,null)});m.appendChild(rb)}
   document.body.appendChild(m);
   const w=m.offsetWidth,h=m.offsetHeight;
   m.style.left=Math.max(6,Math.min(x,innerWidth-w-6))+"px";
   m.style.top=Math.max(6,Math.min(y,innerHeight-h-6))+"px";
   menuEl=m;
  };

  /* ---------- vẽ khung ---------- */
  const matchQ=(f,t)=>!q||norm(t).includes(q)||(f&&norm(f.n).includes(q));
  function render(force){
   if(stopped||editing&&!force)return;
   if(busy)return;busy=true;
   try{
    if(mo)mo.disconnect();
    nav=getNav();
    if(!nav)return;
    ensureStyle();
    const list=natives();
    const present=new Map(list.map(n=>[n.id,n]));
    /* cập nhật tiêu đề đã lưu (phiên được đổi tên) */
    let dirty=false;
    for(const n of list){const m=st.m[n.id];if(m&&n.t&&m.t!==n.t){m.t=n.t;dirty=true}}
    if(dirty)save();
    const point=insertionPoint(list);
    if(!panel||!panel.isConnected){panel=buildShell()}
    for(const x of document.querySelectorAll('[data-lmp="hf"]'))if(x!==panel)x.remove();
    fill(present);
    /* đặt khung: ngay trước mục phiên đầu tiên; chưa có danh sách thì nối vào cuối vùng điều hướng chính */
    if(point&&point.parentElement){
     if(panel.nextSibling!==point||panel.parentElement!==point.parentElement)point.parentElement.insertBefore(panel,point);
    }else if(!panel.isConnected){
     const host=nav.querySelector("ms-nav-items-v2")||nav;host.appendChild(panel);
    }
    /* ẩn thẻ gốc đã xếp thư mục / không khớp tìm kiếm */
    const hid=new Set();
    for(const n of list){
     const row=rowOf(n.a);
     const inF=!!folderOf(n.id);
     const fx=!!q&&!matchQ(folderOf(n.id),n.t);
     if(inF){if(!row.hasAttribute("data-lmp-fh"))row.setAttribute("data-lmp-fh","")}
     else if(row.hasAttribute("data-lmp-fh"))row.removeAttribute("data-lmp-fh");
     if(fx&&!inF){if(!row.hasAttribute("data-lmp-fx"))row.setAttribute("data-lmp-fx","")}
     else if(row.hasAttribute("data-lmp-fx"))row.removeAttribute("data-lmp-fx");
     hid.add(row);
    }
    /* dọn thuộc tính ở hàng không còn là thẻ phiên (Angular tái sử dụng nút DOM) */
    for(const e of nav.querySelectorAll("[data-lmp-fh],[data-lmp-fx]"))if(!hid.has(e)){e.removeAttribute("data-lmp-fh");e.removeAttribute("data-lmp-fx")}
    sig=signature(list);
   }catch(e){}
   finally{busy=false;watch()}
  }
  const signature=list=>list.length+"|"+list.map(n=>n.id+":"+n.t).join("|")+"|"+curId();

  function buildShell(){
   const p=el("div","lmp-hf");p.setAttribute("data-lmp","hf");
   const top=el("div","lmp-hf-top");
   const inp=el("input","lmp-hf-q");inp.type="search";inp.placeholder="Tìm phiên hoặc thư mục…";inp.setAttribute("aria-label","Tìm trong lịch sử");inp.autocomplete="off";
   inp.value=q;
   let it=0;
   inp.addEventListener("input",()=>{clearTimeout(it);it=setTimeout(()=>{q=norm(inp.value.trim());render(true)},160)});
   for(const t of["keydown","keyup","keypress"])inp.addEventListener(t,e=>e.stopPropagation());
   const add=el("button","lmp-hf-add","＋");add.type="button";add.title="Tạo thư mục mới";add.setAttribute("aria-label","Tạo thư mục mới");
   add.addEventListener("click",()=>{
    const f=addFolder("Thư mục mới");if(!f)return;
    const nm=panel.querySelector('.lmp-hf-f[data-fid="'+f.id+'"] .lmp-hf-nm');
    if(nm)inlineEdit(nm,"",v=>{if(v&&v.trim())renameFolder(f,v);else{st.f=st.f.filter(x=>x.id!==f.id);save();render(true)}});
   });
   top.append(inp,add);
   const list=el("div","lmp-hf-list");
   const un=el("div","lmp-hf-un","Thả vào đây để bỏ khỏi thư mục");
   const hint=el("div","lmp-hf-hint","Kéo phiên vào thư mục · hoặc chuột phải / giữ lâu để chọn thư mục");
   p.append(top,list,un,hint);
   /* thả vào vùng "bỏ khỏi thư mục" */
   un.addEventListener("dragover",e=>{if(dragId){e.preventDefault();un.classList.add("is-over")}});
   un.addEventListener("dragleave",()=>un.classList.remove("is-over"));
   un.addEventListener("drop",e=>{e.preventDefault();un.classList.remove("is-over");const id=dragId||dropId(e);endDrag();if(id)assign(id,null)});
   return p;
  }
  const dropId=e=>{try{return e.dataTransfer.getData(MIME)||""}catch(x){return""}};

  function fill(present){
   const listEl=panel.querySelector(".lmp-hf-list");
   const cur=curId();
   const frag=document.createDocumentFragment();
   let shown=0;
   for(const f of st.f){
    const items=Object.keys(st.m).filter(k=>st.m[k].f===f.id).map(k=>({id:k,t:st.m[k].t||k,href:(present.get(k)||{}).href||"/prompts/"+k}));
    const vis=q?items.filter(i=>matchQ(f,i.t)):items;
    if(q&&!vis.length&&!norm(f.n).includes(q))continue;
    shown++;
    const open=q?true:!!f.o;
    const box=el("div","lmp-hf-f"+(open?" is-open":""));box.dataset.fid=f.id;box.style.setProperty("--c",COLORS[f.c%COLORS.length]);
    const h=el("div","lmp-hf-h");h.tabIndex=0;h.setAttribute("role","button");h.setAttribute("aria-expanded",open?"true":"false");
    h.append(el("span","lmp-hf-car","▶"),el("span","lmp-hf-dot"));
    const nm=el("span","lmp-hf-nm",f.n);nm.title=f.n;
    const cnt=el("span","lmp-hf-n",String(items.length));
    const be=el("button","lmp-hf-b","✎");be.type="button";be.title="Đổi tên thư mục";be.setAttribute("aria-label","Đổi tên thư mục");
    const bc=el("button","lmp-hf-b","◐");bc.type="button";bc.title="Đổi màu";bc.setAttribute("aria-label","Đổi màu thư mục");
    const bd=el("button","lmp-hf-b","✕");bd.type="button";bd.title="Xóa thư mục (phiên bên trong được giữ lại)";bd.setAttribute("aria-label","Xóa thư mục");
    h.append(nm,cnt,be,bc,bd);
    const toggle=()=>{f.o=f.o?0:1;save();render(true)};
    h.addEventListener("click",e=>{if(e.target.closest(".lmp-hf-b"))return;toggle()});
    h.addEventListener("keydown",e=>{if(e.target!==h)return;if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle()}});
    be.addEventListener("click",e=>{e.stopPropagation();const n=h.querySelector(".lmp-hf-nm");if(n)inlineEdit(n,f.n,v=>renameFolder(f,v))});
    bc.addEventListener("click",e=>{e.stopPropagation();f.c=(f.c+1)%COLORS.length;save();render(true)});
    bd.addEventListener("click",e=>{e.stopPropagation();deleteFolder(f)});
    box.appendChild(h);
    const body=el("div","lmp-hf-items");
    if(!vis.length)body.appendChild(el("div","lmp-hf-e",q?"Không khớp":"Trống — kéo phiên vào đây"));
    for(const i of vis){
     const a=el("a","lmp-hf-i"+(i.id===cur?" is-on":""));a.href=i.href;a.dataset.pid=i.id;a.draggable=true;a.title=i.t;
     if(i.id===cur)a.setAttribute("aria-current","page");
     a.appendChild(el("span","lmp-hf-t",i.t));
     const rb=el("button","lmp-hf-b","↩");rb.type="button";rb.title="Bỏ khỏi thư mục";rb.setAttribute("aria-label","Bỏ khỏi thư mục");
     rb.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();assign(i.id,null)});
     a.appendChild(rb);
     body.appendChild(a);
    }
    box.appendChild(body);
    /* đích thả */
    const over=e=>{if(dragId||(e.dataTransfer&&Array.from(e.dataTransfer.types||[]).includes(MIME))){e.preventDefault();box.classList.add("is-over")}};
    box.addEventListener("dragenter",over);box.addEventListener("dragover",over);
    box.addEventListener("dragleave",e=>{if(!box.contains(e.relatedTarget))box.classList.remove("is-over")});
    box.addEventListener("drop",e=>{e.preventDefault();box.classList.remove("is-over");const id=dragId||dropId(e);const t=(present.get(id)||{}).t||(st.m[id]||{}).t;endDrag();if(id)assign(id,f.id,t)});
    frag.appendChild(box);
   }
   if(!shown)frag.appendChild(el("div","lmp-hf-e",q?"Không có thư mục khớp":"Chưa có thư mục. Bấm ＋ để tạo."));
   listEl.replaceChildren(frag);
  }

  /* ---------- kéo thả / chuột phải / giữ lâu (ủy quyền sự kiện, gắn 1 lần vào document) ---------- */
  const pidOf=a=>{const m=ID_RE.exec(a.getAttribute("href")||"");return m&&!SKIP_ID.test(m[1])?m[1]:""};
  const titleOf=a=>{const te=a.querySelector(".nav-item-main-text")||a;return(te.textContent||"").replace(/\s+/g," ").trim()};
  const inNav=t=>nav&&t&&t.closest&&nav.contains(t);
  const endDrag=()=>{dragId=null;if(panel)panel.classList.remove("is-drag");for(const e of document.querySelectorAll(".lmp-hf .is-over,.lmp-hf-i.is-drag"))e.classList.remove("is-over","is-drag")};
  const on=(t,ev,fn,o)=>{t.addEventListener(ev,fn,o);offs.push(()=>t.removeEventListener(ev,fn,o))};

  on(document,"dragstart",e=>{
   try{
    const a=e.target&&e.target.closest&&e.target.closest('a[href*="/prompts/"]');
    if(!a||!inNav(a))return;
    const id=pidOf(a);if(!id)return;
    dragId=id;
    try{e.dataTransfer.setData(MIME,id);e.dataTransfer.effectAllowed="move"}catch(x){}
    if(a.classList.contains("lmp-hf-i"))a.classList.add("is-drag");
    if(panel)panel.classList.add("is-drag");
   }catch(x){}
  },true);
  on(document,"dragend",endDrag,true);
  on(document,"drop",()=>setTimeout(endDrag,0),true);

  on(document,"contextmenu",e=>{
   try{
    const a=e.target&&e.target.closest&&e.target.closest('a[href*="/prompts/"]');
    if(!a||!inNav(a))return;
    const id=pidOf(a);if(!id)return;
    e.preventDefault();e.stopPropagation();
    const nt=a.classList.contains("lmp-hf-i")?(st.m[id]||{}).t:titleOf(a);
    openMenu(id,nt,e.clientX,e.clientY);
   }catch(x){}
  },true);

  /* giữ lâu trên cảm ứng (iOS không bắn contextmenu) */
  let lp=0,lpx=0,lpy=0,lpFired=false;
  const lpClear=()=>{clearTimeout(lp);lp=0};
  on(document,"pointerdown",e=>{
   try{
    lpFired=false;
    if(e.pointerType!=="touch")return;
    const a=e.target&&e.target.closest&&e.target.closest('a[href*="/prompts/"]');
    if(!a||!inNav(a))return;
    const id=pidOf(a);if(!id)return;
    lpx=e.clientX;lpy=e.clientY;lpClear();
    lp=setTimeout(()=>{lp=0;lpFired=true;const nt=a.classList.contains("lmp-hf-i")?(st.m[id]||{}).t:titleOf(a);openMenu(id,nt,lpx,lpy)},550);
   }catch(x){}
  },{capture:true,passive:true});
  on(document,"pointermove",e=>{if(lp&&(Math.abs(e.clientX-lpx)>8||Math.abs(e.clientY-lpy)>8))lpClear()},{capture:true,passive:true});
  for(const t of["pointerup","pointercancel"])on(document,t,lpClear,{capture:true,passive:true});

  /* nhấp: thẻ trong thư mục → bấm ngầm thẻ gốc (định tuyến SPA); sau giữ-lâu thì nuốt cú nhấp; nhấp ngoài menu → đóng menu */
  on(document,"click",e=>{
   try{
    if(lpFired){lpFired=false;if(e.target.closest&&e.target.closest(".lmp-hf-i")){e.preventDefault();e.stopPropagation();return}}
    if(menuEl&&!menuEl.contains(e.target))closeMenu();
    const a=e.target&&e.target.closest&&e.target.closest(".lmp-hf-i");
    if(!a||!panel||!panel.contains(a)||e.target.closest(".lmp-hf-b"))return;
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const id=a.dataset.pid;
    const n=natives().find(x=>x.id===id);
    if(n){e.preventDefault();e.stopPropagation();n.a.click();setTimeout(()=>schedule(0),350)}
    /* không có thẻ gốc (chưa tải trong danh sách) → để trình duyệt mở liên kết bình thường */
   }catch(x){}
  },true);
  on(document,"keydown",e=>{if(e.key==="Escape")closeMenu()},true);
  on(window,"resize",closeMenu,{passive:true});
  on(window,"popstate",()=>schedule(120),{passive:true});

  /* ---------- theo dõi: chỉ <nav>, gộp nhịp, tạm dừng khi tab ẩn ---------- */
  function schedule(delay){
   if(stopped||tm)return;
   tm=setTimeout(()=>{tm=0;if(stopped||editing||document.hidden)return;
    /* chỉ vẽ lại khi danh sách thay đổi, khung bị mất, hoặc đang bật tìm kiếm */
    nav=getNav();
    if(!nav)return;
    let need=!panel||!panel.isConnected;
    if(!need){const s=signature(natives());need=s!==sig}
    if(need)render(true);
   },delay==null?250:delay);
  }
  function watch(){
   if(stopped)return;
   try{
    if(mo)mo.disconnect();
    if(!nav)return;
    if(!mo)mo=new MutationObserver(rs=>{
     for(const r of rs){
      const t=r.target;
      if(t&&t.nodeType===1&&t.closest&&t.closest("[data-lmp]"))continue;
      let own=false;
      if(r.type==="childList"){
       const all=[...r.addedNodes,...r.removedNodes];
       own=all.length>0&&all.every(n=>n.nodeType===1&&n.closest&&n.closest("[data-lmp]")||n.nodeType===1&&n.hasAttribute&&n.hasAttribute("data-lmp"));
      }
      if(own)continue;
      schedule();return;
     }
    });
    mo.observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:["class","href","aria-current"]});
   }catch(e){}
  }

  /* ---------- khởi động / dọn dẹp ---------- */
  const stop=()=>{
   stopped=true;
   try{if(mo)mo.disconnect()}catch(e){}
   clearTimeout(tm);clearTimeout(saveT);for(const t of timers)clearInterval(t);
   for(const f of offs.splice(0))try{f()}catch(e){}
   closeMenu();
   try{document.querySelectorAll("[data-lmp-fh],[data-lmp-fx]").forEach(e=>{e.removeAttribute("data-lmp-fh");e.removeAttribute("data-lmp-fx")})}catch(e){}
   try{document.querySelectorAll('[data-lmp="hf"],[data-lmp="hf-menu"],[data-lmp="hf-css"]').forEach(x=>x.remove())}catch(e){}
   try{if(window.__LMP_HF_STOP__===stop)delete window.__LMP_HF_STOP__}catch(e){}
  };
  window.__LMP_HF_STOP__=stop;
  /* khi bản script bị thay (STOP chính) thì cũng dọn module này */
  try{const prev=window.__LMP7_STOP__;if(typeof prev==="function"){window.__LMP7_STOP__=function(){try{stop()}catch(e){}return prev.apply(this,arguments)}}}catch(e){}

  const init=()=>{
   if(stopped||window.__LUNA_MIDNIGHT_POST__!=="7")return;
   st=load();
   /* nhịp kiểm tra thưa (1,5s): nav bị Angular dựng lại / khung bị gỡ thì gắn lại; không làm gì khi tab ẩn */
   timers.push(setInterval(()=>{
    if(stopped||document.hidden||editing)return;
    const n=getNav();
    if(n!==nav||!panel||!panel.isConnected){nav=n;if(n){render(true)}}
    else if(!mo)watch();
   },1500));
   schedule(600);
  };
  if(document.body)setTimeout(init,900);else document.addEventListener("DOMContentLoaded",()=>setTimeout(init,900),{once:true});
 }catch(e){}
})();
/* ===================== THƯ MỤC CHO LỊCH SỬ PHIÊN — END ===================== */

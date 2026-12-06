#!/usr/bin/env node
/* Sinh 2 BẢN CÀI TỰ CẬP NHẬT (đoạn script ngắn):
     celestial-post-auto.user.js     → chạy bản người dùng   (celestial-post-user.user.js)
     celestial-post-v3-auto.user.js  → chạy bản đầy đủ       (celestial-post-v3.user.js)
   Mỗi lần mở AI Studio, đoạn ngắn này:
     1. chạy ngay bản Celestial Post đã lưu trong kho của trình quản lý script (không chờ mạng);
     2. đọc vài KB đầu của file trên GitHub (dòng @version) để biết có bản mới không;
     3. có bản mới → tải 1 lần, kiểm tra đủ & đúng, lưu lại → hiện nút "tải lại trang để dùng";
     4. mất mạng / tải lỗi → vẫn chạy bản đã lưu. Lưu thêm bản trước đó để "quay về bản trước".
   Đổi LOADER_VER mỗi khi sửa file này (trình quản lý script sẽ tự cập nhật đoạn ngắn theo @updateURL).
   Chạy:  node tools/make-loader.js   (từ thư mục gốc của repo) */
"use strict";
const fs = require("fs");
const path = require("path");

const LOADER_VER = "1.0.0";
const ROOT = path.resolve(__dirname, "..");
const RAW = "https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/";

const BODY = String.raw`(function(){"use strict";
const FILE="__FILE__",URL_="https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/"+FILE,K="lmpAuto:"+FILE+":",LV="__LV__";
const GMo=typeof GM!=="undefined"&&GM?GM:null;
const fGet=typeof GM_getValue==="function"?GM_getValue:null,fSet=typeof GM_setValue==="function"?GM_setValue:null;
/* kho: GM_getValue (Tampermonkey, Violentmonkey, Stay) → GM.getValue (Userscripts trên iOS). Không có kho thì không lưu code (tải mỗi lần). */
async function get(k,d){try{if(fGet){const v=fGet(k,d);return v==null?d:v}}catch(e){}try{if(GMo&&GMo.getValue){const v=await GMo.getValue(k,d);return v==null?d:v}}catch(e){}return d}
async function set(k,v){try{if(fSet){fSet(k,v);return true}}catch(e){}try{if(GMo&&GMo.setValue){await GMo.setValue(k,v);return true}}catch(e){}return false}
function req(range){return new Promise((res,rej)=>{
 const u=URL_+"?t="+Date.now(),x=typeof GM_xmlhttpRequest==="function"?GM_xmlhttpRequest:GMo&&GMo.xmlHttpRequest?GMo.xmlHttpRequest:null;
 const hd=range?{Range:"bytes=0-4095","Cache-Control":"no-cache"}:{"Cache-Control":"no-cache"};
 const viaFetch=()=>fetch(u,{cache:"no-store",headers:range?{Range:hd.Range}:{}}).then(r=>r.ok?r.text().then(t=>res({s:r.status,t})):rej(new Error("HTTP "+r.status))).catch(()=>rej(new Error("không kết nối được GitHub")));
 if(!x){viaFetch();return}
 try{x({method:"GET",url:u,headers:hd,timeout:45000,
  onload:r=>r.status>=200&&r.status<300?res({s:r.status,t:String(r.responseText||"")}):rej(new Error("HTTP "+r.status)),
  onerror:()=>viaFetch(),ontimeout:()=>rej(new Error("tải quá lâu"))})}catch(e){viaFetch()}
})}
const verOf=t=>{const m=/^\/\/ @version\s+(\S+)/m.exec(String(t||"").slice(0,4096));return m?m[1]:""};
/* file đủ & đúng: có khối ==UserScript==, đúng số phiên bản ở cả dòng @version lẫn trong code, đủ dài (không bị cắt giữa chừng) */
const okCode=(c,v)=>typeof c==="string"&&c.length>400000&&!!v&&verOf(c)===v&&c.includes("==/UserScript==")&&c.includes('"'+v+'"')&&/\}\)\(\);?\s*$|\}\s*$/.test(c.slice(-400));
function note(text,act,ms){const show=()=>{try{
 const old=document.getElementById("lmp-auto-note");if(old)old.remove();
 const d=document.createElement("div");d.id="lmp-auto-note";d.setAttribute("data-lmp","");d.setAttribute("role","status");
 d.style.cssText="position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:2147483646;max-width:calc(100vw - 28px);padding:10px 16px;border-radius:999px;background:#24435c;color:#fff;font:600 13px/1.35 system-ui,-apple-system,sans-serif;box-shadow:0 8px 22px rgb(0 0 0 / .28);cursor:pointer;text-align:center";
 d.textContent=text;d.addEventListener("click",()=>{d.remove();if(act)act()});
 (document.body||document.documentElement).appendChild(d);setTimeout(()=>d.remove(),ms||16000)}catch(e){}};
 document.body?show():document.addEventListener("DOMContentLoaded",show,{once:true})}
let meta={},code="",ran=false,busy=null;
const saveMeta=()=>set(K+"meta",JSON.stringify(meta));
function run(c,v){
 if(ran)return true;
 let f;
 try{f=new Function("GM_getValue","GM_setValue","GM_deleteValue","GM_addStyle","GM_xmlhttpRequest","GM","GM_notification","GM_info","__LMP_AUTO",c+"\n//# sourceURL=celestial-post-auto-"+v+".js")}
 catch(e){
  if(e instanceof SyntaxError){meta.bad=v;saveMeta();return false}
  /* trình quản lý chạy script trong khung của trang → trang chặn chạy code tải về (CSP) */
  meta.noeval=true;saveMeta();
  note("Trình quản lý script này không cho tự cập nhật. Chạm để mở trang cài bản thường của Celestial Post.",()=>{location.href=URL_},60000);
  return false}
 ran=true;
 try{f(fGet||undefined,fSet||undefined,typeof GM_deleteValue==="function"?GM_deleteValue:undefined,typeof GM_addStyle==="function"?GM_addStyle:undefined,typeof GM_xmlhttpRequest==="function"?GM_xmlhttpRequest:undefined,GMo||undefined,typeof GM_notification==="function"?GM_notification:undefined,typeof GM_info!=="undefined"?GM_info:undefined,API)}
 catch(e){try{console.error("[Celestial Post]",e)}catch(x){}}
 return true;
}
/* kiểm tra + tải bản mới. force: bỏ qua bản đang bị "quay về bản trước" chặn */
function check(force){if(busy)return busy;busy=(async()=>{try{
 const head=await req(true),rv=verOf(head.t);if(!rv)throw new Error("không đọc được số phiên bản");
 meta.at=Date.now();meta.remote=rv;
 if(force&&meta.skip===rv)meta.skip="";
 if(code&&rv===meta.v){await saveMeta();return "Đang dùng bản mới nhất ("+rv+")."}
 if(code&&rv===meta.skip){await saveMeta();return "Bản "+rv+" đang bị bỏ qua (bạn đã quay về bản trước)."}
 if(rv===meta.bad&&code){await saveMeta();return "Bản "+rv+" bị lỗi khi tải, sẽ thử lại khi có bản sau."}
 const full=head.s===200&&head.t.length>400000?head.t:(await req(false)).t,fv=verOf(full);
 if(!okCode(full,fv))throw new Error("file tải về chưa đầy đủ");
 if(code&&meta.v&&meta.v!==fv){await set(K+"prev",code);meta.prev=meta.v}
 const stored=await set(K+"code",full);meta.v=fv;meta.stored=stored;await saveMeta();
 if(!ran){code=full;run(full,fv);return "Đã cài bản "+fv+"."}
 code=full;
 note("Celestial Post "+fv+" đã tải xong · chạm để tải lại trang và dùng bản mới",()=>location.reload());
 return "Đã tải bản "+fv+" — tải lại trang để dùng."
}catch(e){
 if(!ran)note("Chưa tải được Celestial Post ("+(e&&e.message||e)+"). Chạm để thử lại.",()=>location.reload(),60000);
 throw e}finally{busy=null}})();return busy}
async function rollback(){
 const pv=await get(K+"prev","");if(!pv||!meta.prev||!okCode(pv,meta.prev))return false;
 const cur=code,cv=meta.v;
 await set(K+"code",pv);await set(K+"prev",cur);
 meta.skip=cv;meta.v=meta.prev;meta.prev=cv;await saveMeta();
 location.reload();return true}
const API=Object.freeze({loader:LV,file:FILE,
 info:()=>({ver:meta.v||"",prev:meta.prev||"",remote:meta.remote||"",skip:meta.skip||"",at:meta.at||0,stored:meta.stored!==false}),
 check:()=>check(true),rollback});
(async()=>{
 try{meta=JSON.parse(await get(K+"meta","{}"))||{}}catch(e){meta={}}
 if(meta.noeval){note("Trình quản lý script này không cho tự cập nhật. Chạm để mở trang cài bản thường của Celestial Post.",()=>{location.href=URL_},60000);return}
 code=await get(K+"code","");
 if(code&&okCode(code,meta.v))run(code,meta.v);else code="";
 check(false).catch(()=>{});
})();
})();
`;

const HEAD = (name, desc, file, self) => `// ==UserScript==
// @name         ${name}
// @namespace    https://aistudio.google.com/
// @version      ${LOADER_VER}
// @author       Tn Panh
// @description  ${desc}
// @match        https://aistudio.google.com/*
// @run-at       document-start
// @noframes
// @updateURL    ${RAW + self}
// @downloadURL  ${RAW + self}
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_notification
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.xmlHttpRequest
// @connect      raw.githubusercontent.com
// @connect      docs.google.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      gstatic.com
// @connect      *
// ==/UserScript==
`;

const OUTS = [
  ["celestial-post-auto.user.js", "celestial-post-user.user.js", "Celestial Post (tự cập nhật)",
   "Bản cài tự cập nhật của Celestial Post: mỗi lần mở AI Studio tự kiểm tra và tải bản mới nhất, không cần bấm cập nhật. Chỉ cài 1 bản Celestial Post."],
  ["celestial-post-v3-auto.user.js", "celestial-post-v3.user.js", "Celestial Post · bản đầy đủ (tự cập nhật)",
   "Bản cài tự cập nhật của Celestial Post (bản đầy đủ): mỗi lần mở AI Studio tự kiểm tra và tải bản mới nhất. Chỉ cài 1 bản Celestial Post."],
];
for (const [self, file, name, desc] of OUTS) {
  const body = BODY.replace("__FILE__", file).replace("__LV__", LOADER_VER);
  new Function(body); /* kiểm tra cú pháp */
  fs.writeFileSync(path.join(ROOT, self), HEAD(name, desc, file, self) + body, "utf8");
  console.log("Đã tạo " + self + " → " + file + " · loader " + LOADER_VER);
}

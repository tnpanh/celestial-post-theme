#!/usr/bin/env node
/* Dựng lại toàn bộ bản phát hành từ nguồn:
   1) chèn tools/v3119.addon.js vào "Ver 3 (final)" (giữa hai dấu START/END của v3.119)
   2) thu nhỏ (esbuild) → celestial-post-v3.user.js (bản đầy đủ)
   3) bản người dùng: LITE=true + updateURL/downloadURL trỏ về celestial-post-user.user.js → thu nhỏ → celestial-post-user.user.js
      ("Ver 3 (user)" giữ bản chưa thu nhỏ để đọc / gửi tay, như trước)
   Cần: npm i esbuild (một lần, ở bất kỳ thư mục nào; đặt biến ESBUILD=đường dẫn nếu không nằm trong node_modules gần đây). Chạy: node tools/build-all.js */
"use strict";
const fs=require("fs"),path=require("path");
const ROOT=path.resolve(__dirname,"..");
let esb;try{esb=require(process.env.ESBUILD||"esbuild")}catch(e){console.error("Thiếu esbuild: npm i esbuild (hoặc đặt ESBUILD=đường-dẫn)");process.exit(1)}
const SRC=path.join(ROOT,"Ver 3 (final)"),ADD=path.join(__dirname,"v3119.addon.js");
const S0="/* ===================== v3.119 · THANH HẢO CẢM",E0="v3.119 — END ===================== */";
let s=fs.readFileSync(SRC,"utf8").replace(/^﻿/,"");
const add=fs.readFileSync(ADD,"utf8").replace(/\s+$/,"");
{const a=s.indexOf(S0),b=s.indexOf(E0);if(a<0||b<a)throw new Error("Không thấy vùng START/END của v3.119 trong nguồn (cần có dấu START/END trong nguồn)");
 if(s.indexOf(S0,a+1)>=0&&s.indexOf(S0,a+1)<b)throw new Error("Vùng v3.119 có nhiều dấu START");
 s=s.slice(0,a)+add+s.slice(b+E0.length)}
{const hv=(s.match(/^\/\/ @version\s+(\S+)/m)||[])[1],cv=(s.match(/^const __VER="([^"]+)";$/m)||[])[1];if(!hv||hv!==cv)throw new Error("@version ("+hv+") khác __VER ("+cv+")")}
fs.writeFileSync(SRC,s);
function swap(t,re,to,what){const n=(t.match(new RegExp(re.source,"gm"))||[]).length;if(n!==1)throw new Error("Không đúng 1 chỗ cho "+what+" ("+n+")");return t.replace(re,()=>to)}
function mini(t){
 new Function(t); /* kiểm tra cú pháp bản gốc */
 const i=t.indexOf("==/UserScript==")+"==/UserScript==".length,head=t.slice(0,i),body=t.slice(i);
 const r=esb.transformSync(body,{minify:true,target:"es2019",legalComments:"none"});
 new Function(r.code);
 return head+"\n"+r.code;
}
const full=mini(s);
fs.writeFileSync(path.join(ROOT,"celestial-post-v3.user.js"),full);
const RAW="https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/celestial-post-user.user.js";
let u=s;
u=swap(u,/^const LITE=false;$/m,"const LITE=true;","LITE");
u=swap(u,/^\/\/ @updateURL .*$/m,"// @updateURL    "+RAW,"@updateURL");
u=swap(u,/^\/\/ @downloadURL .*$/m,"// @downloadURL  "+RAW,"@downloadURL");
fs.writeFileSync(path.join(ROOT,"Ver 3 (user)"),u);
fs.writeFileSync(path.join(ROOT,"celestial-post-user.user.js"),mini(u));
const ver=(s.match(/^\/\/ @version\s+(\S+)/m)||[])[1];
console.log("OK v"+ver+" · final "+(s.length/1048576).toFixed(2)+" MB · v3 "+(full.length/1048576).toFixed(2)+" MB");

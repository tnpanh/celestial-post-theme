#!/usr/bin/env node
/* Sinh 2 bản NÉN từ file gốc "Ver 3 (final)" (đã gồm module thư mục lịch sử):
     celestial-post-v3.user.js    — bản đầy đủ (LITE=false)
     celestial-post-user.user.js  — bản người dùng (LITE=true, @updateURL/@downloadURL trỏ về chính nó)
     "Ver 3 (user)"               — bản người dùng KHÔNG nén (để đọc / gửi tay)
   Cần esbuild:  npm i esbuild   (hoặc đặt ESBUILD_PATH=/đường/dẫn/tới/esbuild)
   Chạy:  node tools/build-min.js   (từ thư mục gốc của repo) */
"use strict";
const fs = require("fs"), path = require("path");
let esbuild;
try { esbuild = require("esbuild"); } catch (e) { esbuild = require(process.env.ESBUILD_PATH || "esbuild"); }
const ROOT = path.resolve(__dirname, "..");
const SRC = fs.readFileSync(path.join(ROOT, "Ver 3 (final)"), "utf8").replace(/^﻿/, "");
const RAW = "https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/";

function one(re, to, s, what) {
  const n = (s.match(new RegExp(re.source, "gm")) || []).length;
  if (n !== 1) throw new Error("Không thấy đúng 1 chỗ cho " + what + " (thấy " + n + ")");
  return s.replace(new RegExp(re.source, "m"), to);
}
{
  const hv = (SRC.match(/^\/\/ @version\s+(\S+)/m) || [])[1], cv = (SRC.match(/^const __VER="([^"]+)";$/m) || [])[1];
  if (!hv || hv !== cv) throw new Error("@version (" + hv + ") khác __VER (" + cv + ")");
}
function minify(src, lite) {
  const m = /^\/\/ ==UserScript==[\s\S]*?^\/\/ ==\/UserScript==\s*$/m.exec(src);
  if (!m) throw new Error("Không thấy khối header userscript");
  const header = m[0];
  let body = src.slice(m.index + m[0].length);
  if (lite) body = one(/^const LITE=true;$/, "", body, "khai báo LITE"); /* LITE thành hằng số → bỏ nhánh chết */
  let out = esbuild.transformSync(body, { minify: true, target: "es2020", define: lite ? { LITE: "true" } : undefined, charset: "utf8", legalComments: "none" }).code;
  new Function(out); /* kiểm tra cú pháp */
  const slim = require("./css-slim.js")(out); new Function(slim); console.log("CSS:", JSON.stringify(require("./css-slim.js").stats));
  return header + "\n" + slim.replace(/^\s+/, "") + (out.endsWith("\n") ? "" : "\n");
}
/* bản người dùng */
let u = one(/^const LITE=false;$/, "const LITE=true;", SRC, "cờ LITE");
u = one(/^\/\/ @updateURL .*$/, "// @updateURL    " + RAW + "celestial-post-user.user.js", u, "@updateURL");
u = one(/^\/\/ @downloadURL .*$/, "// @downloadURL  " + RAW + "celestial-post-user.user.js", u, "@downloadURL");
new Function(u);
fs.writeFileSync(path.join(ROOT, "Ver 3 (user)"), u, "utf8");
fs.writeFileSync(path.join(ROOT, "celestial-post-user.user.js"), minify(u, true), "utf8");
/* bản đầy đủ */
fs.writeFileSync(path.join(ROOT, "celestial-post-v3.user.js"), minify(SRC), "utf8");
const ver = (SRC.match(/^\/\/ @version\s+(\S+)/m) || [])[1];
for (const f of ["celestial-post-user.user.js", "celestial-post-v3.user.js", "Ver 3 (user)"])
  console.log(f.padEnd(30), (fs.statSync(path.join(ROOT, f)).size / 1024 / 1024).toFixed(2) + " MB");
console.log("v" + ver);

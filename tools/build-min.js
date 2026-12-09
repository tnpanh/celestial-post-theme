#!/usr/bin/env node
/* v3.119 · Đóng gói cả hai bản cài đặt từ file gốc "Ver 3 (final)":
     1) chạy tools/build-user.js  → "Ver 3 (user)" + celestial-post-user.user.js (bản người dùng, LITE)
     2) nén (esbuild --minify --charset=utf8) phần mã bên dưới khối ==UserScript==, giữ nguyên khối đầu:
          "Ver 3 (final)" → celestial-post-v3.user.js      (bản đầy đủ)
          "Ver 3 (user)"  → celestial-post-user.user.js    (bản người dùng)
   Cần esbuild:  npm i -D esbuild   (hoặc đặt NODE_PATH tới thư mục node_modules có esbuild)
   Chạy:  node tools/build-min.js   (từ thư mục gốc của repo) */
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const esbuild = require("esbuild");

const ROOT = path.resolve(__dirname, "..");
execFileSync(process.execPath, [path.join(__dirname, "build-user.js")], { stdio: "inherit" });

function pack(srcName, outName) {
  const src = fs.readFileSync(path.join(ROOT, srcName), "utf8").replace(/^﻿/, "");
  const END = "// ==/UserScript==";
  const i = src.indexOf(END);
  if (i < 0) throw new Error(srcName + ": không thấy khối ==UserScript==");
  const head = src.slice(0, i + END.length);
  const body = src.slice(i + END.length);
  const out = esbuild.transformSync(body, { minify: true, charset: "utf8", legalComments: "none" }).code.trimEnd();
  const all = head + "\n" + out;
  new Function(all); /* kiểm tra cú pháp trước khi ghi */
  fs.writeFileSync(path.join(ROOT, outName), all, "utf8");
  const ver = (head.match(/^\/\/ @version\s+(\S+)/m) || [])[1];
  console.log("Đã nén " + srcName + " → " + outName + " · v" + ver + " · " + (all.length / 1024 / 1024).toFixed(2) + " MB");
}
pack("Ver 3 (final)", "celestial-post-v3.user.js");
pack("Ver 3 (user)", "celestial-post-user.user.js");

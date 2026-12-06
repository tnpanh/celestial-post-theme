#!/usr/bin/env node
/* Sinh BẢN NGƯỜI DÙNG từ file gốc "Ver 3 (final)".
   - bật cờ LITE (bảng Giao diện chỉ giữ phần chỉnh cơ bản)
   - đổi @updateURL / @downloadURL trỏ về chính file bản người dùng, để người dùng không bị cập nhật sang bản đầy đủ
   Ghi ra 2 file giống hệt nhau:
     "Ver 3 (user)"                 — bản để xem / gửi tay (cùng kiểu tên với "Ver 3 (final)")
     celestial-post-user.user.js    — bản cài đặt (link .user.js để Tampermonkey tự mở trang cài và tự cập nhật)
   Chạy:  node tools/build-user.js            (từ thư mục gốc của repo) */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "Ver 3 (final)");
const OUT_NAME = "celestial-post-user.user.js";
const OUT = path.join(ROOT, OUT_NAME);
const RAW = "https://raw.githubusercontent.com/tnpanh/celestial-post-theme/main/" + OUT_NAME;

let s = fs.readFileSync(SRC, "utf8").replace(/^﻿/, "");

function swap(re, to, what) {
  const n = (s.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g")) || []).length;
  if (n !== 1) throw new Error("Không tìm thấy đúng 1 chỗ cho " + what + " (thấy " + n + ")");
  s = s.replace(re, to);
}

{
  /* số phiên bản trong code (__VER) phải trùng dòng @version, để Studio luôn hiện đúng bản đang chạy */
  const hv = (s.match(/^\/\/ @version\s+(\S+)/m) || [])[1], cv = (s.match(/^const __VER="([^"]+)";$/m) || [])[1];
  if (!hv || hv !== cv) throw new Error("@version (" + hv + ") khác __VER trong code (" + cv + ") — sửa cho trùng rồi chạy lại");
}
swap(/^const LITE=false;$/m, "const LITE=true;", "cờ LITE");
swap(/^\/\/ @updateURL .*$/m, "// @updateURL    " + RAW, "@updateURL");
swap(/^\/\/ @downloadURL .*$/m, "// @downloadURL  " + RAW, "@downloadURL");

/* kiểm tra cú pháp trước khi ghi */
new Function(s);

fs.writeFileSync(OUT, s, "utf8");
fs.writeFileSync(path.join(ROOT, "Ver 3 (user)"), s, "utf8");
const ver = (s.match(/^\/\/ @version\s+(\S+)/m) || [])[1];
console.log("Đã tạo \"Ver 3 (user)\" và " + OUT_NAME + " · v" + ver + " · " + (s.length / 1024 / 1024).toFixed(2) + " MB");

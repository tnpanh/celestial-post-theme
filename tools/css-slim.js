/* Thu gọn CSS nằm trong template literal của bản đã nén (esbuild không đụng tới CSS trong chuỗi).
   Chỉ bỏ chú thích + khoảng trắng thừa; không đổi giá trị. Cần acorn (ACORN_PATH hoặc `npm i acorn`). */
"use strict";
let acorn; try { acorn = require("acorn"); } catch (e) { acorn = require(process.env.ACORN_PATH || "acorn"); }
function slim(raw, first, last) {
  let o = "", i = 0, depth = 0; const n = raw.length;
  /* đoạn giữa (sau ${…}) phải giữ dấu cách đầu: "${P} .a" khác "${P}.a" */
  const pushSpace = () => { if ((o || !first) && o[o.length - 1] !== " ") o += " "; };
  while (i < n) {
    const c = raw[i];
    if (c === "\\") { o += c + (raw[i + 1] || ""); i += 2; continue; }
    if (c === "/" && raw[i + 1] === "*") { const e = raw.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; pushSpace(); continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && raw[j] !== c) j += raw[j] === "\\" ? 2 : 1; o += raw.slice(i, j + 1); i = j + 1; continue; }
    if (c === " " || c === "\n" || c === "\t" || c === "\r") { while (i < n && /\s/.test(raw[i])) i++; pushSpace(); continue; }
    if (c === "(") depth++; else if (c === ")") depth--;
    if ("{};,".includes(c) || (c === ">" && depth === 0)) { if (o.endsWith(" ")) o = o.slice(0, -1); o += c; i++; while (i < n && /\s/.test(raw[i])) i++; continue; }
    if (c === ":") { o += c; i++; while (i < n && /\s/.test(raw[i])) i++; continue; }
    o += c; i++;
  }
  o = o.replace(/;}/g, "}");
  if (first) o = o.replace(/^ /, ""); if (last) o = o.replace(/ $/, "");
  return o;
}
const looksCss = t => {
  const s = t.replace(/\/\*[\s\S]*?\*\//g, "");
  if (s.length < 200 || !/\{[^{}]*:[^{}]*[;}]/.test(s)) return false;
  let d = 0; for (const ch of s) { if (ch === "{") d++; else if (ch === "}") if (--d < 0) return false; }
  if (d) return false;
  if (/function\s*\(|=>|\breturn\b|\bconst\s|\bvar\s|\blet\s/.test(s)) return false;
  /* mọi phần trước "{" phải giống bộ chọn */
  for (const m of s.matchAll(/(^|[};])([^{};]*)\{/g)) if (/[^\x00-\x7f]|\b[a-z]{4,}\s+[a-z]{4,}\s+[a-z]{4,}/i.test(m[2]) && !/^\s*@/.test(m[2])) return false;
  return true;
};
module.exports = function (code) {
  const ast = acorn.parse(code, { ecmaVersion: "latest", sourceType: "script", allowReturnOutsideFunction: true, allowHashBang: true });
  const edits = []; let hit = 0, skipped = 0;
  (function walk(n) {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "TemplateLiteral") {
      const all = n.quasis.map(q => q.value.raw).join("\u0001");
      if (looksCss(all.replace(/\u0001/g, "0"))) {
        n.quasis.forEach((q, k) => edits.push([q.start, q.end, slim(code.slice(q.start, q.end), k === 0, k === n.quasis.length - 1)]));
        hit++;
      } else if (all.length > 400) skipped++;
    }
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === "string") walk(v); }
  })(ast);
  edits.sort((a, b) => b[0] - a[0]);
  let out = code; for (const [s, e, t] of edits) out = out.slice(0, s) + t + out.slice(e);
  module.exports.stats = { css: hit, skippedBig: skipped, saved: code.length - out.length };
  return out;
};

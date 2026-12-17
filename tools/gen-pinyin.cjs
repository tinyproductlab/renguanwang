// 生成 pinyin.js：与 sites.js 同序对齐的拼音/拉丁检索词数组（源数据 functions/_db.js 的 NAMES latin）
// 扩站/补录改了 sites.js 后必须重跑：node tools/gen-pinyin.cjs
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
let s = fs.readFileSync(path.join(root, "sites.js"), "utf8").trimEnd().replace(/;$/, "");
const SITES = eval(s.replace(/^const SITES\s*=\s*/, ""));
const db = fs.readFileSync(path.join(root, "functions/_db.js"), "utf8");
const NAMES = eval(db.split("\n").find(l => l.startsWith("export const NAMES")).replace("export const NAMES = ", "").replace(/;$/, ""));
if (NAMES.length !== SITES.length) { console.error("NAMES/SITES 数量不一致", NAMES.length, SITES.length); process.exit(1); }
const arr = NAMES.map((x, i) => {
  if (x[0] !== SITES[i].name) { console.error("顺序错位", i, x[0], SITES[i].name); process.exit(1); }
  const latin = (x[2] || "").trim();
  return latin && latin !== SITES[i].name.toLowerCase() ? latin : "";
});
const out = "// 拼音/拉丁检索词，与 sites.js 同序对齐；由 tools/gen-pinyin.cjs 生成，勿手改\nconst PINYIN = " + JSON.stringify(arr) + ";\n";
fs.writeFileSync(path.join(root, "pinyin.js"), out);
console.log("pinyin.js entries:", arr.filter(Boolean).length, "/", arr.length, "bytes:", out.length);

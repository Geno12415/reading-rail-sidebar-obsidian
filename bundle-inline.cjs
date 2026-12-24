#!/usr/bin/env node
/* 把 locales.js / i18n.js / sponsor.js 内联进 main.js。
 *
 * 为什么需要这一步：Obsidian 注入的 require 只认 obsidian / @codemirror /
 * @lezer 和 Electron 的 window.require，不解析插件目录的相对路径，
 * 所以 main.js 必须是自包含的单个文件。
 *
 * 用法：
 *   node bundle-inline.cjs          # 重写 main.js 的内联区
 *   node bundle-inline.cjs --check   # 只检查是否同步，不同步则退出码 1
 */
"use strict";

const fs = require("fs");
const path = require("path");

const root = __dirname;
const mainPath = path.join(root, "main.js");
const SOURCES = ["locales.js", "i18n.js", "sponsor.js"];

const START = "/* ============================================================\n   【内联模块 · 自动生成，请勿手改这一段】";
const END = "/* ======================== 内联模块结束 ======================== */";

const HEADER = `/* ============================================================
   【内联模块 · 自动生成，请勿手改这一段】
   ------------------------------------------------------------
   以下三段来自仓库里的 locales.js / i18n.js / sponsor.js，
   由打包脚本 bundle-inline.cjs 拼接到此。

   为什么不写 require("./locales")：
   Obsidian 注入的 require 是白名单函数，只认 obsidian / @codemirror /
   @lezer 与 Electron 的 window.require，**不解析插件的相对路径** ——
   require("./x") 会返回 undefined，插件直接加载失败。

   改动流程：改源文件 → node bundle-inline.cjs → 提交
   ============================================================ */`;

function readSource(name) {
  return fs
    .readFileSync(path.join(root, name), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/^[ \t]*"use strict";[ \t]*\n/m, "")
    .replace(/^[ \t]*const \{ LOCALES \} = require\("\.\/locales"\);[ \t]*\n/m, "")
    .replace(/^[ \t]*module\.exports = \{ LOCALES: buildLocales\(\) \};[ \t]*\n/m, "const LOCALES = buildLocales();\n")
    .replace(/^[ \t]*module\.exports = \{[^}]*\};[ \t]*\n/m, "")
    .replace(/\s+$/, "");
}

function build() {
  const parts = SOURCES.map(
    (name) => `/* ---------- 来自 ${name} ---------- */\n` + readSource(name)
  );
  return [HEADER, ...parts, END].join("\n\n");
}

function main() {
  const check = process.argv.includes("--check");
  const main = fs.readFileSync(mainPath, "utf8").replace(/\r\n/g, "\n");
  const start = main.indexOf(START);
  const end = main.indexOf(END);
  if (start < 0 || end < 0) {
    console.error("找不到内联区标记，未改动 main.js");
    process.exit(2);
  }
  const before = main.slice(0, start);
  const after = main.slice(end + END.length);
  const next = before + build() + after;

  if (check) {
    if (next === main) {
      console.log("内联区与源文件一致");
      return;
    }
    console.error("内联区与源文件不一致，请运行 node bundle-inline.cjs");
    process.exit(1);
  }
  if (next === main) {
    console.log("内联区已是最新，未写入");
    return;
  }
  fs.writeFileSync(mainPath, next, "utf8");
  console.log("已更新 main.js 的内联区");
}

main();

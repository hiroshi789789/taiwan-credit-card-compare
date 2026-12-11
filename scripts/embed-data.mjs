#!/usr/bin/env node
/**
 * embed-data.mjs — 把 data/cards-data.json 重新注入 index.html 的 DATA 區塊。
 *
 * 用法（在 repo 根目錄執行）：
 *   node scripts/embed-data.mjs
 *
 * 流程：
 *   1. 讀取 data/cards-data.json（categories 分類定義 + records 卡片紀錄）
 *   2. 依 category_tags 把紀錄分組，組出頁面使用的 DATA 物件
 *   3. 取代 index.html 中以 `var DATA=` 開頭的那一行
 *
 * 更新卡片資料時，先編輯 data/cards-data.json，再執行本腳本即可。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = join(root, 'data', 'cards-data.json');
const htmlPath = join(root, 'index.html');

const dataset = JSON.parse(readFileSync(dataPath, 'utf8'));
const { categories, records } = dataset;

if (!categories || !Array.isArray(records)) {
  console.error('data/cards-data.json 格式錯誤：需要 categories 物件與 records 陣列');
  process.exit(1);
}

function toItem(record) {
  const item = {
    card: record.card,
    issuer: record.issuer,
    rate: record.rate,
    cap: record.cap,
    conditions: record.conditions,
    fee: record.annual_fee,
    signup: record.signup_offer,
    deadline: record.deadline,
    url: record.official_source ?? '',
    nocap: record.nocap ?? 0,
  };
  if (record.trending) {
    item.trending = 1;
    item.buzz = record.buzz_note ?? '';
  }
  return item;
}

const DATA = {};
let total = 0;
for (const [key, meta] of Object.entries(categories)) {
  const items = records
    .filter((r) => Array.isArray(r.category_tags) && r.category_tags.includes(key))
    .map(toItem);
  DATA[key] = { label: meta.label, intro: meta.intro ?? '', items };
  total += items.length;
}

const html = readFileSync(htmlPath, 'utf8');
const linePattern = /^var DATA=.*$/m;
if (!linePattern.test(html)) {
  console.error('index.html 中找不到 `var DATA=` 區塊，注入失敗');
  process.exit(1);
}

const next = html.replace(linePattern, `var DATA=${JSON.stringify(DATA)};`);
writeFileSync(htmlPath, next, 'utf8');
console.log(`已注入 ${total} 筆卡片資料（${Object.keys(DATA).length} 個分類）到 index.html`);

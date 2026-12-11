#!/usr/bin/env node
/**
 * embed-data.mjs — 把 data/cards-data-1.json + data/cards-data-2.json
 * 合併後重新注入 index.html（以 deflate 壓縮 + base64 儲存，頁面載入時解壓）。
 *
 * 用法（在 repo 根目錄執行）：
 *   node scripts/embed-data.mjs
 *
 * 流程：
 *   1. 讀取 data/cards-data-1.json（categories 分類定義 + 前半 records）
 *      與 data/cards-data-2.json（後半 records），合併 records
 *   2. 依 category_tags 把紀錄分組，組出頁面使用的 DATA 物件
 *   3. 以 zlib deflate 壓縮並 base64 編碼，取代 index.html 中
 *      以 `var DATA_B64=` 開頭的那一行
 *
 * 更新卡片資料時，編輯兩個 data 檔（records 可任意分配，
 * 但 categories 只放在 cards-data-1.json），再執行本腳本即可。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = join(root, 'index.html');

const part1 = JSON.parse(readFileSync(join(root, 'data', 'cards-data-1.json'), 'utf8'));
const part2 = JSON.parse(readFileSync(join(root, 'data', 'cards-data-2.json'), 'utf8'));
const categories = part1.categories;
const records = [...(part1.records ?? []), ...(part2.records ?? [])];

if (!categories || records.length === 0) {
  console.error('data 檔格式錯誤：cards-data-1.json 需要 categories 物件與 records 陣列');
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

const b64 = deflateSync(Buffer.from(JSON.stringify(DATA), 'utf8'), { level: 9 }).toString('base64');

const html = readFileSync(htmlPath, 'utf8');
const linePattern = /^var DATA_B64=.*$/m;
if (!linePattern.test(html)) {
  console.error('index.html 中找不到 `var DATA_B64=` 區塊，注入失敗');
  process.exit(1);
}

const next = html.replace(linePattern, `var DATA_B64='${b64}';`);
writeFileSync(htmlPath, next, 'utf8');
console.log(`已注入 ${total} 筆卡片資料（${Object.keys(DATA).length} 個分類）到 index.html`);

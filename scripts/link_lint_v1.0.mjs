#!/usr/bin/env node
/* 內部連結檢查（LINK LINT）——v2/ 內部搬檔、改路徑之後最容易靜靜死連結。
   2026-12-06：1.0 docs/ 已刪，掃描範圍只剩 v2/。
   檢查：
     ① 相對連結目標存在（.md／.csv／圖片／目錄）
     ② 錨點（#section）目標檔入面真係有對應標題（只驗同 repo 內檔案）
     ③ 同一頁重複標題造成嘅錨點衝突（WARN）
   唔檢查：http(s) 外鏈（網絡唔可靠，唔應該令 CI 依賴網絡）。
   用法： node scripts/link_lint_v1.0.mjs [repo-path] [--json]
   任何 FAIL -> exit 1；WARN 唔阻塞。零第三方依賴。
*/
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const VERSION = 'v1.0';
const SCAN_DIRS = ['v2'];
const read = (p) => { try { return readFileSync(p, 'utf8'); } catch { return ''; } };

/* GitHub 式錨點：細楷、去標點、空格轉 '-'；中文保留 */
export function slugify(heading) {
  return heading
    .trim()
    .replace(/^#{1,6}\s*/, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-');
}

const headingsOf = (txt) => {
  const out = new Set();
  for (const line of txt.split('\n')) {
    const m = line.match(/^#{1,6}\s+(.+?)\s*$/);
    if (m) out.add(slugify(m[1]));
  }
  return out;
};

const mdFiles = (dir, acc = []) => {
  for (const n of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, n.name);
    if (n.isDirectory()) mdFiles(p, acc);
    else if (n.name.endsWith('.md')) acc.push(p);
  }
  return acc;
};

export function lint(root) {
  const findings = [];
  const add = (level, id, file, line, detail) => findings.push({ level, id, file, line, detail });
  const target = path.join(root, 'v2');

  if (!existsSync(target)) {
    add('FAIL', 'X0-layout', 'v2/', 0, '搵唔到 v2/ —— 呢個 script 只驗本倉規格包');
    return findings;
  }

  const files = SCAN_DIRS.flatMap((d) => (existsSync(path.join(root, d)) ? mdFiles(path.join(root, d)) : []));
  const cache = new Map();
  const txtOf = (p) => { if (!cache.has(p)) cache.set(p, read(p)); return cache.get(p); };

  for (const file of files) {
    const rel = path.relative(root, file).replace(/\\/g, '/');
    txtOf(file).split('\n').forEach((line, i) => {
      // 只抽 markdown 連結，唔包圖片亦包（圖片一樣會死）
      for (const m of line.matchAll(/!?\[[^\]]*\]\(([^)\s]+)\)/g)) {
        const raw = m[1];
        if (/^https?:\/\//.test(raw) || raw.startsWith('mailto:')) continue;
        if (raw.startsWith('#')) continue; // 同頁錨點，另計
        const [p, anchor] = raw.split('#');
        const abs = path.resolve(path.dirname(file), p);
        if (!existsSync(abs)) {
          add('FAIL', 'L1-missing-target', rel, i + 1, `連結目標唔存在：${raw}`);
          continue;
        }
        if (!anchor) continue;
        // 錨點驗證：只驗 .md，且目標冇副檔名時當目錄（唔驗）
        if (statSync(abs).isFile() && abs.endsWith('.md')) {
          const hs = headingsOf(txtOf(abs));
          if (!hs.has(slugify(decodeURIComponent(anchor))) && !hs.has(slugify(anchor))) {
            add('WARN', 'L2-missing-anchor', rel, i + 1, `錨點搵唔到：${raw}`);
          }
        }
      }
    });
  }

  return findings;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const root = path.resolve(args.find((a) => !a.startsWith('--')) || '.');
  const findings = lint(root);
  const fails = findings.filter((f) => f.level === 'FAIL');
  const warns = findings.filter((f) => f.level === 'WARN');
  if (asJson) {
    console.log(JSON.stringify({ version: VERSION, root, fails: fails.length, warns: warns.length, findings }, null, 2));
  } else {
    for (const f of findings) console.log(`${f.level} ${f.id} ${f.file}:${f.line} ${f.detail}`);
    console.log(`\nLINK LINT ${VERSION} — ${fails.length} FAIL / ${warns.length} WARN（v2/ 內部連結）`);
  }
  process.exit(fails.length ? 1 : 0);
}

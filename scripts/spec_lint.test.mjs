// ✅ v2 規格一致性檢查（SPEC LINT）守護測試（檢討報告 E）
// 跑：node --test scripts/spec_lint.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lint } from './spec_lint.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fails = (r) => r.filter((f) => f.level === 'FAIL');
const has = (r, id) => r.some((f) => f.id === id);

const SPEC_MD = `# SCOPE — 權限對照表
## scope 對照表
| 領域 | Scope | 意思 |
|---|---|---|
| 平台 | \`apps:read\` | 睇目錄 |
| BOOK | \`book:<branch>:read\`／\`book:<branch>:write\` | 紀錄冊 |
| 工具 | \`tool:<slug>:read\`／\`tool:<slug>:write\` | 個別工具 |
## 5. Agent 開工前自檢
- [ ] ok
`;
const CATALOG_MD = `# CATALOG — 編號與合併
## 2. 段位
| 001–009 | 童軍技能 | 繩結 | 001 航空圖鑑、002 繩結 |
## 4. L3
- **已定（3 個）**：TOOL-001/002/003
`;
const sections = (extra = '') =>
  Array.from({ length: 14 }, (_, i) => `## ${i + 1}. 節${i + 1}`).join('\n') + '\n' + extra;
const appMd = (over = {}) => `---
id: ${over.id ?? 'TOOL-002'}
slug: ${over.slug ?? 'knotmaster'}
name_zh: ${over.name_zh ?? '繩結大師'}
building: ${over.building ?? 'store'}
furniture: ${over.furniture ?? 'shelf'}
configs: ${over.configs ?? '[]'}
scopes: ${over.scopes ?? '[tool:knot:read]'}
---
${sections()}
`;

function withRepo(apps, specMd = SPEC_MD, fn) {
  const dir = mkdtempSync(path.join(tmpdir(), 'spec-lint-'));
  try {
    mkdirSync(path.join(dir, 'v2', 'apps'), { recursive: true });
    writeFileSync(path.join(dir, 'CHANGELOG.md'), '# CHANGELOG\n\n| 版本 | 日期 | 改乜 |\n|---|---|---|\n| **1.0** | 2026-12-06 | 初版 |\n');
    writeFileSync(path.join(dir, 'v2', 'SCOPE.md'), specMd);
    writeFileSync(path.join(dir, 'v2', 'CATALOG.md'), CATALOG_MD);
    for (const [name, content] of Object.entries(apps))
      writeFileSync(path.join(dir, 'v2', 'apps', name), content);
    fn(lint(dir), dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('合格 spec：0 FAIL', () => {
  withRepo({ 'knotmaster.md': appMd({ configs: '[cubs, scout, vs, rs]' }) }, SPEC_MD, (r) => {
    assert.equal(fails(r).length, 0, JSON.stringify(r, null, 2));
  });
});

test('① scope 唔喺對照表 → A1', () => {
  withRepo({ 'knotmaster.md': appMd({ scopes: '[tool:knot:read, book:unit:read]' }) }, SPEC_MD, (r) => {
    assert.ok(has(r, 'A1-scope-unregistered'));
    assert.ok(fails(r).some((f) => f.detail.includes('book:unit:read')));
  });
});

test('② id 唔喺目錄 / 檔名≠slug → A2', () => {
  withRepo({ 'knotmaster.md': appMd({ id: 'TOOL-999' }), 'wrongname.md': appMd({ slug: 'knotmaster' }) }, SPEC_MD, (r) => {
    assert.ok(has(r, 'A2-id-unknown'));
    assert.ok(has(r, 'A2-file-slug'));
  });
});

test('③ 支部代號自創 → A3', () => {
  withRepo({ 'knotmaster.md': appMd({ configs: '[rover]' }) }, SPEC_MD, (r) => {
    assert.ok(has(r, 'A3-branch'));
    assert.ok(fails(r).some((f) => f.detail.includes('rover')));
  });
});

test('④ 缺節 → A4', () => {
  const one = appMd().replace('## 14. 節14\n', '');
  withRepo({ 'knotmaster.md': one }, SPEC_MD, (r) => {
    assert.ok(has(r, 'A4-sections'));
    assert.ok(fails(r).some((f) => f.detail.includes('14')));
  });
});

test('⑤ 舊字眼回歸 → R1/R2', () => {
  withRepo({ 'knotmaster.md': appMd() + '\n票：`?t=abc` 帶 member_id 落 URL\n' }, SPEC_MD, (r) => {
    assert.ok(has(r, 'R1-legacy-ticket'));
    assert.ok(has(r, 'R2-legacy-member-id'));
  });
});

test('⑤ R3：`/app/<slug>` 係 2.0 正式路由，唔准當舊字眼擋', () => {
  withRepo({ 'knotmaster.md': appMd() + '\n路徑：`/app/knotmaster`（同源）\n' }, SPEC_MD, (r) => {
    assert.ok(!has(r, 'R3-legacy-app-path'), JSON.stringify(r, null, 2));
  });
});

test('⑤ R3：已作廢深層連結 `?app=` 會被捉', () => {
  withRepo({ 'knotmaster.md': appMd() + '\n分享：`https://x.vercel.app/?app=knotmaster`\n' }, SPEC_MD, (r) => {
    assert.ok(has(r, 'R3-legacy-app-path'));
  });
});

test('真 v2 規格包：0 FAIL（每次改完 spec 都要綠）', () => {
  const r = lint(ROOT);
  assert.equal(fails(r).length, 0, JSON.stringify(fails(r), null, 2));
});

test('⑨ 建物：冇 building／furniture → FAIL', () => {
  const md = appMd({}).replace(/^building:.*\n/m, '').replace(/^furniture:.*\n/m, '');
  withRepo({ 'knotmaster.md': md }, SPEC_MD, (r) => {
    const codes = fails(r).map((f) => f.id);
    assert.ok(codes.includes('A5-missing-building'), JSON.stringify(r, null, 2));
    assert.ok(codes.includes('A5-missing-furniture'), JSON.stringify(r, null, 2));
  });
});

test('⑨ 建物：第九座 → FAIL', () => {
  withRepo({ 'knotmaster.md': appMd({ building: 'castle' }) }, SPEC_MD, (r) => {
    assert.ok(fails(r).some((f) => f.id === 'A5-building'), JSON.stringify(r, null, 2));
  });
});

test('⑨ 建物：亂填傢俱位 → FAIL', () => {
  withRepo({ 'knotmaster.md': appMd({ furniture: 'carpet' }) }, SPEC_MD, (r) => {
    assert.ok(fails(r).some((f) => f.id === 'A5-furniture'), JSON.stringify(r, null, 2));
  });
});

test('⑨ 郵箱：合法建物', () => {
  withRepo({ 'knotmaster.md': appMd({ building: 'mailbox' }) }, SPEC_MD, (r) => {
    assert.equal(r.filter((f) => f.id.startsWith('A5-') && f.level === 'FAIL').length, 0, JSON.stringify(r, null, 2));
  });
});

test('⑨ 試煉之塔已刪：trialtower → FAIL', () => {
  withRepo({ 'knotmaster.md': appMd({ building: 'trialtower' }) }, SPEC_MD, (r) => {
    assert.ok(fails(r).some((f) => f.id === 'A5-building'), JSON.stringify(r, null, 2));
  });
});

test('⑩ backend_capability：未定義嘅值 → FAIL', () => {
  withRepo({ 'knotmaster.md': appMd({}) + 'backend_capability: [foo]\n' }, SPEC_MD, (r) => {
    assert.ok(fails(r).some((f) => f.id === 'A6-capability'), JSON.stringify(r, null, 2));
  });
});

test('⑩ backend_capability：合法值 → PASS', () => {
  withRepo({ 'knotmaster.md': appMd({}) + 'backend_capability: [guildhall, book]\n' }, SPEC_MD, (r) => {
    assert.equal(r.filter((f) => f.id === 'A6-capability').length, 0, JSON.stringify(r, null, 2));
  });
});

test('⑪ App 唔准講「自己張卡」→ FAIL', () => {
  const md = appMd({}) + '\n本 App 有自己張卡。\n';
  withRepo({ 'knotmaster.md': md }, SPEC_MD, (r) => {
    assert.ok(fails(r).some((f) => f.id === 'A7-app-card'), JSON.stringify(r, null, 2));
  });
});

test('⑪ 講「入口係建物卡」→ PASS', () => {
  const md = appMd({}) + '\n- 入口：遊戲大廳「圖書館」建物卡。\n';
  withRepo({ 'knotmaster.md': md }, SPEC_MD, (r) => {
    assert.equal(r.filter((f) => f.id === 'A7-app-card').length, 0, JSON.stringify(r, null, 2));
  });
});

test('⑫ 冇小童軍：config gh → FAIL', () => {
  withRepo({ 'knotmaster.md': appMd({ configs: '[gh]' }) }, SPEC_MD, (r) => {
    assert.ok(fails(r).some((f) => f.id === 'A3-branch'), JSON.stringify(r, null, 2));
  });
});

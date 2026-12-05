// ✅ 內部連結檢查（LINK LINT）守護測試
// 跑：node --test scripts/link_lint.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lint, slugify } from './link_lint_v1.0.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fails = (r) => r.filter((f) => f.level === 'FAIL');
const has = (r, id) => r.some((f) => f.id === id);

function withRepo(files, fn) {
  const dir = mkdtempSync(path.join(tmpdir(), 'link-lint-'));
  try {
    for (const [rel, content] of Object.entries(files)) {
      const abs = path.join(dir, rel);
      mkdirSync(path.dirname(abs), { recursive: true });
      writeFileSync(abs, content);
    }
    fn(lint(dir), dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('slugify 保留中文、去標點', () => {
  assert.equal(slugify('## 4. scope 對照表（2.0 起手，唔准自創）'), '4-scope-對照表20-起手唔准自創');
  assert.equal(slugify('## 0. 兩條鐵則（2026-12-04 拍板，最高優先）'), '0-兩條鐵則2026-12-04-拍板最高優先');
});

test('連結全部存在 → 0 FAIL', () => {
  withRepo(
    {
      'v2/README.md': '# R\n- [A](a.md)\n- [圖](refs/x.png)\n',
      'v2/a.md': '# A\n## 2. 目標\n',
      'v2/refs/x.png': 'x',
    },
    (r) => assert.equal(fails(r).length, 0, JSON.stringify(r, null, 2))
  );
});

test('目標唔存在 → L1', () => {
  withRepo({ 'v2/README.md': '# R\n- [唔見咗](nope.md)\n' }, (r) => {
    assert.ok(has(r, 'L1-missing-target'));
    assert.ok(fails(r).some((f) => f.detail.includes('nope.md')));
  });
});

test('跨層路徑錯（v2/apps → docs 用 ../docs）→ L1', () => {
  withRepo(
    {
      'v2/apps/a.md': '# A\n- [規則](../docs/x.md)\n',
      'docs/x.md': '# 正確位置\n',
    },
    (r) => assert.ok(has(r, 'L1-missing-target'))
  );
});

test('檔案在但錨點錯 → 只 WARN，唔阻塞', () => {
  withRepo({ 'v2/README.md': '# R\n- [A](a.md#99-唔存在)\n', 'v2/a.md': '# A\n## 2. 存在\n' }, (r) => {
    assert.equal(fails(r).length, 0);
    assert.ok(has(r, 'L2-missing-anchor'));
  });
});

test('錨點正確 → 冇 WARN', () => {
  withRepo({ 'v2/README.md': '# R\n- [A](a.md#2-存在)\n', 'v2/a.md': '# A\n## 2. 存在\n' }, (r) => {
    assert.equal(r.length, 0, JSON.stringify(r, null, 2));
  });
});

test('外鏈唔上網驗（唔會因網絡失敗）', () => {
  withRepo({ 'v2/README.md': '# R\n- [外](https://example.com/nope)\n' }, (r) => assert.equal(r.length, 0));
});

test('真 repo：v2/ + docs/ 0 FAIL（搬檔後必綠）', () => {
  const r = lint(ROOT);
  assert.equal(fails(r).length, 0, JSON.stringify(fails(r), null, 2));
});

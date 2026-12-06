# readme2.0 — Scout World 2.0 真理倉

> **呢個 repo 係 2.0 嘅唯一真相。**
> 規格就係起點。唔需要讀 1.0，唔需要讀對話紀錄。

---

## 入口

**👉 [`v2/WORLD.md`](v2/WORLD.md)** — 呢一份就係真理。

---

## 倉結構

```
v2/
├── WORLD.md            真理（世界／架構／身份／資料／標準／公式／禁區／施工）
├── CATALOG.md          編號、91 repo 對照、新 App 流程
├── SCOPE.md            scope 對照表
├── APPS.md             App 規劃書 14 節模板
├── apps/<slug>.md      逐個 App 規劃書（8 份＋模板）
└── refs/               世界介面參考圖、repo 對照 CSV

scripts/                檢查工具
├── spec_lint_v1.0.mjs  scope／編號／支部／14 節／舊字眼
└── link_lint_v1.0.mjs  內部連結
```

**五份規格。冇其他。**

---

## 十條公式

| # | 公式 |
|:--:|---|
| 1 | 冇憑證＝拒絕。 |
| 2 | 角色只由後端查表。 |
| 3 | token 只由後端簽發。 |
| 4 | 一份 schema 出全部。 |
| 5 | 冇登記＝唔存在。回 404。 |
| 6 | 權限喺 RLS。唔喺一段 JS。 |
| 7 | 全站嘅嘢做一次。 |
| 8 | 資料喺邊，決定位置。 |
| 9 | 大廳 ≤250KB；App ≤200KB。 |
| 10 | 手機 390px 完成全部。 |

---

## 每次改完都要跑

```bash
node scripts/spec_lint_v1.0.mjs .
node scripts/link_lint_v1.0.mjs .
node --test "scripts/*.test.mjs"
```

**任何 FAIL 未清，唔准提交。**

---

## 1.0

1.0 真理倉（`playerkousas-rgb/readme`）**凍結保留**，唔再更新、唔再維護。
**2.0 唔需要佢。** 有效規則已經全部喺 `v2/`。

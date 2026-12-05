# `docs/` — 2.0 仍然有效嘅規則文件（＋ 1.0 指針）

> **入口唔係呢度**：2.0 規格包喺 [`../v2/`](../v2/README.md)。呢個資料夾**只放 `v2/` 真係引用、而規則本身唔喺 `v2/` 入面**嘅文件。
> **原則**：唔搬 1.0 全套。逐份判斷「2.0 有冇同一條規則」——有就寫指針（唔重複），冇就搬入嚟。

---

## 1. 搬入：規則本身仍然生效，`v2/` 冇寫

| 檔案 | 規則 | 邊個引用 |
|---|---|---|
| [`33-icon-standard.md`](33-icon-standard.md) | **G11** 全站圖標：9 個 PNG／ICO 檔、尺寸、maskable 66%、16px 手繪、≤260KB、HTML／manifest 掛法 | [02-APP-SPEC §11](../v2/02-APP-SPEC.md)、全部 `v2/apps/*.md` §11 |
| [`13-versioning.md`](13-versioning.md) | **V1–V6** 檔名＋內文雙版號、四處版號、更新五步 | 同上（`雙版號（V1）`） |
| [`12-copyright-scout-system.md`](12-copyright-scout-system.md) | **W1–W8** `© SCOUT SYSTEM` 三處標示、生成圖隱形水印、RECORDS、素材來源 | 同上（`© SCOUT SYSTEM`） |
| [`44-bilingual-ui.md`](44-bilingual-ui.md) | **L1–L6** 中英雙語：雙閘判定、右上角切換掣、`data-lang`、螢幕一次一種語言、驗收 | 同上（`中英切換（L1–L6）`） |
| [`04-settings-super.md`](04-settings-super.md) | 設定層優先序／`getConfig()`／hidden super admin 三樣白名單 action／break-glass 生命週期 | [01-DECISIONS §22](../v2/01-DECISIONS.md)、[04-BUILD-ORDER §3](../v2/04-BUILD-ORDER.md) |

> 呢 5 份係 1.0 原文照搬。**唯一改動＝外部連結改指舊真理倉**（見 §3）。
> 入面 1.0 專屬嘅內容（例如 GAS `Code.gs` 骨架、`allowLocalLogin` 開關、Canvas 水印 codec）按原文保留，但**2.0 唔會用到**——`v2/` 只引用上表右手邊嗰幾條規則。

---

## 2. 指針：1.0 內容已被 2.0 取代或已吸收

| 檔案 | 咩事 | 2.0 去邊 |
|---|---|---|
| [`51-whitelist-rollout-list.md`](51-whitelist-rollout-list.md) | 1.0 白名單現況（21 已接／43 未接／4 入口） | 你喺度：只保留數字，規則唔搬 |
| [`61-registration-gate-and-single-session.md`](61-registration-gate-and-single-session.md) | 1.0 身份閘門草案（`members`／HMAC 票／`?t=`） | [06-IDENTITY-CONTRACT](../v2/06-IDENTITY-CONTRACT.md)（對照表喺該檔） |
| [`62-one-control-plane-for-all-apps.md`](62-one-control-plane-for-all-apps.md) | 1.0 遠端閘門統管 68 App | [06-WORLD-UI §6](../v2/06-WORLD-UI.md) `scenes` 表＋[03-CATALOG §7](../v2/03-CATALOG.md) |
| [`63-system-blueprint-six-parts.md`](63-system-blueprint-six-parts.md) | 1.0 六部分藍圖 | [00-OVERVIEW](../v2/00-OVERVIEW.md) 八層 |
| [`readme-2.0-inventory.csv`](readme-2.0-inventory.csv) | **現役數據**：91 個 repo 逐個對照（layer／app_id／合併去向／信心） | [03-CATALOG](../v2/03-CATALOG.md) 引用 |

---

## 3. 1.0 原倉存檔

1.0 全文（連 `PLAYBOOK.md`、`AGENTS.md`、`templates/`、其餘 `docs/0x`）留喺舊真理倉，**唔搬、唔維護**：

- <https://github.com/playerkousas-rgb/readme>

本資料夾 5 份規則文件內指去 `templates/…`、`PLAYBOOK.md`、其他 `docs/NN-*.md` 嘅連結，一律釘死喺 commit `41de503`（PR #37 merge 之後），唔會因為舊倉日後改動而失效。

## 4. 加新文件入呢度之前

1. 先問：**`v2/` 有冇同一條規則？** 有 → 唔搬，寫指針。
2. 冇 → 逐字搬入，唔改內文（只改外部連結）。
3. 更新上面 §1／§2 表格。
4. 跑 `node scripts/spec_lint_v1.0.mjs` —— 0 FAIL 才可提交。

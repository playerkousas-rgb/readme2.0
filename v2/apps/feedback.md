---
id: PLAT-05
slug: feedback
name_zh: 回報與意見
name_en: Feedback
layer: L0
category: 平台功能
status: planned
version: v2.0.0
repo: scout-admin
url: /app/feedback
open_mode: panel
gate: hard
i18n: [zh-Hant, en]
---

# 回報與意見（Feedback）

## 1. 一句目的

成員喺遊戲內提交問題、建議、錯誤回報；領袖同 GM 喺同一個地方處理，唔需要離開遊戲去搵表格。

## 2. 用戶同場景

| 角色 | 場景 |
|---|---|
| 幼童軍／童軍 | 撳到一個壞咗嘅功能、想建議新場景、想反映問題 |
| 家長 | 對私隱／安全有疑問 |
| 領袖（`leader`） | 睇到自己旅團嘅回報，回覆／標記為已處理 |
| GM（`owner`） | 睇全部回報，分類、合併重複、回覆 |

**入口有三個**：

1. **大廳固定位置**：底部導航／名牌選單內「回報問題」——**任何畫面都撳得到**（唔可以收埋入設定頁）。
2. **每個 App 錯誤畫面**：「回報呢個問題」掣，自動附上當前路由、錯誤代碼、時間。
3. **深連結** `/app/feedback`（書籤／通知）。

## 3. 功能（M＝必需／O＝可選／X＝明確唔做）

| # | 功能 | 級 |
|:--:|---|:--:|
| 1 | 提交回報：類型（錯誤／建議／私隱／其他）＋標題＋內容 | M |
| 2 | 自動附上：路由、角色、版號、時間、裝置類型（可剔除） | M |
| 3 | 可選擇附截圖（≤2MB，壓縮後） | O |
| 4 | 提交後顯示追蹤編號（`FB-YYYYMMDD-XXXX`） | M |
| 5 | 「我的回報」列表＋狀態（待處理／處理中／已回覆／已結案） | M |
| 6 | 領袖／GM 回覆，成員收到遊戲信箱通知 | M |
| 7 | 匿名提交（唔附帳戶，只留聯絡方式） | M |
| 8 | 領袖／GM 側：篩選、分類、合併重複、批量結案 | M |
| 9 | 附上「發生喺邊個 App」自動連結 | O |
| 10 | 公開投票／其他人附議同一問題 | X（防止變投票遊戲）|
| 11 | 即時聊天跟進 | X（用信箱私訊，唔另做）|
| 12 | 收集電郵做推廣 | X（PDPO）|

## 4. 權限（scope → 睇得到／做得到）

| scope | 睇得到 | 做得到 |
|---|---|---|
| `feedback:create`（所有 active user）| **只**自己提交嘅回報 | 提交、查看自己嘅狀態 |
| `feedback:manage`（旅級）| 所屬單位／旅團嘅回報 | 回覆、標記處理中／已結案 |
| `feedback:manage`（World 級，owner 授權）| 全部回報 | 全部，包括合併重複、批量結案 |
| 未登入 | **唔可以**提交 | — |

- **匿名提交例外**：`access_mode='open'` 時可以提交，但**只可以提交、唔可以查詢**；追蹤編號 + 電郵（可選）先查得到。
- **私隱類回報**自動升為 World 級可見，唔會停喺領袖層。

## 5. 入口與路由

| 路由 | 內容 | 模式 |
|---|---|---|
| `/app/feedback` | 提交表單＋我的回報 | 面板（大廳內開）|
| `/app/feedback/mine` | 我的回報列表 | 面板 |
| `/app/feedback/t/<code>` | 單一回報詳情＋對話 | 面板 |
| `/app/feedback/admin` | 領袖／GM 側（需 scope）| 內容區換頁 |
| `/app/feedback/new?from=<route>&err=<code>` | 由錯誤畫面帶入預填 | 面板 |

- 由任何 App 錯誤畫面撳「回報呢個問題」→ 開面板，**唔會離開當前 App**（shell 保留）。
- 提交成功後**返去原本位置**（`next` 參數）。

## 6. 資料

| 表 | 欄位 | 敏感度 |
|---|---|:--:|
| `feedback_items` | `id`、`code`、`account_id`（可空＝匿名）、`type`、`title`、`body`、`route`、`app_version`、`device`、`screenshot_path`、`status`、`created_at`、`updated_at` | medium |
| `feedback_replies` | `id`、`feedback_id`、`account_id`、`body`、`is_staff`、`created_at` | medium |
| `feedback_audit` | `id`、`feedback_id`、`actor_id`、`action`、`before`、`after`、`ts` | medium |

- **唔存**：密碼、token、完整個人資料、任何 Sheet 內容。
- 截圖存 Supabase private bucket，**只**提交者同有 scope 嘅人攞得到（signed URL 5 分鐘）。
- 匿名提交時 `account_id` 為 `null`，**唔可以**用 IP／瀏覽器指紋反推是誰（PDPO）。

## 7. 與其他系統接口

| 系統 | 接口 |
|---|---|
| 遊戲信箱（`PLAT-01`）| 有人回覆 → 寫一封信箱訊息（`kind='system'`），撳入去跳 `/app/feedback/t/<code>` |
| 錯誤邊界（[09-MONOREPO-LAYOUT](../09-MONOREPO-LAYOUT.md) §5）| `catch` 到 → 提供「回報呢個問題」，自動填 `route`／`err` |
| ADMIN（`PLAT-03`）| 批量處理介面重用；`feedback:manage` 由 ADMIN scope 借 |
| 1.0 `scout-admin` | **資料遷移**：舊回報表分批匯入 `feedback_items`，`type` 對照，`status` 對照 |

## 8. 離線與 PWA

- **離線可寫**：內容存 IndexedDB（`outbox`），上線自動重送。
- 截圖離線時**唔可以**上載（提示「連線後再附圖」）。
- 離線時「我的回報」顯示最後快取，標示「可能唔係最新」。

## 9. 失敗模式（fail-closed 定 fail-soft）

| 情況 | 行為 |
|---|---|
| 提交失敗（網絡）| **fail-soft**：存 outbox，提示「會自動重送」；**唔好**扮成功 |
| 提交失敗（伺服器 4xx）| fail-closed：顯示原因，保留表單內容 |
| 截圖上載失敗 | fail-soft：先提交文字，提示「圖片稍後重試」 |
| 查狀態失敗 | fail-soft：顯示快取＋「重試」 |
| 未登入撳提交（`entry-gate`）| 去 `/login?next=/app/feedback` |

## 10. 體積預算（§1a 四條防爆線）

- 首屏 ≤200KB gzip／總 ≤1MB（[02-APP-SPEC](../02-APP-SPEC.md) §10）
- **零第三方依賴**：表單用原生 `<form>`；截圖壓縮用 `canvas.toBlob`
- 截圖壓縮後 ≤2MB，上載前用 `createImageBitmap` + `toBlob('image/webp', 0.8)`

## 11. 驗收（真機；每條都要做過才剔）

- [ ] 由**任何** App 撳「回報呢個問題」→ 面板打開，**唔離開當前 App**
- [ ] 提交後追蹤編號顯示、可以複製
- [ ] 「我的回報」只見到自己嘅
- [ ] 領袖見到自己旅團，見唔到其他旅團
- [ ] 匿名提交 → `account_id` 為 null，查唔到提交者
- [ ] 有人回覆 → 信箱收到，撳入去跳去正確回報
- [ ] 離線提交 → outbox，上線自動重送
- [ ] 截圖 >2MB → 壓縮或拒絕，有清楚提示
- [ ] 390px 表單唔爆版、鍵盤彈出唔遮輸入框
- [ ] `node scripts/spec_lint_v1.0.mjs` 同 `link_lint` 全綠
- [ ] 圖標（[10-STANDARDS](../10-STANDARDS.md#1-g-圖標全站一套)）／版號（§2）／版權（§3）／雙語（§4）／瘦身（§5）各條剔

## 12. 版號與遷移（1.0 → 2.0）

| 項目 | 1.0 | 2.0 |
|---|---|---|
| 位置 | `scout-admin`（登記＋回報混合）| 獨立 `PLAT-05`，`/app/feedback` |
| 提交 | 網頁表單（要離開遊戲）| 遊戲內面板，任何畫面撳得到 |
| 身份 | 自填姓名 | 自動帶 `account_id`；可選匿名 |
| 資料 | 舊 Sheet | `feedback_items`＋`feedback_replies` |

**遷移步驟**：
1. 建表＋RLS
2. 舊資料分批匯入（保留原始 `created_at`，`code` 重新產生）
3. 舊介面設唯讀，貼告示指向 `/app/feedback`
4. 一個月後關閉舊提交入口

## 13. 未做／限制（誠實）

- **未做**：公開投票、即時聊天、電郵推廣。
- **限制**：匿名提交無法防止灌水（只能限流 20 次／10 分鐘／IP）；唔會用指紋識別（PDPO）。
- **限制**：截圖可能含個人資料，提交時要提示「唔好截到別人姓名」。
- **依賴**：需要 `PLAT-01` 信箱先有通知功能；M1 前只可以提交同查看，冇通知。

## 14. 變更紀錄

| 日期 | 版號 | 改乜 |
|---|---|---|
| 2026-12-06 | v1.0 | 初稿。補 2.0 缺口（1.0 只有 `feedback_items` 表，冇入口、冇 App spec）。 |

---
id: TRP-01
slug: troop
name_zh: 旅系統（含點名）
name_en: Troop System
layer: L2
building: gate
furniture: counter
category: 旅團生態
status: planned
version: v2.0.0
url: 對方後台            # 唔喺遊戲內，冇站內路徑
gate: hard
open_mode: scene             # panel（iframe 面板）| scene（內容區換頁）| full（全屏場景）
auth_required: true
identity_mode: central
backend_operator: troop
session_policy: central_single_device
scopes: [troop:read, troop:write, attendance:<branch>:write]
storage: supabase
offline: true
pwa: true
i18n: [zh-Hant, en]
audience: leader
data_sensitivity: high
configs: []
---

## 1. 一句目的
旅團運作中心：旅長／副旅長／管理員按職務管理所屬旅、跨支部授權、點名（原 `troop-attendance` 併入）。

**唔喺遊戲入面。** 領袖用電腦直接開對方個後台，冇入口、冇卡。**網址可以放異界之門第二道門**（一條連結，唔使記）（WORLD §1.1b）。

## 2. 用戶同場景
| 用戶 | 幾時用 | 用幾耐 | 成功係點 |
|---|---|---|---|
| 旅長／副旅長 | 每週／換屆 | 15 分鐘 | 管旅務、批跨支部授權，唔越權到別旅 |
| 支部領袖 | 集會日 | 5 分鐘 | 點名一頁搞掂，即時見出席 |
| 成員 | —— | —— | 唔會嚟（多數喺冒險工會已見）|

## 3. 功能（M／O／X）
> ⚠️ 本 spec 係**高層邊界初稿**（M0 範圍）；個別功能清單喺開工前按舊系統盤點補齊（§13）。
| # | 功能 | M/O/X | 驗收一句 |
|:--:|---|:--:|---|
| 1 | World 身份＋`space.active`＋roster 二層 | M | 非 roster／未啟用 → 入唔到旅空間 |
| 2 | 旅務管理（按職務 scope） | M | 旅長／副旅長／管理員各司其職，全部 audit |
| 3 | 點名（`attendance:<branch>:write`） | M | 一次集會點完；成員見到自己紀錄 |
| 4 | 跨支部授權中心 | M | 雙方同意 grant；撤回即停（[CATALOG](../CATALOG.md) §6.2） |
| 5 | 旅團公告（旅內） | O | 只限旅內 roster 見到 |
| 6 | 匯出（授權範圍） | M | 快照＋時間戳；唔包未授權資料 |

## 4. 權限（scope → 睇得到／做得到）
| Scope | 邊個有 | 影響 |
|---|---|---|
| `troop:read` | 旅內有效成員 | 讀旅資料域授權範圍 |
| `troop:write` | 旅長／副旅長／獲授權管理員 | 寫旅務；全部 audit |
| `attendance:<branch>:write` | 該支部領袖 | 點名（限所屬支部） |

> 後端／RLS 即時查（[WORLD](../WORLD.md) 鐵則）；`backend_operator: troop` 係資料域維護責任，唔係本地登入。

## 5. 入口與路由
- 入口：大廳「公會」建物卡 `/app/troop`（場景歸屬見 [WORLD](../WORLD.md) §3）。
- 路由：`/`（旅務主頁）、`/attendance`（點名）、`/grants`（跨支部授權）、`/export`。
- 票：`#t=` 60 秒 → verify → session（8h）。

## 6. 資料
| 項 | 內容 |
|---|---|
| 存放 | 共用 World **production** project 嘅旅資料域（[WORLD](../WORLD.md) §2） |
| 表 | 旅務表＋點名表＋`branch_data_grants`（**舊表結構未盤點**；開工前 schema 對照） |
| 容量 | 未核實（先按 < 5 萬行設計） |
| 保留 | 點名紀錄長期（活動紀錄價值）；軟刪；audit 保留期待定 |
| 敏感度 | **high**（未成年人出席紀錄）→ 必須後端＋RLS |

## 7. 與其他系統接口
| 對象 | 方向 | 內容 |
|---|---|---|
| `PLAT-02` World identity | 收 | 票；space＋roster 二層（§16） |
| `TRP-02`／`TRP-04`／`TRP-05` | 互相 | 經 API／grant；唔直讀對方表 |
| `PLAT-03` ADMIN | 收 | space 登記／roster 管理、audit |
| 舊 `troop-attendance` | 遷移 | 點名資料遷入旅資料域；舊網址 302 |

## 8. 離線與 PWA
- SW 策略：點名頁 cache shell；名單 network-first。
- 離線可做：睇已載入名單（唯讀）。
- 離線唔可做：點名寫入（要 online；離線寫易撞名單更新）。

## 9. 失敗模式（fail-closed 定 fail-soft）
| 情況 | 行為 |
|---|---|
| 驗票失敗 | 回登入（fail-closed） |
| space 未啟用／非 roster | 拒絕進入旅空間（fail-closed） |
| 冇職務 scope | 403＋audit |

## 10. 體積預算
- 首屏 ≤ 200KB（gzip）／總 ≤ 1MB。

## 11. 驗收（真機）
- [ ] iPhone Safari 390px／Android Chrome 開得到、唔爆版
- [ ] 未登入／pending → 入唔到；非 roster 帳戶 → 拒絕
- [ ] 點名只限該支部領袖；成員只讀自己紀錄
- [ ] 跨支部無 grant → 403＋audit；撤回 grant 後即 403
- [ ] 旅長職務唔可以越到別旅
- [ ] 用 member 帳戶直打 REST 讀點名表別人紀錄 → 失敗（RLS）
- [ ] 中英切換（[L1–L6](../WORLD.md)）、圖標 9 檔（[G11](../WORLD.md)）、`© SCOUT SYSTEM`（[W1](../WORLD.md)）、雙版號（[V1](../WORLD.md)）、`noindex`

## 12. 上游資料
| 項 | 內容 |
|---|---|
| 上游系統 | 現行旅系統 |
| **後端形態** | 與 `book`／`badge` **可能係同一張 Sheet**。全功能＝三樣都開；單一功能＝只開本 App。見 [WORLD](../WORLD.md) §2.2 |
| 上游資料 | 點名／旅務資料開工前 schema 對照；搬完抽 5 個樣本對數 |
| 切換 | pilot 旅（幼童軍 21 旅）先行 → 舊網址 302 |
| 回滾 | 舊 deployment 保留 90 日 |

## 13. 未做／限制（誠實）
- **舊 code 未睇**：點名資料結構、旅長職務模型、業務流程未盤點；本 spec 只係高層邊界（M0 要求）。
- 個別功能清單（M/O/X 細項）開工前按盤點補。
- 收費／活動報名功能唔屬旅系統（另議）。
- **唔入遊戲**：冇 `/app/troop`、冇建物卡。`building: gate` 只表示「喺城門外」。網址放異界之門第二道門（冇門匙）。（1.23）

## 14. 變更紀錄
| 日期 | 版號 | 改乜 |
|---|---|---|
| 2026-12-05 | 規劃 v2.1 | 網址放異界之門**第二道門**（連結，冇門匙） |
| 2026-12-05 | 規劃 v2 | **移出遊戲**：`building: guildhall` → `gate`（城門外）、取消 `/app/troop`；成員唔會嚟 |
| 2026-12-04 | 規劃 v1 | 初稿（高層邊界：space＋roster、點名併入、跨支部授權中心、未核實項列明） |

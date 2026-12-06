# CATALOG — App 編號

> **呢份係「貨架」。** 每個 App 有固定編號，所有人用同一個號講嘢。
> 加一個新 App → 喺呢度攞號 → 喺 `apps/<slug>.md` 寫 14 節 → 上架。

---

## 1. 編號規則（唔准自創）

| 層 | 前綴 | 例子 |
|:--:|---|---|
| L0 | `PLAT-` | `PLAT-01` |
| L1 | `CEN-` | `CEN-02` |
| L2 | `TRP-` | `TRP-04` |
| L3 | `TOOL-` | `TOOL-002` |
| L4 | `CONTENT-` | `CONTENT-01` |
| L5 | `INFRA-` | `INFRA-01` |
| L6 | `AI-` | `AI-01` |
| L7 | `GOV-` | `GOV-01` |

- **子模組**加細楷後綴：`CEN-01a`。
- **號碼一經分配，永唔重用。** 退役都保留號，標 `retired`。
- 段位只可以往後加，唔可以插隊。

---

## 2. 八層

| 層 | 名稱 | 入面有乜 | 邊個用得 |
|:--:|---|---|---|
| **L0** | 平台 | ① APP STORE 殼 ② 身份核心 ③ ADMIN ④ 通告中心 ⑤ 回報 | 全部人／ADMIN 只有 GM |
| **L1** | 中央生態 | 區系統、服務平台、管理系統、訓練班、專章秘書 | 區／旅職員、相關領袖 |
| **L2** | 旅團生態 | 旅系統、支部 portal×5、BADGE×4、BOOK×4 | 旅／支部領袖＋成員 |
| **L3** | 工具 | 圖鑑、地圖、繩結、摩斯、定向、遊戲、相片、簡報、集會 | 領袖／成員 |
| **L4** | 內容素材 | 圖卡、PPT、連結、投稿、素材庫 | 公眾（如開放）|
| **L5** | 基礎設施 | API、轉駁、備份、監控、測試、成本 | — |
| **L6** | AI | GEMINI | 領袖 |
| **L7** | 治理 | 規格、版號、審計、私隱 | — |

**層 ≠ 建物。** 層講「邊個負責」（平台／中央／旅團／工具／內容／基建／AI／治理）；建物講「擺邊」（[WORLD](WORLD.md) §1）。

**一個 App 上架要兩樣都答**：幾層（責任）＋邊座（位置）。

**三鐵律**：

1. 一個 App 只屬一層。
2. **L0 永遠只有 5 件。** 多一件就代表有嘢未想清楚。
3. 權限由資料所屬系統後端負責。唔可以直接寫對方 DB。

---

## 3. L0 平台

| 編號 | 名稱 |
|:--:|---|
| `PLAT-01` | APP STORE 殼（唯一入口／目錄／搜尋／我的最愛／自訂版面）|
| `PLAT-02` | 身份核心（開戶、登入、票、1 部機）|
| `PLAT-03` | ADMIN（World 審批、共用後台、回報／投稿審核、互動分析、政策與審計）|
| `PLAT-04` | 通告中心（要登入）＋ Push |
| `PLAT-05` | 回報與意見（任何畫面撳得到；錯誤畫面自動帶入）|

---

## 4. L1 中央生態

| 編號 | 名稱 |
|:--:|---|
| `CEN-01` | 區系統（＋`CEN-01a` 區徽章）｜區方管理所屬資料域 |
| `CEN-02` | 服務平台（成員系統；公開使用）|
| `CEN-03` | 管理系統（業務登記）|
| `CEN-04` | 訓練班系統（＋`CEN-04a` 證書）|
| `CEN-05` | 專章秘書系統 |
| `CEN-06` | 徽章／專章內容平台 |

> `CEN-03` 同 `PLAT-03` 係**兩個 App**：`PLAT-03`＝世界管理（審批／審核／GM）；`CEN-03`＝業務登記（開旅團 account、貼 key／URL、工具回報）。
> `CEN-02` 公開使用，唔強制中央登入。

---

## 5. L2 旅團生態

| 編號 | 名稱 | config |
|:--:|---|---|
| `TRP-01` | 旅系統（含點名）| — |
| `TRP-02` | 支部 portal | `gh`／`cubs`／`scout`／`vs`／`rs` |
| `TRP-04` | 紀錄冊 BOOK | `cubs`／`scout`／`vs`／`rs` |
| `TRP-05` | BADGE／進度追蹤 | `cubs`／`scout`／`vs`／`rs` |

**冇 `TRP-03`。** BADGE 就係進度追蹤，唔另設。

小童軍（`gh`）冇 BADGE／進度系統；年資徽章記錄留喺 `TRP-02` 支部 portal 內。

---

## 6. L3 工具段位

每段 10 個號。

| 段 | 範圍 | 內容 |
|:--:|---|---|
| 001–009 | 童軍技能 | 繩結、先鋒、追蹤符號、求生 |
| 011–019 | 知識／計劃 | AYP、津貼、證書 |
| 020–029 | 地圖／戶外 | 地圖、營地、定向、路線、圖鑑 |
| 030–039 | 創作／圖像 | 圖卡、紙公仔、禪繞、鏡像 |
| 040–049 | 通訊／密碼 | 解碼、摩斯、電碼 |
| 050–059 | 遊戲 | 小遊戲、線上遊戲 |
| 060–069 | 活動／集會 | 集會、計分、雷達、相機、典禮 |
| 070–079 | 媒體／設計 | 圖標、相片、設計、簡報、影片 |

**已分配**：`TOOL-001` 航空圖鑑（旗艦示範）｜`TOOL-002` 繩結｜`TOOL-020` 鳥類圖鑑｜`TOOL-060` 集會

---

## 7. L4–L7

| 層 | 編號 | 名稱 |
|:--:|---|---|
| L4 | `CONTENT-01`～`03` | 圖卡／PPT／連結、投稿、素材庫 |
| L5 | `INFRA-01`～`06` | API、轉駁、備份、監控、測試、成本 |
| L6 | `AI-01` | GEMINI（輔助工具，無保護）|
| L7 | `GOV-01` | 規格包 |

---

## 8. `apps` 表欄位

每個 App 上架要填齊（表喺 `PLAT-01`）：

| 欄 | 例 | 用途 |
|---|---|---|
| `slug` | `knotmaster` | 唯一鍵；路由 `/app/<slug>` |
| `app_id` | `TOOL-002` | 對應本目錄 |
| `name_zh`／`name_en` | 繩結／Knots | 雙語 |
| `layer`／`category` | L3／技能工具 | 責任層 |
| `building` | `library` | **邊座**：`gate`／`mailbox`／`tavern`／`guildhall`／`missionhall`／`badgehouse`／`store`／`portal`／`library`（`gate` **唔出卡**）|
| `furniture` | `bulletin` | **邊個位**：`bulletin`／`counter`／`shelf`／`table` |
| `icon` | `/icons/icon-192.png` | 目錄卡 |
| `desc_zh`／`desc_en` | 一句 | 目錄卡 |
| `access_mode` | `entry-gate`／`open`／`closed` | 大廳有冇卡 |
| `open_mode` | `panel`／`scene`／`full`／`external` | 點呈現 |
| `route` | `/app/knotmaster` | 路徑 |
| `scopes` | `apps:read` | 入口開放；敏感操作另驗 |
| `default_groups` | `["常用","訓練"]` | 預設分類 |
| `default_visible` | `true` | 預設要唔要（用戶可改）|
| `status` | `planned`／`building`／`pilot`／`live`／`paused`／`retired` | 狀態 |
| `identity_mode` | `central`／`public_exception` | 身份來源 |
| `backend_operator` | `platform`／`district`／`troop` | 資料域責任方 |
| `backend_capability` | `[guildhall,badge,book,portal]` | **後端開咗邊幾樣**。冇嗰樣 → 唔顯示（唔係鎖住）|
| `depends_on` | `troop:<troop_id>` | 依賴邊個旅團後端（第二類才填）|
| `session_policy` | `central_single_device`／`none` | 單一活躍 session |

**後端冇 → 唔開卡**：

| `backend_capability` | 大廳 |
|---|---|
| 有 `guildhall` | 顯示冒險工會（未登記 = 鎖住）|
| 冇 `guildhall` | **成座唔顯示** |
| 有 `book` | 開 `book` 卡位 |
| 冇 `book` | **唔開**，唔顯示灰卡 |
| 空 | 呢個旅團只有前端功能 |

**一張後端，多個視圖。** 同一個旅團可能用全功能（badge＋book＋portal），隔籬只用 book。兩種都合法。

**預設版面**：

- 所有有效帳戶可看／開啟所有已上架 App。
- 用戶可自訂擺位、分類、隱藏。**顯示偏好 ≠ 資料授權。**
- `owner`／`admin` 只在明確 scope 執行管理。中央身份唔自動延伸成 leader 權限。
- `leader` 按所屬 membership 使用；跨支部要雙方 grant。
- 成員能否看私人內容，由該 App 資料政策＋roster／role 決定。

---

## 9. 加一個 App（7 步）

0. **定位** — 答 [WORLD](WORLD.md) §1.3 三條（動詞／邊個／形狀）。**答唔到就停。**
1. **攞號** — 喺本目錄攞下一個未用號。退役號唔重用。
2. **寫 spec** — `apps/<slug>.md` 用 [`APPS.md`](APPS.md) 模板，14 節填齊。
3. **定 scope** — 用 [`SCOPE.md`](SCOPE.md)；新 scope 先入表。
4. **上架設定** — `apps` 表填齊 §8。
5. **驗收** — `APPS.md` §11 真機逐條 ＋ §5 自檢 ＋ 跑 lint 全綠。
6. **記錄** — 喺 `../CHANGELOG.md` 加一行。

---

## 10. 唔准做

- ❌ 自創 App 編號或 scope
- ❌ 一個 App 屬兩層
- ❌ 多過 5 件 L0
- ❌ 號碼重用
- ❌ 未寫 spec 就寫 code
- ❌ 未做 schema 對照就合併資料表
- ❌ 加第十個位建物
- ❌ 同一 MAJOR 內改骨架
- ❌ 一個 App 屬兩座建物
- ❌ 答唔到三條就上架

---

## 變更紀錄

| 版本 | 日期 | 改乜 |
|---|---|---|
| **1.0** | 2026-12-06 | **全系統重構首版。** 八層分類、編號規則、L0／L1／L2 清單、L3 段位、`apps` 表欄位、新 App 流程。<br>本版係重構起點；其後所有改動只可以加版號，唔可以覆蓋。 |

# v2.0 — Monorepo 結構與路由契約

> **用途**：2.0 係**一個 repo、一個 Vercel project、一個網域**（[01-DECISIONS](01-DECISIONS.md) §27 拍板）。呢份定清楚：repo 點分、路由點命名、每個 App 點切 chunk、deploy 點做、壞一個 App 點唔拖死全站。
> 上游：[01-DECISIONS §27](01-DECISIONS.md)｜[00-OVERVIEW §4](00-OVERVIEW.md)
> 下游：`PLAT-01` 殼實作、每個 App 嘅 `route` 欄、`04-BUILD-ORDER` M1。

---

## 0. 一句定案

> **一個 origin，一條 session，一條路由規則。** 用戶由大廳撳建物卡 → URL 變 `/app/<slug>` → 內容喺同一個頁面內換 → 永遠冇離開遊戲世界。

---

## 1. Repo 結構

```
scout-world/                    ← 2.0 唯一 repo（新 repo，唔改 1.0）
├── README.md                   專案入口（我而家睇緊呢個係真理倉，程式碼另立）
├── package.json
├── vercel.json
│
├── app/                        ← 大廳（像素遊戲世界）＝ PLAT-01
│   ├── index.html
│   ├── lobby/                  大廳本體
│   │   ├── scenes/             建物卡＋場景註冊（讀 scenes 表）
│   │   └── shell/              頂部名牌、底部導航、信箱 icon
│   ├── auth/                   登入／申請／審批狀態頁
│   └── assets/
│       ├── sprites/            像素美術（16px tile、WebP／AVIF）
│       └── tokens.css          design tokens（大廳用）
│
├── apps/                       ← 每個 App 一個資料夾，路由 = /app/<slug>
│   ├── store/                  PLAT-01 道具店（目錄）
│   ├── identity/               PLAT-02 身份核心
│   ├── admin/                  PLAT-03 GM 面板（唔入目錄）
│   ├── circulars/              PLAT-04 圖書館
│   ├── book/                   TRP-04（4 config）
│   ├── badge/                  TRP-05（4 config）
│   ├── meeting/                TOOL-060（5 config）
│   └── <slug>/                 其餘 App 一個一資料夾
│       ├── index.html          入口頁（lazy 載入）
│       ├── app.js              App 邏輯（獨立 chunk）
│       ├── style.css
│       └── SPEC.md → 連去 v2/apps/<slug>.md（唔重複貼）
│
├── shared/                     ← 全 App 共用，唔准各自抄一份
│   ├── ui/                     按鈕、表單、對話框、loading／empty／error
│   ├── panel/                  iframe 面板殼（大廳開 App 用）
│   ├── session/                session 檢查、被踢感知
│   └── api-client/             統一 fetch wrapper（auth、錯誤、retry）
│
├── api/                        ← 全部 API route（同一 origin）
│   ├── auth/                   login / logout / apply / approve
│   ├── session/status          被踢感知（60 秒 poll）
│   ├── apps/                   目錄、prefs
│   └── <domain>/               各資料域 API
│
├── db/
│   ├── migrations/             每個 migration 可獨立 rollback
│   └── policies/               RLS 政策（逐資料域一個檔）
│
├── v2/                         ← 規格（由真理倉同步，唯讀）
├── docs/                       ← 規則（同上）
└── scripts/                    ← spec_lint / link_lint / 檢查工具
```

**硬規矩**
1. `apps/<slug>/` **唔准 import 另一個 App 嘅內部檔**；要共用就搬去 `shared/`。
2. `apps/<slug>/` **唔准自己寫登入／查 DB 判角色**；一律用 `shared/session`＋`api/`。
3. `apps/<slug>/` 嘅 CSS **唔准用全域選擇器**（`body`、`:root` 除外）；用 scoped class 或 `@scope`。
4. 規格只喺 `v2/apps/<slug>.md` 一份；`apps/<slug>/SPEC.md` 只可以係一條連結。

---

## 2. 路由契約（唯一規則，唔准自創）

| 路徑 | 內容 | 備註 |
|---|---|---|
| `/` | 大廳（Town Square） | 未登入 → 自動去 `/login?next=/` |
| `/login` | 遊戲式登入（title screen → 開始） | 支援 `?next=`，只准站內相對路徑 |
| `/apply/member`、`/apply/adult` | 申請表 | 提交後 `pending`，唔可以登入 |
| `/app/<slug>` | App 入口（喺大廳內換內容） | `<slug>` = `03-CATALOG` 登記名 |
| `/app/<slug>/<sub>` | App 內部深層路由 | 由該 App 自己定，spec §5 寫明 |
| `/people` | 角色名錄（名牌） | 要登入 |
| `/mail` | 遊戲信箱 | 系統信＋玩家信 |
| `/api/*` | 全部 API | 一律 server 驗 session |

**深層連結**：`/app/circulars/notice/<id>`。
理由：同源路由，路徑本身已經係唯一標識，query 參數會被 log／Referer 帶走，而且兩套格式並存必然出錯。

> **舊格式處理**：`?app=<slug>` 保持 redirect 到 `/app/<slug>`（永久 308），令 1.0 時期流出嘅分享連結唔會 404。

---

## 3. 同一頁面內換 App（唔跳頁）

大廳係**一個 shell**，內容區按路由換：

```
┌─────────────────────────────┐
│ 名牌 / 在線 / 信箱（常駐）   │  ← 唔 reload
├─────────────────────────────┤
│                             │
│   內容區：大廳 or App       │  ← 只有呢格換
│                             │
└─────────────────────────────┘
│ Home 公會 酒館 任務 我房間   │  ← 唔 reload
```

- 用 **History API**（`pushState`／`popstate`），唔用 `<a href>` 全頁跳。
- 第一次入某 App 才 fetch 佢個 chunk（**lazy**）；之後 cache 喺記憶體。
- `prefers-reduced-motion` 時關閉轉場動畫。
- 瀏覽器上一頁／下一頁要有反應（唔可以「撳返回就出咗遊戲」）。

**iframe 面板**（[06-WORLD-UI](06-WORLD-UI.md) §4）：同源，直接 `src="/app/<slug>"`，**唔再帶票**；面板內用 cookie 打 API。面板開唔到 → 改用「內容區換頁」模式（同一條路由），功能唔可以因此用唔到。

---

## 4. Code splitting 與首屏預算

| 目標 | 上限 | 點量 |
|---|---|---|
| 大廳首屏（含 shell、名牌、7 張建物卡） | **≤ 250KB gzip** | 實測 `dist` 對應 chunk |
| 每個 App chunk | **≤ 200KB gzip** | 逐個 App 量 |
| 任一 App 嘅總下載 | **≤ 1MB** | 同上 |
| 共用 `shared/` 首載 | **≤ 120KB gzip** | — |

- 每個 App 必須係**獨立 chunk**：`import()` 動態載入，唔准全部塞入 main bundle。
- 圖片用 sprite sheet＋WebP／AVIF，lazy load。
- **唔准引入遊戲引擎**（Three.js／Phaser 全套）；像素風用 DOM／CSS 已經夠。

---

## 5. 壞一個 App 唔可以拖死全站

| 風險 | 必須做 |
|---|---|
| App chunk 載入失敗 | `import()` 外面包 try/catch → 內容區顯示「呢個場景暫時開唔到 + 重試」；**大廳照用** |
| App 執行時 throw | 每個 App 一個 error boundary；錯誤寫 `gate_audit`，唔彈全站 |
| Deploy 出錯 | 一次 deploy 影響全站 → 所以**上線前必跑**：本地 build＋真機走一次全部 7 張首版卡 |
| 大廳本身壞 | 只有大廳可以拖死全站；所以大廳**零第三方依賴**、唔 import 任何 App |

---

## 6. Deploy 流程

```
改動 → 本地 build → spec_lint + link_lint + 測試 全綠
     → push branch → Vercel preview（自己試 7 張卡）
     → merge main  → production
     → 出事：Vercel promote 上一個 deployment（≤10 分鐘）
```

- **Preview 只開畀自己**（唔准公開分享 preview URL）。
- **Production branch 只有 `main`**。
- 每次 deploy 記錄：改咗邊個 App、影響邊啲路由、回滾方法。
- 資料庫 migration **唔會**因為 promote 舊 deployment 而回滾（[07-DATA-CONTRACT](07-DATA-CONTRACT.md) §1）；DB 要自己 down script。

---

## 7. 同 1.0 嘅關係

- 1.0 repo **全部保留、獨立可用**，2.0 唔 import 佢哋嘅 code。
- 2.0 唔會自動 302 覆蓋 1.0 網址；幾時退 1.0 由你逐個 App 決定（[01-DECISIONS §27](01-DECISIONS.md)）。
- 1.0 嘅 data（例如 4 本 BOOK 嘅本機紀錄）如需搬，按該 App spec §12 做，**唔係自動同步**。

---

## 8. 驗收（M1 完，逐條剔）

- [ ] 全站只有**一個 origin**：由大廳撳入任何 App，URL 只改路徑，host 唔變。
- [ ] 撳建物卡入 App，**名牌／底部導航唔會消失或 reload**。
- [ ] 瀏覽器上一頁由 App 返大廳，**唔會離開遊戲**。
- [ ] 任何一個 App chunk 404／throw，大廳仍然開得返，其他 App 照用。
- [ ] 大廳首屏 ≤ 250KB gzip；每個 App chunk ≤ 200KB。
- [ ] 未登入直打 `/app/<slug>` → 去 `/login?next=…` → 登入後**返到該 App**。
- [ ] 舊格式 `?app=<slug>` → 308 去 `/app/<slug>`。
- [ ] 手機（390px）由大廳到目標功能 ≤ 2 下。
- [ ] `node scripts/spec_lint_v1.0.mjs .` 同 `node scripts/link_lint_v1.0.mjs .` 全綠。

---

## 9. 變更紀錄

| 日期 | 版號 | 改乜 |
|---|---|---|
| 2026-12-05 | 契約 v1 | 初稿：單一 repo／單一 project／一個 origin；repo 結構、路由契約、同頁換 App、chunk 上限、故障隔離、deploy 流程、同 1.0 關係 |

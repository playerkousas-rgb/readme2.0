# v2.0 — 總綱（八層、四個平台部件、一次上架）

> **最新身份／通行決定**：成員提交 SCOUT ID＋名冊姓名、成人領袖／家長提交 Email＋姓名＋密碼，均待管理員核實批准後才可登入；有效 World 帳戶可用所有 App，不逐 App 登記。旅團空間另驗啟用狀態＋roster。遊戲角色名牌與核對姓名分離；App 內權限仍按有效 membership／role 控制。詳見 [01-DECISIONS §14–18](01-DECISIONS.md)。
> **最新世界介面決定（2026-12-04）**：**唔做 3D 世界**；World 用戶介面用 **2D 像素風遊戲大廳**（Town Square 建物卡，點擊進入；在線好友＋底部導航）。見 [01-DECISIONS §24](01-DECISIONS.md)＋[06-WORLD-UI](06-WORLD-UI.md)。
> **2026-11-26 基礎決定仍適用**：2.0 由 0 開始重建；舊 App 逐一叫 Agent 重做；**準備好 2.0 才一次過全部上架**，用戶可以自訂 APP STORE 版面。Scout World 2.0 使用新的 Supabase account，設 production 與 testing 兩個 project；除現有圖書館外，2.0 Apps 共用 production project，按 schema／table、RLS 和 scope 隔離。現有圖書館暫留在另一 Supabase account，不列入短期搬遷。
> 本資料夾係 **2.0 規格包**（唔係 1.0 文件）。根 README **暫時唔改**；2.0 定稿後才寫 `README-2.0.md`。
> 決策紀錄：[01-DECISIONS](01-DECISIONS.md) · 身份契約（只寫一次）：[06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md) · 世界介面：[06-WORLD-UI](06-WORLD-UI.md) · 每個 App 嘅規劃格式：[02-APP-SPEC](02-APP-SPEC.md) · 分類目錄：[03-CATALOG](03-CATALOG.md) · 重建次序：[04-BUILD-ORDER](04-BUILD-ORDER.md)

---

## 0. 一句定位

> **Scout World 2.0 的介面是一個 2D 像素風遊戲世界：成員登入後身處遊戲大廳（Town Square），場景＝建物卡（酒館、公會、任務大廳、試煉之塔、我的部屋…），點擊建物即進入該場景使用相應功能；重點是場景化入口與服務，不是把 Scout World 做成一款要玩的遊戲，也不做 3D 世界／角色走動漫遊。APP STORE、中央身份和共用資料底座都服務於這個世界，而不是產品本身。介面定案見 [06-WORLD-UI](06-WORLD-UI.md)。**

- **一個入口**：Scout World／APP STORE；登入後可開所有上架 App，不逐 App 登記。
- **中央身份**：Scout ID 帳戶或成人 Email 帳戶都要管理員批准才可登入。旅團空間另檢查該空間啟用狀態及使用者 roster；App 內高權限功能再按角色授權。
- **一個 repo 一個 project、共用資料底座**：全部 2.0 App 喺同一個 repo／project（[09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md)），共用新的 World Supabase project；按資料域和授權隔離，不能因共用資料庫而互讀其他 App 私人資料。現有圖書館短期留在另一 Supabase account。
- **一套規格**：每個 App 都用同一份規劃書（[02-APP-SPEC](02-APP-SPEC.md)）＋同一套分類代號，Agent 讀得明、你我對得上。
- **同 1.0 共存，唔係取代**（2026-12-06 拍板，[01-DECISIONS §30](01-DECISIONS.md)）：
  - 2.0 完成前**一個 1.0 用戶都唔搬**；1.0 繼續係全部現有旅團嘅生產系統。
  - 兩者**長期並存**，共用同一批資料後端，只係前端不同；唔設統一切換日。
  - 「唔鍾意 2.0 遊戲感」或「主力用手機」係**合法選擇**，唔係要處理嘅問題 → 2.0 **每個功能都要手機完成得到**。
  - **一體化原則（2026-12-06 最終）**：**可以搬嘅都搬入**——大廳／Store／圖書館／工具×46／BOOK×4／服務平台／信箱／好友全部同源；**只有「有自己 Sheet 同帳密」嘅系統**（BADGE×4、portal×5、區管理、旅系統）用 iframe 跨網域＋第二重登入（[01-DECISIONS §27b](01-DECISIONS.md)）。
  - **1.0 真理倉已廢除（2026-12-06）**：`docs/` 五份規範已按 monorepo 架構**重寫**入 [`10-STANDARDS.md`](10-STANDARDS.md)，其餘 1.0 文件刪除。原因：1.0 假設「一 App 一 repo」，同 2.0 單一 origin 衝突，留低只會令 Agent 混亂。
  - ✅ **資料邊界已解決（2026-12-06）**：旅團類做新前端、**資料唔搬**（永遠住喺旅團自己 Sheet）；SCOUTGAME 的 Supabase 只存遊戲層。詳見 §30.3。

---

## 1. 八層分類（2.0 定稿）

| 層 | 名稱 | 入面有乜 | 邊個用得 | 邊個可改 |
|:--:|---|---|---|---|
| **L0** | **平台層（4 件）** | ① APP STORE 殼 ② 身份核心 ③ ADMIN ④ 通告中心 | 全部人（登入）／ADMIN 只有你 | 只有你 |
| **L1** | **中央生態圈** | 區系統、服務平台（成員）、管理系統、訓練班系統、專章秘書系統 | 區／旅職員、相關領袖 | 各系統負責人 |
| **L2** | **旅團生態圈** | 旅系統、支部 portal ×5、BADGE／進度 ×4、BOOK ×4 | 旅／支部領袖＋成員 | 旅／支部領袖（按授權單位；資料域在共用 World 後端管理） |
| **L3** | **工具 App** | 圖鑑、地圖、繩結、摩斯、定向、遊戲、相片、簡報、**集會類**… | 領袖／成員（權限有小差異） | 你 |
| **L4** | **內容與素材** | 圖卡／PPT／連結、投稿、素材庫 | 公眾睇（如開放） | 你 |
| **L5** | **基礎設施** | API 代理、轉駁器（短連結）、備份、監控、測試環境、成本 | — | 你 |
| **L6** | **AI** | GEMINI（統合輔助平台） | 你／領袖（**假設會漏，見 §5**） | 你 |
| **L7** | **治理** | 真理倉規則、App 規格、版號、審計、私隱 | Agent／你 | 你 |

**分類三鐵律**：
1. **一個 App 只屬一層**（唔准「又 portal 又 App」）。
2. **L0 永遠只有 4 件**；多一件就代表有嘢未想清楚。
3. **資料權限由資料所屬系統後端負責**；唔可以直接寫對方 DB。所有面向 World 用戶的 App 接中央身份；旅團空間再驗 roster／role。跨系統交換要經明確 API／授權並由後端驗證。

---

## 2. 你嘅五項 → 八層（含本次修正）

| 你講 | 2.0 位置 | 本次修正 |
|---|---|---|
| ① 中央 PORTAL 圈（區／服務平台／管理／訓練班／專章秘書） | L1 | 保持 5 個系統，但**各自獨立**，唔互相嵌 |
| ② 旅團 PORTAL 圈（旅／支部×5／BADGE／BOOK） | L2 | ✅ 確認 5 支部；**小童軍只有「年資徽章」**，所以冇進度／BOOK／徽章系統（§3） |
| ③ 普通 App（領袖／成員權限） | L3 | **集會類（meeting）由 L2 移入 L3**（你定案：做得唔好，要重做，當普通 App） |
| ④ APP STORE 統一入口 | L0-① | 保持；**唔買網域**，所以用「60 秒票」而唔係共用 cookie（§4） |
| ⑤ ADMIN 統一後台 | L0-③ | 共用 World 審批、App 回報／投稿審核、讚好／收藏分析、roster 與 audit；App 頁底入口只作捷徑，不取代登入／scope 驗證 |
| （補）GEMINI | L6 | 你定案：Canvas 類**分享即漏**，所以唔當入口、唔放機密（§5） |
| （新）**一次上架＋用戶自訂版面** | L0-① | **新功能**：`user_app_prefs`（擺位／分類／要唔要）＋用「可見性」做灰度（§7） |

---

## 3. 小童軍（`gh`）：唔係「少一個系統」，係另一種進度

你講：小童軍按**進團年資**每年一隻（徽章），所以冇進度追蹤。

**2.0 做法**：小童軍**唔需要**進度 App／BOOK／徽章 App；佢要嘅係「**年資記錄**」：

- 資料：`joined_at`（入團日）＋每年自動計「第 N 年」＋你（或支部領袖）標「已頒發」。
- 放邊：**支部 portal 內一頁**（唔另開 App），因為只需要 3 個欄位。
- 好處：唔會為咗一個 badge 開第 5 個系統；亦唔會扮佢有進度系統。

| 支部 | portal | 集會（L3） | 年資記錄 | 徽章 | 進度 | BOOK |
|---|:--:|:--:|:--:|:--:|:--:|:--:|
| 小童軍 `gh` | ✅ | ✅ | ✅（portal 內） | — | — | — |
| 幼童軍 `cubs` | ✅ | ✅ | — | ✅ | ✅ | ✅ |
| 童軍 `scout` | ✅ | ✅ | — | ✅ | ✅ | ✅ |
| 深資 `vs` | ✅ | ✅ | — | ✅ | ✅ | ✅ |
| 樂行 `rs` | ✅ | ✅ | — | ✅ | ✅ | ✅ |

> **合併機會**：5 個支部 portal、4 個 BOOK、4 個 BADGE（同時負責進度）、4–5 個集會，共約 18 個 repo → 4 個 App；集會屬 L3。詳見 [03-CATALOG](03-CATALOG.md) §3。

---

## 4. 唔買網域 → 三個必然後果（要接受，唔好當 bug）

**部署模型（2026-12-05 修訂，推翻 A5 一 App 一子網域）**

> **2.0 ＝ 一個 repo、一個 Vercel project、一個 origin。** 全部 App 喺同一網域、用路徑 `/app/<slug>` 分開。詳見 [09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md)。

| 舊問題（A5 時代） | 同一個子網域之後 |
|---|---|
| cookie 唔可以共用（PSL：每個 `*.vercel.app` 係獨立 site） | ✅ **一條 World session cookie 通行**（同源） |
| PWA 要逐個裝 | ✅ **1 個 PWA、1 次加主畫面** |
| 「唯一入口」只能做軟閘 | ✅ 路由由 server 判；直打任何 `/app/<slug>` 都要 session |
| 用戶要跳來跳去、風格散 | ✅ 同一個 shell、同一套 tokens、內容區換頁 |

**為何可以這樣做**：PSL 只管**唔同子網域之間**。同一個子網域嘅唔同**路徑**（`world.vercel.app/app/knots` 同 `/app/book`）係**完全同源**——「唔買網域」完全唔妨礙用路徑分 App。舊 A5 把「冇網域」推論成「必須一 App 一子網域」，係循環論證，已於 2026-12-05 推翻（[01-DECISIONS §27](01-DECISIONS.md)）。

**代價（要接受，唔好當 bug）**

| 代價 | 緩解 |
|---|---|
| 一次 deploy 影響全站 | 每 App 獨立 chunk＋error boundary；壞一個 App 唔拖死大廳（[09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md) §5） |
| 冇獨立部署 | 真需要時才拆出去（同網域＋rewrites），唔係而家 |
| 建置時間隨 App 增加 | 惰性路由＋按 App 分 chunk；首屏預算見 §2.1 |

**1.0 唔受影響**：1.0 repo 全部保留、繼續獨立可用；2.0 唔 import 1.0 code，亦唔會自動覆蓋 1.0 網址。幾時退 1.0 由你逐個 App 決定（[01-DECISIONS §27](01-DECISIONS.md)）。

**World 身份**：用戶以已批准的 SCOUT ID 或成人 Email 帳戶登入一次，建立一條 World session（8 小時），**全部 App 共用同一條**。旅團空間在同一 session 上額外檢查「空間已啟用＋帳戶在該旅團 roster」。所有 2.0 Apps 共用新的 World Supabase project；現有圖書館暫留舊 Supabase account，短期不遷移。

---

## 5. GEMINI（L6）：當「會漏」嚟設計

你講：**係 Canvas 類，A 登入開到，就可以分享俾未登入嘅 B**。

**結論（寫死，免得日後有人以為加咗閘就安全）**：

1. GEMINI **唔係入口**，只係 L6 工具；APP STORE 唔會靠佢做任何把關。
2. **唔可以**放任何「只有某啲人應該睇到」嘅資料（名單、成績、個人資料、收費）。要放，就當「已公開」。
3. 可以加「登入先開得」嘅門面（減少路人），但**唔可以**當成保護；文檔要寫明「可被分享繞過」。
4. 如果日後真要有保護嘅 AI 功能 → 要**重寫成有後端嘅 App**（API key 喺 server、資料喺 DB、每次請求驗票），唔可以靠單檔 HTML。

---

## 6. Scout World 帳戶申請、批准與通行（2026-11-28 最新規則）

### 6.1 兩種 World 身份申請

| 身份 | 申請方式 | 批准前 | 批准後登入 | 權限來源 |
|---|---|---|---|---|
| **SCOUT ID 帳戶**（童軍／成員） | 提交 SCOUT ID＋名冊姓名供管理員核對 | 不能登入 World | 批准後以 SCOUT ID＋一次性啟用碼啟用，首次登入強制設密碼（[06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md) §2） | 已批准帳戶＋所屬空間 roster／role；核對姓名不公開 |
| **成人 Email 帳戶**（領袖／家長） | 提交 Email＋姓名＋自設密碼，狀態 `pending` | 不能登入 World | 批准後以 Email＋密碼登入；不使用 OTP | 已批准 Email 帳戶＋逐單位 role／membership；家長不自動等同領袖；申請姓名不公開 |

- World 名單只接受管理員批准為 `active` 的帳戶。任何人只提交表單或有 Email，都不代表已獲准登入／取得領袖權限。
- 姓名／SCOUT ID 或 Email 申請資料只作管理員核對，不得帶入角色名牌或公開 profile。Email 所有權如何在不使用 OTP／Magic Link 下核實、同一成人同時持有 SCOUT ID 和 Email 時如何連結為同一人，仍是開工前待定事項；不能把自填 Email 當已驗證身份。
- 管理員批准成人帳戶時，需在明確的旅團／支部 membership 上配置 `leader` 或 `parent` 等範圍角色。領袖功能只按該有效 scope 授權，不因 Email 登記而全站開放。

### 6.2 所有 App 與旅團空間的通行

- 有效 World 帳戶可開啟所有 App Store 上架 App；**不需要逐 App 登記**。App Store 是目錄／入口；獨立 App 保留自己的部署和資料。
- 旅團空間必須先登記並啟用；使用者亦必須在所選旅團空間的 roster 有有效記錄，兩者同時成立才可進入。這是二層授權，不是再次登入／MFA。
- 進入 App 不等於可用其中所有高權限功能；領袖／管理操作仍檢查該帳戶的有效 role／scope。World 社交功能可發公共貼文、私訊、留言公告，但不因此可讀別人的 Scout Book 或進度。

### 6.3 World 角色名牌與額外個人資料

- 按 online game 角色方式：World 共用社交／角色場景中，已登入成員可看到彼此的角色名稱與基本身份標籤（如 member／leader／parent），顯示在角色頭頂或社交內容旁；不是匿名公開頁。
- 名稱是虛擬角色名，不要求法定全名；正式角色由管理員／獲授權單位管理者核發，成員不能自行把自己改成 leader。名牌只供辨識，不授予 App 權限。
- 想了解更多時再開角色資料卡；額外欄位由本人逐項選擇公開對象，預設全部不公開，可設全 World、同一有效單位或只自己，並可撤回。未成年成員可自行決定虛擬角色及額外資料的公開程度。
- 不展示 Email、SCOUT ID、電話、住址、出生日期、家長子女連結、內部 admin/scope、Scout Book、徽章或進度。詳細規則見 [`01-DECISIONS §18`](01-DECISIONS.md)。

### 6.4 尚保留的登入安全決定

延續已確認的免 OTP 方向、密碼雜湊、登入失敗鎖定、單帳戶單活躍 session、管理員停用／撤銷及審計。原 1.0 `docs/61`（已刪）的「完全無 Email、只由 ADMIN 開戶、無自助申請」舊稿已部分過時；SQL 範本 v1.1 不可直接視為此新模型的可執行規格，需先更新資料模型與審批流程。

**營運面要準備**：申請狀態／批准或拒絕／所屬旅團管理／密碼重設／踢下線／停用／審計；不要把「批准登入」和「授予領袖角色」混成一個按鈕。

---

## 7. 一次上架＋用戶自訂版面（本次新增需求）

你講：**2.0 唔逐個推，全部直接上架，讓用戶自訂自己嘅 APP STORE 擺位／分類／要唔要。**

### 7.1 資料模型（新表）

```sql
create table public.user_app_prefs (
  account_id uuid not null references public.world_accounts(id) on delete cascade,
  app_slug  text not null,
  visible   boolean not null default true,   -- 唔要就隱藏（唔等於冇權限）
  pinned    boolean not null default false,  -- 釘去「我的最愛」
  grp       text,                            -- 用戶自訂分類（我自己叫「常用」「訓練」）
  sort      int  not null default 0,
  updated_at timestamptz not null default now(),
  primary key (account_id, app_slug)
);
```

- **目錄版面**可按角色 × 單位提供預設排序，但所有有效 World 帳戶都可開啟所有已上架 App；個人隱藏／收藏只改自己的版面，不是授權規則。
- 用戶改嘅只係**自己嗰份**，唔影響其他人。
- App 入口不按個人 scope 隱藏；App 內的領袖／管理按鈕與敏感資料才由後端按有效 role、membership 和資料權限檢查。

### 7.2 上架、試用與全員通行

- 2.0 正式上架後，所有有效 World 帳戶都能開啟所有已上架 App；不設逐人 App Store 登記／逐旅開權。
- 上線前仍可用 preview／測試環境做內部驗收；這是尚未發布，不是某些正式用戶要額外登記。
- 出事時管理員可全域暫停某 App（`apps.status='paused'`／`access_mode='closed'`）。App 恢復上架後，World 成員通行規則仍一致。
- 對所有人開放 App 入口，不代表放開該 App 的領袖功能、管理操作或私人資料；這些仍由 App 後端按角色／旅團 membership 授權。

> 「全部 App 通行」係平台入口政策；角色權限係 App 內操作政策，兩者不可混為一談。

### 7.3 共用後台與互動功能

- 每個 App copyright 附近提供低調入口：PIN 只開該 App 的白名單短文案／排版快速編輯；完整 ADMIN 是獨立 `admin` repo／不列入 App Store，另用 World SSO＋scope 管理。
- 每個 App 共用回報／意見、加入主畫面、讚好／收藏操作；作品／網站／教材集中到 World 投稿中心，先審核再發布。
- 管理後台預設只睇讚好／收藏**匯總數字**；查看核對姓名／角色名稱須 `engagement:read`＋寫明用途＋audit（B8）；普通用戶不看他人收藏名單，介面要清楚告知管理員可見。
- 前端快速編輯 PIN 可改預先允許的短文案／排版設定；真正的 ADMIN 一律使用管理者自己的 World 帳戶和明確 scope，PIN 不能查看／修改帳戶、回報、投稿、互動姓名或權限。

### 7.4 上架前必須有嘅三樣（否則「一次上架」＝一次死晒）

- **回滾**：Vercel 每個專案可 promote 舊 deployment；你要識 **10 分鐘內**回到上一版（A7 統一時限）。
- **分組測試**：至少 1 個旅 + 1 個支部做 pilot（唔係你自己一個人試）。
- **App 停用開關**：`apps.access_mode='closed'` 可關閉已上架 App 的 World 入口（enum 見 [06-IDENTITY-CONTRACT §12](06-IDENTITY-CONTRACT.md)；1.0 統管原理已被場景註冊取代，見 [06-WORLD-UI](06-WORLD-UI.md) §6）；各 App 私隱資料後端仍須獨立 fail-closed，APP STORE 關入口唔等於後端安全閘。

---

## 8. 成功標準（2.0 算完成嘅定義）

| # | 標準 | 量度 |
|:--:|---|---|
| 1 | World 身份只需登入一次 | Scout ID 或已批准成人 Email 帳戶可進 World；所有已上架 App 都能由 World 開啟，不用逐 App 登記 |
| 2 | World 帳戶同一時間只 1 部機 | SCOUT ID 與成人 Email 帳戶共用同一單活躍 session 規則；第二部機登入 → 第一部 ≤60 秒被踢 |
| 3 | World roster 與旅團空間名單分開 | World 帳戶先經管理員批准；旅團空間亦須已登記啟用，帳戶並在該旅團 roster 才可進入 |
| 4 | 每個 App 都有同一份規格 | `v2/apps/<slug>.md` 100% 有齊 [02-APP-SPEC](02-APP-SPEC.md) 必填欄 |
| 5 | App 入口全員通行、內部功能受角色控制 | 所有 World 成員可開 App；領袖／管理功能依有效 membership／role，敏感資料由所屬 App 後端授權 |
| 6 | 出事 10 分鐘內可回滾 | 你實測過一次 promote 舊版 |
| 7 | 通告要登入但 Push 仍然到 | 舊訂閱用戶完成遷移（或明確接受流失） |
| 8 | 全 App 共用設計／操作 | 每個 App 使用同一 shell 與 common actions；回報、安裝、讚好／收藏可用；投稿送到 World 中央投稿中心 |
| 8a | **全程唔跳網域** | 由大廳到任何 App，host 唔變（只有路徑變）；名牌／底部導航唔 reload；上一頁返得大廳（[09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md) §8） |
| 9 | 管理後台與前端快速編輯分開 | 快速編輯 PIN 只改白名單 public text/layout；獨立 admin repo 以 World SSO／scope 管理，所有操作留 audit |

---

## 9. 2.0 唔做（寫死，免得 Agent 又建議）

- ❌ 唔做即時生效的自由註冊、Email OTP、Magic Link、Google 登入；SCOUT ID 及成人 Email 申請都要管理員批准後才可登入。
- ❌ 唔買自訂網域（但**用同一個 `*.vercel.app` 子網域＋路徑**分 App，所以有一條 cookie 通行——2026-12-05 修訂）。
- ❌ 唔把約 70 個 App 塞入**一個 bundle／一個頁面**（咁樣首屏會爆、一改就全爛）。✅ 但**係一個 repo、一個 project**，每個 App 獨立 chunk、按需載入（[09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md) §4）。
- ❌ 唔再「一個 App 一個 Vercel project／子網域」（A5 已推翻，[01-DECISIONS §27](01-DECISIONS.md)）。
- ❌ 唔用 GEMINI 做入口，亦唔靠佢保護任何資料。
- ❌ 唔為改名而改現有 91 個 repo 名（會壞連結；用分類表做真相）。

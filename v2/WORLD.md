# SCOUT WORLD

> **呢份係真理。** 其他一切由呢份導出。
>
> **唔需要問「為什麼」。** 規格就係答案。
> **唔需要向外求證。** 呢份冇寫 → 停手問，唔准自己發明。
> **唔需要知道有咩曾經存在。** 只有呢個世界。

---

# 一、世界

所有系統，一個遊戲。撳一撳入到。唔跳網址，唔打幾次密碼。

## 1.0 骨架

建物 ＋ 四個位 ＋ 後門 = **骨架**。

| 版本 | 骨架 |
|---|---|
| PATCH | 唔變 |
| MINOR | 唔變（只加傢俱）|
| **MAJOR** | **先可以加建物／改位** |

**同一 MAJOR 內，世界地圖唔變。**

## 1.1 九個位

**每座只答一個動詞。** 兩個動詞＝要拆兩座；一個動詞都答唔到＝呢件嘢唔屬於世界。

| 鍵 | 建物 | 動詞 | 卡 | 入到去你答緊 | 收邊類傢俱 |
|---|----|:--:|:--:|---|---|
| `gate` | 城門 CITY GATE | **入** | — | 我係邊個 | 登入、開戶、身份 |
| `mailbox` | 郵箱 MAILBOX | **寄** | ✅ | 我要同邊個講 | 信件、回報、意見、投稿 |
| `tavern` | 酒館 TAVERN | **傾** | ✅ | 我同邊個傾 | 交友、聊天、好友、動態 |
| `guildhall` | 冒險工會 GUILD HALL | **歸** | ✅ | 我屬邊個 | 旅團、支部、名冊、角色 |
| `missionhall` | 任務大廳 MISSION HALL | **做** | ✅ | 我要做乜 | 任務、集會、活動、點名、訓練班、**進度考核** |
| `badgehouse` | BADGEHOUSE（我的家）| **藏** | ✅ | 我收藏咗啲乜 | 角色面板、BOOK、徽章、設定 |
| `store` | 裝備店 EQUIPMENT STORE | **搵** | ✅ | 有咩可以用 | App、工具、素材、範本 |
| `portal` | 異界之門 OTHERWORLD GATE | **通** | ✅ | 我要出去邊 | GEMINI、外部 App、BADGE（三道門）|
| `library` | 圖書館 LIBRARY | **讀** | ✅ | 有咩公布 | 通告、文件、規章、教學 |

**九個位：8 座出卡 ＋ 1 個唔出卡（`gate`）。** 永遠係呢九個。

**唔准加第十個。** 加＝有一個動詞未想清楚＝拆錯咗。停手問。

**冇「試煉之塔」。** 考核係任務嘅結果，唔係一個地方。喺任務大廳做任務＝做進度＝考進度章。

**BADGEHOUSE 屋內三處**：

| 位 | 放乜 |
|---|---|
| 佈告欄 | 角色面板（LV、身份、進度條）—— 一入屋就見到 |
| 架 | BOOK×4（一本一支部分冊）|
| 櫃台 | 設定、私隱、密碼、家長連結 |

## 1.1a 卡

**一張卡 ＝ 一座建物。永遠冇例外。**

| 有卡 | 冇卡 |
|---|---|
| 8 座建物 | `gate` |
| 撳卡＝入去 | 入口，唔使卡 |

**App 冇自己張卡。** App 住喺建物入面，係一件傢俱。

**BOOK 唔係一張卡，係 BADGEHOUSE 架上嘅一件嘢。** 你入 BADGEHOUSE 就見到。

## 1.1b 異界之門：一個門，三道

`portal` 有三道門，**同一個動詞「通」**，所以係一座，唔係三座。

| 門 | 通去 | 出唔出站 | 鎖 |
|---|---|:--:|:--:|
| 第一道 | GEMINI | ❌ 站內 | 冇 |
| 第二道 | 外部 App／連結 | ✅ 出站 | 冇 |
| **第三道** | **BADGE（正式紀錄）** | ✅ 出站 | **門匙**（§4.12）|

**三道門，一座建物。** 唔准拆做三座建物——三個都係「出去」，就係一個動詞。

## 1.2 一座建物有四個位

每座建物內部固定四個位。**傢俱嘅形狀決定佢去邊個位。**

| 位 | 形狀 | 收 | 例 |
|---|---|---|
| **佈告欄** | 睇 only，唔使輸入 | 清單、公告、名次、地圖 | 通告、排行榜、名冊 |
| **櫃台** | 要輸入／要交 | 表單、申請、提交、查詢 | 登記、請假、查詢進度 |
| **架** | 陳列，一件一件 | 卡片、工具、範本、紀錄 | 工具卡、BOOK 條目、素材 |
| **檯** | 多人**喺同一間屋**同時做同一件事 | 協作、計分、排隊 | 集會計分、點名、組隊 |

**位鍵**：`bulletin` `counter` `shelf` `table`

**後門**：每座都有，只係領袖／職員入得。**管理唔係一座建物，係每座嘅後門。**

**郵箱**：`building: mailbox`。有卡（大廳見到）；**同時**底部導航 icon 永遠可達。

## 1.2a 組隊：三件事，三個位

**「組隊」唔係一個動作，係三個。**

| 階段 | 做緊乜 | 邊座 | 邊個位 |
|---|---|:--:|:--:|
| **一、搵隊友** | 我開個徵求：想考遠足，缺 2 人 | **酒館** `tavern` | **佈告欄** |
| **二、傾細節** | 私聊：幾時、邊度、帶乜 | **酒館** `tavern` | 聊天 |
| **三、報名埋班** | 開一個任務，成員加入 | **任務大廳** `missionhall` | **檯** |

**判準一句**：

> **要唔要留紀錄？**
> 唔要 → 酒館（講完就算）
> 要 → 任務大廳（有任務、有進度、有簽核）

**「我搵緊人」係社交。** 入酒館。
**「我哋呢隊人要做呢件事」係任務。** 入任務大廳。

**同一件遠足**：酒館搵人 → 任務大廳開任務 → 完成 → 進度 → 考章。

## 1.2b 三個位唔准混

| 位 | 只可以 | 唔可以 |
|---|---|---|
| 酒館佈告欄 | 徵求、招募、揪人 | 記進度、簽核 |
| 任務大廳檯 | 已成團嘅任務 | 公開招募（未成團）|
| 任務大廳佈告欄 | 有咩任務、進度 | 傾閒偈 |

**酒館嘅嘢會過期，任務大廳嘅嘢會留低。**

| | 期限 |
|---|---|
| 酒館徵求 | 預設 **7 日**自動落架；可續期 |
| 任務 | 到你哋完成為止 |

**徵求落架 ≠ 消失。** 開徵求嘅人仍然見到自己開過乜。

## 1.3 放一件嘢入去＝答三條

| # | 問題 | 得出 |
|:--:|---|---|
| 1 | 呢件嘢畀人**做**乜？（動詞）| → 邊座（§1.1）|
| 2 | 畀邊個**用**？（全體／成員／領袖／區）| → 前廳／內室／後門 |
| 3 | 佢係**睇**、**交**、**陳列**、**協作**？| → 佈告欄／櫃台／架／檯（§1.2）|

**三條答完＝位置唯一。** 冇得商量，冇得「兩邊都放」。

**三條有任何一條答唔到 → 呢件嘢未想清楚，唔准上架。**

## 1.3a 建物 vs 傢俱

| | 建物 | 傢俱 |
|---|---|---|
| 係乜 | **結構**：一個動詞、四個位 | **內容**：填滿四個位嘅嘢 |
| 邊個定 | 本節。**唔准改。** | 逐件由用戶決定「加」定「重構」 |
| 改動 | **只可以 MAJOR** | 任何版本 |
| 升版 | 規格 **MAJOR** | 規格 **MINOR**（PATCH 修正）|
| 要改 | WORLD ＋ CHANGELOG | 只填 `apps` 表 |
| 數量 | **永遠 9 個位** | 冇上限；退役號唔重用 |
| 例 | 圖書館 | 通告、規章、教學 |

**加傢俱唔使問。加建物要開新 MAJOR。**

**建物唔夠位 = 設計錯。傢俱放唔入 = 傢俱未定義清楚。**

## 1.4 大廳佈局

| 部位 | 規則 |
|---|---|
| 建物卡 | 390px 兩欄；≥44px 觸控 |
| 卡面 | 像素立面 ＋ 中英名 ＋ **一個動詞** ＋ 入口 |
| 首版 | **7 卡**。冇卡＝未起好，**唔顯示灰卡** |
| 底部導航 | 5 格；第 1 格永遠係大廳；其餘 4 格用戶自訂 |
| 郵箱 | 有卡；**同時**導航 icon 永遠可達，唔准收埋 |

## 1.5 五件

| # | 部件 |
|:--:|---|
| 1 | 頂部名牌：角色名 ＋ 身份標籤（**唔顯示**姓名／Email／SCOUT ID）|
| 2 | 場景大廳：建物卡 grid，≥44px 觸控 |
| 3 | 在線好友欄 |
| 4 | 底部導航 ＋ **郵箱 icon 固定可達** |
| 5 | 像素裝飾（`prefers-reduced-motion` 可關）|

## 1.6 唔做

❌ 3D ❌ 等角 3D ❌ 角色走動漫遊 ❌ 遊戲引擎 ❌ 第十個位

**像素風用 CSS ＋ canvas。**

## 1.7 遊戲化邊界

LV／經驗／心心／寵物／冒險日誌 = **導航與表達**。

唔影響權限、唔代表正式紀錄、唔換任何資格。

正式紀錄只有 **BOOK／BADGE**。遊戲數據**唔准**混入童軍資料表。

---

# 二、三類系統

**問一句：呢個系統嘅資料喺邊個手上？**

| 資料喺邊 | 位置 | 登入 |
|---|---|---|
| **我哋**（Supabase）| `/app/<slug>` | 一條 session |
| **對方**（自己有 Sheet／帳密）| 對方網域 iframe | 兩重 |
| **冇資料**（純工具）| `/app/<slug>` | 一條 session |

**冇第四類。**

## 2.1 第一類：我哋有資料

大廳、Store、圖書館、信箱、好友、名牌、BOOK、服務平台、工具。

## 2.2 第二類：對方有資料

BADGE、支部 portal、區系統、旅系統、管理系統。

**兩重登入唔係技術問題，係信任問題。** 遊戲帳密全部喺 GM 手；如果 SCOUTGAME 可以代簽入旅團，旅團觀感上已失去控制權。

## 2.3 第三類：冇資料

繩結、摩斯、圖鑑、地圖、定向。零後端，可離線。

---

# 三、架構

## 3.1 一個 origin

一個 repo。一個 Vercel project。一個網域。

```
/app/<slug>        ← 所有同源 App
/api/rpc/<name>    ← 所有外部系統端點
```

**由大廳撳入任何 App，host 唔變。**

## 3.2 Repo

```
app/              大廳（PLAT-01）
  lobby/          建物卡、場景註冊
  shell/          名牌、導航、信箱
  assets/         sprites、tokens
apps/<slug>/      每個 App 一資料夾
shared/           ui / panel / session / api-client
api/              auth / session / rpc / apps
db/
  migrations/
  policies/
v2/               規格（唯讀）
```

**硬規矩**：

1. `apps/<slug>/` 唔准 import 另一個 App 嘅檔。要共用 → `shared/`。
2. `apps/<slug>/` 唔准自己寫登入／判角色 → 用 `shared/session`。
3. `apps/<slug>/` CSS 唔准用全域選擇器（`body`、`:root` 除外）。
4. 規格只在 `v2/apps/<slug>.md`；`apps/<slug>/SPEC.md` 只可以係連結。

## 3.3 路由

| 路徑 | 內容 |
|---|---|
| `/` | 大廳 |
| `/login` | 遊戲式登入（title screen）|
| `/apply/member`、`/apply/adult` | 申請 |
| `/app/<slug>` | App |
| `/app/<slug>/<sub>` | App 深層 |
| `/people` | 角色名錄 |
| `/mail` | 信箱 |
| `/api/*` | 全部 API |

**深層連結**：`/app/circulars/notice/<id>`。路徑係唯一標識，唔用 query。
**舊格式** `?app=<slug>` → 308 去 `/app/<slug>`。

## 3.4 同頁換 App

大廳係一個 shell，只有內容區換：

```
┌────────────────────────┐
│ 名牌 / 在線 / 信箱      │ ← 唔 reload
├────────────────────────┤
│   內容區：大廳 or App   │ ← 只有呢格換
├────────────────────────┤
│ Home 公會 酒館 任務 我房間│ ← 唔 reload
└────────────────────────┘
```

- History API（`pushState`／`popstate`），唔用全頁跳。
- 第一次入某 App 才 `import()` 佢個 chunk。
- 上一頁／下一頁要 work。唔可以「撳返回就出咗遊戲」。

## 3.5 三種呈現

| 模式 | 用喺 |
|---|---|
| **面板** | 個人面板類（BOOK、我的部屋、信箱明細）—— 同源 iframe，關閉即 destroy |
| **內容區換頁** | 多數 App |
| **全屏** | 地圖、相片編輯、簡報 —— 仍然在遊戲內 |

**面板開唔到 → 改用內容區換頁。功能唔可以因此用唔到。**

## 3.6 體積

| 目標 | 上限 |
|---|---|
| 大廳首屏（含 shell、名牌、7 卡）| **250KB gzip** |
| 每個 App chunk | **200KB gzip** |
| 任一 App 總下載 | **1MB** |
| 共用 `shared/` 首載 | **120KB** |
| 單張內容圖 | 120KB |
| 圖標 9 檔 | 260KB |

**大廳零第三方依賴。** 大廳壞 = 全站壞。

## 3.7 壞一個 App 唔可以拖死全站

| 風險 | 必須做 |
|---|---|
| App chunk 載入失敗 | `import()` 包 try/catch → 內容區顯示「暫時開唔到＋重試」；大廳照用 |
| App throw | 每個 App 一個 error boundary；錯誤寫 `gate_audit` |
| Deploy 出錯 | 上線前必跑：本地 build ＋ 真機走 7 張卡 |
| 大廳壞 | 大廳零依賴、唔 import 任何 App |

## 3.8 技術選型

| 層 | 揀 |
|---|---|
| 大廳／shell | **零依賴**（原生 ES Modules ＋ CSS）|
| 工具 App（細）| 原生 ES Modules |
| 複雜 App | 可用框架，但必須 lazy load ＋ 符合 chunk 預算。**Preact 4KB／Svelte 2KB** |
| 樣式 | CSS 變數 ＋ 原生 CSS |
| 型別 | **TypeScript ＋ Zod** |
| 資料 | **Supabase 直連 ＋ RLS** |
| 3D／遊戲引擎 | ❌ 唔用 |

**判斷方法**：計 chunk 預算 → 框架幾大 → 幫手 > 體積？

---

# 四、身份

## 4.1 四條鐵則

1. **票只證明身份。** 唔證明權限。
2. **權限即時查。** 每次驗現值（status／membership／role），唔靠 cookie 內容。
3. **冇憑證＝拒絕。** 唔係「冇憑證＝放行」。
4. **代理永不代匿名請求用憑證。**

## 4.2 認證：passkey-first

| 次序 | 方式 | 用喺 |
|:--:|---|---|
| 1 | **Passkey（WebAuthn）** | 所有 |
| 2 | 一次性啟用碼 | 成員首次登入 |
| 3 | 密碼（fallback）| 舊裝置。**預設唔啟用** |

**流程**：批准 → 產生一次性啟用碼（只存 hash、7 日、用一次即廢）→ 領袖線下交付 → 首次登入 → **強制註冊 passkey** → 啟用碼作廢。

**唔准**：自己寫密碼 hash 邏輯、電郵 6 位驗證碼重設、管理員讀密碼。

**遺失 passkey** → 領袖線下發新啟用碼。**唔係**電郵重設。

## 4.3 Session

- Cookie `world_session`，`HttpOnly; Secure; SameSite=Lax; Path=/`
- 8 小時，滑動續期
- **單活躍 session**：新登入踢舊（≤60 秒）
- **一條 cookie 全站通行**。唔再逐 App 種 cookie、唔再跨 origin 換票
- 被踢感知：shell 每 60 秒 `GET /api/session/status`
- 改密碼／登出全部 → 撤銷全部 session

## 4.4 帳戶

| 身份 | 申請 | 批准後 |
|---|---|---|
| SCOUT ID 成員 | `/apply/member`：SCOUT ID ＋ 名冊姓名 | 一次性啟用碼 → passkey |
| 成人（領袖／家長）| `/apply/adult`：Email ＋ 姓名 | 一次性啟用碼 → passkey |

**批准前一律 `pending`，唔可以登入。**

## 4.5 兩層資格

1. **World 帳戶** 已批准
2. **旅團 space** 已啟用 ＋ 帳戶在 roster

兩者成立才入得旅團空間。**唔係第二次登入。**

## 4.6 角色

`owner`（GM＝用戶本人）｜`admin`｜`leader`｜`member`｜`parent`｜`temp_guest`

**角色只由後端查表決定。永不讀請求欄位。**

## 4.7 名牌與私隱

| 顯示 | 唔顯示 |
|---|---|
| 角色名 | 核對姓名 |
| 身份標籤 | Email |
| 本人 opt-in 欄位 | SCOUT ID |

在線列表只顯示角色名。點開資料卡才見 opt-in 欄位。清單唔公開俾未登入。

## 4.8 外部系統接駁

**冇 `/api/proxy`。冇轉發。**

```
第一類：前端 → Supabase（RLS）→ Postgres
第二類：前端 → /api/rpc/<name>（型別端點）→ 對方系統
```

**冇「action 字串」→ 冇「白名單漏某字串」。**
端點係檔案，唔存在 = 404（框架行為，唔需要自己寫）。

三重限制（只用於 `/api/rpc/*`）：

| 限制 | 值 |
|---|---|
| session | 冇 → 401，**零上游 fetch** |
| schema | 多出欄位自動拒 |
| 限流 | 20 次／10 分鐘／IP（公開寫入）|
| body | ≤4.5MB |
| timeout | 15 秒 |
| 錯誤 | 只回 `{code:'UPSTREAM'}`，唔回原文 |

## 4.9 型別驅動

**一份 schema 出全部。**

```ts
// contracts/badge.ts —— 唯一真理
export const LoadTroopProgressIn = z.object({
  troopId: z.string().regex(/^\d{4}$/),
});
export const LoadTroopProgressOut = z.object({
  members: z.array(z.object({ id: z.string(), name: z.string(), ymis: z.string() })),
});
```

```ts
// app/api/rpc/loadTroopProgress/route.ts
export async function POST(req: Request) {
  const session = await requireSession();                      // 鐵則 3
  const input = LoadTroopProgressIn.parse(await req.json());   // 型別驗證
  const out = await call(input, { actor: session.sub });       // 角色查表
  return Response.json(LoadTroopProgressOut.parse(out));       // 回傳也驗
}
```

```ts
// 前端 —— 型別自動對上
const data = await rpc.loadTroopProgress({ troopId: '0042' });
//    ^? LoadTroopProgressOut
```

**同一份 schema 同時係**：server 驗證、client 型別、測試 fixture、API 文件。

## 4.10 Break-glass

`SUPER_KEY`：env-only、一次 60 秒 ticket、三樣權限（重設密碼／解鎖／唯讀診斷）。

缺 env → **404**。**零痕跡**（用戶拍板）。

> 日常路徑**要**寫紀錄。只有 break-glass 零痕跡。
> **唔存在嘅路徑 → 零痕跡；存在嘅路徑 → 有紀錄。**

## 4.11 好友卡片

**加好友要雙方同意，冇例外。**

```
我撳「加好友」
    ↓
輸入對方 SCOUT ID 或 Email
    ↓
系統發邀請（對方喺郵箱收到）
    ↓
對方確認 ← 冇呢步，入唔到對方屋企
    ↓
成為好友
```

| 規則 | |
|---|---|
| 點知對方 SCOUT ID | **現實交換卡片**，或對方自己講 |
| 卡片 | 一張實體卡：姓名／SCOUT ID／旅團。**冇 QR、冇掃碼。** |
| 邀請去邊 | `mailbox`（郵箱） |
| 唔確認 | 永遠唔會成為好友 |
| 封鎖 | 對方唔可以再發邀請 |

**好友睇得到**：對方 BADGEHOUSE 嘅公開部分（徽章陳列）。
**好友睇唔到**：私人設定、密碼、家長連結。

## 4.12 門匙（第三道門 ＋ BOOK 匯出）

**兩個動作要第二條鎖匙。同一條匙。**

| 動作 | 為乜 |
|---|---|
| 過第三道門（BADGE）| 正式紀錄係對外系統，唔可以隨手開 |
| BOOK 匯出／匯入 | 一份完整紀錄冊，等同身份證明 |

| 規則 | |
|---|---|
| 匙 | 6 位數字。**唔係登入密碼**，係門匙 |
| 存 | 只存 hash（同密碼同一套）|
| 幾時要 | 每次做呢兩個動作都要輸入 |
| 錯 5 次 | 鎖 15 分鐘 |
| 重設 | 由領袖重設（同密碼一樣）|
| 遺失 | 冇「找回」。只可以重設 |

**門匙同登入密碼係兩樣嘢。** 登入咗 ≠ 有門匙。

---

# 五、資料

## 5.1 兩條鐵則

1. **共用 project ≠ 共用權限。** 一庫多域，每域自己 RLS。
2. **前端唔可信。** slug／role／unit 全部 server-side 判。

## 5.2 雙 project

| Project | 用途 | 資料 |
|---|---|---|
| `production` | 日常 | 真實 |
| `testing` | 驗收 | **只准合成／去識別化** |

Migration：`testing` 跑通 → review → `production`。每檔可獨立 rollback。

## 5.3 資料域

| 域 | 域主 |
|---|---|
| World 核心（身份）| platform |
| World 目錄／營運 | platform |
| 通告（圖書館）| platform |
| 區方 | district |
| 旅團 | troop |
| 支部紀錄 | platform ＋ 支部領袖 |
| 遊戲 | platform（**唔混入童軍表**）|
| 場景／Presence | platform |

**主鍵一律 `account_id`。** 唔用 `member_id`。
`unit_id` = `<branch>-<旅號>` 或 `troop-<旅號>`。正式紀錄只軟刪。

## 5.4 資料邊界

**旅團類 ＋ 區類 → 換前端，資料唔搬。**

SCOUTGAME Supabase 只存遊戲層（帳戶／角色名／好友／信箱／場景／Store／通告）。

**唔存**：旅團名單、進度、履歷、密碼。

**判準：資料跟邊個走，就由邊個做主。**

## 5.5 並存

世界上同時存在多個前端連同一批資料後端。

- **唔搬用戶。** 幾時切換由用戶自己決定，唔設時間表。
- **唔獨佔資料。**
- **唔改別人嘅資料格式。**
- **唔要求任何人放棄現有帳戶。**
- 「唔用新前端」係**合法選擇**。

---

# 六、標準

## 6.1 兩條原則

**一、一個站，做一次。**

| 屬全站 | 做一次 |
|---|---|
| favicon／圖標 | 1 套 9 個 |
| 語言掣 | shell header 一個 |
| 頁尾版權 | shell 一個 |
| 設定層 | World 一層 |

**二、一份資料，多種用途。**

| 一份登記 | 同時決定 |
|---|---|
| `apps` 表 | 編號／路由／scope／入口／大廳有冇卡 |
| Zod schema | server 驗證／client 型別／測試／文件 |
| `SCHEMA` | 型別／預設／範圍／fail-closed |
| `APP_META` | spec 版號／chunk 版號 |

## 6.2 圖標（G）

**全站一套 9 個，放 `/public/icons/`。**

| 檔案 | 尺寸 |
|---|---|
| `favicon.ico` | 16／32／48 |
| `favicon-16.png` | 16² |
| `favicon-32.png` | 32² |
| `apple-touch-icon.png` | 180² |
| `icon-192.png` | 192² |
| `icon-512.png` | 512² |
| `icon-maskable-192.png` | 192² |
| `icon-maskable-512.png` | 512² |
| `og-image.png` | 1200×630 |

**只用 PNG／ICO。** ❌ SVG ❌ AVIF ❌ WebP ❌ JPEG

**設計**：有主角嘅風景、≥4 色、滿版（唔加白邊圓角）、主體中央 60–70%、純色平塗、16px 都認得出、主色同 `theme_color` 一致。

**maskable**：中央 **66%** 安全區（80% 會被裁走）。

**16×16 手繪**，唔准縮。

**減色**：512 級 `-colors 48`；192 以下 `-colors 32`；og `-colors 64`。

**`index.html` 必備**：5 條 link ＋ 4 條 meta。`sizes` 同 `type` 一定寫。`og:image` 必須絕對網址。

**9 檔 ≤260KB。**

> 數字係實測得出（icons/ 244KB）。直接沿用，唔需要重測。

## 6.3 版號（V）

| 層 | 喺邊 |
|---|---|
| 全站 | `shared/config/version.js` → `APP_VERSION` = semver |
| 單一 App | `apps/<slug>/meta.js` → `specVersion` ＋ `chunkVersion` |
| 紀錄 | [`../CHANGELOG.md`](../CHANGELOG.md) ← **每次改動加一行** |
| 建置 | 自動 hash。**人手唔准改** |

**每次改規格或程式 → 喺 CHANGELOG 加一行。只加唔改。**

**四處同步**：`<meta app-version>`／`<title>`／頁尾／`console.info`（dev only）。

**更新五步**：改 spec ＋ code → 兩個 version 一齊升 → 更新變更紀錄 → 影響全站就升 `APP_VERSION` → lint ＋ 測試 ＋ 真機。

## 6.4 版權（W）

**三處**：`<meta copyright>`／頁尾 `© SCOUT SYSTEM · v<APP_VERSION>`／檔頭註解。

**頁尾由 shell 統一輸出。App 唔准重複加。**

**水印**：只有出圖類 App 做。8×8 DCT 中頻、STEP=32、多數決、confidence >0.58。

**誠實邊界**：頂到重壓／噪訊／部分裁切。頂唔到大幅縮放／旋轉／AI 重繪。

**唔好講**「一定係我哋嘅」／「讀唔到＝假圖」。

**RECORDS**：出圖類必做。append-only ＋ prev_hash 鏈。

**關鍵**：API key 只喺 server env。前端零 key。缺 env → **503**。

**PDPO**：水印只放單位代號（4 位）、日期、hash。唔放姓名／Email／電話／身份證。

## 6.5 雙語（L）

**全站一個掣，喺 shell header 右上角。**

- 中文模式顯示 `EN`，英文模式顯示 `中文`（顯示**目標**語言）
- 一個掣切換，唔做下拉
- 唔可以收埋入設定頁
- 列印時隱藏

**切換三樣一齊改**：

```js
root.setAttribute('data-lang', lang);
root.setAttribute('lang', lang === 'en' ? 'en' : 'zh-Hant-HK');
try { localStorage.setItem('scoutworld.lang', lang); } catch {}
```

**螢幕一次一種語言。** 唔准並排。（例外：列印／官方表格）

**術語單一字典。** 同一詞全站一致。

**英文模式冇英文 → fall back 中文，唔可以出空白。**

**唔准引入 i18n 套件。**

**字串閘 ≤300 條。** 超出要寫 `EXCEPTION`。

## 6.6 瘦身（S）

見 §3.6。

**防止爆預算**：

1. App 一律 lazy load
2. shell 零第三方依賴
3. 首屏只載 7 卡
4. 圖片 `loading="lazy"`
5. 唔准預載所有 App chunk

## 6.7 設定層

**四層**（低 → 高）：

```
① defaults（code，入 Git）
② env（Vercel）—— secret 只可以喺呢層
③ remote config（Supabase）—— 可公開嘅開關
④ per-scope override —— 只可以收窄
```

**`getConfig()` 係唯一入口。**

```js
const SCHEMA = {
  'feature.notices':    { type:'boolean', default:true,  failClosed:true },
  'limit.upload.bytes': { type:'number',  default:5_000_000, min:1024, max:10_000_000 },
  'session.expMinutes': { type:'number',  default:480, min:5, max:480 },
};
```

**死規矩**：

- secret 唔落 ③④。config 只存 env **名** reference。
- ④ 只可以收窄：`effective = min(upper, lower)`。
- 每次改動要 audit。

**設定服務死咗** → last known good → 唯讀 → 頂欄警示 → **絕不** fallback 去全部開啟。

## 6.8 嵌入政策

| 層 | `frame-ancestors` |
|---|---|
| 公開（服務平台／通告／工具）| 開放（友好網域）|
| 登入後（名牌／信箱／BOOK／`/api/*`）| 只准 `'self'` |

**唔准用 `X-Frame-Options`**（`DENY`／`SAMEORIGIN` 冇白名單能力）。

**外站一律開新窗 ＋ 標示「外部網站」。唔 iframe 外站。**

---

# 七、十二條公式

| # | 公式 |
|:--:|---|
| 1 | **冇憑證＝拒絕。** |
| 2 | **角色只由後端查表。** |
| 3 | **token 只由後端簽發。** |
| 4 | **一份 schema 出全部。** |
| 5 | **冇登記＝唔存在。回 404。** |
| 6 | **權限喺 RLS。唔喺一段 JS。** |
| 7 | **全站嘅嘢做一次。** |
| 8 | **資料喺邊，決定位置。** |
| 9 | **大廳 ≤250KB；App ≤200KB。** |
| 10 | **手機 390px 完成全部。** |
| 11 | **好友要雙方同意。** 冇確認＝冇關係。 |
| 12 | **門匙唔等於登入。** 第三道門同匯出共用一條匙。 |

---

# 八、禁區

❌ 一個 App 一個 repo／project
❌ `/api/proxy` 轉發
❌ 自己存密碼 hash
❌ 多過一份白名單表
❌ 3D／遊戲引擎
❌ 改現有 repo 名
❌ 強制任何人即刻轉用新前端
❌ BADGE／管理系統搬入遊戲
❌ iframe 做共存答案
❌ 規格冇寫就自己發明
❌ 開新 `docs/` 資料夾
❌ 自創 App 編號或 scope
❌ 未寫 spec 就寫 code
❌ 手改建置 hash
❌ 加第十個位（建物）
❌ 好友未經確認就建立關係
❌ 用登入密碼代替門匙
❌ 同一 MAJOR 內改骨架
❌ 一個 App 屬兩座建物

---

# 九、施工

## 9.1 三條總規則

1. 每個 App 開工前要有 spec，冇 spec 唔開。
2. 一次只推進一步。發現上層有錯 → 停手問。
3. 每步都要可以回頭。冇回滾方法嘅改動唔准做。

**第 0 條：唔准取代任何人。**

## 9.2 八個里程碑

| 里程碑 | 做乜 |
|:--:|---|
| **M0** | 規格定稿 |
| **M1a** | 帳戶／session |
| **M1b** | shell ＋ 像素大廳 ＋ 面板 |
| **M2** | ADMIN |
| **M3** | 通告 |
| **M4** | 中央生態（L1）|
| **M5** | 旅團生態（L2，**先做 1 個支部**）|
| **M6** | 工具（L3，46 個，**分批**）|
| **M7** | AI（L6）|
| **M8** | 營運 ＋ 一次上架 |

**順序唯一邏輯：身份 → 管治 → 內容 → L1 → L2 → L3。**
反過來做（先做工具）會出現「幾十個 App 各自一套登入」。

## 9.3 Deploy

```
改動 → build → lint ＋ 測試全綠
     → push branch → Vercel preview（自己試 7 張卡）
     → merge main → production
     → 出事：promote 上一個 deployment（≤10 分鐘）
```

Preview 只開畀自己。Production branch 只有 `main`。

## 9.4 M1 驗收

- [ ] 全站一個 origin：由大廳撳入任何 App，host 唔變
- [ ] 撳卡入 App，名牌／底部導航唔 reload
- [ ] 上一頁由 App 返大廳，唔會離開遊戲
- [ ] 任何 App chunk 404／throw，大廳仍然開得返
- [ ] 大廳 ≤250KB；每 App chunk ≤200KB
- [ ] 未登入打 `/app/<slug>` → `/login?next=…` → 登入後返到該 App
- [ ] `?app=<slug>` → 308
- [ ] 手機 390px，由大廳到目標 ≤2 下
- [ ] lint ＋ 測試全綠

## 9.5 開工自檢

```
[ ] v2/apps/<slug>.md 14 節全填
[ ] id 喺 CATALOG 登記
[ ] scope 喺 SCOPE 登記
[ ] 屬三類中邊類
[ ] 接 API → 有 Zod schema
[ ] 存資料 → 有 RLS policy
[ ] 冇第二份要人手同步嘅表
[ ] 手機 390px 可用
[ ] 符合 chunk 預算
[ ] 公式 1–10 逐條對過
[ ] lint 綠
```

---

# 十、目錄

| 檔案 | 內容 |
|---|---|
| **WORLD.md**（呢份）| 真理 |
| [`CATALOG.md`](CATALOG.md) | 編號、八層清單、新 App 流程 |
| [`SCOPE.md`](SCOPE.md) | scope 對照表 |
| [`APPS.md`](APPS.md) | App 規劃書 14 節模板 |
| [`apps/<slug>.md`](apps/) | 逐個 App 規劃書 |
| [`../CHANGELOG.md`](../CHANGELOG.md) | 版本紀錄（只加唔改）|

**冇其他。** 需要新檔案 → 問，唔准自己開。

---

# 十一、成功標準

| # | 標準 |
|:--:|---|
| 1 | 登入一次，所有 App 開得 |
| 2 | 同一時間只有 1 部機 |
| 3 | 旅團空間另驗 roster ＋ role |
| 4 | 每個 App 都有 14 節 spec |
| 5 | 入口全員通行、功能受角色控制 |
| 6 | 出事 10 分鐘內回滾 |
| 7 | 通告要登入，Push 仍然到 |
| 8 | 全 App 共用 shell |
| 9 | 全程唔跳網域 |
| 10 | 管理後台同前端快速編輯分開 |

---

# 十二、變更紀錄

| 版本 | 日期 | 改乜 |
|---|---|---|
| **1.5** | 2026-12-05 | 組隊三階段（酒館搵人 → 任務大廳埋班）；§1.2a／§1.2b。 |
| **1.4** | 2026-12-05 | 九個位：刪試煉之塔、`street`→`mailbox`、BADGEHOUSE 動詞改「藏」；異界之門三道門；加 §4.11 好友卡片、§4.12 門匙。 |
| **1.3** | 2026-12-05 | 十個位（`badgehouse`／`portal`）；卡＝建物屬性；BOOK 降為傢俱；異界之門兩道門。 |
| **1.2** | 2026-12-05 | §1.0 骨架（只可以 MAJOR 改）；建物 7 → 9 個位（`gate`／`street` 唔出卡）。 |
| **1.1** | 2026-12-05 | §1 重寫：七座建物（動詞）、四個位、放嘢三條、建物 vs 傢俱。清走舊數字。 |
| **1.0** | 2026-12-06 | 由 14 份文件（3890 行）理順為一份。刪除重複編號、歷史檔、審計報告、決策紀錄長文。 |

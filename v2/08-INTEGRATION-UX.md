# v2.0 — 接駁契約＋用戶體驗（外部系統／工具點接入、點樣方便用戶）

> **用途**：任何功能要接駁「其他系統／工具」（舊 App、GAS、Supabase 舊庫、GEMINI、外部網站、硬件／相機之類）之前，**先睇呢份**：用邊種接入模式、走邊條用戶旅程、有咩限制。目標：**用戶唔覺多咗個系統，只覺大廳入面多咗張卡**。
> 上游：[06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md)｜[07-DATA-CONTRACT](07-DATA-CONTRACT.md)｜[06-WORLD-UI](06-WORLD-UI.md)
> 下游：各 App spec「§5 入口與路由」「§7 接口」；新工具接入前填 §3 對接矩陣一行。

---

## 0. 一句原則

> **接駁係你哋嘅事，唔係用戶嘅事**：用戶永遠由遊戲大廳一撳入去、一次登入、任何深層連結都回得到原位；唔准有用戶要記第二組帳密、第二個網址、第二套操作。

---

## 1. 四種接入模式（新功能先揀邊種）

> **2026-12-05 重大修訂（兩次）**：① 全站已經係**同一個 origin**（[09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md)）；② 按 1.0 實碼盤點，接入唔止「網站」一種 — GAS leaf 同 Gemini Canvas 係兩種完全唔同嘅存在。

| 模式 | 邊類系統 | 位置 | 用戶見到乜 | 限制 |
|---|---|---|---|---|
| **A．World App**（正式 2.0） | 新寫嘅 App；共用 World Supabase | `apps/<slug>/`，路由 `/app/<slug>` | 大廳建物卡撳入；內容區換頁／面板；共用 shell | 要寫 spec（14 節）＋驗收全綠 |
| **B．GAS 直連**（見 §1a） | 1.0 GAS leaf（BADGE／BOOK／旅系統／區系統）：**有自己嘅 Sheet 同自己嘅密碼** | **唔搬入 monorepo**；大廳一張卡 → World 簽 sig → leaf 驗 | 大廳卡撳入即到自己旅團系統，**唔使再打密碼** | leaf 有總掣可單方面斷開；見 §1a 嘅權限設計 |
| **C．包裝舊網站** | 1.0 有得用但唔重寫嘅靜態工具 | `apps/<slug>/` 內 `iframe` 指向 1.0 網址 | 大廳卡標「舊版工具」；同一頁面內 | ⚠️ 跨網域 iframe：1.0 唔會帶 2.0 cookie。只用於**完全唔需要身份**嘅工具（摩斯、解碼、圖鑑） |
| **D．Canvas 邀請制**（見 §1b） | Gemini Canvas 類：`<canvas-app>.html` 貼入 `gemini.google.com` | **唔部署、唔路由**；repo 只存 HTML | 大廳卡 → 開 Gemini Canvas → 貼 / 用該 artifact | 只喺 `gemini.google.com` 內生存；**唔可以 iframe、唔可以 `/app/<slug>`**；用成員自己嘅 Gemini 額度 |

**決策樹**
1. 係 GAS leaf、有自己 Sheet 同密碼？→ **B**（唔准搬入 monorepo，見 §1a）。
2. 係 Gemini Canvas HTML？→ **D**。
3. 要 World 登入／存個人資料、又係網站？→ **A（重寫）**。唔准用 C 扮接入。
4. 唔使登入、1.0 版本已經好用？→ **C（包裝）**。
5. 揀唔定 → **A**（安全默認，而且長遠最省事）。

---

## 1a. B 模式：GAS leaf 接駁（按 1.0 實碼，2026-12-05）

> ⚠️ **1.0 現行 sig 有一個必須修嘅問題**（見下），2.0 唔可以照抄。

### 1.0 現行做法（`cubsbadge/docs/ECOSYSTEM.md` §2）

```
payload = { childId, sub, role, children, target, exp, jti }
sig = HMAC-SHA256( 該旅團 API_KEY, canonical )
```

- World／上游用**該旅團自己嘅 apikey** 簽票。
- **問題**：`role` 由簽名方決定。持有該旅團 apikey ＝ 可以簽「我是旅長」＝ 等同該旅團 root。

### 歷史記錄：1.0 有兩條 sig 路徑（已棄用，唔修，只作 2.0 設計依據）

2026-12-05 按 `cubsbadge` 實碼核實，**只為避免 2.0 重犯**：

| | `ecSigLogin` | `verifyLinkSig` → `handleSignedRequest` |
|---|---|---|
| 要唔要帳戶存在 | 要（`getUser(sub)`）| 唔要 |
| `role` 邊度嚟 | `payload.role` | `body.on_behalf_role`（請求自填）|
| 可以做乜 | 只登入 | 改角色／重設密碼／建帳戶 |
| 位置 | `ecRoute` | `Code.gs:908`，喺 `ALLOW_LOCAL_LOGIN` 之前 |

`linkManager()`（`Code.gs:3014`）唔查任何 Sheet、`on_behalf_role` 預設已係 `admin`。

**1.0 三個共通教訓（已寫入 [06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md) 鐵則 3／4）**：
① 「冇帶憑證就放行」；② proxy 代匿名請求注入 key（混淆代理）；③ 信任請求自填嘅角色或動作。

**用戶已拍板**：1.0 唔修。所以以上只係 2.0 嘅「唔准重犯」清單，唔係待修項目。

### 2.0 定案：簽名方向反過來

| | 1.0 | **2.0** |
|---|---|---|
| 旅團交畀中央嘅嘢 | `API_KEY`（＝root 私鑰） | **World 公開鑰**（公開值，可 commit） |
| 邊個簽 sig | 中央用旅團 key 簽 | **World 用自己嘅發行私鑰簽**（它本來就要有） |
| `role` 由邊個決定 | 簽名方（中央） | **旅團自己 `Users` 表**（簽名只帶 `sub`，唔帶 role） |
| 中央可以偽造 role | ✅ 可以 | ❌ **不可以** |
| 中央可以寫入旅團業務資料 | ✅ 可以 | ❌ 只可以「報到」，業務寫入要 leaf 自己按 role 判斷 |
| 換 key | 三處同步 | 唔使換（公開鑰唔過期） |

**新 sig payload**：`{ iss:"world", sub, iat, exp, jti }` — 只有身分，冇角色。leaf 收到後查自己 `Users` 表：搵到 `sub` → 用該行嘅 role／can_tick；搵唔到 → 拒絕（＝用戶講嘅「旅團有冇登記呢個 SCOUT ID」）。

### 換前端，唔搬資料（2026-12-06 拍板）

用戶決定：**旅團類做 SCOUTGAME 的新前端，但業務資料永遠住喺旅團自己嘅 Sheet。**

```
用戶喺 SCOUTGAME 撳「試煉之塔」
  ↓ 同源路由 /app/badge（唔跳網域）
  ↓ SCOUTGAME 伺服器：
     ① 驗 world_session（冇 → 401，唔可以代匿名簽）
     ② 用該旅團登記嘅公開鑰簽一張「只帶身分」嘅 sig
     ③ 轉發去該旅團 GAS
  ↓ 旅團 GAS：
     ① 驗 sig
     ② 查自己 Users 表搵 sub → 用該行 role／can_tick（唔信請求自填）
     ③ 搵唔到 → 拒絕（＝「旅團有冇登記呢個 SCOUT ID」）
     ④ 寫一行 world_login 落自己操作紀錄
  ↓ 回資料 → SCOUTGAME 用遊戲感呈現
```

**唔同嘅地方**：只有「畫面上嘅嘢」。資料、權限、名單全部仍然喺旅團手上。

**呢個模式令下列嘢變成唔需要**：

| 原本擔心 | 現況 |
|---|---|
| 要搬 4 個 BADGE＋4 本 BOOK 嘅資料入 Supabase | ❌ 唔需要 |
| 1.0 用戶會被影響 | ❌ 零影響（同一份 Sheet）|
| 兩套資料要同步 | ❌ 只有一份 |
| 旅團失去控制權 | ❌ 有 `ALLOW_WORLD_LOGIN` 總掣 |

### 旅團側總掣（單方面切斷）— 設計要求，唔可以照抄 1.0

**必須同時滿足三個條件，否則唔算總掣：**

1. 係**新** Script Property（唔可以重用 `ALLOW_LOCAL_LOGIN`）
2. **唔喺** `LINK_SIG_WRITE_ACTIONS` 名單內（中央叫唔到）
3. 檢查位置喺 `verifyLinkSig()` **之前**（唔止擋本地登入）

| ScriptProperty | 效果 |
|---|---|
| `ALLOW_WORLD_LOGIN = true` | 接受 World sig（預設關；旅團自己撳一次開） |
| `ALLOW_WORLD_LOGIN = false` | **攔截所有 sig 請求**（包括 `verifyLinkSig`）；只保留 leaf 本地密碼登入同 `SUPER_KEY` break-glass |

旅團領袖喺自己 Sheet 選單一撳就切斷，**唔使換 key、唔使通知中央、中央阻止唔到**。

> ⚠️ 1.0 嘅 `ALLOW_LOCAL_LOGIN` **達唔到**呢個效果（檢查喺 `verifyLinkSig` 之後；而且 sig 可以呼叫 `setLocalLogin`）。2.0 唔准照搬。

### 每次經 World 入，旅團自己有紀錄

寫入 leaf 自己嘅「操作紀錄」：`world_login | World 帳戶 ID | 時間 | 對應 YMIS`。**寫喺旅團自己個 Sheet，唔經中央。** 旅團管理員自己睇得到。

### 誠實講清楚嘅極限

- 身分驗證仍然由 **World 唯一嘅帳戶系統**決定。World 篡改「係邊個」需要同時改 Supabase＋簽名服務，而且 leaf 嘅 `world_login` 紀錄會顯示一條對唔上嘅 YMIS。
- 但要老實：呢個唔係「技術上不可能」，係「**留下不可否認嘅痕跡**」。冇架構可以同時做到「統一登入」同「中央技術上入唔到」。
- **2.0 新 sig 只可以帶身分，唔可以帶角色或動作。** 呢點係關鍵：1.0 之所以可以 root，係因為 sig 通道本身可以叫 `updateUserRole`／`resetPassword`。2.0 嘅 sig 通道**只准一個動作**（報到換 session），冇第二個。
- 要真正獨立：旅團將 `ALLOW_WORLD_LOGIN` 設 `false`，成員用 leaf 自己嘅密碼登入（1.0 行為原封不動）。

---

## 1b. D 模式：Gemini Canvas 邀請制（按 `drawtheroute/canvas-app.html` 實碼）

```js
const apiKey=""; // 【唔好改】Canvas 會攔截呢個 fetch，用成員自己嘅 Gemini session
```

- 呢類 app **冇 key、冇登入、冇成本** — Gemini Canvas 攔截 `fetch`，用成員自己已登入嘅 Gmail／Gemini 額度。
- 所以 **唔存在「API key 存哪裡」**：用戶自攜嘅係「佢嘅 Google 帳戶」，唔係一條 key。
- 只喺 `gemini.google.com` 內生存 → **唔可以 iframe、唔可以 `/app/<slug>`、唔可以部署**。
- 2.0 嘅處理：`apps/canvas/<slug>.html` 只存源碼；大廳一張卡標「AI 輔助（需要 Gemini）」；撳落去開 Gemini Canvas ＋畀「複製 HTML」掣。
- **冇約束力**：貼出去嘅 artifact 用戶可以改到任何嘢；唔可以放任何機密、唔可以當佢係受保護介面。

---

## 1c. 一體化清單（2026-12-06，[01-DECISIONS §27b](01-DECISIONS.md)）

> **原則：可以搬嘅都搬入。** 例外只有「有自己 Sheet 同帳密」嘅系統。

| 處理 | App | 數量 | 模式 |
|---|---|:--:|---|
| **搬入（同源）** | 大廳、Store、圖書館、信箱、好友、名牌、46 個工具、**BOOK×4**、**服務平台** | ~60 | `/app/<slug>`，一條 session |
| **iframe 跨網域** | BADGE×4、支部 portal×5、旅系統、區管理系統 | ~10 | 自己網域＋第二重登入 |
| **連結（唔部署）** | Gemini Canvas 類 | 少數 | 開 Gemini，貼 HTML |

**判準一句**：**有自己嘅 Google Sheet 同帳密 → iframe；冇 → 搬入。**

---

## 1d. 嵌入政策：邊個可以嵌我哋（`frame-ancestors`）

> **用戶 2026-12-06 指示**：「有人想嵌佢咪仲好，D 帳密都係我度但有人想幫手推廣」。
> 方向正確，但要**分兩層**——公開頁面開放嵌入係推廣；登入頁面開放嵌入係 clickjacking。

### 1d.1 兩層

| 層 | 內容 | `frame-ancestors` | 理由 |
|---|---|---|---|
| **公開層** | 服務平台（`/app/district`）、通告列表（`/app/circulars` 公開部分）、工具 App、Store 目錄 | **開放**（指定友好網域或 `*`）| 本來就公開；多一個推廣渠道 |
| **登入後層** | 名牌、信箱、BOOK、Store 收藏、`/app/feedback`、任何 `/api/*` | **只准 `'self'`** | 用戶已登入 → 有人誘導撳掣 = clickjacking |

### 1d.2 Clickjacking 點解係真風險（唔需要知帳密）

```
攻擊者網站：<h1>🎉 童軍優惠！撳呢度領取！</h1>
             <iframe src="…" style="opacity:0.01; position:absolute; top:0">
```

用戶已登入 → iframe 內係**已登入嘅畫面**。用戶撳「領取」→ 實際撳到 iframe 內嘅「確認」。

- **`window.confirm()` 會顯示**，所以唔係完全無防線。
- 但用戶會以為「確認」係優惠嘅一部分。
- 1.0 `scoutbadge` 實測有 **16 個 `confirm()`**（重設密碼／停用帳號／匯入），全部係可被誘導嘅操作。

### 1d.3 正確實作（`next.config.js` 或 `vercel.json`）

```js
const EMBED_PUBLIC   = "'self' https://www.skwscout.org.hk https://skwscout.org.hk";
const EMBED_INTERNAL = "'self'";

// 公開路徑
{ source: '/app/district/:path*',  headers:[{key:'Content-Security-Policy', value:`frame-ancestors ${EMBED_PUBLIC}`}] }
{ source: '/app/circulars/:path*', headers:[{key:'Content-Security-Policy', value:`frame-ancestors ${EMBED_PUBLIC}`}] }

// 登入路徑
{ source: '/app/:path*',  headers:[{key:'Content-Security-Policy', value:`frame-ancestors ${EMBED_INTERNAL}`}] }
{ source: '/api/:path*',  headers:[{key:'Content-Security-Policy', value:`frame-ancestors 'none'`}] }
```

**鐵則**：

- ❌ **唔准**用 `X-Frame-Options`——`DENY`／`SAMEORIGIN` 只會直接封死嵌入，冇白名單能力。`frame-ancestors` 係唯一正確做法。
- ⚠️ **順序重要**：`/app/:path*` 嘅 `'self'` 要**喺**公開路徑**之後**，或者公開路徑要更精確（Next.js 由上而下匹配）。
- ⚠️ **同源 App 之間嘅 iframe 面板唔受影響**（`'self'`）。

### 1d.4 我哋嵌人哋：一律唔嵌

- 真正嘅**外站**（YouTube、地圖、第三方）一律**開新窗**＋標示「外部網站」。唔 iframe 外站（安全＋體驗＋對方 CSP 未必准）。
- 1.0 遗留問題：`cubsbadge` `vercel.json` 有 `X-Frame-Options: SAMEORIGIN`，而 `scoutbadge` **完全冇** `frame-ancestors`（可以被任何人嵌）。**兩者都要喺退役前修**，但唔屬於 2.0 範圍。

### 1d.5 驗收

- [ ] `/app/district` 由區官網 iframe → **載入成功**
- [ ] `/app/book` 由外部網站 iframe → **被瀏覽器攔截**（console 有 `frame-ancestors` 錯誤）
- [ ] `/api/*` 冇任何 `frame-ancestors` 漏洞
- [ ] 冇任何地方用 `X-Frame-Options`
- [ ] 對外連結全部開新窗＋「外部網站」標示

---

## 2. 統一用戶旅程（三種模式共用骨架）

1. **入**：大廳建物卡／道具店卡／深層連結 `/app/<slug>` →（未登入先走登入 → **回原目標**，唔係回首頁）。
2. **session**：一條 `world_session` cookie 全站通行（8h 滑動）；每 60 秒 `/api/session/status` 感知被踢——[06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md) §3。**一般唔需要票**，只有由外部連結深層進入才用到（§4 同前）。
3. **用**：共用 shell＋共用操作元件（§5）；功能權限後端逐次驗。
4. **返**：每頁有「返 Town Square」；`next` 只准站內相對路徑。
5. **通知**：任何 Push／WhatsApp 通知帶站內深層連結 `/app/<slug>/<sub>`，撳入即回到原位（§6）。
6. **出**：登出＝全 App session 一齊失效；換機 ≤60 秒踢舊機。

---

## 3. 系統／工具對接矩陣（接入前填一行；初稿已列現有類型）

| 系統／工具類型 | 例子（現有 repo） | 模式 | 用戶旅程重點 | 限制／備註 |
|---|---|---|---|---|
| 舊 Supabase 應用 | 圖書館（`scout-circulars` 1.0） | A | 大廳「圖書館」卡→要登入→讀通告 | 舊 account；`account_id` 文字欄（[06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md) §9）；Push 遷移 |
| 純靜態工具 | 繩結、摩斯、圖鑑類（`TOOL-*`） | B | 大廳／道具店卡→即開即用 | 離線唯讀寬限；冇防重放；唔存敏感資料 |
| **GAS leaf（旅團／區）** | `cubsbadge`、`troop-portal`、`member-portal`、`scout-district-portal` | **B**（§1a） | 大廳卡→World sig→即到自己旅團，唔使打第二次密碼 | leaf 有 `ALLOW_WORLD_LOGIN` 總掣；每次入寫 leaf 自己紀錄 |
| GAS 前端工具 | Google Apps Script 類（`TOOLS`／表格類，無 Sheet 身份） | C（或 A 重寫） | 同上；標示「工具」 | GAS 端點公開＝當 C 處理；要保護就重寫做 A |
| 相機／硬件類 | `troop-camera` | A（要登入存相） | 大廳卡→要登入→相片存用戶自己 storage | 未成年私隱：相片唔公開、保留期 M8 #11 |
| **GEMINI／Canvas** | `drawtheroute/canvas-app.html`（`AI-01`） | **D**（§1b） | 大廳「AI 輔助」卡→開 Gemini Canvas→貼／用 artifact | 用成員自己 Gemini 額度；**零 key、零成本**；分享即漏；唔放機密 |
| 外部網站／影片 | YouTube、地圖服務 | C | 卡片→開新窗＋明顯「外部網站」標示 | 唔 iframe 外站（安全＋體驗）；記錄用途 |
| 通知渠道 | Web Push（`PLAT-04`）、WhatsApp 人工通知 | — | 撳通知→`/app/<slug>/<sub>` 回原位 | 訂閱綁 `account_id`；模板唔帶敏感資料 |
| 舊 GitHub Pages App | `website` 1.0、舊 portal | B→A 逐個重建 | 302 去新入口；舊網址保留 90 日 | 唔改 repo 名（壞連結） |

---

## 4. 方便用戶八原則（驗收用）

| # | 原則 | 驗收一句 |
|:--:|---|---|
| 1 | **一次登入通行** | 用戶唔會見到第二個登入頁／第二組帳密 |
| 2 | **一撳即達** | 由大廳到目標功能 ≤2 下；建物卡 ≥44px 觸控 |
| 3 | **回得到原位** | 任何通知／分享連結撳入，登完權回到目標頁（`next` 生效） |
| 4 | **唔使逐個登記** | 有效 World 帳戶開晒所有上架 App（入口政策≠功能權限） |
| 5 | **同一套操作** | 回報／讚好／收藏／投稿／主畫面按鈕喺同一位置、同一模樣（[02-APP-SPEC](02-APP-SPEC.md) §2.2） |
| 6 | **離線有路行** | 飛行模式→提示清楚＋寬限期唯讀；唔係白屏 |
| 7 | **雙語＋可讀** | 中英切換（L1–L6）；390px 唔爆版；錯誤訊息講得出「點做下一步」 |
| 8 | **未成年安全預設** | 私訊放寬（默認開；封鎖／舉報／防垃圾必備）、公開欄位預設唔公開、外部連結標示（§7） |

---

## 5. 共用操作元件清單（每個接入功能都要跟）

- 回報／意見（帶 `app_slug`＋version）、讚好、收藏（只屬於自己）、加入主畫面（瀏覽器支援時）、投稿中心入口（`/contribute`，集中審核）、快速編輯入口（copyright 附近，PLAT-01 統一驗 PIN）。
- **遊戲信箱**（信封 icon）：系統信（登記／回報／審批結果／通知留底）＋玩家信（私訊）統一入口；私訊**放寬**——未成年都收發得（B7 修訂，默認開），封鎖／舉報／防垃圾必備（[01-DECISIONS](01-DECISIONS.md) §26）。
- 元件由 PLAT-01 shell 提供；**唔准**自己發明第二套。

---

## 6. 通知與深層連結

- **Web Push**（`PLAT-04`）：link 一律 `/app/circulars/notice/<id>`；訂閱綁 `account_id`。
- 所有通知**留底入遊戲信箱**（信件列表可翻查）；撳入照站內深層連結回原位（[01-DECISIONS](01-DECISIONS.md) §26）。
- **WhatsApp／人工通知**（批准結果、活動動員）：模板只放「去大廳做乜」＋連結；**唔帶**成績／名單／密碼。
- 通知到手撳入 → 登入（如需要）→ **原位**；404／退役 App → 落大廳並寫 `gate_audit`。

---

## 7. 外部內容／嵌入安全規則

- 真正嘅**外站**（唔受你控制）一律**開新窗**＋標示「外部網站」；唔 iframe 外站。
- **我方 2.0 App 全部同源**，唔存在「跨網域嵌入」問題；用面板／內容區換頁／全屏三種呈現（[06-WORLD-UI](06-WORLD-UI.md) §4）。
- **我方 World App 可以 iframe 面板式嵌入**：同源，cookie 直接有效，**唔再帶票**（[06-WORLD-UI](06-WORLD-UI.md) §4）；開唔到就改用「內容區換頁」。
- C 類內容照 [00-OVERVIEW](00-OVERVIEW.md) §5：加「登入先見」門面都唔算保護；要保護＝重寫做 A。
- 外部 URL 要入白名單設定（快速編輯都唔准貼未檢查 URL）。

---

## 8. 新功能接入流程（5 步，唔准跳）

1. 揀模式（§1 決策樹）。
2. 填 §3 對接矩陣一行（類型／模式／旅程／限制）。
3. 寫／改 `v2/apps/<slug>.md`（14 節；新 scope 先入 [02-APP-SPEC](02-APP-SPEC.md) §4）。
4. 定場景卡（`scenes` 註冊；[06-WORLD-UI](06-WORLD-UI.md) §6）＋CTA 文案。
5. 驗收：§4 八原則逐條＋`node scripts/spec_lint_v1.0.mjs` 全綠。

---

## 9. 變更紀錄

| 日期 | 版號 | 改乜 |
|---|---|---|
| 2026-12-04 | 契約 v1 | 初稿：三種接入模式、統一用戶旅程、對接矩陣、方便用戶八原則、通知／嵌入規則、接入 5 步 |
| 2026-12-04 | 契約 v1.1 | §7 補「我方 World App 可 iframe 面板式嵌入」（常用 App 遊戲面板；外站照禁）；對應 [01-DECISIONS](01-DECISIONS.md) §25 |
| 2026-12-04 | 契約 v1.2 | §5 加遊戲信箱共用元件、§6 通知留底入信箱（01-DECISIONS §26：GM 信箱＋玩家信，未成年私訊預設關） |
| 2026-12-04 | 契約 v1.3 | B7 修訂同步：未成年私訊**放寬**（默認開）；安全底線＝封鎖／舉報／防垃圾／管理審核 |
| 2026-12-05 | 契約 v2 | **同源重寫**：§1 三種接入模式收窄為 A（重寫）／B（包裝舊系統，只限無身份工具）／C（外部內容）；§2 改單 cookie；§7 刪除跨網域票／token 講法 |

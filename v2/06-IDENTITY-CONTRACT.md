# v2.0 — 身份契約（帳戶・票・session・roster・scope・名牌）

> **用途**：World 身份規則**只寫呢度一份**。其他檔只放連結；任何檔同呢份衝突，以呢份為準（產品層面嘅修訂仍由 [01-DECISIONS](01-DECISIONS.md) 最新節次決定，然後搬入呢度）。
> **來源**：[01-DECISIONS](01-DECISIONS.md) §6、§8、§14–18、§21–22＋檢討報告 A2/A3/A6/A9/A10/A11/A14、B1–B6、B9（用戶 2026-12-04 拍板：**權限以後端即時查 DB 為準**；樂行代號用 `rs`）。
> **下游**：`PLAT-01`／`PLAT-02`／`PLAT-03`／`PLAT-04`、全部 2.0 App spec（[02-APP-SPEC](02-APP-SPEC.md)）。

---

## 0. 四條鐵則（最高優先）

1. **票只證明身份（`sub`）**：任何 App 唔准拿票入面嘅 `scopes[]`／`units[]` claims 當權限判定；claims 最多用嚟控制顯示（撳唔到＝UX，唔係安全）。
2. **權限一律後端／RLS 即時查**：每次讀寫驗 ①帳戶 `active` ②該 resource 所屬單位嘅有效 membership／role ③scope ④resource ownership。**撤銷即時生效**——唔等 8 小時 session 到期（推翻舊「子 App 只讀 claims」寫法）。
3. **冇憑證＝拒絕，唔係放行**（2026-12-05 加，源於 1.0 實碼教訓）：任何讀取都要有 session；唔可以有「公開讀取」白名單。**唔可以**寫成「冇 apikey 就當通過」、「`load` 唔係敏感動作」呢類寫法。
4. **後端代理永不代匿名請求使用憑證**（2026-12-05 加，混淆代理防線）：proxy／gateway 見到請求**冇有效 session**，就唔可以注入 server-side key 或 Any 憑證。憑證只可以**代表一個已驗證主體**使用，唔可以「代所有人」使用。

> **鐵則 3／4 嘅來源（1.0 實碼，只作設計依據，唔修 1.0）**：1.0 `cubsbadge` 有三處會令「env var 保護秘密」失效——
> ① GAS `doGet` 嘅 `load` 只在請求**有帶** `apikey` 時才驗，冇帶就放行；
> ② `/api/proxy` 嘅 `SENSITIVE_ACTIONS` 唔包 `load`，所以匿名請求會被**注入** env key；
> ③ `verifyLinkSig → handleSignedRequest`（`linkManager()`）信任請求自填嘅 `on_behalf_role`，可達 `resetPassword`／`updateUserRole`。
> **共通點**：秘密冇漏，但代用得到。2.0 唔准重犯（詳見 [08-INTEGRATION-UX](08-INTEGRATION-UX.md) §1a）。

---

## 1. 詞彙表（全系統統一用語）

| 詞 | 定義 |
|---|---|
| `account`（World 帳戶） | `world_accounts` 一行＝一個登入身份（SCOUT ID 帳戶或成人 Email 帳戶）；主鍵 **`account_id`**（B9：唔再用 `member_id`） |
| `member` | 有有效 World 帳戶嘅一般成員（`role=member`） |
| `membership` | account ↔ unit 嘅關係（role、有效期、status）；**權限唯一來源** |
| `unit` | 授權單位：旅團／支部／區／系統（`unit_type`＋`unit_id`，例 `cubs-21`） |
| `space` | 旅團空間（旅團嘅啟用空間）；進入要 `space.status=active`＋account 在其 roster |
| `roster` | 某 space／unit 嘅有效 membership 名單 |
| `branch` | 五個支部代號 **`gh`｜`cubs`｜`scout`｜`vs`｜`rs`**（樂行＝`rs`，2026-12-04 拍板；唔准自創） |
| `troop` | 旅（多支部組成；`unit_type='troop'`） |
| `anonymous` | 未批准／未登入訪客（舊文叫 `guest`；**棄用舊名**，A9） |
| `temp_guest` | 臨時訓練班學員：有期限、有明確 scope 嘅臨時身份；**唔係** anonymous |
| `parent` | 家長角色：成人 Email 帳戶＋`guardian_links` 明確連結子女；唔自動等同 `leader` |
| `guardian_links` | parent ↔ 子女 account 嘅連結表（授權家長功能用；永不公開，A10） |

---

## 2. 帳戶：申請、批准、認證（2026-12-06 改為 passkey-first）

### 2.1 認證方式優先次序

| 次序 | 方式 | 適用 | 為什麼 |
|:--:|---|---|---|
| **1** | **Passkey（WebAuthn）** | 所有 | **冇密碼可以洩漏**；釣魚無效；唔需要記 |
| 2 | 一次性啟用碼 | 成員首次登入 | 由領袖線下交付；用一次即廢 |
| 3 | 密碼（fallback） | 舊裝置／無 passkey 支援 | 只作為後備，**預設唔啟用** |

**2.0 預設行 passkey。** 成員第一次登入用啟用碼 → **即刻註冊 passkey** → 之後唔再需要密碼。

### 2.2 為什麼唔再用「自己存密碼 hash」

1.0（同我上一版）寫：
```js
password_hash = pbkdf2(password)   // 自己存
```

呢個係**自己造鎖**。問題：

| 問題 | 後果 |
|---|---|
| 一定要有「重設密碼」流程 | 重設流程本身係最常被攻擊嘅一環 |
| hash 洩漏 = 可以離線爆破 | 就算 PBKDF2 10 萬次，弱密碼一樣爆 |
| 成員會重用密碼 | 一個站洩漏 → 其他站有事 |
| 要自己處理「忘記密碼」 | 1.0 已經踩過：重設碼、電郵驗證、領袖代重設，一層層加 |

**Passkey 冇以上任何一項**：冇密碼可洩、冇 hash 可爆、釣魚網站攞到嘅簽章用唔到（綁定 origin）。

### 2.3 註冊流程

| 身份 | 申請 | 批准後 |
|---|---|---|
| SCOUT ID 成員 | `/apply/member`：SCOUT ID ＋ 名冊姓名 | 一次性啟用碼 → 首次登入 → **註冊 passkey** |
| 成人（領袖／家長）| `/apply/adult`：Email ＋ 姓名 | 一次性啟用碼 → 首次登入 → **註冊 passkey** |

**一次性啟用碼**：
1. 批准時產生（只存 hash、7 日有效、用一次即廢）。
2. 由所屬領袖／管理員**線下交付**（當面／家長渠道；唔經 URL、唔經 log）。
3. 首次以 SCOUT ID ＋ 啟用碼登入 → **強制註冊 passkey** → 啟用碼作廢 → session 建立。

### 2.4 Passkey 實作（Supabase Auth）

```ts
// 註冊：呼叫 Supabase 原生 WebAuthn
const { data, error } = await supabase.auth.signUpWithWebAuthn({
  email: scoutIdToEmail(scoutId),   // 內部映射，成員唔需要知
});
await supabase.auth.registerPasskey();   // 觸發瀏覽器 WebAuthn 對話框

// 之後登入：一個掣
await supabase.auth.signInWithWebAuthn();
```

- **Passkey 存喺 Supabase Auth**（`auth.webauthn_credentials`），2.0 唔自己存任何 key material。
- 一個帳戶可以有多個 passkey（手機 ＋ 電腦），由用戶自己管理。
- **Credential 綁定 origin**：釣魚網站嘅 origin 唔同 → 簽章驗證失敗 → 自動無效。

### 2.5 密碼 fallback（只在必要時）

| 情況 | 處理 |
|---|---|
| 裝置唔支援 passkey | 提供密碼路徑，但**登入後即刻提示註冊 passkey** |
| 所有 passkey 都唔見（換機／遺失）| 由領袖**線下發新啟用碼**（唔係電郵重設）|
| 成員未滿 16 歲 | **只准** passkey ＋ 啟用碼；唔提供密碼（防止弱密碼）|

**密碼 fallback 生效時**：
- 只存 `bcrypt`（cost ≥ 12）或 Argon2id，**唔准**自寫 PBKDF2 迭代數。
- 連續 5 次失敗 → 15 分鐘鎖定（按帳戶＋IP）。
- 提示一律「帳號或認證失敗」，唔透露帳戶存在。

### 2.6 唔准做

| ❌ | 為什麼 |
|---|---|
| 自己寫密碼 hash 邏輯 | 唔應該自己造鎖 |
| 「忘記密碼」用電郵 6 位數驗證碼 | 電郵本身可以被入侵；1.0 已經證明要用領袖線下介入 |
| 管理員可以讀密碼 | 根本冇密碼可讀 |
| 用姓名／Email 做人物鍵 | 未定（[01-DECISIONS](01-DECISIONS.md) §14）；SW 用 `account_id` |
| Email 當已驗證 | Email 所有權核實仍未定（同上）|

### 2.7 驗收

- [ ] 新帳戶首次登入 → 強制註冊 passkey
- [ ] 已註冊 passkey 後 → 登入唔需要打密碼
- [ ] 用錯誤 origin 測試 WebAuthn → 驗證失敗
- [ ] 多個 passkey（手機＋電腦）都入得到
- [ ] 移除 passkey 需要重新認證
- [ ] 冇任何 table 存 `password_hash`（除非 fallback 啟用）
- [ ] 領袖重設 = 發新啟用碼，**唔係**知曉舊密碼

---

## 3. 登入、session、撤銷（B5；2026-12-05 起單一 origin）

- **單活躍 session**：新登入踢舊（≤60 秒內生效），入 `gate_audit`。
- **一條 World session**：全站同一 origin（[09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md)），所以**只有一條 cookie**：
  - Cookie 名 `world_session`，`HttpOnly; Secure; SameSite=Lax; Path=/`。
  - 有效期 **8 小時**，滑動續期（每次有效請求延長，上限 8 小時）。
  - **唔再逐 App 種 cookie、唔再跨 origin 換票**（A5 時代嘅做法已作廢）。
- **被踢感知（B5）**：shell 每 60 秒 `GET /api/session/status`；回 `active:false`（或帳戶／membership 已撤銷）→ 即刻登出回登入頁。冇回應 → 重試一次，再失敗按離線寬限（§7）處理。
- 改密碼／登出全部 → 撤銷全部 session（`revoked_reason`）。
- **撤銷即時**：後端每次驗權查現值（帳戶 status、membership、role），唔靠 cookie 內含物（鐵則 2）。

---

## 4. 入場票（由「每 App 換 session」降級為「外部深層進入用」）

> **2026-12-05 重大簡化**：全站同源之後，正常使用**唔需要票**——登入一次、cookie 一直有效、路由直接開。[01-DECISIONS §27](01-DECISIONS.md)

| 場合 | 要唔要票 | 做法 |
|---|:--:|---|
| 由大廳撳建物卡入 App | ❌ 唔要 | 只改路徑，cookie 照用 |
| 由大廳開 iframe 面板 | ❌ 唔要 | 同源，`src` 直接用，面板內 cookie 有效 |
| 由**外部連結**（WhatsApp／Push／QR）深層入 | ✅ 要 | 未登入 → `/login?next=/app/<slug>/<sub>` → 登入後回原位 |
| 已裝 PWA 開 icon | ❌ 唔要 | 有 cookie 就直入；冇就登入頁 |

**保留嘅一次性票（只用喺跨裝置／外站轉入）**

| 項 | 規則 |
|---|---|
| 發 | `/api/ticket`：簽 `sub`、`exp`（60 秒）、`jti`、`device_id` |
| 傳 | fragment `#t=<票>`（唔用 query：會入 log／Referer） |
| 清 | 驗票後即刻 `history.replaceState` 清走；響應帶 `Referrer-Policy: no-referrer` |
| 換 | 驗簽＋一次性 `jti`（用過即廢）→ 種 `world_session` |
| 回跳 | `next` **只准站內相對路徑**（`/` 開頭）；外鏈一律拒（防 open redirect） |
| 失敗 | fail-closed 回 `/login?next=…`；pending／blocked 帳戶取唔到票 |

**深層連結統一格式**：`/app/<slug>`（＋App 自定子路徑，例如 `/app/circulars/notice/<id>`）。
舊格式 `?app=<slug>&next=<path>` **308 redirect** 到新路徑，令舊分享連結唔會 404。PLAT-04 通告 slug ＝ **`circulars`**（「圖書館」只係顯示名）。

**已作廢（唔准再寫）**：❌ 每 App 自己種 session cookie；❌ iframe `src` 帶 `#t=` 票；❌ in-memory token 代替 cookie；❌ 純靜態 App 用非對稱票自我驗證（同源之後冇「純靜態獨立 App」呢回事）。

---

## 5. 權限判定（唯一規則；A2 拍板）

- 一律**後端／RLS 即時查**（鐵則 2）；`memberships` 係唯一權限來源。
- 子 App 只讀票 `sub` 身份；role／scope 由後端每次查 DB／RLS 判定。
- 前端 claims／名牌只影響顯示；server 先係安全邊界（前端閘唔當邊界）。
- 跨支部資料按 [03-CATALOG](03-CATALOG.md) §6.2 双方同意 grant；後端逐次驗。

---

## 6. Roster／旅團 space 二層（唔係第二次登入）

沿用 [01-DECISIONS](01-DECISIONS.md) §16：登入 World 一次；進 space 要 `space.status=active`＋account 在該 space roster，兩者成立先放行；leader 功能另驗有效 `leader` membership。唔重打密碼、唔係 MFA。

---

## 7. 離線寬限（A14）

- PWA 離線開 icon：**最後一次成功驗證 World session 後 N 小時內（預設 24h；各 App spec 可收緊）只准唯讀**本地已載入內容。
- 寫入、敏感讀一律要 online 驗證；超出寬限／從未驗證 → fail-closed 回登入。
- MG7 不變：唔准 standalone 全功能放行；離線寬限＝唯讀快取，唔係本地帳戶。

---

## 8. Scope 規則（A11／A12／B6）

- 命名 `<領域>:<對象>:<動作>`；一律用 [02-APP-SPEC](02-APP-SPEC.md) §4 對照表；**唔准自創**（例：冇 `members:all:write`、冇 `book:unit:read`；係 `world:accounts:approve`、`book:<branch>:read`）。
- `world:accounts:approve`：owner 全域；**owner 可授權旅級審批人**（B6：scope 限指定 troop 範圍，只可批自己旅嘅申請，入 audit）；唔再係「幾百人全靠你一個批」。
- `world:memberships:manage`：限獲授權單位嘅 roster／role。
- 領袖權限＝明確 unit membership＋`leader` role；Email／能開 App 本身唔授權限。

---

## 9. 圖書館 ↔ World 接口（A3）

- 圖書館留喺**另一個 Supabase account**（[01-DECISIONS](01-DECISIONS.md) §21）；**唔做 cross-account foreign key**。
- 圖書館驗身份：用 World 票／session 呼叫 World `/api/verify`；圖書館 DB 只存 **`account_id` 文字欄**（uuid 文本），當對應鍵，唔做 FK。
- Push 訂閱表加 `account_id`（nullable → 遷移 → not null）；通知 link 一律 `/app/circulars/notice/<id>`。
- 唔用 Email／姓名做鍵；PLAT-04 認 World 帳戶只靠 `account_id`。

---

## 10. 安全營運（B2／A6／A8／B9）

- **登入失敗（B2）**：唔做完全鎖死（防「故意鎖死小朋友帳號」濫用）；按**帳戶＋IP 逐步延遲**（1s→2s→4s…cap 60s）＋同 IP 限速；提示同「密碼錯」一致（唔透露帳戶存在）。
- **快速編輯 PIN（A6）**：**統一由 PLAT-01 Store 後端驗證**（`/app/<slug>/quick-edit`）；PIN 只存 Store 嘅 server-side Vercel env；各 App 只讀 `app_content_overrides`；純靜態 App 唔使自己驗 PIN。PIN 永遠唔係管理員認證。
- **審計保留期（A8）**：**待定**——未定前唔宣稱「永久」；列入 M8 前置第 11 項同保留政策一並定案。
- **主鍵慣例（B9）**：一律 `account_id`；`member_id` 名棄用（舊表遷移時改名或加 view）。

---

## 10a. 外部系統接駁（2026-12-06，**冇 proxy**）

### 10a.1 首先：2.0 內部根本唔需要 proxy

`/api/proxy` 呢個概念係 1.0 遺留——因為 1.0 嘅資料喺 **Google Apps Script**，前端唔可以直接打（key 會露），所以要一個 server 側中轉。

**2.0 嘅資料喺 Supabase。前端直接呼叫。**

```
1.0：前端 → /api/proxy（server 側加 GAS key）→ GAS → Sheet
2.0：前端 → Supabase client → Postgres ＋ RLS
```

**冇轉發，就冇「轉發層漏白名單」呢種漏洞。** 權限由 RLS 喺資料庫層執行，唔係由一段 JS 決定。

| 1.0 嘅問題 | 2.0 點解冇 |
|---|---|
| proxy 漏咗 `load` 喺白名單 → 洩 14 人 | 冇 proxy。RLS 按 `auth.uid()` 過濾，匿名叫用根本冇 row |
| proxy 注入 server key 代匿名者 | 前端用 anon key，權限受 RLS 限制，唔存在「代簽」 |
| 4 張表要人手同步 | 冇表。權限寫喺 RLS policy，跟 table 一齊改名 |
| 錯誤回傳洩 key | 前端從來冇見過 service key |

### 10a.2 咁「外部系統」點接？（BADGE／區管理／旅團系統）

呢批**仍然要經一層 server**，但唔係「proxy」——係**有型別嘅 RPC 端點**，用同一套型別推導（見 §10b）。

| 對象 | 點接 | 為什麼 |
|---|---|---|
| Supabase（2.0 自家資料）| **前端直連** ＋ RLS | 冇中間層可出錯 |
| BADGE／旅團系統／區管理（GAS）| `POST /api/rpc/<name>`，**request／response 都由 schema 生成** | GAS key 只喺 server env；端點存在與否由 schema 決定 |
| Gemini Canvas | 連結（唔部署）| 唔關資料事 |

**關鍵分別**：

```js
// ❌ 1.0 思維：proxy 收一個 action 字串，switch 去唔同上游
POST /api/proxy  { action:'load', troopId:'0042' }

// ✅ 2.0：每個能力係一個具名、有型別嘅端點
POST /api/rpc/loadTroopProgress  { troopId: '0042' }   // 型別驗證，schema 決定收咩
```

- **冇「action 字串」**→ 冇「白名單漏咗某個字串」呢種漏洞。
- 端點係檔案，唔存在 = 404（Next.js 路由本身行為，唔需要自己寫）。
- 輸入由 schema 驗（§10b），唔需要人手 `pick()`。

### 10a.3 三重限制（仍然要，但唔再靠人手同步）

```ts
// app/api/rpc/loadTroopProgress/route.ts
import { LoadTroopProgressIn, LoadTroopProgressOut } from '@/contracts/badge';

export async function POST(req: Request) {
  const session = await requireSession();          // ① 冇 session → 401，零上游 fetch
  const input = LoadTroopProgressIn.parse(await req.json());  // ② 型別驗證，多出欄位自動拒
  const out = await callBadge(input, { actor: session.sub }); // ③ 審計帶真實 actor
  return Response.json(LoadTroopProgressOut.parse(out));      // ④ 回傳也驗，多出欄位自動剔
}
```

**四步用同一份 schema**：`LoadTroopProgressIn`／`Out` 就係真理，唔存在「另一張表要記得改」。

### 10a.4 仍然要嘅防護（但只喺 `/api/rpc/*`）

| 防護 | 值 |
|---|---|
| 限流 | 20 次／10 分鐘／IP（公開寫入端點）|
| body 上限 | 4.5MB |
| 上游 timeout | 15 秒 |
| 錯誤遮蔽 | 只回 `{ code:'UPSTREAM' }`，唔回上游原文 |

### 10a.5 驗收

- [ ] `grep -r 'api/proxy'` 為空（2.0 唔應該有呢個字）
- [ ] Supabase 直連；每個 table 都有 RLS policy
- [ ] 匿名 `select` 敏感 table → 0 row（實測）
- [ ] `/api/rpc/*` 冇 session → 401
- [ ] `/api/rpc/*` 多送未定義欄位 → 400（schema 拒）
- [ ] 上游出錯 → 回應只有 `code`，冇 key／URL

---

## 10b. 型別驅動（一份 schema，全域推導）

### 10b.1 原則

**唔准有「兩份要人手保持同步嘅嘢」。** 2.0 嘅做法：**schema 係唯一真理，其他全部自動生成。**

```ts
// contracts/badge.ts — 唯一真理
import { z } from 'zod';

export const LoadTroopProgressIn = z.object({
  troopId: z.string().regex(/^\d{4}$/),
});

export const LoadTroopProgressOut = z.object({
  members: z.array(z.object({
    id: z.string(),
    name: z.string(),
    ymis: z.string(),
    unit: z.string(),
  })),
});
```

**由呢一份自動得到**：

| 用途 | 點嚟 |
|---|---|
| Server 驗證 | `LoadTroopProgressIn.parse()` |
| Client 型別 | `z.infer<typeof LoadTroopProgressOut>` |
| 前端 fetch 函數 | 由 codegen 產生，型別自動對上 |
| 測試 fixture | 由 schema 產生合法／非法樣本 |
| OpenAPI 文件 | 由 schema 產生 |

**冇人手寫第二份。**

### 10b.2 呢個就係「唔用 C++」嘅意思

| 舊（1.0／C++ 思維）| 新（2.0）|
|---|---|
| 人手寫 4 張白名單表 | 一份 schema，四個用途 |
| 前端同後端各自寫一次型別 | 一份 |
| 文件靠人寫，跟唔上 code | 由 schema 生成，永遠同步 |
| 漏改其中一處就爆 | 只有一處，唔存在漏 |

### 10b.3 適用範圍

| 用 schema | 唔用（直接寫）|
|---|---|
| 所有 `/api/rpc/*` 嘅 request／response | 靜態頁面 |
| 所有 Supabase table 嘅 row 型別 | CSS／樣式 |
| 所有表單輸入 | 遊戲裝飾動畫 |

**唔准**為咗「快」而跳過 schema——跳過就係回到 1.0。

---

## 11. 名牌與個人資料

規則喺 [01-DECISIONS](01-DECISIONS.md) §17–18（角色名牌、opt-in 額外欄位、`world`／`unit`／`private` audience、未成年自決）。**唔喺度重寫**；實作 API 過濾一律 server-side。

---

## 12. Enum 清單（D4；散落各處嘅值集中喺度）

| Enum | 值 |
|---|---|
| `world_accounts.account_status` | `pending`｜`active`｜`blocked`｜`rejected` |
| `memberships.role` | `owner`（＝GM＝超管，用戶 **SHEEP** 本人——[01-DECISIONS](01-DECISIONS.md) §22）｜`admin`｜`leader`｜`member`｜`parent`｜`temp_guest` |
| `memberships.status` | `active`｜`expired`｜`revoked` |
| `registration_requests.status` | `pending`｜`approved`｜`rejected` |
| `apps.status` | `planned`｜`building`｜`pilot`｜`live`｜`paused`｜`retired` |
| `access_mode` | `entry-gate`（要登入；預設）｜`open`（明確核准公開頁）｜`closed`（關入口）；舊值 `registered`＝`entry-gate` 同義，遷移歸一 |
| `identity_mode` | `central`｜`public_exception`（需書面批准） |
| `session_policy` | `central_single_device`｜`none` |
| `gate` | `hard`（有後端）｜`soft`（純靜態）｜`none` |
| `data_sensitivity` | `low`｜`medium`｜`high` |
| profile `audience` | `world`｜`unit`｜`private` |
| branch codes | `gh`｜`cubs`｜`scout`｜`vs`｜`rs` |

---

## 13. 變更紀錄

| 日期 | 版號 | 改乜 |
|---|---|---|
| 2026-12-04 | 契約 v1 | 初稿：身份規則統一寫一次（檢討報告 D1）；鐵則（票＝sub、權限後端即時查）、詞彙表、啟用碼、`#t=` 票、離線寬限、審批 delegation、圖書館接口、enum、account_id 主鍵 |
| 2026-12-05 | 契約 v2 | **單一 origin**：§3 改單條 `world_session` cookie（8h 滑動）；§4 票降級為「外部深層進入用」，刪除每 App 換 session／iframe `#t=`／純靜態自我驗證；深層連結改 `/app/<slug>`（舊 `?app=` 308） |

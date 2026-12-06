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

## 2. 帳戶：申請、批准、啟用、密碼（A14 前半＋B1）

| 身份 | 申請 | 批准後啟用 |
|---|---|---|
| SCOUT ID 成員 | `/apply/member`：SCOUT ID＋名冊姓名 | **一次性啟用碼**流程（B1） |
| 成人（領袖／家長） | `/apply/adult`：Email＋姓名＋自設密碼 | Email＋密碼登入；批准前一律 `pending` 唔登入 |

**成員啟用碼流程（B1，補足舊稿冇講「初始密碼點交」）**：
1. 管理員批准 → 系統產生**一次性啟用碼**（只存 hash、有效期 7 日、用一次即廢）。
2. 由所屬領袖／管理員**線下交付**（當面／家長渠道；唔經 URL、唔經 log）。
3. 成員首次以 SCOUT ID＋啟用碼登入 → **強制設定密碼**（`must_change_pw`）→ 啟用碼作廢。
4. 重設密碼同理（`owner_reset_password` → 新啟用碼 → 強制改密碼）。

- 密碼只存 hash；唔准明文、唔寫 Git／env／聊天。
- Email 所有權核實方式仍未定（見 [01-DECISIONS](01-DECISIONS.md) §14 待定）；未定前唔可聲稱 Email 已驗證。
- 同一自然人 SCOUT ID＋Email 帳戶連結方式待定；暫唔可用 Email／姓名做人物鍵。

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

## 10a. 代理層契約（`/api/proxy`）— 2026-12-06，2.0 重寫（非 1.0 補丁）

> **1.0 嘅演進係「出事 → 補一層」**：冇白名單 → 加 action 白名單 → 加參數白名單 → 加 POST 白名單 → 加欄位白名單。四張表要人手同步；加咗 action 但漏喺另一張表登記，就再爆一次。`scout-district-portal` v4.39.0 嘅註解自己都寫明呢個風險。
>
> **2.0 唔承接呢條補丁鏈。** 一個 action 一個登記；登記入面已經寫明它係咩、收咩、回咩。冇「第二張表要記得同步」。

### 10a.1 一句話

**代理層唔係「轉發器」，係「唯一出入口」。** 未登記嘅 action 唔存在——唔係「被擋」，係**根本冇呢條路**（404，唔係 403／401）。

### 10a.2 單一登記表

```js
// server/registry.js — 唯一真理。一個 action ＝ 一筆登記。
export const ACTIONS = {
  // ── 公開讀取（匿名可呼叫；只准目錄式，禁一切個人資料）──
  getSystem: {
    method: 'GET', auth: 'none',
    params: [],                       // 收咩（白名單，唔喺名單＝丟棄）
    returns: ['locked', 'lockMessage'], // 回咩（多出嘅上游欄位一律剔除）
  },
  listDistrictTroops: {
    method: 'GET', auth: 'none',
    params: ['districtCode'],
    returns: ['troop', 'label', 'organizer', 'sectionCounts', 'units'],
  },

  // ── 要憑證（session／sig）。auth 一寫，憑證閘自動生效 ──
  load: {
    method: 'GET', auth: 'session',
    params: ['troopId'],
    returns: ['me', 'members', 'badges', 'logs'],
  },
  saveProgress: {
    method: 'POST', auth: 'session',
    params: ['troopId', 'memberId', 'items', 'date'],
    returns: ['written', 'skipped'],
  },

  // ── 公開提交（匿名可寫，但逐欄位過濾＋限流）──
  submitFeedback: {
    method: 'POST', auth: 'none',
    submit: true,                      // 標記為公開寫入 → 自動套用限流＋body 上限
    params: ['type', 'title', 'body', 'contact'],
    returns: ['code'],
  },
};
```

**一筆登記同時決定五件事**——唔可能漏：

| 由登記自動推出 | 點嚟 |
|---|---|
| 條路存在唔存在 | 有登記＝有；冇登記＝404 |
| 要唔要憑證 | `auth: 'none' \| 'session' \| 'sig'` |
| 收咩參數 | `params`（其餘丟棄）|
| 回咩欄位 | `returns`（其餘剔除）|
| 要唔要限流 | `submit: true` 自動套用 |

> 呢個就係「進步」：1.0 係**四張表互相對照**，2.0 係**一份資料四種用途**。加 action 只改一個地方。

### 10a.3 憑證閘：喺 handler 之前

```js
export async function handle(action, ctx) {
  const spec = ACTIONS[action];
  if (!spec) return notFound();                  // 404，唔洩漏存在

  if (spec.auth !== 'none') {
    const ok = await verifyCredential(ctx, spec.auth);
    if (!ok) return unauthorized();              // ← 零上游 fetch
  }
  if (spec.submit && !(await rateLimit(ctx.ip))) return tooMany();
  if (ctx.bodyBytes > MB(4.5)) return tooLarge();

  const clean = pick(ctx.input, spec.params);    // 丟棄未登記參數
  const raw = await callUpstream(action, clean); // 呢一步之前，一切都已驗完
  return pick(raw, spec.returns);                // 剔除未登記回傳欄位
}
```

**順序寫死**：`存在 → 憑證 → 限流 → 大小 → 過濾入 → 呼叫 → 過濾出`。
任何一步唔過就**唔會**行到下一步。呢個順序唔可以改。

### 10a.4 三條不可違反（由 1.0 實測得出）

| # | 規則 | 1.0 真實反例 |
|:--:|---|---|
| 1 | **冇登記＝冇呢條路** | 舊 `proxDebug` 任何人 GET 到就讀到 key 頭 6 字元 |
| 2 | **冇憑證＝拒絕，零上游 fetch** | `cubsbadge` 匿名請求借用 server key 讀走 14 名成員 |
| 3 | **入同出都要過濾** | 前端自填 `role:'owner'` 直接生效（E4）|

### 10a.5 錯誤回應：一律唔講內部

```js
const notFound   = () => ({ ok:false, error:'找不到', code:'NOT_FOUND' });
const unauthorized = () => ({ ok:false, error:'需要登入', code:'NO_CREDENTIALS' });
const tooMany    = () => ({ ok:false, error:'太頻繁，請稍後', code:'RATE_LIMIT' });
const tooLarge   = () => ({ ok:false, error:'內容過大', code:'PAYLOAD_TOO_LARGE' });
const upstreamFail = () => ({ ok:false, error:'服務暫時無法回應', code:'UPSTREAM' });
```

- **永遠唔回傳**上游 `message`／URL／key（上游錯誤可能含 key）。
- 內部 log 可以有詳情，**回應唔可以**。

### 10a.6 每個代理嘅驗收（實測，唔係推論）

- [ ] `ACTIONS` 係唯一登記表；`grep` 唔應該搵到第二份 action 清單
- [ ] 未登記 action → **404**（唔係 403／401）
- [ ] 匿名打 `?action=load&troopId=0042` → **401**
- [ ] 匿名打 `?action=getAllUsers` → **404**（根本冇登記）
- [ ] 登記咗但冇帶參數（例缺 `districtCode`）→ **400**
- [ ] 前端多送未登記參數 → 上游收唔到（用上游 log 核實）
- [ ] 上游多回未登記欄位 → 前端收唔到
- [ ] body >4.5MB → 413；30 次／10 分鐘 → 第 21 次 429
- [ ] 上游出錯 → 回應只有 `UPSTREAM`，冇 key／URL

### 10a.7 新加 action 嘅流程（三步，唔會漏）

```
① 喺 server/registry.js 加一筆（method／auth／params／returns）
② 喺前端 lib/api.ts 加 caller
③ 加一條測試：匿名呼叫 → 預期 401 或 404
```

**冇第 4 步。** 唔需要記住「仲有邊張表要改」。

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

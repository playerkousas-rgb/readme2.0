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

## 10a. 代理層契約（`/api/proxy`）— 2026-12-06 加，源於 1.0 實測

> **背景**：1.0 三個系統嘅 `/api/proxy` 質素差天共地。`member-portal`（服務平台）同 `scoutbadge` 本身正確；`cubsbadge` 曾經用黑名單，漏咗 `load`／`getConfig`／`getAllUsers`，導致**匿名請求借 server-side API key 讀走 14 名真成員姓名／YMIS／小隊**。
>
> **2.0 嘅代理層一律照本節做。** 呢節嘅每一條都係由實測得出，唔係理論。

### 10a.1 三條不可違反

| # | 規則 | 反例（1.0 真實發生過）|
|:--:|---|---|
| 1 | **白名單，唔係黑名單** | `SENSITIVE_ACTIONS` 漏咗 `load` → 全旅資料外洩 |
| 2 | **冇憑證＝拒絕，零上游 fetch** | 匿名請求仍會 `fetch` 上游 GAS，借 server 嘅 key |
| 3 | **逐欄位白名單，唔係整個 payload 轉發** | 前端自填 `role:'owner'` 直接生效（E4）|

### 10a.2 GET 白名單（只准列舉式讀取）

```js
const PUBLIC_GET = new Set([
  'getConfig', 'getSystem', 'getPublicInfo',
  'listCourseLinks', 'listVenues', 'listItems',
  'listAnnouncements', 'listDistrictTroops', 'listPublicWarrants',
]);
```

- **只准 `list*`／`getPublic*`／`getSystem` 呢類「目錄式」讀取**。
- **一律禁止**：`load`／`getMembers`／`getAllUsers`／`getConfig`（如含敏感欄）／`exportAll`／任何回傳個人資料嘅 action。

> 呢個清單直接抄 `member-portal`（實測正確）：`getAllUsers` 會被擋，`listDistrictTroops` 會放行。

### 10a.3 POST：逐欄位白名單

```js
// 正確：逐個 action 明列允許嘅欄位
const POST_SCHEMA = {
  venue:        ['date', 'timeSlot', 'purpose', 'contact', 'note'],
  stock:        ['itemId', 'qty', 'purpose'],
  stockBatch:   ['items', 'purpose'],
  activityNotice:['troop', 'activity', 'date', 'contact'],
  feedback:     ['subject', 'body', 'contact'],
  visit:        ['date', 'purpose', 'contact'],
  courseReg:    ['courseId', 'name', 'unit', 'contact'],
};
```

- **唔准** `{ ...payload }` 直接轉發。
- 未列入 schema 嘅欄位 → **丟棄**（唔係報錯，避免洩漏 schema）。
- 伺服器**再驗**：`getSystem().locked` 為真 → 拒所有寫入。

### 10a.4 五條硬性防護

| 防護 | 值 | 理由 |
|---|---|---|
| **限流** | 20 次／10 分鐘／IP | 防灌爆 GAS quota |
| **body 上限** | ≤4.5MB | Vercel 硬限 4.5MB；提早回 413 |
| **上游 timeout** | 15 秒 | 唔好令用戶等到無了期 |
| **錯誤遮蔽** | 唔回傳上游原文 | 上游錯誤可能含 key／URL |
| **回傳 sanitize** | 逐欄位剔除 | 上游多咗欄位都唔會漏 |

```js
function safeUpstreamError(e) {
  // 永遠唔回傳 e.message（可能含 key）
  return { ok:false, error:'上游暫時無法回應', code:'UPSTREAM' };
}
```

### 10a.5 `districtCode`／`troopId` 必需

- 缺 `districtCode` → **400**（係設計，唔係漏洞）。呢個防止「唔知問邊個區」嘅請求到達上游。
- `troopId` 同理；未知旅團 → **404**（唔改錯誤碼合約）。

### 10a.6 三種憑證（`scoutbadge` 實測範本）

```js
const hasToken       = typeof payload.token === 'string' && payload.token.length > 0;
const hasUpstreamSig = !!(payload.sig && payload.sig_ts && payload.sig_nonce);
const isPortalSig    = !!(payload.childId && payload.sub && payload.scope && payload.exp && payload.sig);

if (!PUBLIC_ACTIONS.has(action) && !hasToken && !hasUpstreamSig && !isPortalSig) {
  logResult({ troopId, action, status: 401 });
  return fail(res, 401, '需要登入', 'NO_CREDENTIALS');   // ← 零上游 fetch
}
```

**關鍵**：檢查喺 `sanitizeForwardPayload()` **之前**。即係話匿名請求**連上游都唔會打**。

### 10a.7 驗收（每個代理都要逐條做）

- [ ] 白名單制（`grep PUBLIC_ACTIONS`／`PUBLIC_GET` 係 Set，唔係 `Array.includes` 黑名單）
- [ ] 匿名請求 `?action=getAllUsers` → **401**（實測，唔係推論）
- [ ] 匿名請求 `?action=load&troopId=0042` → **401**
- [ ] 缺 `districtCode`／`troopId` → 400／404
- [ ] body >4.5MB → 413
- [ ] 連打 30 次 → 第 21 次起 429
- [ ] 上游錯誤回傳**唔含** key／URL
- [ ] 回傳欄位同 schema 完全一致（多出嘅已剔除）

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

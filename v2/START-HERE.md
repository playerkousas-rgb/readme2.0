# START HERE — 新世界嘅起點

> **你唔需要讀 1.0。你唔需要讀任何對話紀錄。你唔需要重新踩過任何一次坑。**
>
> 呢份文件就係起點。所有前人撞過嘅牆，已經變成下面嘅規則。你由規則開始，唔係由空白開始。

---

## 0. 你要做嘅事，一句話

**把 91 個散落嘅系統，變成一個遊戲。**

用戶撳一撳就入到，唔需要跳來跳去、唔需要記住邊個網址、唔需要打幾次密碼。

---

## 1. 三個不能違反

### 1.1 規格係唯一真理

| ❌ | ✅ |
|---|---|
| 睇 1.0 程式碼然後「參考」 | 睇 `v2/` 規格 |
| 憑記憶／憑對話 | 憑文件 |
| 規格冇寫就自己發明 | 規格冇寫就**停手問** |

**1.0 嘅 code 唔可以 import、唔可以複製、唔可以「大致照做」。** 1.0 嘅價值已經全部抽成規則，寫喺 `v2/`。

### 1.2 一份資料，多種用途

**唔准有「兩份要人手保持同步嘅嘢」。**

| 一份登記 | 同時決定 |
|---|---|
| `apps` 表（[03-CATALOG](03-CATALOG.md)）| 編號／路由／scope／入口政策／大廳有冇卡 |
| Zod schema（[06-IDENTITY §10b](06-IDENTITY-CONTRACT.md)）| server 驗證／client 型別／測試／文件 |
| `SCHEMA`（[10-STANDARDS §6](10-STANDARDS.md)）| 型別／預設／範圍／fail-closed |
| `APP_META`（[10-STANDARDS §2](10-STANDARDS.md)）| spec 版號／chunk 版號 |

**反面教材**：1.0 加一個 API action 要改 **4 張表**（`GET_ACTIONS`／`GET_PARAM_WHITELIST`／`POST_ACTIONS`／`PUBLIC_SUBMIT_FIELDS`）。漏一張就洩一次資料。**2.0 冇呢個可能，因為只有一份。**

### 1.3 冇中間層，就冇中間層嘅漏洞

```
1.0：前端 → /api/proxy（server 加 key）→ GAS → Sheet
     ↑ 呢層漏白名單 → 14 名成員姓名／YMIS／小隊被匿名讀走

2.0：前端 → Supabase（RLS）→ Postgres
     ↑ 權限喺資料庫層，唔係喺一段 JS
```

**唔係「proxy 修好」，係「冇 proxy」。**

---

## 2. 前人撞過嘅十面牆（唔准再撞）

> 每一條都係真實發生過，唔係假設。**唔需要知道 1.0 點寫，只需要知道唔可以咁做。**

| # | 牆 | 一句話 | 2.0 規則 |
|:--:|---|---|---|
| **E1** | 冇憑證就放行 | 「佢冇帶 key，即係唔使查」→ 回全部成員 | **冇憑證＝拒絕**（[06](06-IDENTITY-CONTRACT.md) 鐵則 3）|
| **E2** | 代匿名者用憑證 | server 幫匿名請求加 key 打上游 | **代理只代表已驗證主體**（鐵則 4）|
| **E3** | 黑名單思維 | 寫「邊啲要保護」→ 漏一個漏一次 | **白名單**：冇登記＝唔存在 |
| **E4** | 信請求自填角色 | `body.role='admin'` 直接生效 | 角色**只**由後端查表 |
| **E5** | 兩條認證路徑 | 一條有審計、一條冇 | **只有一條**認證路徑 |
| **E6** | 總掣擋唔到自己 | kill switch 喺 auth 之後才檢查 | kill switch 喺**所有**入口之前 |
| **E7** | 審計寫唔到照繼續 | 「冇表就靜靜略過」 | 審計失敗＝操作失敗 |
| **E8** | 前端造 token | `token = 'portal-' + Date.now()` | token **只**由後端簽發 |
| **E9** | 假設畫面夠大 | 30 欄矩陣、批量工作台 | **每功能手機完成得到** |
| **E10** | 憑證寫死喺碼 | `sheep`／`0728` 寫入原始碼 | 憑證**只**喺 env |

**完整版（含 1.0 實況）**：[01-DECISIONS §31](01-DECISIONS.md)。呢十條係你開工前最後一次自檢。

---

## 3. 前人試過、唔work、已經否決嘅方向

> **呢份清單同上面一樣重要。** 冇佢，你會重新提出已經被否決嘅方案。

| 已否決 | 為什麼 | 替代 |
|---|---|---|
| **一個 App 一個 Vercel project** | 91 個 repo 管唔到；風格散 | **一個 monorepo、一個 origin** |
| **用 iframe 做共存答案** | 用戶要共存 = 同一個網域 | **同源**；iframe 只用於「對方有自己 Sheet／帳密」 |
| **`/api/proxy` 轉發** | 就係漏洞來源 | **Supabase 直連 ＋ RLS** |
| **自己存密碼 hash** | 自己造鎖；重設流程係最大攻擊面 | **Passkey（WebAuthn）** |
| **4 張白名單表** | 漏一張爆一次 | **一份 Zod schema** |
| **「唔用 React」做教條** | 複雜 App 難維護 | **按 chunk 預算決定**（Preact 4KB 可以用）|
| **把 BADGE／管理系統搬入遊戲** | 30 欄矩陣、批量工作台、YMIS PDF —— 桌面本質 | **留喺電腦，遊戲內只放**看／提交**類 |
| **自己寫遊戲引擎／3D** | 2D 像素風用 CSS＋canvas 夠 | **零遊戲引擎** |
| **統一改 91 個 repo 名** | 壞連結 | **唔改名** |
| **1.0 即刻退役** | 2.0 未完成就搬用戶 = 災難 | **長期並存**（[§30](01-DECISIONS.md)）|

---

## 4. 系統分三類（由「資料喺邊」決定）

| 類 | 判斷 | 位置 | 數量 |
|:--:|---|---|:--:|
| **①** | 資料喺**我哋** Supabase | `/app/<slug>`，直連 ＋ RLS | ~60 |
| **②** | 資料喺**對方**（有對方 Sheet／帳密）| 對方網域 iframe ＋ **第二重登入** | ~10 |
| **③** | **冇資料**（純運算／工具）| `/app/<slug>`，零後端 | 46 |

**你唔需要「揀模式」——答案由事實決定。** 唯一要問：**呢個系統嘅資料喺邊個手上？**

**② 類嘅理由**（唔係技術，係信任）：旅團領袖擔心「GM 能偷佢哋資料」。遊戲帳密全部喺 GM 手；如果 SCOUTGAME 可以自動代簽入旅團，**觀感上已經失去控制權**。所以：**遊戲帳密（我哋）＋ 旅團帳密（對方驗）**，兩重。

---

## 5. 五份必讀，其餘按需要

| # | 檔案 | 幾時讀 | 你會得到 |
|:--:|---|---|---|
| **1** | [`09-MONOREPO-LAYOUT.md`](09-MONOREPO-LAYOUT.md) | **做 M1 前** | repo 結構／路由／chunk／error boundary／deploy |
| **2** | [`06-WORLD-UI.md`](06-WORLD-UI.md) | **做大廳前** | 2D 像素大廳五件、7 張卡、遊戲化邊界 |
| **3** | [`06-IDENTITY-CONTRACT.md`](06-IDENTITY-CONTRACT.md) | **做登入前** | 四條鐵則／passkey／session／scope／型別驅動 |
| **4** | [`10-STANDARDS.md`](10-STANDARDS.md) | **每個 App** | G／V／W／L／S 全站標準（唯一標準來源）|
| **5** | [`02-APP-SPEC.md`](02-APP-SPEC.md) | **寫 App spec** | 14 節模板（唔准改）／scope 對照 |

**按需要**：`00-OVERVIEW`（八層）、`03-CATALOG`（編號）、`04-BUILD-ORDER`（M0–M8 次序）、`07-DATA-CONTRACT`（RLS／資料域）、`08-INTEGRATION-UX`（接駁）、`01-DECISIONS`（決策紀錄）、`apps/`（逐個 App 規劃書）。

---

## 6. 開工前 11 條自檢

> 完整版喺 [02-APP-SPEC §5](02-APP-SPEC.md)。**缺一條唔准開始。**

```
[ ] 有 v2/apps/<slug>.md（14 節全填）
[ ] id 喺 03-CATALOG 登記
[ ] scope 喺 02-APP-SPEC §4 登記
[ ] 資料屬三類中邊類（§4）
[ ] 有 Zod schema（如果接 API）
[ ] 有 RLS policy（如果存資料）
[ ] 冇第二份要人手同步嘅表
[ ] 手機 390px 可以用
[ ] 體積符合 chunk 預算
[ ] E1–E10 逐條答「冇重犯」
[ ] `node scripts/spec_lint_v1.0.mjs .` 綠
```

---

## 7. 三條最易違反嘅鐵律（貼喺最前）

1. **冇憑證＝拒絕**，唔係「冇憑證＝放行」。
2. **角色只由後端查表**，永不讀請求欄位。
3. **token 只由後端簽發**，前端永遠唔可以造。

---

## 8. 一份資料嘅例子（由 schema 到畫面）

```ts
// ① 唯一真理：contracts/badge.ts
export const LoadTroopProgressIn = z.object({
  troopId: z.string().regex(/^\d{4}$/),
});
export const LoadTroopProgressOut = z.object({
  members: z.array(z.object({
    id: z.string(),
    name: z.string(),
    ymis: z.string(),
  })),
});
```

```ts
// ② 端點（存在與否由檔案路由決定，冇白名單要寫）
// app/api/rpc/loadTroopProgress/route.ts
export async function POST(req: Request) {
  const session = await requireSession();               // 冇 session → 401，零上游 fetch
  const input = LoadTroopProgressIn.parse(await req.json());  // 多出欄位自動拒
  const out = await callBadge(input, { actor: session.sub });
  return Response.json(LoadTroopProgressOut.parse(out));      // 多出欄位自動剔
}
```

```ts
// ③ 前端（型別自動對上，冇人手寫第二份）
const data = await rpc.loadTroopProgress({ troopId: '0042' });
//    ^? LoadTroopProgressOut —— 由 schema 推導，唔會過時
```

**同一份 schema 同時係**：server 驗證、client 型別、測試 fixture、API 文件。**冇第二份。**

---

## 9. 你唔需要知道嘅事

以下**唔關 2.0 事**，唔需要研究：

| 唔需要研究 | 因為 |
|---|---|
| 1.0 嘅 `Code.gs` 點寫 | 經驗已抽成規則 |
| 1.0 嘅 `store_gate_v1.0.js` | 已被 RLS 取代 |
| 1.0 嘅 `SENSITIVE_ACTIONS` 名單 | 已被 schema 取代 |
| 1.0 嘅逐 App 換票機制 | 已被一條 cookie 取代 |
| 舊 `docs/` 任何文件 | 已刪除；有效規則喺 `v2/` |

**你唯一需要嘅係 `v2/`。**

---

## 10. 一句話收尾

> **前人走過嘅路，已經鋪成你腳下嘅地。**
> 你由呢度開始，唔係由空白開始。
> 但你要守住同一件事：**唔好再鋪一次同樣嘅路。**

---

## 變更紀錄

| 日期 | 改乜 |
|---|---|
| 2026-12-06 | 初版。新 Agent 嘅唯一起點：三個不能違反／十面牆／十個已否決方向／三類系統／五份必讀／11 條自檢。 |

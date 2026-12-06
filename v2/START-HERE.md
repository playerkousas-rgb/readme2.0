# START HERE

> **呢份係規格起點。唔需要讀 1.0，唔需要讀對話紀錄。**
> 下面係公式。**照用，唔需要重新推導。**

---

## 目標

91 個系統 → 一個遊戲。撳一撳入到，唔跳來跳去，唔打幾次密碼。

---

## 十條公式

| # | 公式 |
|:--:|---|
| **1** | **冇憑證＝拒絕。** 唔係「冇憑證＝放行」。 |
| **2** | **角色只由後端查表。** 永不讀請求欄位。 |
| **3** | **token 只由後端簽發。** 前端永遠唔造。 |
| **4** | **一份 schema 出全部。** server 驗證／client 型別／測試／文件，全部由同一份推。 |
| **5** | **冇登記＝唔存在。** 回 404，唔係 403、唔係 401。 |
| **6** | **權限喺 RLS。** 唔喺一段 JS。 |
| **7** | **全站嘅嘢做一次。** favicon／語言掣／頁尾版權，各一份。 |
| **8** | **資料喺邊，決定位置。** 見下面三類。 |
| **9** | **大廳 ≤250KB gzip；每個 App chunk ≤200KB。** |
| **10** | **手機 390px 完成全部功能。** 冇例外。 |

**呢十條唔係建議，係規則。** 有疑問睇對應文件，**唔好自行判斷例外**。

---

## 三類系統

**問一句：呢個系統嘅資料喺邊個手上？**

| 資料喺邊 | 位置 | 登入 |
|---|---|---|
| **我哋**（Supabase）| `/app/<slug>` | 一條世界 session |
| **對方**（對方有自己 Sheet／帳密）| 對方網域 iframe | 兩重：我哋 + 對方 |
| **冇資料**（純工具）| `/app/<slug>` | 一條世界 session |

**冇第四類。唔需要「揀模式」——答案由事實決定。**

---

## 禁區

❌ 一個 App 一個 repo／一個 project
❌ `/api/proxy` 轉發
❌ 自己存密碼 hash
❌ 多過一份白名單表
❌ 3D／遊戲引擎
❌ 改現有 repo 名
❌ 1.0 即刻退役
❌ BADGE／管理系統搬入遊戲
❌ iframe 做共存答案
❌ 規格冇寫就自己發明

---

## 五份必讀

| # | 檔案 | 幾時 |
|:--:|---|---|
| 1 | [`09-MONOREPO-LAYOUT.md`](09-MONOREPO-LAYOUT.md) | 做 M1 前 |
| 2 | [`06-WORLD-UI.md`](06-WORLD-UI.md) | 做大廳前 |
| 3 | [`06-IDENTITY-CONTRACT.md`](06-IDENTITY-CONTRACT.md) | 做登入前 |
| 4 | [`10-STANDARDS.md`](10-STANDARDS.md) | 每個 App |
| 5 | [`02-APP-SPEC.md`](02-APP-SPEC.md) | 寫 App spec |

其餘：`00-OVERVIEW`／`03-CATALOG`／`04-BUILD-ORDER`／`07-DATA-CONTRACT`／`08-INTEGRATION-UX`／`apps/`。

---

## 開工自檢

```
[ ] v2/apps/<slug>.md 14 節全填
[ ] id 喺 03-CATALOG 登記
[ ] scope 喺 02-APP-SPEC §4 登記
[ ] 屬三類中邊類
[ ] 接 API → 有 schema
[ ] 存資料 → 有 RLS policy
[ ] 冇第二份要人手同步嘅表
[ ] 手機 390px 可用
[ ] 符合 chunk 預算
[ ] 公式 1–10 逐條對過
[ ] spec_lint 綠
```

---

## 一份資料（完整寫法）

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
  const session = await requireSession();                      // 公式 1
  const input = LoadTroopProgressIn.parse(await req.json());   // 公式 4、5
  const out = await call(input, { actor: session.sub });       // 公式 2
  return Response.json(LoadTroopProgressOut.parse(out));       // 公式 4
}
```

```ts
// 前端 —— 型別由 schema 推
const data = await rpc.loadTroopProgress({ troopId: '0042' });
//    ^? LoadTroopProgressOut
```

---

## 唔需要研究

1.0 嘅 `Code.gs`／`store_gate`／`SENSITIVE_ACTIONS`／舊 `docs/`。

**有效規則已經全部喺 `v2/`。**

---

## 變更紀錄

| 日期 | 改乜 |
|---|---|
| 2026-12-06 | 初版 |
| 2026-12-06 | 改為公式表：刪走理據，只留可執行規則。 |

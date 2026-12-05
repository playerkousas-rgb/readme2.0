# readme2.0 — Scout World 2.0 真理倉

> **呢個 repo 係 2.0 嘅唯一真相**：規則、契約、App 規劃書、檢查工具。
> 1.0 真理倉（`playerkousas-rgb/readme`）**凍結保留**，唔再更新；根 `README.md`（1.0）留喺舊倉。

---

## 1. 我而家要做乜 → 睇邊份

| 我想… | 睇 |
|---|---|
| **開工建構遊戲底座（M1）** | [`v2/04-BUILD-ORDER.md`](v2/04-BUILD-ORDER.md) §3 → [`v2/09-MONOREPO-LAYOUT.md`](v2/09-MONOREPO-LAYOUT.md)（先起 monorepo＋路由）→ [`v2/06-WORLD-UI.md`](v2/06-WORLD-UI.md) |
| 寫一個 App 嘅規劃書 | [`v2/02-APP-SPEC.md`](v2/02-APP-SPEC.md)（模板＋14 節）→ 抄 [`v2/apps/_template.md`](v2/apps/_template.md) |
| 查一個 App 叫乜編號 | [`v2/03-CATALOG.md`](v2/03-CATALOG.md) |
| 知身份／票／session 規則 | [`v2/06-IDENTITY-CONTRACT.md`](v2/06-IDENTITY-CONTRACT.md) |
| 知資料庫／RLS／雙 project | [`v2/07-DATA-CONTRACT.md`](v2/07-DATA-CONTRACT.md) |
| 知接駁其他系統點做 | [`v2/08-INTEGRATION-UX.md`](v2/08-INTEGRATION-UX.md) |
| 睇所有決策 | [`v2/01-DECISIONS.md`](v2/01-DECISIONS.md)（歷史喺 [`01a-HISTORY`](v2/01a-HISTORY.md)） |
| 查圖標／版號／版權／雙語規則 | [`docs/README.md`](docs/README.md) |
| 查 91 個舊 repo 點分類 | [`docs/readme-2.0-inventory.csv`](docs/readme-2.0-inventory.csv) |

**入口總覽**：[`v2/README.md`](v2/README.md)（讀嘅次序、現況睇板、三條鐵律、唔准做）。

---

## 1a. 2.0 係咩（三句話）

1. 將 GitHub 內**所有應用統管進 1 個遊戲介面**。
2. 用戶有**遊戲感**（大廳、場景、建物卡、名牌、信箱）。
3. **檔案歸一、方便管理**（一個 repo、一個 project、一個 origin）。

**1.0 死因**：應用本身可用，但修修補補之後風格唔統一，亦整合唔到一個 App 內，**要用戶跳來跳去**。
**2.0 解法**：一個 `*.vercel.app` 網域、路徑 `/app/<slug>` 分 App、一條 session cookie、一個 PWA——由大廳撳入任何 App，**host 唔變**。

> 1.0 保留獨立可用（唔覆蓋、唔改 code）；2.0 完全重新做。詳見 [`v2/01-DECISIONS.md`](v2/01-DECISIONS.md) §27。

---

## 2. 三條鐵律（貼喺最前，因為最易違反）

1. **一個 App 一層、一份 spec、一個編號。**
2. 每份 spec 明確寫 `identity_mode`：World 登入一次（一條 `world_session` cookie 全站通行）；旅團空間再驗空間啟用狀態及 roster；各 App 共用 World Supabase，按資料域及 RLS 驗 role／scope。
3. **前端閘門唔等於安全邊界**；個人資料／權限／額度一定要所屬後端驗。

---

## 3. 提交前必跑

```bash
node scripts/spec_lint_v1.0.mjs .   # scope／id-slug／支部代號／14 節／舊字眼回歸
node scripts/link_lint_v1.0.mjs .   # v2/ + docs/ 內部連結冇死
node --test "scripts/*.test.mjs"   # 兩者嘅守護測試（15 條）
```

任何 FAIL 未清唔准提交。呢兩支 script 零第三方依賴，唔需要 `npm install`。

---

## 4. 倉結構

```
v2/                     2.0 規格包（唯一真相）
├── README.md           入口：讀嘅次序、現況、鐵律
├── 00-OVERVIEW.md      八層、L0 四件、一次上架
├── 01-DECISIONS.md     決策紀錄（現行）
├── 01a-HISTORY.md      歷史決策（勿當規格）
├── 02-APP-SPEC.md      App 規劃書格式（14 節）＋ scope 對照表
├── 03-CATALOG.md       編號目錄、合併表、apps 表欄位
├── 04-BUILD-ORDER.md   M0–M8 施工順序
├── 05-ROLE-AUDIT.md    作者側多角色預審
├── 06-IDENTITY-CONTRACT.md   身份／票／session／roster／scope／名牌
├── 06-WORLD-UI.md      2D 像素遊戲大廳、場景註冊契約
├── 07-DATA-CONTRACT.md 雙 project、資料域、RLS、備份
├── 08-INTEGRATION-UX.md 接入模式、用戶旅程
├── 09-MONOREPO-LAYOUT.md 一個 repo／一個 project／一個 origin（M1 必讀）
├── apps/               每個 App 一份規劃書（現有 7 份＋模板）
└── refs/               世界介面參考圖

docs/                   2.0 仍然有效、但 v2 冇寫嘅規則（＋1.0 指針）
├── README.md           索引：邊份係規則、邊份係指針
├── 33-icon-standard.md G11 圖標 9 檔
├── 13-versioning.md    V1–V6 雙版號
├── 12-copyright-scout-system.md  W1–W8 版權／水印
├── 44-bilingual-ui.md  L1–L6 雙語
├── 04-settings-super.md 設定層＋hidden super admin
├── 51／61／62／63     1.0 指針頁（已被 2.0 取代）
└── readme-2.0-inventory.csv  91 repo 對照（現役數據）

scripts/
├── spec_lint_v1.0.mjs / .test.mjs   v2 規格一致性
└── link_lint_v1.0.mjs / .test.mjs   內部連結
```

---

## 5. 唔准做（違反即打回）

- ❌ 改 1.0 根 `README.md`（等 2.0 上線一次過改）
- ❌ 未經批准就即時啟用的自由註冊、Email OTP／Magic Link／Google 登入、逐 App Store 登記、買網域、通告公開、GEMINI 做入口、68 合 monolith、逐個 App 推 2.0、為改名而改 repo 名；Scout ID 與成人 Email 申請須按 [`01-DECISIONS`](v2/01-DECISIONS.md) 審批後啟用。
- ❌ 未寫 `v2/apps/<slug>.md` 就寫 code
- ❌ 冇 schema 對照就合併舊 repo
- ❌ 自創 App 編號或 scope
- ❌ 一個 App 一個 Vercel project／子網域（A5 已推翻）；❌ 開新窗去另一個網域
- ❌ 喺 `docs/` 重寫 `v2/` 已有嘅規則（有就寫指針）

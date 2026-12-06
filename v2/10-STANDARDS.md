# v2.0 — 全站標準（G／V／W／L／S）

> **呢份係 2.0 唯一嘅交付標準。** 冇第二份。

---

## 0. 兩條推導原則（所有標準都由呢兩條出）

### 原則一：一個站，做一次

2.0 係**一個 origin、一個 shell、一個 deploy**。凡屬「整個站」嘅嘢，只做一次：

| 屬全站 | 做一次 | 唔係 |
|---|---|---|
| favicon／圖標 | 1 套 9 個 | 每個 App 一套 |
| 語言掣 | shell header 一個 | 每個 App 一個 |
| 頁尾版權 | shell 一個 | 每個 App 一個 |
| 設定層 | World 一層 | 每個 App 一層 |

### 原則二：一份資料，多種用途

凡屬「登記」嘅嘢，**一份資料同時決定全部相關行為**，唔靠人手同步多張表：

| 一份登記 | 同時決定 |
|---|---|
| App 登記（[03-CATALOG](03-CATALOG.md) `apps` 表）| 編號／路由／scope／入口政策／大廳有冇卡 |
| Action 登記（[06-IDENTITY §10a](06-IDENTITY-CONTRACT.md) `ACTIONS`）| 路存在否／要唔要憑證／收咩／回咩／限流 |
| 設定登記（§6 `SCHEMA`）| 型別／預設／範圍／fail-closed |
| App meta（§2.3 `APP_META`）| spec 版號／chunk 版號／slug |

**反面教材**（1.0 真實發生）：一個新 action 要同時改 4 張表（`GET_ACTIONS`／`GET_PARAM_WHITELIST`／`POST_ACTIONS`／`PUBLIC_SUBMIT_FIELDS`），漏一張就出漏洞。

### 由此推出 2.0 嘅五組標準

| 標準 | 因為原則一 | 因為原則二 |
|---|---|---|
| **G** 圖標 | 全站一套 9 個 | — |
| **V** 版號 | — | 一份 `APP_META` 決定 spec／chunk |
| **W** 版權 | shell 統一輸出 | — |
| **L** 雙語 | 全站一個掣 | 一份 `DICT` 決定全部字串 |
| **S** 瘦身 | 按 chunk 分預算 | — |

---

## 1. G — 圖標（全站一套）

### 1.1 只出 9 個檔，放 `/public/icons/`

| 檔案 | 尺寸 | 邊個讀 | 冇咗會點 |
|---|---|---|---|
| `favicon.ico` | 16／32／48 三合一 | 書籤、舊瀏覽器 | 書籤冇圖 |
| `favicon-16.png` | 16×16 | 分頁 | 分頁白板 |
| `favicon-32.png` | 32×32 | 分頁 Retina | 模糊 |
| `apple-touch-icon.png` | 180×180 | iOS 加入主畫面 | 主畫面白板 |
| `icon-192.png` | 192×192 | Android／PWA | 安裝提示冇圖 |
| `icon-512.png` | 512×512 | PWA 安裝 | 安裝失敗 |
| `icon-maskable-192.png` | 192×192 | Android 裁圓 | 主體被裁 |
| `icon-maskable-512.png` | 512×512 | Android 裁圓 | 同上 |
| `og-image.png` | 1200×630 | WhatsApp／FB 預覽 | 貼連結只剩一行字 |

- **只有一份，全站共用**。大廳、`/app/book`、`/app/store` 全部用同一個 favicon。
- **唔准**為每個 App 出獨立 icon set（一個 origin 只有一份 favicon）。
- **冇 1024×1024**：冇程式讀；要交 App Store 才臨時出。

### 1.2 格式鐵則：只用 PNG／ICO

| 格式 | 用唔用 | 原因 |
|---|:--:|---|
| **PNG** | ✅ | iOS／Android／manifest 全部認 |
| **ICO** | ✅ | `favicon.ico` 專用 |
| SVG | ❌ | App icon 冇標準 SVG 支援 |
| **AVIF／WebP** | ❌ | `apple-touch-icon`、manifest、`favicon.ico`、`og:image` 四處一轉即壞 |
| JPEG | ❌ | 冇透明、og 文字起格 |

**要省位就減色，唔係換格式。**

### 1.3 設計要求

> **來源**：呢套規格係 1.0 時代 `hkcamping` v1.12.1 實測得出（icons/ 244KB、dist 467.5KB、guard 18/18）。數字係實測，唔係估值——**直接沿用，唔需要重新試**。

1. **有主角嘅風景**，唔係單色幾何圖形。
2. **顏色 ≥4 隻**（唔准只用 2 隻）。
3. **滿版（full bleed）**，唔加白邊、唔加圓角外框（iOS／Android 自己裁圓）。
4. 主體放**正中央，佔 60–70%**。
5. 純色平塗為主，最多天空一層漸變；唔用陰影／發光。
6. 要有一粒「**縮到 16px 都認得出**」嘅高對比形狀。
7. **主色要同 `theme_color`／`background_color` 一致**。

### 1.4 maskable：中央 66% 安全區

- 用**同一張滿版圖**出 maskable，唔另做設計。
- 主體收喺**中央 66%** 內；邊緣只放樹梢／天空／草地。
- **實測放 80% 會被裁走。**

### 1.5 16×16 要手繪，唔准縮

1024 縮到 16px 實測**一團糊**。用 ImageMagick 手繪三層色（天、主體、地）：

```bash
convert -size 16x16 xc:'#F0B285' \
  -fill '#2C5A3C' -draw 'rectangle 0,11 15,15' \
  -fill '#E8822B' -draw 'circle 8,6.5 8,2.8' \
  -fill '#F5F1E2' -draw 'polygon 8,4 13.2,14 2.8,14' \
  -fill '#2C3B33' -draw 'polygon 8,8.4 10.2,14 5.8,14' \
  -strip PNG8:favicon-16.png
```

### 1.6 `index.html` `<head>` 必備

```html
<link rel="icon" href="/icons/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16.png" />
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />
<link rel="apple-touch-icon" type="image/png" sizes="180x180" href="/icons/apple-touch-icon.png" />
<link rel="manifest" href="/manifest.webmanifest" />
<meta name="theme-color" content="#XXXXXX" />
<meta property="og:image" content="https://<絕對網域>/icons/og-image.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
```

- **`sizes` 同 `type` 一定要寫**，尤其 `apple-touch-icon`（唔寫會攞 32px 放大）。
- **`og:image` 必須絕對網址**（相對路徑＝WhatsApp 攞唔到）。
- `manifest.webmanifest` 要 **4 個 icon**（`any` 192／`any` 512／`maskable` 192／`maskable` 512），`display: standalone`。

### 1.7 減色指令＋體積

```bash
convert in.png -dither None -colors 48 -strip PNG8:out.png   # 512 級
convert in.png -dither None -colors 32 -strip PNG8:out.png   # 192 及以下
convert in.png -dither FloydSteinberg -colors 64 -strip PNG8:og-image.png
convert favicon-16.png favicon-32.png favicon-48.png favicon.ico
```

- **9 檔加埋 ≤260KB**。
- ⚠️ **唔准「先縮再放大」**：實測 `-resize 50% -colors 32 -resize 200%` 由 15.8KB 變 **18.2KB**。

### 1.8 App 圖示（唔係 favicon）

- App 喺大廳嘅圖示＝**像素 sprite**（`assets/sprites/bldg_<scene_slug>.webp`），唔係 9 個 PNG。
- sprite 同樣 ≤120KB／張，用 WebP＋sprite sheet（[06-WORLD-UI](06-WORLD-UI.md) §7）。

### 1.9 驗收

- [ ] `public/icons/` 有齊 9 個檔，總 ≤260KB
- [ ] `index.html` `<head>` 有 5 條 link ＋ 4 條 meta
- [ ] `manifest.webmanifest` 有 4 個 icon、`display: standalone`
- [ ] `og:image` 係絕對網址
- [ ] 上載母圖後用真機試「加入主畫面」（iOS＋Android 各一次）

---

## 2. V — 版號（monorepo 版）

### 2.1 三個層次，唔好混淆

| 層次 | 版號喺邊 | 格式 | 邊個改 |
|---|---|---|---|
| **全站** | `shared/config/version.js` → `APP_VERSION` | `2.0.0`（semver）| 每次 deploy |
| **單一 App** | `v2/apps/<slug>.md` 頁尾 + `apps/<slug>/meta.js` | `spec v1.3`／`chunk v1.3` | 該 App 有改動時 |
| **建置產物** | 由建置工具自動出 hash（`app-book.a3f2c1.js`）| hash | **人手唔准改** |

### 2.2 全站版號：四處同步

```js
// shared/config/version.js — 唯一真理
export const APP_VERSION = '2.0.0';
```

1. `<meta name="app-version" content="2.0.0">`（由 build 注入）
2. `<title>Scout World 2.0 — © SCOUT SYSTEM</title>`
3. 頁尾：`© SCOUT SYSTEM · v2.0.0`
4. `console.info('Scout World v2.0.0')`（dev only）

### 2.3 單一 App 版號：spec ＋ meta 對齊

```js
// apps/book/meta.js
export const APP_META = {
  slug: 'book',
  specVersion: 'v1.3',   // 對應 v2/apps/book.md 頁尾
  chunkVersion: 'v1.3',  // 同 specVersion 同步
};
```

- App 有**任何行為改動** → `specVersion` ＋ `chunkVersion` 一齊升。
- 只改錯字／樣式 → `v1.3.1`（PATCH）。
- 只加功能 → `v1.4.0`（MINOR）。
- 改資料格式／破壞兼容 → `v2.0.0`（MAJOR）。

### 2.4 更新流程（五步）

```
① 改 spec（v2/apps/<slug>.md）＋ 改 code
② specVersion / chunkVersion 一齊升
③ 更新該 spec 嘅「變更紀錄」表
④ 若影響全站 → 升 APP_VERSION
⑤ 跑 lint ＋ 測試 ＋ 真機走一次
```

**唔准**：
- 只升 code 唔升 spec（下次 Agent 睇 spec 會做錯）
- 只升 spec 唔升 code（實際行為同文件唔符）
- 手改建置 hash

### 2.5 驗收

- [ ] `shared/config/version.js` 存在，`APP_VERSION` 係 semver
- [ ] 頁尾版號 = `APP_VERSION`
- [ ] 每個 `v2/apps/*.md` 有「變更紀錄」表，最後一行版號 = `meta.js` 嘅 `specVersion`
- [ ] `node scripts/spec_lint_v1.0.mjs` 綠

---

## 3. W — 版權（`© SCOUT SYSTEM`）

### 3.1 三處標示：由 shell 統一輸出

| # | 位置 | 邊個做 |
|:--:|---|---|
| ① | `<meta name="copyright" content="© SCOUT SYSTEM">` | `index.html`（一次）|
| ② | 可見頁尾 `© SCOUT SYSTEM · v2.0.0` | **shell footer**（一次，全部 App 共用）|
| ③ | 檔頭註解／README | 每個新檔 |

- **單一 App 唔准重複加頁尾**。shell 已有。
- 只有**全屏場景**（相片編輯、簡報）可以隱藏 shell footer，但要喺該場景自己出一次。

### 3.2 水印：只有出圖類 App 做

適用：`TOOL-*` 相片編輯、生成圖類。其他 App **唔需要**。

| 版本 | payload | 位元 |
|---|---|:--:|
| v1 | `DRAWSCOUT\|v1` | 104 |
| **v2（預設）** | `SCOUTSYSTEM\|v2\|<unit4>\|<yyyymmdd>\|<hash4>` | 264 |

**演算法**（8×8 DCT 中頻 u=2、v=3；STEP=32；每區塊 1 bit；payload 循環重複多數決；解碼 confidence >0.58）：

```
嵌入：q = round(coef/32)；若 (q&1) ≠ bit 就 q+1；delta = q·32 − coef；RGB 全部加 delta·B
解碼：逐區塊 round(coef/32)&1 → 投票
```

**驗收**：v1／v2 round-trip 測試全綠。

### 3.3 水印嘅誠實邊界

| 頂得到 | 頂唔到 |
|---|---|
| 一般 JPEG 重壓、輕微噪訊、部分裁切 | 大幅縮放／旋轉／重壓／平台重編碼／AI 重繪／截圖 |

| 唔好講 | 要講 |
|---|---|
| 「呢張圖一定係我哋嘅」 | 「讀到水印 = 高概率嚟自本系統」 |
| 「讀唔到 = 假圖」 | 「讀唔到可能係被處理過，陰性結果唔代表唔係本系統」 |
| 「水印防盜圖」 | 「水印係來源標記，唔阻止複製，只協助追溯」 |

### 3.4 RECORDS：只有 Type C（生成圖）做

```
RECORDS（append-only + prev_hash 鏈）：
  ts | actorHash | action | unit | promptVersion | watermarkPayload |
  originalHash | outputHash | bytes | resultCode | prevHash | hash
```

- 原圖／成品圖各存一份（Supabase private bucket），只記 hash。
- **唔好**將圖 base64 塞入 DB；**唔好**用長期公開連結。
- 下載用短時效 signed URL；圖檔 12 個月後 purge，metadata 留 24 個月。

### 3.5 API KEY：2.0 一律 server-side

- **全部**外部 API key 只喺 server env（Vercel env），前端零 key。
- 前端請求經同源 `/api/proxy`（[06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md) §10a）。
- **唔准**將 key 貼入任何對話、HTML、Git。
- 缺 env → route 回 **503**（唔係 500，唔洩漏內部細節）。

### 3.6 PDPO：水印／紀錄唔放個人資料

| 可以放 | 唔好放 |
|---|---|
| 單位代號（4 位）| 會員 ID／姓名／電郵／電話／身份證 |
| 日期（yyyymmdd）| 相中人物身份 |
| 內容 hash（4–8 位 hex）| 完整 prompt／輸入原文 |

- 相片涉及人物 → 要家長／當事人同意。
- `actorHash` 只供對照，唔可以還原。

### 3.7 第三方素材要標來源

- 用咗第三方圖／字型／icon → `CREDITS.md` 列明來源同授權。
- **唔好**將第三方素材落自己水印當原創。
- 字型只用系統字體（[06-WORLD-UI](06-WORLD-UI.md) §7），避免 CDN 依賴。

### 3.8 驗收

- [ ] `<meta name="copyright">` 存在
- [ ] 頁尾顯示 `© SCOUT SYSTEM · v<APP_VERSION>`
- [ ] 出圖類 App：水印 round-trip 測試綠
- [ ] 出圖類 App：RECORDS 有寫入、有 hash 鏈
- [ ] 前端 bundle 冇任何 API key（grep `AIza`／`sk-` 為空）
- [ ] `CREDITS.md` 有第三方素材來源

---

## 4. L — 雙語（全站一個掣）

### 4.1 決定：`zh-Hant-HK` ＋ `en`

- 預設**繁體中文**，唔用 `navigator.language` 自動決定。
- 用戶自己撳，選擇存 `localStorage`（key 有前綴 `scoutworld.lang`）。

### 4.2 一個掣，喺 shell header 右上角

```
┌──────────────────────────────────────────┐
│  ← 返回            名牌      [🌐 EN] [☰] │
└──────────────────────────────────────────┘
```

- **位置**：右上角，選單掣之前。
- **顯示「目標語言」**：中文模式顯示 `EN`，英文模式顯示 `中文`。
- **一個掣切換**，唔做下拉（得兩種語言）。
- **唔可以收埋入設定頁**（用戶要一眼見到）。
- 中／英互換時：`aria-label` 講明動作（`Switch to English`／`切換至中文介面`）。
- 列印／匯出 PDF 時隱藏（`.no-print`）。

### 4.3 切換時三樣一齊改

```js
root.setAttribute('data-lang', lang);
root.setAttribute('lang', lang === 'en' ? 'en' : 'zh-Hant-HK');
try { localStorage.setItem('scoutworld.lang', lang); } catch { /* 私隱模式唔可以炸 */ }
```

- **`localStorage` 全部 try/catch**（Safari 私隱模式會 throw）。
- 讀唔到／壞值 → fall back 中文，**唔好白屏**。

### 4.4 螢幕一次一種語言（唔准並排）

- 中文模式隱藏英文小字，英文模式全英。
- **唔准**將「日期 Date」寫死成一個字串——要 `bi(lang, '日期', 'Date')` 或拆兩個元素。
- **例外**：列印／官方表格可以中英並排（紙本要對照官方格式），但用 `@media screen` 只喺螢幕隱藏。
- **術語單一字典**：同一個詞全站譯法一致（唔好一頁 `Group` 一頁 `Troop`）。

### 4.5 實作形狀（2.0 零框架）

```js
// shared/i18n/lang.js — 唯一實作
const DICT = {
  'nav.home':    ['主頁', 'Home'],
  'nav.back':    ['返回', 'Back'],
  'common.retry':['重試', 'Retry'],
};

export function bi(lang, key) {
  const v = DICT[key];
  if (!v) { console.warn('MISSING_I18N_KEY:' + key); return key; }
  const s = lang === 'en' ? v[1] : v[0];
  return s || v[0];   // 英文模式冇英文 → fall back 中文，唔可以出空白
}
```

- **唔准引入 i18n 套件**（純字串對照唔需要 library，撞體積預算）。
- 每個 App 嘅字典檔：`apps/<slug>/i18n.js`，import 共用 `bi()`。
- 新 key 一律加前綴（`book.*`、`store.*`、`nav.*`）。

### 4.6 字串閘：≤300 條

- 要翻譯嘅 UI 字串 **≤300 條**（按鈕／標籤／標題／錯誤訊息）。
- 超 300 條 → 要寫 `EXCEPTION: L1 — 原因 — 補償 — 復原日期`。
- 長文內容（書冊正文、法規）可以豁免逐句翻譯，但**導覽／按鈕／錯誤訊息仍要有英文**。

### 4.7 驗收

- [ ] shell header 有語言掣，位置正確、`aria-label` 正確
- [ ] `data-lang` 同 `lang` 一齊切換
- [ ] `localStorage` 有 try/catch，重整頁面記住選擇
- [ ] 英文模式**冇殘留中文、冇空白位**
- [ ] 390px 窄螢幕英文**唔爆版**
- [ ] 字典兩邊鍵一致、冇空英文值
- [ ] 人手：撳掣→F5→私隱窗口再開，三次都正常

---

## 5. S — 瘦身（monorepo 預算）

> 完整路由／chunk 規則見 [09-MONOREPO-LAYOUT](09-MONOREPO-LAYOUT.md) §4。

| 目標 | 上限 | 點量 |
|---|---|---|
| 大廳首屏（含 shell、名牌、7 張卡）| **≤250KB gzip** | build 後對應 chunk |
| 每個 App chunk | **≤200KB gzip** | 逐個量 |
| 任一 App 總下載 | **≤1MB** | 同上 |
| 單張圖片 | **≤120KB**，≤3 張首屏內 | 轉 WebP／AVIF（**內容圖**，唔係圖標）|
| 圖標 9 檔 | **≤260KB** | §1.7 |

### 5.1 技術選型：按需要，唔係按教條

**原則：預算係硬嘅，工具係按需要揀。** 唔係「唔准用框架」，係「唔准為咗用框架而爆預算」。

| 層 | 揀 | 理由 |
|---|---|---|
| **大廳／shell** | **零依賴**（原生 ES Modules ＋ CSS）| 首屏 250KB 硬預算；大廳壞 = 全站壞 |
| **工具類 App**（46 個，細） | 原生 ES Modules | 每個 ≤200KB；引入框架即爆 |
| **複雜 App**（BOOK／通告／區管理）| **可用框架**，但必須 lazy load ＋ 符合 chunk 預算 | 複雜狀態管理用框架合理 |
| **樣式** | CSS 變數 ＋ 原生 CSS（可用 `@layer`／`@container`）| 現代 CSS 已經有 Tailwind 大部分能力 |
| **型別／驗證** | **TypeScript ＋ Zod**（或 Valibot）| 一份 schema 推導全部（§10b）|
| **資料** | **Supabase 直連 ＋ RLS** | 冇中間層可出錯（§10a）|
| **圖表／地圖** | 按需要引入，但 lazy load | 唔入首屏 |
| **3D／遊戲引擎** | 仍然唔用 | 「像素風 ≠ 遊戲引擎」（[06-WORLD-UI](06-WORLD-UI.md) §7）|

**判斷方法**（唔係死清單）：

```
① 計 chunk 預算（≤200KB）
② 框架 gzip 後幾大？
   React+ReactDOM ≈ 45KB、Preact ≈ 4KB、Svelte ≈ 2KB、Solid ≈ 7KB
③ 框架幫到手嘅複雜度 > 佢嘅體積？
   係 → 用（但要 lazy load）
   否 → 原生寫
```

**具體建議**：

| 情況 | 揀 |
|---|---|
| 大廳、shell、5 個以下狀態 | 原生 |
| 表單為中心嘅 App（回報、通告）| 原生 ＋ Zod |
| 複雜互動（BOOK 進度矩陣、區管理 30 欄）| **Preact**（4KB，React API）或 Svelte |
| 真係要用 React | 可以，但**只喺該 App 嘅 chunk**，唔入大廳 |

**唔准**：
- ❌ 為咗「統一技術棧」而令大廳爆預算
- ❌ 為咗「零依賴」而令複雜 App 難維護
- ❌ 引入任何嘢入大廳首屏（除咗 shell 必需）
- ❌ 用 Unity／Phaser／Three.js 做 2D 像素風（CSS＋canvas 夠）

### 5.2 防止爆預算嘅五條

1. **App 一律 lazy load**（`import()` 放撳卡之後）。
2. **shell 零第三方依賴**（大廳壞 = 全站壞）。
3. **首屏只載 7 張建物卡**（其餘場景二期）。
4. **圖片 lazy load ＋ `loading="lazy"`**。
5. **唔准**一次過預載所有 App chunk。

### 5.3 驗收

- [ ] 大廳首屏 ≤250KB gzip
- [ ] 每個 App chunk ≤200KB gzip
- [ ] `package.json` 冇 runtime 依賴（只有 devDependencies 用嚟跑 lint／test）
- [ ] `grep -r 'react\|vue\|svelte\|three\|phaser'` 為空

---

## 6. 設定層＋Break-glass（世界級）

> 2.0 只有**一個**設定層（World 級），唔係每個 App 一個。

### 6.1 四層優先序（由低至高）

```
① defaults（code 常數，入 Git）        — 永遠有安全預設，fail closed
② env（Vercel env）                    — secret 只可以喺呢層
③ remote config（Supabase table）      — 可公開嘅開關、限額
④ per-scope override（旅／團／用戶）    — 只可以收窄，唔可以放大
```

**死規矩**：
- **secret 唔落 ③④**。remote config 只存「env 名 reference」（例 `backend_key_ref: "TROOP_82_APIKEY"`）。
- **④ 只可以收窄**：`effective = min(upper, lower)`。
- 每層改動都要 audit（actor／before／after／ts）。

### 6.2 唯一入口 `getConfig()`

```js
const SCHEMA = {
  'feature.notices':    { type:'boolean', default:true,  failClosed:true },
  'limit.upload.bytes': { type:'number',  default:5*1024*1024, min:1024, max:10*1024*1024 },
  'session.expMinutes': { type:'number',  default:30,   min:5, max:60 },
  'backend.keyRef':     { type:'string',  default:'WORLD_DEFAULT_APIKEY', secretRef:true },
};

export function getConfig(key, ctx = {}) {
  const def = SCHEMA[key];
  if (!def) throw new Error('UNKNOWN_CONFIG_KEY:' + key);  // 白名單
  const raw = ctx.override?.[key] ?? ctx.remote?.[key] ?? process.env[key] ?? def.default;
  const v = coerce(raw, def);
  if (v === null) return def.failClosed ? false : def.default;
  return v;
}
```

- `SCHEMA` 係唯一真理：新設定一定要登記，唔准 `process.env.X` 散落各處。
- `coerce` 驗型別＋範圍；唔合法 = fail closed ＋ 寫 WARN log。
- `secretRef` 類型只可以由 server 解析，**永遠唔回傳前端**。
- cache 5 分鐘 ＋ `POST /api/admin/config/flush`（要權限）。

### 6.3 secret vs 非 secret

| 類 | 例子 | 邊度改 | 要唔要 redeploy |
|---|---|---|---|
| **secret** | `TROOP_*_APIKEY`、`SUPER_KEY`、`SESSION_SECRET`、Supabase `service_role` | Vercel Dashboard | 要（或 flush）|
| **非 secret** | 場景名、模組開關、限額、訊息模板 | 管理 UI → Supabase | 唔使（cache TTL 內）|

> 常見錯：apikey 放入「方便改」嘅 config table → 讀到 table 就拎到 key。

### 6.4 設定服務死咗點算

```
remote config timeout／parse fail
  → 用 last known good cache
  → 進入唯讀模式（拒絕寫入）
  → 頂欄顯示「設定服務異常」
  → 絕不 fallback 去「全部開啟」
```

`last known good` 要落本機檔案／Cache（唔好只放 memory，重啟即失）。

### 6.5 Break-glass（`SUPER_KEY`）— 維持現狀

> **用戶 2026-12-05 拍板**：「super-admin 維持現狀（零痕跡）」。

| 係 | 唔係 |
|---|---|
| break-glass 工具：平時唔存在，出事先用 | 唔係日常管理員帳號 |
| 一條 env-only credential ＋ 一條固定端點 | 唔係 DB 一行 `role='super'` |
| 三樣權限：重設密碼／解鎖／唯讀診斷 | 唔係全能後門 |
| **零痕跡**（用戶明確要求）| 唔係必做審計 |

**實作**：
- `SUPER_KEY` 只喺 Vercel env；前端／Git／Sheet 全無。
- `/api/super` 固定路徑，唔喺選單／sitemap／health check 回應。
- **缺 env → 回 404**（唔係 500，唔洩漏存在）。
- ticket 60 秒一次性、綁定單位。
- 三樣權限白名單，其他 action 一律拒。

**零痕跡係刻意設計，唔係漏做**：`SUPER_KEY` 嘅存在已經靠「缺 env 回 404」隱藏；若再寫 log，任何讀得到 log 嘅人就等於見到呢條路存在。**隱藏同審計喺呢一點直接衝突，用戶揀咗隱藏。**

> ⚠️ 但**日常** World→旅團嘅登入**要**寫 `world_login`（[06-IDENTITY-CONTRACT](06-IDENTITY-CONTRACT.md) §10）。零痕跡只限 `SUPER_KEY` 呢一條 break-glass 路徑——日常路徑仍然有紀錄，因為日常路徑本來就公開存在，唔需要隱藏。
>
> **一句話**：*唔存在嘅路徑 → 零痕跡；存在嘅路徑 → 有紀錄。*

### 6.6 驗收

- [ ] `getConfig` 係唯一讀取入口（`grep process.env` 只喺 config 檔出現）
- [ ] secret 只喺 env，config table 只有 reference
- [ ] 有 kill switch（一個 flag 閂晒所有寫入）
- [ ] 有 last-known-good ＋ 唯讀降級
- [ ] `SUPER_KEY` 前端 bundle 冇、缺 env 回 404
- [ ] `/api/super` 三樣權限白名單

---

## 7. 全部標準嘅驗收總表

| 標準 | 邊個做 | 幾時驗 |
|---|---|---|
| **G11** 9 個圖標 | 一次性（M1）| M1 完成時 |
| **V** 版號 | 每次 deploy／每個 App | 每次 PR |
| **W** 版權 | shell 一次；出圖類 App 另計 | 每個 App §11 |
| **L** 雙語 | shell 一次；每個 App 供字典 | 每個 App §11 |
| **S** 體積 | 全局 | **每次 deploy**（硬擋）|
| **設定層** | 一次性（M1a）| M1a 完成時 |

---

## 8. 變更紀錄

| 日期 | 改乜 |
|---|---|
| 2026-12-06 | 初版。由 1.0 `docs/33`、`13`、`12`、`44`、`04` 五份按 monorepo 架構**重寫**，非照抄。`docs/` 同時刪除。 |

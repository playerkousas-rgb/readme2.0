# 51 — 白名單上線清單（1.0 現況；**唔係 2.0 規則**）

> **狀態：指針頁，唔係現行規格。** 原文（1.0 全文）留喺舊真理倉：
> <https://github.com/playerkousas-rgb/readme/blob/41de503/docs/51-whitelist-rollout-list.md>
>
> **2.0 為何只需要摘要**：2.0 係「一 App 一 Vercel project、硬驗票」模型，1.0 嘅 `store_gate_v1.0.js` 白名單閘（SG1–SG19）已被取代。2.0 只保留「邊個 1.0 repo 已經接閘」呢個**現況數據**，用嚟排舊 App 退役次序。

---

## 只保留呢個摘要（2026-11-26 1.0 實查）

| 分類 | 數量 | 意思 |
|---|:--:|---|
| 已接閘 | 21 | 有呼叫 `initStoreGate`、`mode: 'entry-gate'` |
| 未接閘 | 43 | 有網址、可以接、但冇閘 |
| 唔加閘 | 4 | 入口本體（APP STORE／圖書館／成員系統／區管理系統） |

- 1.0 嘅 SG1–SG19 規則、`portalIds`／`silentPortalIds` 寫法、`store_gate_v1.0.js` 配置**一律唔搬**：2.0 用 `#t=` 60 秒票＋後端驗票（[06-IDENTITY-CONTRACT](../v2/06-IDENTITY-CONTRACT.md) §4），入口政策由 `access_mode` 控制（[06-IDENTITY-CONTRACT](../v2/06-IDENTITY-CONTRACT.md) §12）。
- 2.0 唯一沿用嘅 1.0 原則：**只認 Origin 精確比對**，唔認 Referer 字串前綴（防 `https://good.vercel.app.evil.com` 偽造）。
- 舊 App 退役次序見 [04-BUILD-ORDER](../v2/04-BUILD-ORDER.md) 同 [01-DECISIONS §11](../v2/01-DECISIONS.md)。

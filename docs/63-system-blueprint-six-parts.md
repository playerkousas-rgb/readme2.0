# 63 — 系統統合藍圖（1.0；**2.0 八層架構已取代**）

> **狀態：指針頁，唔係現行規格。** 原文（1.0 全文）留喺舊真理倉：
> <https://github.com/playerkousas-rgb/readme/blob/41de503/docs/63-system-blueprint-six-parts.md>
>
> **2.0 現行架構只有一份**：[00-OVERVIEW](../v2/00-OVERVIEW.md)（八層、L0 四件）。

---

## 原文唯一仍被 2.0 引用嘅一節：§6「唔好做單體」

2.0 否決「約 70 個 App 合成一個 monolith」就係引呢節（[01-DECISIONS 附錄 #7](../v2/01-DECISIONS.md)、[00-OVERVIEW §9](../v2/00-OVERVIEW.md)）。結論照抄：

- **唔做單體**：一個 repo／一個部署食晒全部功能，一改就全站死、一爆就全部爆、Agent 改嘢互相踩。
- **但要合併同族**：同一套 code 只換 config 嘅（4 本 BOOK、4 個 BADGE、5 個支部 portal、集會）合成一個 App（[03-CATALOG §3](../v2/03-CATALOG.md)）。
- 獨立部署、共用 World Supabase project，按資料域／RLS 隔離（[07-DATA-CONTRACT](../v2/07-DATA-CONTRACT.md)）。

## 2.0 唔沿用嘅部分

1.0 嘅「六個部分」係 ecportal 時代嘅 68 App 分類，已被 2.0 **八層**（L0–L7）取代；`PLAT-02` 身份核心、`PLAT-03` ADMIN、`PLAT-04` 通告中心係 1.0 冇嘅獨立部件。

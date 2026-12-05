# 62 — 一次統管所有 App（1.0；**2.0 已改用 games 大廳＋scenes 表**）

> **狀態：指針頁，唔係現行規格。** 原文（1.0 全文）留喺舊真理倉：
> <https://github.com/playerkousas-rgb/readme/blob/41de503/docs/62-one-control-plane-for-all-apps.md>
>
> **2.0 現行規則**：場景註冊見 [06-WORLD-UI §6](../v2/06-WORLD-UI.md)；入口政策見 [06-IDENTITY-CONTRACT §12](../v2/06-IDENTITY-CONTRACT.md)（`access_mode`）；目錄 metadata 見 [03-CATALOG §7](../v2/03-CATALOG.md)。

---

## 只保留呢兩條原則（其餘係 1.0 嘅 68 App 閘門實作，已作廢）

1. **遠端讀設定要 fail-soft**：讀唔到政策＝用 App 自己 default，唔可以因為控制台死咗就全站鎖死。（2.0 對應 [02-APP-SPEC §9](../v2/02-APP-SPEC.md)「讀政策失敗 → 用本機 default」。）
2. **中央設定唔係安全邊界**：佢係政策方便，唔係防護；要擋人要後端驗票。（2.0 對應 [06-IDENTITY-CONTRACT §0](../v2/06-IDENTITY-CONTRACT.md) 鐵則 2。）

## 2.0 已取代嘅部分

- 1.0 嘅「一份遠端閘門 script 影響 68 個 App」→ 2.0 用 **`scenes` 表**（[06-WORLD-UI §8](../v2/06-WORLD-UI.md) 已拍板獨立表）＋ `apps` 表（[03-CATALOG §7](../v2/03-CATALOG.md)）。
- 1.0 嘅「APP STORE 加 4 個欄位＋1 條 RPC＋1 頁」→ 2.0 由 `PLAT-01`（道具店場景）＋`PLAT-03`（GM 面板）負責。
- 1.0 嘅 `store_gate_v1.0.js`／`gate_remote_v1.0.js` **唔搬**：2.0 用 `#t=` 票硬驗票。

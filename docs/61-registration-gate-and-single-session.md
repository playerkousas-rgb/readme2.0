# 61 — 身份閘門技術草案（1.0；**已被 2.0 身份契約取代**）

> **狀態：指針頁，唔係現行規格。** 原文（1.0 全文）留喺舊真理倉：
> <https://github.com/playerkousas-rgb/readme/blob/41de503/docs/61-registration-gate-and-single-session.md>
>
> **唔准照呢頁或原文寫 code。** 現行規則只有一份：[06-IDENTITY-CONTRACT](../v2/06-IDENTITY-CONTRACT.md)。

---

## 2.0 已吸收邊幾條（對照表）

| 1.0 原文 | 2.0 去邊 | 差異 |
|---|---|---|
| §2「一個 cookie 通行」拆解（PSL 限制） | [00-OVERVIEW §4](../v2/00-OVERVIEW.md) | 保留：`*.vercel.app` 冇共用 cookie |
| §6 驗票三種做法、HMAC 票 | [06-IDENTITY-CONTRACT §4](../v2/06-IDENTITY-CONTRACT.md) | **升級**：票改 `#t=` fragment（唔入 query／log／Referer）、一次性 `jti`、非對稱簽名供純靜態 App |
| §6 MG7「登記模式唔准 `allowStandalone` 放行」 | [06-IDENTITY-CONTRACT §7](../v2/06-IDENTITY-CONTRACT.md) | 保留為**離線寬限**（24h 唯讀），唔係放行 |
| §3 四張表（`members`／`sessions`／`gate_settings`／`gate_audit`） | [07-DATA-CONTRACT §2](../v2/07-DATA-CONTRACT.md) | **取代**：`world_accounts`／`memberships`／`sessions`／`ticket_jti`／`gate_audit`；主鍵 `account_id` |
| §4「只由 ADMIN 開戶、零自助註冊」 | [01-DECISIONS §14](../v2/01-DECISIONS.md) | **已推翻**：SCOUT ID ＋成人 Email 可自行申請，但都要管理員批准 |
| §5 單活躍 session 三個嚴格度 | [06-IDENTITY-CONTRACT §3](../v2/06-IDENTITY-CONTRACT.md) | 定為**單活躍 session**（不設角色例外） |

## 2.0 明確唔沿用

- ❌ `member_id` 做主鍵（改用 `account_id`）
- ❌ `?t=` query 傳票（改用 `#t=` fragment）
- ❌ 純靜態 App 只「認有冇票」而唔驗簽名（2.0 用非對稱簽名＋內嵌公鑰，並在 spec §13 寫明冇防重放）
- ❌ `member_gate_v1.1.sql` 直接當 2.0 schema（[04-BUILD-ORDER §3](../v2/04-BUILD-ORDER.md) 明寫「未實測、不可直接代表新模型」）

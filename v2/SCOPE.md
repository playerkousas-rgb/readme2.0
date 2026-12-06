# SCOPE — 權限對照表

> 新 scope 一定要先入呢張表，然後才可以用。
> 角色只由後端查表決定（[WORLD](WORLD.md) §4.6）。

## scope 對照表

| 領域 | Scope | 意思 |
|---|---|---|
| 平台 | `apps:read` | 睇目錄（所有已登入都有） |
| 平台 | `apps:prefs:write` | 改自己版面（擺位／分類／隱藏） |
| 平台 | `apps:policy:write` | 改 App 上架／政策（只 owner） |
| 帳戶 | `world:accounts:approve` | 核准／拒絕 World 申請（owner；可授權**旅級審批人**限所屬旅範圍——B6） |
| 帳戶 | `world:memberships:manage` | 管理明確授權 unit roster／role |
| 個人資料 | `profile:fields:write` | 改自己角色名稱及額外公開欄位；不可改正式 role |
| 意見 | `feedback:create` / `feedback:manage` | active user 提交回報／授權管理者處理 |
| 投稿 | `content:submit` / `content:moderate` | 提交作品／網站／教材；授權管理者審核 |
| 互動 | `engagement:write` / `engagement:read` | 自己按讚／收藏；授權管理者查看互動與身份 |
| 後台 | app-specific admin scope | 管理指定 App；不得由隱藏入口或通用登入自動授權 |
| BOOK | `book:<branch>:read`／`book:<branch>:write` | 睇／寫自己支部紀錄冊 |
| BADGE／進度 | `badge:<branch>:read`／`badge:<branch>:write` | 睇／寫 BADGE 及進度（同一功能，不另設 progress scope） |
| 集會 | `meeting:<branch>:read`／`meeting:<branch>:write` | 睇／寫集會 |
| 點名 | `attendance:<branch>:write` | 點名 |
| 通告 | `notice:read`／`notice:write` | 睇／發通告 |
| 工具 | `tool:<slug>:read`／`tool:<slug>:write` | 個別工具 |
| 區系統 | `district:read`／`district:write` | 區資料域讀寫（限區方授權；CEN-01） |
| 旅系統 | `troop:read`／`troop:write` | 旅資料域讀寫（限旅方授權；TRP-01） |

--

---

## 加新 scope

1. 加一行入上表
2. 跑 `node scripts/spec_lint_v1.0.mjs .`
3. 冇第 3 步

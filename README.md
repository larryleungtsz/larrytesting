# larrytesting — TEST / 測試

呢個係 Passage Group 練習站嘅**測試副本**。架構同正式站一樣，題庫係空嘅。唔係正式站。

| | |
|---|---|
| Repo | https://github.com/larryleungtsz/larrytesting |
| GitHub Pages | https://larryleungtsz.github.io/larrytesting/ |
| 正式站（唔好當呢度係佢，亦唔好改嗰個 repo） | https://github.com/larryleungtsz/sentence-group |
| 正式站網址 | https://larryleungtsz.github.io/sentence-group/ |

每一頁頂部都有固定橙色橫額：**TEST / 測試 · larrytesting · 題庫係空嘅 · 唔係正式練習站**。

## 題庫係空

- `data/groups.json` 係 `{ "groups": [] }`。冇 group、chunk、句子。
- `data/manifest.json` 嘅 `quizzes` 係 `[]`。
- `data/quizzes/` 冇任何題目 JSON。冇 Q13、Q28、Q29、Q30 題目。
- 冇抄正式站嘅音頻、fixture，或者一次性重置頁。

`data/schedule.json` 只係 SRS 時間表（邊個 objective 喺邊個 stage 出），唔係題目。chunk schedule 仍然有 `writing_shadowing`（由 T01 開始）、`writing_to_sounding`、`sounding_to_writing` 同 `input_method` 喺 T01。四個 runner 都仲喺程式入面，但而家冇任何題目 JSON。首頁會寫「測試題庫係空嘅」。

## localStorage（同正式站分開）

兩個站都喺 `https://larryleungtsz.github.io`。如果用同一套 key，測試站會讀到或者覆蓋正式站進度。呢度用 `-test`：

- `website-manager-progress-v2-test`（SRS）
- `website-manager-timing-v1-test`（計時）
- `website-manager-sync-queue-v1-test`（離線 dirty flag）
- `website-manager-sync-meta-v1-test`（上次同步時間。正式站都有呢個 key，所以同樣加 `-test`）

匯出／匯入 JSON 用上面嘅 progress 同 timing key。下載檔名係 `larrytesting-backup-….json`。空白備份唔會覆蓋已有記錄。

## 雲端同步：關

冇 `js/sync-config.js`。頁面載入空白範本 `js/sync-config.example.js`（`supabaseUrl` 同 `supabaseAnonKey` 都係空）。統計頁會顯示「雲端同步未設定」。

唔好把正式站嘅 `sync-config.js` 抄過嚟。唔好改正式站嘅 Google OAuth 或者 Supabase。`supabase/schema.sql` 只係參考，`doc_key` 已經係 `-test`。唔好喺正式 project 跑呢份 SQL。

`.gitignore` 會擋 `js/sync-config.js`，避免之後誤交一份已填嘅設定。

## 路徑

HTML、CSS、JS、`data/` 都用相對路徑（例如 `css/app.css`、`data/groups.json`、`group.html`）。GitHub Pages 會喺 `/larrytesting/` 提供呢個站。冇寫死 `/sentence-group/`。

正式媒體如果已經指向 `raw.githubusercontent.com/larryleungtsz/flashcard-app` 可以保留。而家題庫係空，所以呢個副本入面冇呢啲連結。

## 本地預覽

```bash
python3 -m http.server 8080
```

開 http://localhost:8080/ 。練習頁仍然可以用 `group.html?slug=…&now=2026-10-20T20:00:00+08:00`，但而家未有 group，會顯示「找不到 Passage Group」。

## 測試

```bash
node js/sync-merge.test.js
node js/stats-metrics.test.js
node test/timing-invalid.test.js
node test/passage-sentence.test.js
node test/sync-reload.test.js
node test/empty-bank.test.js
node test/input-method.test.js
node test/sounding-to-writing.test.js
node test/writing-to-sounding.test.js
node test/writing-shadowing.test.js
```

正式站用來鎖 live 題庫嘅 `test/sentence-runners.test.js` 同 `test/softgo-live.test.js` 冇抄過嚟。呢度唔可以有 live 題目。題庫係空嘅。`writing_shadowing`、`writing_to_sounding`、`sounding_to_writing` 同 `input_method` runner 同佢哋嘅測試仲喺度。

## 檔案

```
index.html          首頁。而家嘅 group 清單係空
group.html          練習頁
stats.html          統計、匯出／匯入。雲端未設定
export.html         手機匯出／匯入
css/app.css
js/                 schedule、progress、timing、quiz runner、sync（未連接）
data/schedule.json  SRS 時間表（chunk 有 writing_shadowing，以及 writing_to_sounding、sounding_to_writing、input_method @ T01）
data/groups.json    空
data/manifest.json  空 quizzes
data/quizzes/       空
supabase/schema.sql 參考。唔好跑喺正式 project
```

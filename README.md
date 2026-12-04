# larrytesting — TEST / 測試

呢個係 Passage Group 練習站嘅**測試副本**。架構同正式站一樣。唔係正式站。而家只得一條測試 passage，用嚟練 `writing_to_sounding`。

| | |
|---|---|
| Repo | https://github.com/larryleungtsz/larrytesting |
| GitHub Pages | https://larryleungtsz.github.io/larrytesting/ |
| 正式站（唔好當呢度係佢，亦唔好改嗰個 repo） | https://github.com/larryleungtsz/sentence-group |
| 正式站網址 | https://larryleungtsz.github.io/sentence-group/ |

每一頁頂部都有固定橙色橫額：**TEST / 測試 · larrytesting · 測試題庫 · 唔係正式練習站**。

## 測試題

只得一條 passage，10 題 `writing_to_sounding`（詞寫法 → Sounding）。冇抄正式站嘅音頻、fixture，或者其他題目。`input_method` 同 `sounding_to_writing` runner 仲喺度，chunk schedule 嘅 T01 都仲有呢兩個 objective，但冇 Q28、Q29 題目 JSON。

句子：極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。

首頁會見到呢句。Slug 係 `goku-semai-roji`。10 個 chunk 都標 `already_introduced`，所以第一次打開 10 題一齊喺 T01 到期。`writing_to_sounding` 排喺 chunk schedule 嘅 T01。`input_method` 同 `sounding_to_writing` 都仲喺 T01，就算冇對應題目。如果當新 chunk，做完第一題會停喺 T02，後面嘅 chunk 就入唔到。

試一題：開 `group.html?slug=goku-semai-roji`，撳「開始練習」。題面只顯示正式 Name（例如 `極く`）。四個選擇係成條 Default sounding，保留 `／`。冇「請選擇正確答案」。撳啱嘅會過題，唔會再標出正確諧音。撳錯只會話「諧音不對」，可以再試，唔會講正確答案。練習中標題係「詞寫法 → Sounding」，唔會放正確 sounding。成句入面有 Name，呢個對 Q30 係可以嘅。

`data/schedule.json` 仍然係 SRS 時間表。`writing_to_sounding`、`sounding_to_writing` 同 `input_method` 都喺 chunk schedule 嘅 T01。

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

正式媒體如果已經指向 `raw.githubusercontent.com/larryleungtsz/flashcard-app` 可以保留。呢個副本入面冇呢啲連結。

## 本地預覽

```bash
python3 -m http.server 8080
```

開 http://localhost:8080/ 。練習頁：`group.html?slug=goku-semai-roji`。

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
```

正式站用來鎖 live 題庫嘅 `test/sentence-runners.test.js` 同 `test/softgo-live.test.js` 冇抄過嚟。呢度唔可以有 live 題目。測試題庫只得上面嗰 10 題 `writing_to_sounding`。

## 檔案

```
index.html          首頁。一張測試 passage 卡
group.html          練習頁
stats.html          統計、匯出／匯入。雲端未設定
export.html         手機匯出／匯入
css/app.css
js/                 schedule、progress、timing、quiz runner、sync（未連接）
data/schedule.json  SRS 時間表（chunk 有 writing_to_sounding、sounding_to_writing、input_method @ T01）
data/groups.json    goku-semai-roji
data/manifest.json  10 題 writing_to_sounding
data/quizzes/       writing-to-sounding-roji-1-v1.json … 10
supabase/schema.sql 參考。唔好跑喺正式 project
```

# larrytesting — TEST / 測試

呢個係 Passage Group 練習站嘅**測試副本**。架構同正式站一樣。唔係正式站。而家只得一條測試 passage。Q37 `mixed_sentence_to_yifa_classification`（廣日混合句 → 分類去唔同譯法）、Q36 `yifa_to_yue_example`（譯法 → 揀返廣東話例子）、Q34 `yifa_to_spoken_target`（譯法 → 讀出目標詞）、Q32 `form_familiarity`（詞形熟悉，劃出詞）同 Q31 `handwriting_shadowing`（手寫跟讀）嘅 runner 同題目 JSON 仲喺度，但冇登記喺 manifest，所以開始練習唔會出到廣日混合句分類，亦唔會出到揀廣東話例子，亦唔會出到譯法讀出題，亦唔會出到劃詞題，亦唔會出到手寫板。Q33 `pronunciation_contrast`（讀音對比）只登記一題 `pronunciation-contrast-aru-v1`（ある）。Q37 新題 `yifa_to_mixed_sentence_pick`（譯法 → 揀返日廣混合句）暫時下架。十題 JSON（`q37-goku-mixed-pick-v2` 至 `q37-miotoshiteshimau-mixed-pick-v2`，合共 56 頁）同 runner 仲喺度，但冇登記喺 manifest，所以開始練習唔會出到揀返日廣混合句。舊分類 `mixed_sentence_to_yifa_classification` 仍然未登記。Q38 `yifa_grid_memory_palace`（譯法格 → Memory Palace）暫時下架。十題 JSON（`q38-goku-yifa-grid-palace-v1` 至 `q38-miotoshiteshimau-yifa-grid-palace-v1`）同 runner 仲喺度，但冇登記喺 manifest，所以開始練習唔會出到譯法格。Q39 `cloze_speak_chunk`（比1句 → 讀番句 chunk）暫時下架。十題 JSON（`q39-cloze-speak-chunk-goku-v1` 至 `q39-cloze-speak-chunk-miotoshiteshimau-v1`，極く至見落としてしまう）同 runner 仲喺度，但冇登記喺 manifest，所以開始練習唔會出到漏空讀出。Soft t1848u 流程已接受。Soft t1849u 落架。十題 Q40（`q40-goku-mixed-chunk-meaning-v1`（極く）至 `q40-miotoshiteshimau-mixed-chunk-meaning-v1`（見落としてしまう））暫時下架。十題 JSON 同 runner 仲喺度，但冇登記喺 manifest，所以開始練習唔會出到日廣混合體。十題 Q39 仍然冇登記。

Q38「譯法格 → Memory Palace」暫時下架。十題 JSON 仲喺 `data/quizzes/`，runner 仲喺，但冇寫入 `data/manifest.json`。開始練習唔會載入呢十題。練習組 `goku-semai-roji` 唔會出到呢個題型。十題係 chunk 1 至 10：`q38-goku-yifa-grid-palace-v1`（極く）至 `q38-miotoshiteshimau-yifa-grid-palace-v1`（見落としてしまう）。極く係 `q38-goku-yifa-grid-palace-v1`（chunk 1）。靜態檔 cache query 係 `20261209q38off`。內部 objective key 係 `yifa_grid_memory_palace`。`official_objective_id` 係 null。`yifa_grid_memory_palace` 仍然排喺 chunk T01，但 manifest 冇呢十題，時間表唔會自己發明題目。標題係「譯法格 → Memory Palace」。S1 顯示「極く」同「以下邊個係啱嘅譯法？」。格係 3×5。本 chunk 四個譯法位用 layout seed 2026120918 散落喺 cell 1、5、9、14。未解鎖嘅自己譯法位留空。干擾位每次出 S1 由同 passage 其他 chunk 嘅譯法短名重抽，池短先至可以重複，唔會放入極く自己嘅譯法。解鎖序係極其，然後極之、極、非常（第 2–4 位係草稿序，測試站沿用）。每一個譯法要成條 multi-slide 全啱先算 1 次：第 1 次 S1 然後 Q36；第 2 次 S1、Q36、Q37；第 3 次 S1 然後 Q37，跳過 Q36。三次之後嗰格永久上色（#E53935，草稿紅）同顯示譯法，唔可以再撳，並解鎖下一個。未永久鎖之前，每次 S1 開始都係無色，撳啱先至上色。撳錯顯示「情況不對」，可以再試，唔會標出邊格先啱。嵌入 Q36 跟 blank-v2：顯示譯法短名，說明「以下邊句例子啱」。嵌入 Q37 跟 pick v2：唔顯示譯法短名，說明「以下邊個正確」。四個譯法都鎖咗之後，呢題仍然會出：S1 只顯示本 chunk 已鎖色嘅格，其餘空白，唔使撳，撳「下一題」先至隨機抽一個已鎖譯法，再隨機做 Q36 或者 Q37。進度寫喺 `website-manager-q38-palace-v1-test`。做完一次唔會把呢題由練習隊列除名，所以下次打開會續落去。色同第 2–4 解鎖序係 soft。layout seed 2026120918 同散落座位係硬鎖。其餘九題用同一套 runner：解鎖 #1 係已鎖 passage 譯法，#2 起係草稿序；色同 layout seed 沿用草稿（2026120901–2026120909）。狭い S2-T2「細」同路地の S1-T4「巷（省去「嘅」）」冇 Q36 頁，路徑①②跳過 Q36，其餘 slide 照行，解鎖仍然計一次。全鎖之後都係撳「下一題」先入複習。

Q35 `name_to_spoken_target`（目標語 → 讀返個詞）暫時下架。十題 JSON（`name-to-spoken-target-goku-v1` 至 `name-to-spoken-target-miotoshiteshimau-v1`，極く至見落としてしまう）仲喺 `data/quizzes/`，runner 同「跳過」都仲喺，但冇寫入 `data/manifest.json`。Q34 `yifa_to_spoken_target`（譯法 → 讀出目標詞）嘅 JSON `yifa-to-spoken-target-goku-v1`（極く，chunk 1）仲喺 `data/quizzes/`，但冇寫入 `data/manifest.json`。Q33 `pronunciation_contrast`（讀音對比）只登記一題 `pronunciation-contrast-aru-v1`（ある，chunk 6）。五題舊稿（`pronunciation-contrast-goku-v1`（極く）、`pronunciation-contrast-semai-v1`（狭い）、`pronunciation-contrast-rojino-v1`（路地の）、`pronunciation-contrast-okuni-v1`（奥に）同 `pronunciation-contrast-kiwonukuto-v1`（気を抜くと））仲喺 `data/quizzes/`，runner 同「跳過」都仲喺，但冇寫入 `data/manifest.json`。十個 chunk 都已經引入。`pronunciation_contrast` 只排喺 chunk T01，manifest 只有呢一題ある，時間表唔會自己發明其餘題目。`name_to_spoken_target` 同樣只排喺 chunk T01，但 manifest 冇 Q35，時間表唔會自己發明題目。Q36 `yifa_to_yue_example`（譯法 → 揀返廣東話例子）暫時下架。十題 JSON（`yifa-to-yue-example-goku-v1` 至 `yifa-to-yue-example-miotoshiteshimau-v1`，極く至見落としてしまう，合共 54 頁）仲喺 `data/quizzes/`，runner 仲喺，但冇寫入 `data/manifest.json`。`yifa_to_yue_example` 只排喺 chunk T01，但 manifest 冇 Q36，時間表唔會自己發明題目。Q37 `mixed_sentence_to_yifa_classification`（廣日混合句 → 分類去唔同譯法）暫時下架。十題 JSON（`q37-goku-mixed-classify-v1` 至 `q37-miotoshiteshimau-mixed-classify-v1`，極く至見落としてしまう）仲喺 `data/quizzes/`，runner 同「跳過」都仲喺，但冇寫入 `data/manifest.json`。`mixed_sentence_to_yifa_classification` 只排喺 chunk T01，但 manifest 冇舊 Q37 分類，時間表唔會自己發明分類題。新 Q37 `yifa_to_mixed_sentence_pick` 暫時下架。十題 JSON（`q37-goku-mixed-pick-v2` 至 `q37-miotoshiteshimau-mixed-pick-v2`，極く至見落としてしまう，合共 56 頁）仲喺 `data/quizzes/`，runner 仲喺，但冇寫入 `data/manifest.json`。`yifa_to_mixed_sentence_pick` 只排喺 chunk T01，但 manifest 冇呢十題，時間表唔會自己發明揀句。`yifa_grid_memory_palace` 只排喺 chunk T01，但 manifest 冇十題 Q38，時間表唔會自己發明題目。所以第一次打開會到期 Q41 `q41-sounding-to-meaning-goku-v1`（極く）同 Q33 `pronunciation-contrast-aru-v1`（ある）。十題 Q40（`q40-goku-mixed-chunk-meaning-v1`（極く）至 `q40-miotoshiteshimau-mixed-chunk-meaning-v1`（見落としてしまう））仲喺 `data/quizzes/`，但冇寫入 manifest，時間表唔會自己發明題目。`cloze_speak_chunk` 仍然只排喺 chunk T01，但 manifest 冇十題 Q39（`q39-cloze-speak-chunk-goku-v1` 至 `q39-cloze-speak-chunk-miotoshiteshimau-v1` 仲喺 `data/quizzes/`），時間表唔會自己發明題目。唔會出 Q39，亦唔會出 Q38 譯法格，亦唔會出 Q37 揀句，亦唔會出舊 Q37 分類，亦唔會出 Q36，亦唔會出其餘五題讀音對比，亦唔會有「目標語 → 讀返個詞」，亦唔會出 Q34、Q31 同 Q32。十題 Q39、Q31、Q32、Q34、Q36、Q37 揀句、舊 Q37 分類，同未登記嘅五題 Q33 JSON 可以留喺 `data/quizzes/`，但未登記。

| | |
|---|---|
| Repo | https://github.com/larryleungtsz/larrytesting |
| GitHub Pages | https://larryleungtsz.github.io/larrytesting/ |
| 正式站（唔好當呢度係佢，亦唔好改嗰個 repo） | https://github.com/larryleungtsz/sentence-group |
| 正式站網址 | https://larryleungtsz.github.io/sentence-group/ |

每一頁頂部都有固定橙色橫額：**TEST / 測試 · larrytesting · 測試題庫 · 唔係正式練習站**。

## 測試題

題庫有一條 passage。10 題 Q32 `form_familiarity` 嘅 JSON 仲喺 `data/quizzes/`，按 chunk 1 至 10：`form-familiarity-goku-v1`、`form-familiarity-semai-v1`、`form-familiarity-rojino-v1`、`form-familiarity-okuni-v1`、`form-familiarity-hissorito-v1`、`form-familiarity-aru-v1`、`form-familiarity-misede-v1`、`form-familiarity-sukoshidemo-v1`、`form-familiarity-kiwonukuto-v1`、`form-familiarity-miotoshiteshimau-v1`。呢 10 題冇寫入 `data/manifest.json`。練習頁只跟 manifest 出題，所以開始練習唔會見到任何 Q32 題。

10 題 Q31 `handwriting_shadowing`（`handwriting-roji-1-v1` … `handwriting-roji-10-v1`）仲喺 `data/quizzes/`。每一題一頁：slide type `handwriting`，`handwriting_pad` 係 true，instruction 係「請抄寫。」，target 係正式 Name，`self_check` 係 false。冇 `feedback`。畫面會顯示 Name。學習者用滑鼠、手指或者筆喺手寫板寫，然後撳「提交」。提交即過。冇剔／叉。筆跡唔會儲存、上傳、寫入 localStorage，亦唔會送去任何地方。冇手寫識別，亦唔會自動評分。呢 10 題冇寫入 `data/manifest.json`。練習頁只跟 manifest 出題，所以開始練習唔會見到呢啲題，亦唔會出到手寫板。手寫 runner 同 canvas 仲喺程式入面。

呢 10 題唔係 Q13。Q13 `writing_shadowing` 仍然係鍵盤：type `writing`，撳「確認」，trim 之後同 Name 比較，錯就顯示「寫法不對」，instruction 唔寫就用「請輸入」。冇 Q13、Q28、Q29、Q30 題目 JSON。Q31、Q32 同 Q34 題目 JSON 仲喺，但未登記。`writing_shadowing`、`writing_to_sounding`、`sounding_to_writing`、`input_method`、`handwriting_shadowing`、`form_familiarity` 同 `yifa_to_spoken_target` runner 仲喺度。

句子：極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。

首頁會見到呢句。Slug 係 `goku-semai-roji`。10 個 chunk 都標 `already_introduced`。`form_familiarity` 同 `handwriting_shadowing` 仍然排喺 chunk schedule 嘅 T01（同 `input_method`、`sounding_to_writing`、`writing_to_sounding` 一樣，只得呢一檔），但 manifest 冇詞形熟悉題，亦冇手寫題，時間表唔會自己發明題目。`pronunciation_contrast` 都喺 T01，manifest 只有 `pronunciation-contrast-aru-v1`（ある）。五題舊稿（`pronunciation-contrast-goku-v1`（極く）、`pronunciation-contrast-semai-v1`（狭い）、`pronunciation-contrast-rojino-v1`（路地の）、`pronunciation-contrast-okuni-v1`（奥に）同 `pronunciation-contrast-kiwonukuto-v1`（気を抜くと））仲喺 `data/quizzes/`，但未登記。`name_to_spoken_target` 同樣只排喺 chunk schedule 嘅 T01，但 manifest 冇十題 Q35（`name-to-spoken-target-goku-v1` 至 `name-to-spoken-target-miotoshiteshimau-v1` 仲喺 `data/quizzes/`）。`yifa_to_spoken_target` 同樣只排喺 chunk schedule 嘅 T01，但 manifest 冇 `yifa-to-spoken-target-goku-v1`，時間表唔會自己發明題目。`yifa_to_yue_example` 同樣只排喺 chunk schedule 嘅 T01，但 manifest 冇十題 Q36（`yifa-to-yue-example-goku-v1` 至 `yifa-to-yue-example-miotoshiteshimau-v1` 仲喺 `data/quizzes/`）。`mixed_sentence_to_yifa_classification` 同樣只排喺 chunk schedule 嘅 T01，但 manifest 冇十題舊 Q37 分類（`q37-goku-mixed-classify-v1` 至 `q37-miotoshiteshimau-mixed-classify-v1` 仲喺 `data/quizzes/`）。`yifa_to_mixed_sentence_pick` 同樣只排喺 chunk schedule 嘅 T01，但 manifest 冇十題 Q37 揀句（`q37-goku-mixed-pick-v2` 至 `q37-miotoshiteshimau-mixed-pick-v2` 仲喺 `data/quizzes/`），時間表唔會自己發明題目。`yifa_grid_memory_palace` 同樣只排喺 chunk schedule 嘅 T01，但 manifest 冇十題 Q38（`q38-goku-yifa-grid-palace-v1` 至 `q38-miotoshiteshimau-yifa-grid-palace-v1` 仲喺 `data/quizzes/`），時間表唔會自己發明題目。所以第一次打開會到期 Q41 `q41-sounding-to-meaning-goku-v1`（極く）同 Q33 `pronunciation-contrast-aru-v1`（ある）。十題 Q40（`q40-goku-mixed-chunk-meaning-v1`（極く）至 `q40-miotoshiteshimau-mixed-chunk-meaning-v1`（見落としてしまう））仲喺 `data/quizzes/`，但冇寫入 manifest，時間表唔會自己發明題目。`cloze_speak_chunk` 仍然只排喺 chunk T01，但 manifest 冇十題 Q39（`q39-cloze-speak-chunk-goku-v1` 至 `q39-cloze-speak-chunk-miotoshiteshimau-v1` 仲喺 `data/quizzes/`），時間表唔會自己發明題目。唔會到期 Q39，亦唔會到期 Q38 譯法格，亦唔會到期 Q37 揀句，亦唔會到期舊 Q37 分類，亦唔會到期 Q36，亦唔會到期其餘五題 Q33，亦唔會到期 Q35，亦唔會到期 Q34。如果而家嘅 stage 仲未到時間，補做完呢個較早嘅 T01 唔會推進 chunk，亦唔會改寫 lastCompletedAt。只有而家嘅 stage 已經可以做、而且呢個 chunk 再冇到期題，先至會去下一檔。`writing_shadowing` 仍然係 T01、T02、T03、T2、T6、T11、T16，就算而家冇 Q13 題目。

Q39 `q39-cloze-speak-chunk-goku-v1`（極く，chunk 1）點樣運作。暫時下架。十題 JSON（`q39-cloze-speak-chunk-goku-v1` 至 `q39-cloze-speak-chunk-miotoshiteshimau-v1`，極く至見落としてしまう）仲喺 `data/quizzes/`，runner 仲喺，但冇寫入 `data/manifest.json`。開始練習唔會載入呢十題。練習組 `goku-semai-roji` 唔會出到呢個題型。Soft t1848u「提交」然後「聽正確答案」流程已接受（「非常好」）。Soft t1849u 落架。`cloze_speak_chunk` 仍然排喺 chunk T01，但 manifest 冇呢十題，時間表唔會自己發明題目。得一頁。題型係「比1句 → 讀番句 chunk」。題面只顯示純廣東話漏空句「係一間喺一條___窄嘅巷仔盡頭靜靜雞藏住嘅舖，」，句入面冇日文。唔顯示 Name「極く」、譯法，亦唔顯示成句廣東話對照。說明係「請讀出上面空位嘅日文」。學習者讀出空位嘅日文「極く」。錄音列跟 Q34：5 秒自動停、未開到咪顯示「未開到咪。」同「跳過」、撳「提交」先算過。未錄音同錄完之後唔顯示灰色狀態「錄完唔會評分。撳「完成」之後會寄去分析。」，亦唔顯示「可以重聽自己。撳「完成」之後會寄去分析，唔會評分。」。錄音中仍然顯示「錄音中…」。停錄、到時自動停同再錄一次都唔會播官方 chunk 音，亦唔會 POST。停錄之後仍然可以「重聽自己」，播自己嗰次錄音；「再錄一次」同「提交」並排。撳「提交」即過，同以前撳「完成」一樣計完成，並把錄音 POST 去同 Q34 一樣嘅 relay，但唔會自動播官方 chunk 音。提交之後收起「再錄一次」、「重聽自己」同所有音訊播放器，畫面冇播放器。主掣變成「聽正確答案」。撳「聽正確答案」先播官方 chunk 音 https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3 ，個掣變成「再聽」，旁邊先出現綠色「下一題」。再撳「再聽」由頭再播同一段。Soft t1848u 取代 Soft t1847u：唔再喺提交時自動播。撳「下一題」先離開。Name「極く」仍然唔顯示。冇語音識別、冇評分。檔名係 `Q39_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}`。呢句 cloze 由 M13／AG 廣東話對照空白「極之」而成。Soft：對照用「靜靜雞」而唔係「靜雞雞」，而家接受，唔改。成句對照唔顯示。靜態檔 cache query 係 `20261212q41nine`。內部 objective key 係 `cloze_speak_chunk`。`not_written_to_chunk_quiz_objectives` 係 true。

其餘九題 Q39 用同一套 runner，同樣暫時下架，冇寫入 manifest。Soft 已接受 M13／AG 純粵漏空句（t1833u），唔改字。`q39-cloze-speak-chunk-semai-v1`（狭い，chunk 2）漏空「係一間喺一條極之___嘅巷仔盡頭靜靜雞藏住嘅舖，」，讀出「狭い」，提交之後撳「聽正確答案」先播 chunk-semai.mp3。`q39-cloze-speak-chunk-rojino-v1`（路地の，chunk 3）漏空「係一間喺一條極之窄嘅___盡頭靜靜雞藏住嘅舖，」，「嘅」留喺空位前面，讀出「路地の」。`q39-cloze-speak-chunk-okuni-v1`（奥に，chunk 4）漏空「係一間喺一條極之窄嘅巷仔___靜靜雞藏住嘅舖，」。`q39-cloze-speak-chunk-hissorito-v1`（ひっそりと，chunk 5）漏空「係一間喺一條極之窄嘅巷仔盡頭___藏住嘅舖，」。`q39-cloze-speak-chunk-aru-v1`（ある，chunk 6）漏空「係一間喺一條極之窄嘅巷仔盡頭靜靜雞___嘅舖，」。`q39-cloze-speak-chunk-misede-v1`（店で，chunk 7）漏空「係一間喺一條極之窄嘅巷仔盡頭靜靜雞藏住嘅___，」。`q39-cloze-speak-chunk-sukoshidemo-v1`（少しでも，chunk 8）漏空「只要___唔留神，就會睇漏眼。」，空位係「有少少」。`q39-cloze-speak-chunk-kiwonukuto-v1`（気を抜くと，chunk 9）漏空「只要有少少___，就會睇漏眼。」。`q39-cloze-speak-chunk-miotoshiteshimau-v1`（見落としてしまう，chunk 10）漏空「只要有少少唔留神，就會___。」。第二句三題唔寫「舖」，Soft 接受。靜靜雞對靜雞雞，Soft 接受，唔改。每題說明仍然係「請讀出上面空位嘅日文」。撳「提交」即過，唔會自動播。畫面收起播放器，主掣係「聽正確答案」；撳先播該 chunk 官方音，個掣變「再聽」，綠色「下一題」先出現。`not_written_to_chunk_quiz_objectives` 係 true。冇加新 schedule stage。`cloze_speak_chunk` 仍然只排 T01，但 manifest 冇呢十題，時間表唔會自己發明題目。

Q40 `q40-goku-mixed-chunk-meaning-v1`（極く，chunk 1）點樣運作。暫時下架。十題 JSON（`q40-goku-mixed-chunk-meaning-v1` 至 `q40-miotoshiteshimau-mixed-chunk-meaning-v1`，極く至見落としてしまう）仲喺 `data/quizzes/`，runner 仲喺，但冇寫入 `data/manifest.json`。開始練習唔會載入呢十題。練習組 `goku-semai-roji` 唔會出到呢個題型。得一頁。題型係「日廣混合體 → 目標chunk意思」。題面一字不改：「係一間靜靜地開喺一條極く窄嘅橫巷最入面嘅舖頭、」。「極く」會 highlight（python 字元 10–12），因為漢字混埋易撈亂。說明係「以上日文部分嘅意思係咩？」。四個選項，一個正解「極之」（極く S1-T1，passage occasion），三個干擾由其他 passage group、Notion 已確認嘅 29 條譯法短名抽。短名 27 個唔同；「叫」同「請」各有兩條 tid，抽 3 個干擾嗰陣唔好兩條選項同一樣可見短名。正解位每次隨機。未鎖座位嘅例子：（所）叫嘅嘢／訂購內容、稱呼、諗好。撳錯顯示「情況不對」，可以再揀，唔會揭曉邊個先啱。同 passage group（包括「細」S1-T2）唔入干擾池；「細」anomaly 照留。Soft 測試站 only。靜態檔 cache query 係 `20261212q41nine`。內部 objective key 係 `mixed_stem_to_chunk_meaning`。`official_objective_id` 係 null。`not_written_to_chunk_quiz_objectives` 係 true。`mixed_stem_to_chunk_meaning` 仍然排喺 chunk T01，但 manifest 冇呢十題，時間表唔會自己發明題目。

其餘九題 Q40 用同一套 runner，同樣暫時下架，冇寫入 manifest。十題 Q39 JSON 仲喺 `data/quizzes/`，但冇寫入 manifest，開始練習唔會載入。冇收錄黏住嘅「ひっそりとある」。說明仍然係「以上日文部分嘅意思係咩？」。只 highlight 該題日文 chunk。四個選項，正解位隨機，撳錯顯示「情況不對」，可以再試，唔會揭曉。干擾只抽其他 passage group、語義列表審核已確認嘅短名，禁同 goku_roji。Soft 測試站 only。`q40-semai-mixed-chunk-meaning-v1`（狭い）題面「係一間靜靜地開喺一條極之狭い嘅橫巷最入面嘅舖頭、」，highlight「狭い」，正解「窄（空間）」。`q40-rojino-mixed-chunk-meaning-v1`（路地の）題面「係一間靜靜地開喺一條極之窄嘅路地の最入面嘅舖頭、」，highlight「路地の」，正解「橫巷嘅」。`q40-okuni-mixed-chunk-meaning-v1`（奥に）題面「係一間靜靜地開喺一條極之窄嘅橫巷奥に嘅舖頭、」，highlight「奥に」，正解「…最入面」。`q40-hissorito-mixed-chunk-meaning-v1`（ひっそりと）題面「係一間ひっそりと開喺一條極之窄嘅橫巷最入面嘅舖頭、」，highlight「ひっそりと」，正解「靜靜地」。`q40-aru-mixed-chunk-meaning-v1`（ある）題面「係一間靜靜地ある一條極之窄嘅橫巷最入面嘅舖頭、」，highlight「ある」，正解「喺」。Larry t1867u 已刪走「ある」後面緊接嗰個「喺」。`q40-misede-mixed-chunk-meaning-v1`（店で）題面「係一間靜靜地開喺一條極之窄嘅橫巷最入面嘅店で、」，highlight「店で」，正解「係一間…舖，」。`q40-sukoshidemo-mixed-chunk-meaning-v1`（少しでも）題面「只要少しでも唔留神，就會睇漏眼。」，highlight「少しでも」，正解「只要…少少」。`q40-kiwonukuto-mixed-chunk-meaning-v1`（気を抜くと）題面「只要有少少気を抜くと，就會睇漏眼。」，highlight「気を抜くと」，正解「一唔留神就」。`q40-miotoshiteshimau-mixed-chunk-meaning-v1`（見落としてしまう）題面「只要有少少唔留神，就會見落としてしまう。」，highlight「見落としてしまう」，正解「會唔小心睇漏」。靜態檔 cache query 係 `20261212q41nine`。

Q35 `name-to-spoken-target-goku-v1`（極く）點樣運作。開始練習唔會載入呢題，亦唔會載入其餘九題。JSON、runner 同「跳過」仲喺。唔係 Q34。得一頁。呢題喺畫面嗰陣，頁頂唔顯示成句，標題係「目標語 → 讀返個詞」。步驟行同練習隊列都顯示「目標語 → 讀返個詞」，唔顯示英文 objective id。題面只得一行「🇯🇵 日文」，下面大字係 Name「極く」。唔顯示 Reading、譯法、諧音、官方 chunk 音、感嘆號掣或者「🇭🇰」。說明只有一句：「請讀出上面☝🏻呢個日文」。指向上面嘅 emoji 係 U+261D 再加 U+1F3FB，唔加 U+FE0F。唔會自動播音。錄音用同 Q34 一樣嘅一列：狀態、一個掣、重聽區。未錄音狀態係「錄完唔會評分。撳「完成」之後會寄去分析。」，掣係「開始錄音」，而且係主要掣；「完成」收起。錄音中狀態係「錄音中…」，同一個掣變成「停止錄音」，「完成」仍然收起。每次錄音最多 5 秒；到咗 5 秒會自動停，同撳「停止錄音」一樣算一次錄完，先顯示「完成」，可以重聽，亦可以再錄，唔會下載到呢部機，亦唔會寄出。停錄之後狀態係「可以重聽自己。撳「完成」之後會寄去分析，唔會評分。」，下面有「重聽自己」同可以播自己嗰次嘅音訊，掣變成「再錄一次」。「完成」用返標籤「完成」。停錄、到時自動停同再錄一次都唔會下載，亦唔會 POST。畫面唔會自動離開。要撳「完成」先算過；未錄完一次「完成」唔會出現。開唔到咪顯示「未開到咪。」，同時出現「跳過」。撳「跳過」會離開呢題去下一題，唔會寄去分析，亦唔會下載。「開始錄音」仍然留低，之後開到咪可以再錄。提示冇音檔，唔會自動播，亦唔會播官方 chunk 音。學習者自己讀出「極く」。冇即場檢查、冇評分、冇語音識別、冇自評剔叉。撳「完成」先會把今次用嚟完成嘅最後一段錄音 POST 去 https://q34-test-site-relay.larrytesting.workers.dev。送唔到都照過。檔名係 `Q35_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}`，時間係 Asia/Hong_Kong，唔抽譯法，但唔會下載到呢部機。副檔名跟瀏覽器錄音（例如 webm）。其餘九題用同一頁、同一個錄音程式：`name-to-spoken-target-semai-v1`（狭い）、`name-to-spoken-target-rojino-v1`（路地の）、`name-to-spoken-target-okuni-v1`（奥に）、`name-to-spoken-target-hissorito-v1`（ひっそりと）、`name-to-spoken-target-aru-v1`（ある）、`name-to-spoken-target-misede-v1`（店で）、`name-to-spoken-target-sukoshidemo-v1`（少しでも）、`name-to-spoken-target-kiwonukuto-v1`（気を抜くと）、`name-to-spoken-target-miotoshiteshimau-v1`（見落としてしまう）。每一題大字只顯示自己嘅 Name，檔名用嗰個 Name，唔抽譯法。

Q34 `yifa-to-spoken-target-goku-v1`（極く）點樣運作。開始練習唔會載入呢題。JSON、錄音程式同 relay 仲喺。唔係 Q15 `mother_to_target_language`。得一頁。呢題喺畫面嗰陣，頁頂唔顯示成句，因為成句入面有答案「極く」。標題係「譯法 → 讀出目標詞」。簡稱上面有一行「🇭🇰 譯法」，下面先係大字顯示一個隨機抽到嘅譯法簡稱，範圍係已確認嘅同一意思：極之、極、極其、非常。大字唔會縮入標籤同一行。唔顯示「好」，亦唔顯示其他譯法。唔顯示場合、例子、Gloss。簡稱下面有兩行：「請讀出上面☝🏻呢個意思嘅日文」同「可以㩒感嘆號睇番呢個字嘅日文」。第二行後面有一個較細嘅圓形掣，入面係「！」，唔係資訊圖示。撳個掣先顯示呢題嘅日文寫法，即係 chunk Name，呢題係「極く」。顯示嗰陣「日文」同「🇯🇵」會喺寫法旁邊，旗貼住個字，而且呢行細過上面嗰個譯法簡稱。未撳唔會顯示個旗或者 chunk Name，可以再撳收起。個掣喺題目留喺畫面嗰陣都可以用。撳個掣唔會播音。正式 Name 唔會自動出現喺提示，停錄之後亦唔會自動顯示。步驟行顯示「譯法 → 讀出目標詞」，唔顯示英文 objective id。錄音用同跟讀一樣嘅一列：狀態、一個掣、重聽區。未錄音狀態係「錄完唔會評分。撳「完成」之後會寄去分析。」，掣係「開始錄音」，而且係主要掣；「完成」收起，未錄完睇唔到。錄音中狀態係「錄音中…」，同一個掣變成「停止錄音」，「完成」仍然收起，再錄一次錄音中都係。每次錄音最多 5 秒；到咗 5 秒會自動停，同撳「停止錄音」一樣算一次錄完，先顯示「完成」，可以重聽，亦可以再錄，唔會下載到呢部機，亦唔會寄出。停錄之後狀態係「可以重聽自己。撳「完成」之後會寄去分析，唔會評分。」，下面有「重聽自己」同可以播自己嗰次嘅音訊，掣變成「再錄一次」，可以再錄。「完成」用返標籤「完成」，可以係主要掣。停錄、到時自動停同再錄一次都唔會下載，亦唔會 POST。畫面唔會自動離開。要撳「完成」先算過；未錄完一次「完成」唔會出現。開唔到咪仍然顯示「未開到咪。」，同時出現「跳過」。撳「跳過」會離開呢題去下一題，唔會寄去分析，亦唔會下載。「開始錄音」仍然留低。呢題未登記，所以練習組唔會載入，但錄音程式同 Q35 共用。提示冇音檔，唔會自動播，亦唔會播官方 chunk 音。學習者自己讀出「極く」。冇即場檢查、冇評分、冇語音識別、冇自評剔叉。撳「完成」先會把今次用嚟完成嘅最後一段錄音 POST 去 https://q34-test-site-relay.larrytesting.workers.dev。送唔到都照過。檔名仍然係 `Q34_{chunk_name}_{drawn_yifa_short_name}_{yyyyMMdd-HHmmss}_HKT.{ext}`，時間係 Asia/Hong_Kong，但唔會下載到呢部機。副檔名跟瀏覽器錄音（例如 webm）。

Q33 `pronunciation-contrast-goku-v1`（極く）點樣運作。開始練習唔會載入呢題，亦唔會載入其餘四題。JSON 同 runner 仲喺。每次作答先打亂已確認讀音嘅次序，每一款隨機抽 1 段官方短音，用 `passage_palace_url`、`sentence_name`、`youtube_video_id` 確保唔係同一句。呢個次序成題共用：「讀音1」然後「讀音2」。兩頁都要過先算過，頁序固定。第一頁把兩段分入「1個音」或者「2個音」。第二頁同一對片段，分入「尾部有烏音」或者「無烏音」。箱名左右固定，唔會對調。撳一段再撳個箱，或者拖入個箱，都可以改放。兩段都放咗而且放啱先算過。未放齊或者放錯，停留喺同一頁，顯示「分類不對」。已經放喺正確箱嘅讀音會標「啱」；一個箱要入面啱晒、又冇其他讀音，先至標「啱」。未放或者放錯嘅讀音唔會標，亦唔會講出應該去邊。再搬任何一張，啱標同「分類不對」會一齊收起，可以再撳「提交」。第一頁提交啱，會顯示「答啱 到下一題！」，大約一秒後先去第二頁，第二頁唔會自動播。嗰一秒再撳「提交」唔會跳過。第二頁提交啱，顯示「答啱！」，測驗完成。每個「讀音」有自己嘅「播放」，0.25×，撳先播，可以再撳再聽。播一個唔會開或者停另一個。唔會播完自動跳頁，亦唔會一打開就播。標籤只係次序，唔係讀音類型名。唔顯示詞名、句子、字幕或者 caption。冇跟讀錄音。音檔用 flashcard-app 已經切好嘅 commit-pin wav，呢度唔會再切。開始練習唔會載入呢五題。清 `website-manager-progress-v2-test` 之後，練習隊列會見到 Q41 `q41-sounding-to-meaning-goku-v1`（極く）同ある嗰題 Q33，唔會見到十題 Q40，亦唔會見到十題 Q39，亦唔會見到呢五題，亦唔會見到舊 Q37 分類，亦唔會見到 Q37 揀句，亦唔會見到 Q38 譯法格。日後如果多一款已確認讀音，兩頁都會多「讀音3」一齊分類。而家唔會自己加第三款或者多個箱。Q33 唔用咪，亦唔錄音。每一頁分類都有「跳過」。撳「跳過」離開成題去下一題，唔當完成。練習組未登記呢五題，所以開始練習唔會到期呢五題。極く有兩頁，每一頁都可以跳過，唔會只係去下一頁。

`pronunciation-contrast-semai-v1`（狭い）係同一句嘅 chunk 2，得一頁分類。學習者見到嘅箱係「3個音」同「少過3個音」。題庫類型「3拍」同「壓縮」唔會顯示。兩段讀音都要放啱先算過。放錯或者未放齊，停留喺呢一頁，顯示「分類不對」。已經放喺正確箱嘅讀音會標「啱」；一個箱要入面啱晒、又冇其他讀音，先至標「啱」。未放或者放錯嘅讀音唔會標，亦唔會講出應該去邊。再搬任何一張，啱標同「分類不對」會一齊收起，可以再撳「提交」。呢一頁係最後一頁，提交啱顯示「答啱！」。每個「讀音」有自己嘅「播放」，0.25×，撳先播，可以再撳再聽。唔會一打開就播。

`pronunciation-contrast-rojino-v1`（路地の）係同一句嘅 chunk 3，得一頁分類。學習者見到嘅箱由左至右係「3個音」、「中間較壓」、「最後較弱」，次序固定，唔會對調。題庫類型「3拍」、「じ壓縮」同「の弱化」唔會顯示。三段讀音都要放啱先算過。放錯或者未放齊，停留喺呢一頁，顯示「分類不對」。已經放喺正確箱嘅讀音會標「啱」；一個箱要入面啱晒、又冇其他讀音，先至標「啱」。未放或者放錯嘅讀音唔會標，亦唔會講出應該去邊。再搬任何一張，啱標同「分類不對」會一齊收起，可以再撳「提交」。呢一頁係最後一頁，提交啱顯示「答啱！」。每個「讀音」有自己嘅「播放」，0.25×，撳先播，可以再撳再聽。唔會一打開就播。

`pronunciation-contrast-okuni-v1`（奥に）係同一句嘅 chunk 4，得一頁分類。學習者見到嘅箱係「3個音」同「少過3個音」，同狭い一樣，次序固定。題庫類型「3拍」同「壓縮」唔會顯示。兩段讀音都要放啱先算過。放錯或者未放齊，停留喺呢一頁，顯示「分類不對」。已經放喺正確箱嘅讀音會標「啱」；一個箱要入面啱晒、又冇其他讀音，先至標「啱」。未放或者放錯嘅讀音唔會標，亦唔會講出應該去邊。再搬任何一張，啱標同「分類不對」會一齊收起，可以再撳「提交」。呢一頁係最後一頁，提交啱顯示「答啱！」。每個「讀音」有自己嘅「播放」，0.25×，撳先播，可以再撳再聽。唔會一打開就播。

`pronunciation-contrast-kiwonukuto-v1`（気を抜くと）係同一句嘅 chunk 9，得一頁分類。學習者見到嘅箱由左至右係「拍數清楚」、「讀得較密」，次序固定，唔會對調。題庫類型「清晰五拍」同「快讀壓縮」唔會顯示。兩段讀音都要放啱先算過。放錯或者未放齊，停留喺呢一頁，顯示「分類不對」。已經放喺正確箱嘅讀音會標「啱」；一個箱要入面啱晒、又冇其他讀音，先至標「啱」。未放或者放錯嘅讀音唔會標，亦唔會講出應該去邊。再搬任何一張，啱標同「分類不對」會一齊收起，可以再撳「提交」。呢一頁係最後一頁，提交啱顯示「答啱！」。每個「讀音」有自己嘅「播放」，0.25×，撳先播，可以再撳再聽。唔會一打開就播。開始練習唔會載入呢題。

`pronunciation-contrast-aru-v1`（ある）係同一句嘅 chunk 6，得一頁分類，Q33 讀音對比仍然只登記呢一題。Q37 `q37-aru-mixed-classify-v1` 冇登記，所以分類唔會排喺呢題前面。同一 chunk 嘅揀句 `q37-aru-mixed-pick-v2` 冇登記，所以揀句唔會排喺呢題前面。同一 chunk 嘅譯法格 `q38-aru-yifa-grid-palace-v1` 冇登記，所以譯法格唔會排喺呢題前面。學習者見到嘅箱由左至右係「拍數飽滿」、「讀得較緊」，次序固定，唔會對調。題庫類型「標準兩拍飽滿」同「兩拍較緊」唔會顯示。兩段讀音都要放啱先算過。放錯或者未放齊，停留喺呢一頁，顯示「分類不對」。已經放喺正確箱嘅讀音會標「啱」；一個箱要入面啱晒、又冇其他讀音，先至標「啱」。未放或者放錯嘅讀音唔會標，亦唔會講出應該去邊。再搬任何一張，啱標同「分類不對」會一齊收起，可以再撳「提交」。呢一頁係最後一頁，提交啱顯示「答啱！」。每個「讀音」有自己嘅「播放」，0.25×，撳先播，可以再撳再聽。唔會一打開就播。音檔釘喺 flashcard-app commit `0bb30653268267ea70cc605d39c391bfc2ab2d16` 嘅 `audio/youglish-aru/`。呢度唔會再切，亦唔會抄音檔入呢個 repo。

Q37 `q37-goku-mixed-classify-v1`（極く）係 chunk 1，得一頁分類。開始練習唔會載入呢題，亦唔會載入其餘九題。JSON、runner 同「跳過」仲喺，但冇寫入 `data/manifest.json`。練習組 `goku-semai-roji` 唔會出到呢個題型。標題係「廣日混合句 → 分類去唔同譯法」。說明係「以下混合句分去啱嘅譯法」。兩格由左至右係「極其」同「極之」，次序固定。卡片係三句日粵混合句，句入面保留「極く」，唔係讀音，亦唔開咪。撳一張再撳個格，或者拖入個格，都可以改放。未放齊或者放錯，停留喺呢一頁，顯示「分類不對」。已經放喺正確格嘅句子會標「啱」；一個格要入面啱晒、又冇其他句子，先至標「啱」。未放或者放錯嘅句子唔會標，亦唔會講出應該去邊，亦唔會顯示完整廣東話對照。再搬任何一張，啱標同「分類不對」會一齊收起，可以再撳「提交」。三句都放啱，顯示「啱」，然後呢題完成。有「跳過」。撳「跳過」離開成題，唔當完成。

其餘九題 Q37 同一頁、同一種做法，但開始練習唔會載入。左格係 passage group 譯法，右格係另一譯法，次序固定。`q37-semai-mixed-classify-v1`（狭い，chunk 2）係「窄（空間）」同「逼」。`q37-rojino-mixed-classify-v1`（路地の，chunk 3）係「巷仔嘅」同「橫巷嘅」。`q37-okuni-mixed-classify-v1`（奥に，chunk 4）係「…最入面」同「…入面」。`q37-hissorito-mixed-classify-v1`（ひっそりと，chunk 5）係「靜靜地」同「靜英英」。`q37-aru-mixed-classify-v1`（ある，chunk 6）係「有（存在）」同「喺」。`q37-misede-mixed-classify-v1`（店で，chunk 7）係「喺間舖」同「喺舖頭」。`q37-sukoshidemo-mixed-classify-v1`（少しでも，chunk 8）係「只要…少少」同「哪怕…少少」。`q37-kiwonukuto-mixed-classify-v1`（気を抜くと，chunk 9）係「一鬆懈就」同「一唔留神就」。`q37-miotoshiteshimau-mixed-classify-v1`（見落としてしまう，chunk 10）係「會唔小心睇漏」同「唔小心走漏眼」。每張卡片保留該 chunk 嘅日文，唔顯示完整廣東話對照。

Q37「譯法 → 揀返日廣混合句」暫時下架。十題 JSON 仲喺 `data/quizzes/`，runner 仲喺，但冇寫入 `data/manifest.json`。開始練習唔會載入呢十題。練習組 `goku-semai-roji` 唔會出到呢個題型。十題係 `q37-goku-mixed-pick-v2` 至 `q37-miotoshiteshimau-mixed-pick-v2`，對住極く至見落としてしまう，合共 56 頁。內部 objective key 係 `yifa_to_mixed_sentence_pick`。`official_objective_id` 係 null，`objective_status` 係 `pending-lock`。舊分類 `q37-*-mixed-classify-v1` 仍然未登記，練習組唔會出分類格。每一頁係一個譯法，頁序跟稿入面嘅 tid 序。題型名仍然係「譯法 → 揀返日廣混合句」。學習者題面唔出示譯法短名。唔顯示日文 chunk 名、完整廣東話、或者音檔。說明恰好係「以下邊個正確」。四個選項係日廣混合句 `mixed_sentence`，句入面保留該 chunk 嘅日文，冇 `____` 空白，亦唔顯示 `paired_yue`。開題時由該頁 3 句 `correct_pool` 隨機抽 k 句做正解，k∈{1,2,3}。再由該頁 `distractor_pool`（hard-swap D1–D4，唔執文法）隨機抽 (4−k) 句，湊滿四個選項，然後打亂次序。要撳「提交」先核對，唔使揀滿固定數量先可以交。啱晒該次抽出嘅全部正解、又冇揀干擾，先去下一頁。少揀、多揀、或者揀咗干擾，顯示「情況不對」，可以再試，唔會講出邊句先啱。`yifa_to_mixed_sentence_pick` 仍然排喺 chunk T01，同一 chunk 入面排喺 Q33 之前，但 manifest 冇呢十題，時間表唔會自己發明題目。第一次打開，練習隊列先係 `q41-sounding-to-meaning-goku-v1`（極く），然後 `pronunciation-contrast-aru-v1`，唔會出到十題 Q40，亦唔會出到 Q39，亦唔會出到揀句，亦唔會出到 Q38 譯法格。

Q36「譯法 → 揀返廣東話例子」暫時下架。十題 JSON 仲喺 `data/quizzes/`，runner 仲喺，但冇寫入 `data/manifest.json`。開始練習唔會載入呢十題。練習組 `goku-semai-roji` 唔會出到呢個題型。內部 objective key 係 `yifa_to_yue_example`。`official_objective_id` 係 null，`objective_status` 係 `pending-lock`。十個檔係 `yifa-to-yue-example-goku-v1` 至 `yifa-to-yue-example-miotoshiteshimau-v1`，對住極く至見落としてしまう。每一頁係一個已確認譯法，頁序每次隨機。合共 54 頁。狭い S2「細」（S2-T2）同路地の S1「巷（省去「嘅」）」（S1-T4）唔出頁。題面只得一行「譯法」，下面大字係譯法短名。唔顯示日文 chunk 名、日文例句、或者音檔。說明恰好係「以下邊句例子啱」。唔用「邊兩句」，亦唔再用舊嘅場合說明。四個選項，文字係 `display_yue`：完整粵譯入面，呢句嘅譯法短名換成四個 ASCII 底線 `____`。A…B 短名兩邊都出現，就係兩個 `____`。九條相近譯法嘅題面短名帶括號，例如「有（存在）」「窄（空間）」「…深處（地方）」；空白只對括號外面嗰截。`original_yue` 係未空白嘅對齊粵譯，留喺題目 JSON，唔顯示。`cleaned_yue` 只作對照，唔顯示。開題時由該頁 3 句 `correct_pool` 隨機抽 k 句做正解，k∈{1,2,3}，稿唔鎖死 k 同抽邊幾句。再由該頁 `distractor_pool`（至少 3 句、跨 chunk、同該頁一樣多個 `____`）隨機抽 (4−k) 句，湊滿四個選項。同一頁嘅正解同干擾空白數必須相同：短名要 1 個 `____`，四個選項都係 1 個；短名要 2 個 `____`（A…B），四個選項都係 2 個。干擾用嚟源句自己嘅短名去空白，唔用本頁短名。湊唔夠同數干擾就唔出嗰頁，唔會混 1 格同 2 格。要撳「提交」先核對，揀選項唔會自動核對。啱晒該次抽出嘅全部正解、又冇揀干擾，先去下一頁。少揀、多揀、或者揀咗干擾，顯示「情況不對」，可以再試，唔會講出邊句先啱。`yifa_to_yue_example` 仍然排喺 chunk T01，同一 chunk 入面仍然排喺 Q33 之前，但 manifest 冇 Q36，時間表唔會自己發明 Q36。舊 Q37 分類都冇登記。新 Q37 揀句都冇登記。第一次打開，練習隊列先係 Q41 `q41-sounding-to-meaning-goku-v1`（極く），然後 Q33 `pronunciation-contrast-aru-v1`（ある），唔會出到 Q38 譯法格。


Q32 劃詞點樣運作（10 題 JSON 仲喺，chunk 1 至 10，第一題係 `form-familiarity-goku-v1`）。開始練習唔會載入呢 10 題。Runner 對每一題嘅做法係：第一頁顯示正式 Name「極く」、提示「請記住呢個詞嘅寫法。」、按鈕「記住咗」。呢一頁冇「說明」。冇錄音，冇剔／叉，冇手寫板。撳「記住咗」之後，題目唔再單獨顯示 Name，提示係「請喺段文入面劃出剛才嗰個詞。」，旁邊有「說明」。每次開始呢題會喺 3 段文入面隨機顯示 1 段。用滑鼠或者手指劃字。放手唔會檢查。劃完撳「提交」先至檢查。撳「提交」評嘅係最後一次喺段文入面劃定嘅字，就算手機已經收起原生選取都一樣。段文會留低嗰段嘅顏色，字同換行唔會改。冇揀到、揀咗空白、多劃或者少劃，都只顯示「範圍不對」。「提交」仍然可以再撳，同一段文可以再揀再交。劃中嘅字同「極く」完全一樣就過。第一頁冇「提交」。第一段文入面嘅 `<br />` 會顯示成換行。其餘 9 題同一種做法，Name 同段文各自唔同。

「說明」係成個 `form_familiarity` 共用嘅文字說明，只出現喺劃詞嗰一頁。唔係每題一條，亦唔係題目 JSON 入面嘅欄位。學習者第一次進入呢種題型，並且去到劃詞頁，會自動打開說明，可以「關閉」或者「跳過」，撳 Escape 或者面板外面都會關。關咗、跳過、或者睇完，都唔會代撳「記住咗」或者其他練習掣，學習者要自己再做。之後只留「說明」掣，撳就再顯示同一三行字。看過的記錄喺 `website-manager-q32-help-seen-v2-test`。呢個 key 由 `website-manager-q32-help-seen-v1-test` 改過，所以睇過兩行說明嘅人會再自動見到三行一次。同 `website-manager-progress-v2-test` 分開。說明打開嗰陣，練習計時會暫停，關閉之後先繼續計，所以唔會計分，亦唔計入用時。面板打開嗰陣撳「提交」唔會檢查。三行係：「喺手機按實再揀嗰個詞就得。」「電腦就按住滑鼠左鍵再拉就可以㗎啦。」，第三行：揀好之後撳「提交」。

manifest 冇詞形熟悉題，清測試進度 key `website-manager-progress-v2-test` 都唔會喺練習隊列見到 Q32。清呢個 progress key 唔會清 `website-manager-q32-help-seen-v2-test`，說明唔會再自動打開。想再睇就撳「說明」。

`data/schedule.json` 仍然係 SRS 時間表。`handwriting_shadowing`、`form_familiarity`、`writing_shadowing`、`writing_to_sounding`、`sounding_to_writing` 同 `input_method` 都喺 chunk schedule。

Q41 `q41-sounding-to-meaning-goku-v1`（極く，chunk 1）點樣運作。已登記喺練習組 `goku-semai-roji`。Q39 同 Q40 仍然冇登記。得一頁。題型係「音 Sounding → 詞meaning」。題面只播極く chunk 音 https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3 ，一入題自動播，可以撳「重播」。唔出示 sounding，亦唔出示「極く」文字。頁頂喺呢題期間係「音 Sounding → 詞meaning」，唔顯示成句。說明恰好係「聽完揀晒啱既」。選項係多選。儲低嘅 option_display 仍然係成個 Notion 標題，但可見字面會剝走結尾嘅「（Gemini 譯法 …）」：落單、叫（嘢食）、點餐、訂購、訂單、（所）叫嘅嘢／訂購內容。お決まりに「（場合：…）」保留。短名本身嘅括號保留，例如「有（存在）」「窄（空間）」「叫（嘢食）」。去重用剝走之後嘅可見字面；一樣嘅仍然只係「細」「叫」「請」。「叫（嘢食）」同「叫」可以同時出現。每次進入題目由極之、極、極其、非常隨機抽 k 個做正解，k 由 1 至 4。再由其他 chunk 同其他 passage group 嘅已確認譯法隨機抽 2 或 3 個干擾，唔用成個池做上限，亦唔用極く自己嘅譯法。同一題按 option_display 去重，唔會同時出兩個「細」、兩個「叫」或者兩個「請」。選項次序每次打亂。稿入面嗰次抽樣例子唔係鎖定答案。要撳「提交」先核對。唔啱顯示「唔啱」，可以再試，唔會揭曉邊個先啱。啱晒就直接去下一題。靜態檔 cache query 係 `20261212q41nine`。內部 objective key 係 `sounding_to_meaning`。`official_objective_id` 係 null。`not_written_to_chunk_quiz_objectives` 係 true。`sounding_to_meaning` 排喺 chunk T01。第一次打開，練習隊列由 chunk 1 至 10 出十題 Q41，chunk 6 先係 Q33 `pronunciation-contrast-aru-v1`（ある），然後 `q41-sounding-to-meaning-aru-v1`。唔會出 Q39，亦唔會出 Q40。Runner 唔再把正解數目硬封頂喺 4：k 由 1 去到該 chunk 已確認、去重後嘅譯法數。極く仍然係 1 至 4。冇 audio_url 唔會改播極く嗰段音。

## localStorage（同正式站分開）

兩個站都喺 `https://larryleungtsz.github.io`。如果用同一套 key，測試站會讀到或者覆蓋正式站進度。呢度用 `-test`：

- `website-manager-progress-v2-test`（SRS）
- `website-manager-timing-v1-test`（計時）
- `website-manager-sync-queue-v1-test`（離線 dirty flag）
- `website-manager-sync-meta-v1-test`（上次同步時間。正式站都有呢個 key，所以同樣加 `-test`）
- `website-manager-q32-help-seen-v2-test`（Q32 說明已經自動出過。同 SRS progress 分開，清 progress 唔會清佢）
- `website-manager-q38-palace-v1-test`（Q38 譯法格解鎖進度同 layout seed。同 SRS progress 分開，清 progress 唔會清佢。匯出 JSON 未包括呢個 key）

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
node test/writing-shadowing.test.js
node test/handwriting-shadowing.test.js
node test/form-familiarity.test.js
node test/pronunciation-contrast.test.js
node test/yifa-to-spoken-target.test.js
node test/name-to-spoken-target.test.js
node test/yifa-to-yue-example.test.js
node test/mixed-sentence-classify.test.js
node test/yifa-to-mixed-sentence-pick.test.js
node test/yifa-grid-palace.test.js
node test/cloze-speak-chunk.test.js
node test/mixed-stem-chunk-meaning.test.js
node test/sounding-to-meaning.test.js
```

正式站用來鎖 live 題庫嘅 `test/sentence-runners.test.js` 同 `test/softgo-live.test.js` 冇抄過嚟。呢度唔可以有 live 題目。測試 manifest 登記十題 Q41（`q41-sounding-to-meaning-goku-v1` 至 `q41-sounding-to-meaning-miotoshiteshimau-v1`，極く至見落としてしまう）同 Q33 `pronunciation-contrast-aru-v1`（ある）。冇登記十題 Q40（`q40-goku-mixed-chunk-meaning-v1`（極く）至 `q40-miotoshiteshimau-mixed-chunk-meaning-v1`（見落としてしまう））。冇登記十題 Q39（`q39-cloze-speak-chunk-goku-v1`（極く）至 `q39-cloze-speak-chunk-miotoshiteshimau-v1`（見落としてしまう））。冇登記 Q38 譯法格。狭い S2-T2「細」同路地の S1-T4「巷（省去「嘅」）」冇 Q36 頁，路徑①②跳過 Q36，JSON 同 runner 仲喺。冇登記 Q37 揀句、舊 Q37 分類、Q36、Q35、Q34、Q31 同 Q32，亦冇登記其餘五題 Q33。十題 Q39 `q39-cloze-speak-chunk-goku-v1` 至 `q39-cloze-speak-chunk-miotoshiteshimau-v1`、十題 Q38 `q38-goku-yifa-grid-palace-v1` 至 `q38-miotoshiteshimau-yifa-grid-palace-v1`、十題 Q37 揀句 `q37-goku-mixed-pick-v2` 至 `q37-miotoshiteshimau-mixed-pick-v2`、十題舊 Q37 `q37-goku-mixed-classify-v1` 至 `q37-miotoshiteshimau-mixed-classify-v1`、十題 Q36 `yifa-to-yue-example-goku-v1` 至 `yifa-to-yue-example-miotoshiteshimau-v1`、五題 Q33 `pronunciation-contrast-goku-v1`（極く）、`pronunciation-contrast-semai-v1`（狭い）、`pronunciation-contrast-rojino-v1`（路地の）、`pronunciation-contrast-okuni-v1`（奥に）同 `pronunciation-contrast-kiwonukuto-v1`（気を抜くと）、十題 Q35 `name-to-spoken-target-goku-v1` 至 `name-to-spoken-target-miotoshiteshimau-v1`、Q34 `yifa-to-spoken-target-goku-v1`（極く）、10 題 Q32 `form_familiarity`（`form-familiarity-goku-v1` 至 `form-familiarity-miotoshiteshimau-v1`）同 10 題 `handwriting_shadowing` JSON 仲喺 repo，但唔喺 manifest。

## 檔案

```
index.html          首頁。一張測試 passage 卡
group.html          練習頁
stats.html          統計、匯出／匯入。雲端未設定
export.html         手機匯出／匯入
css/app.css
js/                 schedule、progress、timing、quiz runner、sync（未連接）
data/schedule.json  SRS 時間表（chunk 有 sounding_to_meaning、yifa_grid_memory_palace、yifa_to_mixed_sentence_pick、mixed_sentence_to_yifa_classification、yifa_to_yue_example、name_to_spoken_target、yifa_to_spoken_target、pronunciation_contrast、handwriting_shadowing 同 form_familiarity @ T01，以及 writing_shadowing，同 writing_to_sounding、sounding_to_writing、input_method @ T01）
data/groups.json    goku-semai-roji
data/manifest.json  登記十題 Q41（q41-sounding-to-meaning-goku-v1 至 q41-sounding-to-meaning-miotoshiteshimau-v1）同 pronunciation-contrast-aru-v1（ある）（冇登記十題 Q40 mixed_stem_to_chunk_meaning，冇登記 cloze_speak_chunk，冇登記 yifa_grid_memory_palace，冇登記 yifa_to_mixed_sentence_pick，冇登記 mixed_sentence_to_yifa_classification，冇登記其餘 pronunciation_contrast，冇登記 yifa_to_yue_example，冇登記 name_to_spoken_target，冇登記 yifa_to_spoken_target，冇登記 form_familiarity，亦冇登記 handwriting_shadowing）
data/quizzes/       q37-goku-mixed-pick-v2.json 至 q37-miotoshiteshimau-mixed-pick-v2.json（未登記），q37-goku-mixed-classify-v1.json 至 q37-miotoshiteshimau-mixed-classify-v1.json（未登記），name-to-spoken-target-goku-v1.json 至 name-to-spoken-target-miotoshiteshimau-v1.json（未登記），yifa-to-spoken-target-goku-v1.json（未登記），yifa-to-yue-example-goku-v1.json 至 yifa-to-yue-example-miotoshiteshimau-v1.json（未登記），q38-goku-yifa-grid-palace-v1.json 至 q38-miotoshiteshimau-yifa-grid-palace-v1.json（未登記），q39-cloze-speak-chunk-goku-v1.json 至 q39-cloze-speak-chunk-miotoshiteshimau-v1.json（未登記），q40-goku-mixed-chunk-meaning-v1.json 至 q40-miotoshiteshimau-mixed-chunk-meaning-v1.json（未登記），q41-sounding-to-meaning-goku-v1.json 至 q41-sounding-to-meaning-miotoshiteshimau-v1.json（已登記），pronunciation-contrast-aru-v1.json（已登記），pronunciation-contrast-goku-v1.json、pronunciation-contrast-semai-v1.json、pronunciation-contrast-rojino-v1.json、pronunciation-contrast-okuni-v1.json 同 pronunciation-contrast-kiwonukuto-v1.json（未登記），handwriting-roji-1-v1.json … 10（未登記），form-familiarity-goku-v1.json 至 form-familiarity-miotoshiteshimau-v1.json（未登記）
supabase/schema.sql 參考。唔好跑喺正式 project
```

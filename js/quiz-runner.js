/** Render quiz slides and grade answers. */
(function (global) {
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var YIFA_STEP_LABEL = '譯法 → 讀出目標詞';
  // Regional-indicator pairs. Some devices draw these as the letters HK / JP,
  // so each flag keeps a short text label and is never shown alone.
  var YIFA_HK_FLAG = '\uD83C\uDDED\uD83C\uDDF0';
  var YIFA_JP_FLAG = '\uD83C\uDDEF\uD83C\uDDF5';
  var YIFA_SENSE_LABEL = YIFA_HK_FLAG + ' 譯法';
  var YIFA_JP_LABEL = '日文';
  // One line. Pointing emoji is U+261D U+1F3FB (☝🏻). U+FE0F detaches
  // the light skin tone into a second glyph.
  var YIFA_RECORD_INSTRUCTION =
    '請讀出上面\u261D\uD83C\uDFFB呢個意思嘅日文';
  var YIFA_PEEK_MARK = '！';
  var YIFA_HEAR_LABEL = '播放正確答案';
  var YIFA_HEAR_AGAIN_LABEL = '重播';
  var YIFA_NEXT_LABEL = '下一題';
  var YIFA_AUDIO_URL = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
  // Status verb is 撳 (U+64B3). The instruction line above uses 㩒 (U+3A52).
  var YIFA_IDLE_STATUS = '錄完唔會評分。撳「完成」之後會寄去分析。';
  var YIFA_RECORDING_STATUS = '錄音中…';
  var YIFA_AFTER_STATUS = '可以重聽自己。撳「完成」之後會寄去分析，唔會評分。';
  var YIFA_DONE_LABEL = '完成';
  var YIFA_REPLAY_LABEL = '重聽自己';
  var YIFA_MAX_RECORDING_MS = 5000;
  // Q35 step row. The English objective id stays off this line.
  var NAME_SPOKEN_STEP_LABEL = '目標語 → 讀返個詞';
  // Q36. The official objective id is still pending. This key is the
  // test-site runner only. The learner-facing title does not show it.
  var YUE_EXAMPLE_OBJECTIVE = 'yifa_to_yue_example';
  var YUE_EXAMPLE_STEP_LABEL = '譯法 → 揀返廣東話例子 (Q36)';
  // Q59 reuses the Q36 interaction. The draft key is not an official id.
  var PASSAGE_YUE_EXAMPLE_OBJECTIVE = 'passage_yifa_to_yue_example';
  var PASSAGE_YUE_EXAMPLE_QUIZ_ID = 'q59-goku-passage-yifa-to-yue-example-v1';
  var PASSAGE_YUE_EXAMPLE_STEP_LABEL = '譯法 → 揀返廣東話例子 (Q59)';
  var MIXED_CLASSIFY_OBJECTIVE = 'mixed_sentence_to_yifa_classification';
  var MIXED_CLASSIFY_STEP_LABEL = '廣日混合句 → 分類去唔同譯法';
  var MIXED_CLASSIFY_INSTRUCTION = '以下混合句分去啱嘅譯法';
  var YUE_EXAMPLE_SENSE_LABEL = '譯法';
  var YUE_EXAMPLE_SUBMIT_LABEL = '提交';
  var YUE_EXAMPLE_FAIL_MESSAGE = '情況不對';
  // Locked in-quiz prompt. 揀 in the title is U+63C0. This line is not 「邊兩句」.
  var YUE_EXAMPLE_PROMPT = '以下邊句例子啱';
  // Q37 pick. The official objective id is still pending. This key is the
  // test-site runner only. Options are mixed JP–Yue sentences, not the
  // older classification bins and not blanked Yue.
  var MIXED_PICK_OBJECTIVE = 'yifa_to_mixed_sentence_pick';
  var MIXED_PICK_STEP_LABEL = '譯法 → 揀返日廣混合句';
  var MIXED_PICK_SENSE_LABEL = '譯法';
  var MIXED_PICK_FAIL_MESSAGE = '情況不對';
  // Locked learner prompt. The type title stays above. The short name does not.
  var MIXED_PICK_PROMPT = '以下邊個正確';
  // Q38. Official objective id is still pending. This key is the test-site
  // runner only. One visit is one pass (or one review). Unlock progress
  // stays in its own localStorage key so the next visit continues.
  var PALACE_OBJECTIVE = 'yifa_grid_memory_palace';
  var PALACE_STEP_LABEL = '譯法格 → Memory Palace';
  var PALACE_PROMPT = '以下邊個係啱嘅譯法？';
  var PALACE_FAIL_MESSAGE = '情況不對';
  var PALACE_STORAGE_KEY = 'website-manager-q38-palace-v1-test';
  var PALACE_COLOR_DEFAULT = '#E53935';
  var PALACE_ADVANCE_MS = 400;
  // Q39. Official objective id is still pending. This key is the test-site
  // runner only. The prompt is one pure Cantonese cloze. The chunk Name
  // stays off it. The learner speaks that Japanese chunk into the blank.
  var CLOZE_SPEAK_OBJECTIVE = 'cloze_speak_chunk';
  var CLOZE_SPEAK_STEP_LABEL = '比1句 → 讀番句 chunk';
  var CLOZE_SPEAK_INSTRUCTION = '請讀出上面空位嘅日文';
  // After a take, 再錄一次 sits beside 提交 and 重聽自己 stays until 提交.
  // 提交 passes and posts, and does not auto-play. The slide then shows
  // 聽正確答案 with no audio player. That tap plays the official chunk
  // file, the same control becomes 再聽, and a green 下一題 appears beside it.
  var CLOZE_SUBMIT_LABEL = '提交';
  var CLOZE_HEAR_LABEL = '聽正確答案';
  var CLOZE_HEAR_AGAIN_LABEL = '再聽';
  // Q40. Official objective id is still pending. This key is the test-site
  // runner only. The stem keeps the Japanese chunk inside a mixed sentence
  // and that chunk is highlighted. Options are translation short names.
  var MIXED_STEM_OBJECTIVE = 'mixed_stem_to_chunk_meaning';
  var MIXED_STEM_STEP_LABEL = '日廣混合體 → 目標chunk意思';
  var MIXED_STEM_PROMPT = '以上日文部分嘅意思係咩？';
  var MIXED_STEM_FAIL_MESSAGE = '情況不對';
  var MIXED_STEM_SUBMIT_LABEL = '提交';
  // Q41. Official objective id is still pending. This key is the test-site
  // runner only. The stem is chunk audio. The written chunk and any sounding
  // text stay off the question. Options are full Notion headings.
  var SOUNDING_MEANING_OBJECTIVE = 'sounding_to_meaning';
  var SOUNDING_MEANING_STEP_LABEL = '音 Sounding → 詞meaning';
  var SOUNDING_MEANING_PROMPT = '聽完揀啱既';
  var SOUNDING_MEANING_FAIL_MESSAGE = '唔啱';
  var SOUNDING_MEANING_SUBMIT_LABEL = '提交';
  var SOUNDING_MEANING_REPLAY_LABEL = '重播';
  var SOUNDING_MEANING_AUDIO_URL = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
  // Q45. Official objective id is still pending. This key is the test-site
  // runner only. The stem is the Meaning object text. The chunk writing and
  // the Object–meaning relation stay off the question. Each entry draws
  // exactly three distractors from that quiz's pool.
  var OBJECT_DESCRIPTION_OBJECTIVE = 'object_description_to_meaning';
  var OBJECT_DESCRIPTION_STEP_LABEL = 'Object Description → 詞Meaning';
  var OBJECT_DESCRIPTION_PROMPT = '以下邊個係啱？';
  var OBJECT_DESCRIPTION_FAIL_MESSAGE = '唔啱';
  var OBJECT_DESCRIPTION_SUBMIT_LABEL = '提交';
  // Q47. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. The stem is the Q2 native meaning 「極其」.
  // The chunk writing and the rest of the Q2 sentence stay off the question.
  // Each entry draws exactly three distractors from the other nine
  // same-passage Q3 descriptions. The draft demo sample is not read.
  var NATIVE_MEANING_OBJECTIVE = 'native_meaning_to_meaning_object';
  var NATIVE_MEANING_STEP_LABEL = '母語意思 → 意思物件';
  var NATIVE_MEANING_FAIL_MESSAGE = '唔啱';
  // Q49. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Two prompts on the same combined image.
  // The prompt is that piece's Q6 short description only. Sounding
  // characters are not the prompt. Each tap is graded against that
  // prompt's own hotspot, including when the rectangles overlap.
  var COMBINED_IMAGE_OBJECTIVE = 'sounding_mnemonic_to_combined_image';
  var COMBINED_IMAGE_STEP_LABEL = 'Sounding Mnemonic → Combined Image';
  var COMBINED_IMAGE_INSTRUCTION = '請點圖中相應既物件';
  var COMBINED_IMAGE_FAIL_MESSAGE = '錯咗';
  var COMBINED_IMAGE_OK_MARK = '啱';
  var COMBINED_IMAGE_NEXT_LABEL = '下一題';
  // Long enough to see the outlined hotspot, then the image is unmarked
  // again before the same prompt accepts another tap.
  var COMBINED_IMAGE_REVEAL_MS = 1200;
  // Q42. Official objective id is still pending. This key is the test-site
  // runner only. One chunk, one question, three slides. Independent of Q6
  // pronunciation_sounding_select: that opening label stays its own branch.
  var SOUNDING_MNEMONIC_OBJECTIVE = 'sounding_to_sounding_mnemonic';
  var SOUNDING_MNEMONIC_STEP_LABEL = 'Sounding → Sounding Mnemonic';
  var SOUNDING_MNEMONIC_FAIL_MESSAGE = '唔啱';
  var SOUNDING_MNEMONIC_REMEMBER_LABEL = '記住咗';
  var SOUNDING_MNEMONIC_PICK_INSTRUCTION = '揀啱圖';
  var SOUNDING_MNEMONIC_TAP_INSTRUCTION = '喺圖點啱位';
  // Q43. Official objective id is still pending. One chunk, one question, two slides.
  // Slide 1 draws this chunk's palace hotspot. The learner does not tap it.
  // Slide 2 is the instruction plus bubbles. Chunk text stays off both slides.
  var CONCEPT_BUBBLES_OBJECTIVE = 'concept_bubbles';
  var CONCEPT_BUBBLES_STEP_LABEL = '概念 Bubbles';
  var CONCEPT_BUBBLES_PREVIEW_INSTRUCTION = '邊個bubble同呢個相關？';
  var CONCEPT_BUBBLES_PREVIEW_BUTTON = '下一步';
  var CONCEPT_BUBBLES_INSTRUCTION = '請撳相關嘅概念';
  var CONCEPT_BUBBLES_FAIL_MESSAGE = '唔啱';
  // Q50. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Slide 1 is the combined image with the
  // meaning-object hotspot already drawn. The instruction is empty. The
  // learner does not tap the picture. Slide 2 reuses the Q43 bubbles,
  // without a target language and without translation bubbles.
  var COMBINED_MEANING_OBJECTIVE = 'combined_image_to_meaning_object';
  var COMBINED_MEANING_STEP_LABEL = 'combined image → 意思物件';
  var COMBINED_MEANING_REMEMBER_LABEL = '已記住張圖';
  // Q55. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Slide 1 is the combined image with one
  // green box around the whole sounding object. The instruction is empty.
  // The learner does not tap the picture. Slide 2 is sounding short
  // description bubbles. Each visit draws 2 or 3 other chunks from the
  // same passage, including 奥に, and shows every short description of
  // each drawn chunk. Title is not locked; the provisional label is
  // internal only.
  var COMBINED_SOUNDING_BUBBLES_OBJECTIVE = 'combined_image_to_sounding_short_bubbles';
  var COMBINED_SOUNDING_BUBBLES_STEP_LABEL = 'combined image → sounding 短描述 bubbles';
  var COMBINED_SOUNDING_BUBBLES_REMEMBER_LABEL = '已記住張圖';
  var COMBINED_SOUNDING_BUBBLES_INSTRUCTION = '請撳相關嘅概念';
  // Q56. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Four slides. Slide 1 is the Q6 listen
  // page. Slide 2 is the Q6 sounding-string pick. Slide 3 asks one Q6
  // sounding piece at a time, including the last piece, and waits for
  // 「下一題」. Slide 4 is the Q42 combined-image pick. Title is not
  // locked; the provisional label is internal only.
  var LISTEN_SOUNDING_PIECES_OBJECTIVE = 'listen_sounding_pieces_combined_image';
  var LISTEN_SOUNDING_PIECES_STEP_LABEL = '聽讀音 → 諧音串 → 逐截短描述 → 結合圖';
  // Q57. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. One slide: the instruction and the
  // unmarked combined image. No prompt text, and 極く stays off the
  // question. One tap is graded against the stored 哥 rectangle, which
  // covers both the goblin and the fist. Correct follows Q49: green box,
  // then 「啱」 on the line above 「下一題」. Wrong follows Q49: 「錯咗」,
  // outline, then 1200ms later the image is unmarked again. Title is not
  // locked; the provisional label is internal only.
  var COMBINED_SOUNDING_OBJECT_OBJECTIVE = 'combined_image_to_sounding_object';
  var COMBINED_SOUNDING_OBJECT_STEP_LABEL = 'combined image → sounding object';
  var COMBINED_SOUNDING_OBJECT_INSTRUCTION = '喺張圖點番同發音有關既物件';
  // Q58. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Slide 1 shows only the locked passage
  // occasion translation 「極之」. No instruction. Button is 我已經記好.
  // Slide 2 does not keep 「極之」 and does not show 「極く」. Instruction is
  // 揀啱既場景. Four options: 極く's Q51 short description plus 3
  // distractors drawn from the other nine chunks. Choosing does not grade.
  // 提交 grades. Empty submit is not an answer. Wrong shows
  // 「錯 請再提交答案」 above 提交 and stays until the next submit.
  // Correct shows 「啱」 above 「下一題」 and waits. Title is not locked;
  // the provisional label is internal only.
  var PASSAGE_YIFA_SCENE_OBJECTIVE = 'passage_yifa_to_scene';
  var PASSAGE_YIFA_SCENE_STEP_LABEL = 'passage 譯法 → 場景';
  var PASSAGE_YIFA_SCENE_YIFA = '極之';
  var PASSAGE_YIFA_SCENE_REMEMBER_LABEL = '我已經記好';
  var PASSAGE_YIFA_SCENE_INSTRUCTION = '揀啱既場景';
  var PASSAGE_YIFA_SCENE_CORRECT = '巨大溫度計紅液頂穿玻璃，噴出MAX紅旗';
  var PASSAGE_YIFA_SCENE_SUBMIT_LABEL = '提交';
  var PASSAGE_YIFA_SCENE_FAIL_MESSAGE = '錯 請再提交答案';
  var PASSAGE_YIFA_SCENE_OK_MARK = '啱';
  var PASSAGE_YIFA_SCENE_NEXT_LABEL = '下一題';
  var PASSAGE_YIFA_SCENE_DISTRACTOR_COUNT = 3;
  var PASSAGE_YIFA_SCENE_POOL = [
    '兩面極近的混凝土牆，夾縫塞著壓扁的量尺',
    '復古金屬路牌繪高樓小巷，下掛鎖頭連結環',
    '深長木走廊模型，箭頭指向盡頭發光紅圓點',
    '戴黑口罩的石膏人頭雕像，唇前豎一根手指',
    '空掌向上攤開，掌心托住一件小物停住',
    '紅白遮陽棚小店模型，門口掛圓形定位針牌',
    '金屬滴管刻0.001ml，管口懸極小水珠',
    '張緊卻裂開鬆脫的粗麻繩，旁立垂頭草人像',
    '鏡片蒙厚灰的黑框眼鏡，前擺紅叉眼球圖騰',
  ];
  // Q51. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Left column is passage occasion
  // translations. Right column is shortened Meaning object descriptions.
  // Each visit draws 2 or 3 pairs: always 極く, plus 1 or 2 other chunks
  // from the same passage. The two columns are shuffled separately.
  // Grade the whole set on 提交 only.
  // A wrong submit keeps the red lines, then shows the correct pairing
  // and reason for each wrongly connected left item. The button becomes
  // 重做. A fully correct submit waits for 下一題. No success word.
  var YIFA_LINK_OBJECTIVE = 'yifa_to_meaning_object_link';
  var YIFA_LINK_STEP_LABEL = 'passage 譯法 → Meaning object 連線';
  var YIFA_LINK_SUBMIT_LABEL = '提交';
  var YIFA_LINK_RETRY_LABEL = '重做';
  var YIFA_LINK_NEXT_LABEL = '下一題';
  var YIFA_LINK_OK_MARK = '答啱';
  // Q52. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Left column is sounding short descriptions.
  // Right column is the sounding split piece. Each visit always includes both
  // 極く pieces, then draws 1 or 2 extra chunks from the same passage. 奥に
  // is never drawn. 狭い and 店で are not drawn together, because both have
  // 蛇. Every piece of a drawn chunk is shown. Columns shuffle separately.
  // The instruction 左邊連去右邊 is shown in title-sized type. Grade the
  // whole set on 提交 only. A wrong line stays, names that left short
  // description, and does not reveal the correct partner. A fully correct
  // submit goes straight on. No success word and no 下一題 button.
  var SOUNDING_SPLIT_LINK_OBJECTIVE = 'sounding_short_to_sounding_split_link';
  var SOUNDING_SPLIT_LINK_STEP_LABEL = 'sounding 短描述 → sounding split 連線';
  var SOUNDING_SPLIT_LINK_INSTRUCTION = '左邊連去右邊';
  var SOUNDING_SPLIT_LINK_SUBMIT_LABEL = '提交';
  // Q53. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. Slide 1 is the complete sounding-object
  // description. The instruction is empty. The button is 已經記好.
  // Slide 2 does not keep that description. Instruction is 揀番啱既諧音.
  // Four options: 哥拳 plus 3 distractors drawn from the other nine chunks
  // of the same passage. Options have no slash. A wrong tap shows 唔啱
  // above the four buttons and stays. A correct tap goes straight on.
  var SOUNDING_SPLIT_CHOICE_OBJECTIVE = 'sounding_object_description_to_sounding_split';
  var SOUNDING_SPLIT_CHOICE_STEP_LABEL = '完整 sounding 物件描述 → 完整 sounding split';
  var SOUNDING_SPLIT_CHOICE_DESCRIPTION = '站住的綠色尖耳哥布林，同哥布林高舉的超巨型綠色拳頭';
  var SOUNDING_SPLIT_CHOICE_REMEMBER_LABEL = '已經記好';
  var SOUNDING_SPLIT_CHOICE_INSTRUCTION = '揀番啱既諧音';
  var SOUNDING_SPLIT_CHOICE_CORRECT = '哥拳';
  var SOUNDING_SPLIT_CHOICE_FAIL_MESSAGE = '唔啱';
  var SOUNDING_SPLIT_CHOICE_DISTRACTOR_COUNT = 3;
  var SOUNDING_SPLIT_CHOICE_POOL = [
    '蛇賣',
    '攞氈螺',
    '鱷拳梨',
    'Heat鎖裂駝',
    '壓路',
    'meat蛇掟',
    'squat獅釘磨',
    '企鵝碌cool丼',
    '米鵝dog舌釘獅馬烏',
  ];
  // Q54. Official objective id is still unlocked. This key is the test-site
  // runner only. One chunk, 極く. One screen. The prompt is 哥拳, with no
  // slash and not split into 哥 and 拳. Instruction is 請讀出對應既日文.
  // Recording follows Q4/Q7, except there is no model playback. 提交
  // passes immediately and posts the current take. The written Japanese
  // stays off the screen. 聽正確答案 plays the official chunk file; after
  // that playback finishes the label becomes 再聽 and a green 下一題 appears.
  var SOUNDING_SPEAK_OBJECTIVE = 'sounding_mnemonic_to_spoken_japanese';
  var SOUNDING_SPEAK_STEP_LABEL = 'sounding mnemonic → 讀出日文';
  var SOUNDING_SPEAK_PROMPT = '哥拳';
  var SOUNDING_SPEAK_INSTRUCTION = '請讀出對應既日文';
  var SOUNDING_SPEAK_AUDIO_URL = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
  var SOUNDING_SPEAK_RECORD_LABEL = '開始錄音';
  var SOUNDING_SPEAK_STOP_LABEL = '停止錄音';
  var SOUNDING_SPEAK_REDO_LABEL = '重新錄';
  var SOUNDING_SPEAK_SUBMIT_LABEL = '提交';
  var SOUNDING_SPEAK_HEAR_LABEL = '聽正確答案';
  var SOUNDING_SPEAK_HEAR_AGAIN_LABEL = '再聽';
  var SOUNDING_SPEAK_NEXT_LABEL = '下一題';
  var SOUNDING_SPEAK_STATUS_IDLE = '錄音將會分析你嘅語言能力';
  var SOUNDING_SPEAK_STATUS_REC = '錄音中…';
  var SOUNDING_SPEAK_STATUS_DONE = '可以重聽自己。錄音將會分析你嘅語言能力';
  // Q44. Independent of Q9 type 2 「聽到就撳」. Official objective id is
  // still pending. Each chunk is its own question. Each run draws 2 of 5
  // excerpt-start clips. The prompt is that quiz's target_writing; the
  // reading is not a prompt. Judgement uses audio.currentTime (file seconds),
  // so a slower playbackRate does not move the window. 「播放」 restarts
  // the current clip at the current rate and is not scored. A miss floats
  // the speed that is now playing, then the play button returns. A hit
  // reveals the 廣日混合句 only. 極く Q44 starts with one listen slide:
  // 「播放」 plays the 極く chunk audio, then 「重播」 and 「我已經記住咗」.
  var HEAR_TAP_OBJECTIVE = 'hear_and_tap';
  var HEAR_TAP_STEP_LABEL = '聽到就撳';
  var HEAR_TAP_INSTRUCTION = '聽到呢個字就要撳';
  var HEAR_TAP_TARGET = '極く';
  var HEAR_TAP_BUTTON = '撳';
  var HEAR_TAP_NEXT_LABEL = '下一題';
  var HEAR_TAP_DRAW_COUNT = 2;
  var HEAR_TAP_RATES = [1, 0.5, 0.25];
  var HEAR_TAP_PLAY_LABEL = '播放';
  var HEAR_TAP_REPLAY_LABEL = '重播';
  var HEAR_TAP_REMEMBER_LABEL = '我已經記住咗';
  var HEAR_TAP_LISTEN_QUIZ_ID = 'q44-hear-tap-goku-v1';
  var HEAR_TAP_CHUNK_AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
  var HEAR_TAP_MISS_HALF = '唔啱，而家用 0.5 速播';
  var HEAR_TAP_MISS_QUARTER = '唔啱，而家用 0.25 速播';
  // Long enough to read the speed, then the play button returns to that spot.
  var HEAR_TAP_MISS_NOTE_MS = 1600;
  // Q46. Official objective id is unlocked. listen_sequence_training is only
  // the test-site runner key. One sentence, ten separate chunks. Hear a
  // chunk, then tap the palace. No chunk writing and no sentence.
  var LISTEN_SEQUENCE_OBJECTIVE = 'listen_sequence_training';
  var LISTEN_SEQUENCE_STEP_LABEL = '聽 Sequence Training';
  var LISTEN_SEQUENCE_INSTRUCTION = '點對應嘅物件';
  var LISTEN_SEQUENCE_PLAY_LABEL = '播放';
  var LISTEN_SEQUENCE_NEXT_LABEL = '播下一個';
  var LISTEN_SEQUENCE_REPLAY_LABEL = '重播';
  var LISTEN_SEQUENCE_OK_MARK = '啱';
  var LISTEN_SEQUENCE_FAIL_MESSAGE = '順序錯了，從第一個再來';
  var LISTEN_SEQUENCE_REVEAL_MS = 3000;
  // Q9 type 3, after Q44 took type 2 「聽到就撳」. Official objective id is
  // still pending. One utterance, six clips, classified on the clip itself.
  // The bank holds five sentences. Each run draws exactly one and shows
  // only that sentence's clips. A larger type 3 draw is not locked, so
  // this trial never draws more than one sentence. The slide is
  // type3_clip_choice, not the shared Q27 group_audio UI. The prompt is
  // that quiz's target writing. The reading and the Japanese sentence stay
  // off the slide.
  var TYPE3_OBJECTIVE = 'type3_same_utterance';
  var TYPE3_STEP_LABEL = '極く';
  var TYPE3_INSTRUCTION = '邊段有「極く」？';
  var TYPE3_BOX_HAS_ID = 'has';
  var TYPE3_BOX_HAS = '有';
  var TYPE3_BOX_NONE_ID = 'none';
  var TYPE3_BOX_NONE = '無';
  var TYPE3_DRAW_COUNT = 1;
  var CLOZE_NEXT_LABEL = '下一題';
  // Flag plus the short text 日文. The flag is never shown alone.
  var NAME_SPOKEN_PROMPT_LABEL = YIFA_JP_FLAG + ' 日文';
  // One sentence. Pointing emoji is U+261D U+1F3FB (☝🏻). U+FE0F is absent.
  var NAME_SPOKEN_INSTRUCTION = '請讀出上面\u261D\uD83C\uDFFB呢個日文';
  /** Test-site relay only. No secret, no auth header, no other webhook. */
  var Q34_COMPLETION_RELAY_URL = 'https://q34-test-site-relay.larrytesting.workers.dev';

  /** Friendly 題型 names. Unknown keys fall back to the objective key itself. */
  var OBJECTIVE_LABELS = {
    example_sentences_listening: '例句聆聽',
    gloss_to_palace_tap: '解釋對應宮殿',
    input_method: '輸入法',
    sounding_to_writing: 'Sounding → 詞寫法',
    writing_to_sounding: '詞寫法 → Sounding',
    loci_description_tap: '地點描述點選',
    meaning_object_select_and_tap: '意思物件選擇並點選',
    // Q19 Cloze: one slide (chunk + blanked L1 cards). Soft GO content still later.
    mother_cloze_usage: '母語填空用法',
    mother_language_pronounce: '母語發音',
    mother_to_target_language: '母語譯目標語',
    pronunciation_sounding_select: '發音諧音選擇',
    sentence_discourse_mcq: '句子語境選擇',
    sentence_l1_palace_multi_tap: '母語對應宮殿',
    sentence_listen_to_l1: '聽句選翻譯',
    sentence_minimal_pair_grouping: '句子近義分組',
    sentence_usage_feature_judgment: '用法特徵判斷',
    sentence_segment_shadowing: '整段分段跟讀',
    sentence_shadowing_075: '句子跟讀 0.75×',
    sentence_shadowing_125: '句子跟讀 1.25×',
    sequence_training: '段落順序訓練',
    story_select_image: '故事選圖',
    target_to_mnemonic_image: '目標語記憶圖',
    tone_shadowing_05: '語調跟讀 0.5×',
    whole_sentence_listening: '整段聆聽',
    sentence_shell_smoke: '句子層空殼',
    word_shadowing_025: '單字跟讀 0.25×',
    writing_shadowing: '書寫跟讀',
    handwriting_shadowing: '手寫跟讀',
    form_familiarity: '詞形熟悉',
    pronunciation_contrast: '讀音對比',
    mixed_sentence_to_yifa_classification: MIXED_CLASSIFY_STEP_LABEL,
    yifa_to_mixed_sentence_pick: MIXED_PICK_STEP_LABEL,
    name_to_spoken_target: NAME_SPOKEN_STEP_LABEL,
    yifa_to_spoken_target: YIFA_STEP_LABEL,
    cloze_speak_chunk: CLOZE_SPEAK_STEP_LABEL,
    mixed_stem_to_chunk_meaning: MIXED_STEM_STEP_LABEL,
    sounding_to_meaning: SOUNDING_MEANING_STEP_LABEL,
    object_description_to_meaning: OBJECT_DESCRIPTION_STEP_LABEL,
    native_meaning_to_meaning_object: NATIVE_MEANING_STEP_LABEL,
    sounding_mnemonic_to_combined_image: COMBINED_IMAGE_STEP_LABEL,
    sounding_to_sounding_mnemonic: SOUNDING_MNEMONIC_STEP_LABEL,
    concept_bubbles: CONCEPT_BUBBLES_STEP_LABEL,
    combined_image_to_meaning_object: COMBINED_MEANING_STEP_LABEL,
    combined_image_to_sounding_short_bubbles: COMBINED_SOUNDING_BUBBLES_STEP_LABEL,
    listen_sounding_pieces_combined_image: LISTEN_SOUNDING_PIECES_STEP_LABEL,
    combined_image_to_sounding_object: COMBINED_SOUNDING_OBJECT_STEP_LABEL,
    passage_yifa_to_scene: PASSAGE_YIFA_SCENE_STEP_LABEL,
    yifa_to_meaning_object_link: YIFA_LINK_STEP_LABEL,
    sounding_short_to_sounding_split_link: SOUNDING_SPLIT_LINK_STEP_LABEL,
    sounding_object_description_to_sounding_split: SOUNDING_SPLIT_CHOICE_STEP_LABEL,
    sounding_mnemonic_to_spoken_japanese: SOUNDING_SPEAK_STEP_LABEL,
    hear_and_tap: HEAR_TAP_STEP_LABEL,
    listen_sequence_training: LISTEN_SEQUENCE_STEP_LABEL,
    type3_same_utterance: TYPE3_STEP_LABEL,
    yifa_to_yue_example: YUE_EXAMPLE_STEP_LABEL,
    passage_yifa_to_yue_example: PASSAGE_YUE_EXAMPLE_STEP_LABEL,
    yifa_grid_memory_palace: PALACE_STEP_LABEL,
    youglish_listen: 'YouGlish 聆聽',
  };

  function hasReportValue(v) {
    return v != null && v !== '';
  }

  function objectiveDisplay(quiz) {
    var key = quiz && quiz.objective ? String(quiz.objective) : '';
    if (key === YUE_EXAMPLE_OBJECTIVE) return YUE_EXAMPLE_STEP_LABEL;
    if (key === PASSAGE_YUE_EXAMPLE_OBJECTIVE) return PASSAGE_YUE_EXAMPLE_STEP_LABEL;
    if (key === MIXED_PICK_OBJECTIVE) return MIXED_PICK_STEP_LABEL;
    if (key === PALACE_OBJECTIVE) return PALACE_STEP_LABEL;
    if (key === CLOZE_SPEAK_OBJECTIVE) return CLOZE_SPEAK_STEP_LABEL;
    if (key === MIXED_STEM_OBJECTIVE) return MIXED_STEM_STEP_LABEL;
    if (key === SOUNDING_MEANING_OBJECTIVE) return SOUNDING_MEANING_STEP_LABEL;
    if (key === OBJECT_DESCRIPTION_OBJECTIVE) return OBJECT_DESCRIPTION_STEP_LABEL;
    if (key === NATIVE_MEANING_OBJECTIVE) return NATIVE_MEANING_STEP_LABEL;
    if (key === COMBINED_IMAGE_OBJECTIVE) return COMBINED_IMAGE_STEP_LABEL;
    if (key === SOUNDING_MNEMONIC_OBJECTIVE) return SOUNDING_MNEMONIC_STEP_LABEL;
    if (key === CONCEPT_BUBBLES_OBJECTIVE) return CONCEPT_BUBBLES_STEP_LABEL;
    if (key === COMBINED_MEANING_OBJECTIVE) return COMBINED_MEANING_STEP_LABEL;
    if (key === COMBINED_SOUNDING_BUBBLES_OBJECTIVE) return COMBINED_SOUNDING_BUBBLES_STEP_LABEL;
    if (key === LISTEN_SOUNDING_PIECES_OBJECTIVE) return LISTEN_SOUNDING_PIECES_STEP_LABEL;
    if (key === COMBINED_SOUNDING_OBJECT_OBJECTIVE) return COMBINED_SOUNDING_OBJECT_STEP_LABEL;
    if (key === PASSAGE_YIFA_SCENE_OBJECTIVE) return PASSAGE_YIFA_SCENE_STEP_LABEL;
    if (key === YIFA_LINK_OBJECTIVE) return YIFA_LINK_STEP_LABEL;
    if (key === SOUNDING_SPLIT_LINK_OBJECTIVE) return SOUNDING_SPLIT_LINK_STEP_LABEL;
    if (key === SOUNDING_SPLIT_CHOICE_OBJECTIVE) return SOUNDING_SPLIT_CHOICE_STEP_LABEL;
    if (key === SOUNDING_SPEAK_OBJECTIVE) return SOUNDING_SPEAK_STEP_LABEL;
    if (key === HEAR_TAP_OBJECTIVE) return HEAR_TAP_STEP_LABEL;
    if (key === TYPE3_OBJECTIVE) return type3Writing(quiz);
    var named = quiz && (quiz.objective_name || quiz.objective_label || quiz.objective_title);
    if (named != null && String(named).trim()) named = String(named).trim();
    else named = OBJECTIVE_LABELS[key] || '';
    if (named && key && named !== key) return named + '（' + key + '）';
    return named || key || '—';
  }

  /**
   * input_method hides the official written form until the learner passes.
   * The passage sentence contains every chunk's Name, so it stays out of the
   * report as well. After a correct answer, chunk text (this Name only) may show.
   */
  function concealsInputMethodAnswer(quiz, ctx) {
    return !!(quiz && quiz.objective === 'input_method' && !(ctx && ctx.revealOfficial));
  }

  /**
   * sounding_to_writing never reveals the official Name. A pass must not
   * show the writing, so revealOfficial does not uncover it.
   */
  function concealsSoundingAnswer(quiz) {
    return !!(quiz && quiz.objective === 'sounding_to_writing');
  }

  /**
   * form_familiarity shows the Name only on the remember page. The passage
   * sentence and the report both contain that Name, so they stay hidden for
   * the whole quiz. Page 2 is a highlight inside one passage.
   */
  function concealsFormAnswer(quiz) {
    return !!(quiz && quiz.objective === 'form_familiarity');
  }

  /**
   * Q34 never shows the official Name. The passage sentence contains it,
   * and so does the chunk text. revealOfficial does not uncover either.
   */
  function concealsYifaAnswer(quiz) {
    return !!(quiz && quiz.objective === 'yifa_to_spoken_target');
  }

  /**
   * Q39's answer is the chunk Name. The passage sentence contains that
   * Name, and so does the chunk text. The prompt is the cloze only.
   */
  function concealsClozeSpeak(quiz) {
    return !!(quiz && quiz.objective === CLOZE_SPEAK_OBJECTIVE);
  }

  /**
   * Q36 stem is the translation short name. The Japanese chunk name and
   * the passage sentence stay off the question and off the report.
   */
  function isYueExampleQuiz(quiz) {
    if (!quiz) return false;
    var objective = quiz.objective != null ? String(quiz.objective) : '';
    if (objective === YUE_EXAMPLE_OBJECTIVE || objective === PASSAGE_YUE_EXAMPLE_OBJECTIVE) return true;
    if (quiz.q_number === 'Q59') return true;
    if (String(quiz.quiz_id || '') === PASSAGE_YUE_EXAMPLE_QUIZ_ID) return true;
    return false;
  }

  function yueExampleStepLabel(quiz) {
    if (!quiz) return YUE_EXAMPLE_STEP_LABEL;
    if (quiz.q_number === 'Q59') return PASSAGE_YUE_EXAMPLE_STEP_LABEL;
    if (quiz.objective === PASSAGE_YUE_EXAMPLE_OBJECTIVE) return PASSAGE_YUE_EXAMPLE_STEP_LABEL;
    if (String(quiz.quiz_id || '') === PASSAGE_YUE_EXAMPLE_QUIZ_ID) return PASSAGE_YUE_EXAMPLE_STEP_LABEL;
    return YUE_EXAMPLE_STEP_LABEL;
  }

  function concealsYueExample(quiz) {
    return isYueExampleQuiz(quiz);
  }

  /**
   * Q37 pick does not show the translation short name. The Japanese chunk
   * name and the passage sentence stay off the question and off the report.
   * The mixed-sentence options keep the target word; that is the choice
   * text, not the chunk heading.
   */
  function concealsMixedPick(quiz) {
    return !!(quiz && quiz.objective === MIXED_PICK_OBJECTIVE);
  }

  /**
   * Q41's stem is audio. The written chunk is the answer's Japanese form,
   * and the passage sentence contains it. Both stay off the question and
   * off the report. Translation headings on the options are not that form.
   */
  function concealsSoundingMeaning(quiz) {
    return !!(quiz && quiz.objective === SOUNDING_MEANING_OBJECTIVE);
  }

  /**
   * Q45's stem is the Meaning object. The chunk writing is not the prompt,
   * and the passage sentence contains that writing, so both stay off the
   * question and off the report. Translation options are not that writing.
   */
  function concealsObjectDescription(quiz) {
    return !!(quiz && quiz.objective === OBJECT_DESCRIPTION_OBJECTIVE);
  }

  /**
   * Q47's stem is the native meaning 「極其」. The chunk writing is not the
   * prompt, and the passage sentence contains that writing, so both stay
   * off the question and off the report. Meaning-object options are not
   * that writing.
   */
  function concealsNativeMeaning(quiz) {
    return !!(quiz && quiz.objective === NATIVE_MEANING_OBJECTIVE);
  }

  /**
   * Q49's prompts are the Q6 short descriptions. The chunk writing is not
   * the prompt, and the passage sentence contains that writing, so both
   * stay off the question and off the report.
   */
  function concealsCombinedImage(quiz) {
    return !!(quiz && quiz.objective === COMBINED_IMAGE_OBJECTIVE);
  }

  /**
   * Q42 slide 1 is chunk audio only. The written chunk and the passage
   * sentence both contain that chunk, so they stay off the question and
   * off the report. Combined images on slide 2 are not that writing.
   */
  function concealsSoundingMnemonic(quiz) {
    return !!(quiz && quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE);
  }

  /**
   * Q43 slide 1 is the palace with the hotspot already drawn. Slide 2 is
   * bubbles. The chunk Name is not on either slide, and the passage
   * sentence contains that Name, so both stay off the question and off
   * the report. Bubble text is not that writing.
   */
  function concealsConceptBubbles(quiz) {
    return !!(quiz && quiz.objective === CONCEPT_BUBBLES_OBJECTIVE);
  }

  /**
   * Q50 slide 1 is the combined image with the meaning hotspot already
   * drawn. Slide 2 is bubbles. The chunk writing is not on either slide,
   * and the passage sentence contains that writing, so both stay off the
   * question and off the report.
   */
  function concealsCombinedMeaning(quiz) {
    return !!(quiz && quiz.objective === COMBINED_MEANING_OBJECTIVE);
  }

  /**
   * Q55 slide 1 is the combined image with one sounding-object box.
   * Slide 2 is bubbles. The chunk writing is not on either slide, and
   * the passage sentence contains that writing, so both stay off the
   * question and off the report.
   */
  function concealsCombinedSoundingBubbles(quiz) {
    return !!(quiz && quiz.objective === COMBINED_SOUNDING_BUBBLES_OBJECTIVE);
  }

  /**
   * Q56 slide 1 is chunk audio only. The written chunk and the passage
   * sentence both contain that chunk, so they stay off the question and
   * off the report. Combined images on slide 4 are not that writing.
   */
  function concealsListenSoundingPieces(quiz) {
    return !!(quiz && quiz.objective === LISTEN_SOUNDING_PIECES_OBJECTIVE);
  }

  /**
   * Q57 is the instruction and the combined image only. The chunk writing
   * is not on the slide, and the passage sentence contains that writing,
   * so both stay off the question and off the report.
   */
  function concealsCombinedSoundingObject(quiz) {
    return !!(quiz && quiz.objective === COMBINED_SOUNDING_OBJECT_OBJECTIVE);
  }

  /**
   * Q58 slide 1 is the passage occasion translation 「極之」. Slide 2 is
   * the scene choice. The chunk writing is not the prompt, and the
   * passage sentence contains that writing, so both stay off the
   * question and off the report.
   */
  function concealsPassageYifaScene(quiz) {
    return !!(quiz && quiz.objective === PASSAGE_YIFA_SCENE_OBJECTIVE);
  }

  function usesCombinedImagePick(quiz) {
    return !!(
      quiz &&
      (quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE ||
        quiz.objective === LISTEN_SOUNDING_PIECES_OBJECTIVE)
    );
  }

  /**
   * Q51's columns are the occasion translation and the shortened meaning
   * object. The chunk writing is not the prompt, and the passage sentence
   * contains that writing, so both stay off the question and off the report.
   */
  function concealsYifaMeaningLink(quiz) {
    return !!(quiz && quiz.objective === YIFA_LINK_OBJECTIVE);
  }

  /**
   * Q52's columns are the sounding short description and the sounding
   * split piece. The chunk writing is not the prompt, and the passage
   * sentence contains that writing, so both stay off the question and
   * off the report.
   */
  function concealsSoundingSplitLink(quiz) {
    return !!(quiz && quiz.objective === SOUNDING_SPLIT_LINK_OBJECTIVE);
  }

  /**
   * Q53 slide 1 is the complete sounding-object description. Slide 2 is
   * the complete sounding split. The chunk writing is not the prompt, and
   * the passage sentence contains that writing, so both stay off the
   * question and off the report.
   */
  function concealsSoundingSplitChoice(quiz) {
    return !!(quiz && quiz.objective === SOUNDING_SPLIT_CHOICE_OBJECTIVE);
  }

  /**
   * Q54 prompt is the sounding mnemonic 哥拳. The chunk writing is the
   * spoken answer, and the passage sentence contains that writing, so
   * both stay off the question and off the report.
   */
  function concealsSoundingSpeak(quiz) {
    return !!(quiz && quiz.objective === SOUNDING_SPEAK_OBJECTIVE);
  }

  function hidesChunkText(quiz, ctx) {
    return concealsSoundingAnswer(quiz) || concealsInputMethodAnswer(quiz, ctx) || concealsFormAnswer(quiz) || concealsYifaAnswer(quiz) || concealsClozeSpeak(quiz) || concealsYueExample(quiz) || concealsMixedPick(quiz) || concealsSoundingMeaning(quiz) || concealsSoundingMnemonic(quiz) || concealsConceptBubbles(quiz) || concealsObjectDescription(quiz) || concealsNativeMeaning(quiz) || concealsCombinedImage(quiz) || concealsCombinedMeaning(quiz) || concealsCombinedSoundingBubbles(quiz) || concealsListenSoundingPieces(quiz) || concealsCombinedSoundingObject(quiz) || concealsPassageYifaScene(quiz) || concealsYifaMeaningLink(quiz) || concealsSoundingSplitLink(quiz) || concealsSoundingSplitChoice(quiz) || concealsSoundingSpeak(quiz);
  }

  /**
   * input_method and sounding_to_writing keep the passage sentence out of
   * 回報問題 because it contains every Name. writing_to_sounding does not:
   * the Name is the stem, and the sentence is those Names.
   * The Default sounding is the answer. It is not a report field.
   */
  function hidesPassageSentence(quiz) {
    return !!(
      quiz &&
      (quiz.objective === 'input_method' ||
        quiz.objective === 'sounding_to_writing' ||
        quiz.objective === 'form_familiarity' ||
        quiz.objective === 'yifa_to_spoken_target' ||
        quiz.objective === 'name_to_spoken_target' ||
        quiz.objective === CLOZE_SPEAK_OBJECTIVE ||
        isYueExampleQuiz(quiz) ||
        quiz.objective === MIXED_PICK_OBJECTIVE ||
        quiz.objective === PALACE_OBJECTIVE ||
        quiz.objective === SOUNDING_MEANING_OBJECTIVE ||
        quiz.objective === OBJECT_DESCRIPTION_OBJECTIVE ||
        quiz.objective === NATIVE_MEANING_OBJECTIVE ||
        quiz.objective === COMBINED_IMAGE_OBJECTIVE ||
        quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE ||
        quiz.objective === CONCEPT_BUBBLES_OBJECTIVE ||
        quiz.objective === COMBINED_MEANING_OBJECTIVE ||
        quiz.objective === COMBINED_SOUNDING_BUBBLES_OBJECTIVE ||
        quiz.objective === LISTEN_SOUNDING_PIECES_OBJECTIVE ||
        quiz.objective === COMBINED_SOUNDING_OBJECT_OBJECTIVE ||
        quiz.objective === PASSAGE_YIFA_SCENE_OBJECTIVE ||
        quiz.objective === YIFA_LINK_OBJECTIVE ||
        quiz.objective === SOUNDING_SPLIT_LINK_OBJECTIVE ||
        quiz.objective === SOUNDING_SPLIT_CHOICE_OBJECTIVE ||
        quiz.objective === SOUNDING_SPEAK_OBJECTIVE ||
        quiz.objective === TYPE3_OBJECTIVE ||
        quiz.objective === LISTEN_SEQUENCE_OBJECTIVE)
    );
  }

  function groupDisplay(quiz, ctx) {
    ctx = ctx || {};
    var title = ctx.groupTitle ? String(ctx.groupTitle) : '';
    var slug = ctx.groupSlug ? String(ctx.groupSlug) : '';
    if (hidesPassageSentence(quiz)) {
      var sentence = quiz.sentence ? String(quiz.sentence) : '';
      if (sentence && title.indexOf(sentence) !== -1) title = '';
      if (hidesChunkText(quiz, ctx)) {
        var official = quiz.chunk && quiz.chunk.text ? String(quiz.chunk.text) : '';
        var ctxText = ctx.chunkText ? String(ctx.chunkText) : '';
        if (official && title.indexOf(official) !== -1) title = '';
        if (ctxText && title.indexOf(ctxText) !== -1) title = '';
      }
      if (title && slug) return title + '（' + slug + '）';
      return title || slug || '—';
    }
    if (!title && !slug && quiz && quiz.sentence) title = String(quiz.sentence);
    if (title && slug) return title + '（' + slug + '）';
    return title || slug || '—';
  }

  function chunkDisplay(quiz, ctx) {
    ctx = ctx || {};
    var kind = ctx.kind || '';
    var chunk = quiz && quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : null;
    var id = chunk && chunk.id != null ? chunk.id : (ctx.chunkId != null ? ctx.chunkId : null);
    var text = '';
    if (!hidesChunkText(quiz, ctx)) {
      if (chunk && chunk.text) text = String(chunk.text);
      else if (ctx.chunkText) text = String(ctx.chunkText);
    }
    if (kind === 'passage') return '整段 / n/a';
    if (kind === 'sentence') {
      var sentenceText = ctx.sentenceText ? String(ctx.sentenceText) : '';
      var sid = ctx.sentenceId != null && ctx.sentenceId !== '' ? ctx.sentenceId : null;
      if (sentenceText && sid != null) return sentenceText + '（' + sid + '）';
      if (sentenceText) return sentenceText;
      if (sid != null) return '句子 ' + sid;
      return '句子 / n/a';
    }
    if (kind !== 'chunk' && id == null && !text) return '整段 / n/a';
    if (text && id != null) return text + '（id ' + id + '）';
    if (text) return text;
    if (id != null) return 'id ' + id;
    return 'n/a';
  }

  /**
   * Identifying lines for the report panel and clipboard.
   * @param {object} quiz
   * @param {{ groupTitle?: string, groupSlug?: string, kind?: string, chunkId?: *, chunkText?: string }} [ctx]
   * @returns {{ label: string, value: string }[]}
   */
  function reportLines(quiz, ctx) {
    quiz = quiz || {};
    var lines = [
      { label: '題型', value: objectiveDisplay(quiz) },
      { label: 'Passage Group', value: groupDisplay(quiz, ctx) },
      { label: 'Chunk', value: chunkDisplay(quiz, ctx) },
    ];
    if (hasReportValue(quiz.level)) lines.push({ label: 'Level', value: String(quiz.level) });
    if (hasReportValue(quiz.variant)) lines.push({ label: 'Variant', value: String(quiz.variant) });
    if (hasReportValue(quiz.stage)) lines.push({ label: 'Stage', value: String(quiz.stage) });
    if (hasReportValue(quiz.day)) lines.push({ label: 'Day', value: String(quiz.day) });
    lines.push({ label: 'Quiz ID', value: quiz.quiz_id ? String(quiz.quiz_id) : '—' });
    return lines;
  }

  function formatReport(quiz, ctx) {
    return reportLines(quiz, ctx).map(function (row) {
      return row.label + ': ' + row.value;
    }).join('\n');
  }

  function copyPlainText(text) {
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }, function () {
        return copyViaTextarea(text);
      });
    }
    return Promise.resolve(copyViaTextarea(text));
  }

  function copyViaTextarea(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '0';
    ta.style.width = '1px';
    ta.style.height = '1px';
    ta.style.padding = '0';
    ta.style.border = 'none';
    ta.style.outline = 'none';
    ta.style.boxShadow = 'none';
    ta.style.background = 'transparent';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { ta.setSelectionRange(0, text.length); } catch (e) { /* older browsers */ }
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    ta.remove();
    return ok;
  }

  /** 「回報問題」 — collapsed until tapped; one Copy writes the plain-text block. */
  function mountReport(quiz, hooks) {
    var ctx = Object.assign({}, (hooks && hooks.context) || {});
    var wrap = el('div', 'report-problem');
    var toggle = el('button', 'btn btn-ghost report-toggle', '回報問題');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'report-panel');

    var panel = el('div', 'report-panel');
    panel.id = 'report-panel';
    panel.hidden = true;

    var block = el('pre', 'report-text');
    function paintReport() {
      block.textContent = formatReport(quiz, ctx);
    }
    paintReport();
    var side = el('div', 'report-side');
    var copyBtn = el('button', 'btn report-copy', '複製');
    copyBtn.type = 'button';
    var note = el('span', 'report-note', '');
    note.setAttribute('aria-live', 'polite');
    side.appendChild(copyBtn);
    side.appendChild(note);
    panel.appendChild(block);
    panel.appendChild(side);

    toggle.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    var noteTimer = null;
    copyBtn.addEventListener('click', function () {
      var payload = formatReport(quiz, ctx);
      copyPlainText(payload).then(function (ok) {
        note.textContent = ok ? '已複製' : '複製失敗';
        note.className = ok ? 'report-note ok' : 'report-note bad';
        copyBtn.textContent = ok ? '已複製' : '複製';
        if (noteTimer) clearTimeout(noteTimer);
        noteTimer = setTimeout(function () {
          note.textContent = '';
          note.className = 'report-note';
          copyBtn.textContent = '複製';
        }, 1600);
      });
    });

    wrap.appendChild(toggle);
    wrap.appendChild(panel);
    wrap.refreshReport = function (patch) {
      if (patch && typeof patch === 'object') {
        Object.keys(patch).forEach(function (key) {
          ctx[key] = patch[key];
        });
      }
      paintReport();
    };
    return wrap;
  }


  /**
   * Q19 Cloze is one slide: the chunk and the blanked L1 cards share it.
   * A leftover prompt slide is folded in and not shown as its own step.
   */
  function clozeSlides(quiz) {
    var raw = quiz.slides || [];
    var select = null;
    var promptText = '';
    for (var i = 0; i < raw.length; i++) {
      var s = raw[i];
      if (!s) continue;
      if (!select && s.type === 'select_text') select = s;
      if (!promptText && s.type === 'prompt' && s.text) promptText = String(s.text);
    }
    if (!select) return raw;
    var chunkText = select.prompt || (quiz.chunk && quiz.chunk.text) || promptText || '';
    return [{
      type: 'select_text',
      prompt: chunkText ? String(chunkText) : '',
      correct: select.correct,
      distractors: select.distractors || [],
    }];
  }

  /** Highlight ____ (or fullwidth ＿＿) inside a Cloze card. Grading still uses the full string. */
  function appendClozeLabel(node, text) {
    var src = String(text);
    var re = /(_{2,}|＿{2,})/g;
    var last = 0;
    var m;
    var any = false;
    while ((m = re.exec(src))) {
      any = true;
      if (m.index > last) node.appendChild(document.createTextNode(src.slice(last, m.index)));
      node.appendChild(el('span', 'cloze-blank', m[1]));
      last = m.index + m[1].length;
    }
    if (!any) {
      node.textContent = src;
      return;
    }
    if (last < src.length) node.appendChild(document.createTextNode(src.slice(last)));
  }

  /** Strip markdown-link / raw audio URL junk accidentally baked into text choices. */
  function cleanChoiceText(s) {
    if (typeof s !== 'string') return s;
    if (s.indexOf('](') === -1 && s.indexOf('http') === -1 && s.indexOf('raw.githubusercontent') === -1) {
      return s;
    }
    // LABEL](https://...) TRAIL  or  LABEL](<https://...) TRAIL
    var m = s.match(/^(.*?)\]\(?<?https?:\/\//i);
    if (!m) {
      // strip bare long raw.githubusercontent URLs
      return s.replace(/https?:\/\/raw\.githubusercontent\.com\S+/gi, '').replace(/\s+/g, ' ').trim() || s;
    }
    var label = m[1].trim();
    var after = s.slice(m[0].length);
    try {
      after = decodeURIComponent(after.replace(/\+/g, ' '));
    } catch (e) { /* keep raw */ }
    var trail = '';
    var endM = after.match(/\)>?\s*([^\]]+?)\s*$/);
    if (endM) {
      trail = endM[1].replace(/^>+/, '').trim();
    }
    trail = trail.replace(/^["'\[\]]+|["'\[\]]+$/g, '').replace(/^\)\s*/, '').trim();
    // drop leftover ") ≈" artifact → "≈"
    if (/^\)\s*≈/.test(trail)) trail = trail.replace(/^\)\s*/, '');
    if (!trail) return label;
    if (trail.indexOf(label) === 0) return trail;
    return (label + ' ' + trail).replace(/\)\s+\)\s*≈/g, ') ≈').replace(/([^\s)])\s+\)\s*≈/g, '$1 ≈').trim();
  }


  function hotspotPolygonPoints(hotspot) {
    if (!hotspot || typeof hotspot !== 'object') return null;
    var raw = hotspot.points || hotspot.vertices || hotspot.polygon || hotspot.points_pct;
    if (!Array.isArray(raw) || raw.length < 3) return null;
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      var x;
      var y;
      if (Array.isArray(item) && item.length >= 2) {
        x = Number(item[0]);
        y = Number(item[1]);
      } else if (item && typeof item === 'object') {
        x = Number(item.x);
        y = Number(item.y);
      } else {
        return null;
      }
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      out.push([x, y]);
    }
    return out;
  }

  function pointOnSegment(point, a, b) {
    var cross = (point.y - a[1]) * (b[0] - a[0]) - (point.x - a[0]) * (b[1] - a[1]);
    if (Math.abs(cross) > 1e-7) return false;
    var dot = (point.x - a[0]) * (b[0] - a[0]) + (point.y - a[1]) * (b[1] - a[1]);
    if (dot < -1e-7) return false;
    var len2 = (b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]);
    return dot - len2 <= 1e-7;
  }

  function pointInPolygon(point, points) {
    if (!point || !points || points.length < 3) return false;
    var inside = false;
    for (var i = 0, j = points.length - 1; i < points.length; j = i++) {
      var a = points[j];
      var b = points[i];
      if (pointOnSegment(point, a, b)) return true;
      var intersect = ((a[1] > point.y) !== (b[1] > point.y)) &&
        (point.x < (b[0] - a[0]) * (point.y - a[1]) / ((b[1] - a[1]) || 1e-12) + a[0]);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function copyHotspot(hotspot) {
    if (!hotspot || typeof hotspot !== 'object') return null;
    var points = hotspotPolygonPoints(hotspot);
    if (points) {
      return { shape: 'polygon', unit: hotspot.unit || 'percent', points: points };
    }
    var left = Number(hotspot.left);
    var top = Number(hotspot.top);
    var width = Number(hotspot.width);
    var height = Number(hotspot.height);
    if (![left, top, width, height].every(function (n) { return Number.isFinite(n); })) return null;
    if (width <= 0 || height <= 0) return null;
    return { left: left, top: top, width: width, height: height, unit: hotspot.unit || 'percent' };
  }

  function isMultiPolygonHotspot(hotspot) {
    return !!(hotspot && typeof hotspot === 'object' && Array.isArray(hotspot.polygons) && hotspot.polygons.length);
  }

  function hotspotZValue(hotspot, index) {
    if (hotspot && hotspot.z != null && Number.isFinite(Number(hotspot.z))) return Number(hotspot.z);
    if (hotspot && hotspot.z_index != null && Number.isFinite(Number(hotspot.z_index))) return Number(hotspot.z_index);
    if (hotspot && hotspot.order != null && Number.isFinite(Number(hotspot.order))) return Number(hotspot.order);
    return index;
  }

  function decorateSoundingBox(copied, source, index) {
    if (!copied) return null;
    copied.id = source && source.id != null && source.id !== ''
      ? String(source.id)
      : (source && source.part != null && source.part !== '' ? String(source.part) : String(index));
    if (source && source.part != null) copied.part = String(source.part);
    if (source && source.label != null) copied.label = String(source.label);
    copied.z = hotspotZValue(source, index);
    copied.index = index;
    return copied;
  }

  /**
   * Old quizzes keep one `hotspot` rectangle or polygon. A later quiz may
   * store `type: "multi_polygon"` with a `polygons` array. Each polygon may
   * use `points_pct` (percent of image width and height), plus `part` and
   * `label`. `z`, `z_index`, or `order` says which box is in front; a higher
   * number wins. If none is set, a later polygon in the array is in front.
   */
  function soundingBoxesFromSource(source) {
    if (!source || typeof source !== 'object') return [];
    if (isMultiPolygonHotspot(source)) {
      var boxes = [];
      source.polygons.forEach(function (poly, index) {
        var copied = copyHotspot(poly);
        if (!copied) return;
        boxes.push(decorateSoundingBox(copied, poly, index));
      });
      return boxes;
    }
    var one = copyHotspot(source);
    if (!one) return [];
    return [decorateSoundingBox(one, source, 0)];
  }

  function firstMultiSoundingSource(quiz, slide) {
    var candidates = [];
    if (slide) {
      candidates.push(slide.sounding_whole, slide.hotspot);
      if (slide.locus) candidates.push(slide.locus.sounding_whole, slide.locus.hotspot);
    }
    if (quiz) {
      candidates.push(quiz.sounding_whole, quiz.hotspot);
      var slides = quiz.slides || [];
      slides.forEach(function (item) {
        if (!item) return;
        candidates.push(item.sounding_whole, item.hotspot);
      });
    }
    for (var i = 0; i < candidates.length; i++) {
      if (isMultiPolygonHotspot(candidates[i])) return candidates[i];
    }
    return null;
  }

  function copySoundingHotspots(quiz, slide) {
    var multi = firstMultiSoundingSource(quiz, slide);
    if (multi) return soundingBoxesFromSource(multi);
    var single = null;
    if (slide) single = slide.hotspot || (slide.locus && slide.locus.hotspot) || slide.sounding_whole || null;
    if (!single && quiz) single = quiz.hotspot || quiz.sounding_whole || null;
    return soundingBoxesFromSource(single);
  }

  function soundingBoxesBackToFront(boxes) {
    return (boxes || []).slice().sort(function (a, b) {
      if (a.z !== b.z) return a.z - b.z;
      return a.index - b.index;
    });
  }

  /**
   * Overlap: the front box wins. A tap in the shared region counts for the
   * front object only, even if that front box was already collected.
   */
  function frontSoundingBoxAt(point, boxes) {
    var best = null;
    (boxes || []).forEach(function (box) {
      if (!pointInHotspot(point, box)) return;
      if (!best) {
        best = box;
        return;
      }
      if (box.z > best.z || (box.z === best.z && box.index > best.index)) best = box;
    });
    return best;
  }

  function paintHotspotShapes(wrap, boxes, className) {
    var painted = [];
    soundingBoxesBackToFront(boxes).forEach(function (box) {
      var node = paintHotspotShape(wrap, box, className);
      if (node) painted.push(node);
    });
    return painted;
  }

  function paintHotspotShape(wrap, hotspot, className) {
    if (!wrap || !hotspot) return null;
    var points = hotspotPolygonPoints(hotspot);
    if (points) {
      var svg = document.createElementNS
        ? document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        : document.createElement('svg');
      svg.setAttribute('class', className + ' hotspot-polygon');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      var polygon = document.createElementNS
        ? document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
        : document.createElement('polygon');
      polygon.setAttribute('points', points.map(function (pt) { return pt[0] + ',' + pt[1]; }).join(' '));
      svg.appendChild(polygon);
      wrap.appendChild(svg);
      return svg;
    }
    if (hotspot.left == null || hotspot.top == null || hotspot.width == null || hotspot.height == null) return null;
    var box = el('div', className);
    box.style.left = hotspot.left + '%';
    box.style.top = hotspot.top + '%';
    box.style.width = hotspot.width + '%';
    box.style.height = hotspot.height + '%';
    wrap.appendChild(box);
    return box;
  }

  function hitTest(imgEl, evt, hotspot) {
    const rect = imgEl.getBoundingClientRect();
    const x = ((evt.clientX - rect.left) / rect.width) * 100;
    const y = ((evt.clientY - rect.top) / rect.height) * 100;
    return pointInHotspot({ x: x, y: y }, hotspot);
  }

  /**
   * Whole-sentence shadowing (Q22 / Q23). These stay off the Q18 segment UI
   * even when the sentence is a start/end window at 0.75×.
   */
  var WHOLE_SENTENCE_SHADOW_RATES = {
    sentence_shadowing_125: 1.25,
    sentence_shadowing_075: 0.75,
  };

  function wholeSentenceShadowRate(objective) {
    if (!objective || !Object.prototype.hasOwnProperty.call(WHOLE_SENTENCE_SHADOW_RATES, objective)) {
      return null;
    }
    return WHOLE_SENTENCE_SHADOW_RATES[objective];
  }

  /**
   * Q4 word_shadowing_025 and Q7 tone_shadowing_05 are not Q18 segment
   * chrome, even at 0.75× with a clip window. Both use mountQ4WordShadow.
   * Q7 passes qNumber Q7 so the relay filename is not a Q4 name. Rate stays
   * the quiz JSON value for both. Whole-sentence shadowing keeps the
   * ephemeral recorder.
   */
  function isChunkEphemeralShadow(objective) {
    return objective === 'word_shadowing_025' || objective === 'tone_shadowing_05';
  }

  /**
   * Q8 passage whole listening. One 「播放」 restarts at 0s and plays the
   * whole file at 2.0×. No native controls, no speed picker, no ✓/✗.
   * 「繼續」 is on the slide immediately and passes. A slide rate of 2 is
   * the fixed rate; any other or missing rate is still 2.0.
   */
  function isWholeSentenceListening(quiz) {
    return !!(quiz && quiz.objective === 'whole_sentence_listening');
  }

  function wholeSentenceListenRate(audioOpts) {
    if (audioOpts && Number(audioOpts.rate) === 2) return 2;
    return 2;
  }

  /**
   * Audio ✓/✗.
   * Other objectives still treat an omitted self_check as on (`!== false`).
   * Q4/Q7 never evaluate that default: the field is ignored when it is
   * omitted, false, or true, so they cannot show correct / wrong.
   */
  function showsAudioSelfCheck(quiz, slide) {
    if (isChunkEphemeralShadow(quiz && quiz.objective)) return false;
    return slide.self_check !== false;
  }

  /**
   * Q9 opening only. Later youglish slides keep 「下一題」.
   * Q6 opening is audioListenAdvanceLabel, not this predicate.
   */
  function youglishOpeningContinue(quiz, slide, type, idx) {
    return !!(
      quiz &&
      quiz.objective === 'youglish_listen' &&
      idx === 0 &&
      type === 'audio_listen' &&
      slide &&
      slide.self_check === false
    );
  }

  var Q6_PLAY_LABEL = '播放';
  var Q6_REPLAY_LABEL = '重播';
  var Q6_REMEMBER_LABEL = '已記住讀音';
  var Q6_PIECE_WRONG = '唔啱';
  var Q6_PIECE_DONE = '啱';
  var Q6_NEXT_LABEL = '下一題';
  var Q6_NEXT_DELAY_MS = 800;

  /**
   * Q6 opening, and Q56 slide 1 which reuses that listen page.
   * No recorder and no ✓/✗. slide.button is ignored.
   */
  function isQ6OpeningListen(quiz, slide, type, idx) {
    return !!(
      quiz &&
      (quiz.objective === 'pronunciation_sounding_select' ||
        quiz.objective === LISTEN_SOUNDING_PIECES_OBJECTIVE) &&
      idx === 0 &&
      type === 'audio_listen' &&
      slide &&
      slide.self_check === false
    );
  }

  /**
   * Advance label when an audio slide has no ✓/✗ bar.
   * Q6 opening only: pronunciation_sounding_select, idx 0, audio_listen,
   * self_check === false → 「已記住讀音」. That button stays hidden until
   * the play control has started the chunk, then sits beside 「重播」.
   * slide.button is ignored.
   * Q9 opening stays 「繼續」. Every other case stays 「下一題」.
   */
  function audioListenAdvanceLabel(quiz, slide, type, idx) {
    if (isQ6OpeningListen(quiz, slide, type, idx)) return Q6_REMEMBER_LABEL;
    // Q42 opening only. It still ignores slide.button and stays 「記住咗」.
    if (
      quiz &&
      quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE &&
      idx === 0 &&
      type === 'audio_listen' &&
      slide &&
      slide.self_check === false
    ) {
      return SOUNDING_MNEMONIC_REMEMBER_LABEL;
    }
    return youglishOpeningContinue(quiz, slide, type, idx) ? '繼續' : '下一題';
  }

  /**
   * Q18 segment chrome (hidden scrubber, 「重播」, forced 0.75×).
   * Passage quizzes keep the old rule, including `rate === 0.75 && hasClip`.
   * Q20–Q24 never enter that branch. Q4/Q7 do not either.
   */
  function isSegmentShadow(quiz, type, audioOpts) {
    audioOpts = audioOpts || {};
    var objective = quiz && quiz.objective;
    if (wholeSentenceShadowRate(objective) != null) return false;
    if (isChunkEphemeralShadow(objective)) return false;
    if (
      objective === 'sentence_listen_to_l1' ||
      objective === 'sentence_l1_palace_multi_tap' ||
      objective === 'sentence_discourse_mcq'
    ) {
      return false;
    }
    var hasClip = audioOpts.start_sec != null || audioOpts.end_sec != null;
    return (
      objective === 'sentence_segment_shadowing' ||
      type === 'audio_segment_shadow' ||
      (Number(audioOpts.rate) === 0.75 && hasClip)
    );
  }

  /**
   * Playback plan for an audio slide.
   * Q22/Q23: fixed whole-sentence rate, ephemeral recorder, no self-check score.
   * Q4/Q7: mountQ4WordShadow. Rate is the quiz JSON rate (not a fixed override).
   * Absent start_sec / end_sec are left unset so playback is the whole file.
   * The recording plan is `{ enabled, persist: false, score: false }` — the
   * Blob stays in the slide closure and is never written to progress, timing,
   * or sync snapshots.
   */
  function shadowSlidePlan(quiz, type, audioOpts) {
    var objective = quiz && quiz.objective;
    var fixed = wholeSentenceShadowRate(objective);
    if (fixed != null) {
      return {
        segmentShadow: false,
        rate: fixed,
        rateOptions: null,
        record: { enabled: true, persist: false, score: false },
        selfCheck: false,
      };
    }
    if (isChunkEphemeralShadow(objective)) {
      return {
        segmentShadow: false,
        rate: audioOpts && audioOpts.rate,
        rateOptions: null,
        record: { enabled: true, persist: false, score: false },
        selfCheck: false,
      };
    }
    var segment = isSegmentShadow(quiz, type, audioOpts || {});
    return {
      segmentShadow: segment,
      rate: segment ? 0.75 : audioOpts && audioOpts.rate,
      rateOptions: segment ? null : audioOpts && audioOpts.rate_options,
      record: { enabled: false, persist: false, score: false },
      selfCheck: true,
    };
  }

  function resolveAudio(slide) {
    slide = slide || {};
    var audioSrc = slide.audio;
    var audioOpts = {
      start_sec: slide.start_sec,
      end_sec: slide.end_sec,
      rate: slide.rate,
      rate_options: slide.rate_options,
    };
    if (audioSrc && typeof audioSrc === 'object') {
      audioOpts = {
        start_sec: audioSrc.start_sec != null ? audioSrc.start_sec : audioOpts.start_sec,
        end_sec: audioSrc.end_sec != null ? audioSrc.end_sec : audioOpts.end_sec,
        rate: audioSrc.rate != null ? audioSrc.rate : audioOpts.rate,
        rate_options: audioOpts.rate_options,
      };
      audioSrc = audioSrc.url || audioSrc.src || '';
    }
    return { src: audioSrc || '', opts: audioOpts };
  }

  function pointInHotspot(point, hotspot) {
    if (!point || !hotspot) return false;
    var points = hotspotPolygonPoints(hotspot);
    if (points) return pointInPolygon(point, points);
    return (
      point.x >= hotspot.left &&
      point.x <= hotspot.left + hotspot.width &&
      point.y >= hotspot.top &&
      point.y <= hotspot.top + hotspot.height
    );
  }

  /** Flat `{left,top,width,height}` or sequence-style `{ hotspot: {...} }`. */
  function hotspotRect(item) {
    if (!item || typeof item !== 'object') return null;
    var hs = item.hotspot && typeof item.hotspot === 'object' ? item.hotspot : item;
    var left = Number(hs.left);
    var top = Number(hs.top);
    var width = Number(hs.width);
    var height = Number(hs.height);
    if (![left, top, width, height].every(function (n) { return Number.isFinite(n); })) return null;
    if (width <= 0 || height <= 0) return null;
    return { left: left, top: top, width: width, height: height };
  }

  /**
   * Q21 targets. Accepts `hotspots`, `targets`, or sequence-shaped `sequence`.
   * A lone `hotspot` counts as a one-item set. Invalid rects are dropped.
   * Empty / all-invalid → `{ ok: false, reason: 'missing_hotspots' }`.
   */
  function multiTapTargets(slide) {
    var list = slide && (slide.hotspots || slide.targets || slide.sequence);
    if (!Array.isArray(list) || !list.length) {
      if (slide && slide.hotspot) {
        list = [{ hotspot: slide.hotspot, id: slide.id, label: slide.label || slide.text || '' }];
      } else {
        return { ok: false, reason: 'missing_hotspots', targets: [] };
      }
    }
    var targets = [];
    var seen = new Set();
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var rect = hotspotRect(item);
      if (!rect) continue;
      var id = item && item.id != null && item.id !== '' ? String(item.id) : String(i);
      if (seen.has(id)) continue;
      seen.add(id);
      var label = '';
      if (item && (item.label || item.text)) label = String(item.label || item.text);
      targets.push({ id: id, label: label, hotspot: rect });
    }
    if (!targets.length) return { ok: false, reason: 'missing_hotspots', targets: [] };
    // correct_ids is the set to collect. Extra hotspots on the same palace
    // stay on the image and grade as misses. Absent correct_ids keeps every
    // valid hotspot (fixtures and older slides).
    if (slide && Array.isArray(slide.correct_ids)) {
      var wanted = new Set(slide.correct_ids.map(function (id) { return String(id); }));
      if (!wanted.size) return { ok: false, reason: 'missing_hotspots', targets: [] };
      targets = targets.filter(function (t) { return wanted.has(t.id); });
      if (targets.length !== wanted.size) {
        return { ok: false, reason: 'missing_hotspots', targets: [] };
      }
    }
    return { ok: true, reason: '', targets: targets };
  }

  function multiTapImage(slide, quiz, context) {
    context = context || {};
    var image = slide && (slide.image || slide.palace_image_url);
    if (!image && quiz) image = quiz.palace_image_url || quiz.image;
    if (!image) image = context.palaceImageUrl || '';
    return image ? String(image) : '';
  }

  /**
   * Order-independent collect-all. Overlaps prefer a hotspot not yet collected.
   * @returns {{ kind: 'hit'|'repeat'|'miss', id?: string, label?: string, done: boolean }}
   */
  function gradeMultiTap(targets, collectedIds, point) {
    var collected = new Set((collectedIds || []).map(function (id) { return String(id); }));
    var hit = null;
    var repeat = null;
    var list = targets || [];
    for (var i = 0; i < list.length; i++) {
      var target = list[i];
      if (!pointInHotspot(point, target.hotspot)) continue;
      if (collected.has(target.id)) {
        if (!repeat) repeat = target;
      } else if (!hit) {
        hit = target;
      }
    }
    if (hit) {
      return {
        kind: 'hit',
        id: hit.id,
        label: hit.label,
        done: collected.size + 1 >= list.length,
      };
    }
    if (repeat) return { kind: 'repeat', id: repeat.id, label: repeat.label, done: false };
    return { kind: 'miss', done: false };
  }

  /**
   * Q27 group_audio. An item is correct only when its current box id equals
   * item.correct_box. `accepts` is not consulted. Unplaced items are not correct.
   * @returns {{ placedIds: string[], correctIds: string[], misplacedIds: string[], unplacedIds: string[], allPlaced: boolean, ok: boolean }}
   */
  function gradeGroupAudio(items, placement) {
    var list = Array.isArray(items) ? items : [];
    var map = placement && typeof placement === 'object' ? placement : {};
    var placedIds = [];
    var correctIds = [];
    var misplacedIds = [];
    var unplacedIds = [];
    list.forEach(function (item) {
      if (!item || item.id == null || item.id === '') return;
      var id = String(item.id);
      var box = Object.prototype.hasOwnProperty.call(map, id) ? map[id] : null;
      if (box == null || box === '') {
        unplacedIds.push(id);
        return;
      }
      placedIds.push(id);
      var want = item.correct_box == null ? '' : String(item.correct_box);
      if (String(box) === want) correctIds.push(id);
      else misplacedIds.push(id);
    });
    var counted = unplacedIds.length + placedIds.length;
    return {
      placedIds: placedIds,
      correctIds: correctIds,
      misplacedIds: misplacedIds,
      unplacedIds: unplacedIds,
      allPlaced: counted > 0 && unplacedIds.length === 0,
      ok: counted > 0 && unplacedIds.length === 0 && misplacedIds.length === 0,
    };
  }

  /** on_wrong return_only_misplaced: correct boxes stay, misplaced keys become null. */
  function placementAfterReturnMisplaced(placement, grade) {
    var next = {};
    var src = placement && typeof placement === 'object' ? placement : {};
    Object.keys(src).forEach(function (id) {
      next[id] = src[id];
    });
    var misplaced = grade && grade.misplacedIds ? grade.misplacedIds : [];
    misplaced.forEach(function (id) {
      next[id] = null;
    });
    return next;
  }

  /** Q20: keep the sentence audio on the same slide as the L1 choices. */
  function listenToL1Slides(quiz) {
    var raw = quiz.slides || [];
    var audioSlide = null;
    var select = null;
    for (var i = 0; i < raw.length; i++) {
      var s = raw[i];
      if (!s) continue;
      if (
        !audioSlide &&
        (s.type === 'audio_listen' || s.type === 'audio_shadow' || s.type === 'audio_chunk' || s.type === 'audio_check')
      ) {
        audioSlide = s;
      }
      if (!select && s.type === 'select_text') select = s;
    }
    if (!select && audioSlide && (audioSlide.correct != null || audioSlide.distractors)) {
      select = audioSlide;
    }
    if (!select) return raw;
    var audio = audioSlide && audioSlide !== select ? audioSlide.audio : (select.audio || (audioSlide && audioSlide.audio));
    var start = null;
    var end = null;
    var rate = null;
    if (audioSlide) {
      if (audioSlide.start_sec != null) start = audioSlide.start_sec;
      if (audioSlide.end_sec != null) end = audioSlide.end_sec;
      if (audioSlide.rate != null) rate = audioSlide.rate;
    }
    if (select.start_sec != null && start == null) start = select.start_sec;
    if (select.end_sec != null && end == null) end = select.end_sec;
    if (select.rate != null && rate == null) rate = select.rate;
    if (!audio && select.audio) audio = select.audio;
    return [{
      type: 'select_text',
      listen_l1: true,
      prompt: select.prompt || '',
      correct: select.correct,
      distractors: select.distractors || [],
      audio: audio || null,
      start_sec: start,
      end_sec: end,
      rate: rate,
      instruction: select.instruction || '請聆聽句子，然後揀啱嘅翻譯',
    }];
  }

  /**
   * order_text is correct when chosen indexes equal correct_order.
   * Indexes refer to slide.options, not the shuffled display.
   */
  /**
   * input_method: trim, then compare romaji case-insensitively.
   * correct is the same romaji as the prompt, not the official written form.
   * Empty or whitespace-only input fails. null / undefined count as empty.
   */
  function gradeInputMethod(input, correct) {
    var got = input == null ? '' : String(input).trim();
    if (!got) return false;
    var want = correct == null ? '' : String(correct).trim();
    return got.toLowerCase() === want.toLowerCase();
  }

  /**
   * sounding_to_writing: trim, then compare the official Name exactly.
   * Case is not folded. These answers are Japanese writing, not romaji.
   * Empty or whitespace-only input fails. null / undefined count as empty.
   */
  function gradeSoundingToWriting(input, correct) {
    var got = input == null ? '' : String(input).trim();
    if (!got) return false;
    var want = correct == null ? '' : String(correct).trim();
    return got === want;
  }

  /**
   * Highlight grading is exact string equality with the official Name.
   * Too many or too few characters fail. Offsets are not an answer.
   * Empty text fails. Nothing is trimmed or case-folded.
   */
  function gradeHighlightSelection(selectedText, expectedText) {
    if (typeof selectedText !== 'string' || typeof expectedText !== 'string') return false;
    if (!expectedText) return false;
    return selectedText === expectedText;
  }

  /** Official Name for a highlight slide. exact_string_equals_name uses chunk.text. */
  function highlightExpectedText(quiz, slide) {
    var answer = slide && slide.answer && typeof slide.answer === 'object' ? slide.answer : {};
    var fromChunk = quiz && quiz.chunk && quiz.chunk.text != null ? String(quiz.chunk.text) : '';
    var fromAnswer = answer.expected_text != null ? String(answer.expected_text) : '';
    if (answer.match === 'exact_string_equals_name') return fromChunk || fromAnswer;
    return fromAnswer || fromChunk;
  }

  /**
   * One passage per time the highlight slide is shown. The caller keeps the
   * returned passage for retries; this function does not re-roll by itself.
   */
  function pickHighlightPassage(passages, randomFn) {
    var list = [];
    if (Array.isArray(passages)) {
      for (var i = 0; i < passages.length; i++) {
        if (passages[i] && passages[i].text != null) list.push(passages[i]);
      }
    }
    if (!list.length) return null;
    var rnd = typeof randomFn === 'function' ? randomFn() : Math.random();
    if (typeof rnd !== 'number' || !(rnd >= 0) || rnd >= 1) rnd = 0;
    var index = Math.floor(rnd * list.length);
    if (index < 0) index = 0;
    if (index >= list.length) index = list.length - 1;
    return list[index];
  }

  /** Passage 1 stores line breaks as the characters <br />. Show them as breaks. */
  function appendHighlightPassage(parent, text) {
    var src = text == null ? '' : String(text);
    var parts = src.split('<br />');
    for (var i = 0; i < parts.length; i++) {
      if (i > 0) parent.appendChild(document.createElement('br'));
      parent.appendChild(document.createTextNode(parts[i]));
    }
  }

  function nodeInside(root, node) {
    var current = node;
    while (current) {
      if (current === root) return true;
      current = current.parentNode;
    }
    return false;
  }

  /**
   * Highlighted substring inside the passage, or null when there is nothing
   * to grade (collapsed, empty, or entirely outside the passage).
   * The string comes from the selection range, not from character offsets.
   */
  function highlightSelectionText(passageEl) {
    if (!passageEl) return null;
    var sel = null;
    try {
      if (typeof document !== 'undefined' && document.getSelection) sel = document.getSelection();
      else if (global.getSelection) sel = global.getSelection();
    } catch (e) {
      sel = null;
    }
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    var range = null;
    try { range = sel.getRangeAt(0); } catch (e2) { range = null; }
    if (!range) return null;
    var startIn = nodeInside(passageEl, range.startContainer);
    var endIn = nodeInside(passageEl, range.endContainer);
    if (!startIn && !endIn) return null;
    var text = '';
    try { text = range.toString(); } catch (e3) { text = ''; }
    if (typeof text !== 'string' || text === '') return null;
    return text;
  }

  function gradeOrderText(correctOrder, chosenIndexes) {
    if (!Array.isArray(correctOrder) || !Array.isArray(chosenIndexes)) return false;
    if (correctOrder.length === 0 || correctOrder.length !== chosenIndexes.length) return false;
    for (var i = 0; i < correctOrder.length; i++) {
      if (Number(correctOrder[i]) !== Number(chosenIndexes[i])) return false;
    }
    return true;
  }

  /** A one-item (or empty) order_text slide is already complete. Do not show it. */
  function orderTextSlideShown(slide) {
    if (!slide || slide.type !== 'order_text') return true;
    return Array.isArray(slide.options) && slide.options.length > 1;
  }

  /**
   * Q33 pronunciation_contrast. Two classification slides in a fixed order.
   * Clip order is shuffled once per attempt and shared by both slides.
   * Clips must not share a sentence identity. Bin headings are not shuffled.
   */
  var CONTRAST_IDENTITY_FIELDS = ['passage_palace_url', 'sentence_name', 'youtube_video_id'];
  var CONTRAST_CLASSIFY_SLIDES = [
    {
      id: 'sound_count',
      bins: [
        { id: 'one_sound', label: '1個音' },
        { id: 'two_sounds', label: '2個音' },
      ],
    },
    {
      id: 'final_u',
      bins: [
        { id: 'final_u', label: '尾部有烏音' },
        { id: 'no_final_u', label: '無烏音' },
      ],
    },
  ];
  var CONTRAST_SUBMIT_LABEL = '提交';
  var CONTRAST_FAIL_MESSAGE = '分類不對';
  var CONTRAST_RIGHT_MARK = '啱';
  var CONTRAST_NEXT_MESSAGE = '答啱 到下一題！';
  var CONTRAST_DONE_MESSAGE = '答啱！';
  var CONTRAST_NEXT_DELAY_MS = 1000;

  function contrastSentencesDiffer(a, b) {
    var saw = false;
    for (var i = 0; i < CONTRAST_IDENTITY_FIELDS.length; i++) {
      var key = CONTRAST_IDENTITY_FIELDS[i];
      var left = a && a[key] != null ? String(a[key]) : '';
      var right = b && b[key] != null ? String(b[key]) : '';
      if (!left || !right) continue;
      saw = true;
      if (left === right) return false;
    }
    return saw;
  }

  function contrastClipUsable(clip) {
    if (!clip || clip.url == null || String(clip.url) === '') return false;
    for (var i = 0; i < CONTRAST_IDENTITY_FIELDS.length; i++) {
      var key = CONTRAST_IDENTITY_FIELDS[i];
      if (clip[key] == null || String(clip[key]) === '') return false;
    }
    return true;
  }

  function contrastPoolClips(quiz, readingType) {
    var pools = quiz && quiz.reading_type_pools;
    var pool = pools && pools[readingType];
    var clips = pool && Array.isArray(pool.clips) ? pool.clips : [];
    var out = [];
    for (var i = 0; i < clips.length; i++) {
      if (contrastClipUsable(clips[i])) out.push(clips[i]);
    }
    return out;
  }

  function contrastClassifySpec(quiz) {
    var spec = quiz && quiz.classification;
    var slides = spec && Array.isArray(spec.slides) && spec.slides.length
      ? spec.slides
      : CONTRAST_CLASSIFY_SLIDES;
    var out = [];
    for (var i = 0; i < slides.length; i++) {
      var slide = slides[i] || {};
      var bins = [];
      var sourceBins = Array.isArray(slide.bins) ? slide.bins : [];
      for (var b = 0; b < sourceBins.length; b++) {
        var bin = sourceBins[b] || {};
        if (bin.id == null || bin.label == null) continue;
        bins.push({ id: String(bin.id), label: String(bin.label) });
      }
      if (!bins.length) continue;
      out.push({ id: slide.id != null ? String(slide.id) : 'slide_' + i, bins: bins });
    }
    return out.length ? out : CONTRAST_CLASSIFY_SLIDES;
  }

  function contrastCorrectBin(quiz, readingType, slideId) {
    var spec = quiz && quiz.classification;
    var placements = spec && spec.placements;
    var row = placements && placements[readingType];
    if (!row || row[slideId] == null || row[slideId] === '') return '';
    return String(row[slideId]);
  }

  /**
   * Every clip must be placed, and every placement must be that clip's bin.
   * A missing placement fails. Order does not matter.
   */
  function gradeContrastClassification(placement, clips) {
    var list = clips || [];
    if (!list.length) return false;
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      var clip = list[i] || {};
      var key = String(clip.ordinal);
      if (seen[key]) return false;
      seen[key] = true;
      var got = placement ? placement[key] : null;
      if (got == null || got === '') return false;
      if (String(got) !== String(clip.correct_bin || '')) return false;
    }
    return true;
  }

  /**
   * Partial credit for a failed classification. A card counts only when it
   * is sitting in its own correct_bin. A bin counts only when every clip
   * that belongs there is in it and no other clip is. Unplaced cards,
   * wrong cards, incomplete bins, and bins that also hold a wrong card
   * are left out. This does not say where a wrong card should move.
   */
  function contrastPartialCredit(placement, clips) {
    var list = clips || [];
    var placed = placement || {};
    var cards = [];
    var bins = {};
    function binRow(id) {
      if (!bins[id]) bins[id] = { expected: 0, hit: 0, extra: 0 };
      return bins[id];
    }
    for (var i = 0; i < list.length; i++) {
      var clip = list[i] || {};
      var key = String(clip.ordinal);
      var want = clip.correct_bin == null || clip.correct_bin === '' ? '' : String(clip.correct_bin);
      var gotRaw = placed[key];
      var has = gotRaw != null && gotRaw !== '';
      var got = has ? String(gotRaw) : '';
      if (want && has && got === want) cards.push(key);
      if (want) {
        var row = binRow(want);
        row.expected++;
        if (has && got === want) row.hit++;
      }
      if (has && got !== want) binRow(got).extra++;
    }
    var complete = [];
    Object.keys(bins).forEach(function (id) {
      var row = bins[id];
      if (row.expected > 0 && row.hit === row.expected && row.extra === 0) complete.push(id);
    });
    return { cards: cards, bins: complete };
  }

  function pronunciationContrastSlides(quiz) {
    var types = [];
    var confirmed = quiz && quiz.confirmed_reading_types;
    if (Array.isArray(confirmed)) {
      for (var i = 0; i < confirmed.length; i++) {
        if (confirmed[i] != null && String(confirmed[i]) !== '') types.push(String(confirmed[i]));
      }
    }
    var orderedTypes = shuffle(types);
    var pools = [];
    for (var p = 0; p < orderedTypes.length; p++) {
      pools.push(shuffle(contrastPoolClips(quiz, orderedTypes[p])));
    }
    var chosen = [];
    function fits(clip) {
      for (var u = 0; u < chosen.length; u++) {
        if (!contrastSentencesDiffer(clip, chosen[u].clip)) return false;
      }
      return true;
    }
    function search(index) {
      if (index >= pools.length) return true;
      var pool = pools[index];
      for (var i = 0; i < pool.length; i++) {
        if (!fits(pool[i])) continue;
        chosen.push({ type: orderedTypes[index], clip: pool[i] });
        if (search(index + 1)) return true;
        chosen.pop();
      }
      return false;
    }
    search(0);
    var spec = contrastClassifySpec(quiz);
    var classify = quiz && quiz.classification;
    var submitLabel = classify && classify.submit_label
      ? String(classify.submit_label)
      : CONTRAST_SUBMIT_LABEL;
    var failMessage = classify && classify.fail_message
      ? String(classify.fail_message)
      : CONTRAST_FAIL_MESSAGE;
    var slides = [];
    for (var s = 0; s < spec.length; s++) {
      var players = [];
      for (var t = 0; t < chosen.length; t++) {
        var clip = chosen[t].clip;
        players.push({
          ordinal: t + 1,
          label: '讀音' + (t + 1),
          audio: String(clip.url),
          sha256: clip.sha256 != null ? String(clip.sha256) : '',
          rate: 0.25,
          replay: true,
          auto_start: false,
          show_name: false,
          show_subtitle: false,
          show_captions: false,
          reading_type: chosen[t].type,
          correct_bin: contrastCorrectBin(quiz, chosen[t].type, spec[s].id),
          clip: clip,
        });
      }
      slides.push({
        type: 'contrast_classify',
        slide_id: spec[s].id,
        bins: spec[s].bins,
        clips: players,
        scoring: true,
        submit_label: submitLabel,
        fail_message: failMessage,
        recording: false,
        check_recording: false,
        auto_advance_after_audio: false,
        shuffle_bins: false,
      });
    }
    return slides;
  }

  /**
   * Q37 mixed_sentence_to_yifa_classification. One classification slide.
   * Cards are the draft's mixed sentences, with 極く left in the text.
   * Bin order stays as written (left = passage-group 極其). Item order
   * shuffles unless shuffle_item_order is false. No audio and no mic.
   */
  function mixedSentenceClassifySlides(quiz) {
    var classify = quiz && quiz.classification;
    var specSlides = classify && Array.isArray(classify.slides) ? classify.slides : [];
    var submitLabel = classify && classify.submit_label
      ? String(classify.submit_label)
      : CONTRAST_SUBMIT_LABEL;
    var failMessage = classify && classify.fail_message
      ? String(classify.fail_message)
      : CONTRAST_FAIL_MESSAGE;
    var successMessage = classify && classify.success_message
      ? String(classify.success_message)
      : '';
    var shuffleItems = !classify || classify.shuffle_item_order !== false;
    var slides = [];
    for (var s = 0; s < specSlides.length; s++) {
      var slide = specSlides[s] || {};
      var bins = [];
      var sourceBins = Array.isArray(slide.bins) ? slide.bins : [];
      for (var b = 0; b < sourceBins.length; b++) {
        var bin = sourceBins[b] || {};
        if (bin.id == null || bin.label == null) continue;
        bins.push({ id: String(bin.id), label: String(bin.label) });
      }
      var sourceItems = Array.isArray(slide.items) ? slide.items : [];
      var items = [];
      for (var i = 0; i < sourceItems.length; i++) {
        var item = sourceItems[i] || {};
        var sentence = item.mixed_sentence != null ? String(item.mixed_sentence) : '';
        var correct = item.correct_bin != null ? String(item.correct_bin) : '';
        if (!sentence || !correct) continue;
        items.push({
          item_id: item.item_id != null ? String(item.item_id) : '',
          mixed_sentence: sentence,
          correct_bin: correct,
        });
      }
      if (shuffleItems) items = shuffle(items);
      if (!bins.length || !items.length) continue;
      var cards = [];
      for (var t = 0; t < items.length; t++) {
        cards.push({
          ordinal: t + 1,
          mixed_sentence: items[t].mixed_sentence,
          stimulus_type: 'jyut_jp_mixed_sentence',
          correct_bin: items[t].correct_bin,
          item_id: items[t].item_id,
        });
      }
      var instruction = slide.instruction != null && String(slide.instruction) !== ''
        ? String(slide.instruction)
        : (quiz && quiz.instruction != null && String(quiz.instruction) !== ''
          ? String(quiz.instruction)
          : MIXED_CLASSIFY_INSTRUCTION);
      slides.push({
        type: 'contrast_classify',
        slide_id: slide.id != null ? String(slide.id) : 'slide_' + s,
        instruction: instruction,
        bins: bins,
        clips: cards,
        scoring: true,
        submit_label: submitLabel,
        fail_message: failMessage,
        success_message: successMessage,
        recording: false,
        check_recording: false,
        auto_advance_after_audio: false,
        shuffle_bins: false,
      });
    }
    return slides;
  }

  /**
   * One Q33 player. Starts only from its own 播放 button, at 0.25×.
   * Clicking 播放 again restarts this clip. This function does not touch
   * any other audio element, and it does not advance the quiz.
   */
  function mountContrastPlayer(parent, src, ordinal) {
    var wrap = el('div', 'audio-wrap contrast-playback');
    var audio = document.createElement('audio');
    audio.controls = false;
    audio.preload = 'auto';
    audio.loop = false;
    audio.playsInline = true;
    try { audio.setAttribute('playsinline', ''); } catch (e0) { /* ignore */ }
    if (src) audio.src = src;
    function applyRate() {
      try { audio.playbackRate = 0.25; } catch (e1) { /* ignore */ }
    }
    applyRate();
    audio.addEventListener('loadedmetadata', applyRate);
    audio.addEventListener('play', applyRate);
    wrap.appendChild(audio);
    var label = el('p', 'contrast-label', '讀音' + ordinal);
    wrap.appendChild(label);
    var play = el('button', 'btn contrast-play', '播放');
    play.type = 'button';
    play.addEventListener('pointerdown', function (evt) {
      if (evt && evt.stopPropagation) evt.stopPropagation();
    });
    play.addEventListener('click', function (evt) {
      if (evt && evt.stopPropagation) evt.stopPropagation();
      applyRate();
      try { audio.currentTime = 0; } catch (e2) { /* ignore */ }
      var pending = null;
      try {
        pending = typeof audio.play === 'function' ? audio.play() : null;
      } catch (e3) {
        pending = null;
      }
      if (pending && typeof pending.catch === 'function') pending.catch(function () {});
    });
    wrap.appendChild(play);
    parent.appendChild(wrap);
    return audio;
  }

  /**
   * Q38 unlock state. Separate from SRS so one pass does not retire the
   * quiz. Keyed by quiz_id inside one test-site localStorage entry.
   */
  function palaceMemory() {
    if (!global.__q38PalaceMemory) {
      var mem = {};
      global.__q38PalaceMemory = {
        getItem: function (key) {
          return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null;
        },
        setItem: function (key, value) { mem[key] = String(value); },
        removeItem: function (key) { delete mem[key]; },
      };
    }
    return global.__q38PalaceMemory;
  }

  function palaceStorage() {
    try {
      var ls = global.localStorage;
      if (ls && typeof ls.getItem === 'function' && typeof ls.setItem === 'function') return ls;
    } catch (err) { /* private mode */ }
    return palaceMemory();
  }

  function readPalaceBag() {
    try {
      var raw = palaceStorage().getItem(PALACE_STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      return parsed;
    } catch (err) {
      return {};
    }
  }

  function writePalaceBag(bag) {
    try {
      palaceStorage().setItem(PALACE_STORAGE_KEY, JSON.stringify(bag));
    } catch (err) { /* quota or private mode */ }
  }

  function palaceRequired(quiz) {
    var n = Number(quiz && quiz.passes_required);
    if (!isFinite(n) || n < 1) return 3;
    return Math.floor(n);
  }

  function palaceBlankPasses(quiz) {
    var passes = {};
    (quiz && quiz.unlock_order || []).forEach(function (row) {
      if (row && row.tid) passes[String(row.tid)] = 0;
    });
    return passes;
  }

  function readPalaceState(quiz) {
    var bag = readPalaceBag();
    var saved = quiz && bag[quiz.quiz_id];
    var passes = palaceBlankPasses(quiz);
    var raw = saved && saved.passes && typeof saved.passes === 'object' ? saved.passes : {};
    var cap = palaceRequired(quiz);
    Object.keys(passes).forEach(function (tid) {
      var n = Number(raw[tid]);
      if (!isFinite(n) || n < 0) n = 0;
      n = Math.floor(n);
      if (n > cap) n = cap;
      passes[tid] = n;
    });
    return {
      passes: passes,
      layout_seed: quiz && quiz.layout_seed != null ? quiz.layout_seed : null,
    };
  }

  function writePalaceState(quiz, state) {
    if (!quiz || !quiz.quiz_id) return;
    var bag = readPalaceBag();
    bag[quiz.quiz_id] = {
      passes: state && state.passes ? state.passes : palaceBlankPasses(quiz),
      layout_seed: quiz.layout_seed != null ? quiz.layout_seed : null,
    };
    writePalaceBag(bag);
  }

  function palaceOwnShorts(quiz) {
    var seen = [];
    function add(text) {
      if (text == null || String(text) === '') return;
      var label = String(text);
      if (seen.indexOf(label) === -1) seen.push(label);
    }
    (quiz && quiz.unlock_order || []).forEach(function (row) {
      if (row) add(row.yifa_short);
    });
    (quiz && quiz.fixed_grid_layout || []).forEach(function (cell) {
      if (cell && cell.role === 'own_yifa') add(cell.yifa_short);
    });
    return seen;
  }

  /** Other chunks' 譯法 shorts. This chunk's shorts never enter the pool. */
  function palaceDistractorLabels(quiz) {
    var own = {};
    palaceOwnShorts(quiz).forEach(function (label) { own[label] = true; });
    var ownChunk = '';
    if (quiz && quiz.chunk) ownChunk = String(quiz.chunk.text || quiz.chunk.name || '');
    var labels = [];
    (quiz && quiz.distractor_pool || []).forEach(function (item) {
      var label = typeof item === 'string' ? item : (item && item.yifa_short);
      if (label == null || String(label) === '') return;
      label = String(label);
      if (own[label]) return;
      var chunk = item && item.chunk != null ? String(item.chunk) : '';
      if (chunk && ownChunk && chunk === ownChunk) return;
      labels.push(label);
    });
    return labels;
  }

  /**
   * Fill distractor seats. A long pool is drawn without replacement.
   * A short pool may repeat so every seat still has a label.
   */
  function samplePalaceDistractors(pool, count) {
    var labels = (pool || []).slice();
    var n = count | 0;
    if (n <= 0) return [];
    if (!labels.length) return [];
    var shuffled = shuffle(labels);
    if (shuffled.length >= n) return shuffled.slice(0, n);
    var out = shuffled.slice();
    while (out.length < n) {
      out.push(shuffled[Math.floor(Math.random() * shuffled.length)]);
    }
    return out;
  }

  function palaceCurrentRow(quiz, state) {
    var cap = palaceRequired(quiz);
    var order = quiz && quiz.unlock_order || [];
    for (var i = 0; i < order.length; i++) {
      var row = order[i];
      if (!row || !row.tid) continue;
      if ((state.passes[String(row.tid)] || 0) < cap) return row;
    }
    return null;
  }

  function palaceAllLocked(quiz, state) {
    var order = quiz && quiz.unlock_order || [];
    if (!order.length) return false;
    return palaceCurrentRow(quiz, state) == null;
  }

  function palacePathSteps(quiz, done) {
    var paths = Array.isArray(quiz && quiz.pass_paths) ? quiz.pass_paths : [];
    var fallback = [['s1', 'q36'], ['s1', 'q36', 'q37'], ['s1', 'q37']];
    var use = paths.length ? paths : fallback;
    var idx = done | 0;
    if (idx < 0) idx = 0;
    if (idx >= use.length) idx = use.length - 1;
    var row = use[idx] || fallback[Math.min(idx, fallback.length - 1)] || fallback[0];
    return row.map(function (step) { return String(step); });
  }

  /**
   * Q36 blank-v2 skipped a few 譯法 (empty page, q36_page_available false).
   * Those tids are not a broken draw: paths ①② leave Q36 out and continue.
   */
  function palaceQ36Available(quiz, tid) {
    var pack = quiz && quiz.embeds ? quiz.embeds[String(tid)] : null;
    var page = pack && pack.q36;
    if (!page || typeof page !== 'object') return false;
    if (page.q36_page_available === false) return false;
    return true;
  }

  function palaceEmbedSlide(quiz, tid, kind) {
    var pack = quiz && quiz.embeds ? quiz.embeds[tid] : null;
    if (!pack) return null;
    if (kind === 'q36') {
      if (!palaceQ36Available(quiz, tid)) return null;
      var page = pack.q36;
      var drawn = drawYueExamplePage(page);
      if (!drawn || drawn.correct.length + drawn.distractors.length !== 4) return null;
      return {
        type: 'yifa_yue_example',
        yifa_short: pack.yifa_short != null ? String(pack.yifa_short) : '',
        show_yifa_short: true,
        label: '譯法',
        instruction: YUE_EXAMPLE_PROMPT,
        correct: drawn.correct,
        distractors: drawn.distractors,
        draw_k: drawn.k,
        fail_message: YUE_EXAMPLE_FAIL_MESSAGE,
        tid: String(tid),
      };
    }
    if (kind === 'q37') {
      var page37 = pack.q37;
      var drawn37 = drawMixedPickPage(page37);
      if (!drawn37 || drawn37.correct.length + drawn37.distractors.length !== 4) return null;
      return {
        type: 'yifa_mixed_pick',
        yifa_short: '',
        show_yifa_short: false,
        label: '',
        instruction: MIXED_PICK_PROMPT,
        correct: drawn37.correct,
        distractors: drawn37.distractors,
        draw_k: drawn37.k,
        fail_message: MIXED_PICK_FAIL_MESSAGE,
        tid: String(tid),
      };
    }
    return null;
  }

  function palaceGridCells(quiz, state, review) {
    var cap = palaceRequired(quiz);
    var current = review ? null : palaceCurrentRow(quiz, state);
    var currentTid = current && current.tid ? String(current.tid) : '';
    var slots = (quiz.fixed_grid_layout || []).slice().sort(function (a, b) {
      return (a.cell_index | 0) - (b.cell_index | 0);
    });
    var distractorCount = 0;
    slots.forEach(function (slot) {
      if (slot && slot.role === 'distractor_slot') distractorCount++;
    });
    var labels = review ? [] : samplePalaceDistractors(palaceDistractorLabels(quiz), distractorCount);
    var drawn = 0;
    var cells = [];
    slots.forEach(function (slot) {
      if (!slot) return;
      var index = slot.cell_index | 0;
      if (slot.role === 'own_yifa') {
        var tid = slot.tid != null ? String(slot.tid) : '';
        var text = slot.yifa_short != null ? String(slot.yifa_short) : '';
        var passes = state.passes[tid] || 0;
        var locked = passes >= cap;
        if (review || locked) {
          cells.push({
            index: index,
            text: text,
            role: 'locked',
            pressable: false,
            colored: true,
            tid: tid,
          });
          return;
        }
        if (tid && tid === currentTid) {
          cells.push({
            index: index,
            text: text,
            role: 'current',
            pressable: true,
            colored: false,
            tid: tid,
          });
          return;
        }
        cells.push({
          index: index,
          text: '',
          role: 'reserved',
          pressable: false,
          colored: false,
          tid: tid,
        });
        return;
      }
      if (review) {
        cells.push({
          index: index,
          text: '',
          role: 'blank',
          pressable: false,
          colored: false,
          tid: '',
        });
        return;
      }
      var label = labels[drawn] != null ? String(labels[drawn]) : '';
      drawn++;
      cells.push({
        index: index,
        text: label,
        role: 'distractor',
        pressable: true,
        colored: false,
        tid: '',
      });
    });
    return cells;
  }

  function palaceS1Slide(quiz, cells, review) {
    var s1 = quiz && quiz.s1 ? quiz.s1 : {};
    var target = s1.target != null ? String(s1.target) : '';
    if (!target && quiz && quiz.chunk && quiz.chunk.text) target = String(quiz.chunk.text);
    var prompt = s1.prompt != null && String(s1.prompt) !== '' ? String(s1.prompt) : PALACE_PROMPT;
    var fail = s1.fail_message != null && String(s1.fail_message) !== ''
      ? String(s1.fail_message)
      : PALACE_FAIL_MESSAGE;
    var correctIndex = null;
    if (!review) {
      cells.forEach(function (cell) {
        if (cell && cell.role === 'current') correctIndex = cell.index;
      });
    }
    return {
      type: 'yifa_grid_palace',
      target: target,
      prompt: prompt,
      color: quiz && quiz.color != null && String(quiz.color) !== '' ? String(quiz.color) : PALACE_COLOR_DEFAULT,
      cols: quiz && quiz.grid && quiz.grid.cols ? quiz.grid.cols : 3,
      rows: quiz && quiz.grid && quiz.grid.rows ? quiz.grid.rows : 5,
      cells: cells,
      correct_index: correctIndex,
      review: !!review,
      fail_message: fail,
    };
  }

  /**
   * One visit. Unlock: the current 譯法's next pass path.
   * All locked: S1 shows only this chunk's colored cells, then one
   * random locked 譯法 as Q36 or Q37. Distractors are drawn once per S1.
   */
  function buildPalaceRun(quiz) {
    var state = readPalaceState(quiz);
    var review = palaceAllLocked(quiz, state);
    var cells = palaceGridCells(quiz, state, review);
    var s1 = palaceS1Slide(quiz, cells, review);
    var slides = [];
    var tid = '';
    if (review) {
      var order = quiz.unlock_order || [];
      var pick = order.length ? order[Math.floor(Math.random() * order.length)] : null;
      tid = pick && pick.tid ? String(pick.tid) : '';
      var kind = Math.random() < 0.5 ? 'q36' : 'q37';
      if (kind === 'q36' && tid && !palaceQ36Available(quiz, tid)) kind = 'q37';
      var embed = tid ? palaceEmbedSlide(quiz, tid, kind) : null;
      if (!embed && tid) {
        var other = kind === 'q36' ? 'q37' : 'q36';
        if (other === 'q36' && !palaceQ36Available(quiz, tid)) other = '';
        if (other) embed = palaceEmbedSlide(quiz, tid, other);
      }
      slides.push(s1);
      if (embed) slides.push(embed);
      return {
        slides: slides,
        mode: 'review',
        tid: tid,
        passNumber: null,
        commit: function () {},
      };
    }
    var row = palaceCurrentRow(quiz, state);
    tid = row && row.tid ? String(row.tid) : '';
    var done = state.passes[tid] || 0;
    palacePathSteps(quiz, done).forEach(function (step) {
      if (step === 's1') {
        slides.push(s1);
        return;
      }
      if (step === 'q36' && !palaceQ36Available(quiz, tid)) return;
      var next = palaceEmbedSlide(quiz, tid, step);
      if (next) slides.push(next);
    });
    if (!slides.length) slides.push(s1);
    return {
      slides: slides,
      mode: 'unlock',
      tid: tid,
      passNumber: done + 1,
      commit: function () { commitPalacePass(quiz, tid); },
    };
  }

  function commitPalacePass(quiz, tid) {
    if (!quiz || !tid) return;
    var state = readPalaceState(quiz);
    var cap = palaceRequired(quiz);
    var n = state.passes[tid] || 0;
    if (n < cap) state.passes[tid] = n + 1;
    writePalaceState(quiz, state);
  }

  function yifaGridPalaceSlides(quiz) {
    var run = buildPalaceRun(quiz);
    quiz._palaceCommit = run.commit;
    return run.slides;
  }

  /**
   * Q42 image choices. The published options keep chunk names for the draft.
   * Playback uses the image URL only. Count and order are not fixed: every
   * option is kept, and select_image shuffles when the slide is shown.
   */
  function soundingMnemonicImages(slide) {
    var options = slide && Array.isArray(slide.options) ? slide.options : [];
    var correct = slide && slide.correct != null ? String(slide.correct) : '';
    var distractors = [];
    options.forEach(function (opt) {
      if (!opt || typeof opt !== 'object') return;
      var url = opt.image || opt.url || '';
      if (!url) return;
      url = String(url);
      if (opt.correct === true) {
        correct = url;
        return;
      }
      if (correct && url === correct) return;
      if (distractors.indexOf(url) === -1) distractors.push(url);
    });
    return { correct: correct, distractors: distractors };
  }

  /**
   * Q42: listen, pick the combined image, tap this chunk's locus.
   * Slide 1 instruction stays the JSON string, including empty. The audio
   * renderer must not fill that empty string with 「請聆聽」.
   */
  function soundingToMnemonicSlides(quiz) {
    var raw = (quiz && quiz.slides) || [];
    var slides = [];
    raw.forEach(function (slide) {
      if (!slide || !slide.type) return;
      if (slide.type === 'audio_listen') {
        var rate = slide.rate != null ? Number(slide.rate) : 1;
        if (!Number.isFinite(rate)) rate = 1;
        slides.push({
          type: 'audio_listen',
          instruction: slide.instruction == null ? '' : String(slide.instruction),
          audio: slide.audio || '',
          rate: rate,
          self_check: false,
          show_sounding: false,
          show_chunk_text: false,
        });
        return;
      }
      if (slide.type === 'select_image') {
        var images = soundingMnemonicImages(slide);
        var pickInstruction = slide.instruction != null && String(slide.instruction) !== ''
          ? String(slide.instruction)
          : SOUNDING_MNEMONIC_PICK_INSTRUCTION;
        slides.push({
          type: 'select_image',
          instruction: pickInstruction,
          correct: images.correct,
          distractors: images.distractors,
        });
        return;
      }
      if (slide.type === 'tap') {
        var hotspot = slide.hotspot || (slide.locus && slide.locus.hotspot) || null;
        var tapInstruction = slide.instruction != null && String(slide.instruction) !== ''
          ? String(slide.instruction)
          : SOUNDING_MNEMONIC_TAP_INSTRUCTION;
        slides.push({
          type: 'tap',
          instruction: tapInstruction,
          image: slide.image || '',
          hotspot: hotspot,
        });
      }
    });
    return slides;
  }

  /**
   * Q43: palace preview, then bubbles. Writing order of bubbles is kept
   * here. The renderer shuffles when the slide says shuffle. The preview
   * hotspot is already drawn; the learner does not tap it.
   * excluded_joined_chunk is not a bubble.
   */
  function conceptBubbleSlides(quiz) {
    var raw = (quiz && quiz.slides) || [];
    var slides = [];
    raw.forEach(function (slide) {
      if (!slide || !slide.type) return;
      if (slide.type === 'palace_hotspot_preview') {
        var rawHs = slide.hotspot || (slide.locus && slide.locus.hotspot) || null;
        var previewHotspot = copyHotspot(rawHs);
        var previewHotspots = null;
        if (quiz && quiz.objective === COMBINED_SOUNDING_BUBBLES_OBJECTIVE) {
          previewHotspots = copySoundingHotspots(quiz, slide);
          if (!previewHotspot && previewHotspots.length) previewHotspot = previewHotspots[0];
        }
        var previewInstruction = CONCEPT_BUBBLES_PREVIEW_INSTRUCTION;
        if (slide.instruction_shown === false) previewInstruction = '';
        else if (slide.instruction != null && String(slide.instruction) !== '') previewInstruction = String(slide.instruction);
        var previewButton = slide.button != null && String(slide.button) !== ''
          ? String(slide.button)
          : (quiz && quiz.objective === COMBINED_MEANING_OBJECTIVE
            ? COMBINED_MEANING_REMEMBER_LABEL
            : (quiz && quiz.objective === COMBINED_SOUNDING_BUBBLES_OBJECTIVE
              ? COMBINED_SOUNDING_BUBBLES_REMEMBER_LABEL
              : CONCEPT_BUBBLES_PREVIEW_BUTTON));
        var previewSlide = {
          type: 'palace_hotspot_preview',
          instruction: previewInstruction,
          image: slide.image || '',
          hotspot: previewHotspot,
          button: previewButton,
          learner_taps_hotspot: false,
          show_chunk_text: false,
        };
        if (previewHotspots && previewHotspots.length) previewSlide.hotspots = previewHotspots;
        slides.push(previewSlide);
        return;
      }
      if (slide.type !== 'concept_bubbles') return;
      var bubbles = [];
      (slide.bubbles || []).forEach(function (bubble) {
        if (!bubble || bubble.text == null || String(bubble.text) === '') return;
        bubbles.push({
          id: bubble.id,
          text: String(bubble.text),
          correct: bubble.correct === true,
          role: bubble.role,
          source: bubble.source,
          source_chunk: bubble.source_chunk,
          source_chunk_id: bubble.source_chunk_id,
        });
      });
      var interaction = slide.interaction || {};
      var instruction = slide.instruction != null && String(slide.instruction) !== ''
        ? String(slide.instruction)
        : (quiz.instruction != null && String(quiz.instruction) !== ''
          ? String(quiz.instruction)
          : CONCEPT_BUBBLES_INSTRUCTION);
      slides.push({
        type: 'concept_bubbles',
        instruction: instruction,
        shuffle: slide.shuffle !== false,
        bubbles: bubbles,
        wrong_message: interaction.wrong_message || CONCEPT_BUBBLES_FAIL_MESSAGE,
        submit_button: false,
      });
    });
    return slides;
  }

  /**
   * Q55 draw. Correct bubbles are 極く's two sounding short descriptions.
   * Each visit randomly chooses 2 or 3 other chunks from the same
   * passage, including 奥に, then shows every short description of each
   * drawn chunk. The sample is not frozen in the quiz file.
   */
  function sampleCombinedSoundingBubbles(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var raw = (quiz && quiz.slides) || [];
    var slide = null;
    raw.forEach(function (item) {
      if (item && item.type === "concept_bubbles" && Array.isArray(item.correct_bubbles)) slide = item;
    });
    slide = slide || {};
    var correct = [];
    (slide.correct_bubbles || []).forEach(function (bubble) {
      if (!bubble || bubble.text == null || String(bubble.text) === '') return;
      correct.push({
        id: bubble.id,
        text: String(bubble.text),
        correct: true,
        role: bubble.role || 'correct_sounding_short',
        source: bubble.source,
        source_chunk: bubble.source_chunk,
        source_chunk_id: bubble.source_chunk_id,
      });
    });
    var eligible = [];
    (slide.distractor_pool || []).forEach(function (chunkRow) {
      if (!chunkRow) return;
      var name = chunkRow.chunk != null ? String(chunkRow.chunk) : '';
      var targetChunk = quiz && quiz.chunk && quiz.chunk.text ? String(quiz.chunk.text) : '極く';
      if (name === targetChunk) return;
      var pieces = [];
      (Array.isArray(chunkRow.pieces) ? chunkRow.pieces : []).forEach(function (piece) {
        if (!piece || piece.text == null || String(piece.text) === '') return;
        pieces.push({
          id: piece.id,
          text: String(piece.text),
          correct: false,
          role: 'distractor',
          source_chunk: name,
          source_chunk_id: chunkRow.chunk_id,
        });
      });
      if (!pieces.length) return;
      eligible.push({
        id: chunkRow.id != null ? String(chunkRow.id) : name,
        chunk: name,
        pieces: pieces,
      });
    });
    var counts = [2, 3];
    if (Array.isArray(slide.distractor_chunk_count) && slide.distractor_chunk_count.length) {
      var parsed = [];
      slide.distractor_chunk_count.forEach(function (n) {
        var value = Number(n);
        if (value > 0) parsed.push(value);
      });
      if (parsed.length) counts = parsed;
    }
    var extraCount = counts[Math.floor(rand() * counts.length)];
    if (extraCount > eligible.length) extraCount = eligible.length;
    var shuffled = soundingMeaningShuffle(eligible, rand);
    var picked = shuffled.slice(0, extraCount);
    var bubbles = correct.slice();
    picked.forEach(function (row) {
      bubbles = bubbles.concat(row.pieces);
    });
    return {
      extra_count: extraCount,
      extra_chunks: picked.map(function (row) { return row.chunk; }),
      bubbles: bubbles,
    };
  }

  function combinedSoundingBubbleSlides(quiz, random) {
    var drawn = sampleCombinedSoundingBubbles(quiz, random);
    var raw = (quiz && quiz.slides) || [];
    var copySlides = raw.map(function (slide) {
      if (!slide || slide.type !== 'concept_bubbles') return slide;
      var next = {};
      Object.keys(slide).forEach(function (key) { next[key] = slide[key]; });
      next.bubbles = drawn.bubbles;
      if (next.instruction == null || String(next.instruction) === '') {
        next.instruction = COMBINED_SOUNDING_BUBBLES_INSTRUCTION;
      }
      return next;
    });
    var copy = {};
    Object.keys(quiz || {}).forEach(function (key) { copy[key] = quiz[key]; });
    copy.slides = copySlides;
    return conceptBubbleSlides(copy);
  }

  /**
   * Rate after this many misses on the current sentence. 0 misses is the
   * opening 1.0×. The ladder stops at 0.25×.
   */
  function hearTapRateForMisses(misses) {
    var n = Number(misses);
    if (!isFinite(n) || n < 0) n = 0;
    n = Math.floor(n);
    if (n >= HEAR_TAP_RATES.length) n = HEAR_TAP_RATES.length - 1;
    return HEAR_TAP_RATES[n];
  }

  /**
   * Floating miss copy for the speed the next 「播放」 will use. The first miss
   * is 0.5×. Every later miss is 0.25×. There is no 0.75× step.
   */
  function hearTapMissNote(rate) {
    if (Number(rate) === 0.25) return HEAR_TAP_MISS_QUARTER;
    if (Number(rate) === 0.5) return HEAR_TAP_MISS_HALF;
    return '';
  }

  /**
   * Inclusive file-time window. valid_file_end is already target end plus
   * 0.5 seconds. Playback rate does not change these seconds.
   */
  function hearTapWindowHit(timeSec, startSec, endSec) {
    var t = Number(timeSec);
    var start = Number(startSec);
    var end = Number(endSec);
    if (!isFinite(t) || !isFinite(start) || !isFinite(end)) return false;
    return t >= start && t <= end;
  }

  /**
   * Draw `count` different bank items. random is Math.random unless a test
   * passes a function. The bank array is not reordered.
   */
  function drawHearTapItems(items, random, count) {
    var pool = [];
    (items || []).forEach(function (item) {
      if (item) pool.push(item);
    });
    var rand = typeof random === 'function' ? random : Math.random;
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      if (j < 0) j = 0;
      if (j > i) j = i;
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    var n = count == null ? HEAR_TAP_DRAW_COUNT : Number(count);
    if (!isFinite(n) || n < 0) n = 0;
    n = Math.floor(n);
    if (n > pool.length) n = pool.length;
    return pool.slice(0, n);
  }

  /**
   * Q44: two hear-and-tap slides drawn from the five-sentence bank.
   * The prompt writing is the quiz target_writing. The Japanese sentence
   * stays on the slide for the bank and is not rendered. A hit reveals
   * mixed_sentence, that item's 廣日混合句. The full Cantonese对照 is not copied.
   * 極く Q44 starts with one listen slide: chunk audio only, then the
   * two hear-and-tap sentences. Other Q44 quizzes stay at two slides.
   */
  function hearTapChunkAudio(quiz) {
    if (quiz && typeof quiz.chunk_audio === 'string' && quiz.chunk_audio.trim()) {
      return quiz.chunk_audio.trim();
    }
    return HEAR_TAP_CHUNK_AUDIO;
  }

  function hearTapSlides(quiz, random) {
    var bank = [];
    ((quiz && quiz.items) || []).forEach(function (item) {
      if (!item || item.sentence == null || String(item.sentence) === '') return;
      if (!item.file) return;
      bank.push(item);
    });
    var drawn = drawHearTapItems(bank, random, HEAR_TAP_DRAW_COUNT);
    var writing = quiz && quiz.target_writing ? String(quiz.target_writing) : HEAR_TAP_TARGET;
    var instruction = quiz && quiz.instruction ? String(quiz.instruction) : HEAR_TAP_INSTRUCTION;
    var slides = drawn.map(function (item) {
      return {
        type: 'hear_and_tap',
        instruction: instruction,
        target_writing: writing,
        sentence: String(item.sentence),
        mixed_sentence: item.mixed_sentence == null ? '' : String(item.mixed_sentence),
        audio: String(item.file),
        valid_file_start: Number(item.valid_file_start),
        valid_file_end: Number(item.valid_file_end),
        n: item.n,
      };
    });
    if (quiz && (quiz.quiz_id === HEAR_TAP_LISTEN_QUIZ_ID || (typeof quiz.chunk_audio === 'string' && quiz.chunk_audio.trim()))) {
      slides.unshift({
        type: 'hear_tap_listen',
        audio: hearTapChunkAudio(quiz),
        rate: 1,
      });
    }
    return slides;
  }

  /**
   * One sentence from the type 3 bank. random is Math.random unless a test
   * passes a function. The bank array is not reordered. A sentence needs
   * exactly six clips. The index is floor(random * length), so 0 is the
   * first sentence and a value just under 1 is the last.
   */
  function drawType3Sentence(sentences, random) {
    var pool = [];
    (sentences || []).forEach(function (row) {
      if (!row || !Array.isArray(row.clips) || row.clips.length !== 6) return;
      pool.push(row);
    });
    if (!pool.length) return null;
    var rand = typeof random === 'function' ? random : Math.random;
    var r = rand();
    if (typeof r !== 'number' || !(r >= 0) || r >= 1) r = 0;
    var index = Math.floor(r * pool.length);
    if (index < 0) index = 0;
    if (index >= pool.length) index = pool.length - 1;
    return pool[index];
  }

  function type3Writing(quiz) {
    if (quiz && typeof quiz.target_writing === 'string' && quiz.target_writing.trim()) {
      return quiz.target_writing.trim();
    }
    if (quiz && quiz.chunk && quiz.chunk.text) return String(quiz.chunk.text);
    return TYPE3_STEP_LABEL;
  }

  function type3Instruction(quiz) {
    if (quiz && typeof quiz.instruction === 'string' && quiz.instruction.trim()) {
      return quiz.instruction.trim();
    }
    return '邊段有「' + type3Writing(quiz) + '」？';
  }

  function type3Boxes(quiz) {
    var boxes = [];
    ((quiz && quiz.boxes) || []).forEach(function (raw) {
      if (!raw || raw.id == null || raw.id === '') return;
      boxes.push({
        id: String(raw.id),
        label: raw.label != null ? String(raw.label) : String(raw.id),
      });
    });
    if (boxes.length >= 2) return boxes;
    return [
      { id: TYPE3_BOX_HAS_ID, label: TYPE3_BOX_HAS },
      { id: TYPE3_BOX_NONE_ID, label: TYPE3_BOX_NONE },
    ];
  }

  /**
   * Q9 type 3. Exactly one type3_clip_choice slide. draw_count above 1 is
   * ignored: this trial draws one sentence. Items are audio paths and box
   * ids only. The Japanese utterance is not copied onto the slide. Tiles
   * shuffle once when the slide is built, unless shuffle_tiles is false.
   * A retry does not rebuild the slide, so the clip order stays. This is
   * not group_audio. Q27 keeps that shared pick-then-box slide.
   */
  function type3GroupAudioSlides(quiz, random) {
    var sentence = drawType3Sentence(quiz && quiz.sentences, random);
    if (!sentence) return [];
    var items = [];
    sentence.clips.forEach(function (clip) {
      if (!clip || clip.id == null || clip.id === '' || !clip.file) return;
      items.push({
        id: String(clip.id),
        audio: String(clip.file),
        correct_box: clip.correct_box == null ? '' : String(clip.correct_box),
      });
    });
    if (items.length !== 6) return [];
    return [{
      type: 'type3_clip_choice',
      instruction: type3Instruction(quiz),
      require_all_placed: !quiz || quiz.require_all_placed !== false,
      shuffle: !quiz || quiz.shuffle_tiles !== false,
      rate: quiz && quiz.rate != null ? quiz.rate : 1,
      boxes: type3Boxes(quiz),
      items: items,
    }];
  }

  function yifaLinkPair(item) {
    if (!item) return null;
    var id = item.id != null ? String(item.id) : '';
    var left = item.left != null ? String(item.left) : '';
    var right = item.right != null ? String(item.right) : '';
    if (!id || !left || !right) return null;
    return {
      id: id,
      chunk: item.chunk != null ? String(item.chunk) : '',
      chunk_id: item.chunk_id != null ? item.chunk_id : null,
      left: left,
      right: right,
      reason: item.reason != null ? String(item.reason) : '',
      required: item.required === true,
    };
  }

  /**
   * Q51 draw. group count is 2 or 3: required 極く plus 1 or 2 other
   * chunks. Required pairs stay in. The rest come from this quiz's own
   * pair list, which is one passage. Left and right orders are separate
   * shuffles.
   */
  function sampleYifaMeaningLink(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var required = [];
    var pool = [];
    var raw = quiz && Array.isArray(quiz.pairs) ? quiz.pairs : [];
    raw.forEach(function (item) {
      var pair = yifaLinkPair(item);
      if (!pair) return;
      if (pair.required) required.push(pair);
      else pool.push(pair);
    });
    var counts = [2, 3];
    if (quiz && Array.isArray(quiz.group_counts) && quiz.group_counts.length) {
      var parsed = [];
      quiz.group_counts.forEach(function (n) {
        var value = Number(n);
        if (value > 0) parsed.push(value);
      });
      if (parsed.length) counts = parsed;
    }
    var count = counts[Math.floor(rand() * counts.length)];
    var need = count - required.length;
    if (need < 0) need = 0;
    if (need > pool.length) need = pool.length;
    var drawn = soundingMeaningShuffle(pool, rand).slice(0, need);
    var chosen = required.concat(drawn);
    return {
      group_count: chosen.length,
      pairs: chosen,
      left: soundingMeaningShuffle(chosen, rand),
      right: soundingMeaningShuffle(chosen, rand),
    };
  }

  function yifaMeaningLinkSlides(quiz, random) {
    var drawn = sampleYifaMeaningLink(quiz, random);
    var submit = quiz && quiz.submit_label != null && String(quiz.submit_label) !== ''
      ? String(quiz.submit_label)
      : YIFA_LINK_SUBMIT_LABEL;
    var retry = quiz && quiz.retry_label != null && String(quiz.retry_label) !== ''
      ? String(quiz.retry_label)
      : YIFA_LINK_RETRY_LABEL;
    var next = quiz && quiz.next_label != null && String(quiz.next_label) !== ''
      ? String(quiz.next_label)
      : YIFA_LINK_NEXT_LABEL;
    return [{
      type: 'yifa_meaning_link',
      instruction: '',
      submit_label: submit,
      retry_label: retry,
      next_label: next,
      success_text: quiz && quiz.grading && quiz.grading.success_text != null && String(quiz.grading.success_text) !== ''
        ? String(quiz.grading.success_text)
        : YIFA_LINK_OK_MARK,
      left: drawn.left,
      right: drawn.right,
      pair_count: drawn.pairs.length,
    }];
  }

  function soundingSplitPiece(item, chunkRow) {
    if (!item) return null;
    var id = item.id != null ? String(item.id) : '';
    var left = item.left != null ? String(item.left) : '';
    var right = item.right != null ? String(item.right) : '';
    if (!id || !left || !right) return null;
    return {
      id: id,
      chunk: chunkRow && chunkRow.chunk != null ? String(chunkRow.chunk) : '',
      chunk_id: chunkRow && chunkRow.chunk_id != null ? chunkRow.chunk_id : null,
      chunk_key: chunkRow && chunkRow.id != null ? String(chunkRow.id) : '',
      left: left,
      right: right,
      required: !!(chunkRow && chunkRow.required === true),
    };
  }

  function soundingSplitChunksConflict(leftKey, rightKey) {
    return (leftKey === 'semai' && rightKey === 'misede') ||
      (leftKey === 'misede' && rightKey === 'semai') ||
      (leftKey === 'iika' && rightKey === 'janaizo') ||
      (leftKey === 'janaizo' && rightKey === 'iika') ||
      (leftKey === 'minna' && rightKey === 'janaizo') ||
      (leftKey === 'janaizo' && rightKey === 'minna') ||
      (leftKey === 'aruimi' && rightKey === 'taisetsuna') ||
      (leftKey === 'taisetsuna' && rightKey === 'aruimi') ||
      (leftKey === 'aruimi' && rightKey === 'demoarunda') ||
      (leftKey === 'demoarunda' && rightKey === 'aruimi') ||
      (leftKey === 'masaka' && rightKey === 'made') ||
      (leftKey === 'made' && rightKey === 'masaka') ||
      (leftKey === 'raibaruno' && rightKey === 'yobareteitanante') ||
      (leftKey === 'yobareteitanante' && rightKey === 'raibaruno') ||
      (leftKey === 'made' && rightKey === 'yobareteitanante') ||
      (leftKey === 'yobareteitanante' && rightKey === 'made');
  }

  /**
   * Q52 draw. Both 極く pieces always stay in. Then 1 or 2 extra chunks
   * from this quiz's own passage list. 奥に is never drawn. 狭い and 店で
   * are not drawn together. Every piece of a drawn chunk is included.
   * Left and right orders are separate shuffles.
   */
  function sampleSoundingSplitLink(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var required = [];
    var eligible = [];
    var raw = quiz && Array.isArray(quiz.chunks) ? quiz.chunks : [];
    raw.forEach(function (chunkRow) {
      if (!chunkRow) return;
      var pieces = [];
      (Array.isArray(chunkRow.pieces) ? chunkRow.pieces : []).forEach(function (item) {
        var piece = soundingSplitPiece(item, chunkRow);
        if (piece) pieces.push(piece);
      });
      if (!pieces.length) return;
      var key = chunkRow.id != null ? String(chunkRow.id) : '';
      var name = chunkRow.chunk != null ? String(chunkRow.chunk) : '';
      if (chunkRow.required === true) {
        required = required.concat(pieces);
        return;
      }
      if (chunkRow.never_draw === true) return;
      var neverDraw = quiz && quiz.sampling && Array.isArray(quiz.sampling.never_draw)
        ? quiz.sampling.never_draw
        : ['奥に', '極く'];
      if (neverDraw.indexOf(name) !== -1) return;
      if (name === '奥に' || key === 'okuni') return;
      eligible.push({
        id: key,
        chunk: name,
        pieces: pieces,
      });
    });
    var counts = [1, 2];
    if (quiz && Array.isArray(quiz.extra_chunk_counts) && quiz.extra_chunk_counts.length) {
      var parsed = [];
      quiz.extra_chunk_counts.forEach(function (n) {
        var value = Number(n);
        if (value > 0) parsed.push(value);
      });
      if (parsed.length) counts = parsed;
    }
    var extraCount = counts[Math.floor(rand() * counts.length)];
    var requiredKeys = {};
    raw.forEach(function (chunkRow) {
      if (chunkRow && chunkRow.required === true && chunkRow.id != null) {
        requiredKeys[String(chunkRow.id)] = true;
      }
    });
    var shuffled = soundingMeaningShuffle(eligible, rand);
    var picked = [];
    var pickedIds = {};
    shuffled.forEach(function (row) {
      if (picked.length >= extraCount) return;
      var blocked = picked.some(function (chosen) {
        return soundingSplitChunksConflict(chosen.id, row.id);
      }) || Object.keys(requiredKeys).some(function (key) {
        return soundingSplitChunksConflict(key, row.id);
      });
      if (blocked) return;
      picked.push(row);
      pickedIds[row.id] = true;
    });
    var chosen = required.slice();
    picked.forEach(function (row) {
      chosen = chosen.concat(row.pieces);
    });
    return {
      extra_count: extraCount,
      extra_chunks: picked.map(function (row) { return row.chunk; }),
      pairs: chosen,
      left: soundingMeaningShuffle(chosen, rand),
      right: soundingMeaningShuffle(chosen, rand),
    };
  }

  function soundingSplitLinkSlides(quiz, random) {
    var drawn = sampleSoundingSplitLink(quiz, random);
    var submit = quiz && quiz.submit_label != null && String(quiz.submit_label) !== ''
      ? String(quiz.submit_label)
      : SOUNDING_SPLIT_LINK_SUBMIT_LABEL;
    var instruction = quiz && quiz.instruction != null && String(quiz.instruction) !== ''
      ? String(quiz.instruction)
      : SOUNDING_SPLIT_LINK_INSTRUCTION;
    return [{
      type: 'sounding_split_link',
      instruction: instruction,
      submit_label: submit,
      left: drawn.left,
      right: drawn.right,
      pair_count: drawn.pairs.length,
      extra_chunks: drawn.extra_chunks,
    }];
  }

  function soundingSplitChoiceText(value) {
    if (value == null) return '';
    if (typeof value === 'object' && value.text != null) return String(value.text);
    return String(value);
  }

  function soundingSplitChoicePool(quiz) {
    var source = quiz && Array.isArray(quiz.distractor_pool) && quiz.distractor_pool.length
      ? quiz.distractor_pool
      : SOUNDING_SPLIT_CHOICE_POOL;
    var correct = quiz && quiz.correct != null && String(quiz.correct) !== ''
      ? String(quiz.correct)
      : SOUNDING_SPLIT_CHOICE_CORRECT;
    var pool = [];
    var seen = {};
    source.forEach(function (item) {
      var text = soundingSplitChoiceText(item);
      if (!text || text.indexOf('/') !== -1 || text.indexOf('／') !== -1) return;
      if (text === correct || text === SOUNDING_SPLIT_CHOICE_CORRECT && correct === SOUNDING_SPLIT_CHOICE_CORRECT) return;
      if (correct === SOUNDING_SPLIT_CHOICE_CORRECT && (text === '哥／拳' || text === '哥' || text === '拳')) return;
      if (correct === '蛇賣' && (text === '蛇／賣' || text === '蛇' || text === '賣')) return;
      if (seen[text]) return;
      seen[text] = true;
      pool.push(text);
    });
    return pool;
  }

  /**
   * Q53 draw. Correct is always 哥拳. Each visit draws 3 different
   * complete sounding strings from the other nine chunks, then shuffles
   * the four options. Slash forms and 極く's own other forms stay out.
   */
  function sampleSoundingSplitChoice(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var correct = quiz && quiz.correct != null && String(quiz.correct) !== ''
      ? String(quiz.correct)
      : SOUNDING_SPLIT_CHOICE_CORRECT;
    var pool = soundingSplitChoicePool(quiz);
    var count = SOUNDING_SPLIT_CHOICE_DISTRACTOR_COUNT;
    if (quiz && quiz.distractor_count != null && Number(quiz.distractor_count) > 0) {
      count = Number(quiz.distractor_count);
    }
    var drawn = soundingMeaningShuffle(pool, rand).slice(0, count);
    var options = soundingMeaningShuffle([correct].concat(drawn), rand);
    return {
      correct: correct,
      distractors: drawn,
      options: options,
    };
  }

  function soundingSplitChoiceSlides(quiz, random) {
    var drawn = sampleSoundingSplitChoice(quiz, random);
    var raw = (quiz && quiz.slides) || [];
    var first = raw[0] || {};
    var second = raw[1] || {};
    var description = first.text != null && String(first.text) !== ''
      ? String(first.text)
      : SOUNDING_SPLIT_CHOICE_DESCRIPTION;
    var remember = first.button != null && String(first.button) !== ''
      ? String(first.button)
      : SOUNDING_SPLIT_CHOICE_REMEMBER_LABEL;
    var instruction = second.instruction != null && String(second.instruction) !== ''
      ? String(second.instruction)
      : SOUNDING_SPLIT_CHOICE_INSTRUCTION;
    return [
      {
        type: 'sounding_object_description',
        instruction: '',
        text: description,
        button: remember,
      },
      {
        type: 'sounding_split_choice',
        instruction: instruction,
        correct: drawn.correct,
        options: drawn.options,
        distractors: drawn.distractors,
        fail_message: SOUNDING_SPLIT_CHOICE_FAIL_MESSAGE,
      },
    ];
  }

  function passageYifaSceneText(value) {
    if (value == null) return '';
    if (typeof value === 'object' && value.text != null) return String(value.text);
    return String(value);
  }

  function passageYifaScenePool(quiz) {
    var slide = quiz && Array.isArray(quiz.slides) ? quiz.slides[1] : null;
    var source = slide && Array.isArray(slide.distractor_pool) && slide.distractor_pool.length
      ? slide.distractor_pool
      : (quiz && Array.isArray(quiz.distractor_pool) && quiz.distractor_pool.length
        ? quiz.distractor_pool
        : PASSAGE_YIFA_SCENE_POOL);
    var pool = [];
    var seen = {};
    var correct = passageYifaSceneCorrect(quiz);
    source.forEach(function (item) {
      var text = passageYifaSceneText(item);
      if (!text) return;
      if (text === correct) return;
      if (item && typeof item === 'object' && item.chunk === '極く') return;
      if (seen[text]) return;
      seen[text] = true;
      pool.push(text);
    });
    return pool;
  }

  function passageYifaSceneCorrect(quiz) {
    var slide = quiz && Array.isArray(quiz.slides) ? quiz.slides[1] : null;
    if (slide && slide.correct_option && slide.correct_option.text) {
      return String(slide.correct_option.text);
    }
    if (quiz && quiz.correct != null && String(quiz.correct) !== '') return String(quiz.correct);
    return PASSAGE_YIFA_SCENE_CORRECT;
  }

  /**
   * Q58 draw. Correct is always 極く's Q51 short description. Each visit
   * draws 3 different shortened scene descriptions from the other nine
   * chunks, then shuffles the four options. 極く's own description stays out
   * of the distractor pool.
   */
  function samplePassageYifaScene(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var correct = passageYifaSceneCorrect(quiz);
    var pool = passageYifaScenePool(quiz);
    var count = PASSAGE_YIFA_SCENE_DISTRACTOR_COUNT;
    var slide = quiz && Array.isArray(quiz.slides) ? quiz.slides[1] : null;
    if (slide && slide.distractor_count != null && Number(slide.distractor_count) > 0) {
      count = Number(slide.distractor_count);
    } else if (quiz && quiz.distractor_count != null && Number(quiz.distractor_count) > 0) {
      count = Number(quiz.distractor_count);
    }
    var drawn = soundingMeaningShuffle(pool, rand).slice(0, count);
    var options = soundingMeaningShuffle([correct].concat(drawn), rand);
    return {
      correct: correct,
      distractors: drawn,
      options: options,
    };
  }

  function passageYifaSceneSlides(quiz, random) {
    var drawn = samplePassageYifaScene(quiz, random);
    var raw = (quiz && quiz.slides) || [];
    var first = raw[0] || {};
    var second = raw[1] || {};
    var yifa = first.shown_text != null && String(first.shown_text) !== ''
      ? String(first.shown_text)
      : (quiz && quiz.passage_yifa != null && String(quiz.passage_yifa) !== ''
        ? String(quiz.passage_yifa)
        : PASSAGE_YIFA_SCENE_YIFA);
    var remember = first.button != null && String(first.button) !== ''
      ? String(first.button)
      : PASSAGE_YIFA_SCENE_REMEMBER_LABEL;
    var instruction = second.instruction != null && String(second.instruction) !== ''
      ? String(second.instruction)
      : PASSAGE_YIFA_SCENE_INSTRUCTION;
    var submit = second.submit_label != null && String(second.submit_label) !== ''
      ? String(second.submit_label)
      : PASSAGE_YIFA_SCENE_SUBMIT_LABEL;
    var fail = second.feedback && second.feedback.wrong_message
      ? String(second.feedback.wrong_message)
      : PASSAGE_YIFA_SCENE_FAIL_MESSAGE;
    return [
      {
        type: 'passage_yifa_preview',
        instruction: '',
        text: yifa,
        button: remember,
      },
      {
        type: 'single_choice_scene',
        instruction: instruction,
        correct: drawn.correct,
        options: drawn.options,
        distractors: drawn.distractors,
        submit_label: submit,
        fail_message: fail,
      },
    ];
  }

  function soundingMnemonicSpeakSlides(quiz) {
    var chunk = quiz && quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
    var page = quiz && Array.isArray(quiz.pages) && quiz.pages[0] ? quiz.pages[0] : {};
    var rules = quiz && quiz.runtime_rules ? quiz.runtime_rules : {};
    var prompt = SOUNDING_SPEAK_PROMPT;
    if (quiz && quiz.prompt != null && String(quiz.prompt) !== '') prompt = String(quiz.prompt);
    else if (page.prompt != null && String(page.prompt) !== '') prompt = String(page.prompt);
    var audioUrl = SOUNDING_SPEAK_AUDIO_URL;
    if (chunk.audio_url != null && String(chunk.audio_url) !== '') audioUrl = String(chunk.audio_url);
    else if (quiz && quiz.chunk_audio_url != null && String(quiz.chunk_audio_url) !== '') {
      audioUrl = String(quiz.chunk_audio_url);
    }
    return [{
      type: 'sounding_mnemonic_prompt_and_record',
      prompt: prompt,
      instruction: page.instruction || rules.instruction || (quiz && quiz.instruction) || SOUNDING_SPEAK_INSTRUCTION,
      show_name: false,
      autoplay: false,
      play_audio_on_prompt: false,
      play_model_audio_before_recording: false,
      play_official_chunk_audio_after_recording: false,
      play_official_chunk_audio_on_pass: false,
      chunk_audio_url: audioUrl,
      recording: true,
      self_check: false,
      asr: false,
      scoring: false,
      check_recording: false,
    }];
  }

  /**
   * Whole-set grade. Incomplete sets are not graded. A link is correct
   * only when the left pair id meets the same pair id on the right.
   */
  function gradeYifaMeaningLinks(links, pairIds) {
    var ids = Array.isArray(pairIds) ? pairIds.map(function (id) { return String(id); }) : [];
    var map = links && typeof links === 'object' ? links : {};
    var wrongIds = [];
    var seenRight = {};
    var filled = 0;
    ids.forEach(function (id) {
      var rightId = map[id];
      if (rightId == null || rightId === '') return;
      filled += 1;
      var rightKey = String(rightId);
      if (seenRight[rightKey]) wrongIds.push(id);
      seenRight[rightKey] = true;
      if (rightKey !== id) wrongIds.push(id);
    });
    var complete = ids.length > 0 && filled === ids.length && Object.keys(map).length === ids.length;
    return {
      complete: complete,
      correct: complete && wrongIds.length === 0,
      wrongIds: wrongIds,
    };
  }

  function prepareSlides(quiz) {
    if (!quiz) return [];
    var slides;
    if (quiz.objective === 'mother_cloze_usage') slides = clozeSlides(quiz);
    else if (quiz.objective === 'sentence_listen_to_l1') slides = listenToL1Slides(quiz);
    else if (quiz.objective === 'pronunciation_contrast') slides = pronunciationContrastSlides(quiz);
    else if (quiz.objective === MIXED_CLASSIFY_OBJECTIVE) slides = mixedSentenceClassifySlides(quiz);
    else if (quiz.objective === 'yifa_to_spoken_target') slides = yifaToSpokenSlides(quiz);
    else if (quiz.objective === 'name_to_spoken_target') slides = nameToSpokenSlides(quiz);
    else if (quiz.objective === CLOZE_SPEAK_OBJECTIVE) slides = clozeSpeakSlides(quiz);
    else if (quiz.objective === MIXED_STEM_OBJECTIVE) slides = mixedStemToChunkMeaningSlides(quiz);
    else if (quiz.objective === SOUNDING_MEANING_OBJECTIVE) slides = soundingToMeaningSlides(quiz);
    else if (quiz.objective === OBJECT_DESCRIPTION_OBJECTIVE) slides = objectDescriptionToMeaningSlides(quiz);
    else if (quiz.objective === NATIVE_MEANING_OBJECTIVE) slides = nativeMeaningToMeaningObjectSlides(quiz);
    else if (quiz.objective === COMBINED_IMAGE_OBJECTIVE) slides = soundingMnemonicCombinedSlides(quiz);
    else if (quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE) slides = soundingToMnemonicSlides(quiz);
    else if (quiz.objective === CONCEPT_BUBBLES_OBJECTIVE || quiz.objective === COMBINED_MEANING_OBJECTIVE) slides = conceptBubbleSlides(quiz);
    else if (quiz.objective === COMBINED_SOUNDING_BUBBLES_OBJECTIVE) slides = combinedSoundingBubbleSlides(quiz);
    else if (quiz.objective === COMBINED_SOUNDING_OBJECT_OBJECTIVE) slides = combinedSoundingObjectSlides(quiz);
    else if (quiz.objective === PASSAGE_YIFA_SCENE_OBJECTIVE) slides = passageYifaSceneSlides(quiz);
    else if (quiz.objective === YIFA_LINK_OBJECTIVE) slides = yifaMeaningLinkSlides(quiz);
    else if (quiz.objective === SOUNDING_SPLIT_LINK_OBJECTIVE) slides = soundingSplitLinkSlides(quiz);
    else if (quiz.objective === SOUNDING_SPLIT_CHOICE_OBJECTIVE) slides = soundingSplitChoiceSlides(quiz);
    else if (quiz.objective === SOUNDING_SPEAK_OBJECTIVE) slides = soundingMnemonicSpeakSlides(quiz);
    else if (quiz.objective === HEAR_TAP_OBJECTIVE) slides = hearTapSlides(quiz);
    else if (quiz.objective === TYPE3_OBJECTIVE) slides = type3GroupAudioSlides(quiz);
    else if (isYueExampleQuiz(quiz)) slides = yifaToYueExampleSlides(quiz);
    else if (quiz.objective === MIXED_PICK_OBJECTIVE) slides = yifaToMixedPickSlides(quiz);
    else if (quiz.objective === PALACE_OBJECTIVE) slides = yifaGridPalaceSlides(quiz);
    else slides = quiz.slides || [];
    var shown = [];
    for (var i = 0; i < slides.length; i++) {
      if (orderTextSlideShown(slides[i])) shown.push(slides[i]);
    }
    return shown;
  }

  function makeAudio(src, opts) {
    opts = opts || {};
    const segmentShadow = !!opts.segment_shadow;
    // speaker: compact play control for group_audio tiles. Full-file URL at
    // opts.rate, no native scrubber and no speed picker. Default callers unchanged.
    const speaker = !!opts.speaker;
    // Q8: one 播放, no native scrubber, no speed picker. Other callers omit this.
    const wholeListen = !!opts.whole_listen;
    // Q4: custom play button only. The native demo bar stays off. Other callers omit this.
    const buttonOnly = !!opts.button_only;
    const buttonWrapClass = opts.button_wrap_class || 'q4-demo';
    const buttonRowClass = opts.button_row_class || 'q4-demo-row';
    const wrap = el('div', buttonOnly ? 'audio-wrap ' + buttonWrapClass : 'audio-wrap');
    const audio = document.createElement('audio');
    // Segment shadowing, Q8, and Q4: custom button only (no native scrub).
    audio.controls = !segmentShadow && !speaker && !wholeListen && !buttonOnly;
    audio.preload = 'auto';
    audio.src = src;
    if (speaker || buttonOnly) audio.setAttribute('aria-hidden', 'true');
    const fixedRate = segmentShadow ? 0.75 : opts.rate;
    if (fixedRate != null) audio.playbackRate = fixedRate;
    wrap.appendChild(audio);

    const btns = el('div', buttonOnly ? 'audio-btns ' + buttonRowClass : 'audio-btns');
    const play = el('button', speaker ? 'btn group-play' : 'btn', segmentShadow ? '重播' : (opts.play_label || '播放'));
    play.type = 'button';
    if (speaker) play.setAttribute('aria-label', '播放音檔');
    let clipListener = null;
    play.addEventListener('click', () => {
      if (clipListener) {
        audio.removeEventListener('timeupdate', clipListener);
        clipListener = null;
      }
      const start = wholeListen ? 0 : (opts.start_sec != null ? opts.start_sec : 0);
      if (wholeListen || opts.start_sec != null || segmentShadow) audio.currentTime = start;
      const useRate = segmentShadow ? 0.75 : opts.rate;
      if (useRate != null) audio.playbackRate = useRate;
      if (buttonOnly) {
        // The same button becomes 重播 after the first press, even if playback is blocked.
        if (opts.replay_label) play.textContent = opts.replay_label;
        if (typeof opts.onPlay === 'function') opts.onPlay();
        try {
          var playing = audio.play();
          if (playing && typeof playing.catch === 'function') playing.catch(function () {});
        } catch (ePlay) { /* the press still reveals recording */ }
      } else {
        audio.play();
      }
      if (!wholeListen && opts.end_sec != null) {
        clipListener = () => {
          if (audio.currentTime >= opts.end_sec) {
            audio.pause();
            if (clipListener) {
              audio.removeEventListener('timeupdate', clipListener);
              clipListener = null;
            }
          }
        };
        audio.addEventListener('timeupdate', clipListener);
      }
    });
    btns.appendChild(play);

    // No speed picker for Q18 (fixed 0.75×), Q8 (fixed 2.0×), or speaker tiles.
    if (!segmentShadow && !speaker && !wholeListen && opts.rate_options) {
      opts.rate_options.forEach((r) => {
        const b = el('button', 'btn btn-ghost', r + '×');
        b.type = 'button';
        b.addEventListener('click', () => {
          audio.playbackRate = r;
          if (opts.start_sec != null) audio.currentTime = opts.start_sec;
          audio.play();
        });
        btns.appendChild(b);
      });
    }
    if (buttonOnly && typeof opts.decorateRow === 'function') opts.decorateRow(btns);
    wrap.appendChild(btns);
    return wrap;
  }

  /**
   * Q6 slide 1. One play button. 「已記住讀音」 is absent until playback.
   * The play button starts as 「播放」. The press restarts the chunk at
   * slide.rate, that same button becomes 「重播」, and 「已記住讀音」
   * appears beside it on the same row. There is no recorder and no ✓/✗.
   */
  function mountQ6OpeningListen(parent, src, opts, onRemember) {
    var played = false;
    var remember = el('button', 'btn btn-primary q6-remember', Q6_REMEMBER_LABEL);
    remember.type = 'button';
    remember.hidden = true;
    remember.setAttribute('hidden', '');
    remember.addEventListener('click', function () {
      if (!played || remember.hidden) return;
      if (typeof onRemember === 'function') onRemember();
    });
    function showRemember() {
      played = true;
      remember.hidden = false;
      if (typeof remember.removeAttribute === 'function') remember.removeAttribute('hidden');
      else if (remember.attributes) delete remember.attributes.hidden;
    }
    parent.appendChild(makeAudio(src, {
      start_sec: 0,
      end_sec: opts && opts.end_sec,
      rate: opts && opts.rate,
      rate_options: null,
      button_only: true,
      button_wrap_class: 'q6-listen',
      button_row_class: 'q6-listen-row',
      play_label: Q6_PLAY_LABEL,
      replay_label: Q6_REPLAY_LABEL,
      decorateRow: function (row) {
        row.appendChild(remember);
      },
      onPlay: showRemember,
    }));
  }

  /**
   * Q44 極く opening. Same play-then-remember row as Q6, with no
   * instruction and no target writing. 「播放」 becomes 「重播」, and
   * 「我已經記住咗」 stays hidden until that first play.
   */
  function mountHearTapOpeningListen(parent, src, opts, onRemember) {
    var played = false;
    var remember = el('button', 'btn btn-primary q6-remember hear-tap-remember', HEAR_TAP_REMEMBER_LABEL);
    remember.type = 'button';
    remember.hidden = true;
    remember.setAttribute('hidden', '');
    remember.addEventListener('click', function () {
      if (!played || remember.hidden) return;
      if (typeof onRemember === 'function') onRemember();
    });
    function showRemember() {
      played = true;
      remember.hidden = false;
      if (typeof remember.removeAttribute === 'function') remember.removeAttribute('hidden');
      else if (remember.attributes) delete remember.attributes.hidden;
    }
    var wrap = makeAudio(src, {
      start_sec: 0,
      rate: opts && opts.rate != null ? opts.rate : 1,
      rate_options: null,
      button_only: true,
      button_wrap_class: 'q6-listen hear-tap-listen',
      button_row_class: 'q6-listen-row',
      play_label: HEAR_TAP_PLAY_LABEL,
      replay_label: HEAR_TAP_REPLAY_LABEL,
      decorateRow: function (row) {
        row.appendChild(remember);
      },
      onPlay: showRemember,
    });
    parent.appendChild(wrap);
    return wrap;
  }

  function selfCheckBar(onPass, onRetry) {
    const bar = el('div', 'self-check');
    const ok = el('button', 'btn btn-ok', '✓ 通過');
    const no = el('button', 'btn btn-no', '✗ 再試');
    ok.type = 'button';
    no.type = 'button';
    ok.addEventListener('click', onPass);
    no.addEventListener('click', onRetry);
    bar.appendChild(ok);
    bar.appendChild(no);
    return bar;
  }

  /**
   * @param {object} quiz
   * @param {HTMLElement} root
   * @param {{ onPass: Function, onFail?: Function, context?: object }} hooks
   */
  /**
   * Prefer audio/webm when the browser offers it. Otherwise let
   * MediaRecorder pick. The recorded mime, not this preference, decides
   * the extension on the Q34 relay filename.
   */
  function createAudioRecorder(stream) {
    var mime = '';
    if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported('audio/webm')) mime = 'audio/webm';
    return mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  }

  /**
   * In-session shadow take. The Blob and object URL never leave this closure:
   * nothing is written to progress, timing, or sync snapshots, and the take is
   * not scored.
   */
  function mountEphemeralRecorder(parent) {
    var rec = null;
    var chunks = [];
    var objectUrl = null;
    var stream = null;
    var disposed = false;
    var status = el('p', 'record-status', '錄音只留喺呢次練習，唔會儲存，亦唔會評分。');
    var btn = el('button', 'btn', '開始錄音');
    btn.type = 'button';
    var playback = el('div', 'record-playback');

    function revoke() {
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch (e) { /* already gone */ }
        objectUrl = null;
      }
    }

    function stopTracks() {
      if (!stream) return;
      try {
        stream.getTracks().forEach(function (track) { track.stop(); });
      } catch (e) { /* ignore */ }
      stream = null;
    }

    function unsupported(msg) {
      status.textContent = msg;
      btn.textContent = '開始錄音';
    }

    btn.addEventListener('click', function () {
      if (disposed) return;
      if (rec && rec.state === 'recording') {
        try { rec.stop(); } catch (e) { unsupported('停唔到錄音。可以照跟讀，然後完成。'); }
        return;
      }
      var devices = navigator.mediaDevices;
      if (!devices || typeof devices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
        unsupported('呢個瀏覽器未支援錄音。可以照跟讀，然後完成。');
        return;
      }
      devices.getUserMedia({ audio: true }).then(function (nextStream) {
        if (disposed) {
          try { nextStream.getTracks().forEach(function (track) { track.stop(); }); } catch (e) { /* ignore */ }
          return;
        }
        stopTracks();
        stream = nextStream;
        chunks = [];
        revoke();
        playback.innerHTML = '';
        rec = createAudioRecorder(nextStream);
        rec.ondataavailable = function (event) {
          if (event.data && event.data.size) chunks.push(event.data);
        };
        rec.onstop = function () {
          var mimeType = rec && rec.mimeType ? rec.mimeType : 'audio/webm';
          var take = chunks.slice();
          chunks = [];
          stopTracks();
          if (disposed) return;
          var blob = new Blob(take, { type: mimeType });
          revoke();
          objectUrl = URL.createObjectURL(blob);
          var audio = document.createElement('audio');
          audio.controls = true;
          audio.src = objectUrl;
          playback.appendChild(el('p', 'hint', '重聽自己'));
          playback.appendChild(audio);
          status.textContent = '可以重聽自己。錄音唔會儲存，亦唔會評分。';
          btn.textContent = '再錄一次';
        };
        rec.start();
        btn.textContent = '停止錄音';
        status.textContent = '錄音中…';
      }, function () {
        if (!disposed) unsupported('未開到咪。可以照跟讀，然後完成。');
      });
    });

    var box = el('div', 'record-box');
    box.appendChild(status);
    box.appendChild(btn);
    box.appendChild(playback);
    parent.appendChild(box);

    return function dispose() {
      disposed = true;
      chunks = [];
      if (rec && rec.state === 'recording') {
        rec.ondataavailable = null;
        var stopped = rec;
        rec = null;
        stopped.onstop = function () { stopTracks(); };
        try { stopped.stop(); } catch (e) { stopTracks(); }
      } else {
        stopTracks();
      }
      revoke();
      playback.innerHTML = '';
    };
  }

  /**
   * Q4 word_shadowing_025 and Q7 tone_shadowing_05. The question opens with
   * one demo play button. The first press plays at the slide rate and reveals
   * a red record button beside 重播. A finished take shows the learner's
   * player, 重新錄, and 提交 under that player. 提交 advances, and when that
   * player is showing a finished take it also hands that take to onSubmit.
   * A missing take still advances and passes null. opts.qNumber defaults to
   * Q4, so a Q4 take is still named Q4_. Q7 passes Q7. Whole-sentence
   * shadowing does not use this. Stop is the same button again (停止錄音).
   * There is no separate stop control and no auto-stop. A new take hides 提交
   * and the previous player only after recording has started, and that hidden
   * take is no longer the one 提交 sends. If the microphone cannot be used,
   * 提交 stays available and there is no take.
   */
  function mountQ4WordShadow(parent, src, opts, onSubmit) {
    var STATUS_IDLE = '錄音將會分析你嘅語言能力';
    var STATUS_REC = '錄音中…';
    var STATUS_DONE = '可以重聽自己。錄音將會分析你嘅語言能力';
    var STATUS_UNSUPPORTED = '呢個瀏覽器未支援錄音。可以照跟讀，然後完成。';
    var STATUS_NO_MIC = '未開到咪。可以照跟讀，然後完成。';
    var STATUS_NO_STOP = '停唔到錄音。可以照跟讀，然後完成。';
    var LABEL_RECORD = '開始錄音';
    var LABEL_STOP = '停止錄音';
    var LABEL_REDO = '重新錄';
    var rec = null;
    var chunks = [];
    var objectUrl = null;
    var stream = null;
    var disposed = false;
    var arming = false;
    var hasTake = false;
    var micBlocked = false;
    var submitted = false;
    var finishedTake = null;
    var targetWord = opts && opts.targetWord != null ? String(opts.targetWord) : '';
    var qNumber = opts && opts.qNumber ? String(opts.qNumber) : 'Q4';
    var status = el('p', 'record-status', STATUS_IDLE);
    var recordBtn = el('button', 'btn q4-record', LABEL_RECORD);
    recordBtn.type = 'button';
    recordBtn.hidden = true;
    var playback = el('div', 'record-playback');
    var recordBox = el('div', 'record-box q4-record-box');
    recordBox.hidden = true;
    var submit = el('button', 'btn btn-primary q4-submit', '提交');
    submit.type = 'button';
    submit.hidden = true;

    function revoke() {
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch (e) { /* already gone */ }
        objectUrl = null;
      }
    }

    function stopTracks() {
      if (!stream) return;
      try {
        stream.getTracks().forEach(function (track) { track.stop(); });
      } catch (e) { /* ignore */ }
      stream = null;
    }

    function showSubmit() {
      submit.hidden = false;
    }

    function hideSubmit() {
      submit.hidden = true;
    }

    function revealRecord() {
      recordBtn.hidden = false;
      recordBox.hidden = false;
    }

    function failMic(msg) {
      status.textContent = msg;
      micBlocked = true;
      recordBtn.hidden = false;
      recordBox.hidden = false;
      recordBtn.textContent = hasTake ? LABEL_REDO : LABEL_RECORD;
      showSubmit();
    }

    recordBtn.addEventListener('click', function () {
      if (disposed || arming) return;
      if (rec && rec.state === 'recording') {
        try { rec.stop(); } catch (e) { failMic(STATUS_NO_STOP); }
        return;
      }
      var devices = navigator.mediaDevices;
      if (!devices || typeof devices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
        failMic(STATUS_UNSUPPORTED);
        return;
      }
      arming = true;
      devices.getUserMedia({ audio: true }).then(function (nextStream) {
        arming = false;
        if (disposed) {
          try { nextStream.getTracks().forEach(function (track) { track.stop(); }); } catch (e) { /* ignore */ }
          return;
        }
        stopTracks();
        stream = nextStream;
        var nextRec;
        try {
          nextRec = createAudioRecorder(nextStream);
        } catch (eCreate) {
          stopTracks();
          failMic(STATUS_UNSUPPORTED);
          return;
        }
        chunks = [];
        nextRec.ondataavailable = function (event) {
          if (event.data && event.data.size) chunks.push(event.data);
        };
        nextRec.onstop = function () {
          var mimeType = nextRec && nextRec.mimeType ? nextRec.mimeType : 'audio/webm';
          var take = chunks.slice();
          chunks = [];
          stopTracks();
          if (disposed) return;
          var blob = new Blob(take, { type: mimeType });
          revoke();
          objectUrl = URL.createObjectURL(blob);
          var taken = document.createElement('audio');
          taken.controls = true;
          taken.src = objectUrl;
          playback.appendChild(el('p', 'hint', '重聽自己'));
          playback.appendChild(taken);
          status.textContent = STATUS_DONE;
          recordBtn.textContent = LABEL_REDO;
          finishedTake = {
            blob: blob,
            mimeType: mimeType,
            chunkName: targetWord,
            prompt: targetWord,
            filename: yifaRecordingFilename({
              qNumber: qNumber,
              chunkName: targetWord,
              nameOnly: true,
              mimeType: mimeType,
            }),
          };
          hasTake = true;
          micBlocked = false;
          showSubmit();
        };
        try {
          nextRec.start();
        } catch (eStart) {
          rec = null;
          stopTracks();
          failMic(STATUS_NO_MIC);
          return;
        }
        rec = nextRec;
        hasTake = false;
        finishedTake = null;
        micBlocked = false;
        hideSubmit();
        revoke();
        playback.innerHTML = '';
        recordBtn.textContent = LABEL_STOP;
        status.textContent = STATUS_REC;
      }, function () {
        arming = false;
        if (!disposed) failMic(STATUS_NO_MIC);
      });
    });

    submit.addEventListener('click', function () {
      if (submitted || submit.hidden) return;
      if (!hasTake && !micBlocked) return;
      submitted = true;
      var take = hasTake && finishedTake ? finishedTake : null;
      if (typeof onSubmit === 'function') onSubmit(take);
    });

    var audioOpts = {
      start_sec: opts && opts.start_sec,
      end_sec: opts && opts.end_sec,
      rate: opts && opts.rate,
      rate_options: null,
      button_only: true,
      replay_label: '重播',
      onPlay: revealRecord,
      decorateRow: function (row) { row.appendChild(recordBtn); },
    };
    parent.appendChild(makeAudio(src, audioOpts));
    recordBox.appendChild(status);
    recordBox.appendChild(playback);
    parent.appendChild(recordBox);
    parent.appendChild(submit);

    return function dispose() {
      disposed = true;
      chunks = [];
      if (rec && rec.state === 'recording') {
        rec.ondataavailable = null;
        var stopped = rec;
        rec = null;
        stopped.onstop = function () { stopTracks(); };
        try { stopped.stop(); } catch (e) { stopTracks(); }
      } else {
        stopTracks();
      }
      revoke();
      playback.innerHTML = '';
    };
  }

  /**
   * Q54 recorder. Same labels and status notes as Q4/Q7, except there is
   * no model play button and the red 開始錄音 is on screen at open.
   * Stop is the same button (停止錄音). There is no auto-stop. A finished
   * take shows 重聽自己, 重新錄, and 提交. 提交 is hidden until the first
   * finished take. A new take hides 提交 and the previous player only
   * after recording has started. If the microphone cannot be used, 提交
   * stays available and there is no take, matching Q4/Q7.
   */
  function mountQ54Recorder(parent, spec, onSubmit) {
    spec = spec || {};
    var STATUS_IDLE = SOUNDING_SPEAK_STATUS_IDLE;
    var STATUS_REC = SOUNDING_SPEAK_STATUS_REC;
    var STATUS_DONE = SOUNDING_SPEAK_STATUS_DONE;
    var STATUS_UNSUPPORTED = '呢個瀏覽器未支援錄音。可以照讀，然後提交。';
    var STATUS_NO_MIC = '未開到咪。可以照讀，然後提交。';
    var STATUS_NO_STOP = '停唔到錄音。可以照讀，然後提交。';
    var rec = null;
    var chunks = [];
    var objectUrl = null;
    var stream = null;
    var disposed = false;
    var arming = false;
    var hasTake = false;
    var micBlocked = false;
    var submitted = false;
    var finishedTake = null;
    var targetWord = spec.chunkName != null ? String(spec.chunkName) : '';
    var promptText = spec.prompt != null ? String(spec.prompt) : SOUNDING_SPEAK_PROMPT;
    var status = el('p', 'record-status', STATUS_IDLE);
    var recordBtn = el('button', 'btn q4-record q54-record', SOUNDING_SPEAK_RECORD_LABEL);
    recordBtn.type = 'button';
    var playback = el('div', 'record-playback');
    var recordBox = el('div', 'record-box q4-record-box q54-record-box');
    var submit = el('button', 'btn btn-primary q4-submit q54-submit', SOUNDING_SPEAK_SUBMIT_LABEL);
    submit.type = 'button';
    submit.hidden = true;

    function revoke() {
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch (e) { /* already gone */ }
        objectUrl = null;
      }
    }

    function stopTracks() {
      if (!stream) return;
      try {
        stream.getTracks().forEach(function (track) { track.stop(); });
      } catch (e) { /* ignore */ }
      stream = null;
    }

    function showSubmit() {
      submit.hidden = false;
    }

    function hideSubmit() {
      submit.hidden = true;
    }

    function failMic(msg) {
      status.textContent = msg;
      micBlocked = true;
      recordBtn.textContent = hasTake ? SOUNDING_SPEAK_REDO_LABEL : SOUNDING_SPEAK_RECORD_LABEL;
      showSubmit();
    }

    recordBtn.addEventListener('click', function () {
      if (disposed || arming || submitted) return;
      if (rec && rec.state === 'recording') {
        try { rec.stop(); } catch (e) { failMic(STATUS_NO_STOP); }
        return;
      }
      var devices = navigator.mediaDevices;
      if (!devices || typeof devices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
        failMic(STATUS_UNSUPPORTED);
        return;
      }
      arming = true;
      devices.getUserMedia({ audio: true }).then(function (nextStream) {
        arming = false;
        if (disposed) {
          try { nextStream.getTracks().forEach(function (track) { track.stop(); }); } catch (e) { /* ignore */ }
          return;
        }
        stopTracks();
        stream = nextStream;
        var nextRec;
        try {
          nextRec = createAudioRecorder(nextStream);
        } catch (eCreate) {
          stopTracks();
          failMic(STATUS_UNSUPPORTED);
          return;
        }
        chunks = [];
        nextRec.ondataavailable = function (event) {
          if (event.data && event.data.size) chunks.push(event.data);
        };
        nextRec.onstop = function () {
          var mimeType = nextRec && nextRec.mimeType ? nextRec.mimeType : 'audio/webm';
          var take = chunks.slice();
          chunks = [];
          stopTracks();
          if (disposed) return;
          var blob = new Blob(take, { type: mimeType });
          revoke();
          objectUrl = URL.createObjectURL(blob);
          var taken = document.createElement('audio');
          taken.controls = true;
          taken.src = objectUrl;
          playback.appendChild(el('p', 'hint', '重聽自己'));
          playback.appendChild(taken);
          status.textContent = STATUS_DONE;
          recordBtn.textContent = SOUNDING_SPEAK_REDO_LABEL;
          finishedTake = {
            blob: blob,
            mimeType: mimeType,
            chunkName: targetWord,
            prompt: promptText,
            filename: yifaRecordingFilename({
              qNumber: 'Q54',
              chunkName: targetWord,
              nameOnly: true,
              mimeType: mimeType,
            }),
          };
          hasTake = true;
          micBlocked = false;
          showSubmit();
        };
        try {
          nextRec.start();
        } catch (eStart) {
          rec = null;
          stopTracks();
          failMic(STATUS_NO_MIC);
          return;
        }
        rec = nextRec;
        hasTake = false;
        finishedTake = null;
        micBlocked = false;
        hideSubmit();
        revoke();
        playback.innerHTML = '';
        recordBtn.textContent = SOUNDING_SPEAK_STOP_LABEL;
        status.textContent = STATUS_REC;
      }, function () {
        arming = false;
        if (!disposed) failMic(STATUS_NO_MIC);
      });
    });

    submit.addEventListener('click', function () {
      if (submitted || submit.hidden) return;
      if (!hasTake && !micBlocked) return;
      submitted = true;
      var take = hasTake && finishedTake ? finishedTake : null;
      if (typeof onSubmit === 'function') onSubmit(take);
    });

    recordBox.appendChild(status);
    recordBox.appendChild(playback);
    recordBox.appendChild(recordBtn);
    parent.appendChild(recordBox);
    parent.appendChild(submit);

    function dispose() {
      disposed = true;
      chunks = [];
      if (rec && rec.state === 'recording') {
        rec.ondataavailable = null;
        var stopped = rec;
        rec = null;
        stopped.onstop = function () { stopTracks(); };
        try { stopped.stop(); } catch (e) { stopTracks(); }
      } else {
        stopTracks();
      }
      revoke();
      playback.innerHTML = '';
    }
    dispose.box = recordBox;
    dispose.submit = submit;
    return dispose;
  }

  /**
   * Asia/Hong_Kong has no daylight-saving shift. yyyyMMdd-HHmmss from UTC+8.
   */
  function formatHktStamp(date) {
    var ms = date instanceof Date ? date.getTime() : Number(date);
    if (!isFinite(ms)) ms = Date.now();
    var hkt = new Date(ms + 8 * 60 * 60 * 1000);
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return String(hkt.getUTCFullYear()) +
      pad(hkt.getUTCMonth() + 1) +
      pad(hkt.getUTCDate()) +
      '-' +
      pad(hkt.getUTCHours()) +
      pad(hkt.getUTCMinutes()) +
      pad(hkt.getUTCSeconds());
  }

  /** Extension follows the recorder mime. audio/webm;codecs=opus → webm. */
  function recordingExtension(mimeType) {
    var mime = String(mimeType || '').toLowerCase().split(';')[0].trim();
    if (mime === 'audio/webm' || mime === 'video/webm') return 'webm';
    if (mime === 'audio/mp4' || mime === 'video/mp4') return 'mp4';
    if (mime === 'audio/m4a' || mime === 'audio/x-m4a' || mime === 'audio/aac') return 'm4a';
    if (mime === 'audio/ogg' || mime === 'audio/opus') return 'ogg';
    if (mime === 'audio/wav' || mime === 'audio/wave' || mime === 'audio/x-wav') return 'wav';
    if (mime === 'audio/mpeg' || mime === 'audio/mp3') return 'mp3';
    var sub = mime.indexOf('/') === -1 ? '' : mime.split('/')[1];
    sub = sub.replace(/^x-/, '').replace(/[^a-z0-9]/g, '');
    return sub || 'webm';
  }

  /**
   * Q34_{chunk_name}_{drawn_yifa_short_name}_{yyyyMMdd-HHmmss}_HKT.{ext}
   * Q35 sets nameOnly and omits the short name:
   * Q35_{chunk_name}_{yyyyMMdd-HHmmss}_HKT.{ext}
   * This is the relay filename. It is not written into the page, and the
   * take is not downloaded.
   */
  function yifaRecordingFilename(spec) {
    spec = spec || {};
    var qNumber = spec.qNumber || 'Q34';
    var chunkName = spec.chunkName == null ? '' : String(spec.chunkName);
    var stamp = formatHktStamp(spec.at || new Date());
    var ext = spec.ext || recordingExtension(spec.mimeType);
    if (spec.nameOnly) {
      return qNumber + '_' + chunkName + '_' + stamp + '_HKT.' + ext;
    }
    var shortName = spec.shortName == null ? '' : String(spec.shortName);
    return qNumber + '_' + chunkName + '_' + shortName + '_' + stamp + '_HKT.' + ext;
  }

  function excludedYifaSet(quiz) {
    var out = {};
    var list = quiz && Array.isArray(quiz.excluded_yifa) ? quiz.excluded_yifa : [];
    for (var i = 0; i < list.length; i++) out[String(list[i])] = true;
    return out;
  }

  function filterYifaPool(pool, excluded) {
    var names = [];
    if (!Array.isArray(pool)) return names;
    for (var i = 0; i < pool.length; i++) {
      var name = pool[i] == null ? '' : String(pool[i]);
      if (!name || excluded[name]) continue;
      names.push(name);
    }
    return names;
  }

  /** One confirmed sense per draw. A quiz with no senses uses the top-level pool. */
  function yifaSensePools(quiz) {
    var senses = quiz && Array.isArray(quiz.confirmed_senses) ? quiz.confirmed_senses : [];
    var pools = [];
    for (var i = 0; i < senses.length; i++) {
      var pool = senses[i] && senses[i].yifa_short_name_pool;
      if (Array.isArray(pool) && pool.length) pools.push(pool);
    }
    if (!pools.length && quiz && Array.isArray(quiz.yifa_short_name_pool)) {
      pools.push(quiz.yifa_short_name_pool);
    }
    return pools;
  }

  /**
   * One short name from one confirmed sense. Excluded translations (「好」)
   * are never drawn. random is Math.random unless a test passes a function.
   * One sense uses a single random call. Several senses use one call for
   * the sense, then one for the name.
   */
  function drawYifaShortName(quiz, random) {
    var rand = typeof random === 'function' ? random : Math.random;
    var excluded = excludedYifaSet(quiz);
    var pools = yifaSensePools(quiz).map(function (pool) {
      return filterYifaPool(pool, excluded);
    }).filter(function (pool) { return pool.length; });
    if (!pools.length) return '';
    var senseIndex = pools.length === 1 ? 0 : Math.floor(rand() * pools.length);
    if (senseIndex < 0 || senseIndex >= pools.length) senseIndex = 0;
    var names = pools[senseIndex];
    var nameIndex = Math.floor(rand() * names.length);
    if (nameIndex < 0 || nameIndex >= names.length) nameIndex = 0;
    return names[nameIndex];
  }

  function yifaToSpokenSlides(quiz) {
    var chunk = quiz && quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
    var audioUrl = '';
    if (chunk.audio_url != null && String(chunk.audio_url) !== '') audioUrl = String(chunk.audio_url);
    else if (quiz && quiz.chunk_audio_url != null && String(quiz.chunk_audio_url) !== '') audioUrl = String(quiz.chunk_audio_url);
    else audioUrl = YIFA_AUDIO_URL;
    return [{
      type: 'yifa_prompt_and_self_check',
      prompt: drawYifaShortName(quiz),
      instruction: YIFA_RECORD_INSTRUCTION,
      chunk_audio_url: audioUrl,
      show_name: false,
      show_name_after_recording: false,
      autoplay: false,
      play_audio_on_prompt: false,
      play_official_chunk_audio_after_recording: false,
      recording: false,
      self_check: true,
      asr: false,
      scoring: false,
      check_recording: false,
    }];
  }

  /**
   * Q35 is one page. The prompt is the Chunk Lexicon Name. The label and
   * the one-sentence instruction come from the quiz page, which is the
   * reviewed draft. Nothing here draws a translation or a reading.
   */
  function nameToSpokenSlides(quiz) {
    var chunk = quiz && quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
    var page = quiz && Array.isArray(quiz.pages) && quiz.pages[0] ? quiz.pages[0] : {};
    var rules = quiz && quiz.runtime_rules ? quiz.runtime_rules : {};
    var name = chunk.name || chunk.text || '';
    return [{
      type: 'name_prompt_and_record',
      prompt: name,
      prompt_label: page.prompt_label || rules.prompt_label || NAME_SPOKEN_PROMPT_LABEL,
      instruction: page.instruction || rules.instruction || NAME_SPOKEN_INSTRUCTION,
      show_name: true,
      show_reading: false,
      show_yifa: false,
      show_sounding: false,
      autoplay: false,
      play_audio_on_prompt: false,
      play_official_chunk_audio_after_recording: false,
      recording: true,
      self_check: false,
      asr: false,
      scoring: false,
      check_recording: false,
    }];
  }

  /**
   * Q39 is one page. The prompt is the pure Cantonese cloze, blank and all.
   * No Japanese orthography stays in that sentence. The chunk Name, the
   * translation, and the full gloss stay off the slide. Official chunk
   * audio stays silent until the learner taps 聽正確答案.
   */
  function clozeSpeakSlides(quiz) {
    var chunk = quiz && quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
    var page = quiz && Array.isArray(quiz.pages) && quiz.pages[0] ? quiz.pages[0] : {};
    var rules = quiz && quiz.runtime_rules ? quiz.runtime_rules : {};
    var cloze = '';
    if (quiz && quiz.cloze_sentence != null && String(quiz.cloze_sentence) !== '') cloze = String(quiz.cloze_sentence);
    else if (page.cloze_sentence != null && String(page.cloze_sentence) !== '') cloze = String(page.cloze_sentence);
    var audioUrl = '';
    if (chunk.audio_url != null && String(chunk.audio_url) !== '') audioUrl = String(chunk.audio_url);
    else if (quiz && quiz.chunk_audio_url != null && String(quiz.chunk_audio_url) !== '') audioUrl = String(quiz.chunk_audio_url);
    var playOnPass = rules.play_official_chunk_audio_on_pass !== false && page.play_official_chunk_audio_on_pass !== false;
    return [{
      type: 'cloze_prompt_and_record',
      prompt: cloze,
      instruction: page.instruction || rules.instruction || CLOZE_SPEAK_INSTRUCTION,
      show_name: false,
      show_yifa: false,
      autoplay: false,
      play_audio_on_prompt: false,
      play_official_chunk_audio_after_recording: false,
      play_official_chunk_audio_on_pass: playOnPass,
      chunk_audio_url: audioUrl,
      recording: true,
      self_check: false,
      asr: false,
      scoring: false,
      check_recording: false,
    }];
  }

  function displayYueTexts(list) {
    var out = [];
    (list || []).forEach(function (item) {
      if (!item || item.display_yue == null || String(item.display_yue) === '') return;
      out.push(String(item.display_yue));
    });
    return out;
  }

  /**
   * Two blanked Yue lines from a page pool. Kept for a quiz that still
   * says draw: 2. The 134108 pages use drawYueExamplePage instead.
   * Learner text is display_yue. cleaned_yue is not shown.
   */
  function drawYueExamplePair(pool) {
    return shuffle(displayYueTexts(pool)).slice(0, 2);
  }

  function yueExampleDistractorPool(page) {
    if (page && page.distractor_pool && page.distractor_pool.length) return page.distractor_pool;
    return (page && page.distractors) || [];
  }

  /**
   * 134108 pages list draw_range [1, 2, 3]. A file that only says draw: 2
   * still draws exactly two.
   */
  function yueExampleDrawRange(page) {
    var sel = page && page.correct_answers_selection ? page.correct_answers_selection : {};
    var nums = [];
    var range = Array.isArray(sel.draw_range) ? sel.draw_range : [];
    range.forEach(function (n) {
      var v = Number(n);
      if (v === 1 || v === 2 || v === 3) nums.push(v);
    });
    if (!nums.length && sel.draw_min != null && sel.draw_max != null) {
      var min = Number(sel.draw_min);
      var max = Number(sel.draw_max);
      for (var n = min; n <= max; n++) {
        if (n === 1 || n === 2 || n === 3) nums.push(n);
      }
    }
    if (!nums.length && Number(sel.draw) === 2) return [2];
    if (!nums.length) return [1, 2, 3];
    return nums;
  }

  /** How many ____ the learner sees in one option line. */
  function yueDisplayBlankCount(text) {
    return String(text == null ? '' : text).split('____').length - 1;
  }

  /**
   * The blank count every option on this page must share. Null when the
   * correct lines do not all show the same count of 1 or 2.
   */
  function yueExampleTargetBlanks(page) {
    var seen = [];
    (page && page.correct_pool || []).forEach(function (item) {
      if (!item || item.display_yue == null || String(item.display_yue) === '') return;
      var n = yueDisplayBlankCount(item.display_yue);
      if (seen.indexOf(n) === -1) seen.push(n);
    });
    if (seen.length !== 1) return null;
    if (seen[0] !== 1 && seen[0] !== 2) return null;
    return seen[0];
  }

  /**
   * Four options. k is random in the page draw range, from the correct
   * pool. The other 4−k lines come from the distractor pool. The draw is
   * not stored on the quiz. Learner text is display_yue. Every option on
   * the page has the same ____ count as the correct lines (one blank, or
   * two when both sides of an A…B short appear). A distractor with a
   * different count is not drawn. If that leaves no k that still fills
   * four options, the page is omitted.
   */
  function drawYueExamplePage(page) {
    var target = yueExampleTargetBlanks(page);
    if (target == null) return null;
    function sameCount(item) {
      return !!(item && yueDisplayBlankCount(item.display_yue) === target);
    }
    var correctPool = displayYueTexts((page && page.correct_pool || []).filter(sameCount));
    var distractorPool = displayYueTexts((yueExampleDistractorPool(page) || []).filter(sameCount));
    var range = yueExampleDrawRange(page).filter(function (k) {
      return k <= correctPool.length && (4 - k) <= distractorPool.length;
    });
    if (!range.length) return null;
    var k = range[Math.floor(Math.random() * range.length)];
    return {
      k: k,
      correct: shuffle(correctPool).slice(0, k),
      distractors: shuffle(distractorPool).slice(0, 4 - k),
    };
  }

  /**
   * Pass only when the selection is exactly the lines drawn this time.
   * k may be 1, 2, or 3. A missing correct line or any distractor fails.
   * Empty, zero, and more than three correct lines are not a pass.
   */
  function gradeYueExampleSelection(selected, correct) {
    var wanted = [];
    (correct || []).forEach(function (text) {
      if (text == null || String(text) === '') return;
      var line = String(text);
      if (wanted.indexOf(line) === -1) wanted.push(line);
    });
    if (wanted.length < 1 || wanted.length > 3) return false;
    var picked = [];
    var list = selected instanceof Set ? Array.from(selected) : (selected || []);
    list.forEach(function (text) {
      if (text == null || String(text) === '') return;
      var line = String(text);
      if (picked.indexOf(line) === -1) picked.push(line);
    });
    if (picked.length !== wanted.length) return false;
    return picked.every(function (item) { return wanted.indexOf(item) !== -1; });
  }

  /**
   * Q36. One page per confirmed translation. Page order is shuffled.
   * Each page draws k∈{1,2,3} display_yue lines as the answers and
   * (4−k) lines from that page's distractor pool. Correct lines and
   * distractors share one ____ count. A page that cannot fill four
   * options at that count is left out. The prompt is the locked
   * sentence. The Japanese chunk name, Japanese examples, and audio
   * are not placed on the slide.
   */
  function yifaToYueExampleSlides(quiz) {
    var spec = quiz && quiz.item_spec ? quiz.item_spec : {};
    var grading = spec.grading || {};
    var failMessage = grading.on_fail_message != null && String(grading.on_fail_message) !== ''
      ? String(grading.on_fail_message)
      : YUE_EXAMPLE_FAIL_MESSAGE;
    var pages = shuffle((quiz && quiz.pages) || []);
    var slides = [];
    pages.forEach(function (page) {
      if (!page) return;
      var drawn = drawYueExamplePage(page);
      if (!drawn || drawn.correct.length + drawn.distractors.length !== 4) return;
      slides.push({
        type: 'yifa_yue_example',
        yifa_short: page.yifa_short != null ? String(page.yifa_short) : '',
        label: page.label != null && String(page.label) !== '' ? String(page.label) : YUE_EXAMPLE_SENSE_LABEL,
        instruction: YUE_EXAMPLE_PROMPT,
        correct: drawn.correct,
        distractors: drawn.distractors,
        draw_k: drawn.k,
        fail_message: failMessage,
        tid: page.tid != null ? String(page.tid) : '',
        sense: page.sense != null ? String(page.sense) : '',
      });
    });
    return slides;
  }

  function mixedPickTexts(list) {
    var out = [];
    (list || []).forEach(function (item) {
      if (!item || item.mixed_sentence == null || String(item.mixed_sentence) === '') return;
      out.push(String(item.mixed_sentence));
    });
    return out;
  }

  /**
   * Four mixed-sentence options. k is random in {1,2,3} from this page's
   * correct_pool. The other 4−k lines come from distractor_pool. Learner
   * text is mixed_sentence. paired_yue is not an option. There is no blank.
   */
  function drawMixedPickPage(page) {
    var correctPool = mixedPickTexts(page && page.correct_pool);
    var distractorPool = mixedPickTexts(page && page.distractor_pool);
    var range = yueExampleDrawRange(page).filter(function (k) {
      return k <= correctPool.length && (4 - k) <= distractorPool.length;
    });
    if (!range.length) return null;
    var k = range[Math.floor(Math.random() * range.length)];
    return {
      k: k,
      correct: shuffle(correctPool).slice(0, k),
      distractors: shuffle(distractorPool).slice(0, 4 - k),
    };
  }

  /**
   * v2 hides the short name when the page or the item spec says so.
   * A page with neither flag still shows the short name.
   */
  function mixedPickHidesShort(page, spec) {
    var surface = page && page.learner_surface ? page.learner_surface : {};
    var itemSurface = spec && spec.surface ? spec.surface : {};
    if (surface.hide_yifa_short === true) return true;
    if (surface.show_yifa_short === false) return true;
    if (surface.show_yifa_short_only === false) return true;
    if (itemSurface.hide_yifa_short === true) return true;
    if (itemSurface.show_yifa_short === false) return true;
    if (itemSurface.show_yifa_short_only === false) return true;
    return false;
  }

  /** Learner line is the locked prompt. The short name is not this line. */
  function mixedPickInstruction(quiz, page) {
    var surface = page && page.learner_surface ? page.learner_surface : {};
    if (surface.prompt_only != null && String(surface.prompt_only) !== '') return String(surface.prompt_only);
    var spec = quiz && quiz.item_spec ? quiz.item_spec : {};
    if (spec.prompt != null && String(spec.prompt) !== '') return String(spec.prompt);
    if (quiz && quiz.learner_facing_prompt != null && String(quiz.learner_facing_prompt) !== '') {
      return String(quiz.learner_facing_prompt);
    }
    if (quiz && quiz.prompt != null && String(quiz.prompt) !== '') return String(quiz.prompt);
    if (quiz && quiz.instruction != null && String(quiz.instruction) !== '') return String(quiz.instruction);
    return MIXED_PICK_PROMPT;
  }

  /**
   * Q37 pick. One page per 譯法, in the draft's inventory order.
   * Each page draws k∈{1,2,3} mixed sentences and (4−k) distractors.
   * The learner sees the prompt only. The short name stays off the slide.
   * Chunk name, full Cantonese, and audio are not placed on the slide.
   */
  function yifaToMixedPickSlides(quiz) {
    var spec = quiz && quiz.item_spec ? quiz.item_spec : {};
    var grading = spec.grading || {};
    var failMessage = grading.on_fail_message != null && String(grading.on_fail_message) !== ''
      ? String(grading.on_fail_message)
      : MIXED_PICK_FAIL_MESSAGE;
    var pages = (quiz && quiz.pages) || [];
    var slides = [];
    pages.forEach(function (page) {
      if (!page) return;
      var drawn = drawMixedPickPage(page);
      if (!drawn || drawn.correct.length + drawn.distractors.length !== 4) return;
      var hideShort = mixedPickHidesShort(page, spec);
      var shortName = '';
      if (!hideShort) {
        shortName = page.yifa_short != null ? String(page.yifa_short) : '';
        if (page.learner_surface && page.learner_surface.yifa_short != null && String(page.learner_surface.yifa_short) !== '') {
          shortName = String(page.learner_surface.yifa_short);
        }
      }
      slides.push({
        type: 'yifa_mixed_pick',
        yifa_short: shortName,
        show_yifa_short: !hideShort,
        label: hideShort
          ? ''
          : (page.label != null && String(page.label) !== '' ? String(page.label) : MIXED_PICK_SENSE_LABEL),
        instruction: mixedPickInstruction(quiz, page),
        correct: drawn.correct,
        distractors: drawn.distractors,
        draw_k: drawn.k,
        fail_message: failMessage,
        tid: page.tid != null ? String(page.tid) : '',
        sense: page.sense != null ? String(page.sense) : '',
      });
    });
    return slides;
  }

  function mixedStemSurface(item) {
    if (item == null) return '';
    if (typeof item === 'string') return String(item);
    if (item.yifa_short == null) return '';
    return String(item.yifa_short);
  }

  function mixedStemDistractorPool(quiz) {
    if (quiz && Array.isArray(quiz.distractor_pool)) return quiz.distractor_pool;
    return [];
  }

  /**
   * Draw n distractors from the pool. Visible short names stay unique
   * when the pool has enough distinct surfaces. A later pass fills any
   * remaining seats only if the unique surfaces run out.
   */
  function sampleMixedStemDistractors(pool, count) {
    var n = count == null ? 3 : Number(count);
    if (!(n > 0)) return [];
    var items = [];
    (pool || []).forEach(function (item) {
      if (mixedStemSurface(item) !== '') items.push(item);
    });
    var order = shuffle(items);
    var picked = [];
    var seen = {};
    order.forEach(function (item) {
      if (picked.length >= n) return;
      var surface = mixedStemSurface(item);
      if (seen[surface]) return;
      seen[surface] = true;
      picked.push(item);
    });
    if (picked.length < n) {
      order.forEach(function (item) {
        if (picked.length >= n) return;
        if (picked.indexOf(item) !== -1) return;
        picked.push(item);
      });
    }
    return picked;
  }

  /**
   * Python char offsets. The slice must equal the locked chunk text.
   * A mismatch falls back to the first occurrence of that text.
   */
  function mixedStemHighlightParts(stem, span) {
    var text = stem == null ? '' : String(stem);
    var start = span && span.start != null ? Number(span.start) : -1;
    var end = span && span.end != null ? Number(span.end) : -1;
    var wanted = span && span.text != null ? String(span.text) : '';
    if (start >= 0 && end >= start && end <= text.length && text.slice(start, end) === wanted && wanted !== '') {
      return {
        before: text.slice(0, start),
        mark: text.slice(start, end),
        after: text.slice(end),
      };
    }
    if (wanted && text.indexOf(wanted) !== -1) {
      var at = text.indexOf(wanted);
      return {
        before: text.slice(0, at),
        mark: wanted,
        after: text.slice(at + wanted.length),
      };
    }
    return { before: text, mark: '', after: '' };
  }

  function mixedStemPrompt(quiz) {
    if (quiz && quiz.learner_facing_prompt != null && String(quiz.learner_facing_prompt) !== '') {
      return String(quiz.learner_facing_prompt);
    }
    if (quiz && quiz.prompt != null && String(quiz.prompt) !== '') return String(quiz.prompt);
    if (quiz && quiz.instruction != null && String(quiz.instruction) !== '') return String(quiz.instruction);
    return MIXED_STEM_PROMPT;
  }

  /**
   * Q40. One page. The mixed stem keeps 極く highlighted. Three distractors
   * come from the cross-group pool, with distinct short names when the
   * pool allows it. The correct short name is placed in a random seat.
   */
  function mixedStemToChunkMeaningSlides(quiz) {
    var stemObj = quiz && quiz.stem && typeof quiz.stem === 'object' ? quiz.stem : {};
    var mixed = stemObj.mixed_sentence != null ? String(stemObj.mixed_sentence) : '';
    var spans = Array.isArray(stemObj.highlight_spans) ? stemObj.highlight_spans : [];
    var span = spans[0] || { text: '', start: 0, end: 0 };
    var correctObj = quiz && quiz.correct_answer ? quiz.correct_answer : {};
    var correct = correctObj.yifa_short != null ? String(correctObj.yifa_short) : '';
    var rules = quiz && quiz.runtime_rules ? quiz.runtime_rules : {};
    var fail = rules.on_fail_message != null && String(rules.on_fail_message) !== ''
      ? String(rules.on_fail_message)
      : MIXED_STEM_FAIL_MESSAGE;
    var drawn = sampleMixedStemDistractors(mixedStemDistractorPool(quiz), 3);
    var distractors = [];
    drawn.forEach(function (item) {
      var surface = mixedStemSurface(item);
      if (surface === '' || surface === correct) return;
      if (distractors.indexOf(surface) !== -1) return;
      distractors.push(surface);
    });
    var options = shuffle([correct].concat(distractors));
    return [{
      type: 'mixed_stem_chunk_meaning',
      stem: mixed,
      highlight: {
        text: span.text != null ? String(span.text) : '',
        start: span.start,
        end: span.end,
      },
      instruction: mixedStemPrompt(quiz),
      correct: correct,
      distractors: distractors,
      options: options,
      fail_message: fail,
      reveal_answers: false,
    }];
  }

  function gradeMixedStemSelection(selected, correct) {
    if (selected == null || correct == null) return false;
    var pick = String(selected);
    var want = String(correct);
    if (pick === '' || want === '') return false;
    return pick === want;
  }

  function soundingMeaningRng(quiz, random) {
    if (typeof random === 'function') return random;
    if (quiz && typeof quiz._random === 'function') return quiz._random;
    return Math.random;
  }

  function soundingMeaningShuffle(arr, rand) {
    var a = arr.slice();
    var i;
    for (i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  /**
   * Learner-facing heading. A trailing source note （Gemini 譯法 …） is not
   * shown. （場合：…） and brackets that belong to the short name stay.
   */
  function soundingMeaningVisible(text) {
    return String(text == null ? '' : text).replace(/（Gemini 譯法 [^）]*）$/, '');
  }

  function soundingMeaningDisplay(item) {
    if (item == null) return '';
    if (typeof item === 'string') return soundingMeaningVisible(item);
    if (item.option_display == null) return '';
    return soundingMeaningVisible(item.option_display);
  }

  function soundingMeaningConfirmed(item) {
    if (!item || typeof item !== 'object') return false;
    return String(item.notion_review_status || '') === '已確認';
  }

  function soundingMeaningList(pool) {
    if (!pool) return [];
    if (Array.isArray(pool)) return pool;
    if (Array.isArray(pool.entries)) return pool.entries;
    return [];
  }

  function soundingMeaningOwnChunk(quiz) {
    var chunk = quiz && quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
    return chunk.text != null ? String(chunk.text) : '';
  }

  /**
   * One Q41 entry. fixed_option_display, when set, is the only correct
   * heading: other confirmed translations of the same chunk stay out of
   * the draw. Otherwise k runs from the quiz minimum up to that chunk's
   * own maximum. Distractor counts come from count_allowed and stay 2 or
   * 3, never the size of the pool. The live quizzes allow only 3.
   * Visible wording is unique inside the question. The chunk's own
   * translations are not distractors. Option order is shuffled. Demo
   * sampling stored on the quiz is not read.
   */
  function sampleSoundingToMeaning(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var ownChunk = soundingMeaningOwnChunk(quiz);
    var ownDisplay = {};
    var corrects = [];
    soundingMeaningList(quiz && quiz.correct_pool).forEach(function (item) {
      if (!soundingMeaningConfirmed(item)) return;
      var display = soundingMeaningDisplay(item);
      if (!display || ownDisplay[display]) return;
      ownDisplay[display] = true;
      corrects.push(item);
    });
    var rule = quiz && quiz.correct_sampling_rule ? quiz.correct_sampling_rule : {};
    var fixed = rule.fixed_option_display != null ? soundingMeaningVisible(rule.fixed_option_display) : '';
    if (fixed) {
      corrects = corrects.filter(function (item) {
        return soundingMeaningDisplay(item) === fixed;
      });
    }
    var kMin = rule.count_min != null ? Number(rule.count_min) : 1;
    var kMax = rule.count_max != null ? Number(rule.count_max) : corrects.length;
    if (!(kMin >= 1)) kMin = 1;
    if (!(kMax >= 1)) kMax = corrects.length;
    if (!(kMax >= kMin)) kMax = kMin;
    var orderedCorrect = soundingMeaningShuffle(corrects, rand);
    var kHi = Math.min(kMax, orderedCorrect.length);
    var kLo = Math.min(kMin, kHi);
    var k = kHi < 1 ? 0 : kLo + Math.floor(rand() * (kHi - kLo + 1));
    var correctDrawn = orderedCorrect.slice(0, k);
    var seen = {};
    correctDrawn.forEach(function (item) {
      seen[soundingMeaningDisplay(item)] = true;
    });
    var dRule = quiz && quiz.distractor_rule ? quiz.distractor_rule : {};
    var rawAllowed = Array.isArray(dRule.count_allowed) ? dRule.count_allowed : [2, 3];
    var allowed = [];
    rawAllowed.forEach(function (n) {
      var v = Number(n);
      if ((v === 2 || v === 3) && allowed.indexOf(v) === -1) allowed.push(v);
    });
    if (!allowed.length) allowed = [2, 3];
    var m = allowed[Math.floor(rand() * allowed.length)];
    var candidates = [];
    soundingMeaningList(quiz && quiz.distractor_pool).forEach(function (item) {
      if (!soundingMeaningConfirmed(item)) return;
      var display = soundingMeaningDisplay(item);
      if (!display || ownDisplay[display]) return;
      if (ownChunk && item.source_chunk != null && String(item.source_chunk) === ownChunk) return;
      candidates.push(item);
    });
    var distractors = [];
    soundingMeaningShuffle(candidates, rand).forEach(function (item) {
      if (distractors.length >= m) return;
      var display = soundingMeaningDisplay(item);
      if (seen[display]) return;
      seen[display] = true;
      distractors.push(item);
    });
    return {
      k: correctDrawn.length,
      distractor_count: distractors.length,
      correct: correctDrawn,
      distractors: distractors,
      options: soundingMeaningShuffle(correctDrawn.concat(distractors), rand),
    };
  }

  function soundingMeaningPrompt(quiz) {
    if (quiz && quiz.learner_facing_prompt != null && String(quiz.learner_facing_prompt) !== '') {
      return String(quiz.learner_facing_prompt);
    }
    if (quiz && quiz.prompt != null && String(quiz.prompt) !== '') return String(quiz.prompt);
    if (quiz && quiz.instruction != null && String(quiz.instruction) !== '') return String(quiz.instruction);
    return SOUNDING_MEANING_PROMPT;
  }

  /**
   * Q41. One page. Chunk audio autoplays and can be replayed. The written
   * chunk and sounding text are not on the slide. Headings are resampled
   * every time this slide is built.
   */
  function soundingToMeaningSlides(quiz, random) {
    var drawn = sampleSoundingToMeaning(quiz, random);
    var stimulus = quiz && quiz.stimulus && typeof quiz.stimulus === 'object' ? quiz.stimulus : {};
    var grading = quiz && quiz.grading && typeof quiz.grading === 'object' ? quiz.grading : {};
    var audio = stimulus.audio_url != null && String(stimulus.audio_url).trim() !== ''
      ? String(stimulus.audio_url).trim()
      : '';
    var fail = grading.on_fail_message != null && String(grading.on_fail_message) !== ''
      ? String(grading.on_fail_message)
      : SOUNDING_MEANING_FAIL_MESSAGE;
    return [{
      type: 'sounding_to_meaning',
      audio_url: audio,
      autoplay: stimulus.autoplay_on_enter !== false,
      replay: stimulus.replay_button !== false,
      show_sounding_text: false,
      show_chunk_text: false,
      instruction: soundingMeaningPrompt(quiz),
      selection: 'single',
      correct: drawn.correct.map(soundingMeaningDisplay),
      distractors: drawn.distractors.map(soundingMeaningDisplay),
      options: drawn.options.map(soundingMeaningDisplay),
      fail_message: fail,
      reveal_answers: false,
      draw_k: drawn.k,
      distractor_count: drawn.distractor_count,
    }];
  }

  function gradeSoundingToMeaningSelection(selected, correct) {
    var wanted = [];
    (correct || []).forEach(function (text) {
      if (text == null || String(text) === '') return;
      var line = String(text);
      if (wanted.indexOf(line) === -1) wanted.push(line);
    });
    if (!wanted.length) return false;
    var picked = [];
    var list = [];
    if (selected && typeof selected.forEach === 'function') {
      selected.forEach(function (text) { list.push(text); });
    }
    list.forEach(function (text) {
      if (text == null || String(text) === '') return;
      var line = String(text);
      if (picked.indexOf(line) === -1) picked.push(line);
    });
    if (picked.length !== wanted.length) return false;
    return picked.every(function (item) { return wanted.indexOf(item) !== -1; });
  }

  function objectDescriptionCorrectText(quiz) {
    var rule = quiz && quiz.correct_sampling_rule ? quiz.correct_sampling_rule : {};
    var fixed = rule.fixed_option_display != null ? soundingMeaningVisible(rule.fixed_option_display) : '';
    if (fixed) return fixed;
    var answer = quiz && quiz.correct_answer && typeof quiz.correct_answer === 'object' ? quiz.correct_answer : {};
    if (answer.option_display != null && String(answer.option_display) !== '') {
      return soundingMeaningVisible(answer.option_display);
    }
    if (answer.yifa_short != null) return soundingMeaningVisible(answer.yifa_short);
    return '';
  }

  /**
   * One Q45 entry. The locked occasion short name is the only correct
   * option. Exactly three distractors are drawn from this quiz's pool.
   * Displayed wording is unique inside the question. The chunk's own
   * translations are not distractors. The four options are shuffled.
   * Demo sampling stored on the quiz is not read.
   */
  function sampleObjectDescriptionToMeaning(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var correctText = objectDescriptionCorrectText(quiz);
    var ownChunk = soundingMeaningOwnChunk(quiz);
    var seen = {};
    if (correctText) seen[correctText] = true;
    var blocked = quiz && Array.isArray(quiz.excluded_own_translations) ? quiz.excluded_own_translations : [];
    blocked.forEach(function (text) {
      var shown = soundingMeaningVisible(text);
      if (shown) seen[shown] = true;
    });
    var candidates = [];
    soundingMeaningList(quiz && quiz.distractor_pool).forEach(function (item) {
      if (!soundingMeaningConfirmed(item)) return;
      var display = soundingMeaningDisplay(item);
      if (!display || seen[display]) return;
      if (ownChunk && item.source_chunk != null && String(item.source_chunk) === ownChunk) return;
      candidates.push(item);
    });
    var distractors = [];
    soundingMeaningShuffle(candidates, rand).forEach(function (item) {
      if (distractors.length >= 3) return;
      var display = soundingMeaningDisplay(item);
      if (seen[display]) return;
      seen[display] = true;
      distractors.push(item);
    });
    var correctItem = { option_display: correctText };
    return {
      k: correctText ? 1 : 0,
      distractor_count: distractors.length,
      correct: correctText ? [correctItem] : [],
      distractors: distractors,
      options: soundingMeaningShuffle((correctText ? [correctItem] : []).concat(distractors), rand),
    };
  }

  function objectDescriptionPrompt(quiz) {
    if (quiz && quiz.learner_facing_prompt != null && String(quiz.learner_facing_prompt) !== '') {
      return String(quiz.learner_facing_prompt);
    }
    if (quiz && quiz.prompt != null && String(quiz.prompt) !== '') return String(quiz.prompt);
    if (quiz && quiz.instruction != null && String(quiz.instruction) !== '') return String(quiz.instruction);
    return OBJECT_DESCRIPTION_PROMPT;
  }

  /**
   * Q45. One page. The Meaning object is the stem. The chunk writing and
   * the Object–meaning relation are not on the slide. Options are
   * resampled every time this slide is built.
   */
  function objectDescriptionToMeaningSlides(quiz, random) {
    var drawn = sampleObjectDescriptionToMeaning(quiz, random);
    var stimulus = quiz && quiz.stimulus && typeof quiz.stimulus === 'object' ? quiz.stimulus : {};
    var grading = quiz && quiz.grading && typeof quiz.grading === 'object' ? quiz.grading : {};
    var stem = stimulus.text != null ? String(stimulus.text) : '';
    var fail = grading.on_fail_message != null && String(grading.on_fail_message) !== ''
      ? String(grading.on_fail_message)
      : OBJECT_DESCRIPTION_FAIL_MESSAGE;
    return [{
      type: 'object_description_to_meaning',
      stem: stem,
      show_chunk_text: false,
      show_object_meaning_relation: false,
      instruction: objectDescriptionPrompt(quiz),
      selection: 'single',
      correct: drawn.correct.map(soundingMeaningDisplay),
      distractors: drawn.distractors.map(soundingMeaningDisplay),
      options: drawn.options.map(soundingMeaningDisplay),
      fail_message: fail,
      reveal_answers: false,
      draw_k: drawn.k,
      distractor_count: drawn.distractor_count,
    }];
  }

  function gradeObjectDescriptionSelection(selected, correct) {
    if (selected == null || correct == null) return false;
    var pick = String(selected);
    var want = String(correct);
    if (pick === '' || want === '') return false;
    return pick === want;
  }

  function nativeMeaningText(item) {
    if (item == null) return '';
    if (typeof item === 'string') return item;
    if (item.text != null && String(item.text) !== '') return String(item.text);
    if (item.option_display != null && String(item.option_display) !== '') return String(item.option_display);
    return '';
  }

  function nativeMeaningCorrectText(quiz) {
    var answer = quiz && quiz.correct_answer;
    return nativeMeaningText(answer);
  }

  /**
   * One Q47 entry. The locked Q3 description for 極く is the only correct
   * option. Exactly three distractors are drawn from this quiz's pool of
   * the other nine same-passage Q3 descriptions. The 極く description is
   * not a distractor. The four options are shuffled. A demo sample stored
   * on the quiz is not read.
   */
  function sampleNativeMeaningToMeaningObject(quiz, random) {
    var rand = soundingMeaningRng(quiz, random);
    var correctText = nativeMeaningCorrectText(quiz);
    var ownChunk = quiz && quiz.chunk && quiz.chunk.text != null ? String(quiz.chunk.text) : '';
    var seen = {};
    if (correctText) seen[correctText] = true;
    var candidates = [];
    soundingMeaningList(quiz && quiz.distractor_pool).forEach(function (item) {
      var text = nativeMeaningText(item);
      if (!text || seen[text]) return;
      if (ownChunk && item && item.source_chunk != null && String(item.source_chunk) === ownChunk) return;
      candidates.push({
        text: text,
        source_chunk: item && item.source_chunk != null ? String(item.source_chunk) : '',
        pool_id: item && item.pool_id != null ? String(item.pool_id) : '',
      });
    });
    var distractors = [];
    soundingMeaningShuffle(candidates, rand).forEach(function (item) {
      if (distractors.length >= 3) return;
      if (seen[item.text]) return;
      seen[item.text] = true;
      distractors.push(item);
    });
    var correctItem = { text: correctText, source_chunk: ownChunk };
    var options = soundingMeaningShuffle((correctText ? [correctItem] : []).concat(distractors), rand);
    return {
      k: correctText ? 1 : 0,
      distractor_count: distractors.length,
      correct: correctText ? [correctItem] : [],
      distractors: distractors,
      options: options,
    };
  }

  /**
   * Q47. One page. The native meaning is the stem. Instruction stays empty
   * unless the quiz itself has one. Options are resampled every time this
   * slide is built. The slide type reuses the existing four-choice check.
   */
  function nativeMeaningToMeaningObjectSlides(quiz, random) {
    var drawn = sampleNativeMeaningToMeaningObject(quiz, random);
    var stimulus = quiz && quiz.stimulus && typeof quiz.stimulus === 'object' ? quiz.stimulus : {};
    var grading = quiz && quiz.grading && typeof quiz.grading === 'object' ? quiz.grading : {};
    var stem = stimulus.text != null ? String(stimulus.text) : '';
    var instruction = quiz && quiz.instruction != null && String(quiz.instruction) !== ''
      ? String(quiz.instruction)
      : '';
    var fail = grading.on_fail_message != null && String(grading.on_fail_message) !== ''
      ? String(grading.on_fail_message)
      : NATIVE_MEANING_FAIL_MESSAGE;
    return [{
      type: 'object_description_to_meaning',
      stem: stem,
      show_chunk_text: false,
      instruction: instruction,
      selection: 'single',
      correct: drawn.correct.map(function (item) { return item.text; }),
      distractors: drawn.distractors.map(function (item) { return item.text; }),
      options: drawn.options.map(function (item) { return item.text; }),
      fail_message: fail,
      reveal_answers: grading.on_fail_do_not_reveal_answers === false,
      draw_k: drawn.k,
      distractor_count: drawn.distractor_count,
    }];
  }

  /**
   * A tap is correct only when it is inside this prompt's own rectangle.
   * Overlap with another prompt, or with the meaning object, is ignored.
   * Edges are inclusive, same as hitTest.
   */
  function gradeCombinedImageTap(point, hotspot) {
    return pointInHotspot(point, hotspot);
  }

  function combinedImagePromptPolygon(prompt) {
    if (!prompt || typeof prompt !== 'object') return null;
    var raw = prompt.polygon || prompt.grading_polygon || null;
    if (!raw) return null;
    var copied = copyHotspot(raw);
    if (!copied || !hotspotPolygonPoints(copied)) return null;
    copied.z = hotspotZValue(raw, 0);
    return copied;
  }

  /**
   * Q49 keeps the approved rectangle. When prompts also store sounding-part
   * polygons, a tap inside another part's polygon belongs to that other
   * object. If two polygons contain the tap, the front polygon wins. A
   * background tap that stays inside the current rectangle, and is not on
   * another object, remains correct.
   */
  function gradeCombinedImagePromptTap(point, prompt, prompts) {
    if (!prompt || !gradeCombinedImageTap(point, prompt.hotspot)) return false;
    var list = Array.isArray(prompts) ? prompts : [];
    var parts = [];
    list.forEach(function (item, index) {
      var polygon = combinedImagePromptPolygon(item);
      if (!polygon) return;
      polygon.index = index;
      polygon.z = hotspotZValue(item.polygon || item.grading_polygon, index);
      parts.push({ prompt: item, polygon: polygon, index: index });
    });
    if (!parts.length) return true;
    var hits = [];
    parts.forEach(function (part) {
      if (pointInHotspot(point, part.polygon)) hits.push(part);
    });
    if (!hits.length) return true;
    var front = hits[0];
    hits.forEach(function (part) {
      if (part.polygon.z > front.polygon.z || (part.polygon.z === front.polygon.z && part.index > front.index)) {
        front = part;
      }
    });
    return front.prompt === prompt || (prompt.id && front.prompt && front.prompt.id === prompt.id);
  }

  /**
   * Q49. One page, two prompts, one combined image. The slide copies the
   * short description and that prompt's hotspot only. Sounding characters
   * stay off the slide. The meaning hotspot is not a target.
   */
  function soundingMnemonicCombinedSlides(quiz) {
    var prompts = [];
    var list = quiz && Array.isArray(quiz.prompts) ? quiz.prompts : [];
    list.forEach(function (item) {
      if (!item) return;
      var hs = item.hotspot && typeof item.hotspot === 'object' ? item.hotspot : null;
      var rect = copyHotspot(hs);
      var polygon = combinedImagePromptPolygon(item);
      var onward = item.on_correct != null ? String(item.on_correct) : '';
      var promptSlide = {
        id: item.id != null ? String(item.id) : '',
        prompt: item.prompt != null ? String(item.prompt) : '',
        hotspot: rect,
        on_correct: onward || (prompts.length + 1 >= list.length ? 'next_question' : 'next_prompt'),
      };
      if (polygon) promptSlide.polygon = polygon;
      prompts.push(promptSlide);
    });
    var grading = quiz && quiz.grading && typeof quiz.grading === 'object' ? quiz.grading : {};
    var fail = grading.on_fail_message != null && String(grading.on_fail_message) !== ''
      ? String(grading.on_fail_message)
      : COMBINED_IMAGE_FAIL_MESSAGE;
    var instruction = quiz && quiz.instruction != null && String(quiz.instruction) !== ''
      ? String(quiz.instruction)
      : COMBINED_IMAGE_INSTRUCTION;
    return [{
      type: 'sounding_mnemonic_combined_tap',
      instruction: instruction,
      image: quiz && quiz.image != null ? String(quiz.image) : '',
      prompts: prompts,
      fail_message: fail,
      show_hotspots_while_answering: false,
    }];
  }

  /**
   * Q57. One page, one tap, one combined image. The slide copies the
   * instruction and the stored 哥 rectangle only. Prompt text and the
   * meaning hotspot stay off the slide. The fist sits inside that
   * rectangle, so a tap on the fist is correct.
   */
  function combinedSoundingObjectSlides(quiz) {
    var hs = quiz && quiz.hotspot && typeof quiz.hotspot === 'object' ? quiz.hotspot : null;
    var boxes = copySoundingHotspots(quiz, null);
    var rect = copyHotspot(hs);
    if (!rect && boxes.length) rect = boxes[0];
    var grading = quiz && quiz.grading && typeof quiz.grading === 'object' ? quiz.grading : {};
    var fail = grading.on_fail_message != null && String(grading.on_fail_message) !== ''
      ? String(grading.on_fail_message)
      : COMBINED_IMAGE_FAIL_MESSAGE;
    var instruction = quiz && quiz.instruction != null && String(quiz.instruction) !== ''
      ? String(quiz.instruction)
      : COMBINED_SOUNDING_OBJECT_INSTRUCTION;
    return [{
      type: 'combined_image_sounding_object_tap',
      instruction: instruction,
      image: quiz && quiz.image != null ? String(quiz.image) : '',
      hotspot: rect,
      hotspots: boxes,
      fail_message: fail,
      show_hotspots_while_answering: false,
      show_prompt_text: false,
    }];
  }

  function bytesToBase64(bytes) {
    var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var out = '';
    var i = 0;
    var len = bytes ? bytes.length : 0;
    while (i + 2 < len) {
      var n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
      out += alphabet.charAt((n >> 18) & 63);
      out += alphabet.charAt((n >> 12) & 63);
      out += alphabet.charAt((n >> 6) & 63);
      out += alphabet.charAt(n & 63);
      i += 3;
    }
    if (i < len) {
      var a = bytes[i];
      var b = i + 1 < len ? bytes[i + 1] : 0;
      var rest = (a << 16) | (b << 8);
      out += alphabet.charAt((rest >> 18) & 63);
      out += alphabet.charAt((rest >> 12) & 63);
      out += i + 1 < len ? alphabet.charAt((rest >> 6) & 63) : '=';
      out += '=';
    }
    return out;
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      if (!blob || typeof blob.arrayBuffer !== 'function') {
        reject(new Error('no audio'));
        return;
      }
      blob.arrayBuffer().then(function (buf) {
        resolve(bytesToBase64(new Uint8Array(buf)));
      }, reject);
    });
  }

  /** Google account from Sync, when the learner is signed in. */
  function q34SignedInUser() {
    try {
      var sync = global.Sync;
      if (!sync || typeof sync.currentUser !== 'function') return '';
      var name = sync.currentUser();
      if (name == null) return '';
      return String(name).trim();
    } catch (err) {
      return '';
    }
  }

  /**
   * Restart the official chunk file from the beginning. Q39 calls this
   * from 聽正確答案 and again from 再聽. The element stays hidden: there
   * is no player after 提交. Stop, auto-stop, retake, 跳過, and 提交 do
   * not call this. A blocked play() can be retried with 再聽.
   */
  function replayOfficialChunk(audio) {
    if (!audio) return;
    try { audio.currentTime = 0; } catch (err) { /* a fresh element starts at 0 */ }
    try {
      if (typeof audio.play !== 'function') return;
      var started = audio.play();
      if (started && typeof started.then === 'function') started.then(function () {}, function () {});
    } catch (err2) { /* 再聽 stays so the learner can tap again */ }
  }

  /**
   * Fire-and-forget POST of the take used for 完成, or of the finished Q4
   * or Q7 take shown when 提交 is pressed. Stop, the 5s auto-stop, and 再錄一次
   * do not call this. Q4 and Q7 post only the take currently shown: an
   * unfinished recording is not this take, and a missing take posts nothing.
   * Q7 is q_number Q7, objective tone_shadowing_05, and a Q7_ filename.
   * It is not labeled as Q4. A network or HTTP failure is ignored so the
   * quiz still passes. The response body is never read or shown. The live
   * relay currently accepts only Q34, Q35, and Q4, so a Q7 post can come
   * back invalid_quiz. That rejection is not a reason to skip the post.
   */
  function postQ34Completion(quiz, take) {
    if (!take || !take.blob) return;
    if (!quiz) return;
    var isQ34 = quiz.objective === 'yifa_to_spoken_target';
    var isQ35 = quiz.objective === 'name_to_spoken_target';
    var isQ39 = quiz.objective === CLOZE_SPEAK_OBJECTIVE;
    var isQ4 = quiz.objective === 'word_shadowing_025';
    var isQ7 = quiz.objective === 'tone_shadowing_05';
    var isQ54 = quiz.objective === SOUNDING_SPEAK_OBJECTIVE;
    if (!isQ34 && !isQ35 && !isQ39 && !isQ4 && !isQ7 && !isQ54) return;
    var quizId = quiz.quiz_id == null ? '' : String(quiz.quiz_id);
    var filename = take.filename == null ? '' : String(take.filename);
    if (isQ34) {
      if (quizId.indexOf('yifa-to-spoken-target-') !== 0) return;
      if (filename.indexOf('Q34_') !== 0) return;
    } else if (isQ39) {
      if (quizId.indexOf('q39-cloze-speak-chunk-') !== 0) return;
      if (filename.indexOf('Q39_') !== 0) return;
    } else if (isQ4) {
      if (quizId.indexOf('shadow-025-') !== 0) return;
      if (filename.indexOf('Q4_') !== 0) return;
    } else if (isQ7) {
      if (quizId.indexOf('shadow-05-') !== 0) return;
      if (filename.indexOf('Q7_') !== 0) return;
    } else if (isQ54) {
      if (quizId.indexOf('q54-') !== 0 || quizId.indexOf('-sounding-mnemonic-to-spoken-japanese-') === -1) return;
      if (filename.indexOf('Q54_') !== 0) return;
    } else {
      if (quizId.indexOf('name-to-spoken-target-') !== 0) return;
      if (filename.indexOf('Q35_') !== 0) return;
    }
    var relayFetch = global.fetch;
    if (typeof relayFetch !== 'function') return;
    var timeHkt = formatHktStamp(new Date()) + ' HKT';
    var user = q34SignedInUser();
    var mime = take.mimeType == null ? '' : String(take.mimeType).trim();
    var sent;
    try {
      sent = blobToBase64(take.blob).then(function (audio) {
        var payload = {
          filename: filename,
          chunk: take.chunkName == null ? '' : String(take.chunkName),
          quiz_id: quizId,
          time_hkt: timeHkt,
          audio: audio,
        };
        if (isQ34) {
          payload.yifa = take.shortName == null ? '' : String(take.shortName);
        } else if (isQ39) {
          payload.q_number = quiz.q_number == null ? 'Q39' : String(quiz.q_number);
          payload.objective = quiz.objective;
          payload.prompt = take.prompt == null ? '' : String(take.prompt);
        } else if (isQ4) {
          payload.q_number = 'Q4';
          payload.objective = 'word_shadowing_025';
          payload.prompt = take.chunkName == null ? '' : String(take.chunkName);
        } else if (isQ7) {
          payload.q_number = 'Q7';
          payload.objective = 'tone_shadowing_05';
          payload.prompt = take.chunkName == null ? '' : String(take.chunkName);
        } else if (isQ54) {
          payload.q_number = quiz.q_number == null ? 'Q54' : String(quiz.q_number);
          payload.objective = quiz.objective;
          payload.prompt = take.prompt == null ? '' : String(take.prompt);
        } else {
          payload.q_number = quiz.q_number == null ? 'Q35' : String(quiz.q_number);
          payload.objective = quiz.objective;
          payload.prompt = take.chunkName == null ? '' : String(take.chunkName);
        }
        if (mime) payload.mime = mime;
        if (user) payload.user = user;
        return relayFetch(Q34_COMPLETION_RELAY_URL, {
          method: 'POST',
          credentials: 'omit',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      });
    } catch (err) {
      return;
    }
    if (sent && typeof sent.then === 'function') {
      sent.then(function () {}, function () {});
    }
  }

  function clearChildren(node) {
    if (!node) return;
    node.textContent = '';
    while (node.children && node.children.length) node.children[0].remove();
  }

  /**
   * Peek line: short label, then the flag immediately beside the chunk
   * Name. The writing stays a child so it can stay smaller than the
   * yifa short name. Closing the peek removes the flag and the Name.
   */
  function showYifaNamePeek(reveal, name) {
    clearChildren(reveal);
    reveal.appendChild(el('span', 'yifa-lang-label', YIFA_JP_LABEL));
    reveal.appendChild(el('span', 'yifa-lang-flag', YIFA_JP_FLAG));
    reveal.appendChild(el('span', 'yifa-name-writing', name == null ? '' : String(name)));
  }

  /**
   * Q34 recorder. Same control stack as mountEphemeralRecorder: a status
   * line, one .btn, then a playback area. Button text cycles
   * 開始錄音 → 停止錄音 → 再錄一次. Before a take exists, 開始錄音 is
   * the primary button. spec.onRecording fires when a take starts,
   * including a retake, so the slide can hide 完成. Stop and the 5s
   * auto-stop share one path: the record button becomes a plain .btn
   * and spec.onRecorded fires so the slide can show 完成. A finished
   * take stays in the 重聽自己 player. Stopping, the auto-stop, and a
   * retake do not download and do not post. Stopping does not leave the
   * slide, play official audio, reveal the Name, or score. The
   * mic-failure line stays 「未開到咪。」 When the mic cannot be opened,
   * a 跳過 button appears beside 開始錄音. spec.onSkip leaves the item.
   * It does not post and does not download.
   */
  function mountYifaRecorder(parent, spec) {
    spec = spec || {};
    var rec = null;
    var chunks = [];
    var objectUrl = null;
    var stream = null;
    var disposed = false;
    var stopRequested = false;
    var limitTimer = null;
    var lastTake = null;
    var skipBtn = null;
    var skipped = false;
    var quietStatus = spec.quietStatus === true;
    var status = el('p', 'record-status', quietStatus ? '' : YIFA_IDLE_STATUS);
    if (quietStatus) status.hidden = true;

    function setStatus(text) {
      status.textContent = text == null ? '' : String(text);
      if (quietStatus) status.hidden = status.textContent === '';
    }
    var btn = el('button', 'btn btn-primary', '開始錄音');
    btn.type = 'button';
    var playback = el('div', 'record-playback');
    var box = null;

    function setRecordPrimary(primary) {
      btn.className = primary ? 'btn btn-primary' : 'btn';
    }

    function clearLimit() {
      if (limitTimer == null) return;
      clearTimeout(limitTimer);
      limitTimer = null;
    }

    function finishTake() {
      clearLimit();
      if (disposed || stopRequested) return;
      if (!rec || rec.state !== 'recording') return;
      stopRequested = true;
      try {
        rec.stop();
      } catch (e1) {
        stopRequested = false;
        unsupported('停唔到錄音。');
      }
    }

    function revoke() {
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch (e) { /* already gone */ }
        objectUrl = null;
      }
    }

    function stopTracks() {
      if (!stream) return;
      try {
        stream.getTracks().forEach(function (track) { track.stop(); });
      } catch (e) { /* ignore */ }
      stream = null;
    }

    function hideMicSkip() {
      if (!skipBtn) return;
      if (skipBtn.remove) skipBtn.remove();
      skipBtn = null;
    }

    function showMicSkip() {
      if (skipBtn || !box) return;
      skipBtn = el('button', 'btn', '跳過');
      skipBtn.type = 'button';
      skipBtn.addEventListener('click', function () {
        if (disposed || skipped) return;
        skipped = true;
        if (typeof spec.onSkip === 'function') spec.onSkip();
      });
      box.appendChild(skipBtn);
    }

    function unsupported(msg) {
      setStatus(msg);
      btn.textContent = '開始錄音';
      if (!lastTake) setRecordPrimary(true);
      if (msg === '未開到咪。' || msg === '呢個瀏覽器未支援錄音。') showMicSkip();
    }

    btn.addEventListener('click', function () {
      if (disposed) return;
      if (rec && rec.state === 'recording') {
        finishTake();
        return;
      }
      var devices = navigator.mediaDevices;
      if (!devices || typeof devices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
        unsupported('呢個瀏覽器未支援錄音。');
        return;
      }
      devices.getUserMedia({ audio: true }).then(function (nextStream) {
        if (disposed) {
          try { nextStream.getTracks().forEach(function (track) { track.stop(); }); } catch (e2) { /* ignore */ }
          return;
        }
        stopTracks();
        stream = nextStream;
        chunks = [];
        revoke();
        playback.innerHTML = '';
        hideMicSkip();
        rec = createAudioRecorder(nextStream);
        rec.ondataavailable = function (event) {
          if (event.data && event.data.size) chunks.push(event.data);
        };
        rec.onstop = function () {
          stopRequested = false;
          clearLimit();
          var mimeType = rec && rec.mimeType ? rec.mimeType : 'audio/webm';
          var take = chunks.slice();
          chunks = [];
          stopTracks();
          if (disposed) return;
          var blob = new Blob(take, { type: mimeType });
          revoke();
          objectUrl = URL.createObjectURL(blob);
          var audio = document.createElement('audio');
          audio.controls = true;
          audio.src = objectUrl;
          playback.appendChild(el('p', 'hint', YIFA_REPLAY_LABEL));
          playback.appendChild(audio);
          setStatus(quietStatus ? '' : YIFA_AFTER_STATUS);
          btn.textContent = '再錄一次';
          setRecordPrimary(false);
          var filename = yifaRecordingFilename({
            qNumber: spec.qNumber || 'Q34',
            chunkName: spec.chunkName,
            shortName: spec.shortName,
            nameOnly: spec.nameOnly === true,
            at: spec.at || new Date(),
            mimeType: mimeType,
          });
          lastTake = {
            blob: blob,
            mimeType: mimeType,
            filename: filename,
            chunkName: spec.chunkName == null ? '' : String(spec.chunkName),
            shortName: spec.shortName == null ? '' : String(spec.shortName),
            prompt: spec.prompt == null ? '' : String(spec.prompt),
          };
          if (typeof spec.onRecorded === 'function') spec.onRecorded();
        };
        rec.start();
        stopRequested = false;
        clearLimit();
        limitTimer = setTimeout(finishTake, YIFA_MAX_RECORDING_MS);
        btn.textContent = '停止錄音';
        setRecordPrimary(true);
        setStatus(YIFA_RECORDING_STATUS);
        if (typeof spec.onRecording === 'function') spec.onRecording();
      }, function () {
        if (!disposed) unsupported('未開到咪。');
      });
    });

    var clozeLayout = spec.layout === 'cloze';
    var actions = null;
    box = el('div', clozeLayout ? 'record-box cloze-record-box' : 'record-box');
    box.appendChild(status);
    if (clozeLayout) {
      // 重聽自己 stays above the pair. 再錄一次 and 提交 share one row
      // after a take. Before that, 提交 is hidden, so 開始錄音 / 停止錄音
      // still fill the row alone.
      actions = el('div', 'cloze-record-actions');
      actions.appendChild(btn);
      box.appendChild(playback);
      box.appendChild(actions);
    } else {
      box.appendChild(btn);
      box.appendChild(playback);
    }
    parent.appendChild(box);

    function dispose() {
      disposed = true;
      clearLimit();
      chunks = [];
      if (rec && rec.state === 'recording') {
        rec.ondataavailable = null;
        var stopped = rec;
        rec = null;
        stopped.onstop = function () { stopTracks(); };
        try { stopped.stop(); } catch (e3) { stopTracks(); }
      } else {
        stopTracks();
      }
      revoke();
      playback.innerHTML = '';
    }
    dispose.completedTake = function () { return lastTake; };
    dispose.box = box;
    dispose.actions = actions;
    return dispose;
  }

  /**
   * Shared Q32 form_familiarity text help. One panel for the question type,
   * on the highlight slide only. The seen flag lives in its own localStorage
   * key so clearing SRS progress does not open the panel again. Closing,
   * skipping, Escape, and a backdrop click finish viewing and mark it seen.
   * That does not score, advance a slide, or press the remember button.
   * Practice timing is held only while this overlay is open.
   */
  var FORM_HELP_SEEN_KEY = 'website-manager-q32-help-seen-v2-test';
  var FORM_HELP_LABEL = '說明';
  var FORM_SUBMIT_LABEL = String.fromCodePoint(0x63d0, 0x4ea4);
  var FORM_HELP_LINES = [
    '喺手機按實再揀嗰個詞就得。',
    '電腦就按住滑鼠左鍵再拉就可以㗎啦。',
    String.fromCodePoint(0x63c0, 0x597d, 0x4e4b, 0x5f8c, 0x64b3, 0x300c, 0x63d0, 0x4ea4, 0x300d, 0x3002),
  ];
  var formDemoCurrent = null;

  function formDemoStorage() {
    try {
      var store = global.localStorage;
      if (!store || typeof store.getItem !== 'function' || typeof store.setItem !== 'function') return null;
      return store;
    } catch (e) {
      return null;
    }
  }

  function formDemoAlreadySeen() {
    var store = formDemoStorage();
    if (!store) return false;
    try {
      return store.getItem(FORM_HELP_SEEN_KEY) === '1';
    } catch (e2) {
      return false;
    }
  }

  function markFormDemoSeen() {
    var store = formDemoStorage();
    if (!store) return;
    try {
      store.setItem(FORM_HELP_SEEN_KEY, '1');
    } catch (e3) {}
  }

  function formDemoIsOpen() {
    return !!formDemoCurrent;
  }

  function holdPracticeForDemo(hooks) {
    if (!hooks || typeof hooks.onPracticeHold !== 'function') return;
    try { hooks.onPracticeHold(); } catch (e4) {}
  }

  function releasePracticeForDemo(hooks) {
    if (!hooks || typeof hooks.onPracticeRelease !== 'function') return;
    try { hooks.onPracticeRelease(); } catch (e5) {}
  }

  function dismissFormDemo(markSeen) {
    var overlay = formDemoCurrent;
    if (!overlay) return;
    formDemoCurrent = null;
    if (overlay._demoKeyTarget && overlay._demoOnKey) {
      overlay._demoKeyTarget.removeEventListener('keydown', overlay._demoOnKey);
    }
    if (overlay.parentNode) overlay.remove();
    var quizRoot = overlay._demoRoot;
    if (quizRoot) {
      quizRoot.inert = false;
      if (typeof quizRoot.removeAttribute === 'function') quizRoot.removeAttribute('inert');
    }
    if (markSeen) markFormDemoSeen();
    releasePracticeForDemo(overlay._demoHooks);
  }

  function openFormDemo(root, hooks) {
    if (formDemoCurrent) return;
    var host = (typeof document !== 'undefined' && document.body) ? document.body : root;
    if (!host) return;
    var overlay = el('div', 'form-demo-overlay');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', FORM_HELP_LABEL);
    var panel = el('div', 'form-demo-panel');
    panel.tabIndex = -1;
    var bar = el('div', 'form-demo-toolbar');
    var skipBtn = el('button', 'btn btn-ghost form-demo-skip', '跳過');
    skipBtn.type = 'button';
    var closeBtn = el('button', 'btn btn-ghost form-demo-close', '關閉');
    closeBtn.type = 'button';
    function shut(evt) {
      if (evt && evt.preventDefault) evt.preventDefault();
      if (evt && evt.stopPropagation) evt.stopPropagation();
      dismissFormDemo(true);
    }
    skipBtn.addEventListener('click', shut);
    closeBtn.addEventListener('click', shut);
    bar.appendChild(skipBtn);
    bar.appendChild(closeBtn);
    var help = el('div', 'form-demo-help');
    FORM_HELP_LINES.forEach(function (line) {
      help.appendChild(el('p', 'form-demo-line', line));
    });
    panel.appendChild(bar);
    panel.appendChild(help);
    overlay.appendChild(panel);
    function stopBubble(evt) {
      if (evt && evt.stopPropagation) evt.stopPropagation();
    }
    [
      'pointerdown',
      'pointerup',
      'pointercancel',
      'mousedown',
      'mouseup',
      'touchstart',
      'touchend',
      'touchcancel',
      'click',
    ].forEach(function (type) {
      overlay.addEventListener(type, stopBubble);
    });
    overlay.addEventListener('click', function (evt) {
      if (evt && evt.target === overlay) shut(evt);
    });
    var focusables = [skipBtn, closeBtn];
    function onKey(evt) {
      if (!evt || formDemoCurrent !== overlay) return;
      if (evt.key === 'Escape') {
        shut(evt);
        return;
      }
      if (evt.key !== 'Tab') return;
      var active = document.activeElement;
      var backward = !!evt.shiftKey;
      var edge = backward ? focusables[0] : focusables[focusables.length - 1];
      var next = backward ? focusables[focusables.length - 1] : focusables[0];
      if (active === edge || !nodeInside(overlay, active)) {
        if (evt.preventDefault) evt.preventDefault();
        if (next && next.focus) next.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    overlay._demoOnKey = onKey;
    overlay._demoKeyTarget = document;
    overlay._demoRoot = root || null;
    overlay._demoHooks = hooks || null;
    if (root) {
      root.inert = true;
      if (typeof root.setAttribute === 'function') root.setAttribute('inert', '');
    }
    host.appendChild(overlay);
    formDemoCurrent = overlay;
    holdPracticeForDemo(hooks);
    if (panel.focus) panel.focus();
  }

  function appendFormDemoPrompt(parent, instructionText, root, hooks) {
    var row = el('div', 'form-prompt-row');
    var text = instructionText != null ? String(instructionText) : '';
    if (text) row.appendChild(el('p', 'instruction', text));
    var btn = el('button', 'btn btn-ghost form-demo', FORM_HELP_LABEL);
    btn.type = 'button';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', function (evt) {
      if (evt && evt.preventDefault) evt.preventDefault();
      if (evt && evt.stopPropagation) evt.stopPropagation();
      openFormDemo(root, hooks);
    });
    row.appendChild(btn);
    parent.appendChild(row);
    return row;
  }

  function maybeAutoOpenFormDemo(root, hooks) {
    if (formDemoAlreadySeen()) return;
    openFormDemo(root, hooks);
  }

  /**
   * Q31 handwriting pad. Strokes exist only in this canvas bitmap so the
   * learner can compare them with the Name on the same page. Nothing here
   * is saved, uploaded, or attached to the quiz.
   */
  function mountHandwritingPad(parent) {
    var PAPER = '#f7f4ef';
    var INK = '#1c1917';
    var canvas = document.createElement('canvas');
    canvas.className = 'handwriting-canvas';
    canvas.setAttribute('aria-label', '抄寫');
    if (canvas.style) canvas.style.touchAction = 'none';
    var wrap = el('div', 'handwriting-pad');
    wrap.appendChild(canvas);
    parent.appendChild(wrap);

    var ctx = null;
    try {
      if (typeof canvas.getContext === 'function') ctx = canvas.getContext('2d');
    } catch (e) {
      ctx = null;
    }
    var drawing = false;
    var locked = false;
    var hasStroke = false;
    var last = null;
    var activePointer = null;
    var clearCount = 0;
    canvas.setAttribute('data-clear-count', '0');

    function dpr() {
      var ratio = global.devicePixelRatio;
      return ratio && ratio > 0 ? ratio : 1;
    }

    function layoutSize() {
      var rect = null;
      if (typeof canvas.getBoundingClientRect === 'function') {
        try { rect = canvas.getBoundingClientRect(); } catch (e) { rect = null; }
      }
      var cssW = rect && rect.width > 0 ? rect.width : 0;
      var cssH = rect && rect.height > 0 ? rect.height : 0;
      return { cssW: cssW || 640, cssH: cssH || 280 };
    }

    function paint() {
      if (!ctx) return;
      var size = layoutSize();
      var ratio = dpr();
      var w = Math.max(1, Math.round(size.cssW * ratio));
      var h = Math.max(1, Math.round(size.cssH * ratio));
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = INK;
      ctx.fillStyle = INK;
      ctx.lineWidth = Math.max(2.5, 3.25 * ratio);
    }

    function pointOf(evt) {
      var rect = null;
      if (typeof canvas.getBoundingClientRect === 'function') {
        try { rect = canvas.getBoundingClientRect(); } catch (e2) { rect = null; }
      }
      var width = rect && rect.width ? rect.width : (canvas.width || 1);
      var height = rect && rect.height ? rect.height : (canvas.height || 1);
      var left = rect && rect.left != null ? rect.left : 0;
      var top = rect && rect.top != null ? rect.top : 0;
      var bitmapW = canvas.width || width;
      var bitmapH = canvas.height || height;
      var cx = evt && evt.clientX != null ? evt.clientX : 0;
      var cy = evt && evt.clientY != null ? evt.clientY : 0;
      return {
        x: ((cx - left) / width) * bitmapW,
        y: ((cy - top) / height) * bitmapH,
      };
    }

    function dot(p) {
      if (!ctx || !p) return;
      ctx.beginPath();
      ctx.fillStyle = INK;
      ctx.arc(p.x, p.y, Math.max(1, ctx.lineWidth / 2), 0, Math.PI * 2);
      ctx.fill();
      hasStroke = true;
    }

    function strokeTo(evt) {
      if (!ctx) {
        last = pointOf(evt);
        hasStroke = true;
        return;
      }
      var events = [evt];
      if (evt && typeof evt.getCoalescedEvents === 'function') {
        var extra = evt.getCoalescedEvents();
        if (extra && extra.length) events = extra;
      }
      for (var i = 0; i < events.length; i++) {
        var p = pointOf(events[i]);
        if (last) {
          ctx.beginPath();
          ctx.strokeStyle = INK;
          ctx.moveTo(last.x, last.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        last = p;
      }
      hasStroke = true;
    }

    function onDown(evt) {
      if (locked) return;
      if (evt && evt.button != null && evt.button !== 0) return;
      if (!hasStroke) paint();
      drawing = true;
      activePointer = evt && evt.pointerId != null ? evt.pointerId : null;
      if (canvas.setPointerCapture && evt && evt.pointerId != null) {
        try { canvas.setPointerCapture(evt.pointerId); } catch (e) { /* ignore */ }
      }
      last = null;
      strokeTo(evt);
      dot(pointOf(evt));
      if (evt && evt.preventDefault) evt.preventDefault();
    }

    function samePointer(evt) {
      if (activePointer == null || !evt || evt.pointerId == null) return true;
      return evt.pointerId === activePointer;
    }

    function onMove(evt) {
      if (!drawing || locked || !samePointer(evt)) return;
      strokeTo(evt);
      if (evt && evt.preventDefault) evt.preventDefault();
    }

    function onUp(evt) {
      if (!samePointer(evt)) return;
      drawing = false;
      last = null;
      activePointer = null;
    }

    canvas.addEventListener('pointerdown', onDown, { passive: false });
    canvas.addEventListener('pointermove', onMove, { passive: false });
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('contextmenu', function (evt) {
      if (evt && evt.preventDefault) evt.preventDefault();
    });

    paint();
    if (typeof global.ResizeObserver === 'function') {
      try {
        var observer = new global.ResizeObserver(function () {
          if (!hasStroke && !locked) paint();
        });
        observer.observe(canvas);
      } catch (e) { /* layout observer is optional */ }
    }

    return {
      canvas: canvas,
      clear: function () {
        drawing = false;
        last = null;
        activePointer = null;
        hasStroke = false;
        clearCount += 1;
        canvas.setAttribute('data-clear-count', String(clearCount));
        paint();
      },
      lock: function () {
        locked = true;
        drawing = false;
        canvas.className = 'handwriting-canvas is-locked';
      },
      unlock: function () {
        locked = false;
        canvas.className = 'handwriting-canvas';
      },
    };
  }

  /**
   * Q32 checks on submit only. check_timing, submit_button, and
   * check_while_selecting have to match the shipped quiz. selection_end
   * is not read, so a pointer release cannot grade.
   */
  function highlightChecksOnSubmit(slide) {
    if (!slide || typeof slide !== 'object') return false;
    if (slide.check_timing !== 'on_submit') return false;
    if (slide.submit_button !== true) return false;
    if (slide.check_while_selecting !== false) return false;
    return true;
  }

  function highlightChildList(node) {
    if (!node) return [];
    var live = node.childNodes != null ? node.childNodes : (node.children || []);
    var out = [];
    for (var i = 0; i < live.length; i++) out.push(live[i]);
    return out;
  }

  function isHighlightText(node) {
    if (!node) return false;
    if (node.nodeType === 3) return true;
    return node.tagName === '#text';
  }

  function highlightNodeText(node) {
    if (!node) return '';
    if (typeof node.nodeValue === 'string') return node.nodeValue;
    if (node.tagName === '#text') return node.textContent || '';
    return '';
  }

  function setHighlightNodeText(node, text) {
    if (!node) return;
    try { node.nodeValue = text; } catch (e) {}
    if (node.nodeType === 3 || node.tagName === '#text') node.textContent = text;
  }

  function insertHighlightNode(parent, node, ref) {
    if (!parent || !node) return;
    if (typeof parent.insertBefore === 'function') {
      parent.insertBefore(node, ref || null);
      return;
    }
    if (node.parentNode && node.parentNode.children) {
      var old = node.parentNode.children;
      var oldAt = old.indexOf(node);
      if (oldAt !== -1) old.splice(oldAt, 1);
    }
    node.parentNode = parent;
    var list = parent.children;
    if (!list) return;
    if (!ref) {
      list.push(node);
      return;
    }
    var at = list.indexOf(ref);
    if (at < 0) list.push(node);
    else list.splice(at, 0, node);
  }

  function removeHighlightNode(node) {
    if (!node) return;
    if (typeof node.remove === 'function') {
      node.remove();
      return;
    }
    if (node.parentNode && typeof node.parentNode.removeChild === 'function') {
      node.parentNode.removeChild(node);
    }
  }

  function collectHighlightTextNodes(root) {
    var out = [];
    function walk(node) {
      var kids = highlightChildList(node);
      for (var i = 0; i < kids.length; i++) {
        if (isHighlightText(kids[i])) out.push(kids[i]);
        else walk(kids[i]);
      }
    }
    walk(root);
    return out;
  }

  function isHighlightMark(node) {
    if (!node || isHighlightText(node)) return false;
    var cls = node.className != null ? String(node.className) : '';
    return cls.indexOf('form-highlight-mark') !== -1;
  }

  function mergeHighlightText(node) {
    if (!node || isHighlightText(node)) return;
    var kids = highlightChildList(node);
    for (var i = 0; i < kids.length; i++) {
      if (!isHighlightText(kids[i])) mergeHighlightText(kids[i]);
    }
    kids = highlightChildList(node);
    var at = 0;
    while (at < kids.length - 1) {
      if (isHighlightText(kids[at]) && isHighlightText(kids[at + 1])) {
        setHighlightNodeText(kids[at], highlightNodeText(kids[at]) + highlightNodeText(kids[at + 1]));
        removeHighlightNode(kids[at + 1]);
        kids = highlightChildList(node);
        continue;
      }
      at++;
    }
  }

  function clearPassageHighlight(passage) {
    if (!passage) return;
    var marks = [];
    function walk(node) {
      var kids = highlightChildList(node);
      for (var i = 0; i < kids.length; i++) {
        if (isHighlightMark(kids[i])) marks.push(kids[i]);
        else if (!isHighlightText(kids[i])) walk(kids[i]);
      }
    }
    walk(passage);
    for (var m = 0; m < marks.length; m++) {
      var mark = marks[m];
      var parent = mark.parentNode;
      var text = '';
      var parts = collectHighlightTextNodes(mark);
      for (var p = 0; p < parts.length; p++) text += highlightNodeText(parts[p]);
      if (parent) insertHighlightNode(parent, document.createTextNode(text), mark);
      removeHighlightNode(mark);
    }
    mergeHighlightText(passage);
  }

  function wrapHighlightSlice(textNode, start, end) {
    var full = highlightNodeText(textNode);
    var before = full.slice(0, start);
    var mid = full.slice(start, end);
    var after = full.slice(end);
    var parent = textNode.parentNode;
    if (!parent || !mid) return;
    if (before) insertHighlightNode(parent, document.createTextNode(before), textNode);
    var mark = document.createElement('span');
    mark.className = 'form-highlight-mark';
    mark.appendChild(document.createTextNode(mid));
    insertHighlightNode(parent, mark, textNode);
    if (after) insertHighlightNode(parent, document.createTextNode(after), textNode);
    removeHighlightNode(textNode);
  }

  /** Offsets are used only when they reproduce the selected string. */
  function highlightPiecesFromRange(passage, range, text) {
    if (!range || !passage || !text) return null;
    var startNode = range.startContainer;
    var endNode = range.endContainer;
    if (!isHighlightText(startNode) || !isHighlightText(endNode)) return null;
    if (!nodeInside(passage, startNode) || !nodeInside(passage, endNode)) return null;
    var nodes = collectHighlightTextNodes(passage);
    var startIdx = nodes.indexOf(startNode);
    var endIdx = nodes.indexOf(endNode);
    if (startIdx < 0 || endIdx < startIdx) return null;
    var pieces = [];
    for (var i = startIdx; i <= endIdx; i++) {
      var nodeText = highlightNodeText(nodes[i]);
      var lo = i === startIdx ? range.startOffset : 0;
      var hi = i === endIdx ? range.endOffset : nodeText.length;
      if (typeof lo !== 'number' || typeof hi !== 'number') return null;
      if (lo < 0 || hi > nodeText.length || lo > hi) return null;
      if (lo < hi) pieces.push({ node: nodes[i], start: lo, end: hi });
    }
    var built = '';
    for (var j = 0; j < pieces.length; j++) {
      built += highlightNodeText(pieces[j].node).slice(pieces[j].start, pieces[j].end);
    }
    if (built !== text) return null;
    return pieces;
  }

  function highlightPiecesFromString(passage, text) {
    var nodes = collectHighlightTextNodes(passage);
    var full = '';
    var map = [];
    for (var i = 0; i < nodes.length; i++) {
      var part = highlightNodeText(nodes[i]);
      map.push({ node: nodes[i], from: full.length, text: part });
      full += part;
    }
    var at = full.indexOf(text);
    if (at < 0) return null;
    var end = at + text.length;
    var pieces = [];
    for (var j = 0; j < map.length; j++) {
      var item = map[j];
      var lo = item.from > at ? item.from : at;
      var hi = item.from + item.text.length < end ? item.from + item.text.length : end;
      if (lo < hi) pieces.push({ node: item.node, start: lo - item.from, end: hi - item.from });
    }
    return pieces.length ? pieces : null;
  }

  /** Character index of this selection. Offsets count only if they match the string. */
  function locateHighlightIndex(passage, text, range) {
    var pieces = highlightPiecesFromRange(passage, range, text);
    if (pieces && pieces.length) {
      var nodes = collectHighlightTextNodes(passage);
      var full = 0;
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i] === pieces[0].node) return full + pieces[0].start;
        full += highlightNodeText(nodes[i]).length;
      }
    }
    var plain = '';
    var plainNodes = collectHighlightTextNodes(passage);
    for (var j = 0; j < plainNodes.length; j++) plain += highlightNodeText(plainNodes[j]);
    return plain.indexOf(text);
  }

  function highlightPiecesAt(passage, text, index) {
    if (!passage || !text || typeof index !== 'number' || index < 0) return null;
    var nodes = collectHighlightTextNodes(passage);
    var full = '';
    var map = [];
    for (var i = 0; i < nodes.length; i++) {
      var part = highlightNodeText(nodes[i]);
      map.push({ node: nodes[i], from: full.length, text: part });
      full += part;
    }
    if (full.slice(index, index + text.length) !== text) return null;
    var end = index + text.length;
    var pieces = [];
    for (var j = 0; j < map.length; j++) {
      var item = map[j];
      var lo = item.from > index ? item.from : index;
      var hi = item.from + item.text.length < end ? item.from + item.text.length : end;
      if (lo < hi) pieces.push({ node: item.node, start: lo - item.from, end: hi - item.from });
    }
    return pieces.length ? pieces : null;
  }

  /**
   * Draw the snapshotted span without changing passage characters or breaks.
   * index is into the passage text, ignoring line-break elements.
   */
  function paintPassageHighlight(passage, text, index) {
    clearPassageHighlight(passage);
    if (!passage || typeof text !== 'string' || text === '') return;
    var pieces = highlightPiecesAt(passage, text, index) || highlightPiecesFromString(passage, text);
    if (!pieces) return;
    for (var i = pieces.length - 1; i >= 0; i--) {
      wrapHighlightSlice(pieces[i].node, pieces[i].start, pieces[i].end);
    }
  }

  function readPassageSelection(passageEl) {
    var text = highlightSelectionText(passageEl);
    if (typeof text !== 'string' || text === '') return null;
    var range = null;
    try {
      var sel = null;
      if (typeof document !== 'undefined' && document.getSelection) sel = document.getSelection();
      else if (global.getSelection) sel = global.getSelection();
      if (sel && sel.rangeCount && sel.getRangeAt) range = sel.getRangeAt(0);
    } catch (e) {
      range = null;
    }
    return { text: text, range: range };
  }

  function findQuizFeedback(root) {
    var found = null;
    function walk(node) {
      if (!node || found) return;
      var cls = node.className != null ? String(node.className) : '';
      if (cls.indexOf('quiz-feedback') !== -1) {
        found = node;
        return;
      }
      var kids = highlightChildList(node);
      for (var i = 0; i < kids.length; i++) walk(kids[i]);
    }
    walk(root);
    return found;
  }

  function clearBadFeedback(root) {
    var feedback = findQuizFeedback(root);
    if (!feedback) return;
    var cls = feedback.className != null ? String(feedback.className) : '';
    if (cls.indexOf('bad') === -1) return;
    feedback.className = 'quiz-feedback';
    feedback.textContent = '';
  }

  /**
   * Q32 highlight page. Grade only when 提交 is pressed.
   * The graded string is the last non-empty selection inside the passage,
   * kept even if the phone dismisses the native selection before the click.
   * A collapsed selection does not wipe that snapshot. A new selection
   * inside the passage replaces it. A miss stays on this passage and the
   * button stays enabled. An open help overlay does not grade.
   */
  function mountHighlightSlide(parent, quiz, slide, onCorrect, onWrong, root, hooks) {
    var instruction = slide && slide.instruction != null ? String(slide.instruction) : '';
    if (quiz && quiz.objective === 'form_familiarity') {
      appendFormDemoPrompt(parent, instruction, root, hooks);
    } else if (instruction) {
      parent.appendChild(el('p', 'instruction', instruction));
    }
    if (slide && slide.show_name === true) {
      var shown = slide.name != null ? String(slide.name) : highlightExpectedText(quiz, slide);
      if (shown) parent.appendChild(el('p', 'writing-target form-name', shown));
    }
    var picked = pickHighlightPassage(slide && slide.passages);
    var passage = el('div', 'highlight-passage');
    passage.setAttribute('lang', 'ja');
    if (picked && picked.segment != null) passage.setAttribute('data-segment', String(picked.segment));
    appendHighlightPassage(passage, picked && picked.text != null ? picked.text : '');
    parent.appendChild(passage);

    var expected = highlightExpectedText(quiz, slide);
    var wrongMsg = slide && slide.feedback_wrong != null && String(slide.feedback_wrong) !== ''
      ? String(slide.feedback_wrong)
      : String.fromCodePoint(0x7bc4, 0x570d, 0x4e0d, 0x5c0d);
    var disposed = false;
    var passed = false;
    var submitBtn = null;
    var snapshot = '';
    var haveSnapshot = false;
    var snapshotIndex = -1;
    var gestureBase = null;
    var painting = false;
    var doc = document;

    function eventHitsHelp(evt) {
      if (formDemoIsOpen()) return true;
      var node = evt && evt.target;
      while (node) {
        var cls = node.className != null ? String(node.className) : '';
        if (cls.indexOf('form-demo-overlay') !== -1) return true;
        node = node.parentNode;
      }
      return false;
    }

    function showSnapshot() {
      if (painting) return;
      painting = true;
      try {
        if (haveSnapshot && snapshot) paintPassageHighlight(passage, snapshot, snapshotIndex);
        else clearPassageHighlight(passage);
      } catch (e) {
        // A mark is only a reminder. Grading still uses the snapshot string.
      }
      painting = false;
    }

    function rememberLive() {
      var read = readPassageSelection(passage);
      if (!read || !read.text) return false;
      snapshot = read.text;
      haveSnapshot = true;
      snapshotIndex = locateHighlightIndex(passage, read.text, read.range || null);
      return true;
    }

    function gradeNow() {
      if (disposed || passed || formDemoIsOpen()) return;
      var selected = haveSnapshot ? snapshot : '';
      if (typeof selected !== 'string' || selected === '') {
        if (onWrong) onWrong(wrongMsg);
        return;
      }
      if (gradeHighlightSelection(selected, expected)) {
        passed = true;
        if (submitBtn) submitBtn.disabled = true;
        if (onCorrect) onCorrect();
        return;
      }
      if (onWrong) onWrong(wrongMsg);
    }

    function onSubmit(evt) {
      if (evt && evt.preventDefault) evt.preventDefault();
      if (disposed || passed || eventHitsHelp(evt)) return;
      gradeNow();
    }

    // A collapsed selectionchange after 提交 must not drop the snapshot.
    // Only a new non-empty range inside the passage replaces it.
    function onSelectionChange() {
      if (disposed || passed || formDemoIsOpen() || painting) return;
      var read = readPassageSelection(passage);
      var text = read && read.text ? read.text : '';
      if (!text) {
        if (haveSnapshot) showSnapshot();
        return;
      }
      if (gestureBase != null && text === gestureBase) return;
      var changed = !haveSnapshot || snapshot !== text;
      gestureBase = null;
      snapshot = text;
      haveSnapshot = true;
      snapshotIndex = locateHighlightIndex(passage, text, read.range || null);
      if (changed) clearBadFeedback(root);
    }

    function beginPassageSelection() {
      var read = readPassageSelection(passage);
      gestureBase = read && read.text ? read.text : '';
      snapshot = '';
      haveSnapshot = false;
      snapshotIndex = -1;
      clearPassageHighlight(passage);
      clearBadFeedback(root);
    }

    function onPointerDown(evt) {
      if (disposed || passed || formDemoIsOpen() || eventHitsHelp(evt)) return;
      var target = evt && evt.target;
      if (nodeInside(passage, target)) {
        beginPassageSelection();
        return;
      }
      if (submitBtn && (target === submitBtn || nodeInside(submitBtn, target))) {
        // Save the string only. Drawing here changes the passage during the
        // tap and can swallow the click that follows on iPhone.
        gestureBase = null;
        rememberLive();
      }
    }

    if (highlightChecksOnSubmit(slide)) {
      var actions = el('div', 'form-highlight-actions');
      submitBtn = el('button', 'btn btn-primary form-highlight-submit', FORM_SUBMIT_LABEL);
      submitBtn.type = 'button';
      submitBtn.addEventListener('click', onSubmit);
      actions.appendChild(submitBtn);
      parent.appendChild(actions);
      doc.addEventListener('selectionchange', onSelectionChange);
      doc.addEventListener('pointerdown', onPointerDown, true);
      doc.addEventListener('mousedown', onPointerDown, true);
      doc.addEventListener('touchstart', onPointerDown, true);
    }

    if (quiz && quiz.objective === 'form_familiarity') maybeAutoOpenFormDemo(root, hooks);

    return function dispose() {
      disposed = true;
      if (submitBtn) submitBtn.removeEventListener('click', onSubmit);
      doc.removeEventListener('selectionchange', onSelectionChange);
      doc.removeEventListener('pointerdown', onPointerDown, true);
      doc.removeEventListener('mousedown', onPointerDown, true);
      doc.removeEventListener('touchstart', onPointerDown, true);
    };
  }

  function run(quiz, root, hooks) {
    hooks = hooks || {};
    dismissFormDemo();
    root.innerHTML = '';
    if (quiz && quiz.objective === HEAR_TAP_OBJECTIVE) root.classList.add('hear-tap-quiz');
    else if (root.classList) root.classList.remove('hear-tap-quiz');
    if (typeof document !== 'undefined' && document.body && document.body.classList) {
      if (quiz && quiz.objective === SOUNDING_SPLIT_CHOICE_OBJECTIVE) document.body.classList.add('q53-quiz');
      else document.body.classList.remove('q53-quiz');
      if (quiz && quiz.objective === SOUNDING_SPEAK_OBJECTIVE) document.body.classList.add('q54-quiz');
      else document.body.classList.remove('q54-quiz');
      if (quiz && quiz.objective === PASSAGE_YIFA_SCENE_OBJECTIVE) document.body.classList.add('q58-quiz');
      else document.body.classList.remove('q58-quiz');
    }
    const slides = prepareSlides(quiz);
    let idx = 0;
    let disposeRecorder = null;
    let disposeHighlight = null;
    let soundingAudio = null;
    let hearTapAudio = null;
    let hearTapMissTimer = null;
    let listenSequenceAudio = null;
    let listenSequenceTimer = null;
    let q6NextTimer = null;
    let q6Epoch = 0;
    let combinedImageTimer = null;
    let combinedImageEpoch = 0;
    let linkObserver = null;
    function cancelQ6Next() {
      q6Epoch += 1;
      if (q6NextTimer != null) {
        clearTimeout(q6NextTimer);
        q6NextTimer = null;
      }
    }
    function cancelCombinedImage() {
      combinedImageEpoch += 1;
      if (combinedImageTimer != null) {
        clearTimeout(combinedImageTimer);
        combinedImageTimer = null;
      }
    }
    function releaseListenSequence() {
      if (listenSequenceTimer) {
        clearTimeout(listenSequenceTimer);
        listenSequenceTimer = null;
      }
      if (!listenSequenceAudio) return;
      try { listenSequenceAudio.pause(); } catch (errListen) { /* leaving the question stops the chunk */ }
      listenSequenceAudio = null;
    }
    function releaseSoundingAudio() {
      if (!soundingAudio) return;
      try { soundingAudio.pause(); } catch (errAudio) { /* leaving the question stops the chunk */ }
      soundingAudio = null;
    }
    function releaseHearTapAudio() {
      if (hearTapMissTimer) {
        clearTimeout(hearTapMissTimer);
        hearTapMissTimer = null;
      }
      if (!hearTapAudio) return;
      try { hearTapAudio.pause(); } catch (errHear) { /* leaving the sentence stops the clip */ }
      hearTapAudio = null;
    }
    const status = el('div', 'quiz-status');
    const body = el('div', 'quiz-body');
    const feedback = el('div', 'quiz-feedback');
    const reportNode = mountReport(quiz, hooks);
    root.appendChild(status);
    root.appendChild(body);
    root.appendChild(feedback);
    root.appendChild(reportNode);

    function setStatus() {
      var objectiveText = quiz.objective || '';
      if (quiz.objective === 'yifa_to_spoken_target') objectiveText = YIFA_STEP_LABEL;
      else if (quiz.objective === 'name_to_spoken_target') objectiveText = NAME_SPOKEN_STEP_LABEL;
      else if (quiz.objective === CLOZE_SPEAK_OBJECTIVE) objectiveText = CLOZE_SPEAK_STEP_LABEL;
      else if (quiz.objective === MIXED_STEM_OBJECTIVE) objectiveText = MIXED_STEM_STEP_LABEL;
      else if (quiz.objective === SOUNDING_MEANING_OBJECTIVE) objectiveText = SOUNDING_MEANING_STEP_LABEL;
      else if (quiz.objective === OBJECT_DESCRIPTION_OBJECTIVE) objectiveText = OBJECT_DESCRIPTION_STEP_LABEL;
      else if (quiz.objective === NATIVE_MEANING_OBJECTIVE) objectiveText = NATIVE_MEANING_STEP_LABEL;
      else if (quiz.objective === COMBINED_IMAGE_OBJECTIVE) objectiveText = COMBINED_IMAGE_STEP_LABEL;
      else if (quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE) objectiveText = SOUNDING_MNEMONIC_STEP_LABEL;
      else if (quiz.objective === CONCEPT_BUBBLES_OBJECTIVE) objectiveText = CONCEPT_BUBBLES_STEP_LABEL;
      else if (quiz.objective === COMBINED_MEANING_OBJECTIVE) objectiveText = COMBINED_MEANING_STEP_LABEL;
      else if (quiz.objective === COMBINED_SOUNDING_BUBBLES_OBJECTIVE) objectiveText = COMBINED_SOUNDING_BUBBLES_STEP_LABEL;
      else if (quiz.objective === LISTEN_SOUNDING_PIECES_OBJECTIVE) objectiveText = LISTEN_SOUNDING_PIECES_STEP_LABEL;
      else if (quiz.objective === COMBINED_SOUNDING_OBJECT_OBJECTIVE) objectiveText = COMBINED_SOUNDING_OBJECT_STEP_LABEL;
      else if (quiz.objective === PASSAGE_YIFA_SCENE_OBJECTIVE) objectiveText = PASSAGE_YIFA_SCENE_STEP_LABEL;
      else if (quiz.objective === YIFA_LINK_OBJECTIVE) objectiveText = YIFA_LINK_STEP_LABEL;
      else if (quiz.objective === SOUNDING_SPLIT_LINK_OBJECTIVE) objectiveText = SOUNDING_SPLIT_LINK_STEP_LABEL;
      else if (quiz.objective === SOUNDING_SPLIT_CHOICE_OBJECTIVE) objectiveText = SOUNDING_SPLIT_CHOICE_STEP_LABEL;
      else if (quiz.objective === SOUNDING_SPEAK_OBJECTIVE) objectiveText = SOUNDING_SPEAK_STEP_LABEL;
      else if (quiz.objective === HEAR_TAP_OBJECTIVE) objectiveText = HEAR_TAP_STEP_LABEL;
      else if (quiz.objective === LISTEN_SEQUENCE_OBJECTIVE) objectiveText = LISTEN_SEQUENCE_STEP_LABEL;
      else if (quiz.objective === TYPE3_OBJECTIVE) objectiveText = type3Writing(quiz);
      else if (isYueExampleQuiz(quiz)) objectiveText = yueExampleStepLabel(quiz);
      else if (quiz.objective === MIXED_PICK_OBJECTIVE) objectiveText = MIXED_PICK_STEP_LABEL;
      else if (quiz.objective === MIXED_CLASSIFY_OBJECTIVE) objectiveText = MIXED_CLASSIFY_STEP_LABEL;
      else if (quiz.objective === PALACE_OBJECTIVE) objectiveText = PALACE_STEP_LABEL;
      else if (quiz.objective === 'example_sentences_listening') objectiveText = OBJECTIVE_LABELS.example_sentences_listening;
      status.textContent =
        objectiveText +
        (quiz.level != null ? ' · Level ' + quiz.level : '') +
        ' · 步驟 ' +
        (idx + 1) +
        '/' +
        slides.length;
    }

    function finishPass(delayMs) {
      dismissFormDemo();
      if (typeof quiz._palaceCommit === 'function') {
        var commitPalace = quiz._palaceCommit;
        quiz._palaceCommit = null;
        try { commitPalace(); } catch (errPalace) { /* progress must not block the queue */ }
      }
      feedback.textContent = '正確！';
      feedback.className = 'quiz-feedback ok';
      var wait = delayMs == null ? 400 : delayMs;
      setTimeout(() => hooks.onPass && hooks.onPass(quiz), wait);
    }

    function showFail(msg) {
      feedback.textContent = msg || '再試一次';
      feedback.className = 'quiz-feedback bad';
      // Ten combined images are taller than the screen. Keep 「唔啱」 in view
      // for this quiz only. Other quizzes keep the in-flow feedback line.
      if (quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE) feedback.classList.add('q42-fail');
      if (quiz.objective === LISTEN_SOUNDING_PIECES_OBJECTIVE && idx === 3) feedback.classList.add('q42-fail');
      if (quiz.objective === CONCEPT_BUBBLES_OBJECTIVE || quiz.objective === COMBINED_MEANING_OBJECTIVE || quiz.objective === COMBINED_SOUNDING_BUBBLES_OBJECTIVE) feedback.classList.add('q43-fail');
      const fb = quiz.feedback || {};
      if (fb.on_wrong === 'show_correct' || fb.on_wrong === 'show_correct_box' || fb.on_wrong === 'show_correct_sequence') {
        // stay on slide; user can retry
      }
      if (hooks.onFail) hooks.onFail(quiz);
    }

    function releaseRecorder() {
      if (!disposeRecorder) return;
      var dispose = disposeRecorder;
      disposeRecorder = null;
      dispose();
    }

    /** Missing sentence-layer data must not mark the quiz passed. */
    function mountSoftSkip(message) {
      body.appendChild(el('p', 'instruction', message));
      const skip = el('button', 'btn', '跳過');
      skip.type = 'button';
      skip.addEventListener('click', () => {
        if (idx < slides.length - 1) {
          idx++;
          renderSlide();
          return;
        }
        if (hooks.onSkip) hooks.onSkip(quiz);
        else {
          idx++;
          renderSlide();
        }
      });
      body.appendChild(skip);
    }

    function clearFeedback() {
      feedback.className = 'quiz-feedback';
      feedback.textContent = '';
      while (feedback.children && feedback.children.length) feedback.children[0].remove();
    }

    function choiceEntries(list) {
      return (list || []).map(function (raw) {
        return { raw: raw, text: cleanChoiceText(raw) };
      });
    }

    function explanationFor(slide, entry) {
      var map = slide && slide.explanations;
      if (!map || typeof map !== 'object') return '';
      if (map[entry.text] != null && map[entry.text] !== '') return String(map[entry.text]);
      if (entry.raw != null && map[entry.raw] != null && map[entry.raw] !== '') return String(map[entry.raw]);
      return '';
    }

    /**
     * Q26 select_text + multi_select. require_all_correct means the selected
     * set must equal correct[] (same grade as type multi_select). on_tick
     * pass advances. on_cross retry stays on the slide. on_wrong
     * show_only_missed_correct_and_selected_distractor lists explanations
     * for missed correct choices and selected distractors only.
     */
    function showMissedFeatureFeedback(slide, selected, correctEntries, distractorEntries) {
      clearFeedback();
      feedback.className = 'quiz-feedback bad';
      var lines = [];
      correctEntries.forEach(function (entry) {
        if (selected.has(entry.text)) return;
        var why = explanationFor(slide, entry);
        lines.push(why ? '未揀「' + entry.text + '」' + why : '未揀「' + entry.text + '」');
      });
      var correctTexts = new Set(correctEntries.map(function (entry) { return entry.text; }));
      distractorEntries.forEach(function (entry) {
        if (!selected.has(entry.text) || correctTexts.has(entry.text)) return;
        var why = explanationFor(slide, entry);
        lines.push(why ? '錯揀「' + entry.text + '」' + why : '錯揀「' + entry.text + '」');
      });
      if (!lines.length) lines.push('再試一次');
      lines.forEach(function (line) {
        feedback.appendChild(el('p', 'hint', line));
      });
      if (hooks.onFail) hooks.onFail(quiz);
    }

    function mountSelectMulti(slide) {
      var correctEntries = choiceEntries(slide.correct);
      if (!correctEntries.length) {
        mountSoftSkip('呢題未有選項，跳過。');
        return;
      }
      var instruction =
        typeof slide.instruction === 'string' && slide.instruction.trim()
          ? slide.instruction.trim()
          : '請揀晒啱嘅';
      body.appendChild(el('p', 'instruction', instruction));
      var correctSet = new Set(correctEntries.map(function (entry) { return entry.text; }));
      var distractorEntries = choiceEntries(slide.distractors);
      var pool = correctEntries.concat(distractorEntries);
      var ordered = slide.shuffle === false ? pool : shuffle(pool);
      var selected = new Set();
      var list = el('div', 'choices');
      ordered.forEach(function (entry) {
        var b = el('button', 'btn choice', entry.text);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (selected.has(entry.text)) {
            selected.delete(entry.text);
            b.classList.remove('selected');
          } else {
            selected.add(entry.text);
            b.classList.add('selected');
          }
        });
        list.appendChild(b);
      });
      body.appendChild(list);
      var submit = el('button', 'btn btn-primary', '確認');
      submit.type = 'button';
      submit.addEventListener('click', function () {
        var exact =
          selected.size === correctSet.size &&
          Array.from(selected).every(function (item) { return correctSet.has(item); });
        if (exact) {
          idx++;
          renderSlide();
          return;
        }
        var fb = quiz.feedback || {};
        if (fb.on_wrong === 'show_only_missed_correct_and_selected_distractor') {
          showMissedFeatureFeedback(slide, selected, correctEntries, distractorEntries);
          return;
        }
        showFail('未全對。正確：' + Array.from(correctSet).join(' / '));
      });
      body.appendChild(submit);
    }

    /**
     * Q27 group_audio. Stem is slide.instruction. Items are audio-only tiles
     * (no Japanese, no L1). Tap 播放 to hear the full file at slide.rate
     * (default 1, no passage window). Tap 揀, then tap a box — or tap 未分類
     * to send it back. require_all_placed blocks 確認 until every item is in
     * a box. on_wrong return_only_misplaced puts only misplaced items back in
     * the pool. on_cross retry stays on this slide and does not complete.
     */
    function mountGroupAudio(slide) {
      function hasClass(node, cls) {
        if (!node) return false;
        if (node.classList && node.classList.contains && node.classList.contains(cls)) return true;
        return String(node.className || '').split(/\s+/).indexOf(cls) !== -1;
      }

      function eventHitsItem(evt) {
        var node = evt && evt.target;
        while (node) {
          if (hasClass(node, 'group-item') || hasClass(node, 'group-play') || hasClass(node, 'group-select')) {
            return true;
          }
          node = node.parentNode;
        }
        return false;
      }

      // HTMLCollection has no forEach in some browsers. Index loops work for
      // both a live collection and the array used by the node tests.
      function eachChild(node, fn) {
        var list = node && node.children;
        if (!list || typeof list.length !== 'number') return;
        for (var i = 0; i < list.length; i++) fn(list[i]);
      }

      function firstTag(node, tag) {
        var found = null;
        (function walk(n) {
          if (found || !n) return;
          if (n.tagName === tag) {
            found = n;
            return;
          }
          eachChild(n, walk);
        })(node);
        return found;
      }

      var rate = slide.rate != null ? slide.rate : 1;
      var requireAll = slide.require_all_placed === true;
      var items = [];
      (slide.items || []).forEach(function (raw) {
        if (!raw || raw.id == null || raw.id === '') return;
        items.push({
          id: String(raw.id),
          audio: raw.audio || '',
          correct_box: raw.correct_box == null ? '' : String(raw.correct_box),
        });
      });
      var boxes = [];
      (slide.boxes || []).forEach(function (raw) {
        if (!raw || raw.id == null || raw.id === '') return;
        boxes.push({
          id: String(raw.id),
          label: raw.label != null ? String(raw.label) : String(raw.id),
        });
      });
      var ordered = slide.shuffle === false ? items.slice() : shuffle(items);
      var placement = {};
      items.forEach(function (item) { placement[item.id] = null; });
      var selectedId = null;
      var tileById = {};
      var selectById = {};
      var audioById = {};
      var boxItemsEl = {};
      var boxWrap = {};
      var emptyNote = {};

      var instruction =
        typeof slide.instruction === 'string' && slide.instruction.trim()
          ? slide.instruction.trim()
          : '聽每一句，放入對應嘅格';
      body.appendChild(el('p', 'instruction', instruction));
      body.appendChild(el('p', 'hint group-hint', '播放 → 揀 → 撳箱。要放返就撳「未分類」。'));
      var progress = el('p', 'group-progress', '');
      progress.setAttribute('aria-live', 'polite');
      body.appendChild(progress);

      var poolWrap = el('div', 'group-pool-wrap');
      poolWrap.setAttribute('data-drop', 'pool');
      poolWrap.setAttribute('tabindex', '0');
      var poolLabel = el('p', 'group-pool-label', '未分類');
      var poolEl = el('div', 'group-pool');
      poolWrap.appendChild(poolLabel);
      poolWrap.appendChild(poolEl);
      body.appendChild(poolWrap);

      var boxRow = el('div', 'group-boxes');
      boxes.forEach(function (box) {
        var wrap = el('div', 'group-box');
        wrap.setAttribute('data-box-id', box.id);
        wrap.setAttribute('tabindex', '0');
        var label = el('p', 'group-box-label', box.label);
        var itemsEl = el('div', 'group-box-items');
        itemsEl.setAttribute('data-box-id', box.id);
        var empty = el('p', 'group-empty', '撳此放入');
        itemsEl.appendChild(empty);
        wrap.appendChild(label);
        wrap.appendChild(itemsEl);
        wrap.addEventListener('click', function (evt) {
          if (eventHitsItem(evt)) return;
          placeSelected(box.id);
        });
        wrap.addEventListener('keydown', function (evt) {
          if (!evt || evt.target !== wrap) return;
          if (evt.key !== 'Enter' && evt.key !== ' ') return;
          if (evt.preventDefault) evt.preventDefault();
          placeSelected(box.id);
        });
        boxRow.appendChild(wrap);
        boxWrap[box.id] = wrap;
        boxItemsEl[box.id] = itemsEl;
        emptyNote[box.id] = empty;
      });
      body.appendChild(boxRow);

      ordered.forEach(function (item) {
        var resolved = resolveAudio({ audio: item.audio, rate: rate });
        var audioOpts = { rate: resolved.opts.rate, speaker: true };
        var player = makeAudio(resolved.src, audioOpts);
        var audio = firstTag(player, 'AUDIO');
        var playBtn = firstTag(player, 'BUTTON');
        audioById[item.id] = audio;
        if (playBtn) {
          playBtn.addEventListener('click', function (evt) {
            if (evt && evt.stopPropagation) evt.stopPropagation();
            Object.keys(audioById).forEach(function (otherId) {
              if (otherId === item.id) return;
              var other = audioById[otherId];
              if (other && other.pause) other.pause();
            });
          });
        }
        var selectBtn = el('button', 'btn group-select', '揀');
        selectBtn.type = 'button';
        selectBtn.setAttribute('aria-label', '選取音檔');
        selectBtn.setAttribute('aria-pressed', 'false');
        selectBtn.addEventListener('click', function (evt) {
          if (evt && evt.stopPropagation) evt.stopPropagation();
          selectedId = selectedId === item.id ? null : item.id;
          paintSelection();
        });
        var tile = el('div', 'group-item');
        tile.setAttribute('data-item-id', item.id);
        tile.appendChild(player);
        tile.appendChild(selectBtn);
        tileById[item.id] = tile;
        selectById[item.id] = selectBtn;
        poolEl.appendChild(tile);
      });

      poolWrap.addEventListener('click', function (evt) {
        if (eventHitsItem(evt)) return;
        placeSelected(null);
      });
      poolWrap.addEventListener('keydown', function (evt) {
        if (!evt || evt.target !== poolWrap) return;
        if (evt.key !== 'Enter' && evt.key !== ' ') return;
        if (evt.preventDefault) evt.preventDefault();
        placeSelected(null);
      });

      var note = el('p', 'group-note', '');
      note.setAttribute('aria-live', 'polite');
      var submit = el('button', 'btn btn-primary group-submit', '確認');
      submit.type = 'button';
      submit.addEventListener('click', onSubmit);
      body.appendChild(note);
      body.appendChild(submit);
      paintSelection();
      syncEmpty();
      syncSubmit();

      function paintSelection() {
        items.forEach(function (item) {
          var on = item.id === selectedId;
          var tile = tileById[item.id];
          tile.className = on ? 'group-item selected' : 'group-item';
          if (tile.classList) {
            if (on) tile.classList.add('selected');
            else tile.classList.remove('selected');
          }
          var btn = selectById[item.id];
          btn.textContent = on ? '已揀' : '揀';
          btn.className = on ? 'btn group-select selected' : 'btn group-select';
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        boxes.forEach(function (box) {
          boxWrap[box.id].className = selectedId ? 'group-box armed' : 'group-box';
        });
        poolWrap.className = selectedId ? 'group-pool-wrap armed' : 'group-pool-wrap';
      }

      function syncEmpty() {
        boxes.forEach(function (box) {
          var count = 0;
          eachChild(boxItemsEl[box.id], function (child) {
            if (hasClass(child, 'group-item')) count += 1;
          });
          emptyNote[box.id].hidden = count > 0;
        });
      }

      function syncSubmit() {
        var grade = gradeGroupAudio(items, placement);
        var blocked = requireAll && !grade.allPlaced;
        submit.disabled = blocked;
        submit.setAttribute('aria-disabled', blocked ? 'true' : 'false');
        progress.textContent = '已放 ' + grade.placedIds.length + '/' + items.length;
      }

      function clearGroupNote() {
        note.textContent = '';
        note.className = 'group-note';
      }

      function moveItem(id, boxId) {
        if (!id || !tileById[id]) return;
        if (boxId != null && !boxItemsEl[boxId]) return;
        var same = boxId == null ? placement[id] == null : placement[id] === boxId;
        if (!same) {
          placement[id] = boxId;
          var tile = tileById[id];
          if (tile.remove) tile.remove();
          (boxId == null ? poolEl : boxItemsEl[boxId]).appendChild(tile);
        }
        selectedId = null;
        paintSelection();
        syncEmpty();
        syncSubmit();
        clearGroupNote();
        clearFeedback();
      }

      function placeSelected(boxId) {
        if (!selectedId) return;
        moveItem(selectedId, boxId);
      }

      function onSubmit() {
        var grade = gradeGroupAudio(items, placement);
        if (requireAll && !grade.allPlaced) {
          note.textContent = '請放晒所有音檔先確認';
          note.className = 'group-note';
          clearFeedback();
          return;
        }
        if (grade.ok) {
          idx++;
          renderSlide();
          return;
        }
        var fb = quiz.feedback || {};
        if (fb.on_wrong === 'return_only_misplaced') {
          var next = placementAfterReturnMisplaced(placement, grade);
          items.forEach(function (item) {
            var now = next[item.id] == null || next[item.id] === '' ? null : next[item.id];
            if ((placement[item.id] == null && now == null) || placement[item.id] === now) return;
            placement[item.id] = now;
            var tile = tileById[item.id];
            if (!tile) return;
            if (tile.remove) tile.remove();
            (now == null ? poolEl : boxItemsEl[now]).appendChild(tile);
          });
        }
        selectedId = null;
        paintSelection();
        syncEmpty();
        syncSubmit();
        note.textContent = '有 ' + grade.correctIds.length + ' 個啱，再試一次';
        note.className = 'group-note bad';
        // on_cross retry: stay on this slide. A wrong submit is not a pass.
        // The note above 確認 is the only copy; showFail would repeat it below the button.
        clearFeedback();
        if (hooks.onFail) hooks.onFail(quiz);
      }
    }

    /**
     * Q9 type 3 only. Each clip keeps its play button and gains two choices
     * on the clip: 有 on the left, 無 on the right. There is no 揀 button,
     * no bin, no 未分類 pool, and no 確認 button. Choosing assigns that
     * clip and can be changed until every clip has a choice. The moment
     * all six are chosen, the slide grades. A full match advances the same
     * way group_audio does. on_wrong return_only_misplaced clears only the
     * misplaced choices and leaves the correct ones. The clip order is the
     * order from the first shuffle; a retry does not shuffle again.
     */
    function mountType3ClipChoice(slide) {
      function firstTag(node, tag) {
        var found = null;
        (function walk(n) {
          if (found || !n) return;
          if (n.tagName === tag) {
            found = n;
            return;
          }
          var list = n.children;
          if (!list || typeof list.length !== 'number') return;
          for (var i = 0; i < list.length; i++) walk(list[i]);
        })(node);
        return found;
      }

      var rate = slide.rate != null ? slide.rate : 1;
      var items = [];
      (slide.items || []).forEach(function (raw) {
        if (!raw || raw.id == null || raw.id === '') return;
        items.push({
          id: String(raw.id),
          audio: raw.audio || '',
          correct_box: raw.correct_box == null ? '' : String(raw.correct_box),
        });
      });
      var boxes = [];
      (slide.boxes || []).forEach(function (raw) {
        if (!raw || raw.id == null || raw.id === '') return;
        boxes.push({
          id: String(raw.id),
          label: raw.label != null ? String(raw.label) : String(raw.id),
        });
      });
      var ordered = slide.shuffle === false ? items.slice() : shuffle(items);
      var placement = {};
      items.forEach(function (item) { placement[item.id] = null; });
      var choiceById = {};
      var audioById = {};

      var instruction =
        typeof slide.instruction === 'string' && slide.instruction.trim()
          ? slide.instruction.trim()
          : TYPE3_INSTRUCTION;
      body.appendChild(el('p', 'instruction', instruction));
      var progress = el('p', 'group-progress', '');
      progress.setAttribute('aria-live', 'polite');
      body.appendChild(progress);

      var list = el('div', 'type3-clips');
      ordered.forEach(function (item) {
        var resolved = resolveAudio({ audio: item.audio, rate: rate });
        var player = makeAudio(resolved.src, { rate: resolved.opts.rate, speaker: true });
        var audio = firstTag(player, 'AUDIO');
        var playBtn = firstTag(player, 'BUTTON');
        audioById[item.id] = audio;
        if (playBtn) {
          playBtn.addEventListener('click', function (evt) {
            if (evt && evt.stopPropagation) evt.stopPropagation();
            Object.keys(audioById).forEach(function (otherId) {
              if (otherId === item.id) return;
              var other = audioById[otherId];
              if (other && other.pause) other.pause();
            });
          });
        }
        var choices = el('div', 'type3-choices');
        var buttons = [];
        boxes.forEach(function (box) {
          var btn = el('button', 'btn type3-choice', box.label);
          btn.type = 'button';
          btn.setAttribute('data-box-id', box.id);
          btn.setAttribute('aria-pressed', 'false');
          btn.addEventListener('click', function (evt) {
            if (evt && evt.stopPropagation) evt.stopPropagation();
            choose(item.id, box.id);
          });
          choices.appendChild(btn);
          buttons.push(btn);
        });
        var tile = el('div', 'type3-clip');
        tile.setAttribute('data-item-id', item.id);
        tile.appendChild(player);
        tile.appendChild(choices);
        choiceById[item.id] = buttons;
        list.appendChild(tile);
      });
      body.appendChild(list);

      var note = el('p', 'group-note', '');
      note.setAttribute('aria-live', 'polite');
      body.appendChild(note);
      paint();
      syncProgress(gradeGroupAudio(items, placement));

      function paint() {
        items.forEach(function (item) {
          var chosen = placement[item.id];
          var buttons = choiceById[item.id] || [];
          buttons.forEach(function (btn) {
            var on = chosen != null && chosen !== '' && btn.getAttribute('data-box-id') === String(chosen);
            btn.className = on ? 'btn type3-choice selected' : 'btn type3-choice';
            if (btn.classList) {
              if (on) btn.classList.add('selected');
              else btn.classList.remove('selected');
            }
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      }

      function syncProgress(grade) {
        progress.textContent = '已放 ' + grade.placedIds.length + '/' + items.length;
      }

      function clearGroupNote() {
        note.textContent = '';
        note.className = 'group-note';
      }

      function choose(id, boxId) {
        if (!id || !choiceById[id]) return;
        if (boxId == null || boxId === '') return;
        placement[id] = String(boxId);
        paint();
        clearGroupNote();
        clearFeedback();
        var grade = gradeGroupAudio(items, placement);
        syncProgress(grade);
        if (!grade.allPlaced) return;
        if (grade.ok) {
          idx++;
          renderSlide();
          return;
        }
        var fb = quiz.feedback || {};
        if (fb.on_wrong === 'return_only_misplaced') {
          var next = placementAfterReturnMisplaced(placement, grade);
          items.forEach(function (item) {
            var now = next[item.id] == null || next[item.id] === '' ? null : next[item.id];
            placement[item.id] = now;
          });
          paint();
          syncProgress(gradeGroupAudio(items, placement));
        }
        note.textContent = '有 ' + grade.correctIds.length + ' 個啱，再試一次';
        note.className = 'group-note bad';
        clearFeedback();
        if (hooks.onFail) hooks.onFail(quiz);
      }
    }

    /**
     * Q6 slide 3. Ask one sounding piece at a time, in pieces order.
     * The prompt is that piece. Options are the descriptions only. They
     * shuffle once when the slide is shown and stay in that order while
     * the learner moves from piece to piece. A press is correct when the
     * chosen description belongs to the current piece, wherever it sits.
     * A wrong pick does not reveal the correct description. Every correct
     * pick first floats 「啱」.
     * If it is not the last piece, 「下一題」 appears about 800ms later and
     * only that press asks the next piece. The last piece has no 「下一題」;
     * about 800ms later the quiz moves on. Leaving the slide cancels that
     * wait. A one-option slide (ある) is a last piece.
     * Q56 reuses this slide, except the last piece also waits for 「下一題」
     * and that press goes to slide 4. Q56 also keeps 「啱」 in the page flow,
     * below the options and above 「下一題」. Q6 still floats 「啱」 and keeps
     * its last-piece ending. slide.instruction is not read, so the old
     * ordering sentence stays off.
     */
    function mountSoundingPieces(slide) {
      var pieces = Array.isArray(slide.pieces) ? slide.pieces : [];
      var options = Array.isArray(slide.options) ? slide.options : [];
      var count = pieces.length < options.length ? pieces.length : options.length;
      var step = 0;
      var holding = false;
      var prompt = el('p', 'prompt sounding-piece', count ? String(pieces[0]) : '');
      body.appendChild(prompt);
      var list = el('div', 'choices');
      var items = [];
      for (var i = 0; i < count; i++) {
        items.push({
          pieceIndex: i,
          label: options[i] == null ? '' : String(cleanChoiceText(options[i])),
        });
      }
      var ordered = shuffle(items);
      for (var n = 0; n < ordered.length; n++) {
        (function (item) {
          var button = el('button', 'btn choice', item.label);
          button.type = 'button';
          button.addEventListener('click', function () {
            if (holding) return;
            if (item.pieceIndex !== step) {
              showFail(Q6_PIECE_WRONG);
              return;
            }
            clearFeedback();
            holding = true;
            var isLast = step + 1 >= count;
            var q56Pieces = quiz && quiz.objective === LISTEN_SOUNDING_PIECES_OBJECTIVE;
            var okMark = null;
            if (q56Pieces) {
              // Q56 slide 3 only. Keep 「啱」 in the page, not the Q6 bottom pill.
              okMark = el('p', 'q56-ok', Q6_PIECE_DONE);
              body.appendChild(okMark);
            } else {
              feedback.textContent = Q6_PIECE_DONE;
              feedback.className = 'quiz-feedback ok q6-ok';
            }
            var epoch = q6Epoch;
            q6NextTimer = setTimeout(function () {
              q6NextTimer = null;
              if (epoch !== q6Epoch || !list.parentNode) return;
              var q56LastToImage = isLast && q56Pieces;
              if (isLast && !q56LastToImage) {
                idx = slides.length;
                finishPass(0);
                return;
              }
              var next = el('button', 'btn btn-primary q6-next', Q6_NEXT_LABEL);
              next.type = 'button';
              next.addEventListener('click', function () {
                if (next.parentNode) next.remove();
                if (okMark && okMark.parentNode) okMark.remove();
                holding = false;
                clearFeedback();
                if (q56LastToImage) {
                  idx++;
                  renderSlide();
                  return;
                }
                step += 1;
                if (step < pieces.length) prompt.textContent = String(pieces[step]);
              });
              body.appendChild(next);
            }, Q6_NEXT_DELAY_MS);
          });
          list.appendChild(button);
        })(ordered[n]);
      }
      body.appendChild(list);
    }

    /**
     * order_text: put every option into correct_order (indexes into options).
     * No extra distractors. shuffle false keeps options order; otherwise shuffle.
     * on_wrong show_correct / show_correct_box / show_correct_sequence reveals
     * the official lines, then 「下一題」 continues. A one-item slide is not
     * mounted; prepareSlides already drops it.
     */
    function mountOrderText(slide) {
      var options = Array.isArray(slide.options) ? slide.options : [];
      var items = [];
      for (var i = 0; i < options.length; i++) {
        var raw = options[i] == null ? '' : String(options[i]);
        items.push({ index: i, text: String(cleanChoiceText(raw)) });
      }
      var pool = slide.shuffle === false ? items.slice() : shuffle(items);
      var placed = [];
      var continueBtn = null;
      var instruction =
        typeof slide.instruction === 'string' && slide.instruction.trim()
          ? slide.instruction.trim()
          : '將各截諧音排成正確次序。';
      body.appendChild(el('p', 'instruction', instruction));
      var progress = el('p', 'multi-tap-progress', '');
      body.appendChild(progress);
      var built = el('div', 'choices');
      built.setAttribute('data-order-role', 'built');
      body.appendChild(built);
      body.appendChild(el('p', 'muted', '未排'));
      var poolEl = el('div', 'choices');
      poolEl.setAttribute('data-order-role', 'pool');
      body.appendChild(poolEl);
      var submit = el('button', 'btn btn-primary', '確認');
      submit.type = 'button';
      body.appendChild(submit);

      function correctLines() {
        var order = Array.isArray(slide.correct_order) ? slide.correct_order : [];
        var lines = [];
        for (var n = 0; n < order.length; n++) {
          var at = Number(order[n]);
          var text = '';
          for (var j = 0; j < items.length; j++) {
            if (items[j].index === at) text = items[j].text;
          }
          lines.push(text);
        }
        return lines;
      }

      function paint() {
        built.innerHTML = '';
        poolEl.innerHTML = '';
        placed.forEach(function (item, i) {
          var b = el('button', 'btn choice selected', (i + 1) + '. ' + item.text);
          b.type = 'button';
          b.setAttribute('data-order-index', String(item.index));
          b.addEventListener('click', function () {
            var at = placed.indexOf(item);
            if (at !== -1) placed.splice(at, 1);
            paint();
          });
          built.appendChild(b);
        });
        pool.forEach(function (item) {
          if (placed.indexOf(item) !== -1) return;
          var b = el('button', 'btn choice', item.text);
          b.type = 'button';
          b.setAttribute('data-order-index', String(item.index));
          b.addEventListener('click', function () {
            placed.push(item);
            paint();
          });
          poolEl.appendChild(b);
        });
        progress.textContent = '已排 ' + placed.length + '/' + items.length;
        var ready = placed.length === items.length && items.length > 1;
        submit.disabled = !ready;
        submit.setAttribute('aria-disabled', ready ? 'false' : 'true');
      }

      function revealCorrectOrder() {
        clearFeedback();
        feedback.className = 'quiz-feedback bad';
        feedback.appendChild(el('p', 'hint', '正確次序：'));
        correctLines().forEach(function (line, i) {
          feedback.appendChild(el('p', 'hint', (i + 1) + '. ' + line));
        });
        if (!continueBtn) {
          continueBtn = el('button', 'btn btn-primary', '下一題');
          continueBtn.type = 'button';
          continueBtn.addEventListener('click', function () {
            idx++;
            renderSlide();
          });
          body.appendChild(continueBtn);
        }
        if (hooks.onFail) hooks.onFail(quiz);
      }

      submit.addEventListener('click', function () {
        if (placed.length !== items.length || items.length <= 1) return;
        var chosen = placed.map(function (item) { return item.index; });
        if (gradeOrderText(slide.correct_order, chosen)) {
          idx++;
          renderSlide();
          return;
        }
        var fb = quiz.feedback || {};
        if (
          fb.on_wrong === 'show_correct' ||
          fb.on_wrong === 'show_correct_box' ||
          fb.on_wrong === 'show_correct_sequence'
        ) {
          revealCorrectOrder();
          return;
        }
        showFail('次序不對');
      });
      paint();
    }

    /**
     * Q30 writing_to_sounding. The JSON slide type stays select_text.
     * Stem is the official Name (slide.prompt). Each option is one complete
     * Default sounding, including fullwidth ／, with no extra instruction.
     * Wrong shows only 「諧音不對」 and does not reveal the correct sounding.
     * Right passes. Other select_text objectives stay on the generic path.
     */
    function mountWritingToSounding(slide) {
      var stem = slide && slide.prompt != null ? String(slide.prompt) : '';
      if (stem) body.appendChild(el('p', 'prompt', stem));
      var correct = slide && slide.correct != null ? String(slide.correct) : '';
      var pool = [correct];
      var distractors = slide && slide.distractors ? slide.distractors : [];
      for (var i = 0; i < distractors.length; i++) {
        pool.push(distractors[i] == null ? '' : String(distractors[i]));
      }
      var ordered = slide && slide.shuffle === false ? pool.slice() : shuffle(pool);
      var list = el('div', 'choices');
      ordered.forEach(function (opt) {
        var b = el('button', 'btn choice', opt);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (opt === correct) {
            idx++;
            renderSlide();
          } else {
            showFail('諧音不對');
          }
        });
        list.appendChild(b);
      });
      body.appendChild(list);
    }

    /**
     * Q33 classification slide. Tap a 讀音 card, then tap a bin, or drag the
     * card into a bin. Every clip must be in its correct bin. A miss stays
     * on this slide, shows 分類不對, and marks only cards and bins that are
     * already right. It does not name or move a wrong card.
     */
    function mountContrastClassify(slide) {
      var clips = slide.clips || [];
      var bins = slide.bins || [];
      var placement = {};
      var selected = null;
      var cardByOrdinal = {};
      var slotById = {};
      var binById = {};
      var contrastMarks = [];
      var dragState = null;
      var textCards = false;
      for (var c = 0; c < clips.length; c++) {
        if (clips[c] && clips[c].mixed_sentence) textCards = true;
      }
      if (textCards && slide.instruction) {
        body.appendChild(el('p', 'instruction', String(slide.instruction)));
      }
      var pool = el('div', 'contrast-pool');
      body.appendChild(pool);

      function eventTargetIsPlay(evt) {
        var node = evt && evt.target;
        while (node) {
          if (node.classList && node.classList.contains('contrast-play')) return true;
          node = node.parentNode;
        }
        return false;
      }

      function paintSelection() {
        Object.keys(cardByOrdinal).forEach(function (key) {
          var card = cardByOrdinal[key];
          if (String(selected) === String(key)) card.classList.add('selected');
          else card.classList.remove('selected');
        });
      }

      function place(ordinal, binId) {
        var key = String(ordinal);
        placement[key] = binId;
        var card = cardByOrdinal[key];
        var slot = binId ? slotById[String(binId)] : pool;
        if (card && slot) slot.appendChild(card);
        selected = null;
        paintSelection();
        clearFeedback();
        clearContrastMarks();
      }

      function clearContrastMarks() {
        for (var i = 0; i < contrastMarks.length; i++) {
          if (contrastMarks[i] && contrastMarks[i].remove) contrastMarks[i].remove();
        }
        contrastMarks = [];
      }

      function paintContrastMarks() {
        clearContrastMarks();
        var credit = contrastPartialCredit(placement, clips);
        credit.cards.forEach(function (ordinal) {
          var card = cardByOrdinal[String(ordinal)];
          if (!card) return;
          var mark = el('span', 'contrast-mark', CONTRAST_RIGHT_MARK);
          card.appendChild(mark);
          contrastMarks.push(mark);
        });
        credit.bins.forEach(function (binId) {
          var id = String(binId);
          var bin = binById[id];
          var slot = slotById[id];
          if (!bin) return;
          var mark = el('span', 'contrast-bin-mark', CONTRAST_RIGHT_MARK);
          if (slot && slot.parentNode === bin) bin.insertBefore(mark, slot);
          else bin.appendChild(mark);
          contrastMarks.push(mark);
        });
      }

      function dropTarget(x, y) {
        if (!document.elementFromPoint) return null;
        var node = null;
        try { node = document.elementFromPoint(x, y); } catch (e) { node = null; }
        while (node) {
          if (node.classList && node.classList.contains('contrast-bin')) {
            return { kind: 'bin', id: node.getAttribute('data-bin') };
          }
          if (node.classList && node.classList.contains('contrast-pool')) return { kind: 'pool' };
          node = node.parentNode;
        }
        return null;
      }

      clips.forEach(function (clip) {
        var ordinal = String(clip.ordinal);
        var card = el('div', 'contrast-card');
        card.setAttribute('data-ordinal', ordinal);
        if (clip.mixed_sentence) {
          card.classList.add('contrast-card-text');
          card.appendChild(el('p', 'contrast-mixed-sentence', String(clip.mixed_sentence)));
        } else {
          mountContrastPlayer(card, clip.audio, clip.ordinal);
        }
        cardByOrdinal[ordinal] = card;
        pool.appendChild(card);

        card.addEventListener('pointerdown', function (evt) {
          if (eventTargetIsPlay(evt)) return;
          if (evt && evt.button != null && evt.button !== 0) return;
          dragState = {
            ordinal: ordinal,
            x: evt && evt.clientX != null ? evt.clientX : 0,
            y: evt && evt.clientY != null ? evt.clientY : 0,
            moved: false,
          };
          if (card.setPointerCapture && evt && evt.pointerId != null) {
            try { card.setPointerCapture(evt.pointerId); } catch (e) { /* ignore */ }
          }
        });
        card.addEventListener('pointermove', function (evt) {
          if (!dragState || dragState.ordinal !== ordinal) return;
          var dx = (evt && evt.clientX != null ? evt.clientX : 0) - dragState.x;
          var dy = (evt && evt.clientY != null ? evt.clientY : 0) - dragState.y;
          if (!dragState.moved && dx * dx + dy * dy < 36) return;
          dragState.moved = true;
          card.classList.add('dragging');
          card.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          card.style.zIndex = '4';
        });
        card.addEventListener('pointerup', function (evt) {
          if (!dragState || dragState.ordinal !== ordinal) return;
          var moved = dragState.moved;
          dragState = null;
          card.classList.remove('dragging');
          card.style.transform = '';
          card.style.zIndex = '';
          if (!moved) return;
          card.style.pointerEvents = 'none';
          var target = dropTarget(
            evt && evt.clientX != null ? evt.clientX : 0,
            evt && evt.clientY != null ? evt.clientY : 0
          );
          card.style.pointerEvents = '';
          if (target && target.kind === 'bin') place(ordinal, target.id);
          else if (target && target.kind === 'pool') place(ordinal, null);
          if (document.addEventListener) {
            var ignoreDragClick = function (clickEvt) {
              if (clickEvt.stopPropagation) clickEvt.stopPropagation();
              if (clickEvt.preventDefault) clickEvt.preventDefault();
              document.removeEventListener('click', ignoreDragClick, true);
            };
            document.addEventListener('click', ignoreDragClick, true);
            setTimeout(function () {
              if (document.removeEventListener) document.removeEventListener('click', ignoreDragClick, true);
            }, 0);
          }
        });
        card.addEventListener('click', function (evt) {
          if (eventTargetIsPlay(evt)) return;
          if (evt && evt.stopPropagation) evt.stopPropagation();
          selected = selected === ordinal ? null : ordinal;
          paintSelection();
        });
      });

      var binsWrap = el('div', textCards ? 'contrast-bins contrast-bins-text' : 'contrast-bins');
      bins.forEach(function (binSpec) {
        var bin = el('section', 'contrast-bin');
        bin.setAttribute('data-bin', binSpec.id);
        var heading = el('h2', 'contrast-bin-heading', binSpec.label);
        var slot = el('div', 'contrast-bin-slots');
        bin.appendChild(heading);
        bin.appendChild(slot);
        slotById[String(binSpec.id)] = slot;
        binById[String(binSpec.id)] = bin;
        bin.addEventListener('click', function () {
          if (selected == null) return;
          place(selected, binSpec.id);
        });
        binsWrap.appendChild(bin);
      });
      body.appendChild(binsWrap);
      pool.addEventListener('click', function () {
        if (selected == null) return;
        place(selected, null);
      });

      var submit = el('button', 'btn btn-primary contrast-submit', slide.submit_label || CONTRAST_SUBMIT_LABEL);
      submit.type = 'button';
      var advancing = false;
      submit.addEventListener('click', function () {
        if (advancing || submit.disabled) return;
        if (!gradeContrastClassification(placement, clips)) {
          showFail(slide.fail_message || CONTRAST_FAIL_MESSAGE);
          paintContrastMarks();
          return;
        }
        advancing = true;
        submit.disabled = true;
        var next = slides[idx + 1];
        var moreClassify = !!(next && next.type === 'contrast_classify');
        var doneMessage = slide.success_message ? String(slide.success_message) : CONTRAST_DONE_MESSAGE;
        feedback.textContent = moreClassify ? CONTRAST_NEXT_MESSAGE : doneMessage;
        feedback.className = 'quiz-feedback ok';
        if (moreClassify) {
          setTimeout(function () {
            idx++;
            renderSlide();
          }, CONTRAST_NEXT_DELAY_MS);
          return;
        }
        dismissFormDemo();
        setTimeout(function () {
          if (hooks.onPass) hooks.onPass(quiz);
        }, 400);
      });
      body.appendChild(submit);
      // Q33 does not open the microphone. 跳過 is on every classification
      // page so a learner can leave the whole item. hooks.onSkip advances
      // the queue and does not mark the quiz passed.
      var skip = el('button', 'btn contrast-skip', '跳過');
      skip.type = 'button';
      skip.addEventListener('click', function () {
        if (advancing) return;
        if (!hooks.onSkip) return;
        advancing = true;
        submit.disabled = true;
        skip.disabled = true;
        hooks.onSkip(quiz);
      });
      body.appendChild(skip);
    }

    /**
     * Q38 S1. A 3×5 grid. The current 譯法 is pressable and uncolored until
     * the correct tap. A wrong tap stays on this grid, says 情況不對, and
     * does not mark the answer. Locked cells stay colored and are not
     * buttons. After every 譯法 is locked, the grid is display-only and
     * 「下一題」opens the review embed.
     */
    function mountPalaceGrid(slide) {
      body.appendChild(el('p', 'prompt palace-target', slide.target || ''));
      body.appendChild(el('p', 'instruction', slide.prompt || PALACE_PROMPT));
      var grid = el('div', 'palace-grid');
      var cols = slide.cols || 3;
      grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
      var advancing = false;
      (slide.cells || []).forEach(function (cell) {
        var pressable = !!(cell && cell.pressable);
        var node = el(pressable ? 'button' : 'div', 'palace-cell', cell && cell.text ? cell.text : '');
        if (pressable) {
          node.type = 'button';
          node.classList.add('pressable');
        }
        if (cell && cell.role) node.setAttribute('data-role', cell.role);
        if (cell && cell.index != null) node.setAttribute('data-cell-index', String(cell.index));
        if (!cell || !cell.text) node.classList.add('empty');
        if (cell && cell.colored) {
          node.classList.add('colored');
          if (slide.color) {
            node.style.background = slide.color;
            node.style.borderColor = slide.color;
            node.style.color = '#fff';
          }
        }
        if (pressable) {
          node.addEventListener('click', function () {
            if (advancing) return;
            if (cell.index === slide.correct_index) {
              advancing = true;
              node.classList.add('colored');
              if (slide.color) {
                node.style.background = slide.color;
                node.style.borderColor = slide.color;
                node.style.color = '#fff';
              }
              clearFeedback();
              setTimeout(function () {
                idx++;
                renderSlide();
              }, PALACE_ADVANCE_MS);
              return;
            }
            showFail(slide.fail_message || PALACE_FAIL_MESSAGE);
          });
        }
        grid.appendChild(node);
      });
      body.appendChild(grid);
      if (slide.review) {
        var next = el('button', 'btn btn-primary palace-next', '下一題');
        next.type = 'button';
        next.addEventListener('click', function () {
          if (advancing) return;
          advancing = true;
          idx++;
          renderSlide();
        });
        body.appendChild(next);
      }
    }

    /**
     * Q36. Four blanked Yue choices (display_yue). The learner selects, then 提交.
     * Choosing a line does not grade. Pass only when every line drawn as
     * correct this time is selected and no distractor is. k is 1, 2, or 3,
     * so the required count is not fixed. Any other selection shows the
     * fail line and stays here. The right lines are not marked.
     */
    function mountYifaYueExample(slide) {
      // Q37 v2 sets show_yifa_short false: prompt only, no short-name stem.
      // Q36 leaves the flag unset and still shows 譯法 plus the short name.
      if (slide.show_yifa_short !== false) {
        var label = slide.label || YUE_EXAMPLE_SENSE_LABEL;
        body.appendChild(el('p', 'yifa-sense-label', label));
        body.appendChild(el('p', 'prompt yifa-prompt', slide.yifa_short || ''));
      }
      if (slide.instruction) body.appendChild(el('p', 'instruction', slide.instruction));
      var correct = (slide.correct || []).map(function (text) { return String(text); });
      var distractors = (slide.distractors || []).map(function (text) { return String(text); });
      var options = shuffle(correct.concat(distractors));
      var selected = new Set();
      var list = el('div', 'choices');
      var advancing = false;
      options.forEach(function (opt) {
        var b = el('button', 'btn choice', opt);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (advancing) return;
          if (selected.has(opt)) {
            selected.delete(opt);
            b.classList.remove('selected');
          } else {
            selected.add(opt);
            b.classList.add('selected');
          }
          clearFeedback();
        });
        list.appendChild(b);
      });
      body.appendChild(list);
      var submit = el('button', 'btn btn-primary yue-example-submit', YUE_EXAMPLE_SUBMIT_LABEL);
      submit.type = 'button';
      submit.addEventListener('click', function () {
        if (advancing) return;
        if (gradeYueExampleSelection(selected, correct)) {
          advancing = true;
          idx++;
          renderSlide();
          return;
        }
        showFail(slide.fail_message || YUE_EXAMPLE_FAIL_MESSAGE);
      });
      body.appendChild(submit);
    }

    /**
     * Q40. The mixed stem shows the Japanese chunk already highlighted.
     * One option is selected at a time. 提交 grades that choice. A wrong
     * or empty choice shows the fail line and stays here. The correct
     * option is not marked.
     */
    function mountMixedStemChunkMeaning(slide) {
      var parts = mixedStemHighlightParts(slide.stem, slide.highlight);
      var stem = el('p', 'mixed-stem');
      if (parts.before) stem.appendChild(el('span', 'mixed-stem-before', parts.before));
      if (parts.mark) {
        var mark = el('span', 'mixed-stem-mark', parts.mark);
        mark.setAttribute('data-highlight', parts.mark);
        stem.appendChild(mark);
      }
      if (parts.after) stem.appendChild(el('span', 'mixed-stem-after', parts.after));
      body.appendChild(stem);
      if (slide.instruction) body.appendChild(el('p', 'instruction', slide.instruction));
      var correct = slide.correct != null ? String(slide.correct) : '';
      var options = Array.isArray(slide.options) && slide.options.length
        ? slide.options.map(function (text) { return String(text); })
        : shuffle([correct].concat(slide.distractors || []));
      var selected = '';
      var buttons = [];
      var list = el('div', 'choices');
      var advancing = false;
      options.forEach(function (opt) {
        var b = el('button', 'btn choice', opt);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (advancing) return;
          if (selected === opt) {
            selected = '';
            b.classList.remove('selected');
          } else {
            selected = opt;
            buttons.forEach(function (other) {
              if (other === b) other.classList.add('selected');
              else other.classList.remove('selected');
            });
          }
          clearFeedback();
        });
        buttons.push(b);
        list.appendChild(b);
      });
      body.appendChild(list);
      var submit = el('button', 'btn btn-primary mixed-stem-submit', MIXED_STEM_SUBMIT_LABEL);
      submit.type = 'button';
      submit.addEventListener('click', function () {
        if (advancing) return;
        if (gradeMixedStemSelection(selected, correct)) {
          advancing = true;
          idx++;
          renderSlide();
          return;
        }
        showFail(slide.fail_message || MIXED_STEM_FAIL_MESSAGE);
      });
      body.appendChild(submit);
    }

    /**
     * Q41. Audio only. No written chunk and no sounding line. One heading
     * at a time. Choosing another heading replaces the previous one.
     * 提交 grades. A wrong or empty choice shows 唔啱 and stays. The
     * correct heading is not marked. The one correct heading advances.
     */
    function mountSoundingToMeaning(slide) {
      var audio = document.createElement('audio');
      audio.controls = false;
      audio.hidden = true;
      audio.preload = 'auto';
      audio.autoplay = false;
      audio.loop = false;
      if (slide.audio_url) audio.src = slide.audio_url;
      audio.setAttribute('data-sounding-audio', '1');
      audio.setAttribute('aria-hidden', 'true');
      try { audio.playsInline = true; } catch (errInline) { /* ignore */ }
      try { audio.setAttribute('playsinline', ''); } catch (errInlineAttr) { /* ignore */ }
      body.appendChild(audio);
      soundingAudio = audio;
      if (slide.autoplay !== false && slide.audio_url) {
        try { replayOfficialChunk(audio); } catch (errPlay) { /* 重播 stays */ }
      }
      if (slide.replay !== false) {
        var replay = el('button', 'btn sounding-replay', SOUNDING_MEANING_REPLAY_LABEL);
        replay.type = 'button';
        replay.addEventListener('click', function () {
          try { replayOfficialChunk(audio); } catch (errReplay) { /* the control stays */ }
        });
        body.appendChild(replay);
      }
      if (slide.instruction) body.appendChild(el('p', 'instruction', slide.instruction));
      var correct = (slide.correct || []).map(function (text) { return String(text); });
      var options = Array.isArray(slide.options) && slide.options.length
        ? slide.options.map(function (text) { return String(text); })
        : shuffle(correct.concat(slide.distractors || []));
      var selected = '';
      var buttons = [];
      var list = el('div', 'choices');
      var advancing = false;
      options.forEach(function (opt) {
        var b = el('button', 'btn choice', opt);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (advancing) return;
          if (selected === opt) {
            selected = '';
            b.classList.remove('selected');
          } else {
            selected = opt;
            buttons.forEach(function (other) {
              if (other === b) other.classList.add('selected');
              else other.classList.remove('selected');
            });
          }
          clearFeedback();
        });
        buttons.push(b);
        list.appendChild(b);
      });
      body.appendChild(list);
      var submit = el('button', 'btn btn-primary sounding-submit', SOUNDING_MEANING_SUBMIT_LABEL);
      submit.type = 'button';
      submit.addEventListener('click', function () {
        if (advancing) return;
        var picked = selected ? [selected] : [];
        if (gradeSoundingToMeaningSelection(picked, correct)) {
          advancing = true;
          releaseSoundingAudio();
          idx++;
          renderSlide();
          return;
        }
        showFail(slide.fail_message || SOUNDING_MEANING_FAIL_MESSAGE);
      });
      body.appendChild(submit);
    }

    /**
     * Q45. Meaning object text only. No chunk writing and no
     * Object–meaning relation. One option at a time. 提交 grades.
     * A wrong or empty choice shows 唔啱 and stays. The correct option
     * is not marked. The correct option advances to the next question.
     */
    function mountObjectDescriptionToMeaning(slide) {
      if (slide.stem) body.appendChild(el('p', 'object-description', slide.stem));
      if (slide.instruction) body.appendChild(el('p', 'instruction', slide.instruction));
      var correct = slide.correct && slide.correct.length ? String(slide.correct[0]) : '';
      var options = Array.isArray(slide.options) && slide.options.length
        ? slide.options.map(function (text) { return String(text); })
        : shuffle([correct].concat(slide.distractors || []));
      var selected = '';
      var buttons = [];
      var list = el('div', 'choices');
      var advancing = false;
      options.forEach(function (opt) {
        var b = el('button', 'btn choice', opt);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (advancing) return;
          if (selected === opt) {
            selected = '';
            b.classList.remove('selected');
          } else {
            selected = opt;
            buttons.forEach(function (other) {
              if (other === b) other.classList.add('selected');
              else other.classList.remove('selected');
            });
          }
          clearFeedback();
        });
        buttons.push(b);
        list.appendChild(b);
      });
      body.appendChild(list);
      var submitLabel = OBJECT_DESCRIPTION_SUBMIT_LABEL;
      var submit = el('button', 'btn btn-primary object-description-submit', submitLabel);
      submit.type = 'button';
      submit.addEventListener('click', function () {
        if (advancing) return;
        if (gradeObjectDescriptionSelection(selected, correct)) {
          advancing = true;
          idx++;
          renderSlide();
          return;
        }
        showFail(slide.fail_message || OBJECT_DESCRIPTION_FAIL_MESSAGE);
      });
      body.appendChild(submit);
    }

    function mountHearAndTap(slide) {
      var rateIndex = 0;
      var activeGen = 0;
      var liveGen = 0;
      var activeRate = hearTapRateForMisses(0);
      var armTap = false;
      var awaitingGesture = false;
      var settled = false;
      var audio = document.createElement('audio');
      audio.className = 'hear-tap-audio';
      audio.preload = 'auto';
      audio.autoplay = false;
      audio.controls = false;
      audio.setAttribute('playsinline', '');
      audio.setAttribute('aria-hidden', 'true');
      audio.src = slide.audio || '';
      hearTapAudio = audio;
      body.appendChild(audio);
      body.appendChild(el('p', 'instruction', slide.instruction || HEAR_TAP_INSTRUCTION));
      var target = el('p', 'hear-tap-target', slide.target_writing || HEAR_TAP_TARGET);
      body.appendChild(target);
      var sentenceEl = el('p', 'hear-tap-sentence', '');
      sentenceEl.hidden = true;
      body.appendChild(sentenceEl);
      var tap = el('button', 'btn btn-primary hear-tap-button', HEAR_TAP_BUTTON);
      tap.type = 'button';
      body.appendChild(tap);
      var nextBtn = el('button', 'btn btn-primary hear-tap-next', HEAR_TAP_NEXT_LABEL);
      nextBtn.type = 'button';
      nextBtn.hidden = true;
      body.appendChild(nextBtn);
      var playBtn = el('button', 'hear-tap-play', HEAR_TAP_PLAY_LABEL);
      playBtn.type = 'button';
      body.appendChild(playBtn);
      var missNote = el('div', 'hear-tap-miss', '');
      missNote.hidden = true;
      missNote.setAttribute('role', 'status');
      missNote.setAttribute('aria-live', 'polite');
      body.appendChild(missNote);

      function applyRate(rate) {
        activeRate = rate;
        tap.setAttribute('data-rate', String(rate));
        try { audio.playbackRate = rate; } catch (errRate) { /* some browsers reject the rate until play */ }
        try { audio.defaultPlaybackRate = rate; } catch (errDefault) { /* ignore */ }
      }

      function hideMissNote() {
        if (hearTapMissTimer) {
          clearTimeout(hearTapMissTimer);
          hearTapMissTimer = null;
        }
        missNote.hidden = true;
        missNote.textContent = '';
        playBtn.hidden = false;
      }

      function showMissNote(rate) {
        missNote.textContent = hearTapMissNote(rate);
        missNote.hidden = false;
        playBtn.hidden = true;
        if (hearTapMissTimer) clearTimeout(hearTapMissTimer);
        hearTapMissTimer = setTimeout(function () {
          hearTapMissTimer = null;
          if (!missNote.parentNode) return;
          missNote.hidden = true;
          missNote.textContent = '';
          if (playBtn.parentNode) playBtn.hidden = false;
        }, HEAR_TAP_MISS_NOTE_MS);
      }

      function beginPlay() {
        if (settled) return;
        activeGen += 1;
        var gen = activeGen;
        liveGen = gen;
        armTap = false;
        awaitingGesture = false;
        applyRate(hearTapRateForMisses(rateIndex));
        try { audio.currentTime = 0; } catch (errSeek) { /* metadata may not be ready yet */ }
        function onEnded() {
          audio.removeEventListener('ended', onEnded);
          if (gen !== activeGen || settled) return;
          if (!armTap) {
            awaitingGesture = true;
            return;
          }
          registerMiss();
        }
        audio.addEventListener('ended', onEnded);
        var result = null;
        try { result = audio.play(); } catch (errPlay) { result = null; }
        if (result && typeof result.then === 'function') {
          result.then(function () {
            if (gen !== activeGen || settled) return;
            armTap = true;
            awaitingGesture = false;
            applyRate(hearTapRateForMisses(rateIndex));
          }, function () {
            if (gen !== activeGen || settled) return;
            armTap = false;
            awaitingGesture = true;
          });
        } else {
          armTap = true;
        }
      }

      function registerMiss() {
        if (settled) return;
        // Drop the in-flight play so a late "playing" cannot arm 「撳」.
        // The clip stays stopped until 「播放」.
        activeGen += 1;
        liveGen = 0;
        armTap = false;
        awaitingGesture = false;
        rateIndex = Math.min(rateIndex + 1, HEAR_TAP_RATES.length - 1);
        var rate = hearTapRateForMisses(rateIndex);
        applyRate(rate);
        showMissNote(rate);
        try { audio.pause(); } catch (errPause) { /* stay stopped until 播放 */ }
      }

      function replaySettled() {
        try { audio.currentTime = 0; } catch (errSeek) { /* the hit clip can still restart */ }
        try { audio.playbackRate = activeRate; } catch (errRate) { /* ignore */ }
        try { audio.defaultPlaybackRate = activeRate; } catch (errDefault) { /* ignore */ }
        var again = null;
        try { again = audio.play(); } catch (errPlay) { again = null; }
        if (again && typeof again.then === 'function') {
          again.then(function () {}, function () {});
        }
      }

      audio.addEventListener('playing', function () {
        if (settled) return;
        if (liveGen !== activeGen) return;
        armTap = true;
        awaitingGesture = false;
        applyRate(activeRate);
      });

      // click only: iPhone Chrome fires click for a button tap.
      playBtn.addEventListener('click', function () {
        if (settled) {
          replaySettled();
          return;
        }
        beginPlay();
      });

      tap.addEventListener('click', function () {
        if (settled) return;
        // Playback has not started. 「播放」 starts it. This tap is not scored.
        if (!armTap) return;
        var t = Number(audio.currentTime);
        armTap = false;
        if (hearTapWindowHit(t, slide.valid_file_start, slide.valid_file_end)) {
          settled = true;
          activeGen += 1;
          try { audio.pause(); } catch (errPause) { /* the clip can stop once the hit is in */ }
          sentenceEl.textContent = slide.mixed_sentence == null ? '' : String(slide.mixed_sentence);
          sentenceEl.hidden = false;
          tap.hidden = true;
          nextBtn.hidden = false;
          hideMissNote();
          return;
        }
        try { audio.pause(); } catch (errMiss) { /* stay stopped until 播放 */ }
        registerMiss();
      });

      nextBtn.addEventListener('click', function () {
        if (!settled) return;
        try { audio.pause(); } catch (errNext) { /* the next sentence starts clean */ }
        idx++;
        renderSlide();
      });

      applyRate(hearTapRateForMisses(0));
      try { audio.pause(); } catch (errPause) { /* entry waits for 播放 */ }
      try { audio.currentTime = 0; } catch (errSeek) { /* metadata may not be ready yet */ }
    }

    /**
     * Q49. Instruction, then only the current Q6 short description, then
     * the unmarked combined image. A correct tap draws that prompt's
     * stored rectangle in green and waits. Below the image, 「啱」 sits on
     * the line above 「下一題」. Both prompts use that same pair. The
     * button is the only way forward. The first press asks the next
     * prompt on an unmarked image. The last press leaves this quiz.
     * A miss still floats 「錯咗」, outlines this prompt's hotspot, then
     * clears that outline before the same prompt can be answered again.
     * No 「正確！」.
     */
    function mountCombinedImageTap(slide) {
      var prompts = Array.isArray(slide.prompts) ? slide.prompts : [];
      var step = 0;
      var locked = false;
      var hint = null;
      var correctBox = null;
      var correctMark = null;
      var correctBtn = null;
      body.appendChild(el('p', 'instruction', slide.instruction || COMBINED_IMAGE_INSTRUCTION));
      var promptEl = el('p', 'prompt q49-prompt', prompts[0] && prompts[0].prompt ? prompts[0].prompt : '');
      body.appendChild(promptEl);
      var wrap = el('div', 'tap-wrap q49-combined');
      var img = document.createElement('img');
      var src = slide.image || '';
      img.src = src;
      img.alt = '';
      img.className = 'tap-img';
      img.draggable = false;
      img.setAttribute('src', src);
      img.setAttribute('alt', '');
      wrap.appendChild(img);
      body.appendChild(wrap);

      function currentPrompt() {
        return prompts[step] || null;
      }

      function clearHint() {
        if (hint) {
          hint.remove();
          hint = null;
        }
      }

      function clearCorrectUi() {
        if (correctBox) {
          correctBox.remove();
          correctBox = null;
        }
        if (correctMark) {
          correctMark.remove();
          correctMark = null;
        }
        if (correctBtn) {
          correctBtn.remove();
          correctBtn = null;
        }
      }

      function paintBox(hotspot, className) {
        return paintHotspotShape(wrap, hotspot, className);
      }

      function showHint(hotspot) {
        clearHint();
        hint = paintBox(hotspot, 'hotspot-hint q49-hotspot');
      }

      function showCorrect(target) {
        var isLast = target.on_correct === 'next_question' || step + 1 >= prompts.length;
        locked = true;
        clearHint();
        clearCorrectUi();
        clearFeedback();
        if (combinedImageTimer != null) {
          clearTimeout(combinedImageTimer);
          combinedImageTimer = null;
        }
        correctBox = paintBox(target.hotspot, 'hotspot-selected q49-correct-box');
        correctMark = el('p', 'q49-ok-line', COMBINED_IMAGE_OK_MARK);
        correctMark.style.color = 'var(--ok)';
        correctMark.style.fontWeight = '800';
        correctMark.style.textAlign = 'center';
        correctMark.style.margin = '0.75rem 0 0.35rem';
        correctBtn = el('button', 'btn btn-primary q49-next', COMBINED_IMAGE_NEXT_LABEL);
        correctBtn.type = 'button';
        correctBtn.style.width = '100%';
        correctBtn.style.minHeight = '48px';
        correctBtn.addEventListener('click', function () {
          if (!correctBtn || !correctBtn.parentNode) return;
          if (isLast) {
            if (hooks.onPass) hooks.onPass(quiz);
            return;
          }
          step += 1;
          var next = currentPrompt();
          promptEl.textContent = next && next.prompt ? next.prompt : '';
          clearCorrectUi();
          clearHint();
          clearFeedback();
          locked = false;
        });
        body.appendChild(correctMark);
        body.appendChild(correctBtn);
      }

      img.addEventListener('click', function (evt) {
        if (locked) return;
        var target = currentPrompt();
        if (!target || !target.hotspot) return;
        var rect = img.getBoundingClientRect();
        var point = {
          x: ((evt.clientX - rect.left) / rect.width) * 100,
          y: ((evt.clientY - rect.top) / rect.height) * 100,
        };
        if (gradeCombinedImagePromptTap(point, target, prompts)) {
          showCorrect(target);
          return;
        }
        locked = true;
        clearHint();
        clearCorrectUi();
        feedback.textContent = slide.fail_message || COMBINED_IMAGE_FAIL_MESSAGE;
        feedback.className = 'quiz-feedback bad q42-fail q49-fail';
        showHint(target.hotspot);
        if (hooks.onFail) hooks.onFail(quiz);
        var missToken = combinedImageEpoch;
        if (combinedImageTimer != null) clearTimeout(combinedImageTimer);
        combinedImageTimer = setTimeout(function () {
          combinedImageTimer = null;
          if (missToken !== combinedImageEpoch || !promptEl.parentNode) return;
          clearHint();
          clearFeedback();
          locked = false;
        }, COMBINED_IMAGE_REVEAL_MS);
      });
    }

    /**
     * Q57. Instruction, then only the unmarked combined image. No prompt
     * text, and 極く stays off the slide. One tap is graded against the
     * stored 哥 rectangle. A correct tap draws that rectangle in green
     * and waits. Below the image, 「啱」 sits on the line above 「下一題」,
     * same placement as Q49. The button is the only way forward.
     * A miss follows Q49: float 「錯咗」, outline the correct hotspot,
     * then clear that outline before the image can be answered again.
     */
    function mountCombinedSoundingObjectTap(slide) {
      var locked = false;
      var hint = null;
      var hints = [];
      var correctBox = null;
      var correctMark = null;
      var correctBtn = null;
      var hotspot = slide && slide.hotspot ? slide.hotspot : null;
      var boxes = slide && Array.isArray(slide.hotspots) && slide.hotspots.length
        ? slide.hotspots
        : (hotspot ? [hotspot] : []);
      var multi = boxes.length > 1;
      var collected = {};
      var selectedBoxes = {};
      body.appendChild(el('p', 'instruction', slide.instruction || COMBINED_SOUNDING_OBJECT_INSTRUCTION));
      var wrap = el('div', 'tap-wrap q57-combined');
      var img = document.createElement('img');
      var src = slide.image || '';
      img.src = src;
      img.alt = '';
      img.className = 'tap-img';
      img.draggable = false;
      img.setAttribute('src', src);
      img.setAttribute('alt', '');
      wrap.appendChild(img);
      body.appendChild(wrap);

      function clearHint() {
        if (hint) {
          hint.remove();
          hint = null;
        }
        hints.forEach(function (node) {
          if (node && node.remove) node.remove();
        });
        hints = [];
      }

      function clearCorrectUi() {
        if (correctBox) {
          correctBox.remove();
          correctBox = null;
        }
        if (correctMark) {
          correctMark.remove();
          correctMark = null;
        }
        if (correctBtn) {
          correctBtn.remove();
          correctBtn = null;
        }
      }

      function paintBox(boxHotspot, className) {
        return paintHotspotShape(wrap, boxHotspot, className);
      }

      function showHint(boxHotspot) {
        clearHint();
        hint = paintBox(boxHotspot, 'hotspot-hint q49-hotspot');
      }

      function showRemainingHints() {
        clearHint();
        boxes.forEach(function (box) {
          if (collected[box.id]) return;
          var node = paintBox(box, 'hotspot-hint q49-hotspot');
          if (node) hints.push(node);
        });
      }

      function collectedCount() {
        var n = 0;
        boxes.forEach(function (box) {
          if (collected[box.id]) n += 1;
        });
        return n;
      }

      function markCollected(box) {
        if (!box || collected[box.id]) return;
        collected[box.id] = true;
        var node = paintBox(box, 'hotspot-selected q49-correct-box');
        if (node) selectedBoxes[box.id] = node;
      }

      function showCorrect() {
        locked = true;
        clearHint();
        clearCorrectUi();
        clearFeedback();
        if (combinedImageTimer != null) {
          clearTimeout(combinedImageTimer);
          combinedImageTimer = null;
        }
        if (!multi) correctBox = paintBox(hotspot, 'hotspot-selected q49-correct-box');
        correctMark = el('p', 'q49-ok-line', COMBINED_IMAGE_OK_MARK);
        correctMark.style.color = 'var(--ok)';
        correctMark.style.fontWeight = '800';
        correctMark.style.textAlign = 'center';
        correctMark.style.margin = '0.75rem 0 0.35rem';
        correctBtn = el('button', 'btn btn-primary q49-next', COMBINED_IMAGE_NEXT_LABEL);
        correctBtn.type = 'button';
        correctBtn.style.width = '100%';
        correctBtn.style.minHeight = '48px';
        correctBtn.addEventListener('click', function () {
          if (!correctBtn || !correctBtn.parentNode) return;
          if (hooks.onPass) hooks.onPass(quiz);
        });
        body.appendChild(correctMark);
        body.appendChild(correctBtn);
      }

      img.addEventListener('click', function (evt) {
        if (locked) return;
        if (!hotspot && !boxes.length) return;
        var rect = img.getBoundingClientRect();
        var point = {
          x: ((evt.clientX - rect.left) / rect.width) * 100,
          y: ((evt.clientY - rect.top) / rect.height) * 100,
        };
        if (!multi) {
          if (gradeCombinedImageTap(point, hotspot)) {
            showCorrect();
            return;
          }
        } else {
          var hit = frontSoundingBoxAt(point, boxes);
          if (hit) {
            if (!collected[hit.id]) markCollected(hit);
            if (collectedCount() >= boxes.length) showCorrect();
            return;
          }
        }
        locked = true;
        clearHint();
        if (!multi) clearCorrectUi();
        feedback.textContent = slide.fail_message || COMBINED_IMAGE_FAIL_MESSAGE;
        feedback.className = 'quiz-feedback bad q42-fail q49-fail';
        if (multi) showRemainingHints();
        else showHint(hotspot);
        if (hooks.onFail) hooks.onFail(quiz);
        var missToken = combinedImageEpoch;
        if (combinedImageTimer != null) clearTimeout(combinedImageTimer);
        combinedImageTimer = setTimeout(function () {
          combinedImageTimer = null;
          if (missToken !== combinedImageEpoch || !wrap.parentNode) return;
          clearHint();
          clearFeedback();
          locked = false;
        }, COMBINED_IMAGE_REVEAL_MS);
      });
    }

    function svgNode(name) {
      if (document.createElementNS) {
        return document.createElementNS('http://www.w3.org/2000/svg', name);
      }
      return document.createElement(name);
    }

    function mountYifaMeaningLink(slide) {
      var instructionText = slide && slide.instruction != null ? String(slide.instruction) : '';
      var instructionClass = slide && slide.type === 'sounding_split_link'
        ? 'instruction q52-instruction'
        : 'instruction q51-instruction';
      var instruction = el('p', instructionClass, instructionText);
      instruction.setAttribute('data-instruction', '');
      body.appendChild(instruction);
      var board = el('div', 'q51-board');
      var leftCol = el('div', 'q51-col q51-left');
      var rightCol = el('div', 'q51-col q51-right');
      var svg = svgNode('svg');
      svg.setAttribute('class', 'q51-lines');
      svg.setAttribute('aria-hidden', 'true');
      var leftItems = Array.isArray(slide.left) ? slide.left : [];
      var rightItems = Array.isArray(slide.right) ? slide.right : [];
      var leftButtons = [];
      var rightButtons = [];
      var leftById = {};
      var rightById = {};
      var links = {};
      var selected = null;
      var wrongIds = {};
      var advancing = false;
      var q51Review = slide && slide.type === 'yifa_meaning_link';
      var reviewMode = '';
      var namesEl = el('div', q51Review ? 'q51-wrong-names q51-wrong-explain' : 'q51-wrong-names');
      namesEl.hidden = true;
      leftItems.forEach(function (item) {
        if (!item) return;
        var button = el('button', 'btn q51-item', item.left);
        button.type = 'button';
        button.setAttribute('data-side', 'left');
        button.setAttribute('data-pair-id', item.id);
        leftById[item.id] = button;
        leftButtons.push(button);
        leftCol.appendChild(button);
      });
      rightItems.forEach(function (item) {
        if (!item) return;
        var button = el('button', 'btn q51-item', item.right);
        button.type = 'button';
        button.setAttribute('data-side', 'right');
        button.setAttribute('data-pair-id', item.id);
        rightById[item.id] = button;
        rightButtons.push(button);
        rightCol.appendChild(button);
      });
      board.appendChild(leftCol);
      board.appendChild(rightCol);
      board.appendChild(svg);
      body.appendChild(board);
      body.appendChild(namesEl);
      var okMark = null;
      if (q51Review) {
        okMark = el('p', 'q51-ok', '');
        okMark.hidden = true;
        body.appendChild(okMark);
      }
      var submit = el('button', 'btn btn-primary q51-submit', slide.submit_label || YIFA_LINK_SUBMIT_LABEL);
      submit.type = 'button';
      submit.disabled = true;
      body.appendChild(submit);

      function anchor(node, edge) {
        if (!node || typeof node.getBoundingClientRect !== 'function') return null;
        if (typeof board.getBoundingClientRect !== 'function') return null;
        var itemBox = node.getBoundingClientRect();
        var boardBox = board.getBoundingClientRect();
        if (!itemBox || !boardBox || !itemBox.height) return null;
        return {
          x: (edge === 'right' ? itemBox.right : itemBox.left) - boardBox.left,
          y: (itemBox.top + itemBox.height / 2) - boardBox.top,
        };
      }

      function clearSvg() {
        if (svg.children && svg.children.length) {
          while (svg.children.length) svg.children[0].remove();
          return;
        }
        svg.textContent = '';
      }

      function paintLinks() {
        leftButtons.forEach(function (button) {
          var id = button.getAttribute('data-pair-id');
          var linked = Object.prototype.hasOwnProperty.call(links, id);
          if (linked) button.classList.add('linked');
          else button.classList.remove('linked');
          if (wrongIds[id]) button.classList.add('q51-wrong');
          else button.classList.remove('q51-wrong');
        });
        rightButtons.forEach(function (button) {
          var id = button.getAttribute('data-pair-id');
          var linked = false;
          var bad = false;
          Object.keys(links).forEach(function (leftId) {
            if (links[leftId] !== id) return;
            linked = true;
            if (wrongIds[leftId]) bad = true;
          });
          if (linked) button.classList.add('linked');
          else button.classList.remove('linked');
          if (bad) button.classList.add('q51-wrong');
          else button.classList.remove('q51-wrong');
        });
        clearSvg();
        Object.keys(links).forEach(function (leftId) {
          var rightId = links[leftId];
          var line = svgNode('line');
          var bad = !!wrongIds[leftId];
          line.setAttribute('class', bad ? 'q51-line q51-wrong' : 'q51-line');
          line.setAttribute('data-link-left', leftId);
          line.setAttribute('data-link-right', rightId);
          line.setAttribute('stroke', bad ? '#f07178' : '#3d8bfd');
          line.setAttribute('stroke-width', '3');
          line.setAttribute('stroke-linecap', 'round');
          var from = anchor(leftById[leftId], 'right');
          var to = anchor(rightById[rightId], 'left');
          if (from && to) {
            line.setAttribute('x1', String(from.x));
            line.setAttribute('y1', String(from.y));
            line.setAttribute('x2', String(to.x));
            line.setAttribute('y2', String(to.y));
          }
          svg.appendChild(line);
        });
        if (q51Review && reviewMode === 'wrong') {
          if (okMark) {
            okMark.textContent = '';
            okMark.hidden = true;
          }
          submit.textContent = slide.retry_label || YIFA_LINK_RETRY_LABEL;
          submit.disabled = false;
        } else if (q51Review && reviewMode === 'correct') {
          if (okMark) {
            okMark.textContent = slide.success_text || YIFA_LINK_OK_MARK;
            okMark.hidden = false;
          }
          submit.textContent = slide.next_label || YIFA_LINK_NEXT_LABEL;
          submit.disabled = false;
        } else {
          if (okMark) {
            okMark.textContent = '';
            okMark.hidden = true;
          }
          submit.textContent = slide.submit_label || YIFA_LINK_SUBMIT_LABEL;
          submit.disabled = Object.keys(links).length !== leftButtons.length || !leftButtons.length;
        }
      }

      function clearExplainNodes() {
        namesEl.textContent = '';
        if (namesEl.children && namesEl.children.length) {
          while (namesEl.children.length) namesEl.children[0].remove();
        }
      }

      function clearWrongMarks() {
        wrongIds = {};
        namesEl.hidden = true;
        clearExplainNodes();
        if (q51Review && reviewMode === 'wrong') reviewMode = '';
      }

      function q51WrongExplain(wrongList) {
        var byId = {};
        leftItems.forEach(function (item) {
          if (item && item.id != null) byId[String(item.id)] = item;
        });
        clearExplainNodes();
        wrongList.forEach(function (id) {
          var item = byId[id];
          if (!item) return;
          var sentence = item.reason != null ? String(item.reason) : '';
          if (!sentence) return;
          namesEl.appendChild(el('p', 'q51-wrong-explain-item', sentence));
        });
      }

      function selectItem(side, id, button) {
        if (selected && selected.button) selected.button.classList.remove('selected');
        selected = { side: side, id: id, button: button };
        button.classList.add('selected');
      }

      function connect(leftId, rightId) {
        delete links[leftId];
        Object.keys(links).forEach(function (otherLeft) {
          if (links[otherLeft] === rightId) delete links[otherLeft];
        });
        links[leftId] = rightId;
        if (selected && selected.button) selected.button.classList.remove('selected');
        selected = null;
        clearWrongMarks();
        paintLinks();
      }

      function onItem(side, id, button) {
        if (advancing) return;
        if (q51Review && reviewMode === 'correct') return;
        if (selected && selected.side === side && selected.id === id) {
          button.classList.remove('selected');
          selected = null;
          return;
        }
        if (!selected || selected.side === side) {
          selectItem(side, id, button);
          return;
        }
        var leftId = side === 'left' ? id : selected.id;
        var rightId = side === 'right' ? id : selected.id;
        connect(leftId, rightId);
      }

      leftButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          onItem('left', button.getAttribute('data-pair-id'), button);
        });
      });
      rightButtons.forEach(function (button) {
        button.addEventListener('click', function () {
          onItem('right', button.getAttribute('data-pair-id'), button);
        });
      });
      submit.addEventListener('click', function () {
        if (advancing || submit.disabled) return;
        if (q51Review && reviewMode === 'correct') {
          advancing = true;
          clearFeedback();
          feedback.textContent = '';
          if (linkObserver) {
            linkObserver.disconnect();
            linkObserver = null;
          }
          if (hooks.onPass) hooks.onPass(quiz);
          return;
        }
        if (q51Review && reviewMode === 'wrong') {
          clearWrongMarks();
          paintLinks();
          return;
        }
        var pairIds = leftButtons.map(function (button) { return button.getAttribute('data-pair-id'); });
        var result = gradeYifaMeaningLinks(links, pairIds);
        if (!result.complete) return;
        if (result.correct) {
          if (q51Review) {
            reviewMode = 'correct';
            clearWrongMarks();
            paintLinks();
            return;
          }
          advancing = true;
          clearFeedback();
          feedback.textContent = '';
          if (linkObserver) {
            linkObserver.disconnect();
            linkObserver = null;
          }
          if (hooks.onPass) hooks.onPass(quiz);
          return;
        }
        wrongIds = {};
        var names = [];
        result.wrongIds.forEach(function (id) {
          if (wrongIds[id]) return;
          wrongIds[id] = true;
          if (leftById[id]) names.push(leftById[id].textContent);
        });
        namesEl.hidden = false;
        if (q51Review) {
          reviewMode = 'wrong';
          q51WrongExplain(leftButtons.map(function (button) {
            return button.getAttribute('data-pair-id');
          }).filter(function (id) { return wrongIds[id]; }));
        } else {
          namesEl.textContent = names.join('\n');
        }
        paintLinks();
      });
      paintLinks();
      if (typeof ResizeObserver === 'function') {
        if (linkObserver) linkObserver.disconnect();
        linkObserver = new ResizeObserver(function () { paintLinks(); });
        linkObserver.observe(board);
      } else if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(function () { paintLinks(); });
      }
    }

    function renderSlide() {
      cancelQ6Next();
      cancelCombinedImage();
      if (linkObserver) {
        linkObserver.disconnect();
        linkObserver = null;
      }
      releaseRecorder();
      releaseSoundingAudio();
      releaseHearTapAudio();
      releaseListenSequence();
      if (disposeHighlight) {
        disposeHighlight();
        disposeHighlight = null;
      }
      clearFeedback();
      body.innerHTML = '';
      if (idx >= slides.length) {
        finishPass();
        return;
      }
      setStatus();
      const slide = slides[idx];
      const type = slide.type;

      if (type === 'prompt') {
        body.appendChild(el('p', 'prompt', slide.text || ''));
        // 故事選圖 step 1 is still this quiz (story → image). Later advances stay 「下一題」.
        const advanceLabel =
          quiz.objective === 'story_select_image' && idx === 0 ? '下一步' : '下一題';
        const next = el('button', 'btn btn-primary', advanceLabel);
        next.type = 'button';
        next.addEventListener('click', () => {
          idx++;
          renderSlide();
        });
        body.appendChild(next);
        return;
      }

      if (type === 'select_text') {
        if (quiz.objective === 'writing_to_sounding') {
          mountWritingToSounding(slide);
          return;
        }
        if (slide.multi_select === true) {
          mountSelectMulti(slide);
          return;
        }
        // Q19 Cloze: chunk and blanked L1 cards on this same slide. Grade is still exact card match.
        const cloze = quiz.objective === 'mother_cloze_usage';
        const listenL1 = !cloze && (quiz.objective === 'sentence_listen_to_l1' || slide.listen_l1);
        const discourse = !cloze && quiz.objective === 'sentence_discourse_mcq';
        if ((listenL1 || discourse) && (slide.correct == null || slide.correct === '')) {
          mountSoftSkip(discourse ? '呢題未有語境選項，跳過。' : '呢題未有翻譯選項，跳過。');
          return;
        }
        const host = cloze ? el('div', 'cloze-slide') : body;
        if (cloze) {
          const chunkText = slide.prompt || (quiz.chunk && quiz.chunk.text) || '';
          if (chunkText) host.appendChild(el('p', 'prompt cloze-prompt', chunkText));
        }
        if (discourse) {
          const stem = slide.prompt || slide.context || slide.stem || '';
          if (stem) host.appendChild(el('p', 'prompt', stem));
        }
        const slideInstruction =
          typeof slide.instruction === 'string' ? slide.instruction.trim() : '';
        const instruction = cloze
          ? '請選擇空白正確的母語句子'
          : listenL1
            ? (slide.instruction || '請聆聽句子，然後揀啱嘅翻譯')
            : discourse
              ? '請揀最啱上文下理嘅母語句'
              : (slideInstruction || '請選擇正確答案');
        host.appendChild(
          el(
            'p',
            cloze ? 'instruction cloze-instruction' : 'instruction',
            instruction
          )
        );
        if (listenL1) {
          const resolved = resolveAudio(slide);
          if (resolved.src) {
            host.appendChild(makeAudio(resolved.src, {
              start_sec: resolved.opts.start_sec,
              end_sec: resolved.opts.end_sec,
              rate: resolved.opts.rate,
              segment_shadow: false,
            }));
          } else {
            host.appendChild(el('p', 'hint', '未有句子音檔，仍然可以揀翻譯。'));
          }
          if (slide.prompt && slide.prompt !== slide.correct) {
            host.appendChild(el('p', 'prompt', slide.prompt));
          }
        }
        const correct = cleanChoiceText(slide.correct);
        const opts = shuffle([correct].concat((slide.distractors || []).map(cleanChoiceText)));
        const list = el('div', cloze ? 'choices cloze-choices' : 'choices');
        opts.forEach((opt) => {
          const b = el('button', cloze ? 'btn choice cloze-choice' : 'btn choice');
          b.type = 'button';
          if (cloze) appendClozeLabel(b, opt);
          else b.textContent = opt;
          b.addEventListener('click', () => {
            if (opt === correct) {
              idx++;
              renderSlide();
            } else {
              showFail('錯：正確是「' + correct + '」');
            }
          });
          list.appendChild(b);
        });
        host.appendChild(list);
        if (cloze) body.appendChild(host);
        return;
      }

      if (type === 'multi_select') {
        body.appendChild(el('p', 'instruction', slide.instruction || '請全選正確項'));
        const correctList = (slide.correct || []).map(cleanChoiceText);
        const correctSet = new Set(correctList);
        const opts = shuffle(correctList.concat((slide.distractors || []).map(cleanChoiceText)));
        const selected = new Set();
        const list = el('div', 'choices');
        opts.forEach((opt) => {
          const b = el('button', 'btn choice', opt);
          b.type = 'button';
          b.addEventListener('click', () => {
            if (selected.has(opt)) {
              selected.delete(opt);
              b.classList.remove('selected');
            } else {
              selected.add(opt);
              b.classList.add('selected');
            }
          });
          list.appendChild(b);
        });
        body.appendChild(list);
        const submit = el('button', 'btn btn-primary', '確認');
        submit.type = 'button';
        submit.addEventListener('click', () => {
          const ok =
            selected.size === correctSet.size &&
            Array.from(selected).every((x) => correctSet.has(x));
          if (ok) {
            idx++;
            renderSlide();
          } else {
            showFail('未全對。正確：' + Array.from(correctSet).join(' / '));
          }
        });
        body.appendChild(submit);
        return;
      }

      if (type === 'select_image') {
        body.appendChild(el('p', 'instruction', slide.instruction || '請選擇正確圖片'));
        const imgs = shuffle(
          [{ url: slide.correct, ok: true }].concat(
            (slide.distractors || []).map((u) => ({ url: u, ok: false }))
          )
        );
        const grid = el('div', usesCombinedImagePick(quiz) ? 'img-grid q42-img-grid' : 'img-grid');
        imgs.forEach((item) => {
          const b = el('button', 'img-choice');
          b.type = 'button';
          const img = document.createElement('img');
          img.src = item.url;
          img.alt = '';
          b.appendChild(img);
          b.addEventListener('click', () => {
            if (item.ok) {
              idx++;
              renderSlide();
            } else {
              showFail(usesCombinedImagePick(quiz) ? SOUNDING_MNEMONIC_FAIL_MESSAGE : '圖片不對');
            }
          });
          grid.appendChild(b);
        });
        body.appendChild(grid);
        return;
      }

      if (type === 'multi_tap' || (type === 'tap' && quiz.objective === 'sentence_l1_palace_multi_tap')) {
        const ctx = hooks.context || {};
        const parsed = multiTapTargets(slide);
        const image = multiTapImage(slide, quiz, ctx);
        const l1 = slide.prompt || slide.l1 || quiz.l1 || ctx.sentenceL1 || '';
        if (!image || !parsed.ok) {
          const why = !image && !parsed.ok
            ? '未有宮殿圖同熱區，跳過呢題。'
            : !image
              ? '未有宮殿圖，跳過呢題。'
              : '未有呢句嘅熱區，跳過呢題。';
          mountSoftSkip(why);
          return;
        }
        if (l1) body.appendChild(el('p', 'prompt sentence-l1', l1));
        body.appendChild(el('p', 'instruction', slide.instruction || '請點選呢句相關嘅所有位置'));
        const targets = parsed.targets;
        const collected = [];
        const progress = el('p', 'multi-tap-progress', '已點 0/' + targets.length);
        body.appendChild(progress);
        const wrap = el('div', 'tap-wrap');
        const img = document.createElement('img');
        img.src = image;
        img.alt = '';
        img.className = 'tap-img';
        wrap.appendChild(img);
        const selectedBoxes = new Map();
        let hints = [];

        function clearHints() {
          hints.forEach((node) => node.remove());
          hints = [];
        }

        function paintBox(hotspot, className) {
          return paintHotspotShape(wrap, hotspot, className);
        }

        img.addEventListener('click', (evt) => {
          const rect = img.getBoundingClientRect();
          const point = {
            x: ((evt.clientX - rect.left) / rect.width) * 100,
            y: ((evt.clientY - rect.top) / rect.height) * 100,
          };
          clearHints();
          const result = gradeMultiTap(targets, collected, point);
          if (result.kind === 'hit') {
            collected.push(result.id);
            const target = targets.filter((item) => item.id === result.id)[0];
            if (target && !selectedBoxes.has(target.id)) {
              const box = paintBox(target.hotspot, 'hotspot-selected');
              if (target.label) box.title = target.label;
              selectedBoxes.set(target.id, box);
            }
            progress.textContent = '已點 ' + collected.length + '/' + targets.length;
            if (result.done) {
              idx++;
              renderSlide();
            } else {
              feedback.textContent = '啱，仲有位置未點';
              feedback.className = 'quiz-feedback ok';
            }
          } else if (result.kind === 'repeat') {
            if (slide.allow_change) {
              const at = collected.indexOf(result.id);
              if (at !== -1) collected.splice(at, 1);
              const box = selectedBoxes.get(result.id);
              if (box) {
                box.remove();
                selectedBoxes.delete(result.id);
              }
              progress.textContent = '已點 ' + collected.length + '/' + targets.length;
              feedback.textContent = '';
              feedback.className = 'quiz-feedback';
            } else {
              feedback.textContent = '呢度已經點過';
              feedback.className = 'quiz-feedback';
            }
          } else {
            showFail('呢個位置唔係呢句（已點 ' + collected.length + '/' + targets.length + '）');
            const fb = quiz.feedback || {};
            if (
              fb.on_wrong === 'show_correct_box' ||
              fb.on_wrong === 'show_correct_boxes' ||
              fb.on_wrong === 'show_correct'
            ) {
              targets.forEach((target) => {
                if (collected.indexOf(target.id) !== -1) return;
                hints.push(paintBox(target.hotspot, 'hotspot-hint'));
              });
            }
          }
        });
        body.appendChild(wrap);
        return;
      }

      if (type === 'sounding_mnemonic_combined_tap') {
        mountCombinedImageTap(slide);
        return;
      }

      if (type === 'combined_image_sounding_object_tap') {
        mountCombinedSoundingObjectTap(slide);
        return;
      }

      if (type === 'tap') {
        body.appendChild(el('p', 'instruction', slide.instruction || '請點擊正確位置'));
        const wrap = el('div', 'tap-wrap');
        const img = document.createElement('img');
        img.src = slide.image;
        img.alt = '';
        img.className = 'tap-img';
        wrap.appendChild(img);
        let overlay = null;
        img.addEventListener('click', (evt) => {
          const ok = hitTest(img, evt, slide.hotspot);
          if (overlay) overlay.remove();
          if (ok) {
            idx++;
            renderSlide();
          } else {
            showFail(quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE ? SOUNDING_MNEMONIC_FAIL_MESSAGE : '位置不對');
            if (
              quiz.objective !== SOUNDING_MNEMONIC_OBJECTIVE &&
              (
                (quiz.feedback || {}).on_wrong === 'show_correct_box' ||
                (quiz.feedback || {}).on_wrong === 'show_correct_boxes' ||
                (quiz.feedback || {}).on_wrong === 'show_correct'
              )
            ) {
              overlay = paintHotspotShape(wrap, slide.hotspot, 'hotspot-hint');
            }
          }
        });
        body.appendChild(wrap);
        return;
      }

      if (type === 'listen_sequence_tap') {
        // Q46. Hear this step's one chunk, then tap its palace object.
        // No chunk writing, no sentence, and no 「下一個：」 line.
        // The first step and the step after a restart wait for 播放.
        // Nothing autoplays. A correct tap that is not last shows that
        // step's green box and a floating 啱, then the button becomes
        // 播下一個. That press plays the next chunk, then the button
        // becomes 重播. The last correct tap leaves this quiz through the
        // shared pass. No extra button. A wrong tap follows Q11: show
        // this step's box, then restart.
        var revealMs = LISTEN_SEQUENCE_REVEAL_MS;
        var fbListen = quiz.feedback || {};
        if (fbListen.on_wrong_show_correct_position_seconds != null) {
          var parsedRevealSec = Number(fbListen.on_wrong_show_correct_position_seconds);
          if (parsedRevealSec > 0) revealMs = parsedRevealSec * 1000;
        }
        var playLabel =
          quiz.playback && quiz.playback.play_button_label
            ? String(quiz.playback.play_button_label)
            : LISTEN_SEQUENCE_PLAY_LABEL;
        var seq = slide.sequence || [];
        var step = 0;
        var heard = false;
        var completed = false;
        var revealLocked = false;
        var hint = null;
        body.appendChild(el('p', 'instruction', slide.instruction || LISTEN_SEQUENCE_INSTRUCTION));
        var playBtn = el('button', 'btn btn-primary listen-sequence-play', playLabel);
        playBtn.type = 'button';
        var audio = document.createElement('audio');
        audio.className = 'listen-sequence-audio';
        audio.preload = 'auto';
        audio.controls = false;
        audio.setAttribute('aria-hidden', 'true');
        listenSequenceAudio = audio;
        var wrap = el('div', 'tap-wrap');
        var img = document.createElement('img');
        img.src = slide.image || '';
        img.alt = '';
        img.className = 'tap-img';
        wrap.appendChild(img);
        body.appendChild(playBtn);
        body.appendChild(audio);
        body.appendChild(wrap);

        function currentStep() {
          if (!seq.length) return null;
          if (completed) return seq[seq.length - 1];
          return seq[step] || null;
        }

        function clearHint() {
          if (hint) {
            hint.remove();
            hint = null;
          }
        }

        function showCorrectBox(target) {
          clearHint();
          var hs = target && target.hotspot;
          if (!hs) return;
          hint = el('div', 'hotspot-hint');
          hint.style.left = hs.left + '%';
          hint.style.top = hs.top + '%';
          hint.style.width = hs.width + '%';
          hint.style.height = hs.height + '%';
          wrap.appendChild(hint);
        }

        function markHeard() {
          if (completed || revealLocked) return;
          heard = true;
        }

        function playCurrent() {
          if (revealLocked) return;
          var target = currentStep();
          var url = target && target.audio_url ? String(target.audio_url) : '';
          if (!url) return;
          if (audio.getAttribute('src') !== url) {
            audio.src = url;
            audio.setAttribute('src', url);
          }
          try { audio.currentTime = 0; } catch (errTime) { /* replay starts at the beginning */ }
          audio.playbackRate = 1;
          var started = audio.play();
          if (started && typeof started.then === 'function') {
            started.then(markHeard, function () { /* a blocked play does not unlock the tap */ });
          } else {
            markHeard();
          }
        }

        function clearOkMark() {
          feedback.textContent = '';
          feedback.className = 'quiz-feedback';
        }

        function showOkMark() {
          feedback.textContent = LISTEN_SEQUENCE_OK_MARK;
          feedback.className = 'quiz-feedback ok q46-ok';
        }

        function resetSequence() {
          revealLocked = false;
          listenSequenceTimer = null;
          clearHint();
          step = 0;
          completed = false;
          heard = false;
          playBtn.textContent = playLabel;
          try { audio.pause(); } catch (errPause) { /* the first step waits for 播放 */ }
          clearOkMark();
        }

        playBtn.addEventListener('click', function () {
          if (revealLocked) return;
          if (playBtn.textContent === LISTEN_SEQUENCE_NEXT_LABEL) {
            clearHint();
            clearOkMark();
            playBtn.textContent = LISTEN_SEQUENCE_REPLAY_LABEL;
          }
          playCurrent();
        });

        img.addEventListener('click', function (evt) {
          if (revealLocked || completed || !heard) return;
          var target = seq[step];
          if (!target) return;
          if (target.hotspot && hitTest(img, evt, target.hotspot)) {
            try { audio.pause(); } catch (errOk) { /* the next chunk waits for 播下一個 */ }
            showCorrectBox(target);
            showOkMark();
            if (step >= seq.length - 1) {
              completed = true;
              heard = false;
              idx++;
              renderSlide();
              return;
            }
            step++;
            heard = false;
            playBtn.textContent = LISTEN_SEQUENCE_NEXT_LABEL;
          } else {
            revealLocked = true;
            heard = false;
            showFail(LISTEN_SEQUENCE_FAIL_MESSAGE);
            showCorrectBox(target);
            try { audio.pause(); } catch (errWrong) { /* the reveal is the correct box */ }
            if (listenSequenceTimer) clearTimeout(listenSequenceTimer);
            listenSequenceTimer = setTimeout(resetSequence, revealMs);
          }
        });
        return;
      }

      if (type === 'sequence_tap') {
        // Wrong tap reveals this step's correct box, then the whole sequence
        // starts over at the first item. No 「再試」 button.
        const SEQUENCE_REVEAL_MS = 3000;
        body.appendChild(el('p', 'instruction', slide.instruction || '請按順序點選'));
        const seq = slide.sequence || [];
        let step = 0;
        let revealLocked = false;
        let revealTimer = null;
        let hint = null;
        const progress = el('p', 'seq-progress', '下一個：' + (seq[0] && seq[0].text));
        body.appendChild(progress);
        const wrap = el('div', 'tap-wrap');
        const img = document.createElement('img');
        img.src = slide.image;
        img.alt = '';
        img.className = 'tap-img';
        wrap.appendChild(img);

        function clearHint() {
          if (hint) {
            hint.remove();
            hint = null;
          }
        }

        function showCorrectBox(target) {
          clearHint();
          const hs = target && target.hotspot;
          if (!hs) return;
          hint = el('div', 'hotspot-hint');
          hint.style.left = hs.left + '%';
          hint.style.top = hs.top + '%';
          hint.style.width = hs.width + '%';
          hint.style.height = hs.height + '%';
          if (target.text) hint.title = target.text;
          wrap.appendChild(hint);
        }

        function resetSequence() {
          revealLocked = false;
          revealTimer = null;
          clearHint();
          step = 0;
          if (!progress.isConnected) return;
          progress.textContent = '下一個：' + (seq[0] && seq[0].text);
          feedback.textContent = '';
          feedback.className = 'quiz-feedback';
        }

        img.addEventListener('click', (evt) => {
          if (revealLocked) return;
          const target = seq[step];
          if (!target) return;
          if (target.hotspot && hitTest(img, evt, target.hotspot)) {
            step++;
            if (step >= seq.length) {
              if (revealTimer) clearTimeout(revealTimer);
              idx++;
              renderSlide();
            } else {
              progress.textContent = '下一個：' + seq[step].text;
              feedback.textContent = '對！';
              feedback.className = 'quiz-feedback ok';
            }
          } else {
            revealLocked = true;
            showFail('順序錯了，從第一個再來');
            showCorrectBox(target);
            if (revealTimer) clearTimeout(revealTimer);
            revealTimer = setTimeout(resetSequence, SEQUENCE_REVEAL_MS);
          }
        });
        body.appendChild(wrap);
        return;
      }

      if (type === 'input_method') {
        // One page: romaji prompt only. Latin letters, not a Japanese IME.
        // Wrong shows 「輸入法不對」 and does not reveal the official Name.
        // Right passes, then shows slide.official_name.
        body.appendChild(el('p', 'prompt', slide.text || ''));
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'writing-input input-method-input';
        input.lang = 'en';
        input.inputMode = 'text';
        input.autocomplete = 'off';
        input.autocapitalize = 'none';
        input.spellcheck = false;
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('enterkeyhint', 'done');
        input.setAttribute('aria-label', '羅馬字');
        body.appendChild(input);
        const submit = el('button', 'btn btn-primary', '確認');
        submit.type = 'button';
        var locked = false;
        function submitInputMethod() {
          if (locked) return;
          if (!gradeInputMethod(input.value, slide.correct)) {
            showFail('輸入法不對');
            input.focus();
            return;
          }
          locked = true;
          input.disabled = true;
          submit.disabled = true;
          var name = slide.official_name == null ? '' : String(slide.official_name);
          if (name) body.appendChild(el('p', 'writing-target official-name', name));
          if (reportNode.refreshReport) reportNode.refreshReport({ revealOfficial: true });
          idx++;
          var delay = 2000;
          if (idx >= slides.length) finishPass(delay);
          else setTimeout(function () { renderSlide(); }, delay);
        }
        submit.addEventListener('click', submitInputMethod);
        input.addEventListener('keydown', function (evt) {
          if (evt.key === 'Enter') {
            evt.preventDefault();
            submitInputMethod();
          }
        });
        body.appendChild(submit);
        input.focus();
        return;
      }

      if (type === 'sounding_to_writing') {
        // One page: the Default sounding only. Japanese IME, not a canvas.
        // Trim, then compare to the official Name. Case is not folded.
        // Wrong shows only 「寫法不對」 and stays on the slide.
        // Right passes and does not reveal the Name.
        body.appendChild(el('p', 'prompt', slide.text || ''));
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'writing-input sounding-to-writing-input';
        input.lang = 'ja';
        input.inputMode = 'text';
        input.autocomplete = 'off';
        input.autocapitalize = 'none';
        input.spellcheck = false;
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('enterkeyhint', 'done');
        input.setAttribute('lang', 'ja');
        input.setAttribute('aria-label', '詞寫法');
        body.appendChild(input);
        const submit = el('button', 'btn btn-primary', '確認');
        submit.type = 'button';
        function submitSounding() {
          if (!gradeSoundingToWriting(input.value, slide.correct)) {
            showFail('寫法不對');
            input.focus();
            return;
          }
          idx++;
          renderSlide();
        }
        submit.addEventListener('click', submitSounding);
        input.addEventListener('keydown', function (evt) {
          if (evt.isComposing || evt.keyCode === 229) return;
          if (evt.key === 'Enter') {
            evt.preventDefault();
            submitSounding();
          }
        });
        body.appendChild(submit);
        input.focus();
        return;
      }

      if (type === 'show_form') {
        // Q32 page 1. Name, prompt, and remember button. No help button, no pad, no recording, no tick or cross.
        var formInstruction = slide.instruction != null ? String(slide.instruction) : '';
        if (formInstruction) body.appendChild(el('p', 'instruction', formInstruction));
        if (slide.show_name !== false) {
          var formName = slide.name != null ? String(slide.name) : highlightExpectedText(quiz, slide);
          if (formName) body.appendChild(el('p', 'writing-target form-name', formName));
        }
        var formLabel = slide.button_label != null && String(slide.button_label) !== ''
          ? String(slide.button_label)
          : '記住咗';
        var formBtn = el('button', 'btn btn-primary form-remember', formLabel);
        formBtn.type = 'button';
        formBtn.addEventListener('click', function () {
          idx++;
          renderSlide();
        });
        body.appendChild(formBtn);
        return;
      }

      if (type === 'highlight') {
        disposeHighlight = mountHighlightSlide(body, quiz, slide, function () {
          idx++;
          renderSlide();
        }, function (msg) {
          showFail(msg);
        }, root, hooks);
        return;
      }

      if (type === 'handwriting') {
        // Q31. Not the Q13 writing field: no keyboard input and no trim-compare.
        // 提交 passes this quiz. Strokes are not graded and are not kept.
        var hwInstruction =
          slide.instruction != null && String(slide.instruction) !== ''
            ? String(slide.instruction)
            : '請抄寫。';
        body.appendChild(el('p', 'instruction', hwInstruction));
        if (slide.target != null && String(slide.target) !== '') {
          body.appendChild(el('p', 'writing-target handwriting-name', String(slide.target)));
        }
        mountHandwritingPad(body);
        var hwSubmitted = false;
        var hwSubmit = el('button', 'btn btn-primary handwriting-submit', '提交');
        hwSubmit.type = 'button';
        hwSubmit.addEventListener('click', function () {
          if (hwSubmitted) return;
          hwSubmitted = true;
          idx++;
          renderSlide();
        });
        body.appendChild(hwSubmit);
        return;
      }

      if (type === 'writing') {
        body.appendChild(el('p', 'instruction', slide.instruction || '請輸入'));
        if (slide.target) body.appendChild(el('p', 'writing-target', slide.target));
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'writing-input';
        input.lang = 'ja';
        body.appendChild(input);
        if (slide.self_check) {
          body.appendChild(
            selfCheckBar(
              () => {
                idx++;
                renderSlide();
              },
              () => {
                feedback.textContent = '再試';
                feedback.className = 'quiz-feedback bad';
                input.focus();
              }
            )
          );
        } else {
          const submit = el('button', 'btn btn-primary', '確認');
          submit.type = 'button';
          submit.addEventListener('click', () => {
            if (input.value.trim() === (slide.target || '').trim()) {
              idx++;
              renderSlide();
            } else {
              showFail('寫法不對');
            }
          });
          body.appendChild(submit);
        }
        return;
      }

      if (
        type === 'audio_listen' ||
        type === 'audio_shadow' ||
        type === 'audio_segment_shadow' ||
        type === 'audio_chunk' ||
        type === 'audio_check'
      ) {
        const resolved = resolveAudio(slide);
        const audioSrc = resolved.src;
        const audioOpts = resolved.opts;
        // Q18 (and any non-whitelisted 0.75× clip) keeps segment chrome.
        // Q22/Q23 force their whole-sentence rate and never set segment_shadow.
        // Q4 and Q7 use the play-then-record screen. Q7 keeps the JSON 0.5×
        // rate and does not show the chunk writing. An omitted self_check
        // does not fall through to `!== false`.
        const plan = shadowSlidePlan(quiz, type, audioOpts);
        if (plan.segmentShadow) {
          audioOpts.segment_shadow = true;
          audioOpts.rate = 0.75;
          audioOpts.rate_options = null;
        } else if (plan.record.enabled) {
          audioOpts.segment_shadow = false;
          audioOpts.rate = plan.rate;
          audioOpts.rate_options = null;
        } else if (isWholeSentenceListening(quiz)) {
          // Q8: whole file from 0s at 2.0×. Clip windows and speed buttons stay off.
          audioOpts.whole_listen = true;
          audioOpts.segment_shadow = false;
          audioOpts.rate = wholeSentenceListenRate(audioOpts);
          audioOpts.rate_options = null;
          audioOpts.start_sec = null;
          audioOpts.end_sec = null;
        }
        // Q42 slide 1 instruction is locked empty. An empty string must not
        // fall back to 「請聆聽」. Every other audio slide keeps that fallback.
        const mnemonicListen = quiz && quiz.objective === SOUNDING_MNEMONIC_OBJECTIVE && type === 'audio_listen';
        const instruction = plan.record.enabled
          ? (slide.instruction || ('請跟讀成句（' + plan.rate + '×）'))
          : mnemonicListen
            ? (slide.instruction == null ? '' : String(slide.instruction))
            : (slide.instruction || '請聆聽');
        if (instruction) body.appendChild(el('p', 'instruction', instruction));
        // Q7 must not show the target writing or a gloss. Q4 still shows
        // slide.text when a slide actually has one.
        if (
          plan.record.enabled &&
          !(quiz && quiz.objective === 'tone_shadowing_05') &&
          (slide.text || slide.prompt)
        ) {
          body.appendChild(el('p', 'prompt', slide.text || slide.prompt));
        }
        // Example L1 (Chinese gloss) — Lexicon / quiz.example_l1 / slide.l1|gloss
        const l1Text =
          slide.l1 ||
          slide.gloss ||
          quiz.example_l1 ||
          quiz.l1 ||
          '';
        if (l1Text && !mnemonicListen && !(quiz && quiz.objective === 'tone_shadowing_05')) {
          body.appendChild(el('p', 'example-l1 gloss', l1Text));
        }
        if (isQ6OpeningListen(quiz, slide, type, idx)) {
          // Custom play button only. No native bar, no recorder, no ✓/✗.
          mountQ6OpeningListen(body, audioSrc, audioOpts, function () {
            idx++;
            renderSlide();
          });
          return;
        }
        if (plan.record.enabled && quiz && quiz.objective === 'word_shadowing_025') {
          // Q4 only. 提交 posts the finished take that is on screen, then
          // advances. No recording posts nothing. A failed post still
          // advances. qNumber stays the Q4 default.
          var q4Chunk = quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
          audioOpts.targetWord = q4Chunk.text || q4Chunk.name || '';
          disposeRecorder = mountQ4WordShadow(body, audioSrc, audioOpts, function (take) {
            try { postQ34Completion(quiz, take); } catch (eQ4) { /* relay must not block 提交 */ }
            idx++;
            renderSlide();
          });
          return;
        }
        if (plan.record.enabled && quiz && quiz.objective === 'tone_shadowing_05') {
          // Same screen as Q4. Demo rate stays the JSON rate (0.5×). The
          // take is labeled Q7, not Q4. A missing take posts nothing. A
          // failed post, including a relay invalid_quiz, still advances.
          var q7Chunk = quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
          audioOpts.targetWord = q7Chunk.text || q7Chunk.name || '';
          audioOpts.qNumber = 'Q7';
          disposeRecorder = mountQ4WordShadow(body, audioSrc, audioOpts, function (take) {
            try { postQ34Completion(quiz, take); } catch (eQ7) { /* relay must not block 提交 */ }
            idx++;
            renderSlide();
          });
          return;
        }
        body.appendChild(makeAudio(audioSrc, audioOpts));
        if (plan.record.enabled) {
          // Same temporary take as Q22/Q23. Not uploaded, not scored.
          // self_check is not read here, omitted or otherwise.
          disposeRecorder = mountEphemeralRecorder(body);
          const done = el('button', 'btn btn-primary', '完成跟讀');
          done.type = 'button';
          done.addEventListener('click', () => {
            idx++;
            renderSlide();
          });
          body.appendChild(done);
          return;
        }
        // Q8 passes with 「繼續」. The button is on the slide immediately;
        // playback does not have to finish. No ✓/✗ bar.
        if (isWholeSentenceListening(quiz) && audioOpts.whole_listen) {
          const cont = el('button', 'btn btn-primary', '繼續');
          cont.type = 'button';
          cont.addEventListener('click', () => {
            idx++;
            renderSlide();
          });
          body.appendChild(cont);
          return;
        }
        // Q4/Q7 are already returned above. showsAudioSelfCheck refuses them
        // again so this `!== false` default cannot show ✓/✗ if recording is off.
        if (showsAudioSelfCheck(quiz, slide)) {
          body.appendChild(
            selfCheckBar(
              () => {
                idx++;
                renderSlide();
              },
              () => {
                feedback.textContent = '再聽一次';
                feedback.className = 'quiz-feedback bad';
              }
            )
          );
        } else {
          // Q9 opening 「繼續」. Otherwise 「下一題」.
          // Q6 opening returned above. slide.button is not read.
          const nextLabel = audioListenAdvanceLabel(quiz, slide, type, idx);
          const next = el('button', 'btn btn-primary', nextLabel);
          next.type = 'button';
          next.addEventListener('click', () => {
            idx++;
            renderSlide();
          });
          body.appendChild(next);
        }
        return;
      }

      if (type === 'youglish') {
        body.appendChild(el('p', 'instruction', slide.instruction || '請聆聽 YouGlish / YouTube'));
        const vid = slide.video_id;
        const start = slide.start_sec || 0;
        if (vid) {
          const iframe = document.createElement('iframe');
          iframe.className = 'yt-frame';
          iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
          iframe.allowFullscreen = true;
          iframe.src = 'https://www.youtube.com/embed/' + vid + '?start=' + Math.floor(start);
          body.appendChild(iframe);
          const link = el('a', 'ext-link', '在 YouTube 開啟');
          link.href = 'https://www.youtube.com/watch?v=' + vid + '&t=' + Math.floor(start) + 's';
          link.target = '_blank';
          link.rel = 'noopener';
          body.appendChild(link);
        }
        body.appendChild(
          selfCheckBar(
            () => {
              idx++;
              renderSlide();
            },
            () => {
              feedback.textContent = '再聽一次';
              feedback.className = 'quiz-feedback bad';
            }
          )
        );
        return;
      }

      if (type === 'record_pronounce') {
        body.appendChild(el('p', 'instruction', slide.instruction || '請朗讀'));
        if (slide.gloss) body.appendChild(el('p', 'gloss', slide.gloss));
        body.appendChild(el('p', 'hint', '（v1：無需錄音，自評即可）'));
        body.appendChild(
          selfCheckBar(
            () => {
              idx++;
              renderSlide();
            },
            () => {
              feedback.textContent = '再試';
              feedback.className = 'quiz-feedback bad';
            }
          )
        );
        return;
      }

      if (type === 'type3_clip_choice') {
        mountType3ClipChoice(slide);
        return;
      }

      if (type === 'group_audio') {
        mountGroupAudio(slide);
        return;
      }

      if (type === 'sounding_piece') {
        mountSoundingPieces(slide);
        return;
      }

      if (type === 'order_text') {
        var orderCount = Array.isArray(slide.options) ? slide.options.length : 0;
        if (orderCount <= 1) {
          idx++;
          renderSlide();
          return;
        }
        mountOrderText(slide);
        return;
      }

      if (type === 'contrast_classify') {
        mountContrastClassify(slide);
        return;
      }

      if (type === 'mixed_stem_chunk_meaning') {
        mountMixedStemChunkMeaning(slide);
        return;
      }

      if (type === 'sounding_to_meaning') {
        mountSoundingToMeaning(slide);
        return;
      }

      if (type === 'object_description_to_meaning') {
        mountObjectDescriptionToMeaning(slide);
        return;
      }

      if (type === 'yifa_yue_example' || type === 'yifa_mixed_pick') {
        mountYifaYueExample(slide);
        return;
      }

      if (type === 'yifa_grid_palace') {
        mountPalaceGrid(slide);
        return;
      }

      if (type === 'yifa_prompt_and_self_check' || type === 'yifa_prompt_and_record') {
        // The language mark sits above the drawn short name so that name
        // is not read as Japanese. One instruction line sits under the
        // short name. There is no peek and no written Japanese. Opening
        // does not play audio. 播放正確答案 plays the official chunk
        // file, becomes 重播, and shows 下一題 beside it immediately.
        // 重播 plays the same file again. 下一題 leaves. Nothing is
        // recorded and nothing is posted.
        var yifaPrompt = slide.prompt != null ? String(slide.prompt) : '';
        var yifaInstruction = slide.instruction != null ? String(slide.instruction) : YIFA_RECORD_INSTRUCTION;
        body.appendChild(el('p', 'yifa-sense-label', YIFA_SENSE_LABEL));
        body.appendChild(el('p', 'prompt yifa-prompt', yifaPrompt));
        body.appendChild(el('p', 'yifa-instruction', yifaInstruction));
        var yifaAudioUrl = slide.chunk_audio_url != null ? String(slide.chunk_audio_url) : YIFA_AUDIO_URL;
        var yifaOfficial = document.createElement('audio');
        yifaOfficial.controls = false;
        yifaOfficial.hidden = true;
        yifaOfficial.preload = 'auto';
        yifaOfficial.autoplay = false;
        yifaOfficial.loop = false;
        yifaOfficial.src = yifaAudioUrl;
        yifaOfficial.setAttribute('data-official-chunk-audio', '1');
        yifaOfficial.setAttribute('aria-label', YIFA_HEAR_LABEL);
        try { yifaOfficial.playsInline = true; } catch (eYifaInline) { /* ignore */ }
        try { yifaOfficial.setAttribute('playsinline', ''); } catch (eYifaInlineAttr) { /* ignore */ }
        if (typeof yifaOfficial.load === 'function') {
          try { yifaOfficial.load(); } catch (eYifaLoad) { /* 播放正確答案 still calls play() */ }
        }
        var yifaLeft = false;
        var yifaHeard = false;
        var yifaHearWrap = el('div', 'yifa-after-hear cloze-after-submit');
        var yifaHearBtn = el('button', 'btn btn-primary yifa-hear', YIFA_HEAR_LABEL);
        yifaHearBtn.type = 'button';
        var yifaNext = el('button', 'btn yifa-next cloze-next', YIFA_NEXT_LABEL);
        yifaNext.type = 'button';
        yifaNext.hidden = true;
        yifaHearBtn.addEventListener('click', function () {
          if (yifaLeft) return;
          yifaHeard = true;
          yifaHearBtn.textContent = YIFA_HEAR_AGAIN_LABEL;
          yifaNext.hidden = false;
          try { replayOfficialChunk(yifaOfficial); } catch (eYifaHear) { /* 重播 stays */ }
        });
        yifaNext.addEventListener('click', function () {
          if (!yifaHeard || yifaLeft) return;
          yifaLeft = true;
          if (yifaOfficial && typeof yifaOfficial.pause === 'function') {
            try { yifaOfficial.pause(); } catch (eYifaPause) { /* ignore */ }
          }
          try {
            if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);
          } catch (eYifaScroll) { /* ignore */ }
          if (hooks.onPass) hooks.onPass(quiz);
        });
        yifaHearWrap.appendChild(yifaHearBtn);
        yifaHearWrap.appendChild(yifaNext);
        yifaHearWrap.appendChild(yifaOfficial);
        body.appendChild(yifaHearWrap);
        return;
      }

      if (type === 'name_prompt_and_record') {
        // The label sits above the Chunk Lexicon Name. The Name stays the
        // large prompt. One instruction sentence follows. There is no peek,
        // no HK label, no reading, no translation, and no official audio.
        // The recorder, 5s cap, status copy, and 完成 relay are the Q34
        // ones. Stop, the 5s auto-stop, and 再錄一次 do not download or
        // post. 完成 posts the current take, then leaves. A failed post
        // still leaves. 完成 stays hidden until one take has finished.
        // If the mic cannot be opened, 跳過 leaves without posting.
        var spokenName = slide.prompt != null ? String(slide.prompt) : '';
        var spokenLabel = slide.prompt_label != null ? String(slide.prompt_label) : NAME_SPOKEN_PROMPT_LABEL;
        var spokenInstruction = slide.instruction != null ? String(slide.instruction) : NAME_SPOKEN_INSTRUCTION;
        body.appendChild(el('p', 'yifa-sense-label', spokenLabel));
        body.appendChild(el('p', 'prompt yifa-prompt', spokenName));
        body.appendChild(el('p', 'yifa-instruction', spokenInstruction));
        var nameTakes = 0;
        var nameRecording = false;
        var nameLeft = false;
        var nameDone = el('button', 'btn btn-primary', YIFA_DONE_LABEL);
        nameDone.type = 'button';
        nameDone.hidden = true;
        nameDone.addEventListener('click', function () {
          if (nameLeft || nameRecording || nameTakes < 1) return;
          nameLeft = true;
          var take = disposeRecorder && typeof disposeRecorder.completedTake === 'function'
            ? disposeRecorder.completedTake()
            : null;
          try {
            if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);
          } catch (e10) { /* ignore */ }
          releaseRecorder();
          try { postQ34Completion(quiz, take); } catch (e11) { /* relay must not block 完成 */ }
          if (hooks.onPass) hooks.onPass(quiz);
        });
        disposeRecorder = mountYifaRecorder(body, {
          qNumber: quiz.q_number || 'Q35',
          chunkName: spokenName,
          nameOnly: true,
          onRecording: function () {
            nameRecording = true;
            nameDone.hidden = true;
          },
          onRecorded: function () {
            nameRecording = false;
            nameTakes += 1;
            nameDone.hidden = false;
            if (!nameDone || typeof nameDone.scrollIntoView !== 'function') return;
            try {
              nameDone.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            } catch (e12) {
              try { nameDone.scrollIntoView(false); } catch (e13) { /* ignore */ }
            }
          },
          onSkip: function () {
            if (nameLeft || nameRecording) return;
            nameLeft = true;
            try {
              if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);
            } catch (eSkip) { /* ignore */ }
            releaseRecorder();
            if (hooks.onSkip) hooks.onSkip(quiz);
          },
        });
        body.appendChild(nameDone);
        return;
      }

      if (type === 'sounding_mnemonic_prompt_and_record') {
        // One screen. Prompt is 哥拳. Instruction is 請讀出對應既日文.
        // No model playback. Recording follows Q4/Q7. 提交 passes at once,
        // posts the current take, and does not play the official chunk.
        // 聽正確答案 plays that file. After playback finishes the label
        // becomes 再聽 and a green 下一題 appears. The written Japanese
        // stays off this slide.
        var speakPrompt = slide.prompt != null ? String(slide.prompt) : SOUNDING_SPEAK_PROMPT;
        var speakInstruction = slide.instruction != null ? String(slide.instruction) : SOUNDING_SPEAK_INSTRUCTION;
        var speakChunk = quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
        var speakName = speakChunk.name || speakChunk.text || '';
        var speakUi = quiz.recording_ui && typeof quiz.recording_ui === 'object' ? quiz.recording_ui : {};
        var speakNextLabel = speakUi.continue_label ? String(speakUi.continue_label) : SOUNDING_SPEAK_NEXT_LABEL;
        var speakCanReplay = !!slide.chunk_audio_url;
        body.appendChild(el('p', 'prompt q54-prompt', speakPrompt));
        body.appendChild(el('p', 'instruction q54-instruction', speakInstruction));
        var speakOfficial = null;
        if (speakCanReplay) {
          speakOfficial = document.createElement('audio');
          speakOfficial.controls = false;
          speakOfficial.hidden = true;
          speakOfficial.preload = 'auto';
          speakOfficial.autoplay = false;
          speakOfficial.loop = false;
          speakOfficial.src = slide.chunk_audio_url;
          speakOfficial.setAttribute('data-official-chunk-audio', '1');
          speakOfficial.setAttribute('aria-label', SOUNDING_SPEAK_HEAR_LABEL);
          try { speakOfficial.playsInline = true; } catch (eSpeakInline) { /* ignore */ }
          try { speakOfficial.setAttribute('playsinline', ''); } catch (eSpeakInlineAttr) { /* ignore */ }
          if (typeof speakOfficial.load === 'function') {
            try { speakOfficial.load(); } catch (eSpeakLoad) { /* 聽正確答案 still calls play() */ }
          }
        }
        var speakPassed = false;
        var speakLeft = false;
        var speakHeard = false;
        var speakHearWrap = el('div', 'q54-after-submit cloze-after-submit');
        speakHearWrap.hidden = true;
        var speakHearBtn = null;
        var speakNext = el('button', 'btn q54-next cloze-next', speakNextLabel);
        speakNext.type = 'button';
        speakNext.hidden = true;
        function revealSpeakAfterPlayback() {
          if (!speakPassed || speakLeft) return;
          speakHeard = true;
          if (speakHearBtn) speakHearBtn.textContent = SOUNDING_SPEAK_HEAR_AGAIN_LABEL;
          speakNext.hidden = false;
        }
        if (speakOfficial && typeof speakOfficial.addEventListener === 'function') {
          speakOfficial.addEventListener('ended', revealSpeakAfterPlayback);
        }
        if (speakCanReplay) {
          speakHearBtn = el('button', 'btn btn-primary q54-hear cloze-hear', SOUNDING_SPEAK_HEAR_LABEL);
          speakHearBtn.type = 'button';
          speakHearBtn.addEventListener('click', function () {
            if (!speakPassed || speakLeft) return;
            try { replayOfficialChunk(speakOfficial); } catch (eSpeakHear) { /* 再聽 stays after a finished play */ }
          });
          speakHearWrap.appendChild(speakHearBtn);
        }
        speakHearWrap.appendChild(speakNext);
        if (speakOfficial) speakHearWrap.appendChild(speakOfficial);
        speakNext.addEventListener('click', function () {
          if (!speakPassed || speakLeft) return;
          if (speakCanReplay && !speakHeard) return;
          speakLeft = true;
          if (speakOfficial && typeof speakOfficial.pause === 'function') {
            try { speakOfficial.pause(); } catch (eSpeakPause) { /* ignore */ }
          }
          try {
            if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);
          } catch (eSpeakScroll) { /* ignore */ }
          if (typeof hooks.onLeave === 'function') hooks.onLeave(quiz);
        });
        disposeRecorder = mountQ54Recorder(body, {
          chunkName: speakName,
          prompt: speakPrompt,
        }, function (take) {
          if (speakPassed || speakLeft) return;
          speakPassed = true;
          if (disposeRecorder && disposeRecorder.box) disposeRecorder.box.hidden = true;
          if (disposeRecorder && disposeRecorder.submit) disposeRecorder.submit.hidden = true;
          speakHearWrap.hidden = false;
          if (!speakCanReplay) speakNext.hidden = false;
          var speakFocus = speakHearBtn || speakNext;
          if (speakFocus && typeof speakFocus.scrollIntoView === 'function') {
            try {
              speakFocus.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            } catch (eSpeakFocus) {
              try { speakFocus.scrollIntoView(false); } catch (eSpeakFocus2) { /* ignore */ }
            }
          }
          releaseRecorder();
          try { postQ34Completion(quiz, take); } catch (eSpeakPost) { /* relay must not block 提交 */ }
          if (hooks.onPass) hooks.onPass(quiz);
        });
        body.appendChild(speakHearWrap);
        return;
      }

      if (type === 'cloze_prompt_and_record') {
        // The pure Cantonese cloze is the only prompt. The chunk Name, the
        // translation, and the full gloss stay off this slide. The recorder,
        // 5s cap, mic skip, and relay follow Q34. The gray status lines
        // about 評分 and 寄去分析 stay off this slide. Stop, the 5s auto-stop,
        // and 再錄一次 do not download, post, or play the official chunk
        // file. 提交 posts the current take and passes immediately, and does
        // not play that file. The players leave the slide. 聽正確答案 plays
        // it, then becomes 再聽, and a green 下一題 appears beside it.
        var clozeText = slide.prompt != null ? String(slide.prompt) : '';
        var clozeInstruction = slide.instruction != null ? String(slide.instruction) : CLOZE_SPEAK_INSTRUCTION;
        var clozeChunk = quiz.chunk && typeof quiz.chunk === 'object' ? quiz.chunk : {};
        var clozeName = clozeChunk.name || clozeChunk.text || '';
        var clozeUi = quiz.recording_ui && typeof quiz.recording_ui === 'object' ? quiz.recording_ui : {};
        var nextLabel = clozeUi.continue_label ? String(clozeUi.continue_label) : CLOZE_NEXT_LABEL;
        var canReplay = !!slide.chunk_audio_url;
        body.appendChild(el('p', 'prompt cloze-speak-prompt', clozeText));
        body.appendChild(el('p', 'yifa-instruction', clozeInstruction));
        var officialAudio = null;
        if (canReplay) {
          officialAudio = document.createElement('audio');
          officialAudio.controls = false;
          officialAudio.hidden = true;
          officialAudio.preload = 'auto';
          officialAudio.autoplay = false;
          officialAudio.loop = false;
          officialAudio.src = slide.chunk_audio_url;
          officialAudio.setAttribute('data-official-chunk-audio', '1');
          officialAudio.setAttribute('aria-label', CLOZE_HEAR_LABEL);
          try { officialAudio.playsInline = true; } catch (eInline) { /* ignore */ }
          try { officialAudio.setAttribute('playsinline', ''); } catch (eInlineAttr) { /* ignore */ }
          if (typeof officialAudio.load === 'function') {
            try { officialAudio.load(); } catch (eLoad) { /* 聽正確答案 still calls play() */ }
          }
        }
        var clozeTakes = 0;
        var clozeRecording = false;
        var clozePassed = false;
        var clozeLeft = false;
        var clozeHeard = false;
        var clozeDone = el('button', 'btn btn-primary cloze-submit', CLOZE_SUBMIT_LABEL);
        clozeDone.type = 'button';
        clozeDone.hidden = true;
        var clozeNext = el('button', 'btn cloze-next', nextLabel);
        clozeNext.type = 'button';
        clozeNext.hidden = true;
        var hearWrap = el('div', 'cloze-after-submit');
        hearWrap.hidden = true;
        var hearBtn = null;
        if (canReplay) {
          hearBtn = el('button', 'btn btn-primary cloze-hear', CLOZE_HEAR_LABEL);
          hearBtn.type = 'button';
          hearBtn.addEventListener('click', function () {
            if (!clozePassed || clozeLeft) return;
            clozeHeard = true;
            hearBtn.textContent = CLOZE_HEAR_AGAIN_LABEL;
            clozeNext.hidden = false;
            try { replayOfficialChunk(officialAudio); } catch (eHear) { /* 再聽 stays */ }
          });
          hearWrap.appendChild(hearBtn);
        }
        hearWrap.appendChild(clozeNext);
        if (officialAudio) hearWrap.appendChild(officialAudio);
        clozeDone.addEventListener('click', function () {
          if (clozePassed || clozeLeft || clozeRecording || clozeTakes < 1) return;
          clozePassed = true;
          var take = disposeRecorder && typeof disposeRecorder.completedTake === 'function'
            ? disposeRecorder.completedTake()
            : null;
          clozeDone.hidden = true;
          if (disposeRecorder && disposeRecorder.box) disposeRecorder.box.hidden = true;
          hearWrap.hidden = false;
          if (!canReplay) clozeNext.hidden = false;
          var focusBtn = hearBtn || clozeNext;
          if (focusBtn && typeof focusBtn.scrollIntoView === 'function') {
            try {
              focusBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            } catch (e17) {
              try { focusBtn.scrollIntoView(false); } catch (e18) { /* ignore */ }
            }
          }
          releaseRecorder();
          try { postQ34Completion(quiz, take); } catch (e15) { /* relay must not block 提交 */ }
          if (hooks.onPass) hooks.onPass(quiz);
        });
        clozeNext.addEventListener('click', function () {
          if (!clozePassed || clozeLeft) return;
          if (canReplay && !clozeHeard) return;
          clozeLeft = true;
          if (officialAudio && typeof officialAudio.pause === 'function') {
            try { officialAudio.pause(); } catch (ePause) { /* ignore */ }
          }
          try {
            if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);
          } catch (e14) { /* ignore */ }
          if (typeof hooks.onLeave === 'function') hooks.onLeave(quiz);
        });
        disposeRecorder = mountYifaRecorder(body, {
          qNumber: quiz.q_number || 'Q39',
          chunkName: clozeName,
          nameOnly: true,
          quietStatus: true,
          prompt: clozeText,
          layout: 'cloze',
          onRecording: function () {
            clozeRecording = true;
            clozeDone.hidden = true;
          },
          onRecorded: function () {
            clozeRecording = false;
            clozeTakes += 1;
            clozeDone.hidden = false;
            if (!clozeDone || typeof clozeDone.scrollIntoView !== 'function') return;
            try {
              clozeDone.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            } catch (e19) {
              try { clozeDone.scrollIntoView(false); } catch (e20) { /* ignore */ }
            }
          },
          onSkip: function () {
            if (clozePassed || clozeLeft || clozeRecording) return;
            clozeLeft = true;
            try {
              if (typeof global.scrollTo === 'function') global.scrollTo(0, 0);
            } catch (eSkip) { /* ignore */ }
            releaseRecorder();
            if (hooks.onSkip) hooks.onSkip(quiz);
          },
        });
        if (disposeRecorder.actions) disposeRecorder.actions.appendChild(clozeDone);
        else body.appendChild(clozeDone);
        body.appendChild(hearWrap);
        return;
      }

      if (type === 'palace_hotspot_preview') {
        // The hotspot is already drawn around the locus. No tap handler:
        // a tap on the picture does not grade and does not advance.
        // click only on the preview button, same as the bubble buttons.
        // An empty instruction stays off the slide. Q43 still fills its
        // locked preview sentence before this render.
        var previewText = slide.instruction;
        if (previewText == null || previewText === undefined) previewText = CONCEPT_BUBBLES_PREVIEW_INSTRUCTION;
        if (previewText) body.appendChild(el('p', 'instruction', previewText));
        var previewWrap = el('div', 'tap-wrap q43-palace-preview');
        var previewImg = el('img', 'tap-img');
        var previewSrc = slide.image || '';
        previewImg.src = previewSrc;
        previewImg.alt = '';
        previewImg.draggable = false;
        previewImg.setAttribute('src', previewSrc);
        previewImg.setAttribute('alt', '');
        previewWrap.appendChild(previewImg);
        var previewHs = slide.hotspot;
        var previewBoxes = slide.hotspots && slide.hotspots.length ? slide.hotspots : (previewHs ? [previewHs] : []);
        if (previewBoxes.length > 1) paintHotspotShapes(previewWrap, previewBoxes, 'hotspot-hint q43-hotspot');
        else if (previewHs) paintHotspotShape(previewWrap, previewHs, 'hotspot-hint q43-hotspot');
        body.appendChild(previewWrap);
        var previewNext = el('button', 'btn btn-primary q43-next', slide.button || CONCEPT_BUBBLES_PREVIEW_BUTTON);
        previewNext.type = 'button';
        previewNext.addEventListener('click', function () {
          idx++;
          renderSlide();
        });
        body.appendChild(previewNext);
        return;
      }

      if (type === 'passage_yifa_preview') {
        // Slide 1. Exact passage occasion translation only. Empty
        // instruction stays off the slide. 「我已經記好」 goes to slide 2.
        // click only, so iPhone Chrome does not count one tap twice.
        if (slide.text) body.appendChild(el('p', 'q58-yifa', slide.text));
        var rememberYifa = el(
          'button',
          'btn btn-primary q58-remember',
          slide.button || PASSAGE_YIFA_SCENE_REMEMBER_LABEL
        );
        rememberYifa.type = 'button';
        rememberYifa.addEventListener('click', function () {
          idx++;
          renderSlide();
        });
        body.appendChild(rememberYifa);
        return;
      }

      if (type === 'single_choice_scene') {
        // Slide 2. Do not keep 「極之」. Instruction is 揀啱既場景.
        // Choosing does not grade. 提交 grades. Empty submit is ignored.
        // Wrong shows 「錯 請再提交答案」 above 提交 until the next submit.
        // Correct shows 「啱」 above 「下一題」 and waits.
        body.appendChild(el(
          'p',
          'instruction',
          slide.instruction || PASSAGE_YIFA_SCENE_INSTRUCTION
        ));
        var sceneCorrect = slide.correct != null ? String(slide.correct) : PASSAGE_YIFA_SCENE_CORRECT;
        var sceneOptions = Array.isArray(slide.options) && slide.options.length
          ? slide.options.map(function (text) { return String(text); })
          : [sceneCorrect];
        var sceneSelected = '';
        var sceneButtons = [];
        var sceneList = el('div', 'choices q58-choices');
        var sceneLocked = false;
        sceneOptions.forEach(function (opt) {
          var sceneBtn = el('button', 'btn choice q58-choice', opt);
          sceneBtn.type = 'button';
          sceneBtn.addEventListener('click', function () {
            if (sceneLocked) return;
            sceneSelected = opt;
            sceneButtons.forEach(function (other) {
              if (other === sceneBtn) other.classList.add('selected');
              else other.classList.remove('selected');
            });
          });
          sceneButtons.push(sceneBtn);
          sceneList.appendChild(sceneBtn);
        });
        body.appendChild(sceneList);
        var sceneFail = el('p', 'q58-fail');
        sceneFail.hidden = true;
        sceneFail.setAttribute('aria-live', 'polite');
        body.appendChild(sceneFail);
        var sceneSubmit = el(
          'button',
          'btn btn-primary q58-submit',
          slide.submit_label || PASSAGE_YIFA_SCENE_SUBMIT_LABEL
        );
        sceneSubmit.type = 'button';
        sceneSubmit.addEventListener('click', function () {
          if (sceneLocked) return;
          if (!sceneSelected) return;
          if (sceneSelected === sceneCorrect) {
            sceneLocked = true;
            sceneFail.hidden = true;
            sceneFail.textContent = '';
            sceneSubmit.hidden = true;
            sceneButtons.forEach(function (btn) { btn.disabled = true; });
            var okMark = el('p', 'q58-ok', PASSAGE_YIFA_SCENE_OK_MARK);
            var nextBtn = el('button', 'btn btn-primary q58-next', PASSAGE_YIFA_SCENE_NEXT_LABEL);
            nextBtn.type = 'button';
            nextBtn.addEventListener('click', function () {
              if (hooks.onPass) hooks.onPass(quiz);
            });
            body.appendChild(okMark);
            body.appendChild(nextBtn);
            return;
          }
          sceneFail.hidden = false;
          sceneFail.textContent = slide.fail_message || PASSAGE_YIFA_SCENE_FAIL_MESSAGE;
          if (hooks.onFail) hooks.onFail(quiz);
        });
        body.appendChild(sceneSubmit);
        return;
      }

      if (type === 'sounding_object_description') {
        // Slide 1. Exact description only. Empty instruction stays off
        // the slide. 「已經記好」 goes to slide 2. click only, so iPhone
        // Chrome does not count one tap twice.
        if (slide.text) body.appendChild(el('p', 'q53-description', slide.text));
        var rememberSplit = el(
          'button',
          'btn btn-primary q53-remember',
          slide.button || SOUNDING_SPLIT_CHOICE_REMEMBER_LABEL
        );
        rememberSplit.type = 'button';
        rememberSplit.addEventListener('click', function () {
          idx++;
          renderSlide();
        });
        body.appendChild(rememberSplit);
        return;
      }

      if (type === 'sounding_split_choice') {
        // Slide 2. Do not keep the slide 1 description. Instruction is
        // 揀番啱既諧音. Four options, graded on tap. Wrong shows 唔啱
        // above the buttons and stays. Correct leaves at once.
        body.appendChild(el(
          'p',
          'instruction',
          slide.instruction || SOUNDING_SPLIT_CHOICE_INSTRUCTION
        ));
        var splitFail = el('p', 'q53-fail');
        splitFail.hidden = true;
        splitFail.setAttribute('aria-live', 'polite');
        body.appendChild(splitFail);
        var splitCorrect = slide.correct != null ? String(slide.correct) : SOUNDING_SPLIT_CHOICE_CORRECT;
        var splitOptions = Array.isArray(slide.options) && slide.options.length
          ? slide.options.map(function (text) { return String(text); })
          : [splitCorrect];
        var splitList = el('div', 'choices q53-choices');
        var splitAdvancing = false;
        splitOptions.forEach(function (opt) {
          var splitBtn = el('button', 'btn choice q53-choice', opt);
          splitBtn.type = 'button';
          splitBtn.addEventListener('click', function () {
            if (splitAdvancing) return;
            if (opt === splitCorrect) {
              splitAdvancing = true;
              idx++;
              renderSlide();
              return;
            }
            splitFail.hidden = false;
            splitFail.textContent = slide.fail_message || SOUNDING_SPLIT_CHOICE_FAIL_MESSAGE;
          });
          splitList.appendChild(splitBtn);
        });
        body.appendChild(splitList);
        return;
      }

      if (type === 'yifa_meaning_link' || type === 'sounding_split_link') {
        // Tap one column, then the other. click only, so iPhone Chrome
        // does not count one tap twice. 提交 grades the whole set once.
        // Wrong lines stay on this question. Q51 shows the correct pairing
        // and waits for 重做 or 下一題. Q52 still leaves at once on a full match.
        mountYifaMeaningLink(slide);
        return;
      }

      if (type === 'hear_tap_listen') {
        // 極く Q44 only. One 「播放」 for the chunk clip. After that play,
        // 「重播」 and 「我已經記住咗」. No writing and no instruction.
        var listenWrap = mountHearTapOpeningListen(body, slide.audio || HEAR_TAP_CHUNK_AUDIO, {
          rate: slide.rate != null ? slide.rate : 1,
        }, function () {
          idx++;
          renderSlide();
        });
        if (listenWrap && listenWrap.children && listenWrap.children[0]) {
          hearTapAudio = listenWrap.children[0];
        }
        return;
      }

      if (type === 'hear_and_tap') {
        // Excerpt-start clip. Tap is judged on file time. A miss slows
        // the next play and floats that speed. 「播放」 restarts at the
        // current rate. A hit reveals the 廣日混合句 only.
        mountHearAndTap(slide);
        return;
      }

      if (type === 'concept_bubbles') {
        // Bubbles only. Check on tap. No submit. Correct bubbles leave the
        // screen. A wrong bubble stays, and 「唔啱」 floats at the bottom
        // without marking which remaining bubbles are correct.
        // click only: iPhone Chrome fires click for a button tap. A second
        // touchend listener would count the same tap twice.
        body.appendChild(el('p', 'instruction', slide.instruction || CONCEPT_BUBBLES_INSTRUCTION));
        var bubbleSource = Array.isArray(slide.bubbles) ? slide.bubbles.slice() : [];
        var bubbleShown = slide.shuffle === false ? bubbleSource : shuffle(bubbleSource);
        var bubbleSpace = el('div', 'bubble-space');
        var bubbleRemaining = 0;
        bubbleShown.forEach(function (bubble) {
          if (bubble && bubble.correct === true) bubbleRemaining += 1;
        });
        var bubbleAdvancing = false;
        var bubbleFail = slide.wrong_message || CONCEPT_BUBBLES_FAIL_MESSAGE;
        bubbleShown.forEach(function (bubble) {
          if (!bubble || bubble.text == null) return;
          var bubbleBtn = el('button', 'btn concept-bubble', String(bubble.text));
          bubbleBtn.type = 'button';
          if (bubble.id != null) bubbleBtn.setAttribute('data-bubble-id', String(bubble.id));
          bubbleBtn.addEventListener('click', function () {
            if (bubbleAdvancing || bubbleBtn.hidden) return;
            if (bubble.correct === true) {
              bubbleBtn.hidden = true;
              bubbleBtn.disabled = true;
              bubbleRemaining -= 1;
              clearFeedback();
              if (bubbleRemaining <= 0) {
                bubbleAdvancing = true;
                idx++;
                renderSlide();
              }
              return;
            }
            showFail(bubbleFail);
          });
          bubbleSpace.appendChild(bubbleBtn);
        });
        body.appendChild(bubbleSpace);
        return;
      }

      // Unknown slide type: skip with note
      body.appendChild(el('p', 'instruction', '未支援嘅題型：' + type));
      const skip = el('button', 'btn', '跳過');
      skip.type = 'button';
      skip.addEventListener('click', () => {
        idx++;
        renderSlide();
      });
      body.appendChild(skip);
    }

    renderSlide();
  }

  global.QuizRunner = {
    run: run,
    reportLines: reportLines,
    formatReport: formatReport,
    prepareSlides: prepareSlides,
    isSegmentShadow: isSegmentShadow,
    shadowSlidePlan: shadowSlidePlan,
    wholeSentenceShadowRate: wholeSentenceShadowRate,
    isWholeSentenceListening: isWholeSentenceListening,
    wholeSentenceListenRate: wholeSentenceListenRate,
    multiTapTargets: multiTapTargets,
    multiTapImage: multiTapImage,
    gradeMultiTap: gradeMultiTap,
    gradeGroupAudio: gradeGroupAudio,
    placementAfterReturnMisplaced: placementAfterReturnMisplaced,
    hotspotRect: hotspotRect,
    audioListenAdvanceLabel: audioListenAdvanceLabel,
    Q6_NEXT_DELAY_MS: Q6_NEXT_DELAY_MS,
    gradeInputMethod: gradeInputMethod,
    gradeSoundingToWriting: gradeSoundingToWriting,
    gradeHighlightSelection: gradeHighlightSelection,
    highlightExpectedText: highlightExpectedText,
    pickHighlightPassage: pickHighlightPassage,
    highlightSelectionText: highlightSelectionText,
    FORM_HELP_SEEN_KEY: FORM_HELP_SEEN_KEY,
    FORM_HELP_LABEL: FORM_HELP_LABEL,
    FORM_HELP_LINES: FORM_HELP_LINES,
    FORM_SUBMIT_LABEL: FORM_SUBMIT_LABEL,
    gradeOrderText: gradeOrderText,
    orderTextSlideShown: orderTextSlideShown,
    pronunciationContrastSlides: pronunciationContrastSlides,
    mixedSentenceClassifySlides: mixedSentenceClassifySlides,
    MIXED_CLASSIFY_OBJECTIVE: MIXED_CLASSIFY_OBJECTIVE,
    MIXED_CLASSIFY_STEP_LABEL: MIXED_CLASSIFY_STEP_LABEL,
    MIXED_CLASSIFY_INSTRUCTION: MIXED_CLASSIFY_INSTRUCTION,
    drawYifaShortName: drawYifaShortName,
    yifaToSpokenSlides: yifaToSpokenSlides,
    nameToSpokenSlides: nameToSpokenSlides,
    clozeSpeakSlides: clozeSpeakSlides,
    CLOZE_SPEAK_OBJECTIVE: CLOZE_SPEAK_OBJECTIVE,
    CLOZE_SPEAK_STEP_LABEL: CLOZE_SPEAK_STEP_LABEL,
    CLOZE_SPEAK_INSTRUCTION: CLOZE_SPEAK_INSTRUCTION,
    MIXED_STEM_OBJECTIVE: MIXED_STEM_OBJECTIVE,
    MIXED_STEM_STEP_LABEL: MIXED_STEM_STEP_LABEL,
    MIXED_STEM_PROMPT: MIXED_STEM_PROMPT,
    MIXED_STEM_FAIL_MESSAGE: MIXED_STEM_FAIL_MESSAGE,
    MIXED_STEM_SUBMIT_LABEL: MIXED_STEM_SUBMIT_LABEL,
    sampleMixedStemDistractors: sampleMixedStemDistractors,
    mixedStemHighlightParts: mixedStemHighlightParts,
    mixedStemToChunkMeaningSlides: mixedStemToChunkMeaningSlides,
    gradeMixedStemSelection: gradeMixedStemSelection,
    SOUNDING_MEANING_OBJECTIVE: SOUNDING_MEANING_OBJECTIVE,
    SOUNDING_MEANING_STEP_LABEL: SOUNDING_MEANING_STEP_LABEL,
    SOUNDING_MEANING_PROMPT: SOUNDING_MEANING_PROMPT,
    SOUNDING_MEANING_FAIL_MESSAGE: SOUNDING_MEANING_FAIL_MESSAGE,
    SOUNDING_MEANING_SUBMIT_LABEL: SOUNDING_MEANING_SUBMIT_LABEL,
    SOUNDING_MEANING_REPLAY_LABEL: SOUNDING_MEANING_REPLAY_LABEL,
    SOUNDING_MEANING_AUDIO_URL: SOUNDING_MEANING_AUDIO_URL,
    sampleSoundingToMeaning: sampleSoundingToMeaning,
    soundingToMeaningSlides: soundingToMeaningSlides,
    gradeSoundingToMeaningSelection: gradeSoundingToMeaningSelection,
    OBJECT_DESCRIPTION_OBJECTIVE: OBJECT_DESCRIPTION_OBJECTIVE,
    OBJECT_DESCRIPTION_STEP_LABEL: OBJECT_DESCRIPTION_STEP_LABEL,
    OBJECT_DESCRIPTION_PROMPT: OBJECT_DESCRIPTION_PROMPT,
    OBJECT_DESCRIPTION_FAIL_MESSAGE: OBJECT_DESCRIPTION_FAIL_MESSAGE,
    OBJECT_DESCRIPTION_SUBMIT_LABEL: OBJECT_DESCRIPTION_SUBMIT_LABEL,
    sampleObjectDescriptionToMeaning: sampleObjectDescriptionToMeaning,
    objectDescriptionToMeaningSlides: objectDescriptionToMeaningSlides,
    gradeObjectDescriptionSelection: gradeObjectDescriptionSelection,
    NATIVE_MEANING_OBJECTIVE: NATIVE_MEANING_OBJECTIVE,
    NATIVE_MEANING_STEP_LABEL: NATIVE_MEANING_STEP_LABEL,
    NATIVE_MEANING_FAIL_MESSAGE: NATIVE_MEANING_FAIL_MESSAGE,
    COMBINED_IMAGE_OBJECTIVE: COMBINED_IMAGE_OBJECTIVE,
    COMBINED_IMAGE_STEP_LABEL: COMBINED_IMAGE_STEP_LABEL,
    COMBINED_IMAGE_INSTRUCTION: COMBINED_IMAGE_INSTRUCTION,
    COMBINED_IMAGE_FAIL_MESSAGE: COMBINED_IMAGE_FAIL_MESSAGE,
    COMBINED_IMAGE_OK_MARK: COMBINED_IMAGE_OK_MARK,
    COMBINED_IMAGE_NEXT_LABEL: COMBINED_IMAGE_NEXT_LABEL,
    COMBINED_IMAGE_REVEAL_MS: COMBINED_IMAGE_REVEAL_MS,
    gradeCombinedImageTap: gradeCombinedImageTap,
    gradeCombinedImagePromptTap: gradeCombinedImagePromptTap,
    pointInHotspot: pointInHotspot,
    copyHotspot: copyHotspot,
    copySoundingHotspots: copySoundingHotspots,
    frontSoundingBoxAt: frontSoundingBoxAt,
    hotspotPolygonPoints: hotspotPolygonPoints,
    soundingMnemonicCombinedSlides: soundingMnemonicCombinedSlides,
    sampleNativeMeaningToMeaningObject: sampleNativeMeaningToMeaningObject,
    nativeMeaningToMeaningObjectSlides: nativeMeaningToMeaningObjectSlides,
    SOUNDING_MNEMONIC_OBJECTIVE: SOUNDING_MNEMONIC_OBJECTIVE,
    SOUNDING_MNEMONIC_STEP_LABEL: SOUNDING_MNEMONIC_STEP_LABEL,
    SOUNDING_MNEMONIC_FAIL_MESSAGE: SOUNDING_MNEMONIC_FAIL_MESSAGE,
    SOUNDING_MNEMONIC_REMEMBER_LABEL: SOUNDING_MNEMONIC_REMEMBER_LABEL,
    SOUNDING_MNEMONIC_PICK_INSTRUCTION: SOUNDING_MNEMONIC_PICK_INSTRUCTION,
    SOUNDING_MNEMONIC_TAP_INSTRUCTION: SOUNDING_MNEMONIC_TAP_INSTRUCTION,
    soundingMnemonicImages: soundingMnemonicImages,
    soundingToMnemonicSlides: soundingToMnemonicSlides,
    CONCEPT_BUBBLES_OBJECTIVE: CONCEPT_BUBBLES_OBJECTIVE,
    CONCEPT_BUBBLES_STEP_LABEL: CONCEPT_BUBBLES_STEP_LABEL,
    CONCEPT_BUBBLES_PREVIEW_INSTRUCTION: CONCEPT_BUBBLES_PREVIEW_INSTRUCTION,
    CONCEPT_BUBBLES_PREVIEW_BUTTON: CONCEPT_BUBBLES_PREVIEW_BUTTON,
    CONCEPT_BUBBLES_INSTRUCTION: CONCEPT_BUBBLES_INSTRUCTION,
    CONCEPT_BUBBLES_FAIL_MESSAGE: CONCEPT_BUBBLES_FAIL_MESSAGE,
    conceptBubbleSlides: conceptBubbleSlides,
    COMBINED_MEANING_OBJECTIVE: COMBINED_MEANING_OBJECTIVE,
    COMBINED_MEANING_STEP_LABEL: COMBINED_MEANING_STEP_LABEL,
    COMBINED_MEANING_REMEMBER_LABEL: COMBINED_MEANING_REMEMBER_LABEL,
    COMBINED_SOUNDING_BUBBLES_OBJECTIVE: COMBINED_SOUNDING_BUBBLES_OBJECTIVE,
    COMBINED_SOUNDING_BUBBLES_STEP_LABEL: COMBINED_SOUNDING_BUBBLES_STEP_LABEL,
    COMBINED_SOUNDING_BUBBLES_REMEMBER_LABEL: COMBINED_SOUNDING_BUBBLES_REMEMBER_LABEL,
    COMBINED_SOUNDING_BUBBLES_INSTRUCTION: COMBINED_SOUNDING_BUBBLES_INSTRUCTION,
    LISTEN_SOUNDING_PIECES_OBJECTIVE: LISTEN_SOUNDING_PIECES_OBJECTIVE,
    LISTEN_SOUNDING_PIECES_STEP_LABEL: LISTEN_SOUNDING_PIECES_STEP_LABEL,
    COMBINED_SOUNDING_OBJECT_OBJECTIVE: COMBINED_SOUNDING_OBJECT_OBJECTIVE,
    COMBINED_SOUNDING_OBJECT_STEP_LABEL: COMBINED_SOUNDING_OBJECT_STEP_LABEL,
    COMBINED_SOUNDING_OBJECT_INSTRUCTION: COMBINED_SOUNDING_OBJECT_INSTRUCTION,
    PASSAGE_YIFA_SCENE_OBJECTIVE: PASSAGE_YIFA_SCENE_OBJECTIVE,
    PASSAGE_YIFA_SCENE_STEP_LABEL: PASSAGE_YIFA_SCENE_STEP_LABEL,
    PASSAGE_YIFA_SCENE_YIFA: PASSAGE_YIFA_SCENE_YIFA,
    PASSAGE_YIFA_SCENE_REMEMBER_LABEL: PASSAGE_YIFA_SCENE_REMEMBER_LABEL,
    PASSAGE_YIFA_SCENE_INSTRUCTION: PASSAGE_YIFA_SCENE_INSTRUCTION,
    PASSAGE_YIFA_SCENE_CORRECT: PASSAGE_YIFA_SCENE_CORRECT,
    PASSAGE_YIFA_SCENE_SUBMIT_LABEL: PASSAGE_YIFA_SCENE_SUBMIT_LABEL,
    PASSAGE_YIFA_SCENE_FAIL_MESSAGE: PASSAGE_YIFA_SCENE_FAIL_MESSAGE,
    PASSAGE_YIFA_SCENE_OK_MARK: PASSAGE_YIFA_SCENE_OK_MARK,
    PASSAGE_YIFA_SCENE_NEXT_LABEL: PASSAGE_YIFA_SCENE_NEXT_LABEL,
    PASSAGE_YIFA_SCENE_POOL: PASSAGE_YIFA_SCENE_POOL,
    samplePassageYifaScene: samplePassageYifaScene,
    passageYifaSceneSlides: passageYifaSceneSlides,
    combinedSoundingObjectSlides: combinedSoundingObjectSlides,
    sampleCombinedSoundingBubbles: sampleCombinedSoundingBubbles,
    combinedSoundingBubbleSlides: combinedSoundingBubbleSlides,
    YIFA_LINK_OBJECTIVE: YIFA_LINK_OBJECTIVE,
    YIFA_LINK_STEP_LABEL: YIFA_LINK_STEP_LABEL,
    YIFA_LINK_SUBMIT_LABEL: YIFA_LINK_SUBMIT_LABEL,
    YIFA_LINK_RETRY_LABEL: YIFA_LINK_RETRY_LABEL,
    YIFA_LINK_NEXT_LABEL: YIFA_LINK_NEXT_LABEL,
    YIFA_LINK_OK_MARK: YIFA_LINK_OK_MARK,
    sampleYifaMeaningLink: sampleYifaMeaningLink,
    yifaMeaningLinkSlides: yifaMeaningLinkSlides,
    gradeYifaMeaningLinks: gradeYifaMeaningLinks,
    SOUNDING_SPLIT_LINK_OBJECTIVE: SOUNDING_SPLIT_LINK_OBJECTIVE,
    SOUNDING_SPLIT_LINK_STEP_LABEL: SOUNDING_SPLIT_LINK_STEP_LABEL,
    SOUNDING_SPLIT_LINK_INSTRUCTION: SOUNDING_SPLIT_LINK_INSTRUCTION,
    SOUNDING_SPLIT_LINK_SUBMIT_LABEL: SOUNDING_SPLIT_LINK_SUBMIT_LABEL,
    sampleSoundingSplitLink: sampleSoundingSplitLink,
    soundingSplitLinkSlides: soundingSplitLinkSlides,
    SOUNDING_SPLIT_CHOICE_OBJECTIVE: SOUNDING_SPLIT_CHOICE_OBJECTIVE,
    SOUNDING_SPLIT_CHOICE_STEP_LABEL: SOUNDING_SPLIT_CHOICE_STEP_LABEL,
    SOUNDING_SPLIT_CHOICE_DESCRIPTION: SOUNDING_SPLIT_CHOICE_DESCRIPTION,
    SOUNDING_SPLIT_CHOICE_REMEMBER_LABEL: SOUNDING_SPLIT_CHOICE_REMEMBER_LABEL,
    SOUNDING_SPLIT_CHOICE_INSTRUCTION: SOUNDING_SPLIT_CHOICE_INSTRUCTION,
    SOUNDING_SPLIT_CHOICE_CORRECT: SOUNDING_SPLIT_CHOICE_CORRECT,
    SOUNDING_SPLIT_CHOICE_FAIL_MESSAGE: SOUNDING_SPLIT_CHOICE_FAIL_MESSAGE,
    SOUNDING_SPLIT_CHOICE_POOL: SOUNDING_SPLIT_CHOICE_POOL,
    sampleSoundingSplitChoice: sampleSoundingSplitChoice,
    soundingSplitChoiceSlides: soundingSplitChoiceSlides,
    SOUNDING_SPEAK_OBJECTIVE: SOUNDING_SPEAK_OBJECTIVE,
    SOUNDING_SPEAK_STEP_LABEL: SOUNDING_SPEAK_STEP_LABEL,
    SOUNDING_SPEAK_PROMPT: SOUNDING_SPEAK_PROMPT,
    SOUNDING_SPEAK_INSTRUCTION: SOUNDING_SPEAK_INSTRUCTION,
    SOUNDING_SPEAK_AUDIO_URL: SOUNDING_SPEAK_AUDIO_URL,
    SOUNDING_SPEAK_RECORD_LABEL: SOUNDING_SPEAK_RECORD_LABEL,
    SOUNDING_SPEAK_STOP_LABEL: SOUNDING_SPEAK_STOP_LABEL,
    SOUNDING_SPEAK_REDO_LABEL: SOUNDING_SPEAK_REDO_LABEL,
    SOUNDING_SPEAK_SUBMIT_LABEL: SOUNDING_SPEAK_SUBMIT_LABEL,
    SOUNDING_SPEAK_HEAR_LABEL: SOUNDING_SPEAK_HEAR_LABEL,
    SOUNDING_SPEAK_HEAR_AGAIN_LABEL: SOUNDING_SPEAK_HEAR_AGAIN_LABEL,
    SOUNDING_SPEAK_NEXT_LABEL: SOUNDING_SPEAK_NEXT_LABEL,
    soundingMnemonicSpeakSlides: soundingMnemonicSpeakSlides,
    HEAR_TAP_OBJECTIVE: HEAR_TAP_OBJECTIVE,
    HEAR_TAP_STEP_LABEL: HEAR_TAP_STEP_LABEL,
    HEAR_TAP_INSTRUCTION: HEAR_TAP_INSTRUCTION,
    HEAR_TAP_TARGET: HEAR_TAP_TARGET,
    HEAR_TAP_BUTTON: HEAR_TAP_BUTTON,
    HEAR_TAP_NEXT_LABEL: HEAR_TAP_NEXT_LABEL,
    HEAR_TAP_DRAW_COUNT: HEAR_TAP_DRAW_COUNT,
    HEAR_TAP_RATES: HEAR_TAP_RATES,
    HEAR_TAP_PLAY_LABEL: HEAR_TAP_PLAY_LABEL,
    HEAR_TAP_REPLAY_LABEL: HEAR_TAP_REPLAY_LABEL,
    HEAR_TAP_REMEMBER_LABEL: HEAR_TAP_REMEMBER_LABEL,
    HEAR_TAP_LISTEN_QUIZ_ID: HEAR_TAP_LISTEN_QUIZ_ID,
    HEAR_TAP_CHUNK_AUDIO: HEAR_TAP_CHUNK_AUDIO,
    HEAR_TAP_MISS_HALF: HEAR_TAP_MISS_HALF,
    HEAR_TAP_MISS_QUARTER: HEAR_TAP_MISS_QUARTER,
    HEAR_TAP_MISS_NOTE_MS: HEAR_TAP_MISS_NOTE_MS,
    hearTapRateForMisses: hearTapRateForMisses,
    hearTapMissNote: hearTapMissNote,
    hearTapWindowHit: hearTapWindowHit,
    drawHearTapItems: drawHearTapItems,
    hearTapSlides: hearTapSlides,
    TYPE3_OBJECTIVE: TYPE3_OBJECTIVE,
    TYPE3_STEP_LABEL: TYPE3_STEP_LABEL,
    TYPE3_INSTRUCTION: TYPE3_INSTRUCTION,
    TYPE3_BOX_HAS: TYPE3_BOX_HAS,
    TYPE3_BOX_NONE: TYPE3_BOX_NONE,
    TYPE3_DRAW_COUNT: TYPE3_DRAW_COUNT,
    drawType3Sentence: drawType3Sentence,
    type3GroupAudioSlides: type3GroupAudioSlides,
    CLOZE_SUBMIT_LABEL: CLOZE_SUBMIT_LABEL,
    CLOZE_HEAR_LABEL: CLOZE_HEAR_LABEL,
    CLOZE_HEAR_AGAIN_LABEL: CLOZE_HEAR_AGAIN_LABEL,
    CLOZE_NEXT_LABEL: CLOZE_NEXT_LABEL,
    drawYueExamplePair: drawYueExamplePair,
    drawYueExamplePage: drawYueExamplePage,
    gradeYueExampleSelection: gradeYueExampleSelection,
    yifaToYueExampleSlides: yifaToYueExampleSlides,
    drawMixedPickPage: drawMixedPickPage,
    yifaToMixedPickSlides: yifaToMixedPickSlides,
    MIXED_PICK_OBJECTIVE: MIXED_PICK_OBJECTIVE,
    MIXED_PICK_STEP_LABEL: MIXED_PICK_STEP_LABEL,
    MIXED_PICK_SENSE_LABEL: MIXED_PICK_SENSE_LABEL,
    MIXED_PICK_FAIL_MESSAGE: MIXED_PICK_FAIL_MESSAGE,
    MIXED_PICK_PROMPT: MIXED_PICK_PROMPT,
    YUE_EXAMPLE_OBJECTIVE: YUE_EXAMPLE_OBJECTIVE,
    YUE_EXAMPLE_STEP_LABEL: YUE_EXAMPLE_STEP_LABEL,
    PASSAGE_YUE_EXAMPLE_OBJECTIVE: PASSAGE_YUE_EXAMPLE_OBJECTIVE,
    PASSAGE_YUE_EXAMPLE_QUIZ_ID: PASSAGE_YUE_EXAMPLE_QUIZ_ID,
    PASSAGE_YUE_EXAMPLE_STEP_LABEL: PASSAGE_YUE_EXAMPLE_STEP_LABEL,
    isYueExampleQuiz: isYueExampleQuiz,
    YUE_EXAMPLE_SENSE_LABEL: YUE_EXAMPLE_SENSE_LABEL,
    YUE_EXAMPLE_SUBMIT_LABEL: YUE_EXAMPLE_SUBMIT_LABEL,
    YUE_EXAMPLE_FAIL_MESSAGE: YUE_EXAMPLE_FAIL_MESSAGE,
    YUE_EXAMPLE_PROMPT: YUE_EXAMPLE_PROMPT,
    PALACE_OBJECTIVE: PALACE_OBJECTIVE,
    PALACE_STEP_LABEL: PALACE_STEP_LABEL,
    PALACE_PROMPT: PALACE_PROMPT,
    PALACE_FAIL_MESSAGE: PALACE_FAIL_MESSAGE,
    PALACE_STORAGE_KEY: PALACE_STORAGE_KEY,
    PALACE_COLOR_DEFAULT: PALACE_COLOR_DEFAULT,
    PALACE_ADVANCE_MS: PALACE_ADVANCE_MS,
    readPalaceState: readPalaceState,
    writePalaceState: writePalaceState,
    palaceOwnShorts: palaceOwnShorts,
    palaceDistractorLabels: palaceDistractorLabels,
    samplePalaceDistractors: samplePalaceDistractors,
    palaceQ36Available: palaceQ36Available,
    buildPalaceRun: buildPalaceRun,
    yifaGridPalaceSlides: yifaGridPalaceSlides,
    yifaRecordingFilename: yifaRecordingFilename,
    NAME_SPOKEN_STEP_LABEL: NAME_SPOKEN_STEP_LABEL,
    NAME_SPOKEN_PROMPT_LABEL: NAME_SPOKEN_PROMPT_LABEL,
    NAME_SPOKEN_INSTRUCTION: NAME_SPOKEN_INSTRUCTION,
    YIFA_STEP_LABEL: YIFA_STEP_LABEL,
    YIFA_HK_FLAG: YIFA_HK_FLAG,
    YIFA_JP_FLAG: YIFA_JP_FLAG,
    YIFA_JP_LABEL: YIFA_JP_LABEL,
    YIFA_SENSE_LABEL: YIFA_SENSE_LABEL,
    YIFA_RECORD_INSTRUCTION: YIFA_RECORD_INSTRUCTION,
    YIFA_PEEK_MARK: YIFA_PEEK_MARK,
    YIFA_HEAR_LABEL: YIFA_HEAR_LABEL,
    YIFA_HEAR_AGAIN_LABEL: YIFA_HEAR_AGAIN_LABEL,
    YIFA_NEXT_LABEL: YIFA_NEXT_LABEL,
    YIFA_AUDIO_URL: YIFA_AUDIO_URL,
    YIFA_IDLE_STATUS: YIFA_IDLE_STATUS,
    YIFA_RECORDING_STATUS: YIFA_RECORDING_STATUS,
    YIFA_AFTER_STATUS: YIFA_AFTER_STATUS,
    YIFA_DONE_LABEL: YIFA_DONE_LABEL,
    YIFA_REPLAY_LABEL: YIFA_REPLAY_LABEL,
    YIFA_MAX_RECORDING_MS: YIFA_MAX_RECORDING_MS,
    Q34_COMPLETION_RELAY_URL: Q34_COMPLETION_RELAY_URL,
    formatHktStamp: formatHktStamp,
    recordingExtension: recordingExtension,
    contrastSentencesDiffer: contrastSentencesDiffer,
    gradeContrastClassification: gradeContrastClassification,
    contrastPartialCredit: contrastPartialCredit,
    CONTRAST_SUBMIT_LABEL: CONTRAST_SUBMIT_LABEL,
    CONTRAST_FAIL_MESSAGE: CONTRAST_FAIL_MESSAGE,
    CONTRAST_RIGHT_MARK: CONTRAST_RIGHT_MARK,
    CONTRAST_NEXT_MESSAGE: CONTRAST_NEXT_MESSAGE,
    CONTRAST_DONE_MESSAGE: CONTRAST_DONE_MESSAGE,
    CONTRAST_NEXT_DELAY_MS: CONTRAST_NEXT_DELAY_MS,
    LISTEN_SEQUENCE_OBJECTIVE: LISTEN_SEQUENCE_OBJECTIVE,
    LISTEN_SEQUENCE_STEP_LABEL: LISTEN_SEQUENCE_STEP_LABEL,
    LISTEN_SEQUENCE_INSTRUCTION: LISTEN_SEQUENCE_INSTRUCTION,
    LISTEN_SEQUENCE_PLAY_LABEL: LISTEN_SEQUENCE_PLAY_LABEL,
    LISTEN_SEQUENCE_NEXT_LABEL: LISTEN_SEQUENCE_NEXT_LABEL,
    LISTEN_SEQUENCE_REPLAY_LABEL: LISTEN_SEQUENCE_REPLAY_LABEL,
    LISTEN_SEQUENCE_OK_MARK: LISTEN_SEQUENCE_OK_MARK,
    LISTEN_SEQUENCE_FAIL_MESSAGE: LISTEN_SEQUENCE_FAIL_MESSAGE,
    LISTEN_SEQUENCE_REVEAL_MS: LISTEN_SEQUENCE_REVEAL_MS,
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = global.QuizRunner;
  }
})(typeof window !== 'undefined' ? window : global);

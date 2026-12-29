(async function () {
  const params = new URLSearchParams(location.search);
  const slug = params.get('slug');
  const runUnlocked = params.get('run') === 'unlocked';
  const titleEl = document.getElementById('group-title');
  const metaEl = document.getElementById('group-meta');
  const queueEl = document.getElementById('queue-list');
  const runnerEl = document.getElementById('runner');
  const doneEl = document.getElementById('done');
  const sessionBannerEl = document.getElementById('session-banner');

  if (!slug) {
    titleEl.textContent = '缺少 slug';
    return;
  }

  const syncReady =
    window.Sync && typeof Sync.ready === 'function'
      ? Sync.ready()
      : Promise.resolve();
  const CACHE = '20261224bbq';
  const chunkParamEarly = params.get('chunk');
  const chuushaGroup = slug === 'chuushajou-kara-kekkou-hanaretemasune';
  const bbqGroup = slug === 'iika-minna-kyouwa-tadano-bbq-janaizo';
  const aruimiGroup = slug === 'aruimi-taisetsuna-shoudan-demoarunda';
  const nanoniGroup = slug === 'taisetsuna-shoudan-nanoni';
  const bbqManifestByChunk = {
    '1': 'data/manifest-iika.json?v=20261224bbq',
    '2': 'data/manifest-minna.json?v=20261224bbq',
    '3': 'data/manifest-kyouwa.json?v=20261224bbq',
    '4': 'data/manifest-tadano.json?v=20261224bbq',
    '5': 'data/manifest-bbq.json?v=20261224bbq',
    '6': 'data/manifest-janaizo.json?v=20261224bbq',
  };
  const aruimiManifestByChunk = {
    '1': 'data/manifest-aruimi.json?v=20261224aruimi',
    '2': 'data/manifest-taisetsuna.json?v=20261224aruimi',
    '3': 'data/manifest-shoudan.json?v=20261224aruimi',
    '4': 'data/manifest-demoarunda.json?v=20261224aruimi',
  };
  function laterGroupManifestsEarly(groupSlug) {
    const maps = {
      'taisetsuna-shoudan-nanoni': {
        '1': 'data/manifest-nanoni.json?v=20261225nanoni',
        '2': 'data/manifest-tsuretekichattansuka.json?v=20261225tsurete',
      },
      'doushitemo-tsureteikette-urusakutena': {
        '1': 'data/manifest-doushitemo.json?v=20261226later',
        '2': 'data/manifest-tsureteikette.json?v=20261226later',
        '3': 'data/manifest-urusakutena.json?v=20261226later',
      },
      'asokossune-chotto-tsukuno-hayakattadesukane': {
        '1': 'data/manifest-asokossune.json?v=20261226later',
        '2': 'data/manifest-tsukuno.json?v=20261226later',
        '3': 'data/manifest-hayakattadesukane.json?v=20261226later',
      },
      'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo': {
        '1': 'data/manifest-iyaiya.json?v=20261226later',
        '2': 'data/manifest-kouiu.json?v=20261226later',
        '3': 'data/manifest-kotoni.json?v=20261226later',
        '4': 'data/manifest-hayasugirutte.json?v=20261226later',
        '5': 'data/manifest-kotowa.json?v=20261226later',
        '6': 'data/manifest-naizo.json?v=20261226later',
      },
      'arewa-tashika-beigetsushojino': {
        '1': 'data/manifest-arewa.json?v=20261227three',
        '2': 'data/manifest-tashika.json?v=20261227three',
        '3': 'data/manifest-beigetsushojino.json?v=20261227three',
      },
      'korewa-futabashojino-noharasan-janaidesuka': {
        '1': 'data/manifest-korewa.json?v=20261227three',
        '2': 'data/manifest-futabashojino.json?v=20261227three',
        '3': 'data/manifest-noharasan.json?v=20261227chunks',
        '4': 'data/manifest-janaidesuka.json?v=20261227chunks',
      },
      'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide': {
        '1': 'data/manifest-ohisashiburidesune.json?v=20261227three',
        '2': 'data/manifest-batsudasan.json?v=20261227three',
      },
      'moshikashite-sochiramo-tareisanno-osasoide': {
        '3': 'data/manifest-moshikashite.json?v=20261227three',
        '4': 'data/manifest-sochiramo.json?v=20261227three',
        '5': 'data/manifest-tareisanno.json?v=20261227three',
        '6': 'data/manifest-osasoide.json?v=20261227three',
      },
      'masaka-raibaruno-made-yobareteitanante': {
        '1': 'data/manifest-masaka.json?v=20261227masaka',
        '2': 'data/manifest-raibaruno.json?v=20261227raibaruno',
        '3': 'data/manifest-made.json?v=20261227raibaruno',
        '4': 'data/manifest-yobareteitanante.json?v=20261227yobare',
      },
      'touchan-oratachimo-hayaku-youishite-oniku-tabeyo': {
        '1': 'data/manifest-touchan.json?v=20261227yobare',
      },
    };
    return maps[groupSlug] || null;
  }
  function firstManifestKey(map) {
    const keys = Object.keys(map || {}).sort(function (a, b) { return (a | 0) - (b | 0); });
    return keys[0];
  }
  const manifestUrl = laterGroupManifestsEarly(slug)
    ? (laterGroupManifestsEarly(slug)[chunkParamEarly] || laterGroupManifestsEarly(slug)[firstManifestKey(laterGroupManifestsEarly(slug))])
    : aruimiGroup
    ? (aruimiManifestByChunk[chunkParamEarly] || aruimiManifestByChunk['1'])
    : bbqGroup
    ? (bbqManifestByChunk[chunkParamEarly] || bbqManifestByChunk['1'])
    : chuushaGroup
    ? (chunkParamEarly === '3'
      ? 'data/manifest-hanaretemasune.json?v=20261223chuusha'
      : chunkParamEarly === '2'
        ? 'data/manifest-kekkou.json?v=20261223chuusha'
        : 'data/manifest-chuushajou.json?v=20261223chuusha')
    : (chunkParamEarly === '4'
      ? 'data/manifest-okuni.json?v=20261223v2'
      : chunkParamEarly === '3'
        ? 'data/manifest-rojino.json?v=20261223v2'
        : chunkParamEarly === '2'
          ? 'data/manifest-semai.json?v=20261223v2'
          : 'data/manifest.json?v=20261223v2');
  // Later sentence groups (V2 practice). Each chunk has its own manifest.
  // The predecessor manifest is kept apart so it never takes a chunk slot.
  const laterGroupManifests = {
    'taisetsuna-shoudan-nanoni': {
      1: 'data/manifest-nanoni.json?v=20261225nanoni',
      2: 'data/manifest-tsuretekichattansuka.json?v=20261225tsurete',
    },
    'doushitemo-tsureteikette-urusakutena': {
      1: 'data/manifest-doushitemo.json?v=20261226later',
      2: 'data/manifest-tsureteikette.json?v=20261226later',
      3: 'data/manifest-urusakutena.json?v=20261226later',
    },
    'asokossune-chotto-tsukuno-hayakattadesukane': {
      1: 'data/manifest-asokossune.json?v=20261226later',
      2: 'data/manifest-tsukuno.json?v=20261226later',
      3: 'data/manifest-hayakattadesukane.json?v=20261226later',
    },
    'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo': {
      1: 'data/manifest-iyaiya.json?v=20261226later',
      2: 'data/manifest-kouiu.json?v=20261226later',
      3: 'data/manifest-kotoni.json?v=20261226later',
      4: 'data/manifest-hayasugirutte.json?v=20261226later',
      5: 'data/manifest-kotowa.json?v=20261226later',
      6: 'data/manifest-naizo.json?v=20261226later',
    },
    'arewa-tashika-beigetsushojino': {
      1: 'data/manifest-arewa.json?v=20261227three',
      2: 'data/manifest-tashika.json?v=20261227three',
      3: 'data/manifest-beigetsushojino.json?v=20261227three',
    },
    'korewa-futabashojino-noharasan-janaidesuka': {
      1: 'data/manifest-korewa.json?v=20261227three',
      2: 'data/manifest-futabashojino.json?v=20261227three',
      3: 'data/manifest-noharasan.json?v=20261227chunks',
      4: 'data/manifest-janaidesuka.json?v=20261227chunks',
    },
    'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide': {
      1: 'data/manifest-ohisashiburidesune.json?v=20261227three',
      2: 'data/manifest-batsudasan.json?v=20261227three',
    },
    'moshikashite-sochiramo-tareisanno-osasoide': {
      3: 'data/manifest-moshikashite.json?v=20261227three',
      4: 'data/manifest-sochiramo.json?v=20261227three',
      5: 'data/manifest-tareisanno.json?v=20261227three',
      6: 'data/manifest-osasoide.json?v=20261227three',
    },
    'masaka-raibaruno-made-yobareteitanante': {
      1: 'data/manifest-masaka.json?v=20261227masaka',
      2: 'data/manifest-raibaruno.json?v=20261227raibaruno',
      3: 'data/manifest-made.json?v=20261227raibaruno',
      4: 'data/manifest-yobareteitanante.json?v=20261227yobare',
    },
    'touchan-oratachimo-hayaku-youishite-oniku-tabeyo': {
      1: 'data/manifest-touchan.json?v=20261227yobare',
    },
  };
  const laterGroupPredecessor = {
    'taisetsuna-shoudan-nanoni': {
      url: 'data/manifest-aruimi.json?v=20261224aruimi',
      slug: 'aruimi-taisetsuna-shoudan-demoarunda',
      chunkId: 1,
      sentence: 'ある意味 大切な商談でもあるんだ',
    },
    'doushitemo-tsureteikette-urusakutena': {
      url: 'data/manifest-nanoni.json?v=20261225nanoni',
      slug: 'taisetsuna-shoudan-nanoni',
      chunkId: 1,
      sentence: '大切な商談なのに 連れてきちゃったんすか',
    },
    'asokossune-chotto-tsukuno-hayakattadesukane': {
      url: 'data/manifest-doushitemo.json?v=20261226later',
      slug: 'doushitemo-tsureteikette-urusakutena',
      chunkId: 1,
      sentence: 'どうしても連れていけってうるさくてな',
    },
    'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo': {
      url: 'data/manifest-asokossune.json?v=20261226later',
      slug: 'asokossune-chotto-tsukuno-hayakattadesukane',
      chunkId: 1,
      sentence: 'あそこっすね ちょっと 着くの 早かったですかね',
    },
    'arewa-tashika-beigetsushojino': {
      url: 'data/manifest-iyaiya.json?v=20261226later',
      slug: 'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo',
      chunkId: 1,
      sentence: 'いやいや こういう事に早すぎるって事はないぞ',
    },
    'korewa-futabashojino-noharasan-janaidesuka': {
      url: 'data/manifest-arewa.json?v=20261227three',
      slug: 'arewa-tashika-beigetsushojino',
      chunkId: 1,
      sentence: 'あれは 確か 米月商事の',
    },
    'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide': {
      url: 'data/manifest-korewa.json?v=20261227three',
      slug: 'korewa-futabashojino-noharasan-janaidesuka',
      chunkId: 1,
      sentence: 'これは 双葉商事の 野原さん じゃないですか?',
    },
    'moshikashite-sochiramo-tareisanno-osasoide': {
      url: 'data/manifest-ohisashiburidesune.json?v=20261227three',
      slug: 'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide',
      chunkId: 1,
      sentence: 'お久しぶりですね 場津田さん',
      legacySentence: 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで',
    },
    'masaka-raibaruno-made-yobareteitanante': {
      url: 'data/manifest-moshikashite.json?v=20261227three',
      slug: 'moshikashite-sochiramo-tareisanno-osasoide',
      chunkId: 3,
      sentence: 'もしかして そちらも 多礼賀さんの お誘いで',
      legacySentence: 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで',
    },
    'touchan-oratachimo-hayaku-youishite-oniku-tabeyo': {
      url: 'data/manifest-masaka.json?v=20261227masaka',
      slug: 'masaka-raibaruno-made-yobareteitanante',
      chunkId: 1,
      sentence: 'まさか ライバルの まで 呼ばれていたなんて',
    },
  };
  const laterGroup = !!laterGroupManifests[slug];
  const laterChunkIds = laterGroup
    ? Object.keys(laterGroupManifests[slug]).map(function (id) { return id | 0; }).sort(function (a, b) { return a - b; })
    : [];
  const manifestFetches = laterGroup
    ? laterChunkIds.map(function (id) { return fetch(laterGroupManifests[slug][id]); })
    : aruimiGroup
    ? [
        fetch('data/manifest-aruimi.json?v=20261224aruimi'),
        fetch('data/manifest-taisetsuna.json?v=20261224aruimi'),
        fetch('data/manifest-shoudan.json?v=20261224aruimi'),
        fetch('data/manifest-demoarunda.json?v=20261224aruimi'),
      ]
    : bbqGroup
    ? [
        fetch('data/manifest-iika.json?v=20261224bbq'),
        fetch('data/manifest-minna.json?v=20261224bbq'),
        fetch('data/manifest-kyouwa.json?v=20261224bbq'),
        fetch('data/manifest-tadano.json?v=20261224bbq'),
        fetch('data/manifest-bbq.json?v=20261224bbq'),
        fetch('data/manifest-janaizo.json?v=20261224bbq'),
      ]
    : chuushaGroup
    ? [
        fetch('data/manifest-chuushajou.json?v=20261223chuusha'),
        fetch('data/manifest-kekkou.json?v=20261223chuusha'),
        fetch('data/manifest-hanaretemasune.json?v=20261223chuusha'),
      ]
    : [
        fetch('data/manifest.json?v=20261223v2'),
        fetch('data/manifest-semai.json?v=20261223v2'),
        fetch('data/manifest-rojino.json?v=20261223v2'),
        fetch('data/manifest-okuni.json?v=20261223v2'),
      ];
  const [groupsRes, manifestRes, scheduleRes] = await Promise.all([
    fetch('data/groups.json'),
    fetch(manifestUrl),
    fetch('data/schedule.json?v=20261221semai'),
    syncReady,
  ]);
  const practiceManifestResponses = await Promise.all(manifestFetches);
  const groupsData = await groupsRes.json();
  const manifest = await manifestRes.json();
  const practiceManifests = {};
  for (let i = 0; i < practiceManifestResponses.length; i++) {
    const slot = laterGroup ? laterChunkIds[i] : i + 1;
    practiceManifests[slot] = await practiceManifestResponses[i].json();
  }
  let laterPredecessorManifest = null;
  if (laterGroup && laterGroupPredecessor[slug]) {
    laterPredecessorManifest = await (await fetch(laterGroupPredecessor[slug].url)).json();
  }
  const schedule = await scheduleRes.json();
  const group = (groupsData.groups || []).find((g) => g.slug === slug);
  if (!group) {
    titleEl.textContent = '找不到 Passage Group：' + slug;
    return;
  }

  const passageTitle = group.title || group.sentence;
  const chunkParam = params.get('chunk');
  const firstGroupChunkId =
    group.chunks && group.chunks[0] && group.chunks[0].id != null ? group.chunks[0].id | 0 : 1;
  const practiceChunkId = chunkParam == null || chunkParam === '' ? firstGroupChunkId : (chunkParam | 0);
  const practiceChunkRow = (group.chunks || []).find(function (chunk) {
    return chunk && (chunk.id | 0) === practiceChunkId;
  });
  const practiceChunkLabel = practiceChunkRow && practiceChunkRow.text ? String(practiceChunkRow.text) : '';
  const SOUNDING_HEADING = 'Sounding → 詞寫法';
  const WRITING_TO_SOUNDING_HEADING = '詞寫法 → Sounding';
  const FORM_FAMILIARITY_HEADING = '詞形熟悉';
  const YIFA_SPOKEN_HEADING = '譯法 → 讀出目標詞';
  const NAME_SPOKEN_HEADING = '目標語 → 讀返個詞';
  const CLOZE_SPEAK_HEADING = '比1句 → 讀番句 chunk';
  const MIXED_STEM_HEADING = '日廣混合體 → 目標chunk意思';
  const SOUNDING_MEANING_HEADING = '音 Sounding → 詞meaning';
  const OBJECT_DESCRIPTION_HEADING = 'Object Description → 詞Meaning';
  const NATIVE_MEANING_HEADING = '母語意思 → 意思物件';
  const COMBINED_IMAGE_HEADING = 'Sounding Mnemonic → Combined Image';
  const SOUNDING_MNEMONIC_HEADING = 'Sounding → Sounding Mnemonic';
  const CONCEPT_BUBBLES_HEADING = '概念 Bubbles';
  const COMBINED_MEANING_HEADING = 'combined image → 意思物件';
  const YIFA_LINK_HEADING = 'passage 譯法 → Meaning object 連線';
  const SOUNDING_SPLIT_LINK_HEADING = 'sounding 短描述 → sounding split 連線';
  const SOUNDING_SPLIT_CHOICE_HEADING = '完整 sounding 物件描述 → 完整 sounding split';
  const SOUNDING_SPEAK_HEADING = 'sounding mnemonic → 讀出日文';
  const COMBINED_SOUNDING_BUBBLES_HEADING = 'combined image → sounding 短描述 bubbles';
  const LISTEN_SOUNDING_PIECES_HEADING = '聽讀音 → 諧音串 → 逐截短描述 → 結合圖';
  const COMBINED_SOUNDING_OBJECT_HEADING = 'combined image → sounding object';
  const PASSAGE_YIFA_SCENE_HEADING = 'passage 譯法 → 場景';
  const HEAR_TAP_HEADING = '聽到就撳';
  const LISTEN_SEQUENCE_HEADING = '聽 Sequence Training';
  const TYPE3_HEADING = '極く';
  const YUE_EXAMPLE_HEADING = '譯法 → 揀返廣東話例子 (Q36)';
  const PASSAGE_YUE_EXAMPLE_HEADING = '譯法 → 揀返廣東話例子 (Q59)';
  const MIXED_PICK_HEADING = '譯法 → 揀返日廣混合句';
  const MIXED_CLASSIFY_HEADING = '廣日混合句 → 分類去唔同譯法';
  const PALACE_HEADING = '譯法格 → Memory Palace';
  const EXAMPLE_LISTEN_HEADING = '例句聆聽';
  const MEANING_OBJECT_HEADING = '意思物件選擇並點選';
  const WORD_SHADOW_HEADING = '單字跟讀 0.25×';
  const SOUNDING_SELECT_HEADING = '發音諧音選擇';
  const TONE_SHADOW_HEADING = '語調跟讀 0.5×';
  const PRONUNCIATION_CONTRAST_HEADING = '讀音對比';
  const Q60_HEADING = '譯法 → sounding object';
  const Q61_HEADING = 'sounding object → Speaking';
  // A sounding-only group keeps this heading for the whole practice page.
  // The passage sentence is the Names joined together, so it cannot sit in the h1
  // before the quiz, during it, or after a pass.
  // writing_to_sounding may show that sentence: the Names are the prompts.
  // Its running heading is the objective label, never the Default sounding.
  let soundingOnly = false;
  titleEl.textContent = practiceChunkLabel;

  function showPassageTitle() {
    titleEl.textContent = soundingOnly ? SOUNDING_HEADING : practiceChunkLabel;
  }

  function showRunningTitle(quiz) {
    // The passage title is the full sentence, which contains every official Name.
    // Keep it off the page while an input_method, sounding_to_writing,
    // form_familiarity, yifa_to_spoken_target, name_to_spoken_target, or
    // cloze_speak_chunk question is on screen. The heading is the objective
    // label, not 「{Name} - …」.
    // writing_to_sounding uses its own label and must not put the sounding in the h1.
    // Q34's sentence contains the spoken target, so the heading stays the
    // objective label for the whole time that question is on screen.
    // Q35 shows only the Chunk Name on the prompt, so the full sentence
    // stays out of the heading while that question is on screen.
    if (quiz && quiz.objective === 'input_method') titleEl.textContent = '輸入法';
    else if (quiz && quiz.objective === 'sounding_to_writing') titleEl.textContent = SOUNDING_HEADING;
    else if (quiz && quiz.objective === 'writing_to_sounding') titleEl.textContent = WRITING_TO_SOUNDING_HEADING;
    else if (quiz && quiz.objective === 'form_familiarity') titleEl.textContent = FORM_FAMILIARITY_HEADING;
    else if (quiz && quiz.objective === 'yifa_to_spoken_target') titleEl.textContent = YIFA_SPOKEN_HEADING;
    else if (quiz && quiz.objective === 'name_to_spoken_target') titleEl.textContent = NAME_SPOKEN_HEADING;
    else if (quiz && quiz.objective === 'cloze_speak_chunk') titleEl.textContent = CLOZE_SPEAK_HEADING;
    else if (quiz && quiz.objective === 'mixed_stem_to_chunk_meaning') titleEl.textContent = MIXED_STEM_HEADING;
    else if (quiz && quiz.objective === 'sounding_to_meaning') titleEl.textContent = SOUNDING_MEANING_HEADING;
    else if (quiz && quiz.objective === 'object_description_to_meaning') titleEl.textContent = OBJECT_DESCRIPTION_HEADING;
    else if (quiz && quiz.objective === 'native_meaning_to_meaning_object') titleEl.textContent = NATIVE_MEANING_HEADING;
    else if (quiz && quiz.objective === 'sounding_mnemonic_to_combined_image') titleEl.textContent = COMBINED_IMAGE_HEADING;
    else if (quiz && quiz.objective === 'sounding_to_sounding_mnemonic') titleEl.textContent = SOUNDING_MNEMONIC_HEADING;
    else if (quiz && quiz.objective === 'concept_bubbles') titleEl.textContent = CONCEPT_BUBBLES_HEADING;
    else if (quiz && quiz.objective === 'combined_image_to_meaning_object') titleEl.textContent = COMBINED_MEANING_HEADING;
    else if (quiz && quiz.objective === 'yifa_to_meaning_object_link') titleEl.textContent = YIFA_LINK_HEADING;
    else if (quiz && quiz.objective === 'sounding_short_to_sounding_split_link') titleEl.textContent = SOUNDING_SPLIT_LINK_HEADING;
    else if (quiz && quiz.objective === 'sounding_object_description_to_sounding_split') titleEl.textContent = SOUNDING_SPLIT_CHOICE_HEADING;
    else if (quiz && quiz.objective === 'sounding_mnemonic_to_spoken_japanese') titleEl.textContent = SOUNDING_SPEAK_HEADING;
    else if (quiz && quiz.objective === 'combined_image_to_sounding_short_bubbles') titleEl.textContent = COMBINED_SOUNDING_BUBBLES_HEADING;
    else if (quiz && quiz.objective === 'listen_sounding_pieces_combined_image') titleEl.textContent = LISTEN_SOUNDING_PIECES_HEADING;
    else if (quiz && quiz.objective === 'combined_image_to_sounding_object') titleEl.textContent = COMBINED_SOUNDING_OBJECT_HEADING;
    else if (quiz && quiz.objective === 'passage_yifa_to_scene') titleEl.textContent = PASSAGE_YIFA_SCENE_HEADING;
    else if (quiz && quiz.objective === 'hear_and_tap') titleEl.textContent = HEAR_TAP_HEADING;
    else if (quiz && quiz.objective === 'listen_sequence_training') titleEl.textContent = LISTEN_SEQUENCE_HEADING;
    else if (quiz && quiz.objective === 'type3_same_utterance') titleEl.textContent = type3Heading(quiz);
    else if (quiz && quiz.objective === 'yifa_to_yue_example') titleEl.textContent = YUE_EXAMPLE_HEADING;
    else if (quiz && (quiz.objective === 'passage_yifa_to_yue_example' || quiz.q_number === 'Q59' || quiz.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1')) titleEl.textContent = PASSAGE_YUE_EXAMPLE_HEADING;
    else if (quiz && quiz.objective === 'yifa_to_mixed_sentence_pick') titleEl.textContent = MIXED_PICK_HEADING;
    else if (quiz && quiz.objective === 'mixed_sentence_to_yifa_classification') titleEl.textContent = MIXED_CLASSIFY_HEADING;
    else if (quiz && quiz.objective === 'yifa_grid_memory_palace') titleEl.textContent = PALACE_HEADING;
    else if (quiz && quiz.objective === 'example_sentences_listening') titleEl.textContent = EXAMPLE_LISTEN_HEADING;
    else if (quiz && quiz.objective === 'meaning_object_select_and_tap') titleEl.textContent = MEANING_OBJECT_HEADING;
    else if (quiz && quiz.objective === 'word_shadowing_025') titleEl.textContent = WORD_SHADOW_HEADING;
    else if (quiz && quiz.objective === 'pronunciation_sounding_select') titleEl.textContent = SOUNDING_SELECT_HEADING;
    else if (quiz && quiz.objective === 'tone_shadowing_05') titleEl.textContent = TONE_SHADOW_HEADING;
    else if (quiz && quiz.objective === 'pronunciation_contrast') titleEl.textContent = PRONUNCIATION_CONTRAST_HEADING;
    else if (quiz && quiz.objective === 'yifa_to_sounding_object') titleEl.textContent = Q60_HEADING;
    else if (quiz && quiz.objective === 'sounding_object_to_speaking') titleEl.textContent = Q61_HEADING;
    else showPassageTitle();
  }
  const nowParam = params.get('now');
  const nowMs = nowParam ? new Date(nowParam).getTime() : Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const chunks = group.chunks || [];

  function type3Heading(quiz) {
    if (quiz && typeof quiz.target_writing === 'string' && quiz.target_writing) {
      return quiz.target_writing;
    }
    if (quiz && quiz.chunk && quiz.chunk.text) return String(quiz.chunk.text);
    const chunkId = quiz && quiz.chunk_id;
    const row = chunks.find((chunk) => chunk && chunk.id === chunkId);
    if (row && row.text) return String(row.text);
    return TYPE3_HEADING;
  }
  if (typeof Progress.reconcileEnteredT1 === 'function') {
    Progress.reconcileEnteredT1(groupsData);
  }
  const getChunkState = (chunkId) => Progress.getChunk(slug, chunkId);

  function admittedSet() {
    return Schedule.admittedChunkIds(chunks, getChunkState, nowMs);
  }

  const sentenceIds = new Set(
    (group.sentences || [])
      .map((s) => (s && s.id != null ? s.id : null))
      .filter((id) => id != null && id !== '')
  );

  const practiceChunkIds = (group.chunks || [])
    .map(function (chunk) { return chunk && chunk.id; })
    .filter(function (id) { return id != null && id !== ''; })
    .map(function (id) { return id | 0; })
    .filter(function (id) { return !!practiceManifests[id]; });
  if (practiceChunkIds.indexOf(practiceChunkId) === -1) {
    titleEl.textContent = '找不到 chunk';
    return;
  }

  function quizSentenceMatches(quiz, sentenceGroup) {
    if (typeof Schedule.quizMatchesGroupSentence === 'function') {
      return Schedule.quizMatchesGroupSentence(quiz, sentenceGroup);
    }
    return !!(quiz && sentenceGroup && quiz.sentence === sentenceGroup.sentence);
  }

  function quizzesForPracticeChunkId(chunkId) {
    const source = practiceManifests[chunkId | 0];
    if (!source) return [];
    return (source.quizzes || []).filter(function (q) {
      return quizSentenceMatches(q, group) && (q.chunk_id | 0) === (chunkId | 0);
    });
  }

  const admittedPracticeIds =
    typeof Schedule.admittedPracticeChunkIds === 'function'
      ? Schedule.admittedPracticeChunkIds(
          practiceChunkIds,
          quizzesForPracticeChunkId,
          function (chunkId) {
            return typeof Progress.getPracticeSlot === 'function'
              ? Progress.getPracticeSlot(slug, chunkId)
              : null;
          },
          nowMs,
          laterGroup && laterGroupPredecessor[slug]
            ? {
                quizzes: ((laterPredecessorManifest || {}).quizzes || []).filter(function (q) {
                  const pred = laterGroupPredecessor[slug];
                  return quizSentenceMatches(q, pred) && (q.chunk_id | 0) === (pred.chunkId | 0);
                }),
                state: typeof Progress.getPracticeSlot === 'function'
                  ? Progress.getPracticeSlot(laterGroupPredecessor[slug].slug, laterGroupPredecessor[slug].chunkId)
                  : null,
              }
            : null,
          slug
        )
      : [1];
  if (admittedPracticeIds.indexOf(practiceChunkId) === -1) {
    if (runUnlocked) {
      if (!continueUnlockedRunOrStop()) {
        titleEl.textContent = practiceChunkLabel || '找不到 chunk';
        doneEl.hidden = false;
        doneEl.textContent =
          (window.UnlockedRun && UnlockedRun.EMPTY_MESSAGE) || '而家冇解鎖嘅題。';
      }
      return;
    }
    titleEl.textContent = practiceChunkLabel || '找不到 chunk';
    if (laterGroup && laterGroupPredecessor[slug] && practiceChunkId === laterChunkIds[0]) {
      metaEl.textContent = '呢個 chunk 未加入。上一句第一個 chunk 做完 T1，再等 1 小時之後先可以開始。';
    } else {
      metaEl.textContent = '呢個 chunk 未加入。上一個 chunk 做完 T1，再等 6 小時之後先可以開始。';
    }
    return;
  }

  const groupQuizzes = (manifest.quizzes || []).filter((q) => {
    if (q.kind === 'passage') return quizSentenceMatches(q, group);
    if (q.kind === 'sentence') {
      if (!sentenceIds.has(q.sentence_id)) return false;
      if (q.group_slug && q.group_slug !== group.slug) return false;
      if (q.sentence && !quizSentenceMatches(q, group)) return false;
      return true;
    }
    return (
      chunks.some((c) => c.id === q.chunk_id) &&
      quizSentenceMatches(q, group) &&
      (q.chunk_id | 0) === practiceChunkId
    );
  });

  soundingOnly =
    groupQuizzes.length > 0 &&
    groupQuizzes.every((q) => q.objective === 'sounding_to_writing');
  if (soundingOnly) titleEl.textContent = SOUNDING_HEADING;

  function chunkMeta(chunkId) {
    return chunks.find((c) => c.id === chunkId) || null;
  }

  function dueForMeta(meta) {
    const prog = Progress.getQuiz(meta.quiz_id);
    const kind = meta.kind;
    const chunk = kind === 'chunk' ? chunkMeta(meta.chunk_id) : null;
    const admitted =
      kind === 'chunk' ? admittedSet().has(meta.chunk_id) : true;
    const chunkState =
      kind === 'chunk' ? Progress.getChunk(slug, meta.chunk_id) : null;
    const passageState =
      kind === 'passage' ? Progress.getPassage(slug) : null;
    const sentenceUnitState =
      kind === 'sentence' ? Progress.getSentenceUnit(slug, meta.sentence_id) : null;
    return Schedule.dueStages({
      objective: meta.objective,
      kind,
      schedule,
      chunkState,
      passageState,
      sentenceUnitState,
      completedStages: prog.completedStages,
      now: nowMs,
      admitted,
      skipped: kind === 'chunk' ? Schedule.isSkipped(chunk) : false,
      scheduleStages: meta.schedule_stages || null,
      underChunkGate:
        kind === 'sentence'
          ? {
              sentence:
                (group.sentences || []).find((s) => s && s.id === meta.sentence_id) ||
                null,
              chunks,
              getChunkState,
            }
          : null,
    });
  }

  const practiceSequence =
    typeof Schedule.fixedPracticeSequence === 'function'
      ? Schedule.fixedPracticeSequence(groupQuizzes)
      : null;

  function practiceClockMs() {
    return nowParam ? nowMs : Date.now();
  }

  function practiceStampIso() {
    return nowParam ? nowIso : new Date().toISOString();
  }

  function currentPracticeGate() {
    if (!practiceSequence || typeof Schedule.practiceSequenceGate !== 'function') return null;
    const slotState =
      typeof Progress.getPracticeSlot === 'function'
        ? Progress.getPracticeSlot(slug, practiceChunkId)
        : null;
    return Schedule.practiceSequenceGate(groupQuizzes, slotState, practiceClockMs());
  }

  function slotSequenceNumbers(slot) {
    return (practiceSequence || [])
      .filter((meta) => meta && meta.schedule_slot === slot)
      .map((meta) => meta.sequence | 0);
  }

  function markPracticeStep(item) {
    if (!practiceSequence || !item || !item.meta || item.meta.sequence == null) return;
    if (typeof Progress.markPracticeSequenceStep !== 'function') return;
    const slot = item.meta.schedule_slot || '';
    Progress.markPracticeSequenceStep(
      slug,
      item.meta.sequence,
      slot,
      slotSequenceNumbers(slot),
      practiceStampIso(),
      practiceChunkId
    );
  }

  function buildDueQueue() {
    // A numbered practice sequence keeps schedule order, including repeats
    // of the same quiz_id. Old SRS dues and OBJECTIVE_PRACTICE_ORDER must
    // not hide or reorder it. Only the current T slot is offered: T1 at
    // the start, T2 after 6 hours from T1 finish, T3 after 9 hours from
    // T2 finish, then each later gap is the previous gap × 1.5.
    if (practiceSequence) {
      const gate = currentPracticeGate();
      const steps = gate && gate.steps ? gate.steps : practiceSequence;
      return steps.map((meta) => ({
        meta,
        dueStages: [meta.schedule_slot || ('seq-' + meta.sequence)],
      }));
    }
    const due = [];
    for (const meta of groupQuizzes) {
      const stages = dueForMeta(meta);
      if (stages.length) {
        due.push({ meta, dueStages: stages });
      }
    }
    // L1 → L2 → L3 chunks, then Sentence units, then Passage.
    // Groups with no due Sentence quizzes keep the old chunk-then-passage order.
    // Same kind / level / chunk: explicit objective order, then quiz_id.
    // Q37 yifa_to_mixed_sentence_pick is before the older classify
    // objective, which is before Q36, which is before Q34, which is
    // before Q33. Q9 type 3 comes before that Q33 even when the Q33
    // chunk id is lower, so the nine Q9 quizzes stay in passage order
    // and ある Q33 is last. Two Q9 quizzes still follow chunk id.
    due.sort((a, b) => Schedule.compareDueQueueItems(a, b));
    return due;
  }

  function chunkHasDue(chunkId) {
    if (practiceSequence) {
      return queue.some(
        (item) => item.meta && item.meta.kind === 'chunk' && item.meta.chunk_id === chunkId
      );
    }
    return groupQuizzes.some(
      (m) => m.kind === 'chunk' && m.chunk_id === chunkId && dueForMeta(m).length
    );
  }

  function passageHasDue() {
    if (practiceSequence) {
      return queue.some((item) => item.meta && item.meta.kind === 'passage');
    }
    return groupQuizzes.some(
      (m) => m.kind === 'passage' && dueForMeta(m).length
    );
  }

  function sentenceUnitHasDue(sentenceId) {
    if (practiceSequence) {
      return queue.some(
        (item) =>
          item.meta &&
          item.meta.kind === 'sentence' &&
          item.meta.sentence_id === sentenceId
      );
    }
    return groupQuizzes.some(
      (m) =>
        m.kind === 'sentence' &&
        m.sentence_id === sentenceId &&
        dueForMeta(m).length
    );
  }

  function admissionHint() {
    const parts = [];
    const admitted = admittedSet();
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i];
      if (admitted.has(c.id)) continue;
      if (i > 0 && !admitted.has(chunks[i - 1].id)) {
        const prev = chunks[i - 1];
        parts.push(
          'chunk' +
            c.id +
            '（' +
            (c.text || '') +
            '）等 chunk' +
            prev.id +
            '（' +
            (prev.text || '') +
            '）先加入（句子順序）'
        );
        break;
      }
      if (Schedule.isSkipped(c) || Schedule.isAlreadyIntroduced(c)) {
        break;
      }
      let prev = null;
      for (let j = i - 1; j >= 0; j--) {
        if (!Schedule.ignoresDense(chunks[j])) {
          prev = chunks[j];
          break;
        }
      }
      if (!prev) break;
      const prevSt = getChunkState(prev.id);
      if (Schedule.isChunkInDense(prevSt)) {
        const labels = Schedule.chunkStageLabels();
        const lab = labels[prevSt.stageIndex] || '?';
        parts.push(
          'chunk' +
            c.id +
            '（' +
            (c.text || '') +
            '）等 chunk' +
            prev.id +
            ' 完成密集 ' +
            lab +
            '→T1'
        );
      } else if ((prevSt.stageIndex | 0) === Schedule.T1_STAGE_INDEX) {
        const t = Schedule.chunkStageReadyAt(prevSt);
        if (t != null) {
          parts.push(
            'chunk' +
              c.id +
              '（' +
              (c.text || '') +
              '）等 chunk' +
              prev.id +
              ' T1 @ ' +
              Schedule.formatHKT(t)
          );
        }
      }
      break;
    }
    return parts.length ? ' · 加入閘：' + parts.join('；') : '';
  }

  function nextUnlockHint() {
    if (practiceSequence) {
      const gate = currentPracticeGate();
      return gate && gate.message ? ' · ' + gate.message : '';
    }
    const parts = [];
    const admitted = admittedSet();
    for (const c of chunks) {
      if (!admitted.has(c.id)) continue;
      if (Schedule.isSkipped(c)) continue;
      const st = Progress.getChunk(slug, c.id);
      if (Schedule.isChunkStageReady(st, nowMs)) continue;
      const t = Schedule.chunkStageReadyAt(st);
      if (t != null) {
        const labels = Schedule.chunkStageLabels();
        const lab = labels[st.stageIndex] || '?';
        parts.push('chunk' + c.id + ' ' + lab + ' @ ' + Schedule.formatHKT(t));
      }
    }
    (group.sentences || []).forEach((s) => {
      if (!s || s.id == null || s.id === '') return;
      if (!Schedule.sentenceKeepChunksLeftDense(s, chunks, getChunkState, nowMs)) {
        parts.push('sentence ' + s.id + ' 等底下 chunk 離開密集');
        return;
      }
      const st = Progress.getSentenceUnit(slug, s.id);
      if (Schedule.isSentenceUnitStageReady(st, nowMs)) return;
      const t = Schedule.sentenceUnitStageReadyAt(st);
      if (t != null) {
        const labels = Schedule.sentenceUnitStageLabels(schedule);
        const lab = labels[st.stageIndex] || '?';
        parts.push('sentence ' + s.id + ' ' + lab + ' @ ' + Schedule.formatHKT(t));
      }
    });
    const ss = Progress.getPassage(slug);
    if (!Schedule.isPassageStageReady(ss, nowMs)) {
      const t = Schedule.passageStageReadyAt(ss);
      if (t != null) {
        const labels = Schedule.passageStageLabels(schedule);
        const lab = labels[ss.stageIndex] || '?';
        parts.push('passage ' + lab + ' @ ' + Schedule.formatHKT(t));
      }
    }
    const gate = admissionHint();
    return (parts.length ? ' · 下次：' + parts.join('；') : '') + gate;
  }

  /**
   * Dev-only Q20–Q24 runner smoke. The quizzes live in data/fixtures and are
   * not in the manifest. This path never writes SRS, timing, or sync snapshots,
   * and it does not fast-forward empty sentence stages. Open
   * group.html?slug=yoyaku-shitenai&sentenceFixture=1
   */
  const fixtureMode = params.get('sentenceFixture') === '1';
  if (!fixtureMode) {
    Schedule.fastForwardVacuousSentenceUnits({
      schedule,
      quizzes: groupQuizzes,
      sentences: group.sentences,
      now: nowMs,
      getState: (id) => Progress.getSentenceUnit(slug, id),
      advance: (id) => Progress.advanceSentenceUnit(slug, id, nowIso),
      keepChunksLeftDense: (sentence) =>
        Schedule.sentenceKeepChunksLeftDense(sentence, chunks, getChunkState, nowMs),
    });
  }
  let queue = buildDueQueue();
  if (runUnlocked) {
    queue = filterUnlockedRunQueue(queue);
  }
  if (fixtureMode) {
    let payload = null;
    try {
      const res = await fetch('data/fixtures/sentence-q20-q24.json');
      if (res.ok) payload = await res.json();
    } catch (err) {
      payload = null;
    }
    const list = payload && Array.isArray(payload.quizzes) ? payload.quizzes : [];
    queue = list.map((quiz) => ({
      fixture: true,
      quiz: quiz,
      dueStages: ['fixture'],
      meta: {
        quiz_id: quiz.quiz_id,
        objective: quiz.objective,
        kind: quiz.kind || 'sentence',
        level: quiz.level != null ? quiz.level : null,
        sentence_id: quiz.sentence_id,
        file: null,
      },
    }));
  }
  const fixtureMissing = fixtureMode && queue.length === 0;
  /** @type {ReturnType<typeof Timing.createSession>|null} */
  let activeSession = null;
  let sessionSaved = false;

  function updateMeta(remaining) {
    if (fixtureMode) {
      metaEl.textContent = fixtureMissing
        ? '讀唔到 Q20–Q24 fixture（data/fixtures/sentence-q20-q24.json）。'
        : 'Fixture Q20–Q24（唔計入 SRS、用時、progress） · 剩餘 ' + remaining + ' 題';
      return;
    }
    const adm = practiceSequence
      ? admittedPracticeIds.slice()
      : Array.from(admittedSet()).sort((a, b) => a - b);
    metaEl.textContent =
      '而家：' +
      Schedule.formatHKT(nowMs) +
      ' · 到期 ' +
      remaining +
      ' 題' +
      (remaining === 0 ? nextUnlockHint() : '') +
      ' · 已加入 chunk：' +
      (adm.length ? adm.join(',') : '—') +
      (practiceSequence
        ? ' · 練習順序 T1→T17，同一題可以再出。T1 完成後等 6 小時先有 T2，T2 完成後等 9 小時先有 T3，之後間距每次乘 1.5。上一個 chunk 做完 T1，再等 6 小時之後先加入下一個 chunk'
        : ' · SRS＝完成後間隔；句子順序加入；最多 1 個新 chunk 密集 T01–T03（已引入／skip 唔計但仍跟順序）');
  }
  updateMeta(queue.length);

  function renderQueue() {
    queueEl.innerHTML = '';
    queue.forEach((item, i) => {
      const li = document.createElement('li');
      const chunkBit =
        item.meta.kind === 'chunk'
          ? ' c' + item.meta.chunk_id
          : item.meta.kind === 'sentence'
            ? ' ' + (item.meta.sentence_id || 'sentence')
            : '';
      var objectiveLabel = item.meta.objective;
      if (objectiveLabel === 'yifa_to_spoken_target') objectiveLabel = YIFA_SPOKEN_HEADING;
      else if (objectiveLabel === 'name_to_spoken_target') objectiveLabel = NAME_SPOKEN_HEADING;
      else if (objectiveLabel === 'cloze_speak_chunk') objectiveLabel = CLOZE_SPEAK_HEADING;
      else if (objectiveLabel === 'mixed_stem_to_chunk_meaning') objectiveLabel = MIXED_STEM_HEADING;
      else if (objectiveLabel === 'sounding_to_meaning') objectiveLabel = SOUNDING_MEANING_HEADING;
      else if (objectiveLabel === 'object_description_to_meaning') objectiveLabel = OBJECT_DESCRIPTION_HEADING;
      else if (objectiveLabel === 'native_meaning_to_meaning_object') objectiveLabel = NATIVE_MEANING_HEADING;
      else if (objectiveLabel === 'sounding_mnemonic_to_combined_image') objectiveLabel = COMBINED_IMAGE_HEADING;
      else if (objectiveLabel === 'sounding_to_sounding_mnemonic') objectiveLabel = SOUNDING_MNEMONIC_HEADING;
      else if (objectiveLabel === 'concept_bubbles') objectiveLabel = CONCEPT_BUBBLES_HEADING;
      else if (objectiveLabel === 'combined_image_to_meaning_object') objectiveLabel = COMBINED_MEANING_HEADING;
      else if (objectiveLabel === 'yifa_to_meaning_object_link') objectiveLabel = YIFA_LINK_HEADING;
      else if (objectiveLabel === 'sounding_short_to_sounding_split_link') objectiveLabel = SOUNDING_SPLIT_LINK_HEADING;
      else if (objectiveLabel === 'sounding_object_description_to_sounding_split') objectiveLabel = SOUNDING_SPLIT_CHOICE_HEADING;
      else if (objectiveLabel === 'sounding_mnemonic_to_spoken_japanese') objectiveLabel = SOUNDING_SPEAK_HEADING;
      else if (objectiveLabel === 'combined_image_to_sounding_short_bubbles') objectiveLabel = COMBINED_SOUNDING_BUBBLES_HEADING;
      else if (objectiveLabel === 'listen_sounding_pieces_combined_image') objectiveLabel = LISTEN_SOUNDING_PIECES_HEADING;
      else if (objectiveLabel === 'combined_image_to_sounding_object') objectiveLabel = COMBINED_SOUNDING_OBJECT_HEADING;
      else if (objectiveLabel === 'passage_yifa_to_scene') objectiveLabel = PASSAGE_YIFA_SCENE_HEADING;
      else if (objectiveLabel === 'hear_and_tap') objectiveLabel = HEAR_TAP_HEADING;
      else if (objectiveLabel === 'listen_sequence_training') objectiveLabel = LISTEN_SEQUENCE_HEADING;
      else if (objectiveLabel === 'type3_same_utterance') objectiveLabel = type3Heading(item.meta);
      else if (objectiveLabel === 'yifa_to_yue_example') objectiveLabel = YUE_EXAMPLE_HEADING;
      else if (objectiveLabel === 'passage_yifa_to_yue_example') objectiveLabel = PASSAGE_YUE_EXAMPLE_HEADING;
      else if (objectiveLabel === 'yifa_to_mixed_sentence_pick') objectiveLabel = MIXED_PICK_HEADING;
      else if (objectiveLabel === 'mixed_sentence_to_yifa_classification') objectiveLabel = MIXED_CLASSIFY_HEADING;
      else if (objectiveLabel === 'yifa_grid_memory_palace') objectiveLabel = PALACE_HEADING;
      else if (objectiveLabel === 'example_sentences_listening') objectiveLabel = EXAMPLE_LISTEN_HEADING;
      else if (objectiveLabel === 'meaning_object_select_and_tap') objectiveLabel = MEANING_OBJECT_HEADING;
      else if (objectiveLabel === 'word_shadowing_025') objectiveLabel = WORD_SHADOW_HEADING;
      else if (objectiveLabel === 'pronunciation_sounding_select') objectiveLabel = SOUNDING_SELECT_HEADING;
      else if (objectiveLabel === 'tone_shadowing_05') objectiveLabel = TONE_SHADOW_HEADING;
      else if (objectiveLabel === 'pronunciation_contrast') objectiveLabel = PRONUNCIATION_CONTRAST_HEADING;
      else if (objectiveLabel === 'yifa_to_sounding_object') objectiveLabel = Q60_HEADING;
      else if (objectiveLabel === 'sounding_object_to_speaking') objectiveLabel = Q61_HEADING;
      const qBit = item.meta.q_number ? item.meta.q_number + ' ' : '';
      li.textContent =
        i +
        1 +
        '. ' +
        qBit +
        'L' +
        (item.meta.level ?? 'S') +
        chunkBit +
        ' ' +
        objectiveLabel +
        ' [' +
        item.dueStages.join(',') +
        ']';
      queueEl.appendChild(li);
    });
  }
  renderQueue();

  function showSessionSummary(saved) {
    if (!sessionBannerEl || !saved) return;
    sessionBannerEl.hidden = false;
    const excluded = Timing.excludedQuizCount(saved);
    sessionBannerEl.innerHTML =
      '<div class="session-banner-title">今次練習用時 ' +
      Timing.formatDuration(Timing.practiceTotalMs(saved)) +
      '</div>' +
      '<div class="session-banner-meta">完成 ' +
      saved.quizCount +
      ' 題' +
      (excluded ? ' · ' + excluded + ' 題超過 2 分鐘，不計入用時' : '') +
      ' · 詳情睇 <a href="stats.html?session=' +
      encodeURIComponent(saved.id) +
      '">統計頁</a></div>';
  }

  function saveSessionIfNeeded(reason) {
    if (!activeSession || sessionSaved) return null;
    const saved = activeSession.finalize(reason);
    sessionSaved = true;
    activeSession = null;
    return saved;
  }

  function afterPass(item) {
    if (item.fixture) return;
    // Q38 keeps its own unlock record. One clear does not retire the quiz:
    // the next visit continues, and a finished palace stays due as review.
    if (item.meta && item.meta.objective === 'yifa_grid_memory_palace') return;
    Progress.markPassed(item.meta.quiz_id, item.dueStages, nowIso);
    markPracticeStep(item);

    if (item.meta.kind === 'chunk') {
      // markPassed already ran, so chunkHasDue sees this quiz's catch-up
      // label as completed. Advance only if the current stage is ready and
      // nothing else on the chunk is due. A T01 catch-up while T1 or T2
      // is still waiting must not move the cursor.
      const chunkId = item.meta.chunk_id;
      const chunkState = Progress.getChunk(slug, chunkId);
      if (Schedule.shouldAdvanceChunk(chunkState, nowMs, chunkHasDue(chunkId))) {
        Progress.advanceChunk(slug, chunkId, nowIso, chunkMeta(chunkId));
      }
    } else if (item.meta.kind === 'passage') {
      if (!passageHasDue()) {
        Progress.advancePassage(slug, nowIso);
      }
    } else if (item.meta.kind === 'sentence') {
      if (!sentenceUnitHasDue(item.meta.sentence_id)) {
        Progress.advanceSentenceUnit(slug, item.meta.sentence_id, nowIso);
      }
    }
  }

  const HANARETEMASUNE_CACHE = '20261224hana';

  function replacedHanaretemasuneAsset(url) {
    const value = String(url || '');
    if (!value || value.indexOf('?') !== -1) return false;
    return (
      value.indexOf('audio/chuusha/hanaretemasune/') !== -1 ||
      value.indexOf('audio/chuusha/q10/hanaretemasune-') !== -1 ||
      value.indexOf('audio/chuusha/q33/hanaretemasune/') !== -1 ||
      value.indexOf('audio/chuusha/q44/hanaretemasune/') !== -1 ||
      value.indexOf('images/chuusha/hanaretemasune-combined.png') !== -1
    );
  }

  function cacheBustReplacedHanaretemasuneAssets(node) {
    if (!node || typeof node !== 'object') return node;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        if (typeof node[i] === 'string' && replacedHanaretemasuneAsset(node[i])) {
          node[i] = node[i] + '?v=' + HANARETEMASUNE_CACHE;
        } else {
          cacheBustReplacedHanaretemasuneAssets(node[i]);
        }
      }
      return node;
    }
    Object.keys(node).forEach(function (key) {
      const value = node[key];
      if (typeof value === 'string' && replacedHanaretemasuneAsset(value)) {
        node[key] = value + '?v=' + HANARETEMASUNE_CACHE;
      } else if (value && typeof value === 'object') {
        cacheBustReplacedHanaretemasuneAssets(value);
      }
    });
    return node;
  }

  const IIKA_CACHE = '20261225sibiika';

  function replacedIikaAsset(url) {
    const value = String(url || '');
    if (!value || value.indexOf('?') !== -1) return false;
    return (
      value.indexOf('audio/bbq/iika/') !== -1 ||
      value.indexOf('audio/bbq/q10/iika-') !== -1 ||
      value.indexOf('audio/bbq/q33/iika/') !== -1 ||
      value.indexOf('audio/bbq/q44/iika/') !== -1 ||
      value.indexOf('images/bbq/iika-combined.png') !== -1
    );
  }

  function cacheBustReplacedIikaAssets(node) {
    if (!node || typeof node !== 'object') return node;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        if (typeof node[i] === 'string' && replacedIikaAsset(node[i])) {
          node[i] = node[i] + '?v=' + IIKA_CACHE;
        } else {
          cacheBustReplacedIikaAssets(node[i]);
        }
      }
      return node;
    }
    Object.keys(node).forEach(function (key) {
      const value = node[key];
      if (typeof value === 'string' && replacedIikaAsset(value)) {
        node[key] = value + '?v=' + IIKA_CACHE;
      } else if (value && typeof value === 'object') {
        cacheBustReplacedIikaAssets(value);
      }
    });
    return node;
  }

  const TADANO_CACHE = '20261225sibtadano';
  const TADANO_SCENE_TRIAL2_CACHE = '20261229tadano2';
  const BBQ_FIVE_SCENE_CACHE = '20261229q49ov';
  const BBQ_CHUNK_CACHE = '20261225sibbbqchunk';
  const JANAIZO_CACHE = '20261225sibjanaizo';
  const ARUIMI_CACHE = '20261225sib2aruimi';
  const TAISETSUNA_CACHE = '20261225sib2taisetsuna';
  const MINNA_CACHE = '20261225sibminna';
  const KYOUWA_CACHE = '20261225sibkyouwa';
  const SHOUDAN_CACHE = '20261225freshshoudan';
  const DEMOARUNDA_CACHE = '20261225freshdemoarunda';
  const NANONI_CACHE = '20261225freshnanoni';

  function replacedFiveChunkAsset(url) {
    const value = String(url || '');
    if (!value || value.indexOf('?') !== -1) return '';
    if (
      value.indexOf('images/bbq/iika-combined-scene-trial.png') !== -1 ||
      value.indexOf('images/bbq/minna-combined-scene-trial.png') !== -1 ||
      value.indexOf('images/bbq/kyouwa-combined-scene-trial.png') !== -1 ||
      value.indexOf('images/bbq/bbq-combined-scene-trial.png') !== -1 ||
      value.indexOf('images/bbq/janaizo-combined-scene-story.png') !== -1
    ) {
      return BBQ_FIVE_SCENE_CACHE;
    }
    if (value.indexOf('images/bbq/tadano-combined-scene-trial-2.png') !== -1) {
      return TADANO_SCENE_TRIAL2_CACHE;
    }
    if (
      value.indexOf('audio/bbq/tadano/') !== -1 ||
      value.indexOf('audio/bbq/q10/tadano-') !== -1 ||
      value.indexOf('audio/bbq/q33/tadano/') !== -1 ||
      value.indexOf('audio/bbq/q44/tadano/') !== -1 ||
      value.indexOf('images/bbq/tadano-combined.png') !== -1
    ) return TADANO_CACHE;
    if (
      value.indexOf('audio/bbq/bbq/') !== -1 ||
      value.indexOf('audio/bbq/q10/bbq-') !== -1 ||
      value.indexOf('audio/bbq/q33/bbq/') !== -1 ||
      value.indexOf('audio/bbq/q44/bbq/') !== -1 ||
      value.indexOf('images/bbq/bbq-combined.png') !== -1
    ) return BBQ_CHUNK_CACHE;
    if (
      value.indexOf('audio/bbq/janaizo/') !== -1 ||
      value.indexOf('audio/bbq/q10/janaizo-') !== -1 ||
      value.indexOf('audio/bbq/q33/janaizo/') !== -1 ||
      value.indexOf('audio/bbq/q44/janaizo/') !== -1 ||
      value.indexOf('images/bbq/janaizo-combined.png') !== -1
    ) return JANAIZO_CACHE;
    if (
      value.indexOf('audio/aruimi/aruimi/') !== -1 ||
      value.indexOf('audio/aruimi/q10/aruimi-') !== -1 ||
      value.indexOf('audio/aruimi/q33/aruimi/') !== -1 ||
      value.indexOf('audio/aruimi/q44/aruimi/') !== -1 ||
      value.indexOf('images/aruimi/aruimi-combined.png') !== -1
    ) return ARUIMI_CACHE;
    if (
      value.indexOf('audio/aruimi/taisetsuna/') !== -1 ||
      value.indexOf('audio/aruimi/q10/taisetsuna-') !== -1 ||
      value.indexOf('audio/aruimi/q33/taisetsuna/') !== -1 ||
      value.indexOf('audio/aruimi/q44/taisetsuna/') !== -1 ||
      value.indexOf('images/aruimi/taisetsuna-combined.png') !== -1
    ) return TAISETSUNA_CACHE;
    if (
      value.indexOf('audio/aruimi/shoudan/') !== -1 ||
      value.indexOf('audio/aruimi/q10/shoudan-') !== -1 ||
      value.indexOf('audio/aruimi/q33/shoudan/') !== -1 ||
      value.indexOf('audio/aruimi/q44/shoudan/') !== -1 ||
      value.indexOf('images/aruimi/shoudan-combined.png') !== -1
    ) return SHOUDAN_CACHE;
    if (
      value.indexOf('audio/aruimi/demoarunda/') !== -1 ||
      value.indexOf('audio/aruimi/q10/demoarunda-') !== -1 ||
      value.indexOf('audio/aruimi/q33/demoarunda/') !== -1 ||
      value.indexOf('audio/aruimi/q44/demoarunda/') !== -1 ||
      value.indexOf('images/aruimi/demoarunda-combined.png') !== -1
    ) return DEMOARUNDA_CACHE;
    if (
      value.indexOf('audio/nanoni/') !== -1 ||
      value.indexOf('images/nanoni/') !== -1
    ) return NANONI_CACHE;
    if (
      value.indexOf('audio/bbq/minna/') !== -1 ||
      value.indexOf('audio/bbq/q10/minna-') !== -1 ||
      value.indexOf('audio/bbq/q33/minna/') !== -1 ||
      value.indexOf('audio/bbq/q44/minna/') !== -1 ||
      value.indexOf('images/bbq/minna-combined.png') !== -1
    ) return MINNA_CACHE;
    if (
      value.indexOf('audio/bbq/kyouwa/') !== -1 ||
      value.indexOf('audio/bbq/q10/kyouwa-') !== -1 ||
      value.indexOf('audio/bbq/q33/kyouwa/') !== -1 ||
      value.indexOf('audio/bbq/q44/kyouwa/') !== -1 ||
      value.indexOf('images/bbq/kyouwa-combined.png') !== -1
    ) return KYOUWA_CACHE;
    return '';
  }

  function cacheBustReplacedFiveChunkAssets(node) {
    if (!node || typeof node !== 'object') return node;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        if (typeof node[i] === 'string') {
          const cache = replacedFiveChunkAsset(node[i]);
          if (cache) node[i] = node[i] + '?v=' + cache;
        } else {
          cacheBustReplacedFiveChunkAssets(node[i]);
        }
      }
      return node;
    }
    Object.keys(node).forEach(function (key) {
      const value = node[key];
      if (typeof value === 'string') {
        const cache = replacedFiveChunkAsset(value);
        if (cache) node[key] = value + '?v=' + cache;
      } else if (value && typeof value === 'object') {
        cacheBustReplacedFiveChunkAssets(value);
      }
    });
    return node;
  }

  function tadanoSceneTrial2Quiz(file) {
    return (
      file.indexOf('data/quizzes/meaning-object-tadano-v1.json') !== -1 ||
      file.indexOf('data/quizzes/q49-tadano-sounding-mnemonic-to-combined-image-v1.json') !== -1 ||
      file.indexOf('data/quizzes/q50-tadano-combined-image-to-meaning-object-v1.json') !== -1 ||
      file.indexOf('data/quizzes/q53-tadano-sounding-object-description-to-sounding-split-v1.json') !== -1 ||
      file.indexOf('data/quizzes/q55-tadano-combined-image-to-sounding-short-bubbles-v1.json') !== -1 ||
      file.indexOf('data/quizzes/q57-tadano-combined-image-to-sounding-object-v1.json') !== -1 ||
      file.indexOf('data/quizzes/q60-tadano-yifa-to-sounding-object-v1.json') !== -1 ||
      file.indexOf('data/quizzes/q61-tadano-sounding-object-to-speaking-v1.json') !== -1
    );
  }

  const BBQ_FIVE_SCENE_QUIZZES = [
    'meaning-object-bbq-v1.json',
    'meaning-object-iika-v1.json',
    'meaning-object-janaizo-v1.json',
    'meaning-object-kyouwa-v1.json',
    'meaning-object-minna-v1.json',
    'q49-bbq-sounding-mnemonic-to-combined-image-v1.json',
    'q49-iika-sounding-mnemonic-to-combined-image-v1.json',
    'q49-janaizo-sounding-mnemonic-to-combined-image-v1.json',
    'q49-kyouwa-sounding-mnemonic-to-combined-image-v1.json',
    'q49-minna-sounding-mnemonic-to-combined-image-v1.json',
    'q50-bbq-combined-image-to-meaning-object-v1.json',
    'q50-iika-combined-image-to-meaning-object-v1.json',
    'q50-janaizo-combined-image-to-meaning-object-v1.json',
    'q50-kyouwa-combined-image-to-meaning-object-v1.json',
    'q50-minna-combined-image-to-meaning-object-v1.json',
    'q55-bbq-combined-image-to-sounding-short-bubbles-v1.json',
    'q55-iika-combined-image-to-sounding-short-bubbles-v1.json',
    'q55-janaizo-combined-image-to-sounding-short-bubbles-v1.json',
    'q55-kyouwa-combined-image-to-sounding-short-bubbles-v1.json',
    'q55-minna-combined-image-to-sounding-short-bubbles-v1.json',
    'q56-arewa-listen-sounding-pieces-combined-image-v1.json',
    'q56-aruimi-listen-sounding-pieces-combined-image-v1.json',
    'q56-asokossune-listen-sounding-pieces-combined-image-v1.json',
    'q56-batsudasan-listen-sounding-pieces-combined-image-v1.json',
    'q56-bbq-listen-sounding-pieces-combined-image-v1.json',
    'q56-beigetsushojino-listen-sounding-pieces-combined-image-v1.json',
    'q56-demoarunda-listen-sounding-pieces-combined-image-v1.json',
    'q56-doushitemo-listen-sounding-pieces-combined-image-v1.json',
    'q56-futabashojino-listen-sounding-pieces-combined-image-v1.json',
    'q56-hayakattadesukane-listen-sounding-pieces-combined-image-v1.json',
    'q56-hayasugirutte-listen-sounding-pieces-combined-image-v1.json',
    'q56-iika-listen-sounding-pieces-combined-image-v1.json',
    'q56-iyaiya-listen-sounding-pieces-combined-image-v1.json',
    'q56-janaidesuka-listen-sounding-pieces-combined-image-v1.json',
    'q56-janaizo-listen-sounding-pieces-combined-image-v1.json',
    'q56-korewa-listen-sounding-pieces-combined-image-v1.json',
    'q56-kotoni-listen-sounding-pieces-combined-image-v1.json',
    'q56-kotowa-listen-sounding-pieces-combined-image-v1.json',
    'q56-kouiu-listen-sounding-pieces-combined-image-v1.json',
    'q56-kyouwa-listen-sounding-pieces-combined-image-v1.json',
    'q56-made-listen-sounding-pieces-combined-image-v1.json',
    'q56-masaka-listen-sounding-pieces-combined-image-v1.json',
    'q56-minna-listen-sounding-pieces-combined-image-v1.json',
    'q56-moshikashite-listen-sounding-pieces-combined-image-v1.json',
    'q56-naizo-listen-sounding-pieces-combined-image-v1.json',
    'q56-nanoni-listen-sounding-pieces-combined-image-v1.json',
    'q56-noharasan-listen-sounding-pieces-combined-image-v1.json',
    'q56-ohisashiburidesune-listen-sounding-pieces-combined-image-v1.json',
    'q56-osasoide-listen-sounding-pieces-combined-image-v1.json',
    'q56-raibaruno-listen-sounding-pieces-combined-image-v1.json',
    'q56-shoudan-listen-sounding-pieces-combined-image-v1.json',
    'q56-sochiramo-listen-sounding-pieces-combined-image-v1.json',
    'q56-tadano-listen-sounding-pieces-combined-image-v1.json',
    'q56-taisetsuna-listen-sounding-pieces-combined-image-v1.json',
    'q56-tareisanno-listen-sounding-pieces-combined-image-v1.json',
    'q56-tashika-listen-sounding-pieces-combined-image-v1.json',
    'q56-touchan-listen-sounding-pieces-combined-image-v1.json',
    'q56-tsukuno-listen-sounding-pieces-combined-image-v1.json',
    'q56-tsureteikette-listen-sounding-pieces-combined-image-v1.json',
    'q56-tsuretekichattansuka-listen-sounding-pieces-combined-image-v1.json',
    'q56-urusakutena-listen-sounding-pieces-combined-image-v1.json',
    'q56-yobareteitanante-listen-sounding-pieces-combined-image-v1.json',
    'q57-bbq-combined-image-to-sounding-object-v1.json',
    'q57-iika-combined-image-to-sounding-object-v1.json',
    'q57-janaizo-combined-image-to-sounding-object-v1.json',
    'q57-kyouwa-combined-image-to-sounding-object-v1.json',
    'q57-minna-combined-image-to-sounding-object-v1.json',
    'q60-bbq-yifa-to-sounding-object-v1.json',
    'q60-iika-yifa-to-sounding-object-v1.json',
    'q60-janaizo-yifa-to-sounding-object-v1.json',
    'q60-kyouwa-yifa-to-sounding-object-v1.json',
    'q60-minna-yifa-to-sounding-object-v1.json',
    'q61-bbq-sounding-object-to-speaking-v1.json',
    'q61-iika-sounding-object-to-speaking-v1.json',
    'q61-janaizo-sounding-object-to-speaking-v1.json',
    'q61-kyouwa-sounding-object-to-speaking-v1.json',
    'q61-minna-sounding-object-to-speaking-v1.json'
  ];

  function bbqFiveSceneQuiz(file) {
    for (let i = 0; i < BBQ_FIVE_SCENE_QUIZZES.length; i++) {
      if (file.indexOf('data/quizzes/' + BBQ_FIVE_SCENE_QUIZZES[i]) !== -1) return true;
    }
    return false;
  }

  const Q3_SHORT_CACHE = '20261229q3short';
  const Q3_SHORT_FILES = [
    'meaning-object-arewa-v1.json',
    'meaning-object-aruimi-v1.json',
    'meaning-object-asokossune-v1.json',
    'meaning-object-batsudasan-v1.json',
    'meaning-object-beigetsushojino-v1.json',
    'meaning-object-chuushajou-v1.json',
    'meaning-object-demoarunda-v1.json',
    'meaning-object-doushitemo-v1.json',
    'meaning-object-futabashojino-v1.json',
    'meaning-object-hanaretemasune-v1.json',
    'meaning-object-hayakattadesukane-v1.json',
    'meaning-object-hayasugirutte-v1.json',
    'meaning-object-iyaiya-v1.json',
    'meaning-object-janaidesuka-v1.json',
    'meaning-object-kekkou-v1.json',
    'meaning-object-korewa-v1.json',
    'meaning-object-kotoni-v1.json',
    'meaning-object-kotowa-v1.json',
    'meaning-object-kouiu-v1.json',
    'meaning-object-made-v1.json',
    'meaning-object-masaka-v1.json',
    'meaning-object-moshikashite-v1.json',
    'meaning-object-naizo-v1.json',
    'meaning-object-nanoni-v1.json',
    'meaning-object-noharasan-v1.json',
    'meaning-object-ohisashiburidesune-v1.json',
    'meaning-object-osasoide-v1.json',
    'meaning-object-raibaruno-v1.json',
    'meaning-object-roji-1-v1.json',
    'meaning-object-roji-10-v1.json',
    'meaning-object-roji-2-v1.json',
    'meaning-object-roji-3-v1.json',
    'meaning-object-roji-4-v1.json',
    'meaning-object-roji-5-v1.json',
    'meaning-object-roji-7-v1.json',
    'meaning-object-roji-8-v1.json',
    'meaning-object-roji-9-v1.json',
    'meaning-object-shoudan-v1.json',
    'meaning-object-sochiramo-v1.json',
    'meaning-object-taisetsuna-v1.json',
    'meaning-object-tareisanno-v1.json',
    'meaning-object-tashika-v1.json',
    'meaning-object-touchan-v1.json',
    'meaning-object-tsukuno-v1.json',
    'meaning-object-tsureteikette-v1.json',
    'meaning-object-tsuretekichattansuka-v1.json',
    'meaning-object-urusakutena-v1.json',
    'meaning-object-yobareteitanante-v1.json'
  ];

  function q3ShortQuiz(file) {
    for (let i = 0; i < Q3_SHORT_FILES.length; i++) {
      if (file.indexOf('data/quizzes/' + Q3_SHORT_FILES[i]) !== -1) return true;
    }
    return false;
  }

  function quizCacheQuery(meta) {
    const file = meta && meta.file ? String(meta.file) : '';
    if (q3ShortQuiz(file)) return '?v=' + Q3_SHORT_CACHE;
    if (bbqFiveSceneQuiz(file)) return '?v=' + BBQ_FIVE_SCENE_CACHE;
    if (tadanoSceneTrial2Quiz(file)) return '?v=' + TADANO_SCENE_TRIAL2_CACHE;
    if (file.indexOf('hanaretemasune') !== -1) return '?v=' + HANARETEMASUNE_CACHE;
    if (file.indexOf('iika') !== -1) return '?v=' + IIKA_CACHE;
    if (file.indexOf('minna') !== -1) return '?v=' + MINNA_CACHE;
    if (file.indexOf('kyouwa') !== -1) return '?v=' + KYOUWA_CACHE;
    if (file.indexOf('tadano') !== -1) return '?v=' + TADANO_CACHE;
    if (file.indexOf('janaizo') !== -1) return '?v=' + JANAIZO_CACHE;
    if (file.indexOf('taisetsuna') !== -1) return '?v=' + TAISETSUNA_CACHE;
    if (file.indexOf('aruimi') !== -1) return '?v=' + ARUIMI_CACHE;
    if (file.indexOf('shoudan') !== -1) return '?v=' + SHOUDAN_CACHE;
    if (file.indexOf('demoarunda') !== -1) return '?v=' + DEMOARUNDA_CACHE;
    if (file.indexOf('nanoni') !== -1) return '?v=' + NANONI_CACHE;
    if (
      file.indexOf('-bbq-') !== -1 ||
      file.indexOf('meaning-object-bbq-') !== -1 ||
      file.indexOf('sounding-bbq-') !== -1 ||
      file.indexOf('example-listen-bbq-') !== -1 ||
      file.indexOf('pronunciation-contrast-bbq-') !== -1 ||
      file.indexOf('q44-hear-tap-bbq-') !== -1 ||
      file.indexOf('shadow-025-bbq-') !== -1 ||
      file.indexOf('shadow-05-bbq-') !== -1 ||
      file.indexOf('yifa-to-spoken-target-bbq-') !== -1 ||
      file.indexOf('yifa-to-yue-example-bbq-') !== -1
    ) return '?v=' + BBQ_CHUNK_CACHE;
    if (
      file.indexOf('meaning-object-') !== -1 ||
      file.indexOf('q43-concept-bubbles-') !== -1 ||
      (file.indexOf('q45-') !== -1 && file.indexOf('object-description-to-meaning-') !== -1) ||
      file.indexOf('q47-goku-native-meaning-to-meaning-object-') !== -1 ||
      file.indexOf('q49-goku-sounding-mnemonic-to-combined-image-') !== -1 ||
      file.indexOf('q49-rojino-sounding-mnemonic-to-combined-image-') !== -1 ||
      (file.indexOf('q50-') !== -1 && file.indexOf('combined-image-to-meaning-object-') !== -1) ||
      (file.indexOf('q51-') !== -1 && file.indexOf('yifa-to-meaning-object-link-') !== -1) ||
      file.indexOf('q57-goku-combined-image-to-sounding-object-') !== -1 ||
      file.indexOf('q57-rojino-combined-image-to-sounding-object-') !== -1 ||
      file.indexOf('q60-goku-yifa-to-sounding-object-') !== -1 ||
      file.indexOf('q60-rojino-yifa-to-sounding-object-') !== -1 ||
      file.indexOf('story-roji-3-') !== -1
    ) return '?v=20261224rel';
    if (file.indexOf('yifa-to-yue-example-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q59-goku-passage-yifa-to-yue-example-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q59-semai-passage-yifa-to-yue-example-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q59-rojino-passage-yifa-to-yue-example-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('example-listen-roji-1-') !== -1) return '?v=20261221semai';
    if (file.indexOf('example-listen-roji-2-') !== -1) return '?v=20261221semai';
    if (file.indexOf('example-listen-roji-3-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q37-') !== -1 && file.indexOf('mixed-pick') !== -1) return '?v=20261211q40off';
    if (file.indexOf('q37-') !== -1 && file.indexOf('mixed-classify') !== -1) return '?v=20261208q37off';
    if (file.indexOf('q38-') !== -1) return '?v=20261211q40off';
    if (file.indexOf('q39-cloze-speak-chunk-') !== -1) return '?v=20261211q40off';
    if (file.indexOf('q40-') !== -1 && file.indexOf('mixed-chunk-meaning-') !== -1) return '?v=20261216q7step';
    if (file.indexOf('q41-sounding-to-meaning-') !== -1) return '?v=20261216q7step';
    if (file.indexOf('q45-') !== -1 && file.indexOf('object-description-to-meaning-') !== -1) return '?v=20261216q7step';
    if (file.indexOf('q42-sounding-to-sounding-mnemonic-') !== -1) return '?v=20261216q7step';
    if (file.indexOf('q43-concept-bubbles-') !== -1) return '?v=20261216q7step';
    if (file.indexOf('q44-hear-tap-rojino-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q44-hear-tap-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q9-goku-type3-') !== -1 || (file.indexOf('q9-') !== -1 && file.indexOf('-type3-') !== -1)) return '?v=20261216q7step';
    if (file.indexOf('q46-listen-sequence-') !== -1) return '?v=20261216q7step';
    if (file.indexOf('q47-goku-native-meaning-to-meaning-object-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q49-goku-sounding-mnemonic-to-combined-image-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q49-semai-sounding-mnemonic-to-combined-image-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q49-rojino-sounding-mnemonic-to-combined-image-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q49-okuni-sounding-mnemonic-to-combined-image-') !== -1) return '?v=20261221okuni';
    if (file.indexOf('q50-goku-combined-image-to-meaning-object-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q50-semai-combined-image-to-meaning-object-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q50-rojino-combined-image-to-meaning-object-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q51-goku-yifa-to-meaning-object-link-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q51-semai-yifa-to-meaning-object-link-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q51-rojino-yifa-to-meaning-object-link-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('yifa-to-spoken-target-rojino-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('yifa-to-spoken-target-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q52-goku-sounding-short-to-sounding-split-link-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q52-semai-sounding-short-to-sounding-split-link-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q52-rojino-sounding-short-to-sounding-split-link-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q53-goku-sounding-object-description-to-sounding-split-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q53-semai-sounding-object-description-to-sounding-split-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q53-rojino-sounding-object-description-to-sounding-split-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q54-goku-sounding-mnemonic-to-spoken-japanese-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q54-semai-sounding-mnemonic-to-spoken-japanese-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q54-rojino-sounding-mnemonic-to-spoken-japanese-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q55-goku-combined-image-to-sounding-short-bubbles-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q55-semai-combined-image-to-sounding-short-bubbles-') !== -1) return '?v=20261220q55';
    if (file.indexOf('q55-rojino-combined-image-to-sounding-short-bubbles-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q55-okuni-combined-image-to-sounding-short-bubbles-') !== -1) return '?v=20261221okuni';
    if (file.indexOf('q56-goku-listen-sounding-pieces-combined-image-') !== -1) return '?v=20261220q57';
    if (file.indexOf('q56-semai-listen-sounding-pieces-combined-image-') !== -1) return '?v=20261220q57';
    if (file.indexOf('q56-rojino-listen-sounding-pieces-combined-image-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q57-goku-combined-image-to-sounding-object-') !== -1) return '?v=20261220q57';
    if (file.indexOf('q57-semai-combined-image-to-sounding-object-') !== -1) return '?v=20261220q57';
    if (file.indexOf('q57-rojino-combined-image-to-sounding-object-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q57-okuni-combined-image-to-sounding-object-') !== -1) return '?v=20261221okuni';
    if (file.indexOf('q58-goku-passage-yifa-to-scene-') !== -1) return '?v=20261221semai';
    if (file.indexOf('meaning-object-roji-1-') !== -1) return '?v=20261221semai';
    if (file.indexOf('meaning-object-roji-2-') !== -1) return '?v=20261221semai';
    if (file.indexOf('meaning-object-roji-3-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('shadow-025-roji-1-') !== -1) return '?v=20261221semai';
    if (file.indexOf('shadow-025-roji-2-') !== -1) return '?v=20261221semai';
    if (file.indexOf('shadow-025-roji-3-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('pronunciation-contrast-goku-') !== -1) return '?v=20261221semai';
    if (file.indexOf('pronunciation-contrast-semai-') !== -1) return '?v=20261221semai';
    if (file.indexOf('pronunciation-contrast-rojino-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q60-goku-yifa-to-sounding-object-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q60-semai-yifa-to-sounding-object-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q60-rojino-yifa-to-sounding-object-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q60-okuni-yifa-to-sounding-object-') !== -1) return '?v=20261221okuni';
    if (file.indexOf('q61-goku-sounding-object-to-speaking-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q61-semai-sounding-object-to-speaking-') !== -1) return '?v=20261221semai';
    if (file.indexOf('q61-rojino-sounding-object-to-speaking-') !== -1) return '?v=20261221rojino';
    if (file.indexOf('q61-okuni-sounding-object-to-speaking-') !== -1) return '?v=20261221okuni';
    if (file.indexOf('sounding-roji-') !== -1 || file.indexOf('sounding-chashu-shittori-') !== -1) return '?v=20261216q7step';
    if (file.indexOf('shadow-05-roji-') !== -1 || file.indexOf('shadow-05-chashu-shittori-') !== -1) return '?v=20261216q7step';
    return '';
  }

  async function nextQuiz() {
    doneEl.hidden = true;
    runnerEl.hidden = false;
    if (!queue.length) {
      showPassageTitle();
      runnerEl.hidden = true;
      doneEl.hidden = false;
      if (document.body && document.body.classList) {
        document.body.classList.remove('q53-quiz');
        document.body.classList.remove('q54-quiz');
      }
      if (fixtureMode) {
        doneEl.textContent = 'Fixture 做完。呢幾題冇寫入 SRS、用時或者 progress。';
        updateMeta(0);
        return;
      }
      const saved = saveSessionIfNeeded('complete');
      if (runUnlocked && continueUnlockedRunOrStop()) return;
      const timeBit = saved
        ? ' · 用時 ' + Timing.formatDuration(Timing.practiceTotalMs(saved))
        : '';
      doneEl.textContent = '今次練習完成' + timeBit + nextUnlockHint();
      showSessionSummary(saved);
      updateMeta(0);
      return;
    }
    const item = queue[0];
    if (activeSession && !item.fixture) activeSession.startQuiz(item.meta);
    const quiz = cacheBustReplacedFiveChunkAssets(cacheBustReplacedIikaAssets(cacheBustReplacedHanaretemasuneAssets(
      item.quiz || await (await fetch(item.meta.file + quizCacheQuery(item.meta))).json()
    )));
    showRunningTitle(quiz);
    if (document.body && document.body.classList) {
      if (quiz && quiz.objective === 'sounding_object_description_to_sounding_split') {
        document.body.classList.add('q53-quiz');
      } else {
        document.body.classList.remove('q53-quiz');
      }
      if (quiz && quiz.objective === 'sounding_mnemonic_to_spoken_japanese') {
        document.body.classList.add('q54-quiz');
      } else {
        document.body.classList.remove('q54-quiz');
      }
    }
    const chunk = item.meta.kind === 'chunk' ? chunkMeta(item.meta.chunk_id) : null;
    const sentenceRow =
      item.meta.kind === 'sentence'
        ? (group.sentences || []).find((s) => s && s.id === item.meta.sentence_id) || null
        : null;
    function leaveQuiz() {
      queue.shift();
      renderQueue();
      updateMeta(queue.length);
      nextQuiz();
    }
    const quizHooks = {
      context: {
        groupTitle: group.title || group.sentence || '',
        groupSlug: slug,
        kind: item.meta.kind,
        chunkId: item.meta.kind === 'chunk' ? item.meta.chunk_id : null,
        chunkText: chunk && chunk.text ? chunk.text : '',
        sentenceId: item.meta.kind === 'sentence' ? item.meta.sentence_id : null,
        sentenceText: sentenceRow && sentenceRow.text ? sentenceRow.text : '',
        sentenceL1: sentenceRow && sentenceRow.l1 ? sentenceRow.l1 : '',
        palaceImageUrl: group.palace_image_url || '',
      },
      onPass() {
        if (activeSession && !item.fixture) activeSession.endQuiz(item.meta);
        if (!item.fixture) afterPass(item);
        // Q39 passes on 提交, then stays so 聽正確答案 can play the chunk.
        // 下一題 appears after that tap and calls onLeave.
        if (item.meta && item.meta.objective === 'cloze_speak_chunk') return;
        // Q54 passes on 提交, then stays so 聽正確答案 can play the chunk.
        // 下一題 appears after that playback finishes and calls onLeave.
        if (item.meta && item.meta.objective === 'sounding_mnemonic_to_spoken_japanese') return;
        leaveQuiz();
      },
      onLeave() {
        leaveQuiz();
      },
      onSkip() {
        if (activeSession && !item.fixture) activeSession.endQuiz(item.meta);
        if (!item.fixture) markPracticeStep(item);
        leaveQuiz();
      },
      onPracticeHold() {
        if (activeSession && !item.fixture && typeof activeSession.holdPractice === 'function') {
          activeSession.holdPractice();
        }
      },
      onPracticeRelease() {
        if (activeSession && !item.fixture && typeof activeSession.releasePractice === 'function') {
          activeSession.releasePractice();
        }
      },
    };
    const scheduledRunner =
      quiz && quiz.objective === 'yifa_to_sounding_object' && window.Q60
        ? window.Q60
        : quiz && quiz.objective === 'sounding_object_to_speaking' && window.Q61
          ? window.Q61
          : QuizRunner;
    scheduledRunner.run(quiz, runnerEl, quizHooks);
  }

  function abortPracticeStart() {
    showPassageTitle();
    activeSession = null;
    sessionSaved = false;
    const btn = document.getElementById('start-btn');
    if (btn) {
      btn.removeAttribute('data-practice-started');
      btn.hidden = false;
    }
    runnerEl.hidden = true;
    runnerEl.innerHTML = '';
    doneEl.hidden = true;
    if (document.body && document.body.classList) {
      document.body.classList.remove('q53-quiz');
      document.body.classList.remove('q54-quiz');
    }
    updateMeta(queue.length);
  }

  // Cloud SRS that arrives after the queue was painted (the bootstrap sync
  // often finishes past Sync.ready()'s 8s cutoff) updates this list in place.
  // A reload used to land on the same visible button and swallow the click.
  window.addEventListener('sentence-group-sync', (ev) => {
    if (!window.Sync || typeof Sync.shouldRefreshPracticeQueue !== 'function') return;
    const btn = document.getElementById('start-btn');
    const detail = ev && ev.detail;
    if (
      !Sync.shouldRefreshPracticeQueue({
        progressChanged: !!(detail && detail.progressChanged),
        fixtureMode: fixtureMode,
        practiceStarted:
          !!activeSession || !!(btn && btn.getAttribute('data-practice-started') === '1'),
        startHidden: !!(btn && btn.hidden),
      })
    ) {
      return;
    }
    queue = buildDueQueue();
    if (runUnlocked) queue = filterUnlockedRunQueue(queue);
    updateMeta(queue.length);
    renderQueue();
    paintPracticeWait();
  });

  function unlockPracticeAudio() {
    // A user gesture has to start audio before a later play() is allowed.
    // The quiz JSON is fetched after this click, so the excerpt itself
    // cannot be the gesture. This silent clip only unlocks playback.
    try {
      var unlock = document.createElement('audio');
      unlock.setAttribute('playsinline', '');
      unlock.src = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
      var played = unlock.play();
      if (played && typeof played.then === 'function') {
        played.then(function () {}, function () {});
      }
    } catch (errUnlock) { /* the quiz still has a tap fallback if this is blocked */ }
  }

  const startBtn = document.getElementById('start-btn');
  startBtn.addEventListener('click', () => {
    unlockPracticeAudio();
    startBtn.setAttribute('data-practice-started', '1');
    startBtn.hidden = true;
    var firstObjective = queue[0] && queue[0].meta && queue[0].meta.objective;
    if (
      firstObjective === 'input_method' ||
      firstObjective === 'sounding_to_writing' ||
      firstObjective === 'writing_to_sounding' ||
      firstObjective === 'form_familiarity' ||
      firstObjective === 'yifa_to_spoken_target' ||
      firstObjective === 'name_to_spoken_target' ||
      firstObjective === 'cloze_speak_chunk' ||
      firstObjective === 'yifa_to_yue_example' ||
      firstObjective === 'passage_yifa_to_yue_example' ||
      firstObjective === 'yifa_to_mixed_sentence_pick' ||
      firstObjective === 'yifa_grid_memory_palace' ||
      firstObjective === 'sounding_to_meaning' ||
      firstObjective === 'object_description_to_meaning' ||
      firstObjective === 'native_meaning_to_meaning_object' ||
      firstObjective === 'sounding_mnemonic_to_combined_image' ||
      firstObjective === 'sounding_to_sounding_mnemonic' ||
      firstObjective === 'concept_bubbles' ||
      firstObjective === 'combined_image_to_meaning_object' ||
      firstObjective === 'yifa_to_meaning_object_link' ||
      firstObjective === 'sounding_short_to_sounding_split_link' ||
      firstObjective === 'sounding_object_description_to_sounding_split' ||
      firstObjective === 'sounding_mnemonic_to_spoken_japanese' ||
      firstObjective === 'combined_image_to_sounding_short_bubbles' ||
      firstObjective === 'listen_sounding_pieces_combined_image' ||
      firstObjective === 'combined_image_to_sounding_object' ||
      firstObjective === 'passage_yifa_to_scene' ||
      firstObjective === 'hear_and_tap' ||
      firstObjective === 'example_sentences_listening' ||
      firstObjective === 'meaning_object_select_and_tap' ||
      firstObjective === 'word_shadowing_025' ||
      firstObjective === 'pronunciation_sounding_select' ||
      firstObjective === 'tone_shadowing_05' ||
      firstObjective === 'pronunciation_contrast' ||
      firstObjective === 'type3_same_utterance' ||
      firstObjective === 'yifa_to_sounding_object' ||
      firstObjective === 'sounding_object_to_speaking'
    ) {
      showRunningTitle(queue[0].meta);
    }
    sessionSaved = false;
    try {
      if (!fixtureMode) {
        activeSession = Timing.createSession({
          groupSlug: slug,
          groupTitle: group.title || group.sentence || slug,
        });
      }
    } catch (err) {
      console.error(err);
      abortPracticeStart();
      return;
    }
    Promise.resolve()
      .then(() => nextQuiz())
      .catch((err) => {
        console.error(err);
        abortPracticeStart();
      });
  });
  startBtn.hidden = false;
  paintPracticeWait();
  if (runUnlocked) startUnlockedRun();

  function paintPracticeWait() {
    if (fixtureMode || !practiceSequence) return;
    const gate = currentPracticeGate();
    if (!gate || !gate.waitingFor) return;
    startBtn.hidden = true;
    runnerEl.hidden = true;
    doneEl.hidden = false;
    doneEl.textContent = gate.message;
    updateMeta(0);
  }

  function unlockedRunSlot(groupSlug, chunkId) {
    return typeof Progress.getPracticeSlot === 'function'
      ? Progress.getPracticeSlot(groupSlug, chunkId)
      : null;
  }

  function currentUnlockedSnapshot() {
    if (!window.UnlockedRun || typeof UnlockedRun.readSnapshot !== 'function') return null;
    return UnlockedRun.readSnapshot();
  }

  function remainingUnlockedItems() {
    const snapshot = currentUnlockedSnapshot();
    if (!snapshot || !window.UnlockedRun) return [];
    return UnlockedRun.remainingItems(snapshot, unlockedRunSlot);
  }

  function filterUnlockedRunQueue(dueQueue) {
    const remaining = remainingUnlockedItems();
    const allowed = window.UnlockedRun
      ? UnlockedRun.sequencesForChunk(remaining, slug, practiceChunkId)
      : Object.create(null);
    return (dueQueue || []).filter(function (item) {
      return item && item.meta && allowed[item.meta.sequence | 0];
    });
  }

  function continueUnlockedRunOrStop() {
    if (!runUnlocked || !window.UnlockedRun) return false;
    const remaining = remainingUnlockedItems();
    const next = UnlockedRun.nextChunkTarget(remaining, slug, practiceChunkId);
    if (next) {
      location.href = UnlockedRun.hrefFor(next, params.get('now'));
      return true;
    }
    UnlockedRun.clearSnapshot();
    return false;
  }

  function startUnlockedRun() {
    const remaining = remainingUnlockedItems();
    if (!remaining.length) {
      startBtn.hidden = true;
      runnerEl.hidden = true;
      doneEl.hidden = false;
      doneEl.textContent =
        (window.UnlockedRun && UnlockedRun.EMPTY_MESSAGE) || '而家冇解鎖嘅題。';
      if (window.UnlockedRun) UnlockedRun.clearSnapshot();
      updateMeta(0);
      return;
    }
    const allowedHere = UnlockedRun.sequencesForChunk(remaining, slug, practiceChunkId);
    const hasHere = Object.keys(allowedHere).length > 0;
    if (!hasHere || !queue.length) {
      continueUnlockedRunOrStop();
      return;
    }
    startBtn.click();
  }

  // Persist partial session if user leaves after completing ≥1 quiz
  function onLeave() {
    saveSessionIfNeeded('leave');
  }
  window.addEventListener('pagehide', onLeave);
  window.addEventListener('beforeunload', onLeave);
})();

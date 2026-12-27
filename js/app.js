(async function () {
  if (window.Sync && typeof Sync.ready === 'function') {
    await Sync.ready();
  }
  const list = document.getElementById('group-list');
  list.innerHTML = '';
  const [groupsRes, manifestRes, semaiManifestRes, rojinoManifestRes, okuniManifestRes, chuushaManifestRes, kekkouManifestRes, hanareManifestRes, iikaManifestRes, minnaManifestRes, kyouwaManifestRes, tadanoManifestRes, bbqManifestRes, janaizoManifestRes, aruimiManifestRes, taisetsunaManifestRes, shoudanManifestRes, demoarundaManifestRes, nanoniManifestRes, tsureteManifestRes, doushitemoManifestRes, tsureteiketteManifestRes, urusakutenaManifestRes, asokossuneManifestRes, tsukunoManifestRes, hayakattadesukaneManifestRes, iyaiyaManifestRes, kouiuManifestRes, kotoniManifestRes, hayasugirutteManifestRes, kotowaManifestRes, naizoManifestRes, arewaManifestRes, tashikaManifestRes, beigetsushojinoManifestRes, korewaManifestRes, futabashojinoManifestRes, noharasanManifestRes, janaidesukaManifestRes, ohisashiburidesuneManifestRes, batsudasanManifestRes, moshikashiteManifestRes, sochiramoManifestRes, tareisannoManifestRes, osasoideManifestRes, masakaManifestRes, raibarunoManifestRes, madeManifestRes, yobareteitananteManifestRes, touchanManifestRes] = await Promise.all([
    fetch('data/groups.json'),
    fetch('data/manifest.json?v=20261223v2'),
    fetch('data/manifest-semai.json?v=20261223v2'),
    fetch('data/manifest-rojino.json?v=20261223v2'),
    fetch('data/manifest-okuni.json?v=20261223v2'),
    fetch('data/manifest-chuushajou.json?v=20261223chuusha'),
    fetch('data/manifest-kekkou.json?v=20261223chuusha'),
    fetch('data/manifest-hanaretemasune.json?v=20261223chuusha'),
    fetch('data/manifest-iika.json?v=20261224bbq'),
    fetch('data/manifest-minna.json?v=20261224bbq'),
    fetch('data/manifest-kyouwa.json?v=20261224bbq'),
    fetch('data/manifest-tadano.json?v=20261224bbq'),
    fetch('data/manifest-bbq.json?v=20261224bbq'),
    fetch('data/manifest-janaizo.json?v=20261224bbq'),
    fetch('data/manifest-aruimi.json?v=20261224aruimi'),
    fetch('data/manifest-taisetsuna.json?v=20261224aruimi'),
    fetch('data/manifest-shoudan.json?v=20261224aruimi'),
    fetch('data/manifest-demoarunda.json?v=20261224aruimi'),
    fetch('data/manifest-nanoni.json?v=20261225tsurete'),
    fetch('data/manifest-tsuretekichattansuka.json?v=20261225tsurete'),
    fetch('data/manifest-doushitemo.json?v=20261226later'),
    fetch('data/manifest-tsureteikette.json?v=20261226later'),
    fetch('data/manifest-urusakutena.json?v=20261226later'),
    fetch('data/manifest-asokossune.json?v=20261226later'),
    fetch('data/manifest-tsukuno.json?v=20261226later'),
    fetch('data/manifest-hayakattadesukane.json?v=20261226later'),
    fetch('data/manifest-iyaiya.json?v=20261226later'),
    fetch('data/manifest-kouiu.json?v=20261226later'),
    fetch('data/manifest-kotoni.json?v=20261226later'),
    fetch('data/manifest-hayasugirutte.json?v=20261226later'),
    fetch('data/manifest-kotowa.json?v=20261226later'),
    fetch('data/manifest-naizo.json?v=20261226later'),
    fetch('data/manifest-arewa.json?v=20261227three'),
    fetch('data/manifest-tashika.json?v=20261227three'),
    fetch('data/manifest-beigetsushojino.json?v=20261227three'),
    fetch('data/manifest-korewa.json?v=20261227three'),
    fetch('data/manifest-futabashojino.json?v=20261227three'),
    fetch('data/manifest-noharasan.json?v=20261227chunks'),
    fetch('data/manifest-janaidesuka.json?v=20261227chunks'),
    fetch('data/manifest-ohisashiburidesune.json?v=20261227three'),
    fetch('data/manifest-batsudasan.json?v=20261227three'),
    fetch('data/manifest-moshikashite.json?v=20261227three'),
    fetch('data/manifest-sochiramo.json?v=20261227three'),
    fetch('data/manifest-tareisanno.json?v=20261227three'),
    fetch('data/manifest-osasoide.json?v=20261227three'),
    fetch('data/manifest-masaka.json?v=20261227masaka'),
    fetch('data/manifest-raibaruno.json?v=20261227raibaruno'),
    fetch('data/manifest-made.json?v=20261227raibaruno'),
    fetch('data/manifest-yobareteitanante.json?v=20261227yobare'),
    fetch('data/manifest-touchan.json?v=20261227yobare'),
  ]);
  const groupsData = await groupsRes.json();
  const manifestsBySlug = {
    'goku-semai-roji': {
      1: await manifestRes.json(),
      2: await semaiManifestRes.json(),
      3: await rojinoManifestRes.json(),
      4: await okuniManifestRes.json(),
    },
    'chuushajou-kara-kekkou-hanaretemasune': {
      1: await chuushaManifestRes.json(),
      2: await kekkouManifestRes.json(),
      3: await hanareManifestRes.json(),
    },
    'iika-minna-kyouwa-tadano-bbq-janaizo': {
      1: await iikaManifestRes.json(),
      2: await minnaManifestRes.json(),
      3: await kyouwaManifestRes.json(),
      4: await tadanoManifestRes.json(),
      5: await bbqManifestRes.json(),
      6: await janaizoManifestRes.json(),
    },
    'aruimi-taisetsuna-shoudan-demoarunda': {
      1: await aruimiManifestRes.json(),
      2: await taisetsunaManifestRes.json(),
      3: await shoudanManifestRes.json(),
      4: await demoarundaManifestRes.json(),
    },
    'taisetsuna-shoudan-nanoni': {
      1: await nanoniManifestRes.json(),
      2: await tsureteManifestRes.json(),
    },
    'doushitemo-tsureteikette-urusakutena': {
      1: await doushitemoManifestRes.json(),
      2: await tsureteiketteManifestRes.json(),
      3: await urusakutenaManifestRes.json(),
    },
    'asokossune-chotto-tsukuno-hayakattadesukane': {
      1: await asokossuneManifestRes.json(),
      2: await tsukunoManifestRes.json(),
      3: await hayakattadesukaneManifestRes.json(),
    },
    'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo': {
      1: await iyaiyaManifestRes.json(),
      2: await kouiuManifestRes.json(),
      3: await kotoniManifestRes.json(),
      4: await hayasugirutteManifestRes.json(),
      5: await kotowaManifestRes.json(),
      6: await naizoManifestRes.json(),
    },
    'arewa-tashika-beigetsushojino': {
      1: await arewaManifestRes.json(),
      2: await tashikaManifestRes.json(),
      3: await beigetsushojinoManifestRes.json(),
    },
    'korewa-futabashojino-noharasan-janaidesuka': {
      1: await korewaManifestRes.json(),
      2: await futabashojinoManifestRes.json(),
      3: await noharasanManifestRes.json(),
      4: await janaidesukaManifestRes.json(),
    },
    'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide': {
      1: await ohisashiburidesuneManifestRes.json(),
      2: await batsudasanManifestRes.json(),
    },
    'moshikashite-sochiramo-tareisanno-osasoide': {
      3: await moshikashiteManifestRes.json(),
      4: await sochiramoManifestRes.json(),
      5: await tareisannoManifestRes.json(),
      6: await osasoideManifestRes.json(),
    },
    'masaka-raibaruno-made-yobareteitanante': {
      1: await masakaManifestRes.json(),
      2: await raibarunoManifestRes.json(),
      3: await madeManifestRes.json(),
      4: await yobareteitananteManifestRes.json(),
    },
    'touchan-oratachimo-hayaku-youishite-oniku-tabeyo': {
      1: await touchanManifestRes.json(),
    },
  };
  if (typeof Progress.reconcileEnteredT1 === 'function') {
    Progress.reconcileEnteredT1(groupsData);
  }
  const params = new URLSearchParams(location.search);
  const nowParam = params.get('now');
  const nowMs = nowParam ? new Date(nowParam).getTime() : Date.now();
  const groups = groupsData.groups || [];
  if (!groups.length) {
    list.innerHTML =
      '<p class="muted">測試題庫係空嘅。未有 Passage Group、chunk 或者句子。</p>';
    return;
  }

  const PRACTICE_CHUNK_IDS = [1, 2, 3, 4];

  function practiceChunkIds(group) {
    return (group.chunks || [])
      .map(function (chunk) { return chunk && chunk.id; })
      .filter(function (id) { return id != null && id !== ''; })
      .map(function (id) { return id | 0; })
      .filter(function (id) {
        const manifests = manifestsBySlug[group.slug] || {};
        return !!manifests[id];
      });
  }

  function quizzesForChunk(group, chunkId) {
    const manifests = manifestsBySlug[group.slug] || {};
    const source = manifests[chunkId | 0];
    if (!source) return [];
    return (source.quizzes || []).filter(function (q) {
      const sentenceOk =
        typeof Schedule.quizMatchesGroupSentence === 'function'
          ? Schedule.quizMatchesGroupSentence(q, group)
          : q.sentence === group.sentence;
      return sentenceOk && (q.chunk_id | 0) === (chunkId | 0);
    });
  }

  function followOnFor(group) {
    const pred = Schedule.PRACTICE_GROUP_PREDECESSOR && Schedule.PRACTICE_GROUP_PREDECESSOR[group.slug];
    if (!pred) return null;
    const prevGroup = groups.find(function (g) { return g && g.slug === pred.slug; });
    const manifests = manifestsBySlug[pred.slug] || {};
    const source = manifests[pred.chunkId | 0];
    const quizzes = source ? (source.quizzes || []).filter(function (q) {
      const sentenceOk =
        !prevGroup ||
        (typeof Schedule.quizMatchesGroupSentence === 'function'
          ? Schedule.quizMatchesGroupSentence(q, prevGroup)
          : q.sentence === prevGroup.sentence);
      return sentenceOk && (q.chunk_id | 0) === (pred.chunkId | 0);
    }) : [];
    return {
      quizzes: quizzes,
      state: typeof Progress.getPracticeSlot === 'function'
        ? Progress.getPracticeSlot(pred.slug, pred.chunkId)
        : null,
    };
  }

  function admittedIds(group) {
    const ids = practiceChunkIds(group);
    if (typeof Schedule.admittedPracticeChunkIds === 'function') {
      return Schedule.admittedPracticeChunkIds(
        ids,
        function (chunkId) { return quizzesForChunk(group, chunkId); },
        function (chunkId) {
          return typeof Progress.getPracticeSlot === 'function'
            ? Progress.getPracticeSlot(group.slug, chunkId)
            : null;
        },
        nowMs,
        followOnFor(group),
        group.slug
      );
    }
    return ids.length ? [ids[0]] : [];
  }


  function dueCountForChunk(group, chunkId) {
    const quizzes = quizzesForChunk(group, chunkId);
    const sequenced =
      typeof Schedule.fixedPracticeSequence === 'function'
        ? Schedule.fixedPracticeSequence(quizzes)
        : null;
    if (!sequenced) return 0;
    const gate =
      typeof Schedule.practiceSequenceGate === 'function'
        ? Schedule.practiceSequenceGate(
            quizzes,
            typeof Progress.getPracticeSlot === 'function'
              ? Progress.getPracticeSlot(group.slug, chunkId)
              : null,
            nowMs
          )
        : null;
    return gate ? gate.steps.length : sequenced.length;
  }

  function renderPassage() {
    list.innerHTML = '';
    groups.forEach(function (group) {
      const passage = group.title || group.sentence;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'group-card passage-entry';
      button.innerHTML =
        '<div class="group-card-title">' + escapeHtml(passage) + '</div>';
      button.addEventListener('click', function () { renderChunks(group); });
      list.appendChild(button);
    });
  }

  function renderChunks(group) {
    list.innerHTML = '';
    const chunksById = {};
    (group.chunks || []).forEach(function (chunk) {
      if (chunk && chunk.id != null) chunksById[chunk.id] = chunk;
    });
    admittedIds(group).forEach(function (chunkId) {
      const chunk = chunksById[chunkId];
      if (!chunk) return;
      const dueCount = dueCountForChunk(group, chunk.id);
      const a = document.createElement('a');
      a.className = 'group-card';
      a.href =
        'group.html?slug=' +
        encodeURIComponent(group.slug) +
        '&chunk=' +
        encodeURIComponent(String(chunk.id));
      const dueMark =
        dueCount > 0
          ? '<span class="group-due-mark" title="有到期題目" aria-label="有到期題目">✅</span>'
          : '';
      a.innerHTML =
        '<div class="group-card-title">' +
        escapeHtml(chunk.text || '') +
        dueMark +
        '</div>' +
        '<div class="group-card-meta">到期 ' +
        dueCount +
        ' 題</div>';
      list.appendChild(a);
    });
  }

  renderPassage();
  bindUnlockedRun();

  function currentUnlockedItems() {
    return window.UnlockedRun && typeof UnlockedRun.unlockedQuestions === 'function'
      ? UnlockedRun.unlockedQuestions(
          groups,
          manifestsBySlug,
          function (groupSlug, chunkId) {
            return typeof Progress.getPracticeSlot === 'function'
              ? Progress.getPracticeSlot(groupSlug, chunkId)
              : null;
          },
          nowMs
        )
      : [];
  }

  function unlockedRunButtonLabel(count) {
    const label = (window.UnlockedRun && UnlockedRun.LABEL) || '做而家解鎖嘅題';
    return label + ' · 到期 ' + (count | 0) + ' 題';
  }

  function bindUnlockedRun() {
    const btn = document.getElementById('unlocked-run-btn');
    const statusEl = document.getElementById('unlocked-run-status');
    if (!btn) return;
    btn.textContent = unlockedRunButtonLabel(currentUnlockedItems().length);
    btn.addEventListener('click', function () {
      const items = currentUnlockedItems();
      btn.textContent = unlockedRunButtonLabel(items.length);
      if (!items.length) {
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.textContent =
            (window.UnlockedRun && UnlockedRun.EMPTY_MESSAGE) || '而家冇解鎖嘅題。';
        }
        return;
      }
      if (statusEl) {
        statusEl.hidden = true;
        statusEl.textContent = '';
      }
      if (window.UnlockedRun && typeof UnlockedRun.saveSnapshot === 'function') {
        UnlockedRun.saveSnapshot(items, nowMs);
      }
      const nowQuery = params.get('now');
      const first =
        window.UnlockedRun && typeof UnlockedRun.pickRandomChunk === 'function'
          ? UnlockedRun.pickRandomChunk(items)
          : items[0];
      location.href = UnlockedRun.hrefFor(first, nowQuery);
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
})();

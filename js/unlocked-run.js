/**
 * Front-page shortcut run: currently unlocked practice questions only.
 * Uses the same chunk admission and T-slot gate as the group page.
 * Does not change waits, T1 unlock, or which chunks are admitted.
 * After the shortcut starts, the next chunk is chosen at random from
 * the chunks that are still eligible and unfinished for this run.
 */
(function (global) {
  const STORAGE_KEY = 'larrytesting-unlocked-run-v1';
  const LABEL = '做而家解鎖嘅題';
  const EMPTY_MESSAGE = '而家冇解鎖嘅題。';

  const MANIFEST_URLS = {
    'goku-semai-roji': {
      1: 'data/manifest.json?v=20261223v2',
      2: 'data/manifest-semai.json?v=20261223v2',
      3: 'data/manifest-rojino.json?v=20261223v2',
      4: 'data/manifest-okuni.json?v=20261223v2',
    },
    'chuushajou-kara-kekkou-hanaretemasune': {
      1: 'data/manifest-chuushajou.json?v=20261223chuusha',
      2: 'data/manifest-kekkou.json?v=20261223chuusha',
      3: 'data/manifest-hanaretemasune.json?v=20261223chuusha',
    },
    'iika-minna-kyouwa-tadano-bbq-janaizo': {
      1: 'data/manifest-iika.json?v=20261224bbq',
      2: 'data/manifest-minna.json?v=20261224bbq',
      3: 'data/manifest-kyouwa.json?v=20261224bbq',
      4: 'data/manifest-tadano.json?v=20261224bbq',
      5: 'data/manifest-bbq.json?v=20261224bbq',
      6: 'data/manifest-janaizo.json?v=20261224bbq',
    },
    'aruimi-taisetsuna-shoudan-demoarunda': {
      1: 'data/manifest-aruimi.json?v=20261224aruimi',
      2: 'data/manifest-taisetsuna.json?v=20261224aruimi',
      3: 'data/manifest-shoudan.json?v=20261224aruimi',
      4: 'data/manifest-demoarunda.json?v=20261224aruimi',
    },
    'taisetsuna-shoudan-nanoni': {
      1: 'data/manifest-nanoni.json?v=20261225tsurete',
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

  function scheduleApi() {
    if (global.Schedule) return global.Schedule;
    if (typeof require === 'function') return require('./schedule.js');
    return null;
  }

  function practiceChunkIds(group, manifestsByChunk) {
    const manifests = manifestsByChunk || {};
    return (group && group.chunks ? group.chunks : [])
      .map(function (chunk) { return chunk && chunk.id; })
      .filter(function (id) { return id != null && id !== ''; })
      .map(function (id) { return id | 0; })
      .filter(function (id) { return !!manifests[id]; });
  }

  function quizzesForChunk(group, manifestsByChunk, chunkId) {
    const source = manifestsByChunk && manifestsByChunk[chunkId | 0];
    if (!source) return [];
    const Schedule = scheduleApi();
    return (source.quizzes || []).filter(function (q) {
      const sentenceOk =
        Schedule && typeof Schedule.quizMatchesGroupSentence === 'function'
          ? Schedule.quizMatchesGroupSentence(q, group)
          : q && group && q.sentence === group.sentence;
      return q && sentenceOk && (q.chunk_id | 0) === (chunkId | 0);
    });
  }

  function itemKey(item) {
    return [item.slug, item.chunkId | 0, item.sequence | 0].join(':');
  }

  /**
   * Questions unlocked right now:
   * groups.json order, then admitted chunks, then the current T-slot steps.
   * Locked chunks and waiting T slots are left out.
   * Chunk visit order for the shortcut is chosen separately, at random.
   */
  function unlockedQuestions(groups, manifestsBySlug, getSlotState, nowMs) {
    const Schedule = scheduleApi();
    const now = nowMs == null ? Date.now() : nowMs;
    const out = [];
    (groups || []).forEach(function (group) {
      if (!group || !group.slug) return;
      const manifests = (manifestsBySlug && manifestsBySlug[group.slug]) || {};
      const ids = practiceChunkIds(group, manifests);
      const admitted =
        Schedule && typeof Schedule.admittedPracticeChunkIds === 'function'
          ? Schedule.admittedPracticeChunkIds(
              ids,
              function (chunkId) { return quizzesForChunk(group, manifests, chunkId); },
              function (chunkId) {
                return typeof getSlotState === 'function' ? getSlotState(group.slug, chunkId) : null;
              },
              now,
              (function () {
                const pred = Schedule && Schedule.PRACTICE_GROUP_PREDECESSOR && Schedule.PRACTICE_GROUP_PREDECESSOR[group.slug];
                if (!pred) return null;
                const prevGroup = (groups || []).find(function (g) { return g && g.slug === pred.slug; });
                const prevManifests = (manifestsBySlug && manifestsBySlug[pred.slug]) || {};
                return {
                  quizzes: quizzesForChunk(prevGroup || { sentence: null }, prevManifests, pred.chunkId),
                  state: typeof getSlotState === 'function' ? getSlotState(pred.slug, pred.chunkId) : null,
                };
              })(),
              group.slug
            )
          : ids.length
            ? [ids[0]]
            : [];
      admitted.forEach(function (chunkId) {
        const quizzes = quizzesForChunk(group, manifests, chunkId);
        const slotState = typeof getSlotState === 'function' ? getSlotState(group.slug, chunkId) : null;
        const gate =
          Schedule && typeof Schedule.practiceSequenceGate === 'function'
            ? Schedule.practiceSequenceGate(quizzes, slotState, now)
            : null;
        const steps = gate && Array.isArray(gate.steps) ? gate.steps : [];
        steps.forEach(function (meta) {
          if (!meta) return;
          out.push({
            slug: group.slug,
            chunkId: chunkId | 0,
            sequence: meta.sequence | 0,
            quiz_id: meta.quiz_id || '',
            q_number: meta.q_number || '',
            schedule_slot: meta.schedule_slot || '',
            file: meta.file || '',
          });
        });
      });
    });
    return out;
  }

  function storage() {
    try {
      return global.sessionStorage;
    } catch (err) {
      return null;
    }
  }

  function saveSnapshot(items, nowMs) {
    const store = storage();
    const payload = {
      startedAt: new Date(nowMs == null ? Date.now() : nowMs).toISOString(),
      items: Array.isArray(items) ? items.slice() : [],
    };
    if (store) store.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload;
  }

  function readSnapshot() {
    const store = storage();
    if (!store) return null;
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.items)) return null;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  function clearSnapshot() {
    const store = storage();
    if (store) store.removeItem(STORAGE_KEY);
  }

  function completedSet(slotState) {
    const done = Object.create(null);
    const list = slotState && Array.isArray(slotState.completedSequences) ? slotState.completedSequences : [];
    for (let i = 0; i < list.length; i++) done[list[i] | 0] = true;
    return done;
  }

  function remainingItems(snapshot, getSlotState) {
    const items = snapshot && Array.isArray(snapshot.items) ? snapshot.items : [];
    return items.filter(function (item) {
      if (!item || !item.slug) return false;
      const slotState = typeof getSlotState === 'function' ? getSlotState(item.slug, item.chunkId) : null;
      return !completedSet(slotState)[item.sequence | 0];
    });
  }

  function sequencesForChunk(items, slug, chunkId) {
    const set = Object.create(null);
    (items || []).forEach(function (item) {
      if (item && item.slug === slug && (item.chunkId | 0) === (chunkId | 0)) {
        set[item.sequence | 0] = true;
      }
    });
    return set;
  }

  function chunkKey(slug, chunkId) {
    return String(slug || '') + ':' + (chunkId | 0);
  }

  /**
   * Unique chunks that still have unfinished eligible questions.
   * Pool membership comes from unlockedQuestions / remainingItems:
   * admitted chunks with a current due T, not every unfinished locked chunk.
   */
  function eligibleUnfinishedChunks(items) {
    const seen = Object.create(null);
    const out = [];
    (items || []).forEach(function (item) {
      if (!item || !item.slug) return;
      const key = chunkKey(item.slug, item.chunkId);
      if (seen[key]) return;
      seen[key] = true;
      out.push({ slug: item.slug, chunkId: item.chunkId | 0 });
    });
    return out;
  }

  function randomIndex(length, randomFn) {
    const n = length | 0;
    if (n <= 0) return -1;
    const rnd = typeof randomFn === 'function' ? randomFn : Math.random;
    let x = Number(rnd());
    if (!(x >= 0 && x < 1)) x = 0;
    return Math.floor(x * n);
  }

  function pickRandomChunk(items, randomFn) {
    const chunks = eligibleUnfinishedChunks(items);
    const index = randomIndex(chunks.length, randomFn);
    return index < 0 ? null : chunks[index];
  }

  /**
   * After one chunk's snapshotted steps finish, pick the next chunk at
   * random from whatever eligible unfinished chunks remain. The current
   * chunk is left out so the run stays one chunk at a time.
   */
  function nextChunkTarget(items, slug, chunkId, randomFn) {
    const remaining = (items || []).filter(function (item) {
      return item && !(item.slug === slug && (item.chunkId | 0) === (chunkId | 0));
    });
    return pickRandomChunk(remaining, randomFn);
  }

  function hrefFor(target, nowParam) {
    if (!target || !target.slug) return 'index.html';
    let href =
      'group.html?slug=' +
      encodeURIComponent(target.slug) +
      '&chunk=' +
      encodeURIComponent(String(target.chunkId | 0)) +
      '&run=unlocked';
    if (nowParam) href += '&now=' + encodeURIComponent(nowParam);
    return href;
  }

  async function fetchJson(url) {
    const res = await fetch(url);
    return res.json();
  }

  async function loadManifestsBySlug() {
    const slugs = Object.keys(MANIFEST_URLS);
    const out = {};
    for (let s = 0; s < slugs.length; s++) {
      const slug = slugs[s];
      const byChunk = MANIFEST_URLS[slug];
      const chunkIds = Object.keys(byChunk);
      out[slug] = {};
      const loaded = await Promise.all(chunkIds.map(function (id) { return fetchJson(byChunk[id]); }));
      for (let i = 0; i < chunkIds.length; i++) {
        out[slug][chunkIds[i] | 0] = loaded[i];
      }
    }
    return out;
  }

  const api = {
    STORAGE_KEY,
    LABEL,
    EMPTY_MESSAGE,
    MANIFEST_URLS,
    practiceChunkIds,
    quizzesForChunk,
    unlockedQuestions,
    saveSnapshot,
    readSnapshot,
    clearSnapshot,
    remainingItems,
    sequencesForChunk,
    eligibleUnfinishedChunks,
    pickRandomChunk,
    nextChunkTarget,
    hrefFor,
    loadManifestsBySlug,
    itemKey,
  };
  global.UnlockedRun = api;
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);

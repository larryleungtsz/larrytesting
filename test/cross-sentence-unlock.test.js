/**
 * Cross-sentence unlock: the next sentence's first practice chunk opens
 * 1 hour after the previous sentence's first practice chunk finished T1.
 * It does not wait for that previous sentence's last chunk.
 * Inside one sentence, the next chunk still waits 6 hours after T1.
 *   node test/cross-sentence-unlock.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const Schedule = require(path.join(root, 'js/schedule.js'));
const UnlockedRun = require(path.join(root, 'js/unlocked-run.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function loadJson(rel) {
  return JSON.parse(read(rel));
}

function manifestPath(url) {
  return String(url || '').split('?')[0];
}

function loadManifestsBySlug() {
  const out = {};
  Object.keys(UnlockedRun.MANIFEST_URLS).forEach(function (slug) {
    out[slug] = {};
    const byChunk = UnlockedRun.MANIFEST_URLS[slug];
    Object.keys(byChunk).forEach(function (chunkId) {
      out[slug][chunkId | 0] = loadJson(manifestPath(byChunk[chunkId]));
    });
  });
  return out;
}

function finishT1(manifest, finishedAt) {
  const t1 = (manifest.quizzes || []).filter(function (row) {
    return row && row.schedule_slot === 'T1';
  });
  return {
    completedSequences: t1.map(function (row) { return row.sequence | 0; }),
    t1FinishedAt: finishedAt,
  };
}

function slotStore(map) {
  return function (slug, chunkId) {
    const key = slug + ':' + (chunkId | 0);
    return map[key] || { completedSequences: [] };
  };
}

function followOnFor(group, groups, manifestsBySlug, getSlotState) {
  const pred = Schedule.PRACTICE_GROUP_PREDECESSOR && Schedule.PRACTICE_GROUP_PREDECESSOR[group.slug];
  if (!pred) return null;
  const prevGroup = groups.find(function (g) { return g && g.slug === pred.slug; });
  return {
    quizzes: UnlockedRun.quizzesForChunk(prevGroup, manifestsBySlug[pred.slug], pred.chunkId),
    state: typeof getSlotState === 'function' ? getSlotState(pred.slug, pred.chunkId) : null,
  };
}

function admittedFor(group, groups, manifestsBySlug, getSlotState, nowMs) {
  const ids = UnlockedRun.practiceChunkIds(group, manifestsBySlug[group.slug]);
  return Schedule.admittedPracticeChunkIds(
    ids,
    function (chunkId) {
      return UnlockedRun.quizzesForChunk(group, manifestsBySlug[group.slug], chunkId);
    },
    function (chunkId) {
      return typeof getSlotState === 'function' ? getSlotState(group.slug, chunkId) : null;
    },
    nowMs,
    followOnFor(group, groups, manifestsBySlug, getSlotState)
  );
}

const groups = loadJson('data/groups.json').groups;
const manifestsBySlug = loadManifestsBySlug();
const groupsBySlug = {};
groups.forEach(function (group) {
  groupsBySlug[group.slug] = group;
});

assert.strictEqual(Schedule.PRACTICE_T1_T2_WAIT_MS, 6 * 3600 * 1000);
assert.strictEqual(Schedule.PRACTICE_CROSS_SENTENCE_WAIT_MS, 1 * 3600 * 1000);
assert.deepStrictEqual(Schedule.PRACTICE_GROUP_PREDECESSOR, {
  'taisetsuna-shoudan-nanoni': {
    slug: 'aruimi-taisetsuna-shoudan-demoarunda',
    chunkId: 1,
  },
  'doushitemo-tsureteikette-urusakutena': {
    slug: 'taisetsuna-shoudan-nanoni',
    chunkId: 1,
  },
  'asokossune-chotto-tsukuno-hayakattadesukane': {
    slug: 'doushitemo-tsureteikette-urusakutena',
    chunkId: 1,
  },
  'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo': {
    slug: 'asokossune-chotto-tsukuno-hayakattadesukane',
    chunkId: 1,
  },
  'arewa-tashika-beigetsushojino': {
    slug: 'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo',
    chunkId: 1,
  },
  'korewa-futabashojino-noharasan-janaidesuka': {
    slug: 'arewa-tashika-beigetsushojino',
    chunkId: 1,
  },
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide': {
    slug: 'korewa-futabashojino-noharasan-janaidesuka',
    chunkId: 1,
  },
  'moshikashite-sochiramo-tareisanno-osasoide': {
    slug: 'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide',
    chunkId: 1,
  },
  'masaka-raibaruno-made-yobareteitanante': {
    slug: 'moshikashite-sochiramo-tareisanno-osasoide',
    chunkId: 3,
  },
  'touchan-oratachimo-hayaku-youishite-oniku-tabeyo': {
    slug: 'masaka-raibaruno-made-yobareteitanante',
    chunkId: 1,
  },
});
assert.ok(!Schedule.PRACTICE_GROUP_PREDECESSOR['chuushajou-kara-kekkou-hanaretemasune']);
assert.ok(!Schedule.PRACTICE_GROUP_PREDECESSOR['iika-minna-kyouwa-tadano-bbq-janaizo']);
assert.ok(!Schedule.PRACTICE_GROUP_PREDECESSOR['aruimi-taisetsuna-shoudan-demoarunda']);
assert.ok(!Schedule.PRACTICE_GROUP_PREDECESSOR['goku-semai-roji']);

assert.strictEqual(groupsBySlug['aruimi-taisetsuna-shoudan-demoarunda'].chunks[0].text, 'ある意味');
assert.strictEqual(groupsBySlug['taisetsuna-shoudan-nanoni'].chunks[0].text, 'なのに');
assert.strictEqual(groupsBySlug['doushitemo-tsureteikette-urusakutena'].chunks[0].text, 'どうしても');
assert.strictEqual(groupsBySlug['asokossune-chotto-tsukuno-hayakattadesukane'].chunks[0].text, 'あそこっすね');
assert.ok(
  groupsBySlug['asokossune-chotto-tsukuno-hayakattadesukane'].chunks.every(function (chunk) {
    return chunk.text !== 'ちょっと';
  })
);
assert.strictEqual(groupsBySlug['iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo'].chunks[0].text, 'いやいや');
assert.strictEqual(groupsBySlug['arewa-tashika-beigetsushojino'].chunks[0].text, 'あれは');
assert.strictEqual(groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'].chunks[0].text, 'これは');
assert.deepStrictEqual(
  groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'].chunks.map(function (chunk) { return chunk.text; }),
  ['これは', '双葉商事の', '野原さん', 'じゃないですか?']
);
assert.strictEqual(
  groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'].chunks[0].text,
  'お久しぶりですね'
);
assert.deepStrictEqual(
  groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'].chunks.map(function (chunk) { return chunk.text; }),
  ['お久しぶりですね', '場津田さん']
);
assert.strictEqual(
  groupsBySlug['moshikashite-sochiramo-tareisanno-osasoide'].chunks[0].text,
  'もしかして'
);
assert.deepStrictEqual(
  groupsBySlug['moshikashite-sochiramo-tareisanno-osasoide'].chunks.map(function (chunk) { return chunk.text; }),
  ['もしかして', 'そちらも', '多礼賀さんの', 'お誘いで']
);
assert.strictEqual(
  groupsBySlug['masaka-raibaruno-made-yobareteitanante'].chunks[0].text,
  'まさか'
);
assert.deepStrictEqual(
  groupsBySlug['masaka-raibaruno-made-yobareteitanante'].chunks.map(function (chunk) { return chunk.text; }),
  ['まさか', 'ライバルの', 'まで', '呼ばれていたなんて']
);
assert.ok(
  groupsBySlug['masaka-raibaruno-made-yobareteitanante'].chunks.every(function (chunk) {
    return chunk.text !== '米月商事';
  })
);
assert.strictEqual(
  groupsBySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'].chunks[0].text,
  '父ちゃん'
);
assert.deepStrictEqual(
  groupsBySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'].chunks.map(function (chunk) { return chunk.text; }),
  ['父ちゃん']
);

const homepage = read('index.html');
assert.ok(homepage.indexOf('要等ある意味做完 T1，再等 1 小時之後，先加入なのに') !== -1);
assert.ok(homepage.indexOf('なのに做完 T1，再等 6 小時之後，先加入連れてきちゃったんすか') !== -1);
assert.ok(homepage.indexOf('なのに做完 T1，再等 1 小時之後，先加入どうしても') !== -1);
assert.ok(homepage.indexOf('どうしても做完 T1，再等 1 小時之後，先加入あそこっすね') !== -1);
assert.ok(homepage.indexOf('あそこっすね做完 T1，再等 1 小時之後，先加入いやいや') !== -1);
assert.ok(homepage.indexOf('いやいや做完 T1，再等 1 小時之後，先加入あれは') !== -1);
assert.ok(homepage.indexOf('あれは做完 T1，再等 1 小時之後，先加入これは') !== -1);
assert.ok(homepage.indexOf('これは做完 T1，再等 1 小時之後，先加入お久しぶりですね') !== -1);
assert.ok(homepage.indexOf('お久しぶりですね做完 T1，再等 6 小時之後，先加入場津田さん') !== -1);
assert.ok(homepage.indexOf('お久しぶりですね做完 T1，再等 1 小時之後，先加入もしかして') !== -1);
assert.ok(homepage.indexOf('もしかして做完 T1，再等 6 小時之後，先加入そちらも') !== -1);
assert.ok(homepage.indexOf('そちらも做完 T1，再等 6 小時之後，先加入多礼賀さんの') !== -1);
assert.ok(homepage.indexOf('多礼賀さんの做完 T1，再等 6 小時之後，先加入お誘いで') !== -1);
assert.ok(homepage.indexOf('もしかして做完 T1，再等 1 小時之後，先加入まさか') !== -1);
assert.ok(homepage.indexOf('お久しぶりですね做完 T1，再等 1 小時之後，先加入まさか') === -1);
assert.ok(homepage.indexOf('まさか ライバルの まで 呼ばれていたなんて開始只得まさか') !== -1);
assert.ok(homepage.indexOf('まさか做完 T1，再等 6 小時之後，先加入ライバルの') !== -1);
assert.ok(homepage.indexOf('ライバルの做完 T1，再等 6 小時之後，先加入まで') !== -1);
assert.ok(homepage.indexOf('まで做完 T1，再等 6 小時之後，先加入呼ばれていたなんて') !== -1);
assert.ok(homepage.indexOf('まさか做完 T1，再等 1 小時之後，先加入父ちゃん') !== -1);
assert.ok(homepage.indexOf('父ちゃん オラたちも 早く 用意して お肉 食べよ開始只得父ちゃん') !== -1);
assert.ok(homepage.indexOf('お久しぶりですね 場津田さん開始只得お久しぶりですね') !== -1);
assert.ok(homepage.indexOf('もしかして そちらも 多礼賀さんの お誘いで開始只得もしかして') !== -1);
assert.ok(homepage.indexOf('双葉商事の做完 T1，再等 6 小時之後，先加入野原さん') !== -1);
assert.ok(homepage.indexOf('野原さん做完 T1，再等 6 小時之後，先加入じゃないですか?') !== -1);
assert.ok(homepage.indexOf('野原さん未有材料，じゃないですか?未加入') === -1);
assert.ok(homepage.indexOf('同一個 chunk 做完 T1，再等 6 小時之後，先加入下一個 chunk') !== -1);
assert.ok(homepage.indexOf('要等でもあるんだ做完 T1，再等 6 小時之後，先加入なのに') === -1);
assert.ok(homepage.indexOf('連れてきちゃったんすか做完 T1，再等 6 小時之後，先加入どうしても') === -1);
assert.ok(homepage.indexOf('うるさくてな做完 T1，再等 6 小時之後，先加入あそこっすね') === -1);
assert.ok(homepage.indexOf('早かったですかね做完 T1，再等 6 小時之後，先加入いやいや') === -1);
assert.ok(homepage.indexOf('js/schedule.js?v=20261227yobare') !== -1);
assert.ok(read('group.html').indexOf('js/schedule.js?v=20261227yobare') !== -1);
assert.ok(read('group.html').indexOf('js/group.js?v=20261227yobare') !== -1);
assert.ok(read('js/group.js').indexOf("chunkId: 1") !== -1);
assert.ok(read('js/group.js').indexOf("url: 'data/manifest-aruimi.json?v=20261224aruimi'") !== -1);
assert.ok(read('js/group.js').indexOf("url: 'data/manifest-nanoni.json?v=20261225nanoni'") !== -1);
assert.ok(read('js/group.js').indexOf("url: 'data/manifest-doushitemo.json?v=20261226later'") !== -1);
assert.ok(read('js/group.js').indexOf("url: 'data/manifest-asokossune.json?v=20261226later'") !== -1);
assert.ok(read('js/progress.js').indexOf("website-manager-progress-v2-test") !== -1);

const t1FinishedAt = '2026-12-27T00:00:00.000Z';
const justFinishedAt = Date.parse(t1FinishedAt);
const almostHour = justFinishedAt + Schedule.PRACTICE_CROSS_SENTENCE_WAIT_MS - 1;
const hourReadyAt = justFinishedAt + Schedule.PRACTICE_CROSS_SENTENCE_WAIT_MS;
const almostSixHours = justFinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
const sixHoursReadyAt = justFinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
const emptyGet = slotStore({});

const laterSlugs = [
  'taisetsuna-shoudan-nanoni',
  'doushitemo-tsureteikette-urusakutena',
  'asokossune-chotto-tsukuno-hayakattadesukane',
  'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo',
  'arewa-tashika-beigetsushojino',
  'korewa-futabashojino-noharasan-janaidesuka',
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide',
  'moshikashite-sochiramo-tareisanno-osasoide',
  'masaka-raibaruno-made-yobareteitanante',
  'touchan-oratachimo-hayaku-youishite-oniku-tabeyo',
];
const independentSlugs = [
  'goku-semai-roji',
  'chuushajou-kara-kekkou-hanaretemasune',
  'iika-minna-kyouwa-tadano-bbq-janaizo',
  'aruimi-taisetsuna-shoudan-demoarunda',
];

independentSlugs.forEach(function (slug) {
  assert.deepStrictEqual(
    admittedFor(groupsBySlug[slug], groups, manifestsBySlug, emptyGet, justFinishedAt),
    [1],
    slug + ' starts with its own first practice chunk'
  );
});
laterSlugs.forEach(function (slug) {
  assert.deepStrictEqual(
    admittedFor(groupsBySlug[slug], groups, manifestsBySlug, emptyGet, justFinishedAt),
    [],
    slug + ' stays locked with no saved progress'
  );
});

const afterFirstT1 = {
  'aruimi-taisetsuna-shoudan-demoarunda:1': finishT1(
    manifestsBySlug['aruimi-taisetsuna-shoudan-demoarunda'][1],
    t1FinishedAt
  ),
};
const afterFirstGet = slotStore(afterFirstT1);

assert.strictEqual(
  Schedule.practiceT1Finished(
    manifestsBySlug['aruimi-taisetsuna-shoudan-demoarunda'][1].quizzes,
    afterFirstT1['aruimi-taisetsuna-shoudan-demoarunda:1']
  ),
  true
);
assert.strictEqual(
  Schedule.practiceChunkAllowsNextSentence(
    manifestsBySlug['aruimi-taisetsuna-shoudan-demoarunda'][1].quizzes,
    afterFirstT1['aruimi-taisetsuna-shoudan-demoarunda:1'],
    almostHour
  ),
  false
);
assert.strictEqual(
  Schedule.practiceChunkAllowsNextSentence(
    manifestsBySlug['aruimi-taisetsuna-shoudan-demoarunda'][1].quizzes,
    afterFirstT1['aruimi-taisetsuna-shoudan-demoarunda:1'],
    hourReadyAt
  ),
  true
);
assert.strictEqual(
  Schedule.practiceChunkAllowsNext(
    manifestsBySlug['aruimi-taisetsuna-shoudan-demoarunda'][1].quizzes,
    afterFirstT1['aruimi-taisetsuna-shoudan-demoarunda:1'],
    hourReadyAt
  ),
  false,
  'within a sentence the next chunk still waits 6 hours after T1'
);

assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['taisetsuna-shoudan-nanoni'],
    groups,
    manifestsBySlug,
    afterFirstGet,
    almostHour
  ),
  []
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['taisetsuna-shoudan-nanoni'],
    groups,
    manifestsBySlug,
    afterFirstGet,
    hourReadyAt
  ),
  [1],
  'なのに unlocks 1 hour after ある意味 finished T1, without でもあるんだ'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['aruimi-taisetsuna-shoudan-demoarunda'],
    groups,
    manifestsBySlug,
    afterFirstGet,
    hourReadyAt
  ),
  [1],
  '大切な still waits 6 hours after ある意味 T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['aruimi-taisetsuna-shoudan-demoarunda'],
    groups,
    manifestsBySlug,
    afterFirstGet,
    almostSixHours
  ),
  [1]
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['aruimi-taisetsuna-shoudan-demoarunda'],
    groups,
    manifestsBySlug,
    afterFirstGet,
    sixHoursReadyAt
  ),
  [1, 2]
);

const lastChunkOnly = {
  'aruimi-taisetsuna-shoudan-demoarunda:4': finishT1(
    manifestsBySlug['aruimi-taisetsuna-shoudan-demoarunda'][4],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['taisetsuna-shoudan-nanoni'],
    groups,
    manifestsBySlug,
    slotStore(lastChunkOnly),
    sixHoursReadyAt
  ),
  [],
  'finishing でもあるんだ T1 does not unlock なのに'
);

const afterNanoniT1 = {
  'taisetsuna-shoudan-nanoni:1': finishT1(
    manifestsBySlug['taisetsuna-shoudan-nanoni'][1],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['doushitemo-tsureteikette-urusakutena'],
    groups,
    manifestsBySlug,
    slotStore(afterNanoniT1),
    hourReadyAt
  ),
  [1],
  'どうしても unlocks 1 hour after なのに finished T1, without 連れてきちゃったんすか'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['taisetsuna-shoudan-nanoni'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterFirstT1, afterNanoniT1)),
    hourReadyAt
  ),
  [1],
  '連れてきちゃったんすか still waits 6 hours after なのに T1'
);

const afterDoushitemoT1 = {
  'doushitemo-tsureteikette-urusakutena:1': finishT1(
    manifestsBySlug['doushitemo-tsureteikette-urusakutena'][1],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['asokossune-chotto-tsukuno-hayakattadesukane'],
    groups,
    manifestsBySlug,
    slotStore(afterDoushitemoT1),
    hourReadyAt
  ),
  [1],
  'あそこっすね unlocks 1 hour after どうしても finished T1, without うるさくてな'
);

const afterAsokoT1 = {
  'asokossune-chotto-tsukuno-hayakattadesukane:1': finishT1(
    manifestsBySlug['asokossune-chotto-tsukuno-hayakattadesukane'][1],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo'],
    groups,
    manifestsBySlug,
    slotStore(afterAsokoT1),
    hourReadyAt
  ),
  [1],
  'いやいや unlocks 1 hour after あそこっすね finished T1, without 早かったですかね'
);

const lastNanoniOnly = {
  'taisetsuna-shoudan-nanoni:2': finishT1(
    manifestsBySlug['taisetsuna-shoudan-nanoni'][2],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['doushitemo-tsureteikette-urusakutena'],
    groups,
    manifestsBySlug,
    slotStore(lastNanoniOnly),
    sixHoursReadyAt
  ),
  [],
  'finishing 連れてきちゃったんすか T1 does not unlock どうしても'
);

const afterIyaiyaT1 = {
  'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo:1': finishT1(
    manifestsBySlug['iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo'][1],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['arewa-tashika-beigetsushojino'],
    groups,
    manifestsBySlug,
    slotStore(afterIyaiyaT1),
    almostHour
  ),
  []
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['arewa-tashika-beigetsushojino'],
    groups,
    manifestsBySlug,
    slotStore(afterIyaiyaT1),
    hourReadyAt
  ),
  [1],
  'あれは unlocks 1 hour after いやいや finished T1, without ないぞ'
);

const afterArewaT1 = {
  'arewa-tashika-beigetsushojino:1': finishT1(
    manifestsBySlug['arewa-tashika-beigetsushojino'][1],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'],
    groups,
    manifestsBySlug,
    slotStore(afterArewaT1),
    hourReadyAt
  ),
  [1],
  'これは unlocks 1 hour after あれは finished T1, without 米月商事の'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['arewa-tashika-beigetsushojino'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterIyaiyaT1, afterArewaT1)),
    hourReadyAt
  ),
  [1],
  '確か still waits 6 hours after あれは T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['arewa-tashika-beigetsushojino'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterIyaiyaT1, afterArewaT1)),
    sixHoursReadyAt
  ),
  [1, 2]
);

const afterKorewaT1 = {
  'korewa-futabashojino-noharasan-janaidesuka:1': finishT1(
    manifestsBySlug['korewa-futabashojino-noharasan-janaidesuka'][1],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(afterKorewaT1),
    hourReadyAt
  ),
  [1],
  'お久しぶりですね unlocks 1 hour after これは finished T1, without 野原さん'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterArewaT1, afterKorewaT1)),
    sixHoursReadyAt
  ),
  [1, 2],
  '双葉商事の can join after これは T1 plus 6 hours'
);

const futabaT1FinishedAt = new Date(sixHoursReadyAt).toISOString();
const afterFutabaT1 = {
  'korewa-futabashojino-noharasan-janaidesuka:1': finishT1(
    manifestsBySlug['korewa-futabashojino-noharasan-janaidesuka'][1],
    t1FinishedAt
  ),
  'korewa-futabashojino-noharasan-janaidesuka:2': finishT1(
    manifestsBySlug['korewa-futabashojino-noharasan-janaidesuka'][2],
    futabaT1FinishedAt
  ),
};
const almostAfterFutaba = sixHoursReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
const noharaReadyAt = sixHoursReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterArewaT1, afterFutabaT1)),
    almostAfterFutaba
  ),
  [1, 2],
  '野原さん still waits 6 hours after 双葉商事の T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterArewaT1, afterFutabaT1)),
    noharaReadyAt
  ),
  [1, 2, 3],
  '野原さん joins after 双葉商事の T1 plus 6 hours; じゃないですか? does not unlock from 双葉商事の'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterArewaT1, afterFutabaT1)),
    hourReadyAt
  ),
  [1],
  'お久しぶりですね still unlocks from これは, not from 野原さん or じゃないですか?'
);

const noharaT1FinishedAt = new Date(noharaReadyAt).toISOString();
const afterNoharaT1 = {
  'korewa-futabashojino-noharasan-janaidesuka:1': finishT1(
    manifestsBySlug['korewa-futabashojino-noharasan-janaidesuka'][1],
    t1FinishedAt
  ),
  'korewa-futabashojino-noharasan-janaidesuka:2': finishT1(
    manifestsBySlug['korewa-futabashojino-noharasan-janaidesuka'][2],
    futabaT1FinishedAt
  ),
  'korewa-futabashojino-noharasan-janaidesuka:3': finishT1(
    manifestsBySlug['korewa-futabashojino-noharasan-janaidesuka'][3],
    noharaT1FinishedAt
  ),
};
const almostAfterNohara = noharaReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
const janaidesukaReadyAt = noharaReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterArewaT1, afterNoharaT1)),
    almostAfterNohara
  ),
  [1, 2, 3],
  'じゃないですか? still waits 6 hours after 野原さん T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['korewa-futabashojino-noharasan-janaidesuka'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterArewaT1, afterNoharaT1)),
    janaidesukaReadyAt
  ),
  [1, 2, 3, 4],
  'じゃないですか? joins after 野原さん T1 plus 6 hours'
);

const futabaOnlyT1 = {
  'korewa-futabashojino-noharasan-janaidesuka:2': finishT1(
    manifestsBySlug['korewa-futabashojino-noharasan-janaidesuka'][2],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(futabaOnlyT1),
    sixHoursReadyAt
  ),
  [],
  'finishing 双葉商事の T1 does not unlock お久しぶりですね'
);

const lastIyaiyaOnly = {
  'iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo:6': finishT1(
    manifestsBySlug['iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo'][6],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['arewa-tashika-beigetsushojino'],
    groups,
    manifestsBySlug,
    slotStore(lastIyaiyaOnly),
    sixHoursReadyAt
  ),
  [],
  'finishing ないぞ T1 does not unlock あれは'
);

const afterOhisashiT1 = {
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide:1': finishT1(
    manifestsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'][1],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(afterOhisashiT1),
    almostHour
  ),
  []
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(afterOhisashiT1),
    hourReadyAt
  ),
  [3],
  'もしかして unlocks 1 hour after お久しぶりですね finished T1, without 場津田さん'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterOhisashiT1),
    hourReadyAt
  ),
  [],
  'まさか no longer follows お久しぶりですね'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterKorewaT1, afterOhisashiT1)),
    hourReadyAt
  ),
  [1],
  '場津田さん still waits 6 hours after お久しぶりですね T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(Object.assign({}, afterKorewaT1, afterOhisashiT1)),
    sixHoursReadyAt
  ),
  [1, 2],
  '場津田さん joins after お久しぶりですね T1 plus 6 hours'
);

const afterMoshikashiteT1 = {
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide:1': finishT1(
    manifestsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'][1],
    t1FinishedAt
  ),
  'moshikashite-sochiramo-tareisanno-osasoide:3': finishT1(
    manifestsBySlug['moshikashite-sochiramo-tareisanno-osasoide'][3],
    new Date(hourReadyAt).toISOString()
  ),
};
const moshikashiteT1FinishedAt = hourReadyAt;
const almostAfterMoshikashiteHour = moshikashiteT1FinishedAt + Schedule.PRACTICE_CROSS_SENTENCE_WAIT_MS - 1;
const masakaReadyAt = moshikashiteT1FinishedAt + Schedule.PRACTICE_CROSS_SENTENCE_WAIT_MS;
const almostAfterMoshikashiteSix = moshikashiteT1FinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
const sochiramoReadyAt = moshikashiteT1FinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterMoshikashiteT1),
    almostAfterMoshikashiteHour
  ),
  []
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterMoshikashiteT1),
    masakaReadyAt
  ),
  [1],
  'まさか unlocks 1 hour after もしかして finished T1, without お誘いで'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(afterMoshikashiteT1),
    almostAfterMoshikashiteSix
  ),
  [3],
  'そちらも still waits 6 hours after もしかして T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(afterMoshikashiteT1),
    sochiramoReadyAt
  ),
  [3, 4],
  'そちらも joins after もしかして T1 plus 6 hours'
);

const lastOhisashiOnly = {
  'moshikashite-sochiramo-tareisanno-osasoide:6': finishT1(
    manifestsBySlug['moshikashite-sochiramo-tareisanno-osasoide'][6],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(lastOhisashiOnly),
    sixHoursReadyAt
  ),
  [],
  'finishing お誘いで T1 does not unlock まさか'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'],
    groups,
    manifestsBySlug,
    slotStore(afterKorewaT1),
    hourReadyAt
  ),
  [1],
  'お久しぶりですね still unlocks from これは, not from later chunks'
);

const afterMasakaT1 = {
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide:1': finishT1(
    manifestsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'][1],
    t1FinishedAt
  ),
  'moshikashite-sochiramo-tareisanno-osasoide:3': finishT1(
    manifestsBySlug['moshikashite-sochiramo-tareisanno-osasoide'][3],
    new Date(hourReadyAt).toISOString()
  ),
  'masaka-raibaruno-made-yobareteitanante:1': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][1],
    new Date(masakaReadyAt).toISOString()
  ),
};
const masakaT1FinishedAt = masakaReadyAt;
const almostAfterMasaka = masakaT1FinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
const raibarunoReadyAt = masakaT1FinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterMasakaT1),
    almostAfterMasaka
  ),
  [1],
  'ライバルの still waits 6 hours after まさか T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterMasakaT1),
    raibarunoReadyAt
  ),
  [1, 2],
  'ライバルの joins after まさか T1 plus 6 hours; まで does not unlock from まさか'
);

const raibarunoT1FinishedAt = new Date(raibarunoReadyAt).toISOString();
const afterRaibarunoT1 = {
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide:1': finishT1(
    manifestsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'][1],
    t1FinishedAt
  ),
  'moshikashite-sochiramo-tareisanno-osasoide:3': finishT1(
    manifestsBySlug['moshikashite-sochiramo-tareisanno-osasoide'][3],
    new Date(hourReadyAt).toISOString()
  ),
  'masaka-raibaruno-made-yobareteitanante:1': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][1],
    new Date(masakaReadyAt).toISOString()
  ),
  'masaka-raibaruno-made-yobareteitanante:2': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][2],
    raibarunoT1FinishedAt
  ),
};
const almostAfterRaibaruno = raibarunoReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
const madeReadyAt = raibarunoReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterRaibarunoT1),
    almostAfterRaibaruno
  ),
  [1, 2],
  'まで still waits 6 hours after ライバルの T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterRaibarunoT1),
    madeReadyAt
  ),
  [1, 2, 3],
  'まで joins after ライバルの T1 plus 6 hours'
);

const masakaOnlyT1 = {
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide:1': finishT1(
    manifestsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'][1],
    t1FinishedAt
  ),
  'moshikashite-sochiramo-tareisanno-osasoide:3': finishT1(
    manifestsBySlug['moshikashite-sochiramo-tareisanno-osasoide'][3],
    new Date(hourReadyAt).toISOString()
  ),
  'masaka-raibaruno-made-yobareteitanante:1': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][1],
    new Date(masakaReadyAt).toISOString()
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(masakaOnlyT1),
    madeReadyAt
  ),
  [1, 2],
  'まで does not unlock from まさか; 米月商事 is skip so まで follows ライバルの'
);

const madeT1FinishedAt = new Date(madeReadyAt).toISOString();
const afterMadeT1 = {
  'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide:1': finishT1(
    manifestsBySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'][1],
    t1FinishedAt
  ),
  'moshikashite-sochiramo-tareisanno-osasoide:3': finishT1(
    manifestsBySlug['moshikashite-sochiramo-tareisanno-osasoide'][3],
    new Date(hourReadyAt).toISOString()
  ),
  'masaka-raibaruno-made-yobareteitanante:1': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][1],
    new Date(masakaReadyAt).toISOString()
  ),
  'masaka-raibaruno-made-yobareteitanante:2': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][2],
    raibarunoT1FinishedAt
  ),
  'masaka-raibaruno-made-yobareteitanante:3': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][3],
    madeT1FinishedAt
  ),
};
const almostAfterMade = madeReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
const yobareReadyAt = madeReadyAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterMadeT1),
    almostAfterMade
  ),
  [1, 2, 3],
  '呼ばれていたなんて still waits 6 hours after まで T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['masaka-raibaruno-made-yobareteitanante'],
    groups,
    manifestsBySlug,
    slotStore(afterMadeT1),
    yobareReadyAt
  ),
  [1, 2, 3, 4],
  '呼ばれていたなんて joins after まで T1 plus 6 hours'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'],
    groups,
    manifestsBySlug,
    slotStore(afterMasakaT1),
    masakaT1FinishedAt + Schedule.PRACTICE_CROSS_SENTENCE_WAIT_MS - 1
  ),
  [],
  '父ちゃん still waits 1 hour after まさか T1'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'],
    groups,
    manifestsBySlug,
    slotStore(afterMasakaT1),
    masakaT1FinishedAt + Schedule.PRACTICE_CROSS_SENTENCE_WAIT_MS
  ),
  [1],
  '父ちゃん unlocks 1 hour after まさか finished T1, without 呼ばれていたなんて'
);
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'],
    groups,
    manifestsBySlug,
    slotStore(afterMadeT1),
    yobareReadyAt
  ),
  [1],
  'finishing まで or 呼ばれていたなんて is not required to unlock 父ちゃん'
);
const yobareOnlyT1 = {
  'masaka-raibaruno-made-yobareteitanante:4': finishT1(
    manifestsBySlug['masaka-raibaruno-made-yobareteitanante'][4],
    t1FinishedAt
  ),
};
assert.deepStrictEqual(
  admittedFor(
    groupsBySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'],
    groups,
    manifestsBySlug,
    slotStore(yobareOnlyT1),
    sixHoursReadyAt
  ),
  [],
  'finishing 呼ばれていたなんて T1 does not unlock 父ちゃん'
);

console.log('cross-sentence unlock tests passed');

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

const homepage = read('index.html');
assert.ok(homepage.indexOf('要等ある意味做完 T1，再等 1 小時之後，先加入なのに') !== -1);
assert.ok(homepage.indexOf('なのに做完 T1，再等 6 小時之後，先加入連れてきちゃったんすか') !== -1);
assert.ok(homepage.indexOf('なのに做完 T1，再等 1 小時之後，先加入どうしても') !== -1);
assert.ok(homepage.indexOf('どうしても做完 T1，再等 1 小時之後，先加入あそこっすね') !== -1);
assert.ok(homepage.indexOf('あそこっすね做完 T1，再等 1 小時之後，先加入いやいや') !== -1);
assert.ok(homepage.indexOf('同一個 chunk 做完 T1，再等 6 小時之後，先加入下一個 chunk') !== -1);
assert.ok(homepage.indexOf('要等でもあるんだ做完 T1，再等 6 小時之後，先加入なのに') === -1);
assert.ok(homepage.indexOf('連れてきちゃったんすか做完 T1，再等 6 小時之後，先加入どうしても') === -1);
assert.ok(homepage.indexOf('うるさくてな做完 T1，再等 6 小時之後，先加入あそこっすね') === -1);
assert.ok(homepage.indexOf('早かったですかね做完 T1，再等 6 小時之後，先加入いやいや') === -1);
assert.ok(homepage.indexOf('js/schedule.js?v=20261227cross') !== -1);
assert.ok(read('group.html').indexOf('js/schedule.js?v=20261227cross') !== -1);
assert.ok(read('group.html').indexOf('js/group.js?v=20261227cross') !== -1);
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

console.log('cross-sentence unlock tests passed');

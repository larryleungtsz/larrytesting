/**
 * Front-page shortcut runs only questions unlocked right now.
 * Locked chunks and waiting T slots stay out. After one chunk's
 * snapshotted questions finish, the run continues to the next chunk.
 *   node test/unlocked-run.test.js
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

function slotStore(map) {
  return function (slug, chunkId) {
    const key = slug + ':' + (chunkId | 0);
    return map[key] || { completedSequences: [] };
  };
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

const groups = loadJson('data/groups.json').groups;
const manifestsBySlug = loadManifestsBySlug();
const nowFresh = Date.parse('2026-12-24T12:00:00+08:00');

assert.strictEqual(UnlockedRun.LABEL, '做而家解鎖嘅題');
assert.ok(read('index.html').indexOf('id="unlocked-run-btn"') !== -1);
assert.ok(read('index.html').indexOf('做而家解鎖嘅題') !== -1);
assert.ok(read('index.html').indexOf('到期 0 題') !== -1);
assert.ok(read('index.html').indexOf('js/unlocked-run.js?v=20261227unlock') !== -1);
assert.ok(read('index.html').indexOf('js/app.js?v=20261227unlock') !== -1);
assert.ok(read('js/app.js').indexOf('UnlockedRun.unlockedQuestions') !== -1);
assert.ok(read('js/app.js').indexOf("label + ' · 到期 '") !== -1);
assert.ok(read('js/app.js').indexOf('currentUnlockedItems().length') !== -1);
assert.ok(read('js/app.js').indexOf('UnlockedRun.saveSnapshot') !== -1);
assert.ok(read('js/app.js').indexOf("'group.html?slug='") !== -1);
assert.ok(read('js/group.js').indexOf("params.get('run') === 'unlocked'") !== -1);
assert.ok(read('js/group.js').indexOf('filterUnlockedRunQueue') !== -1);
assert.ok(read('js/group.js').indexOf('continueUnlockedRunOrStop') !== -1);
assert.ok(read('js/group.js').indexOf('startUnlockedRun') !== -1);
assert.ok(read('group.html').indexOf('js/unlocked-run.js?v=20261227unlock') !== -1);
assert.ok(read('group.html').indexOf('js/group.js?v=20261227unlock') !== -1);
assert.ok(read('js/schedule.js').indexOf('PRACTICE_T1_T2_WAIT_MS') !== -1);
assert.strictEqual(Schedule.PRACTICE_T1_T2_WAIT_MS, 6 * 3600 * 1000);

const fresh = UnlockedRun.unlockedQuestions(
  groups,
  manifestsBySlug,
  slotStore({}),
  nowFresh
);
assert.ok(fresh.length > 0, 'fresh site has unlocked T1 questions');
assert.strictEqual(fresh.length, 28, 'fresh shortcut queues every current sentence first-chunk T1 pair');
const freshFirstChunks = [
  ['goku-semai-roji', 1],
  ['chuushajou-kara-kekkou-hanaretemasune', 1],
  ['iika-minna-kyouwa-tadano-bbq-janaizo', 1],
  ['aruimi-taisetsuna-shoudan-demoarunda', 1],
  ['taisetsuna-shoudan-nanoni', 1],
  ['doushitemo-tsureteikette-urusakutena', 1],
  ['asokossune-chotto-tsukuno-hayakattadesukane', 1],
  ['iyaiya-kouiu-kotoni-hayasugirutte-kotowa-naizo', 1],
  ['arewa-tashika-beigetsushojino', 1],
  ['korewa-futabashojino-noharasan-janaidesuka', 1],
  ['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide', 1],
  ['moshikashite-sochiramo-tareisanno-osasoide', 3],
  ['masaka-raibaruno-made-yobareteitanante', 1],
  ['touchan-oratachimo-hayaku-youishite-oniku-tabeyo', 1],
];
assert.deepStrictEqual(
  fresh.map(function (item) { return item.slug + ':' + item.chunkId; }).filter(function (key, i, all) {
    return all.indexOf(key) === i;
  }),
  freshFirstChunks.map(function (row) { return row[0] + ':' + row[1]; })
);
fresh.forEach(function (item) {
  assert.strictEqual(item.schedule_slot, 'T1');
});
assert.deepStrictEqual(
  fresh.filter(function (item) { return item.slug === 'goku-semai-roji'; }).map(function (item) {
    return item.q_number;
  }),
  ['Q51', 'Q7']
);
assert.ok(fresh.every(function (item) {
  const expected = freshFirstChunks.find(function (row) { return row[0] === item.slug; });
  return expected && item.chunkId === expected[1];
}));
assert.ok(!fresh.some(function (item) {
  const expected = freshFirstChunks.find(function (row) { return row[0] === item.slug; });
  return !expected || item.chunkId !== expected[1];
}));
assert.ok(!fresh.some(function (item) { return item.schedule_slot !== 'T1'; }));
assert.ok(!fresh.some(function (item) { return item.slug === 'aruimi-taisetsuna-shoudan-demoarunda' && item.chunkId === 2; }));
assert.ok(!fresh.some(function (item) { return item.chunkId === 2 && item.slug !== 'goku-semai-roji'; }));

const gokuManifest = manifestsBySlug['goku-semai-roji'][1];
const t1FinishedAt = '2026-12-24T00:00:00.000Z';
const afterT1Slots = {
  'goku-semai-roji:1': finishT1(gokuManifest, t1FinishedAt),
};
const waitingNow = Date.parse(t1FinishedAt) + 5 * 3600 * 1000;
const waiting = UnlockedRun.unlockedQuestions(
  groups,
  manifestsBySlug,
  slotStore(afterT1Slots),
  waitingNow
);
assert.ok(!waiting.some(function (item) {
  return item.slug === 'goku-semai-roji' && item.chunkId === 1;
}), 'T2 stays locked during the 6-hour wait');
assert.ok(!waiting.some(function (item) {
  return item.slug === 'goku-semai-roji' && item.chunkId === 2;
}), 'next chunk stays locked until T1 plus 6 hours');
assert.deepStrictEqual(
  waiting.map(function (item) { return item.slug + ':' + item.chunkId; }).filter(function (key, i, all) {
    return all.indexOf(key) === i;
  }),
  freshFirstChunks.filter(function (row) { return row[0] !== 'goku-semai-roji'; }).map(function (row) {
    return row[0] + ':' + row[1];
  })
);

const unlockedAt = Date.parse(t1FinishedAt) + Schedule.PRACTICE_T1_T2_WAIT_MS;
const afterWait = UnlockedRun.unlockedQuestions(
  groups,
  manifestsBySlug,
  slotStore(afterT1Slots),
  unlockedAt
);
const gokuAfterWait = afterWait.filter(function (item) {
  return item.slug === 'goku-semai-roji';
});
assert.ok(gokuAfterWait.some(function (item) { return item.chunkId === 1 && item.schedule_slot === 'T2'; }));
assert.ok(gokuAfterWait.some(function (item) { return item.chunkId === 2 && item.schedule_slot === 'T1'; }));
assert.ok(!gokuAfterWait.some(function (item) { return item.chunkId > 2; }));
assert.deepStrictEqual(
  gokuAfterWait.filter(function (item) { return item.chunkId === 2; }).map(function (item) {
    return item.q_number;
  }),
  ['Q51', 'Q7']
);

const admittedFresh = Schedule.admittedPracticeChunkIds(
  [1, 2, 3, 4],
  function (chunkId) { return manifestsBySlug['goku-semai-roji'][chunkId].quizzes; },
  function () { return null; },
  nowFresh
);
assert.deepStrictEqual(admittedFresh, [1]);
const gateFresh = Schedule.practiceSequenceGate(gokuManifest.quizzes, {}, nowFresh);
assert.deepStrictEqual(gateFresh.steps.map(function (row) { return row.sequence; }), [1, 2]);

const allWaitingSlots = {
  'goku-semai-roji:1': finishT1(gokuManifest, t1FinishedAt),
  'chuushajou-kara-kekkou-hanaretemasune:1': finishT1(
    manifestsBySlug['chuushajou-kara-kekkou-hanaretemasune'][1],
    t1FinishedAt
  ),
  'iika-minna-kyouwa-tadano-bbq-janaizo:1': finishT1(
    manifestsBySlug['iika-minna-kyouwa-tadano-bbq-janaizo'][1],
    t1FinishedAt
  ),
  'aruimi-taisetsuna-shoudan-demoarunda:1': finishT1(
    manifestsBySlug['aruimi-taisetsuna-shoudan-demoarunda'][1],
    t1FinishedAt
  ),
};
const noneDue = UnlockedRun.unlockedQuestions(
  groups,
  manifestsBySlug,
  slotStore(allWaitingSlots),
  waitingNow
);
assert.deepStrictEqual(
  noneDue.map(function (item) { return item.slug + ':' + item.chunkId; }).filter(function (key, i, all) {
    return all.indexOf(key) === i;
  }),
  freshFirstChunks.filter(function (row) {
    return row[0] !== 'goku-semai-roji' &&
      row[0] !== 'chuushajou-kara-kekkou-hanaretemasune' &&
      row[0] !== 'iika-minna-kyouwa-tadano-bbq-janaizo' &&
      row[0] !== 'aruimi-taisetsuna-shoudan-demoarunda';
  }).map(function (row) { return row[0] + ':' + row[1]; }),
  '5 hours after the earlier first chunks finished T1, later current first chunks stay due and the finished ones wait for T2'
);
assert.ok(noneDue.every(function (item) {
  return item.schedule_slot === 'T1';
}));
assert.ok(noneDue.some(function (item) {
  return item.slug === 'doushitemo-tsureteikette-urusakutena' && item.chunkId === 1;
}), 'どうしても is temporarily unlocked even before なのに finishes T1');
assert.ok(!noneDue.some(function (item) {
  return item.slug === 'taisetsuna-shoudan-nanoni' && item.chunkId === 2;
}), '連れてきちゃったんすか still waits 6 hours after なのに T1');

function homepageDueCountForChunk(group, chunkId, getSlotState, nowMs) {
  const quizzes = UnlockedRun.quizzesForChunk(group, manifestsBySlug[group.slug], chunkId);
  const sequenced = Schedule.fixedPracticeSequence(quizzes);
  if (!sequenced) return 0;
  const gate = Schedule.practiceSequenceGate(
    quizzes,
    typeof getSlotState === 'function' ? getSlotState(group.slug, chunkId) : null,
    nowMs
  );
  return gate ? gate.steps.length : sequenced.length;
}

function homepageDueTotal(getSlotState, nowMs) {
  let total = 0;
  groups.forEach(function (group) {
    const ids = UnlockedRun.practiceChunkIds(group, manifestsBySlug[group.slug]);
    const admitted = Schedule.admittedPracticeChunkIds(
      ids,
      function (chunkId) { return UnlockedRun.quizzesForChunk(group, manifestsBySlug[group.slug], chunkId); },
      function (chunkId) {
        return typeof getSlotState === 'function' ? getSlotState(group.slug, chunkId) : null;
      },
      nowMs,
      (function () {
        const pred = Schedule.PRACTICE_GROUP_PREDECESSOR && Schedule.PRACTICE_GROUP_PREDECESSOR[group.slug];
        if (!pred) return null;
        const prevGroup = groups.find(function (g) { return g && g.slug === pred.slug; });
        return {
          quizzes: UnlockedRun.quizzesForChunk(prevGroup, manifestsBySlug[pred.slug], pred.chunkId),
          state: typeof getSlotState === 'function' ? getSlotState(pred.slug, pred.chunkId) : null,
        };
      })(),
      group.slug
    );
    admitted.forEach(function (chunkId) {
      total += homepageDueCountForChunk(group, chunkId, getSlotState, nowMs);
    });
  });
  return total;
}

assert.strictEqual(homepageDueTotal(slotStore({}), nowFresh), fresh.length);
assert.strictEqual(homepageDueTotal(slotStore(afterT1Slots), waitingNow), waiting.length);
assert.strictEqual(homepageDueTotal(slotStore(afterT1Slots), unlockedAt), afterWait.length);
assert.strictEqual(homepageDueTotal(slotStore(allWaitingSlots), waitingNow), noneDue.length);

const snapshot = { items: fresh.slice() };
const remainingAfterFirstChunk = UnlockedRun.remainingItems(snapshot, slotStore({
  'goku-semai-roji:1': { completedSequences: [1, 2] },
}));
assert.ok(!remainingAfterFirstChunk.some(function (item) {
  return item.slug === 'goku-semai-roji' && item.chunkId === 1;
}));
const next = UnlockedRun.nextChunkTarget(
  remainingAfterFirstChunk,
  'goku-semai-roji',
  1
);
assert.deepStrictEqual(next, {
  slug: 'chuushajou-kara-kekkou-hanaretemasune',
  chunkId: 1,
});
assert.strictEqual(
  UnlockedRun.hrefFor(next),
  'group.html?slug=chuushajou-kara-kekkou-hanaretemasune&chunk=1&run=unlocked'
);
const last = UnlockedRun.nextChunkTarget(
  remainingAfterFirstChunk.filter(function (item) {
    return item.slug === 'aruimi-taisetsuna-shoudan-demoarunda';
  }),
  'aruimi-taisetsuna-shoudan-demoarunda',
  1
);
assert.strictEqual(last, null);

const allowed = UnlockedRun.sequencesForChunk(fresh, 'goku-semai-roji', 1);
assert.deepStrictEqual(Object.keys(allowed).map(Number).sort(function (a, b) { return a - b; }), [1, 2]);
assert.ok(!UnlockedRun.sequencesForChunk(fresh, 'goku-semai-roji', 2)[1]);

console.log('unlocked run tests passed');

/**
 * Front-page shortcut runs only questions unlocked right now.
 * Locked chunks and waiting T slots stay out. After one chunk's
 * snapshotted questions finish, the run picks the next eligible
 * unfinished chunk at random.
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
assert.ok(read('index.html').indexOf('js/unlocked-run.js?v=20261227randunlock') !== -1);
assert.ok(read('index.html').indexOf('js/app.js?v=20261227randunlock') !== -1);
assert.ok(read('js/app.js').indexOf('UnlockedRun.unlockedQuestions') !== -1);
assert.ok(read('js/app.js').indexOf("label + ' · 到期 '") !== -1);
assert.ok(read('js/app.js').indexOf('currentUnlockedItems().length') !== -1);
assert.ok(read('js/app.js').indexOf('UnlockedRun.saveSnapshot') !== -1);
assert.ok(read('js/app.js').indexOf('UnlockedRun.pickRandomChunk') !== -1);
assert.ok(read('js/app.js').indexOf('UnlockedRun.hrefFor(items[0]') === -1);
assert.ok(read('js/group.js').indexOf("params.get('run') === 'unlocked'") !== -1);
assert.ok(read('js/group.js').indexOf('filterUnlockedRunQueue') !== -1);
assert.ok(read('js/group.js').indexOf('continueUnlockedRunOrStop') !== -1);
assert.ok(read('js/group.js').indexOf('startUnlockedRun') !== -1);
assert.ok(read('js/group.js').indexOf('UnlockedRun.nextChunkTarget') !== -1);
assert.ok(read('js/group.js').indexOf('UnlockedRun.sequencesForChunk(remaining, slug, practiceChunkId)') !== -1);
assert.ok(read('js/group.js').indexOf('if (!hasHere || !queue.length)') !== -1);
assert.ok(read('group.html').indexOf('js/unlocked-run.js?v=20261227randunlock') !== -1);
assert.ok(read('group.html').indexOf('js/group.js?v=20261229q3short') !== -1);
assert.ok(read('js/schedule.js').indexOf('PRACTICE_TEMP_UNLOCK_CURRENT_FIRST_CHUNKS') !== -1);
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

function chunkKeys(items) {
  return UnlockedRun.eligibleUnfinishedChunks(items).map(function (chunk) {
    return chunk.slug + ':' + chunk.chunkId;
  });
}

function always(value) {
  return function () { return value; };
}

const freshChunks = chunkKeys(fresh);
assert.deepStrictEqual(
  freshChunks,
  freshFirstChunks.map(function (row) { return row[0] + ':' + row[1]; })
);
assert.strictEqual(freshChunks.length, 14, 'fresh random pool has every current sentence first chunk');
assert.ok(freshChunks.indexOf('taisetsuna-shoudan-nanoni:1') !== -1);
assert.ok(freshChunks.indexOf('moshikashite-sochiramo-tareisanno-osasoide:3') !== -1);
assert.ok(freshChunks.indexOf('touchan-oratachimo-hayaku-youishite-oniku-tabeyo:1') !== -1);
assert.ok(freshChunks.indexOf('goku-semai-roji:2') === -1, 'locked later chunks stay out of the random pool');
assert.ok(freshChunks.indexOf('taisetsuna-shoudan-nanoni:2') === -1, 'later chunks stay locked even after the temporary first-chunk unlock');

const firstPickLow = UnlockedRun.pickRandomChunk(fresh, always(0));
const firstPickHigh = UnlockedRun.pickRandomChunk(fresh, always(0.99));
assert.deepStrictEqual(firstPickLow, { slug: 'goku-semai-roji', chunkId: 1 });
assert.deepStrictEqual(firstPickHigh, { slug: 'touchan-oratachimo-hayaku-youishite-oniku-tabeyo', chunkId: 1 });
assert.ok(freshChunks.indexOf(firstPickLow.slug + ':' + firstPickLow.chunkId) !== -1);
assert.ok(freshChunks.indexOf(firstPickHigh.slug + ':' + firstPickHigh.chunkId) !== -1);

const seenFirst = Object.create(null);
for (let i = 0; i < 80; i++) {
  const picked = UnlockedRun.pickRandomChunk(fresh);
  const key = picked.slug + ':' + picked.chunkId;
  assert.ok(freshChunks.indexOf(key) !== -1, 'random first chunk stays inside the eligible unfinished pool');
  seenFirst[key] = true;
}
assert.ok(Object.keys(seenFirst).length > 1, 'fresh shortcut does not always start on the homepage-first chunk');

const snapshot = { items: fresh.slice() };
const remainingAfterFirstChunk = UnlockedRun.remainingItems(snapshot, slotStore({
  'goku-semai-roji:1': { completedSequences: [1, 2] },
}));
assert.ok(!remainingAfterFirstChunk.some(function (item) {
  return item.slug === 'goku-semai-roji' && item.chunkId === 1;
}));
const remainingAfterFirstKeys = chunkKeys(remainingAfterFirstChunk);
assert.deepStrictEqual(
  remainingAfterFirstKeys,
  freshFirstChunks.filter(function (row) { return row[0] !== 'goku-semai-roji'; }).map(function (row) {
    return row[0] + ':' + row[1];
  })
);
assert.ok(remainingAfterFirstKeys.indexOf('goku-semai-roji:1') === -1);
assert.ok(remainingAfterFirstKeys.indexOf('goku-semai-roji:2') === -1);
assert.ok(!remainingAfterFirstChunk.some(function (item) {
  return item.slug === 'goku-semai-roji' && item.chunkId > 1;
}));

const nextLow = UnlockedRun.nextChunkTarget(
  remainingAfterFirstChunk,
  'goku-semai-roji',
  1,
  always(0)
);
const nextHigh = UnlockedRun.nextChunkTarget(
  remainingAfterFirstChunk,
  'goku-semai-roji',
  1,
  always(0.99)
);
assert.deepStrictEqual(nextLow, {
  slug: 'chuushajou-kara-kekkou-hanaretemasune',
  chunkId: 1,
});
assert.deepStrictEqual(nextHigh, {
  slug: 'touchan-oratachimo-hayaku-youishite-oniku-tabeyo',
  chunkId: 1,
});
assert.ok(remainingAfterFirstKeys.indexOf(nextLow.slug + ':' + nextLow.chunkId) !== -1);
assert.ok(remainingAfterFirstKeys.indexOf(nextHigh.slug + ':' + nextHigh.chunkId) !== -1);
assert.notDeepStrictEqual(nextLow, { slug: 'goku-semai-roji', chunkId: 1 });
assert.strictEqual(
  UnlockedRun.hrefFor(nextLow),
  'group.html?slug=chuushajou-kara-kekkou-hanaretemasune&chunk=1&run=unlocked'
);

const seenNext = Object.create(null);
for (let i = 0; i < 80; i++) {
  const picked = UnlockedRun.nextChunkTarget(remainingAfterFirstChunk, 'goku-semai-roji', 1);
  const key = picked.slug + ':' + picked.chunkId;
  assert.ok(remainingAfterFirstKeys.indexOf(key) !== -1, 'next chunk stays inside remaining eligible unfinished chunks');
  seenNext[key] = true;
}
assert.ok(Object.keys(seenNext).length > 1, 'after one chunk finishes, the next chunk is chosen at random again');

const remainingAfterTwo = UnlockedRun.remainingItems(snapshot, slotStore({
  'goku-semai-roji:1': { completedSequences: [1, 2] },
  'chuushajou-kara-kekkou-hanaretemasune:1': { completedSequences: [1, 2] },
}));
const afterTwoKeys = chunkKeys(remainingAfterTwo);
assert.deepStrictEqual(
  afterTwoKeys,
  freshFirstChunks.filter(function (row) {
    return row[0] !== 'goku-semai-roji' && row[0] !== 'chuushajou-kara-kekkou-hanaretemasune';
  }).map(function (row) { return row[0] + ':' + row[1]; })
);
const third = UnlockedRun.nextChunkTarget(
  remainingAfterTwo,
  'chuushajou-kara-kekkou-hanaretemasune',
  1,
  always(0)
);
assert.deepStrictEqual(third, { slug: 'iika-minna-kyouwa-tadano-bbq-janaizo', chunkId: 1 });
assert.ok(afterTwoKeys.indexOf(third.slug + ':' + third.chunkId) !== -1);

const last = UnlockedRun.nextChunkTarget(
  remainingAfterFirstChunk.filter(function (item) {
    return item.slug === 'aruimi-taisetsuna-shoudan-demoarunda';
  }),
  'aruimi-taisetsuna-shoudan-demoarunda',
  1
);
assert.strictEqual(last, null);

const waitingChunks = chunkKeys(waiting);
assert.deepStrictEqual(
  waitingChunks,
  freshFirstChunks.filter(function (row) { return row[0] !== 'goku-semai-roji'; }).map(function (row) {
    return row[0] + ':' + row[1];
  })
);
assert.ok(waitingChunks.indexOf('goku-semai-roji:1') === -1, 'waiting T2 is not pulled in just because it is unfinished');
assert.ok(waitingChunks.indexOf('goku-semai-roji:2') === -1, 'locked next chunk is not pulled in just because it is unfinished');
const waitingPick = UnlockedRun.pickRandomChunk(waiting, always(0.99));
assert.ok(waitingChunks.indexOf(waitingPick.slug + ':' + waitingPick.chunkId) !== -1);
assert.notStrictEqual(waitingPick.slug, 'goku-semai-roji');

const afterWaitChunks = chunkKeys(afterWait);
assert.ok(afterWaitChunks.indexOf('goku-semai-roji:1') !== -1);
assert.ok(afterWaitChunks.indexOf('goku-semai-roji:2') !== -1);
assert.ok(afterWaitChunks.indexOf('goku-semai-roji:3') === -1);
const afterWaitPick = UnlockedRun.pickRandomChunk(afterWait, always(0));
assert.ok(afterWaitChunks.indexOf(afterWaitPick.slug + ':' + afterWaitPick.chunkId) !== -1);

const allowed = UnlockedRun.sequencesForChunk(fresh, 'goku-semai-roji', 1);
assert.deepStrictEqual(Object.keys(allowed).map(Number).sort(function (a, b) { return a - b; }), [1, 2]);
assert.ok(!UnlockedRun.sequencesForChunk(fresh, 'goku-semai-roji', 2)[1]);
assert.deepStrictEqual(
  fresh.filter(function (item) { return item.slug === 'goku-semai-roji' && item.chunkId === 1; }).map(function (item) {
    return item.sequence;
  }),
  [1, 2]
);
assert.deepStrictEqual(
  fresh.filter(function (item) { return item.slug === 'goku-semai-roji' && item.chunkId === 1; }).map(function (item) {
    return item.q_number;
  }),
  ['Q51', 'Q7']
);
assert.ok(!fresh.some(function (item) {
  return item.slug === 'goku-semai-roji' && item.chunkId === 1 && item.schedule_slot !== 'T1';
}), 'within a chunk the shortcut still stays on the current T');

const midChunkRemaining = UnlockedRun.remainingItems(snapshot, slotStore({
  'goku-semai-roji:1': { completedSequences: [1] },
}));
assert.deepStrictEqual(
  midChunkRemaining.filter(function (item) {
    return item.slug === 'goku-semai-roji' && item.chunkId === 1;
  }).map(function (item) { return item.q_number; }),
  ['Q7'],
  'one chunk is completed one step at a time; unfinished current-T steps stay'
);
assert.ok(chunkKeys(midChunkRemaining).indexOf('goku-semai-roji:1') !== -1);
const stayOffCurrent = UnlockedRun.nextChunkTarget(midChunkRemaining, 'goku-semai-roji', 1, always(0));
assert.notDeepStrictEqual(stayOffCurrent, { slug: 'goku-semai-roji', chunkId: 1 });
assert.ok(chunkKeys(midChunkRemaining).indexOf(stayOffCurrent.slug + ':' + stayOffCurrent.chunkId) !== -1);

console.log('unlocked run tests passed');

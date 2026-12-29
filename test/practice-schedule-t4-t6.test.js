/**
 * Test-site practice group follows Quiz Schedule V2 through T4–T17.
 * There is no special T. Each T walks sheet rows top to bottom.
 * Later waits multiply the previous gap by 1.5. Old T1–T6 progress keys
 * do not count as V2 progress.
 *   node test/practice-schedule-t4-t6.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const Schedule = require(path.join(root, 'js/schedule.js'));
const SyncMerge = require(path.join(root, 'js/sync-merge.js'));

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const SLOTS = {
  T1: ['Q51', 'Q7'],
  T2: ['Q36', 'Q51', 'Q50', 'Q4'],
  T3: ['Q36', 'Q3', 'Q50', 'Q56', 'Q33'],
  T4: ['Q3', 'Q57', 'Q56', 'Q49', 'Q44'],
  T5: ['Q57', 'Q55', 'Q49', 'Q52', 'Q10'],
  T6: ['Q55', 'Q6', 'Q4', 'Q7', 'Q60', 'Q36', 'Q3', 'Q57'],
  T7: ['Q53', 'Q6', 'Q52', 'Q33', 'Q4', 'Q60'],
  T8: ['Q53', 'Q44', 'Q33'],
  T9: ['Q10', 'Q44'],
  T10: ['Q54', 'Q10', 'Q7'],
  T11: ['Q54'],
  T12: ['Q44'],
  T13: ['Q34', 'Q4'],
  T14: ['Q59', 'Q54'],
  T15: ['Q39', 'Q59', 'Q34', 'Q61', 'Q55', 'Q53'],
  T16: ['Q39', 'Q61', 'Q39', 'Q59', 'Q34'],
  T17: ['Q39'],
};
const ORDER = Object.keys(SLOTS).reduce(function (all, slot) {
  return all.concat(SLOTS[slot]);
}, []);

const CATALOG = {
  Q51: 'q51-goku-yifa-to-meaning-object-link-v1',
  Q50: 'q50-goku-combined-image-to-meaning-object-v1',
  Q56: 'q56-goku-listen-sounding-pieces-combined-image-v1',
  Q49: 'q49-goku-sounding-mnemonic-to-combined-image-v1',
  Q6: 'sounding-roji-1-v1',
  Q52: 'q52-goku-sounding-short-to-sounding-split-link-v1',
  Q10: 'example-listen-roji-1-v1',
  Q44: 'q44-hear-tap-goku-v1',
  Q33: 'pronunciation-contrast-goku-v1',
  Q4: 'shadow-025-roji-1-v1',
  Q7: 'shadow-05-roji-1-v1',
  Q59: 'q59-goku-passage-yifa-to-yue-example-v1',
  Q34: 'yifa-to-spoken-target-goku-v1',
  Q36: 'yifa-to-yue-example-goku-v1',
  Q3: 'meaning-object-roji-1-v1',
  Q57: 'q57-goku-combined-image-to-sounding-object-v1',
  Q55: 'q55-goku-combined-image-to-sounding-short-bubbles-v1',
  Q53: 'q53-goku-sounding-object-description-to-sounding-split-v1',
  Q54: 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1',
  Q39: 'q39-cloze-speak-chunk-goku-v1',
  Q60: 'q60-goku-yifa-to-sounding-object-v1',
  Q61: 'q61-goku-sounding-object-to-speaking-v1',
};

const failed = [];
const queue = [];

function test(name, fn) {
  queue.push({ name: name, fn: fn });
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function runQueue() {
  function next() {
    if (!queue.length) return Promise.resolve();
    const item = queue.shift();
    return Promise.resolve()
      .then(item.fn)
      .then(function () {
        console.log('ok  ' + item.name);
      })
      .catch(function (err) {
        failed.push(item.name);
        console.error('fail  ' + item.name);
        console.error(err && err.stack ? err.stack : err);
      })
      .then(next);
  }
  return next();
}

function qNumbers(rows) {
  return rows.map(function (row) { return row.q_number; });
}

function slotRange(slot) {
  let start = 1;
  const names = Object.keys(SLOTS);
  for (let i = 0; i < names.length; i++) {
    const end = start + SLOTS[names[i]].length - 1;
    if (names[i] === slot) return [start, end];
    start = end + 1;
  }
  return [0, 0];
}

function finishThrough(state, lastSlot, stamps) {
  const next = {
    completedSequences: (state.completedSequences || []).slice(),
  };
  for (let n = 1; n <= 17; n++) {
    const key = 't' + n + 'FinishedAt';
    next[key] = state[key] || null;
  }
  const names = Object.keys(SLOTS);
  const lastIndex = names.indexOf(lastSlot);
  for (let i = 0; i <= lastIndex; i++) {
    const slot = names[i];
    const range = slotRange(slot);
    for (let n = range[0]; n <= range[1]; n++) {
      if (next.completedSequences.indexOf(n) === -1) next.completedSequences.push(n);
    }
    const key = 't' + slot.slice(1) + 'FinishedAt';
    if (!next[key]) next[key] = stamps[slot];
  }
  return next;
}

test('V2 manifest walks T1-T17 in sheet order, with no special T', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.strictEqual(ORDER.length, 61);
  assert.strictEqual(manifest.quizzes.length, 61);
  assert.deepStrictEqual(Schedule.PRACTICE_SLOT_ORDER, Object.keys(SLOTS));
  const sequenced = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(qNumbers(sequenced), ORDER);
  sequenced.forEach(function (row, index) {
    const q = ORDER[index];
    assert.strictEqual(row.sequence, index + 1, q);
    assert.strictEqual(row.quiz_id, CATALOG[q], q);
    assert.strictEqual(row.kind, 'chunk', q);
    assert.strictEqual(row.chunk_id, 1, q);
    assert.strictEqual(row.sentence, SENTENCE, q);
  });
  Object.keys(SLOTS).forEach(function (slot) {
    assert.deepStrictEqual(
      qNumbers(sequenced.filter(function (row) { return row.schedule_slot === slot; })),
      SLOTS[slot],
      slot
    );
  });
  assert.deepStrictEqual(SLOTS.T6.slice(4), ['Q60', 'Q36', 'Q3', 'Q57']);
  assert.ok(read('README.md').indexOf('T5 係特別 T') === -1);
  assert.ok(read('README.md').indexOf('Quiz Schedule V2') !== -1);
  const q60 = JSON.parse(read('data/quizzes/q60-goku-yifa-to-sounding-object-v1.json'));
  const q61 = JSON.parse(read('data/quizzes/q61-goku-sounding-object-to-speaking-v1.json'));
  assert.strictEqual(q60.q_number, 'Q60');
  assert.strictEqual(q61.q_number, 'Q61');
});

test('T4 waits 13.5 hours after T3, then later gaps keep multiplying by 1.5 through T17', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.strictEqual(Schedule.PRACTICE_T1_T2_WAIT_MS, 6 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_T2_T3_WAIT_MS, 9 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_T3_T4_WAIT_MS, 13.5 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_WAIT_AFTER_SLOT.T6, Schedule.PRACTICE_T5_T6_WAIT_MS * 1.5);
  assert.strictEqual(Schedule.PRACTICE_WAIT_AFTER_SLOT.T16, Schedule.PRACTICE_WAIT_AFTER_SLOT.T15 * 1.5);

  const stamps = {};
  Object.keys(SLOTS).forEach(function (slot, index) {
    stamps[slot] = new Date(Date.parse('2026-12-20T04:00:00.000Z') + index * 36 * Schedule.HOUR_MS).toISOString();
  });

  const afterT3 = finishThrough({}, 'T3', stamps);
  const justT3 = Schedule.practiceSequenceGate(manifest.quizzes, afterT3, Date.parse(stamps.T3));
  assert.strictEqual(justT3.waitingFor, 'T4');
  assert.ok(justT3.message.indexOf('13.5 小時') !== -1);
  const t4 = Schedule.practiceSequenceGate(
    manifest.quizzes,
    afterT3,
    Date.parse(stamps.T3) + Schedule.PRACTICE_T3_T4_WAIT_MS
  );
  assert.strictEqual(t4.slot, 'T4');
  assert.deepStrictEqual(qNumbers(t4.steps), SLOTS.T4);

  const afterT5 = finishThrough(afterT3, 'T5', stamps);
  const t6 = Schedule.practiceSequenceGate(
    manifest.quizzes,
    afterT5,
    Date.parse(stamps.T5) + Schedule.PRACTICE_T5_T6_WAIT_MS
  );
  assert.strictEqual(t6.slot, 'T6');
  assert.deepStrictEqual(qNumbers(t6.steps), SLOTS.T6);

  const afterT16 = finishThrough(afterT5, 'T16', stamps);
  const t17 = Schedule.practiceSequenceGate(
    manifest.quizzes,
    afterT16,
    Date.parse(stamps.T16) + Schedule.PRACTICE_WAIT_AFTER_SLOT.T16
  );
  assert.strictEqual(t17.slot, 'T17');
  assert.deepStrictEqual(qNumbers(t17.steps), SLOTS.T17);
});

test('old T1-T6 progress keys are ignored, and the next chunk waits for T1 plus the 6-hour T2 wait', function () {
  const store = {};
  global.localStorage = {
    getItem: function (key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
    setItem: function (key, value) { store[key] = String(value); },
    removeItem: function (key) { delete store[key]; },
  };
  store['website-manager-progress-v2-test'] = JSON.stringify({
    quizzes: {},
    chunks: {},
    passages: {},
    sentences: {},
    sentenceUnits: {},
    practiceSlots: {
      'goku-semai-roji': {
        completedSequences: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
        t1FinishedAt: '2026-12-20T04:00:00.000Z',
      },
    },
  });
  delete require.cache[require.resolve(path.join(root, 'js/progress.js'))];
  const Progress = require(path.join(root, 'js/progress.js'));
  const fresh = Progress.getPracticeSlot('goku-semai-roji', 1);
  assert.deepStrictEqual(fresh.completedSequences, []);
  assert.strictEqual(fresh.t1FinishedAt, null);

  const goku = JSON.parse(read('data/manifest.json'));
  const semai = JSON.parse(read('data/manifest-semai.json'));
  const rojino = JSON.parse(read('data/manifest-rojino.json'));
  const okuni = JSON.parse(read('data/manifest-okuni.json'));
  const quizzesByChunk = function (chunkId) {
    if (chunkId === 2) return semai.quizzes;
    if (chunkId === 3) return rojino.quizzes;
    if (chunkId === 4) return okuni.quizzes;
    return goku.quizzes;
  };
  const slotOf = function (chunkId) {
    return Progress.getPracticeSlot('goku-semai-roji', chunkId);
  };
  const t1FinishedAt = '2026-12-20T04:00:00.000Z';
  const justFinishedAt = Date.parse(t1FinishedAt);
  const almostT2 = justFinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
  const t2ReadyAt = justFinishedAt + Schedule.PRACTICE_T1_T2_WAIT_MS;

  assert.deepStrictEqual(
    Schedule.admittedPracticeChunkIds([1, 2, 3, 4], quizzesByChunk, slotOf, justFinishedAt),
    [1]
  );

  Progress.markPracticeSequenceStep('goku-semai-roji', 1, 'T1', [1, 2], t1FinishedAt, 1);
  Progress.markPracticeSequenceStep('goku-semai-roji', 2, 'T1', [1, 2], t1FinishedAt, 1);
  const afterT1 = Progress.getPracticeSlot('goku-semai-roji', 1);
  assert.strictEqual(Schedule.practiceT1Finished(goku.quizzes, afterT1), true);
  assert.strictEqual(afterT1.t1FinishedAt, t1FinishedAt);
  const justFinished = Schedule.practiceSequenceGate(goku.quizzes, afterT1, justFinishedAt);
  assert.strictEqual(justFinished.waitingFor, 'T2');
  assert.deepStrictEqual(
    Schedule.admittedPracticeChunkIds([1, 2, 3, 4], quizzesByChunk, slotOf, justFinishedAt),
    [1]
  );
  assert.deepStrictEqual(
    Schedule.admittedPracticeChunkIds([1, 2, 3, 4], quizzesByChunk, slotOf, almostT2),
    [1]
  );
  const t2Ready = Schedule.practiceSequenceGate(goku.quizzes, afterT1, t2ReadyAt);
  assert.strictEqual(t2Ready.slot, 'T2');
  assert.deepStrictEqual(
    Schedule.admittedPracticeChunkIds([1, 2, 3, 4], quizzesByChunk, slotOf, t2ReadyAt),
    [1, 2]
  );

  Progress.markPracticeSequenceStep('goku-semai-roji', 1, 'T1', [1, 2], t1FinishedAt, 2);
  Progress.markPracticeSequenceStep('goku-semai-roji', 2, 'T1', [1, 2], t1FinishedAt, 2);
  assert.deepStrictEqual(
    Schedule.admittedPracticeChunkIds([1, 2, 3, 4], quizzesByChunk, slotOf, justFinishedAt),
    [1]
  );
  assert.deepStrictEqual(
    Schedule.admittedPracticeChunkIds([1, 2, 3, 4], quizzesByChunk, slotOf, t2ReadyAt),
    [1, 2, 3]
  );

  const merged = SyncMerge.mergeProgress(
    { quizzes: {}, chunks: {}, passages: {}, practiceSlots: Progress.loadAll().practiceSlots },
    { quizzes: {}, chunks: {}, passages: {}, practiceSlots: { 'goku-semai-roji': { completedSequences: [1, 2, 3], t1FinishedAt: '2026-12-20T04:00:00.000Z' } } }
  );
  assert.strictEqual(merged.practiceSlots['goku-semai-roji:schedule-v2:1'].t1FinishedAt, '2026-12-20T04:00:00.000Z');
  assert.ok(merged.practiceSlots['goku-semai-roji']);

  const pastT2 = finishThrough({}, 'T2', { T1: t1FinishedAt, T2: '2026-12-20T12:00:00.000Z' });
  store['website-manager-progress-v2-test'] = JSON.stringify({
    quizzes: {},
    chunks: {},
    passages: {},
    sentences: {},
    sentenceUnits: {},
    practiceSlots: {
      'goku-semai-roji:schedule-v2:1': pastT2,
    },
  });
  delete require.cache[require.resolve(path.join(root, 'js/progress.js'))];
  const ProgressPast = require(path.join(root, 'js/progress.js'));
  assert.deepStrictEqual(
    Schedule.admittedPracticeChunkIds([1, 2, 3, 4], quizzesByChunk, function (chunkId) {
      return ProgressPast.getPracticeSlot('goku-semai-roji', chunkId);
    }, justFinishedAt),
    [1, 2]
  );

  assert.ok(read('index.html').indexOf('做完 T1，再等 6 小時之後，先加入下一個 chunk') !== -1);
  assert.ok(read('js/group.js').indexOf('上一個 chunk 做完 T1，再等 6 小時之後先可以開始') !== -1);
  assert.ok(read('js/progress.js').indexOf("groupSlug + ':schedule-v2:'") !== -1);
});

test('schedule site continues Q60 and Q61 instead of returning to the single quiz home', function () {
  assert.ok(read('js/q60.js').indexOf('hooks.onPass') !== -1);
  assert.ok(read('js/q60.js').indexOf('index.html') === -1);
  assert.ok(read('js/q61.js').indexOf('hooks.onSkip') !== -1);
  assert.ok(read('js/q61.js').indexOf('暫時跳過') !== -1);
  assert.ok(read('js/q61.js').indexOf('index.html') === -1);
  assert.ok(read('js/group.js').indexOf('window.Q60') !== -1);
  assert.ok(read('js/group.js').indexOf('window.Q61') !== -1);
  assert.ok(read('group.html').indexOf('js/q60.js?v=20261229multihs') !== -1);
  assert.ok(read('group.html').indexOf('js/q61.js?v=20261229multihs') !== -1);
  assert.ok(read('README.md').indexOf('node test/practice-schedule-t4-t6.test.js') !== -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});

/**
 * Test-site practice group continues Larry's schedule through T4, T5, and T6.
 * T1-T3 order stays. T4 is Phase 1 parents. T5 is a special T: children first,
 * then parents. T6 is Phase 2 parents. Later waits multiply the previous gap by 1.5.
 * Existing T1-T3 sequence numbers stay 1-53 so stored progress is kept.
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
const T1 = ['Q51', 'Q50', 'Q56', 'Q49', 'Q6', 'Q52', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q59', 'Q34'];
const T2 = ['Q36', 'Q51', 'Q3', 'Q50', 'Q57', 'Q56', 'Q55', 'Q49', 'Q53', 'Q6', 'Q52', 'Q54', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q39', 'Q59', 'Q34'];
const T3 = ['Q51', 'Q50', 'Q56', 'Q49', 'Q6', 'Q52', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q59', 'Q34', 'Q36', 'Q3', 'Q57', 'Q55', 'Q53', 'Q54', 'Q39'];
const T4 = ['Q36', 'Q3', 'Q57', 'Q55', 'Q53', 'Q54', 'Q39'];
const T5 = ['Q36', 'Q3', 'Q57', 'Q55', 'Q53', 'Q54', 'Q4', 'Q44', 'Q59', 'Q34', 'Q60', 'Q61', 'Q39'];
const T6 = ['Q60', 'Q61', 'Q39'];
const ORDER = T1.concat(T2, T3, T4, T5, T6);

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

function finishThrough(state, lastSlot, stamps) {
  const next = {
    completedSequences: (state.completedSequences || []).slice(),
    t1FinishedAt: state.t1FinishedAt || null,
    t2FinishedAt: state.t2FinishedAt || null,
    t3FinishedAt: state.t3FinishedAt || null,
    t4FinishedAt: state.t4FinishedAt || null,
    t5FinishedAt: state.t5FinishedAt || null,
    t6FinishedAt: state.t6FinishedAt || null,
  };
  const slots = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'];
  const ranges = {
    T1: [1, 13],
    T2: [14, 33],
    T3: [34, 53],
    T4: [54, 60],
    T5: [61, 73],
    T6: [74, 76],
  };
  const lastIndex = slots.indexOf(lastSlot);
  for (let i = 0; i <= lastIndex; i++) {
    const slot = slots[i];
    const start = ranges[slot][0];
    const end = ranges[slot][1];
    for (let n = start; n <= end; n++) {
      if (next.completedSequences.indexOf(n) === -1) next.completedSequences.push(n);
    }
    const key = 't' + slot.slice(1) + 'FinishedAt';
    if (!next[key]) next[key] = stamps[slot];
  }
  return next;
}

test('T1-T3 stay 1-53, then T4, T5, and T6 follow the current schedule', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.strictEqual(ORDER.length, 76);
  assert.strictEqual(manifest.quizzes.length, 76);
  const sequenced = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(qNumbers(sequenced), ORDER);
  sequenced.forEach(function (row, index) {
    const q = ORDER[index];
    assert.strictEqual(row.sequence, index + 1, q);
    assert.strictEqual(row.quiz_id, CATALOG[q], q);
    assert.strictEqual(row.kind, 'chunk', q);
    assert.strictEqual(row.chunk_id, 1, q);
    assert.strictEqual(row.sentence, SENTENCE, q);
    const slot = index < 13 ? 'T1' : index < 33 ? 'T2' : index < 53 ? 'T3' : index < 60 ? 'T4' : index < 73 ? 'T5' : 'T6';
    assert.strictEqual(row.schedule_slot, slot, q + ' ' + row.sequence);
  });
  assert.deepStrictEqual(qNumbers(sequenced.filter(function (row) { return row.schedule_slot === 'T4'; })), T4);
  assert.deepStrictEqual(qNumbers(sequenced.filter(function (row) { return row.schedule_slot === 'T5'; })), T5);
  assert.deepStrictEqual(qNumbers(sequenced.filter(function (row) { return row.schedule_slot === 'T6'; })), T6);
  assert.deepStrictEqual(T5.slice(0, 10), ['Q36', 'Q3', 'Q57', 'Q55', 'Q53', 'Q54', 'Q4', 'Q44', 'Q59', 'Q34']);
  assert.deepStrictEqual(T5.slice(10), ['Q60', 'Q61', 'Q39']);
  ['Q6', 'Q4', 'Q7', 'Q33', 'Q44'].forEach(function (q) {
    sequenced.filter(function (row) { return row.q_number === q; }).forEach(function (row) {
      assert.strictEqual(row.chunk_id, 1, q);
      assert.ok(row.quiz_id.indexOf('goku') !== -1 || row.quiz_id.indexOf('roji-1') !== -1, row.quiz_id);
    });
  });
  const q60 = JSON.parse(read('data/quizzes/q60-goku-yifa-to-sounding-object-v1.json'));
  const q61 = JSON.parse(read('data/quizzes/q61-goku-sounding-object-to-speaking-v1.json'));
  assert.strictEqual(q60.q_number, 'Q60');
  assert.strictEqual(q60.chunk.text, '極く');
  assert.strictEqual(q60.objective, 'yifa_to_sounding_object');
  assert.strictEqual(q61.q_number, 'Q61');
  assert.strictEqual(q61.chunk.text, '極く');
  assert.strictEqual(q61.objective, 'sounding_object_to_speaking');
  const q51 = JSON.parse(read('data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json'));
  assert.strictEqual(q51.instruction, '');
});

test('T4 waits 13.5 hours after T3, T5 waits 20.25 hours after T4, T6 waits 30.375 hours after T5', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.strictEqual(Schedule.PRACTICE_T1_T2_WAIT_MS, 6 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_T2_T3_WAIT_MS, 9 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_T3_T4_WAIT_MS, 13.5 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_T4_T5_WAIT_MS, 20.25 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_T5_T6_WAIT_MS, 30.375 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.PRACTICE_T3_T4_WAIT_MS, Schedule.PRACTICE_T2_T3_WAIT_MS * 1.5);
  assert.strictEqual(Schedule.PRACTICE_T4_T5_WAIT_MS, Schedule.PRACTICE_T3_T4_WAIT_MS * 1.5);
  assert.strictEqual(Schedule.PRACTICE_T5_T6_WAIT_MS, Schedule.PRACTICE_T4_T5_WAIT_MS * 1.5);

  const stamps = {
    T1: '2026-12-20T04:00:00.000Z',
    T2: '2026-12-20T12:00:00.000Z',
    T3: '2026-12-20T22:00:00.000Z',
    T4: '2026-12-21T12:00:00.000Z',
    T5: '2026-12-22T10:00:00.000Z',
    T6: '2026-12-23T18:00:00.000Z',
  };
  const afterT3 = finishThrough({}, 'T3', stamps);
  const justT3 = Schedule.practiceSequenceGate(manifest.quizzes, afterT3, Date.parse(stamps.T3));
  assert.strictEqual(justT3.waitingFor, 'T4');
  assert.strictEqual(justT3.steps.length, 0);
  assert.ok(justT3.message.indexOf('T4 未到') !== -1);
  assert.ok(justT3.message.indexOf('T3 完成之後要等 13.5 小時') !== -1);
  const almostT4 = Date.parse(stamps.T3) + Schedule.PRACTICE_T3_T4_WAIT_MS - 1;
  assert.strictEqual(Schedule.practiceSequenceGate(manifest.quizzes, afterT3, almostT4).waitingFor, 'T4');
  const t4 = Schedule.practiceSequenceGate(
    manifest.quizzes,
    afterT3,
    Date.parse(stamps.T3) + Schedule.PRACTICE_T3_T4_WAIT_MS
  );
  assert.strictEqual(t4.slot, 'T4');
  assert.deepStrictEqual(qNumbers(t4.steps), T4);
  assert.deepStrictEqual(t4.steps.map(function (row) { return row.sequence; }), [54, 55, 56, 57, 58, 59, 60]);

  const afterT4 = finishThrough(afterT3, 'T4', stamps);
  const justT4 = Schedule.practiceSequenceGate(manifest.quizzes, afterT4, Date.parse(stamps.T4));
  assert.strictEqual(justT4.waitingFor, 'T5');
  assert.ok(justT4.message.indexOf('T5 未到') !== -1);
  assert.ok(justT4.message.indexOf('20.25 小時') !== -1);
  const t5 = Schedule.practiceSequenceGate(
    manifest.quizzes,
    afterT4,
    Date.parse(stamps.T4) + Schedule.PRACTICE_T4_T5_WAIT_MS
  );
  assert.strictEqual(t5.slot, 'T5');
  assert.deepStrictEqual(qNumbers(t5.steps), T5);
  assert.deepStrictEqual(t5.steps.map(function (row) { return row.sequence; }), [61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73]);

  const afterT5 = finishThrough(afterT4, 'T5', stamps);
  const justT5 = Schedule.practiceSequenceGate(manifest.quizzes, afterT5, Date.parse(stamps.T5));
  assert.strictEqual(justT5.waitingFor, 'T6');
  assert.ok(justT5.message.indexOf('T6 未到') !== -1);
  assert.ok(justT5.message.indexOf('30.375 小時') !== -1);
  const t6 = Schedule.practiceSequenceGate(
    manifest.quizzes,
    afterT5,
    Date.parse(stamps.T5) + Schedule.PRACTICE_T5_T6_WAIT_MS
  );
  assert.strictEqual(t6.slot, 'T6');
  assert.deepStrictEqual(qNumbers(t6.steps), T6);
  assert.deepStrictEqual(t6.steps.map(function (row) { return row.sequence; }), [74, 75, 76]);
});

test('existing T1-T3 progress is kept, and T4 starts only after the T3 wait', function () {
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
        completedSequences: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53],
        t1FinishedAt: '2026-12-20T04:00:00.000Z',
        t2FinishedAt: '2026-12-20T12:00:00.000Z',
        t3FinishedAt: '2026-12-20T22:00:00.000Z',
      },
    },
  });
  delete require.cache[require.resolve(path.join(root, 'js/progress.js'))];
  const Progress = require(path.join(root, 'js/progress.js'));
  const saved = Progress.getPracticeSlot('goku-semai-roji');
  assert.deepStrictEqual(saved.completedSequences, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53]);
  assert.strictEqual(saved.t1FinishedAt, '2026-12-20T04:00:00.000Z');
  assert.strictEqual(saved.t2FinishedAt, '2026-12-20T12:00:00.000Z');
  assert.strictEqual(saved.t3FinishedAt, '2026-12-20T22:00:00.000Z');
  assert.strictEqual(saved.t4FinishedAt, null);

  const manifest = JSON.parse(read('data/manifest.json'));
  const waiting = Schedule.practiceSequenceGate(
    manifest.quizzes,
    saved,
    Date.parse('2026-12-20T22:00:00.000Z') + Schedule.PRACTICE_T3_T4_WAIT_MS - 1
  );
  assert.strictEqual(waiting.waitingFor, 'T4');
  const ready = Schedule.practiceSequenceGate(
    manifest.quizzes,
    saved,
    Date.parse('2026-12-20T22:00:00.000Z') + Schedule.PRACTICE_T3_T4_WAIT_MS
  );
  assert.strictEqual(ready.slot, 'T4');
  assert.deepStrictEqual(qNumbers(ready.steps), T4);

  const merged = SyncMerge.mergeProgress(
    { quizzes: {}, chunks: {}, passages: {}, practiceSlots: { 'goku-semai-roji': saved } },
    { quizzes: {}, chunks: {}, passages: {}, practiceSlots: { 'goku-semai-roji': { completedSequences: [1, 2, 3], t1FinishedAt: '2026-12-20T04:00:00.000Z' } } }
  );
  assert.strictEqual(merged.practiceSlots['goku-semai-roji'].t3FinishedAt, '2026-12-20T22:00:00.000Z');
  assert.strictEqual(merged.practiceSlots['goku-semai-roji'].completedSequences.length, 53);
});

test('schedule site continues Q60 and Q61 instead of returning to the single quiz home', function () {
  assert.ok(read('js/q60.js').indexOf('hooks.onPass') !== -1);
  assert.ok(read('js/q60.js').indexOf('index.html') === -1);
  assert.ok(read('js/q61.js').indexOf('hooks.onSkip') !== -1);
  assert.ok(read('js/q61.js').indexOf('暫時跳過') !== -1);
  assert.ok(read('js/q61.js').indexOf('index.html') === -1);
  assert.ok(read('js/group.js').indexOf('window.Q60') !== -1);
  assert.ok(read('js/group.js').indexOf('window.Q61') !== -1);
  assert.ok(read('group.html').indexOf('js/q60.js?v=20261221semai') !== -1);
  assert.ok(read('group.html').indexOf('js/q61.js?v=20261221semai') !== -1);
  assert.ok(read('README.md').indexOf('node test/practice-schedule-t4-t6.test.js') !== -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});

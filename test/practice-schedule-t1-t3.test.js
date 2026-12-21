/**
 * Test-site practice group walks Larry's T1, then T2, then T3 schedule.
 * Repeats stay. Start shows only T1. T2 waits 6 hours after T1 finishes.
 * T3 waits 9 hours after T2 finishes. SRS waits and OBJECTIVE_PRACTICE_ORDER
 * do not reshuffle the order inside a T.
 *   node test/practice-schedule-t1-t3.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));
const SyncMerge = require(path.join(root, 'js/sync-merge.js'));

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CACHE = '20261221semai';
const Q10_ID = 'example-listen-roji-1-v1';
const Q10_FILE = 'data/quizzes/example-listen-roji-1-v1.json';
const Q10_AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/5b3efe68553e680fb8cd8edb102a56c72c9a8466/audio/chunk-example-goku.mp3';

const CATALOG = {
  Q51: { quiz_id: 'q51-goku-yifa-to-meaning-object-link-v1', file: 'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json', objective: 'yifa_to_meaning_object_link' },
  Q50: { quiz_id: 'q50-goku-combined-image-to-meaning-object-v1', file: 'data/quizzes/q50-goku-combined-image-to-meaning-object-v1.json', objective: 'combined_image_to_meaning_object' },
  Q56: { quiz_id: 'q56-goku-listen-sounding-pieces-combined-image-v1', file: 'data/quizzes/q56-goku-listen-sounding-pieces-combined-image-v1.json', objective: 'listen_sounding_pieces_combined_image' },
  Q49: { quiz_id: 'q49-goku-sounding-mnemonic-to-combined-image-v1', file: 'data/quizzes/q49-goku-sounding-mnemonic-to-combined-image-v1.json', objective: 'sounding_mnemonic_to_combined_image' },
  Q6: { quiz_id: 'sounding-roji-1-v1', file: 'data/quizzes/sounding-roji-1-v1.json', objective: 'pronunciation_sounding_select' },
  Q52: { quiz_id: 'q52-goku-sounding-short-to-sounding-split-link-v1', file: 'data/quizzes/q52-goku-sounding-short-to-sounding-split-link-v1.json', objective: 'sounding_short_to_sounding_split_link' },
  Q10: { quiz_id: Q10_ID, file: Q10_FILE, objective: 'example_sentences_listening' },
  Q44: { quiz_id: 'q44-hear-tap-goku-v1', file: 'data/quizzes/q44-hear-tap-goku-v1.json', objective: 'hear_and_tap' },
  Q33: { quiz_id: 'pronunciation-contrast-goku-v1', file: 'data/quizzes/pronunciation-contrast-goku-v1.json', objective: 'pronunciation_contrast' },
  Q4: { quiz_id: 'shadow-025-roji-1-v1', file: 'data/quizzes/shadow-025-roji-1-v1.json', objective: 'word_shadowing_025' },
  Q7: { quiz_id: 'shadow-05-roji-1-v1', file: 'data/quizzes/shadow-05-roji-1-v1.json', objective: 'tone_shadowing_05' },
  Q59: { quiz_id: 'q59-goku-passage-yifa-to-yue-example-v1', file: 'data/quizzes/q59-goku-passage-yifa-to-yue-example-v1.json', objective: 'passage_yifa_to_yue_example' },
  Q34: { quiz_id: 'yifa-to-spoken-target-goku-v1', file: 'data/quizzes/yifa-to-spoken-target-goku-v1.json', objective: 'yifa_to_spoken_target' },
  Q36: { quiz_id: 'yifa-to-yue-example-goku-v1', file: 'data/quizzes/yifa-to-yue-example-goku-v1.json', objective: 'yifa_to_yue_example' },
  Q3: { quiz_id: 'meaning-object-roji-1-v1', file: 'data/quizzes/meaning-object-roji-1-v1.json', objective: 'meaning_object_select_and_tap' },
  Q57: { quiz_id: 'q57-goku-combined-image-to-sounding-object-v1', file: 'data/quizzes/q57-goku-combined-image-to-sounding-object-v1.json', objective: 'combined_image_to_sounding_object' },
  Q55: { quiz_id: 'q55-goku-combined-image-to-sounding-short-bubbles-v1', file: 'data/quizzes/q55-goku-combined-image-to-sounding-short-bubbles-v1.json', objective: 'combined_image_to_sounding_short_bubbles' },
  Q53: { quiz_id: 'q53-goku-sounding-object-description-to-sounding-split-v1', file: 'data/quizzes/q53-goku-sounding-object-description-to-sounding-split-v1.json', objective: 'sounding_object_description_to_sounding_split' },
  Q54: { quiz_id: 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', file: 'data/quizzes/q54-goku-sounding-mnemonic-to-spoken-japanese-v1.json', objective: 'sounding_mnemonic_to_spoken_japanese' },
  Q39: { quiz_id: 'q39-cloze-speak-chunk-goku-v1', file: 'data/quizzes/q39-cloze-speak-chunk-goku-v1.json', objective: 'cloze_speak_chunk' },
};

const T1 = ['Q51', 'Q50', 'Q56', 'Q49', 'Q6', 'Q52', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q59', 'Q34'];
const T2 = ['Q36', 'Q51', 'Q3', 'Q50', 'Q57', 'Q56', 'Q55', 'Q49', 'Q53', 'Q6', 'Q52', 'Q54', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q39', 'Q59', 'Q34'];
const T3 = ['Q51', 'Q50', 'Q56', 'Q49', 'Q6', 'Q52', 'Q10', 'Q44', 'Q33', 'Q4', 'Q7', 'Q59', 'Q34', 'Q36', 'Q3', 'Q57', 'Q55', 'Q53', 'Q54', 'Q39'];
const ORDER = T1.concat(T2, T3);

const KEPT_OFF_LIST = [
  'data/quizzes/q51-goku-yifa-to-meaning-object-link-v1.json',
  'data/quizzes/q59-goku-passage-yifa-to-yue-example-v1.json',
  'data/quizzes/yifa-to-spoken-target-goku-v1.json',
  'data/quizzes/q58-goku-passage-yifa-to-scene-v1.json',
  'data/quizzes/q47-goku-native-meaning-to-meaning-object-v1.json',
  'data/quizzes/shadow-025-roji-2-v1.json',
  'data/quizzes/sounding-roji-2-v1.json',
  'data/quizzes/shadow-05-roji-2-v1.json',
  'data/quizzes/q44-hear-tap-semai-v1.json',
  'data/quizzes/pronunciation-contrast-semai-v1.json',
  'data/quizzes/meaning-object-roji-2-v1.json',
  'data/quizzes/q39-cloze-speak-chunk-semai-v1.json',
  'data/quizzes/yifa-to-yue-example-semai-v1.json',
];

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

function chunkText(quiz) {
  if (!quiz) return '';
  if (quiz.chunk && typeof quiz.chunk === 'object') return quiz.chunk.text || quiz.chunk.name || '';
  return quiz.chunk || '';
}

function installDom() {
  function ClassList(node) {
    this.node = node;
  }
  ClassList.prototype._parts = function () {
    return String(this.node.className || '').split(/\s+/).filter(Boolean);
  };
  ClassList.prototype.add = function (name) {
    const parts = this._parts();
    if (parts.indexOf(name) === -1) parts.push(name);
    this.node.className = parts.join(' ');
  };
  ClassList.prototype.remove = function (name) {
    this.node.className = this._parts().filter(function (part) { return part !== name; }).join(' ');
  };
  ClassList.prototype.contains = function (name) {
    return this._parts().indexOf(name) !== -1;
  };
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.classList = new ClassList(this);
    this.children = [];
    this.parentNode = null;
    this.hidden = false;
    this.disabled = false;
    this.type = '';
    this.controls = false;
    this.preload = '';
    this.src = '';
    this.currentTime = 0;
    this.playbackRate = 1;
    this.paused = true;
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this._text = '';
  }
  Object.defineProperty(Node.prototype, 'textContent', {
    get: function () { return this._text; },
    set: function (v) { this._text = v == null ? '' : String(v); },
  });
  Object.defineProperty(Node.prototype, 'innerHTML', {
    get: function () { return ''; },
    set: function () {
      this.children.forEach(function (child) { child.parentNode = null; });
      this.children = [];
    },
  });
  Node.prototype.appendChild = function (child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  };
  Node.prototype.removeChild = function (child) {
    this.children = this.children.filter(function (node) { return node !== child; });
    child.parentNode = null;
    return child;
  };
  Node.prototype.setAttribute = function (name, value) {
    this.attributes[name] = String(value);
    if (name === 'src') this.src = String(value);
  };
  Node.prototype.getAttribute = function (name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  };
  Node.prototype.addEventListener = function (type, fn) {
    this.listeners[type] = this.listeners[type] || [];
    this.listeners[type].push(fn);
  };
  Node.prototype.click = function () {
    (this.listeners.click || []).forEach(function (fn) { fn({ target: this }); }, this);
  };
  Node.prototype.querySelector = function () { return null; };
  Node.prototype.querySelectorAll = function () { return []; };
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    createTextNode: function (text) {
      const node = new Node('#text');
      node.textContent = text;
      return node;
    },
  };
  global.window = global;
}

function find(node, pred, out) {
  out = out || [];
  if (!node) return out;
  if (pred(node)) out.push(node);
  (node.children || []).forEach(function (child) { find(child, pred, out); });
  return out;
}

test('manifest is the 53-step T1 then T2 then T3 sequence, with repeats kept', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.strictEqual(ORDER.length, 53);
  assert.strictEqual(manifest.quizzes.length, 76);
  const sequenced = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.ok(sequenced);
  assert.deepStrictEqual(sequenced.slice(0, 53).map(function (row) { return row.q_number; }), ORDER);
  assert.deepStrictEqual(sequenced.slice(0, 53).map(function (row) { return row.quiz_id; }), ORDER.map(function (q) {
    return CATALOG[q].quiz_id;
  }));
  sequenced.slice(0, 53).forEach(function (row, index) {
    const q = ORDER[index];
    const spec = CATALOG[q];
    assert.strictEqual(row.sequence, index + 1, q);
    assert.strictEqual(row.quiz_id, spec.quiz_id, q);
    assert.strictEqual(row.file, spec.file, q);
    assert.strictEqual(row.objective, spec.objective, q);
    assert.strictEqual(row.kind, 'chunk', q);
    assert.strictEqual(row.chunk_id, 1, q);
    assert.strictEqual(row.sentence, SENTENCE, q);
    const slot = index < 13 ? 'T1' : index < 33 ? 'T2' : 'T3';
    assert.strictEqual(row.schedule_slot, slot, q);
  });
  assert.strictEqual(sequenced.filter(function (row) { return row.quiz_id === CATALOG.Q51.quiz_id; }).length, 3);
  assert.strictEqual(sequenced[0].quiz_id, CATALOG.Q51.quiz_id);
  assert.strictEqual(sequenced[13].quiz_id, CATALOG.Q36.quiz_id);
  assert.strictEqual(sequenced[14].quiz_id, CATALOG.Q51.quiz_id);
  assert.strictEqual(sequenced[33].quiz_id, CATALOG.Q51.quiz_id);
  assert.ok(!manifest.quizzes.some(function (row) {
    return row.quiz_id === 'q58-goku-passage-yifa-to-scene-v1' ||
      row.quiz_id === 'shadow-025-roji-2-v1' ||
      row.quiz_id === 'sounding-roji-2-v1' ||
      row.quiz_id === 'q44-hear-tap-semai-v1';
  }));
  assert.deepStrictEqual(sequenced.slice(53, 60).map(function (row) { return row.q_number; }), ['Q36', 'Q3', 'Q57', 'Q55', 'Q53', 'Q54', 'Q39']);
  assert.ok(sequenced.slice(53, 60).every(function (row) { return row.schedule_slot === 'T4'; }));
});

test('each scheduled file is that Q and chunk 極く, and removed list files stay on disk', function () {
  Object.keys(CATALOG).forEach(function (q) {
    const spec = CATALOG[q];
    const quiz = JSON.parse(read(spec.file));
    assert.strictEqual(quiz.quiz_id, spec.quiz_id, q);
    assert.strictEqual(quiz.objective, spec.objective, q);
    assert.strictEqual(chunkText(quiz), '極く', q);
    assert.strictEqual(quiz.sentence, SENTENCE, q);
  });
  KEPT_OFF_LIST.forEach(function (rel) {
    assert.ok(fs.existsSync(path.join(root, rel)), rel);
  });
  const q10 = JSON.parse(read(Q10_FILE));
  assert.strictEqual(q10.quiz_id, Q10_ID);
  assert.strictEqual(q10.objective, 'example_sentences_listening');
  assert.strictEqual(q10.slides.length, 1);
  assert.strictEqual(q10.slides[0].type, 'audio_listen');
  assert.strictEqual(q10.slides[0].self_check, true);
  assert.strictEqual(q10.slides[0].audio, Q10_AUDIO);
  assert.strictEqual(q10.slides[0].instruction, '請聆聽例句。');
  const q51 = JSON.parse(read(CATALOG.Q51.file));
  assert.strictEqual(q51.instruction, '');
  const q34 = JSON.parse(read(CATALOG.Q34.file));
  assert.strictEqual(q34.runtime_rules.self_check, true);
});

function qNumbers(rows) {
  return rows.map(function (row) { return row.q_number; });
}

function sequences(rows) {
  return rows.map(function (row) { return row.sequence; });
}

function finishSlot(state, slot, finishedAt) {
  const next = {
    completedSequences: (state.completedSequences || []).slice(),
    t1FinishedAt: state.t1FinishedAt || null,
    t2FinishedAt: state.t2FinishedAt || null,
    t3FinishedAt: state.t3FinishedAt || null,
  };
  const start = slot === 'T1' ? 1 : slot === 'T2' ? 14 : 34;
  const end = slot === 'T1' ? 13 : slot === 'T2' ? 33 : 53;
  for (let n = start; n <= end; n++) {
    if (next.completedSequences.indexOf(n) === -1) next.completedSequences.push(n);
  }
  if (slot === 'T1') next.t1FinishedAt = finishedAt;
  if (slot === 'T2') next.t2FinishedAt = finishedAt;
  if (slot === 'T3') next.t3FinishedAt = finishedAt;
  return next;
}

test('start shows only T1, and T2 stays hidden until 6 hours after T1 finishes', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const openedAt = Date.parse('2026-12-20T08:00:00+08:00');
  const start = Schedule.practiceSequenceGate(manifest.quizzes, {}, openedAt);
  assert.strictEqual(start.slot, 'T1');
  assert.strictEqual(start.waitingFor, null);
  assert.deepStrictEqual(qNumbers(start.steps), T1);
  assert.deepStrictEqual(sequences(start.steps), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
  assert.ok(start.steps.every(function (row) { return row.schedule_slot === 'T1'; }));

  const t1FinishedAt = '2026-12-20T04:00:00.000Z'; // 12:00 HKT, after the page was opened
  const afterT1 = finishSlot({}, 'T1', t1FinishedAt);
  const justFinished = Schedule.practiceSequenceGate(manifest.quizzes, afterT1, Date.parse(t1FinishedAt));
  assert.strictEqual(justFinished.waitingFor, 'T2');
  assert.strictEqual(justFinished.steps.length, 0);
  assert.ok(justFinished.message.indexOf('T2 未到') !== -1);
  assert.ok(justFinished.message.indexOf('6 小時') !== -1);

  const almost = Date.parse(t1FinishedAt) + Schedule.PRACTICE_T1_T2_WAIT_MS - 1;
  const stillWaiting = Schedule.practiceSequenceGate(manifest.quizzes, afterT1, almost);
  assert.strictEqual(stillWaiting.waitingFor, 'T2');
  assert.strictEqual(stillWaiting.steps.length, 0);
  assert.ok(!stillWaiting.steps.some(function (row) { return row.schedule_slot === 'T2'; }));

  // Clock starts at T1 finish, not at page open. Six hours after open is still waiting.
  const sixHoursAfterOpen = openedAt + Schedule.PRACTICE_T1_T2_WAIT_MS;
  const stillFromFinish = Schedule.practiceSequenceGate(manifest.quizzes, afterT1, sixHoursAfterOpen);
  assert.strictEqual(stillFromFinish.waitingFor, 'T2');

  const unlockedAt = Date.parse(t1FinishedAt) + Schedule.PRACTICE_T1_T2_WAIT_MS;
  const t2 = Schedule.practiceSequenceGate(manifest.quizzes, afterT1, unlockedAt);
  assert.strictEqual(t2.slot, 'T2');
  assert.strictEqual(t2.waitingFor, null);
  assert.deepStrictEqual(qNumbers(t2.steps), T2);
  assert.deepStrictEqual(sequences(t2.steps), [
    14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33,
  ]);
});

test('T3 stays hidden until 9 hours after T2 finishes, and each T keeps its order', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const t1FinishedAt = '2026-12-20T04:00:00.000Z';
  const t2FinishedAt = '2026-12-20T12:00:00.000Z';
  let state = finishSlot({}, 'T1', t1FinishedAt);
  state = finishSlot(state, 'T2', t2FinishedAt);

  const justFinished = Schedule.practiceSequenceGate(manifest.quizzes, state, Date.parse(t2FinishedAt));
  assert.strictEqual(justFinished.waitingFor, 'T3');
  assert.strictEqual(justFinished.steps.length, 0);
  assert.ok(justFinished.message.indexOf('T3 未到') !== -1);
  assert.ok(justFinished.message.indexOf('9 小時') !== -1);

  const almost = Date.parse(t2FinishedAt) + Schedule.PRACTICE_T2_T3_WAIT_MS - 1;
  const stillWaiting = Schedule.practiceSequenceGate(manifest.quizzes, state, almost);
  assert.strictEqual(stillWaiting.waitingFor, 'T3');
  assert.ok(!stillWaiting.steps.some(function (row) { return row.schedule_slot === 'T3'; }));

  const unlockedAt = Date.parse(t2FinishedAt) + Schedule.PRACTICE_T2_T3_WAIT_MS;
  const t3 = Schedule.practiceSequenceGate(manifest.quizzes, state, unlockedAt);
  assert.strictEqual(t3.slot, 'T3');
  assert.deepStrictEqual(qNumbers(t3.steps), T3);
  assert.deepStrictEqual(sequences(t3.steps), [
    34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53,
  ]);
  assert.deepStrictEqual(qNumbers(t3.steps).slice(13), ['Q36', 'Q3', 'Q57', 'Q55', 'Q53', 'Q54', 'Q39']);
});

test('slot finish times and completed steps survive a progress reload and sync merge', function () {
  const store = {};
  global.localStorage = {
    getItem: function (key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
    setItem: function (key, value) { store[key] = String(value); },
    removeItem: function (key) { delete store[key]; },
  };
  delete require.cache[require.resolve(path.join(root, 'js/progress.js'))];
  const Progress = require(path.join(root, 'js/progress.js'));
  const slug = 'goku-semai-roji';
  const t1Seqs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  t1Seqs.forEach(function (seq, index) {
    const stamp = index === t1Seqs.length - 1 ? '2026-12-20T04:00:00.000Z' : '2026-12-20T03:00:00.000Z';
    Progress.markPracticeSequenceStep(slug, seq, 'T1', t1Seqs, stamp);
  });
  const saved = JSON.parse(store[Progress.KEY]);
  assert.deepStrictEqual(saved.practiceSlots[slug].completedSequences, t1Seqs);
  assert.strictEqual(saved.practiceSlots[slug].t1FinishedAt, '2026-12-20T04:00:00.000Z');

  delete require.cache[require.resolve(path.join(root, 'js/progress.js'))];
  const Reloaded = require(path.join(root, 'js/progress.js'));
  const reloaded = Reloaded.getPracticeSlot(slug);
  assert.deepStrictEqual(reloaded.completedSequences, t1Seqs);
  assert.strictEqual(reloaded.t1FinishedAt, '2026-12-20T04:00:00.000Z');

  const manifest = JSON.parse(read('data/manifest.json'));
  const waiting = Schedule.practiceSequenceGate(
    manifest.quizzes,
    reloaded,
    Date.parse('2026-12-20T09:59:59.000Z')
  );
  assert.strictEqual(waiting.waitingFor, 'T2');
  const ready = Schedule.practiceSequenceGate(
    manifest.quizzes,
    reloaded,
    Date.parse('2026-12-20T10:00:00.000Z')
  );
  assert.strictEqual(ready.slot, 'T2');
  assert.deepStrictEqual(qNumbers(ready.steps), T2);

  const merged = SyncMerge.mergeProgress(
    { quizzes: {}, chunks: {}, passages: {}, practiceSlots: saved.practiceSlots },
    { quizzes: { 'q51-goku-yifa-to-meaning-object-link-v1': { completedStages: ['T1'], lastReviewedAt: '2026-12-20T04:00:00.000Z' } }, chunks: {}, passages: {} }
  );
  assert.strictEqual(merged.practiceSlots[slug].t1FinishedAt, '2026-12-20T04:00:00.000Z');
  assert.deepStrictEqual(merged.practiceSlots[slug].completedSequences, t1Seqs);
  assert.strictEqual(SyncMerge.isProgressEmpty({ practiceSlots: saved.practiceSlots }), false);
});

test('practice queue ignores SRS dues, completed stages, and old sort', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf('Schedule.fixedPracticeSequence(groupQuizzes)') !== -1);
  assert.ok(groupJs.indexOf('Schedule.practiceSequenceGate') !== -1);
  assert.ok(groupJs.indexOf('Progress.markPracticeSequenceStep') !== -1);
  assert.ok(groupJs.indexOf('if (practiceSequence)') !== -1);
  assert.ok(read('js/app.js').indexOf('Schedule.practiceSequenceGate') !== -1);
  const shuffled = manifest.quizzes.slice().reverse();
  const sequenced = Schedule.fixedPracticeSequence(shuffled);
  assert.deepStrictEqual(sequenced.map(function (row) { return row.sequence; }), sequenced.map(function (_, i) { return i + 1; }));
  const now = Date.parse('2026-12-20T12:00:00+08:00');
  const srsDue = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: { stageIndex: 4, lastCompletedAt: new Date(now - 60 * 1000).toISOString() },
      completedStages: ['T01', 'T02', 'T03', 'T1'],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  assert.ok(srsDue.length < 76, 'SRS would hide already practiced steps');
  const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.strictEqual(presented.length, 76);
  assert.strictEqual(presented[0].q_number, 'Q51');
  assert.strictEqual(presented[14].q_number, 'Q51');
  const oldSorted = manifest.quizzes.slice();
  oldSorted.sort(function (a, b) { return Schedule.compareDueQueueItems({ meta: a }, { meta: b }); });
  assert.notDeepStrictEqual(oldSorted.map(function (row) { return row.quiz_id; }), presented.map(function (row) { return row.quiz_id; }));
  const scheduleText = read('data/schedule.json');
  const mainSchedule = require('child_process').execFileSync(
    'git',
    ['show', 'main:data/schedule.json'],
    { cwd: root, encoding: 'utf8' }
  );
  assert.strictEqual(scheduleText, mainSchedule);
});

test('Q10 runner plays the existing audio_listen self-check slide', function () {
  installDom();
  const quiz = JSON.parse(read(Q10_FILE));
  const host = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, host, {
    onPass: function () { passed += 1; },
  });
  const instruction = find(host, function (node) { return node.className === 'instruction'; })[0];
  assert.ok(instruction);
  assert.strictEqual(instruction.textContent, '請聆聽例句。');
  const status = find(host, function (node) { return node.className === 'quiz-status'; })[0];
  assert.ok(status);
  assert.ok(status.textContent.indexOf('例句聆聽') !== -1);
  assert.ok(status.textContent.indexOf('example_sentences_listening') === -1);
  const audio = find(host, function (node) { return node.tagName === 'AUDIO'; })[0];
  assert.ok(audio);
  assert.strictEqual(audio.src, Q10_AUDIO);
  const gloss = find(host, function (node) { return String(node.className).indexOf('example-l1') !== -1; })[0];
  assert.ok(gloss);
  assert.ok(gloss.textContent.indexOf('呢條巷極其窄') !== -1);
  const ok = find(host, function (node) { return node.tagName === 'BUTTON' && node.textContent === '✓ 通過'; })[0];
  const retry = find(host, function (node) { return node.tagName === 'BUTTON' && node.textContent === '✗ 再試'; })[0];
  assert.ok(ok);
  assert.ok(retry);
  retry.click();
  const feedback = find(host, function (node) { return String(node.className).indexOf('quiz-feedback') !== -1; })[0];
  assert.ok(feedback);
  assert.strictEqual(feedback.textContent, '再聽一次');
  assert.strictEqual(passed, 0);
  ok.click();
  assert.strictEqual(feedback.textContent, '正確！');
});

test('cache query and group page load the new sequence assets', function () {
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  assert.ok(read('group.html').indexOf('js/group.js?v=20261221okuni2') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('js/progress.js?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('example-listen-roji-1-') !== -1") !== -1);
  assert.ok(read('README.md').indexOf('node test/practice-schedule-t1-t3.test.js') !== -1);
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});

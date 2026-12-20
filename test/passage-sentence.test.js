/**
 * Passage key migration (P2) and the empty Sentence shell (P3).
 *   node test/passage-sentence.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const failed = [];

function test(name, fn) {
  try {
    fn();
    console.log('ok  ' + name);
  } catch (err) {
    failed.push(name);
    console.error('FAIL ' + name);
    console.error(err && err.stack ? err.stack : err);
  }
}

function installLocalStorage() {
  const store = Object.create(null);
  global.localStorage = {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      store[key] = String(value);
    },
    removeItem(key) {
      delete store[key];
    },
  };
  return store;
}

const store = installLocalStorage();
const Schedule = require(path.join(root, 'js/schedule.js'));
const SyncMerge = require(path.join(root, 'js/sync-merge.js'));
const Progress = require(path.join(root, 'js/progress.js'));

const schedule = JSON.parse(fs.readFileSync(path.join(root, 'data/schedule.json'), 'utf8'));
const groups = JSON.parse(fs.readFileSync(path.join(root, 'data/groups.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/manifest.json'), 'utf8'));

const PASSAGE_OBJECTIVES = [
  'whole_sentence_listening',
  'sentence_segment_shadowing',
  'sequence_training',
  'listen_sequence_training',
];

function readProgress() {
  return JSON.parse(store[Progress.KEY]);
}

function chunkStyleThroughT30() {
  const labels = ['T01', 'T02', 'T03'];
  for (let i = 1; i <= 30; i++) labels.push('T' + i);
  return labels;
}

const SENTENCE_STAGES = chunkStyleThroughT30();
const SENTENCE_SCHEDULE = {
  sentence_listen_to_l1: SENTENCE_STAGES,
  sentence_l1_palace_multi_tap: SENTENCE_STAGES,
  sentence_shadowing_125: SENTENCE_STAGES,
  sentence_shadowing_075: SENTENCE_STAGES,
  sentence_discourse_mcq: SENTENCE_STAGES,
  sentence_example_sentences_listening: SENTENCE_STAGES,
  sentence_usage_feature_judgment: SENTENCE_STAGES,
  sentence_minimal_pair_grouping: SENTENCE_STAGES,
};
const SENTENCE_OBJECTIVES_WITH_QUIZZES = [
  'sentence_listen_to_l1',
  'sentence_l1_palace_multi_tap',
  'sentence_shadowing_125',
  'sentence_shadowing_075',
  'sentence_discourse_mcq',
];

test('shipped schedule keeps passage objectives and Q20–Q27 on the sentence layer', function () {
  assert.deepStrictEqual(Object.keys(schedule.passage_schedule).sort(), PASSAGE_OBJECTIVES.slice().sort());
  assert.deepStrictEqual(schedule.sentence_schedule, SENTENCE_SCHEDULE);
  assert.deepStrictEqual(schedule.chunk_schedule.loci_description_tap, ['T01', 'T02', 'T03', 'T1', 'T3', 'T6', 'T9']);
  assert.deepStrictEqual(schedule.passage_schedule.whole_sentence_listening[0], 'T+3');
  assert.ok(schedule.notes.indexOf('under-chunk gate') !== -1);
  assert.ok(schedule.notes.indexOf('Sentence spacing matches chunk') !== -1);
  assert.ok(schedule.notes.indexOf('passage_schedule is unchanged') !== -1);
  assert.ok(schedule.notes.indexOf('left dense') !== -1);
  PASSAGE_OBJECTIVES.forEach(function (key) {
    assert.ok(!schedule.sentence_schedule[key], key);
  });
  Object.keys(SENTENCE_SCHEDULE).forEach(function (key) {
    assert.ok(!schedule.passage_schedule[key], key);
    assert.deepStrictEqual(schedule.sentence_schedule[key], SENTENCE_STAGES, key);
    const hasQuiz = manifest.quizzes.some(function (q) { return q.objective === key; });
    assert.strictEqual(hasQuiz, false, key);
  });
  assert.deepStrictEqual(
    Schedule.passageScheduleTable(schedule),
    schedule.passage_schedule
  );
  assert.deepStrictEqual(Schedule.sentenceScheduleTable(schedule), SENTENCE_SCHEDULE);
  const labels = Schedule.sentenceUnitStageLabels(schedule);
  assert.deepStrictEqual(labels, SENTENCE_STAGES);
  assert.deepStrictEqual(labels, Schedule.chunkStageLabels(30));
  assert.strictEqual(Schedule.chunkStageLabels().length, 22);
  assert.strictEqual(Schedule.chunkStageLabels()[21], 'T19');
  const now = Date.parse('2026-11-03T00:00:00.000Z');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const later = { stageIndex: 1, lastCompletedAt: '2020-01-01T00:00:00.000Z' };
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_listen_to_l1',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: fresh,
    completedStages: [],
    now: now,
  }), ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_l1_palace_multi_tap',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: later,
    completedStages: [],
    now: now,
  }), ['T02']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_example_sentences_listening',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: fresh,
    completedStages: [],
    now: now,
  }), ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_listen_to_l1',
    kind: 'passage',
    schedule: schedule,
    passageState: fresh,
    completedStages: [],
    now: now,
  }), []);
});

test('legacy sentence_schedule still drives passage dues and not the new sentence kind', function () {
  const legacy = {
    sentence_schedule: {
      whole_sentence_listening: ['T+3'],
      sentence_segment_shadowing: ['T+1'],
    },
  };
  assert.deepStrictEqual(Schedule.passageScheduleTable(legacy), legacy.sentence_schedule);
  assert.deepStrictEqual(Schedule.sentenceScheduleTable(legacy), {});
  const now = Date.parse('2026-11-03T00:00:00.000Z');
  const onlyListening = {
    sentence_schedule: { whole_sentence_listening: ['T+3'] },
  };
  const passageDue = Schedule.dueStages({
    objective: 'whole_sentence_listening',
    kind: 'passage',
    schedule: onlyListening,
    passageState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
  });
  assert.deepStrictEqual(passageDue, ['T+3']);
  const sentenceDue = Schedule.dueStages({
    objective: 'whole_sentence_listening',
    kind: 'sentence',
    schedule: legacy,
    sentenceUnitState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
  });
  assert.deepStrictEqual(sentenceDue, []);
});

test('passage_schedule wins over a leftover sentence_schedule', function () {
  const mixed = {
    passage_schedule: { whole_sentence_listening: ['T+6'] },
    sentence_schedule: { whole_sentence_listening: ['T+3'], sentence_shell_smoke: ['T+1'] },
  };
  const now = Date.parse('2026-11-03T00:00:00.000Z');
  assert.deepStrictEqual(
    Schedule.dueStages({
      objective: 'whole_sentence_listening',
      kind: 'passage',
      schedule: mixed,
      passageState: { stageIndex: 0, lastCompletedAt: null },
      completedStages: [],
      now: now,
    }),
    ['T+6']
  );
  assert.deepStrictEqual(
    Schedule.dueStages({
      objective: 'sentence_shell_smoke',
      kind: 'sentence',
      schedule: mixed,
      sentenceUnitState: { stageIndex: 0, lastCompletedAt: null },
      completedStages: [],
      now: now,
    }),
    ['T+1']
  );
  assert.deepStrictEqual(
    Schedule.dueStages({
      objective: 'whole_sentence_listening',
      kind: 'sentence',
      schedule: mixed,
      sentenceUnitState: { stageIndex: 0, lastCompletedAt: null },
      completedStages: [],
      now: now,
    }),
    []
  );
});

test('live passage quizzes are due on kind passage and the smoke shell is not', function () {
  const now = Date.parse('2026-11-03T00:00:00.000Z');
  const listening = Schedule.dueStages({
    objective: 'whole_sentence_listening',
    kind: 'passage',
    schedule: schedule,
    passageState: { stageIndex: 2, lastCompletedAt: '2020-01-01T00:00:00.000Z' },
    completedStages: [],
    now: now,
  });
  assert.deepStrictEqual(listening, ['T+3']);
  const shadow = Schedule.dueStages({
    objective: 'sentence_segment_shadowing',
    kind: 'passage',
    schedule: schedule,
    passageState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
  });
  assert.deepStrictEqual(shadow, ['T+1']);
  const chunk = Schedule.dueStages({
    objective: 'loci_description_tap',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
  });
  assert.deepStrictEqual(chunk, ['T01']);
  const smoke = Schedule.dueStages({
    objective: 'sentence_shell_smoke',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
  });
  assert.deepStrictEqual(smoke, []);
});

test('shipped quiz bank keeps Q46 on disk and off the manifest, with no sentence quizzes', function () {
  assert.ok(groups.groups.length >= 1);
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q46-listen-sequence-roji-v1' || q.objective === 'listen_sequence_training';
  }));
  manifest.quizzes.forEach(function (q) {
    assert.ok(q.kind !== 'passage' && q.kind !== 'sentence', q.quiz_id);
  });
  const quizFiles = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.endsWith('.json');
  });
  assert.ok(quizFiles.length >= 1);
  quizFiles.forEach(function (name) {
    const quiz = JSON.parse(fs.readFileSync(path.join(root, 'data/quizzes', name), 'utf8'));
    assert.ok(quiz.objective !== 'whole_sentence_listening', name);
    assert.ok(quiz.objective !== 'sentence_segment_shadowing', name);
    if (name === 'q46-listen-sequence-roji-v1.json') {
      assert.strictEqual(quiz.objective, 'listen_sequence_training');
      assert.strictEqual(quiz.slides[0].sequence.length, 10);
      return;
    }
    assert.ok(quiz.chunk && quiz.chunk.id != null, name);
  });
});

test('chunk-boundary-wins joins a synthetic sentence and not live text', function () {
  const group = {
    sentence: 'alpha beta。gamma。',
    chunks: [
      { id: 1, text: 'alpha' },
      { id: 2, text: 'beta' },
      { id: 3, text: 'gamma' },
    ],
    sentences: [
      { id: 's1', text: 'alpha beta。', chunk_ids: [1, 2], l1: 'one' },
      { id: 's2', text: 'gamma。', chunk_ids: [3], l1: 'two' },
    ],
  };
  assert.strictEqual(group.chunks.length, 3);
  const byId = new Map(group.chunks.map((c) => [c.id, c]));
  const seen = new Set();
  const glueRe = /^[\s、。？！，,!？?]*$/;
  group.sentences.forEach((sentence) => {
    assert.ok(sentence.id);
    assert.ok(Array.isArray(sentence.chunk_ids) && sentence.chunk_ids.length);
    let rest = sentence.text;
    sentence.chunk_ids.forEach((id) => {
      assert.ok(!seen.has(id), 'chunk ' + id + ' is in two sentences');
      seen.add(id);
      const chunk = byId.get(id);
      assert.ok(chunk, 'missing chunk ' + id);
      const idx = rest.indexOf(chunk.text);
      assert.ok(idx >= 0, 'chunk text missing from ' + sentence.id);
      assert.ok(glueRe.test(rest.slice(0, idx)), 'glue before ' + chunk.text);
      rest = rest.slice(idx + chunk.text.length);
    });
    assert.ok(glueRe.test(rest), 'trailing glue ' + rest);
  });
  assert.strictEqual(seen.size, group.chunks.length);
  assert.strictEqual(group.sentences.map((s) => s.text).join(''), group.sentence);
  const parts = [];
  let buf = '';
  for (const ch of group.sentence) {
    buf += ch;
    if (ch === '。' || ch === '？' || ch === '！') {
      parts.push(buf);
      buf = '';
    }
  }
  if (buf) parts.push(buf);
  assert.deepStrictEqual(parts, group.sentences.map((s) => s.text));
  assert.ok(group.sentences.every((s) => typeof s.l1 === 'string' && s.l1));
});

test('legacy progress.sentences migrates on load and advance keeps the mirror', function () {
  store[Progress.KEY] = JSON.stringify({
    quizzes: { 'whole-listen': { completedStages: ['T+3'], lastReviewedAt: '2026-10-01T00:00:00.000Z' } },
    chunks: { 'yoyaku-shitenai:1': { stageIndex: 2, lastCompletedAt: '2026-10-01T00:00:00.000Z' } },
    sentences: {
      'yoyaku-shitenai': { stageIndex: 4, lastCompletedAt: '2026-10-02T00:00:00.000Z' },
    },
  });
  const loaded = Progress.getPassage('yoyaku-shitenai');
  assert.strictEqual(loaded.stageIndex, 4);
  assert.strictEqual(Progress.getSentence('yoyaku-shitenai').stageIndex, 4);
  const saved = readProgress();
  assert.strictEqual(saved.passages['yoyaku-shitenai'].stageIndex, 4);
  assert.strictEqual(saved.sentences['yoyaku-shitenai'].stageIndex, 4);
  assert.strictEqual(saved.chunks['yoyaku-shitenai:1'].stageIndex, 2);
  const next = Progress.advancePassage('yoyaku-shitenai', '2026-11-03T00:00:00.000Z');
  assert.strictEqual(next.stageIndex, 5);
  const after = readProgress();
  assert.strictEqual(after.passages['yoyaku-shitenai'].stageIndex, 5);
  assert.strictEqual(after.sentences['yoyaku-shitenai'].stageIndex, 5);
  assert.strictEqual(after.chunks['yoyaku-shitenai:1'].stageIndex, 2);
  const unit = Progress.advanceSentenceUnit('yoyaku-shitenai', 's1', '2026-11-03T00:00:00.000Z');
  assert.strictEqual(unit.stageIndex, 1);
  const both = readProgress();
  assert.strictEqual(both.passages['yoyaku-shitenai'].stageIndex, 5);
  assert.strictEqual(both.sentenceUnits['yoyaku-shitenai:s1'].stageIndex, 1);
  assert.strictEqual(SyncMerge.normalizeProgress(both).passages['yoyaku-shitenai'].stageIndex, 5);
  const frozen = store[Progress.KEY];
  Progress.getPassage('yoyaku-shitenai');
  Progress.getSentenceUnit('yoyaku-shitenai', 's1');
  assert.strictEqual(store[Progress.KEY], frozen);
});

test('manifest has no sentence-layer quizzes; a fresh sentence unit is still due at T01', function () {
  const now = Date.parse('2026-11-03T00:00:00.000Z');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  assert.strictEqual(manifest.quizzes.length, 76);
  const liveObjectives = {};
  manifest.quizzes.forEach(function (q) {
    liveObjectives[q.objective] = true;
    if (q.quiz_id === 'q46-listen-sequence-roji-v1') assert.strictEqual(q.kind, 'passage');
    else assert.strictEqual(q.kind, 'chunk');
  });
  assert.ok(Object.keys(liveObjectives).indexOf('passage_yifa_to_yue_example') !== -1);
  assert.ok(Object.keys(liveObjectives).indexOf('yifa_to_meaning_object_link') !== -1);
  assert.ok(Object.keys(liveObjectives).indexOf('yifa_to_spoken_target') !== -1);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'native_meaning_to_meaning_object'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.native_meaning_to_meaning_object, ['T01']);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'type3_same_utterance'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.type3_same_utterance, ['T01']);
  assert.ok(manifest.quizzes.some(function (q) { return q.objective === 'hear_and_tap' && q.quiz_id === 'q44-hear-tap-goku-v1'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.hear_and_tap, ['T01']);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'concept_bubbles'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.concept_bubbles, ['T01']);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'sounding_to_sounding_mnemonic'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_sounding_mnemonic, ['T01']);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'sounding_to_meaning'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_meaning, ['T01']);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'mixed_stem_to_chunk_meaning'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.mixed_stem_to_chunk_meaning, ['T01']);
  assert.ok(manifest.quizzes.some(function (q) { return q.objective === 'cloze_speak_chunk' && q.quiz_id === 'q39-cloze-speak-chunk-goku-v1'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.cloze_speak_chunk, ['T01']);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'yifa_grid_memory_palace'; }));
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'yifa_to_mixed_sentence_pick'; }));
  assert.ok(manifest.quizzes.some(function (q) { return q.objective === 'passage_yifa_to_yue_example'; }));
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'passage_yifa_to_scene'; }));
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'mixed_sentence_to_yifa_classification'; }));
  assert.deepStrictEqual(manifest.quizzes.map(function (q) { return q.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  [
    'q37-goku-mixed-classify-v1',
    'q37-semai-mixed-classify-v1',
    'q37-rojino-mixed-classify-v1',
    'q37-okuni-mixed-classify-v1',
    'q37-hissorito-mixed-classify-v1',
    'q37-aru-mixed-classify-v1',
    'q37-misede-mixed-classify-v1',
    'q37-sukoshidemo-mixed-classify-v1',
    'q37-kiwonukuto-mixed-classify-v1',
    'q37-miotoshiteshimau-mixed-classify-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
  });
  [
    'q37-goku-mixed-pick-v2',
    'q37-semai-mixed-pick-v2',
    'q37-rojino-mixed-pick-v2',
    'q37-okuni-mixed-pick-v2',
    'q37-hissorito-mixed-pick-v2',
    'q37-aru-mixed-pick-v2',
    'q37-misede-mixed-pick-v2',
    'q37-sukoshidemo-mixed-pick-v2',
    'q37-kiwonukuto-mixed-pick-v2',
    'q37-miotoshiteshimau-mixed-pick-v2',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (q) { return q.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.objective === 'name_to_spoken_target' ||
      String(q.quiz_id).indexOf('name-to-spoken-target-') === 0;
  }));
  assert.ok(manifest.quizzes.some(function (q) {
    return q.objective === 'yifa_to_spoken_target' &&
      q.quiz_id === 'yifa-to-spoken-target-goku-v1';
  }));
  assert.strictEqual(manifest.quizzes.filter(function (q) {
    return q.objective === 'form_familiarity';
  }).length, 0);
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'handwriting_shadowing'; }));
  assert.ok(!manifest.quizzes.some(function (q) { return q.objective === 'sentence_listen_to_l1'; }));
  assert.deepStrictEqual(manifest.quizzes.filter(function (q) {
    return q.kind === 'passage';
  }).map(function (q) { return q.quiz_id; }), []);
  assert.ok(!manifest.quizzes.some(function (q) { return q.kind === 'sentence'; }));
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_listen_to_l1',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: fresh,
    completedStages: [],
    now: now,
  }), ['T01']);
});

test('a lower passages cursor does not wipe a further legacy sentences cursor', function () {
  store[Progress.KEY] = JSON.stringify({
    quizzes: {},
    chunks: {},
    passages: { ebi: { stageIndex: 1, lastCompletedAt: '2026-10-01T00:00:00.000Z' } },
    sentences: { ebi: { stageIndex: 6, lastCompletedAt: '2026-10-08T00:00:00.000Z' } },
  });
  assert.strictEqual(Progress.getPassage('ebi').stageIndex, 6);
  assert.strictEqual(readProgress().sentences.ebi.stageIndex, 6);
});

test('sentence spacing follows chunk waits; passage stays on 1 day', function () {
  const now = Date.parse('2026-11-10T04:30:00+08:00');
  assert.strictEqual(Schedule.chunkWaitAfterStage(0), Schedule.HOUR_MS);
  assert.strictEqual(Schedule.chunkWaitAfterStage(1), 3 * Schedule.HOUR_MS);
  assert.strictEqual(Schedule.chunkWaitAfterStage(2), Schedule.DAY_MS);
  assert.strictEqual(Schedule.chunkWaitAfterStage(3), 1.5 * Schedule.DAY_MS);
  assert.strictEqual(Schedule.chunkWaitAfterStage(4), 2.25 * Schedule.DAY_MS);
  assert.strictEqual(Schedule.chunkWaitAfterStage(5), 2.25 * 1.5 * Schedule.DAY_MS);
  function at(stageIndex, ageMs) {
    return {
      stageIndex: stageIndex,
      lastCompletedAt: new Date(now - ageMs).toISOString(),
    };
  }
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(1, 30 * 60 * 1000), now), false);
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(1, Schedule.HOUR_MS), now), true);
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(2, Schedule.HOUR_MS), now), false);
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(2, 3 * Schedule.HOUR_MS), now), true);
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(3, Schedule.HOUR_MS), now), false);
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(3, Schedule.DAY_MS), now), true);
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(4, Schedule.DAY_MS), now), false);
  assert.strictEqual(Schedule.isSentenceUnitStageReady(at(4, 1.5 * Schedule.DAY_MS), now), true);
  assert.strictEqual(Schedule.isPassageStageReady(at(1, Schedule.HOUR_MS), now), false);
  assert.strictEqual(Schedule.isPassageStageReady(at(1, Schedule.DAY_MS), now), true);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_listen_to_l1',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: at(1, 30 * 60 * 1000),
    completedStages: [],
    now: now,
  }), []);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_listen_to_l1',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: at(1, Schedule.HOUR_MS),
    completedStages: [],
    now: now,
  }), ['T02']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'whole_sentence_listening',
    kind: 'passage',
    schedule: schedule,
    passageState: at(1, Schedule.HOUR_MS),
    completedStages: [],
    now: now,
  }), []);
});

test('sentence layer stays closed while any Keep chunk is still in dense', function () {
  const now = Date.parse('2026-11-10T04:30:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const chunks = [
    { id: 1, text: 'keep' },
    { id: 2, text: 'skip', skip: true },
    { id: 3, text: 'reuse', already_introduced: true },
  ];
  const sentence = { id: 's1', chunk_ids: [1, 2, 3] };
  const getFresh = function () { return fresh; };
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(sentence, chunks, getFresh, now), false);
  assert.strictEqual(Schedule.chunkHasLeftDense(chunks[1], fresh, now), true);
  assert.strictEqual(Schedule.chunkHasLeftDense(chunks[2], fresh, now), true);
  assert.strictEqual(Schedule.chunkHasLeftDense({ id: 9, shared_with_prior_group: 'other' }, fresh, now), true);
  assert.strictEqual(
    Schedule.chunkHasLeftDense(chunks[0], { stageIndex: 2, lastCompletedAt: new Date(now).toISOString() }, now),
    false
  );
  assert.strictEqual(
    Schedule.chunkHasLeftDense(chunks[0], { stageIndex: 3, lastCompletedAt: new Date(now).toISOString() }, now),
    false
  );
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_listen_to_l1',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: fresh,
    completedStages: [],
    now: now,
    underChunksLeftDense: false,
  }), []);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_discourse_mcq',
    kind: 'sentence',
    schedule: schedule,
    sentenceUnitState: fresh,
    completedStages: [],
    now: now,
    underChunkGate: { sentence: sentence, chunks: chunks, getChunkState: getFresh },
  }), []);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'whole_sentence_listening',
    kind: 'passage',
    schedule: schedule,
    passageState: { stageIndex: 2, lastCompletedAt: '2020-01-01T00:00:00.000Z' },
    completedStages: [],
    now: now,
    underChunkGate: { sentence: sentence, chunks: chunks, getChunkState: getFresh },
  }), ['T+3']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'loci_description_tap',
    kind: 'chunk',
    schedule: schedule,
    chunkState: fresh,
    completedStages: [],
    now: now,
    admitted: true,
    underChunkGate: { sentence: sentence, chunks: chunks, getChunkState: getFresh },
  }), ['T01']);
  const bothKeep = { id: 's2', chunk_ids: [1, 4] };
  const mixed = chunks.concat([{ id: 4, text: 'other' }]);
  const oneLeft = function (id) {
    if (id === 1) return { stageIndex: 4, lastCompletedAt: null };
    return { stageIndex: 1, lastCompletedAt: null };
  };
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(bothKeep, mixed, oneLeft, now), false);
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense({ id: 'empty', chunk_ids: [] }, chunks, getFresh, now), true);
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(null, chunks, getFresh, now), false);
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense({ id: 'missing', chunk_ids: [99] }, chunks, getFresh, now), false);
});

test('sentence layer admits after every Keep chunk has left dense', function () {
  const now = Date.parse('2026-11-10T04:30:00+08:00');
  const group = {
    chunks: [
      { id: 1, text: 'keep' },
      { id: 2, text: 'skip', skip: true },
      { id: 3, text: 'old', already_introduced: true },
    ],
  };
  const s1 = { id: 's1', chunk_ids: [1, 2, 3] };
  const s2 = { id: 's2', chunk_ids: [2, 3] };
  assert.deepStrictEqual(s1.chunk_ids, [1, 2, 3]);
  const fresh = function () { return { stageIndex: 0, lastCompletedAt: null }; };
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(s1, group.chunks, fresh, now), false);
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(s2, group.chunks, fresh, now), true);
  const justFinishedDense = function (id) {
    if (id === 1) return { stageIndex: 3, lastCompletedAt: new Date(now).toISOString() };
    return fresh();
  };
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(s1, group.chunks, justFinishedDense, now), false);
  const unlocked = function (id) {
    if (id === 1) {
      return { stageIndex: 3, lastCompletedAt: new Date(now - Schedule.DAY_MS).toISOString() };
    }
    return fresh();
  };
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(s1, group.chunks, unlocked, now), true);
  const pastT1 = function (id) {
    if (id === 1) return { stageIndex: 4, lastCompletedAt: null };
    return fresh();
  };
  assert.strictEqual(Schedule.sentenceKeepChunksLeftDense(s1, group.chunks, pastT1, now), true);
  const unit = { stageIndex: 0, lastCompletedAt: null };
  ['sentence_listen_to_l1', 'sentence_l1_palace_multi_tap', 'sentence_shadowing_125', 'sentence_shadowing_075', 'sentence_discourse_mcq', 'sentence_example_sentences_listening', 'sentence_usage_feature_judgment', 'sentence_minimal_pair_grouping'].forEach(function (objective) {
    assert.deepStrictEqual(Schedule.dueStages({
      objective: objective,
      kind: 'sentence',
      schedule: schedule,
      sentenceUnitState: unit,
      completedStages: [],
      now: now,
      underChunkGate: { sentence: s1, chunks: group.chunks, getChunkState: fresh },
    }), [], objective);
    assert.deepStrictEqual(Schedule.dueStages({
      objective: objective,
      kind: 'sentence',
      schedule: schedule,
      sentenceUnitState: unit,
      completedStages: [],
      now: now,
      underChunkGate: { sentence: s1, chunks: group.chunks, getChunkState: unlocked },
    }), ['T01'], objective);
  });
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'sentence_segment_shadowing',
    kind: 'passage',
    schedule: schedule,
    passageState: unit,
    completedStages: [],
    now: now,
    underChunkGate: { sentence: s1, chunks: group.chunks, getChunkState: fresh },
  }), ['T+1']);
  Progress.resetAll();
  const blockedSchedule = {
    passage_schedule: { whole_sentence_listening: ['T+1'] },
    sentence_schedule: { sentence_listen_to_l1: ['T30'] },
  };
  Schedule.fastForwardVacuousSentenceUnits({
    schedule: blockedSchedule,
    quizzes: [],
    sentences: [{ id: 's1', chunk_ids: [1] }],
    now: now,
    getState: function (id) { return Progress.getSentenceUnit('gate', id); },
    advance: function (id) { return Progress.advanceSentenceUnit('gate', id, new Date(now).toISOString()); },
    keepChunksLeftDense: function () { return false; },
  });
  assert.ok(!Progress.loadAll().sentenceUnits['gate:s1']);
  Schedule.fastForwardVacuousSentenceUnits({
    schedule: blockedSchedule,
    quizzes: [],
    sentences: [{ id: 's1', chunk_ids: [1] }],
    now: now,
    getState: function (id) { return Progress.getSentenceUnit('gate', id); },
    advance: function (id) { return Progress.advanceSentenceUnit('gate', id, new Date(now).toISOString()); },
    keepChunksLeftDense: function () { return true; },
  });
  assert.strictEqual(Progress.getSentenceUnit('gate', 's1').stageIndex, 1);
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all passage-sentence tests passed');

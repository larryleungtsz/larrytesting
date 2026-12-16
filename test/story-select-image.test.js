/**
 * Q5 story_select_image is on goku-semai-roji.
 * Nine roji files plus the official shared ある row. No story-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * The manifest row for story-aru-8-v1 uses the roji sentence and chunk_id 6.
 * Official story_select_image starts at T02. This test site adds T01 only
 * for that objective, so a fresh open can show Q5.
 * pronunciation-contrast-aru-v1 stays. Q1, Q2, Q3, Q4, and Q39–Q46 stay off.
 * Fresh open: Q5 1–5, pronunciation contrast, Q5 ある, Q5 7–10.
 *   node test/story-select-image.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261216q5grid';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'story-aru-8-v1';
const NOTES = (
  ' story_select_image (Q5) on this test site also includes T01, ahead of the official T02 start, so a fresh open can serve it. ' +
  'Official story_select_image is T02, T03, T1, T4, T7, T10, T13, T16. ' +
  'A fresh chunk is T01 and shows no Q5. ' +
  'At stage T02, Q5 is due only once the 1 hour wait after finishing T01 has elapsed.'
);
const SCHEDULE_SHA256 = 'd5c666e57c8504a8cfb434d0c2e0fe83f53059942d53f19b8c5c2ad0cbe6dffa';
const OFFICIAL = ['T02', 'T03', 'T1', 'T4', 'T7', 'T10', 'T13', 'T16'];
const LIVE = [
  'story-roji-1-v1',
  'story-roji-2-v1',
  'story-roji-3-v1',
  'story-roji-4-v1',
  'story-roji-5-v1',
  'pronunciation-contrast-aru-v1',
  SHARED_ID,
  'story-roji-7-v1',
  'story-roji-8-v1',
  'story-roji-9-v1',
  'story-roji-10-v1',
];
const SHA256 = {
  1: 'f3b9c9c462b4bbc1500297dc04fdaac91d4471ffe69a512f168d87d4a530c5cf',
  2: 'debf49371f78d6feea6f7377b4d02bc024f4e8844131df9c1ccb62af45bc8187',
  3: '38a23fcd50ef4fc59a812cece4a82b9f94fa35e33f9884a319a79720052aa65c',
  4: 'd6b1b28b354237c52770953e15407dfe61f592e5cf4d8dc48a800c568c1cb4d3',
  5: 'ec088bc526cad30046d7b3b81e90cd3d8a9255aa1917337b2a33d75ed46301d7',
  6: '3111acddb408f51c319417fdedc53ed3f61a96b0f7b7b06d47286d59369c003c',
  7: '2e3fce65b4d6843a9adffc0faaa15c6d99fe5427f08abd4d9891f659b2bd50c1',
  8: 'dae310a57426bdc502b8b571d17d8b69e6de20bdf3355b7b8bb3962db16bc868',
  9: '741ccb35130420ef6a33e1a18c44eb4acdb6d978ab54a959e74e605da049bdb4',
  10: 'ae7fb477047846c9c8330ff64330b76bf0a30401eca4197c1bc877f10bea0ed2',
};
const OFF_PREFIXES = [
  'q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-',
  'loci-roji-', 'gloss-palace-roji-', 'meaning-object-', 'shadow-025-',
];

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

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function fileFor(n) {
  if (n === 6) return 'data/quizzes/' + SHARED_ID + '.json';
  return 'data/quizzes/story-roji-' + n + '-v1.json';
}

function dueIds(manifest, schedule, chunkState) {
  const now = Date.parse('2026-12-16T12:00:00+08:00');
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: chunkState,
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  due.sort(function (a, b) { return Schedule.compareDueQueueItems({ meta: a }, { meta: b }); });
  return due.map(function (meta) { return meta.quiz_id; });
}

function officialSchedule(schedule) {
  const copy = JSON.parse(JSON.stringify(schedule));
  copy.chunk_schedule.story_select_image = copy.chunk_schedule.story_select_image.filter(function (label) {
    return label !== 'T01';
  });
  return copy;
}

test('a fresh open queues ten Q5 quizzes with the ある contrast before Q5 ある', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const scheduleText = read('data/schedule.json');
  const schedule = JSON.parse(scheduleText);
  const groups = JSON.parse(read('data/groups.json'));
  const now = Date.parse('2026-12-16T12:00:00+08:00');
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  const restored = scheduleText
    .replace(
      '    "story_select_image": [\n      "T01",\n      "T02",',
      '    "story_select_image": [\n      "T02",'
    )
    .replace(NOTES, '');
  assert.strictEqual(crypto.createHash('sha256').update(restored).digest('hex'), SCHEDULE_SHA256);
  assert.ok(schedule.notes.indexOf(NOTES.trim()) !== -1);
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), LIVE);
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/story-roji-6-v1.json')));
  assert.deepStrictEqual(schedule.chunk_schedule.story_select_image, ['T01'].concat(OFFICIAL));
  assert.deepStrictEqual(schedule.chunk_schedule.word_shadowing_025, [
    'T01', 'T02', 'T03', 'T1', 'T4', 'T7', 'T10',
  ]);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'story_select_image',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
  const official = officialSchedule(schedule);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'story_select_image',
    kind: 'chunk',
    schedule: official,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), []);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'story_select_image',
    kind: 'chunk',
    schedule: official,
    chunkState: { stageIndex: 1, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), []);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'story_select_image',
    kind: 'chunk',
    schedule: official,
    chunkState: { stageIndex: 1, lastCompletedAt: new Date(now - 30 * 60 * 1000).toISOString() },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), []);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'story_select_image',
    kind: 'chunk',
    schedule: official,
    chunkState: { stageIndex: 1, lastCompletedAt: new Date(now - 60 * 60 * 1000).toISOString() },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T02']);
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('story_select_image') === -1);
  assert.strictEqual(
    Schedule.compareObjectives('pronunciation_contrast', 'story_select_image'),
    'pronunciation_contrast'.localeCompare('story_select_image')
  );
  assert.ok(Schedule.compareObjectives('pronunciation_contrast', 'story_select_image') < 0);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'word_shadowing_025'; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'meaning_object_select_and_tap'; }));
  const sharedRows = manifest.quizzes.filter(function (meta) { return meta.quiz_id === SHARED_ID; });
  assert.strictEqual(sharedRows.length, 1);
  assert.deepStrictEqual(sharedRows[0], {
    quiz_id: SHARED_ID,
    file: 'data/quizzes/' + SHARED_ID + '.json',
    objective: 'story_select_image',
    level: 1,
    kind: 'chunk',
    sentence: SENTENCE,
    chunk_id: 6,
  });
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    const hash = crypto.createHash('sha256').update(raw).digest('hex');
    assert.strictEqual(hash, SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.file === rel; })[0];
    assert.strictEqual(quiz.objective, 'story_select_image');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides.length, 2);
    assert.strictEqual(quiz.slides[0].type, 'prompt');
    assert.strictEqual(quiz.slides[1].type, 'select_image');
    assert.ok(quiz.slides[1].correct.indexOf('http') === 0);
    assert.ok(quiz.slides[1].distractors.length >= 1);
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct' });
    assert.strictEqual(meta.objective, 'story_select_image');
    assert.strictEqual(meta.kind, 'chunk');
    assert.strictEqual(meta.level, 1);
    assert.strictEqual(meta.chunk_id, n);
    assert.strictEqual(meta.sentence, SENTENCE);
    assert.strictEqual(meta.file, rel);
    if (n === 6) {
      assert.strictEqual(quiz.quiz_id, SHARED_ID);
      assert.strictEqual(quiz.chunk.id, 8);
      assert.strictEqual(quiz.sentence, CHASHU_SENTENCE);
    } else {
      assert.strictEqual(quiz.quiz_id, 'story-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  assert.deepStrictEqual(dueIds(manifest, schedule, { stageIndex: 0, lastCompletedAt: null }), LIVE);
  assert.deepStrictEqual(dueIds(manifest, official, { stageIndex: 0, lastCompletedAt: null }), [
    'pronunciation-contrast-aru-v1',
  ]);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + CACHE) !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=' + CACHE) !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=' + CACHE) !== -1);
  const runner = read('js/quiz-runner.js');
  const gridLine = runner.slice(runner.indexOf("type === 'select_image'"));
  assert.ok(gridLine.indexOf("quiz.objective === 'story_select_image'") !== -1);
  assert.ok(gridLine.indexOf("'img-grid q5-img-grid'") !== -1);
  assert.ok(gridLine.indexOf("'img-grid q42-img-grid'") !== -1);
  assert.ok(gridLine.indexOf('圖片不對') !== -1);
  const css = read('css/app.css');
  assert.ok(css.indexOf('.q42-img-grid {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}') !== -1);
  assert.ok(css.indexOf('@media (max-width: 520px) {\n  .q42-img-grid { grid-template-columns: 1fr; }\n}') !== -1);
  assert.ok(css.indexOf('.q5-img-grid {\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n}') !== -1);
  assert.ok(css.indexOf('@media (max-width: 520px) {\n  .q5-img-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n}') !== -1);
  assert.ok(css.indexOf('.img-grid {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 0.75rem;\n}') !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q5 `story_select_image`') !== -1 && line.indexOf('已登記') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('T01') !== -1);
  assert.ok(how[0].indexOf(SHARED_ID) !== -1);
  assert.ok(how[0].indexOf('冇 `story-roji-6-v1`') !== -1);
  assert.ok(how[0].indexOf('故事、圖同干擾一字不改') !== -1);
  assert.ok(how[0].indexOf('520px 或以下') !== -1);
  assert.ok(how[0].indexOf('每行 2 張') !== -1);
  assert.ok(how[0].indexOf('每行 3 張') !== -1);
  assert.ok(how[0].indexOf('唔會收成每行 1 張') !== -1);
  assert.ok(how[0].indexOf('`.q42-img-grid`') !== -1);
  assert.ok(how[0].indexOf('其他 objective 嘅 schedule 冇改') !== -1);
  assert.ok(how[0].indexOf('chunk 1–5，然後 `pronunciation-contrast-aru-v1`，然後 `story-aru-8-v1`，然後 chunk 7–10') !== -1);
  assert.ok(how[0].indexOf(CHASHU_SENTENCE) !== -1);
  LIVE.forEach(function (id) {
    if (id === 'pronunciation-contrast-aru-v1') return;
    assert.ok(how[0].indexOf(id) !== -1, id);
  });
  CHUNKS.forEach(function (_, index) {
    const quiz = JSON.parse(read(fileFor(index + 1)));
    assert.ok(how[0].indexOf(quiz.slides[0].text) !== -1, quiz.quiz_id);
  });
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all story-select-image tests passed');

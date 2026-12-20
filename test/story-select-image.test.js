/**
 * Q5 story_select_image stays on disk and off goku-semai-roji.
 * Nine roji files plus the official shared ある row. No story-roji-6.
 * Quiz JSON is the official sentence-group file, byte for byte.
 * The image grid stays one column. pronunciation-contrast-aru-v1 stays.
 * Q1, Q2, Q3, Q4, and Q39–Q46 stay off the manifest.
 *   node test/story-select-image.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));

const CACHE = '20261216q7step';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'story-aru-8-v1';
const Q5_IDS = [
  'story-roji-1-v1',
  'story-roji-2-v1',
  'story-roji-3-v1',
  'story-roji-4-v1',
  'story-roji-5-v1',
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

test('ten official Q5 quizzes stay on disk and off the manifest', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  Q5_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/story-roji-6-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'story_select_image'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.story_select_image, [
    'T01', 'T02', 'T03', 'T1', 'T4', 'T7', 'T10', 'T13', 'T16',
  ]);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 && ['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(meta.quiz_id) === -1;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  const live = manifest.quizzes.filter(function (meta) { return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1'; });
  assert.strictEqual(live.length, 4);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    assert.strictEqual(crypto.createHash('sha256').update(raw).digest('hex'), SHA256[n], rel);
    const quiz = JSON.parse(raw.toString('utf8'));
    assert.strictEqual(quiz.objective, 'story_select_image');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides[0].type, 'prompt');
    assert.strictEqual(quiz.slides[1].type, 'select_image');
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct' });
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
  const runner = read('js/quiz-runner.js');
  const css = read('css/app.css');
  assert.ok(runner.indexOf('q5-img-grid') === -1);
  assert.ok(css.indexOf('q5-img-grid') === -1);
  assert.ok(runner.indexOf("usesCombinedImagePick(quiz) ? 'img-grid q42-img-grid' : 'img-grid'") !== -1);
  assert.ok(css.indexOf('.img-grid {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 0.75rem;\n}') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=20261221semai') !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q5 `story_select_image`') !== -1 && line.indexOf('暫時下架') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('已登記') === -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(how[0].indexOf('一行一張圖') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('冇 `story-roji-6-v1`') !== -1);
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

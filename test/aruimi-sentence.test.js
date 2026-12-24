/**
 * ある意味 大切な商談でもあるんだ is its own V2 group.
 * Existing 極く, 駐車場, and BBQ groups stay in place.
 *   node test/aruimi-sentence.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const Schedule = require(path.join(root, 'js/schedule.js'));
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const groups = JSON.parse(read('data/groups.json'));
assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
assert.strictEqual(groups.groups[1].slug, 'chuushajou-kara-kekkou-hanaretemasune');
assert.strictEqual(groups.groups[2].slug, 'iika-minna-kyouwa-tadano-bbq-janaizo');

const group = groups.groups[3];
assert.strictEqual(group.slug, 'aruimi-taisetsuna-shoudan-demoarunda');
assert.strictEqual(group.sentence, 'ある意味 大切な商談でもあるんだ');
assert.deepStrictEqual(group.chunks.map(function (chunk) { return chunk.text; }), [
  'ある意味', '大切な', '商談', 'でもあるんだ',
]);

const goku = JSON.parse(read('data/manifest.json'));
assert.strictEqual(goku.quizzes.length, 61);

const folders = ['aruimi', 'taisetsuna', 'shoudan', 'demoarunda'];
const manifests = folders.map(function (folder) {
  return JSON.parse(read('data/manifest-' + folder + '.json'));
});
manifests.forEach(function (manifest, index) {
  assert.strictEqual(manifest.quizzes.length, 61);
  assert.deepStrictEqual(
    manifest.quizzes.map(function (row) { return row.q_number; }),
    goku.quizzes.map(function (row) { return row.q_number; })
  );
  assert.ok(manifest.quizzes.every(function (row) {
    return row.chunk_id === index + 1 && row.sentence === group.sentence;
  }));
  const start = Schedule.practiceSequenceGate(manifest.quizzes, {}, Date.parse('2026-12-24T08:00:00+08:00'));
  assert.deepStrictEqual(start.steps.map(function (row) { return row.q_number; }), ['Q51', 'Q7']);
});

const admitted = Schedule.admittedPracticeChunkIds(
  [1, 2, 3, 4],
  function (chunkId) { return manifests[chunkId - 1].quizzes; },
  function () { return null; },
  Date.now()
);
assert.deepStrictEqual(admitted, [1]);

const q3 = JSON.parse(read('data/quizzes/meaning-object-aruimi-v1.json'));
assert.strictEqual(q3.slides[0].text, '透明量杯水位停喺 300 同 400 之間。');
assert.strictEqual(q3.slides[1].hotspot.shape, 'polygon');
assert.ok(q3.slides[1].hotspot.points.length >= 3);
assert.ok(QuizRunner.pointInHotspot({ x: 12, y: 50 }, q3.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 90, y: 10 }, q3.slides[1].hotspot));

const q57 = JSON.parse(read('data/quizzes/q57-aruimi-combined-image-to-sounding-object-v1.json'));
assert.strictEqual(q57.hotspot.shape, 'polygon');
assert.ok(QuizRunner.pointInHotspot({ x: 60, y: 40 }, q57.hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 5, y: 5 }, q57.hotspot));

const q50 = JSON.parse(read('data/quizzes/q50-aruimi-combined-image-to-meaning-object-v1.json'));
assert.strictEqual(q50.slides[0].hotspot.shape, 'polygon');
assert.deepStrictEqual(q50.slides[1].correct_texts, [
  '透明玻璃量杯',
  '杯壁黑色毫升刻度',
  '清水位停喺 300 同 400 之間',
  '水面平靜',
]);

const q44t = JSON.parse(read('data/quizzes/q44-hear-tap-taisetsuna-v1.json'));
assert.strictEqual(q44t.items[3].mixed_sentence, '大切な嘅嘢係');
assert.strictEqual(q44t.items[4].mixed_sentence, '呢，大切な人');

const q44s = JSON.parse(read('data/quizzes/q44-hear-tap-shoudan-v1.json'));
assert.strictEqual(q44s.items[1].mixed_sentence, '想將佢變成商談、推去下一步');

const q44d = JSON.parse(read('data/quizzes/q44-hear-tap-demoarunda-v1.json'));
assert.strictEqual(q44d.items[1].mixed_sentence, '講緊嘅嘢でもあるんだ不過呢');
assert.strictEqual(q44d.items[4].mixed_sentence, '意識でもあるんだ㗎，嘛，嗰樣都係知道咗先');

const q33 = JSON.parse(read('data/quizzes/pronunciation-contrast-demoarunda-v1.json'));
assert.deepStrictEqual(q33.classification.slides[0].bins.map(function (bin) { return bin.label; }), ['男聲', '女聲']);
assert.strictEqual(q33.reading_type_pools['女聲'].clips.length, 1);
assert.strictEqual(q33.reading_type_pools['男聲'].clips.length, 4);
assert.strictEqual(q33.reading_type_pools['女聲'].clips[0].file, 'cut01_hwh5ytaj.mp3');

const q56 = JSON.parse(read('data/quizzes/q56-aruimi-listen-sounding-pieces-combined-image-v1.json'));
assert.deepStrictEqual(q56.slides[3].distractors.slice(0, 3), [
  'images/aruimi/taisetsuna-combined.png',
  'images/aruimi/shoudan-combined.png',
  'images/aruimi/demoarunda-combined.png',
]);
assert.strictEqual(q56.slides[3].distractors.length, 9);
assert.ok(q56.slides[3].distractors.indexOf('images/bbq/iika-combined.png') !== -1);
assert.ok(q56.slides[3].distractors.indexOf('images/chuusha/chuushajou-kara-combined.png') !== -1);
assert.ok(q56.slides[3].distractors.some(function (src) { return src.indexOf('goku-combined-v1.jpeg') !== -1; }));

const q39 = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-aruimi-v1.json'));
assert.strictEqual(q39.cloze_sentence, '___，呢份工都算幾有挑戰性。');

const q10 = JSON.parse(read('data/quizzes/example-listen-aruimi-v1.json'));
assert.strictEqual(q10.slides[0].audio, 'audio/aruimi/q10/aruimi-L1-L2-L3.mp3');

assert.ok(read('js/app.js').indexOf('aruimi-taisetsuna-shoudan-demoarunda') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-aruimi.json') !== -1);
assert.ok(read('index.html').indexOf('ある意味 大切な商談でもあるんだ開始只得ある意味') !== -1);
assert.ok(fs.existsSync(path.join(root, 'images/aruimi/aruimi-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/aruimi/q33/demoarunda/cut01_hwh5ytaj.mp3')));
assert.ok(read('data/quizzes/q51-aruimi-yifa-to-meaning-object-link-v1.json').indexOf('代表「') === -1);

console.log('aruimi sentence tests passed');

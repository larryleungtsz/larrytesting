/**
 * いいか みんな今日はただのバーベキューじゃないぞ is its own V2 group.
 * Existing 極く and 駐車場 groups stay in place.
 *   node test/bbq-sentence.test.js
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
assert.strictEqual(groups.groups[0].chunks[0].text, '極く');
assert.strictEqual(groups.groups[1].slug, 'chuushajou-kara-kekkou-hanaretemasune');
assert.deepStrictEqual(groups.groups[1].chunks.map(function (chunk) { return chunk.text; }), [
  '駐車場から', '結構', '離れてますね',
]);

const group = groups.groups[2];
assert.strictEqual(group.slug, 'iika-minna-kyouwa-tadano-bbq-janaizo');
assert.strictEqual(group.sentence, 'いいか みんな今日はただのバーベキューじゃないぞ');
assert.deepStrictEqual(group.chunks.map(function (chunk) { return chunk.text; }), [
  'いいか', 'みんな', '今日は', 'ただの', 'バーベキュー', 'じゃないぞ',
]);

const goku = JSON.parse(read('data/manifest.json'));
assert.strictEqual(goku.quizzes.length, 61);
assert.strictEqual(goku.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');

const chuusha = JSON.parse(read('data/manifest-chuushajou.json'));
assert.strictEqual(chuusha.quizzes.length, 61);
assert.strictEqual(chuusha.quizzes[0].quiz_id, 'q51-chuushajou-yifa-to-meaning-object-link-v1');

const folders = ['iika', 'minna', 'kyouwa', 'tadano', 'bbq', 'janaizo'];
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
  [1, 2, 3, 4, 5, 6],
  function (chunkId) { return manifests[chunkId - 1].quizzes; },
  function () { return null; },
  Date.now()
);
assert.deepStrictEqual(admitted, [1]);

const q3 = JSON.parse(read('data/quizzes/meaning-object-iika-v1.json'));
assert.strictEqual(q3.slides[1].hotspot.shape, 'polygon');
assert.ok(q3.slides[1].hotspot.points.length >= 3);
assert.ok(QuizRunner.pointInHotspot({ x: 12, y: 70 }, q3.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 90, y: 10 }, q3.slides[1].hotspot));

const gokuTap = JSON.parse(read('data/quizzes/meaning-object-roji-1-v1.json'));
assert.ok(QuizRunner.pointInHotspot({ x: 30, y: 10 }, gokuTap.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 1, y: 1 }, gokuTap.slides[1].hotspot));

const q57 = JSON.parse(read('data/quizzes/q57-iika-combined-image-to-sounding-object-v1.json'));
assert.strictEqual(q57.hotspot.shape, 'polygon');
assert.ok(QuizRunner.pointInHotspot({ x: 50, y: 40 }, q57.hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 5, y: 5 }, q57.hotspot));

const q50 = JSON.parse(read('data/quizzes/q50-iika-combined-image-to-meaning-object-v1.json'));
assert.strictEqual(q50.slides[0].hotspot.shape, 'polygon');

const q44 = JSON.parse(read('data/quizzes/q44-hear-tap-janaizo-v1.json'));
assert.ok(q44.items[2].file.indexOf('clip03_eESfk-Jhd7k_q44pad.mp3') !== -1);
assert.strictEqual(q44.items[0].mixed_sentence, '普通嘅文字じゃないぞ。咁樣自言自語嘅，係美國嘅哈巴…');
assert.strictEqual(q44.items[4].mixed_sentence, '…呢個有啲幾好嘅比喩じゃないぞ。最致命嘅係…');
assert.ok(q44.items[2].mixed_sentence.indexOf('唔係') === -1);

const q44iika = JSON.parse(read('data/quizzes/q44-hear-tap-iika-v1.json'));
assert.strictEqual(q44iika.instruction, '聽到呢個字就要撳');
assert.strictEqual(q44iika.draw_count, 2);
assert.strictEqual(q44iika.items[0].mixed_sentence, 'いいか，うつ，聽清楚喇。');

const q33 = JSON.parse(read('data/quizzes/pronunciation-contrast-iika-v1.json'));
assert.deepStrictEqual(q33.classification.slides[0].bins.map(function (bin) { return bin.label; }), ['男聲', '女聲']);
assert.strictEqual(q33.classification.slides.length, 1);

const q39 = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-iika-v1.json'));
assert.strictEqual(q39.cloze_sentence, '___，呢條路好滑，行慢啲。');

const q10 = JSON.parse(read('data/quizzes/example-listen-iika-v1.json'));
assert.strictEqual(q10.slides[0].audio, 'audio/bbq/q10/iika-L1-L2-L3.mp3');

const q6 = JSON.parse(read('data/quizzes/sounding-iika-v1.json'));
assert.strictEqual(q6.slides[1].distractors.length, 3);
assert.ok(q6.slides[1].distractors.indexOf('椅衣卡') === -1);

assert.ok(read('js/app.js').indexOf('iika-minna-kyouwa-tadano-bbq-janaizo') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-iika.json') !== -1);
assert.ok(read('index.html').indexOf('いいか みんな今日はただのバーベキューじゃないぞ開始只得いいか') !== -1);
assert.ok(fs.existsSync(path.join(root, 'images/bbq/iika-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/bbq/q44/janaizo/clip03_eESfk-Jhd7k_q44pad.mp3')));

console.log('bbq sentence tests passed');

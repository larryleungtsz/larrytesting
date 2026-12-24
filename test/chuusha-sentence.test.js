/**
 * 駐車場から結構離れてますね is its own group. 極く stays on goku-semai-roji.
 *   node test/chuusha-sentence.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const Schedule = require(path.join(root, 'js/schedule.js'));
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Q60 = require(path.join(root, 'js/q60.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const groups = JSON.parse(read('data/groups.json'));
assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
assert.strictEqual(groups.groups[0].chunks[0].text, '極く');
const group = groups.groups[1];
assert.strictEqual(group.slug, 'chuushajou-kara-kekkou-hanaretemasune');
assert.deepStrictEqual(group.chunks.map(function (chunk) { return chunk.text; }), [
  '駐車場から', '結構', '離れてますね',
]);

const goku = JSON.parse(read('data/manifest.json'));
assert.strictEqual(goku.quizzes.length, 61);
assert.strictEqual(goku.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');

const manifests = [
  JSON.parse(read('data/manifest-chuushajou.json')),
  JSON.parse(read('data/manifest-kekkou.json')),
  JSON.parse(read('data/manifest-hanaretemasune.json')),
];
manifests.forEach(function (manifest, index) {
  assert.strictEqual(manifest.quizzes.length, 61);
  assert.deepStrictEqual(
    manifest.quizzes.map(function (row) { return row.q_number; }),
    goku.quizzes.map(function (row) { return row.q_number; })
  );
  assert.ok(manifest.quizzes.every(function (row) {
    return row.chunk_id === index + 1 && row.sentence === group.sentence;
  }));
  const start = Schedule.practiceSequenceGate(manifest.quizzes, {}, Date.parse('2026-12-23T08:00:00+08:00'));
  assert.deepStrictEqual(start.steps.map(function (row) { return row.q_number; }), ['Q51', 'Q7']);
});

const admitted = Schedule.admittedPracticeChunkIds(
  [1, 2, 3],
  function (chunkId) { return manifests[chunkId - 1].quizzes; },
  function () { return null; },
  Date.now()
);
assert.deepStrictEqual(admitted, [1]);

const q3 = JSON.parse(read('data/quizzes/meaning-object-chuushajou-v1.json'));
assert.strictEqual(q3.slides[1].hotspot.shape, 'polygon');
assert.strictEqual(q3.slides[1].hotspot.points.length, 38);
assert.ok(QuizRunner.pointInHotspot({ x: 32, y: 30 }, q3.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 5, y: 5 }, q3.slides[1].hotspot));

const gokuTap = JSON.parse(read('data/quizzes/meaning-object-roji-1-v1.json'));
assert.ok(QuizRunner.pointInHotspot({ x: 30, y: 10 }, gokuTap.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 1, y: 1 }, gokuTap.slides[1].hotspot));

const q57 = JSON.parse(read('data/quizzes/q57-chuushajou-combined-image-to-sounding-object-v1.json'));
assert.strictEqual(q57.hotspot.shape, 'polygon');
assert.ok(QuizRunner.pointInHotspot({ x: 60, y: 30 }, q57.hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 5, y: 5 }, q57.hotspot));

const q44 = JSON.parse(read('data/quizzes/q44-hear-tap-hanaretemasune-v1.json'));
assert.ok(q44.items[2].file.indexOf('clip03_masmine.mp3') !== -1);
assert.ok(q44.items[3].file.indexOf('clip04_dirickey.mp3') !== -1);
assert.strictEqual(q44.items[2].mixed_sentence, '唔知係咪要揸好耐呢。有成四百公里、五百公里離れてますね。');
assert.strictEqual(q44.items[0].valid_file_start, 1.55);
assert.strictEqual(q44.items[0].valid_file_end, 3.125);

const q6 = JSON.parse(read('data/quizzes/sounding-hanaretemasune-v1.json'));
assert.strictEqual(q6.slides[1].correct, '蝦奶梨梯馬書女');
assert.deepStrictEqual(q6.slides[1].distractors, ['廚沙蕉卡喇', '屐糕', '哥拳']);

const q3hanare = JSON.parse(read('data/quizzes/meaning-object-hanaretemasune-v1.json'));
assert.strictEqual(q3hanare.slides[0].text, '綠色立體山丘小地圖，近邊兩隻淺木小人一齊指住對面，中間隔住條長彎白路，最遠端插住粒細紅定位針。');
assert.ok(q3hanare.slides[0].text.indexOf('代表「') === -1);
assert.strictEqual(q3hanare.slides[1].hotspot.points.length, 28);

const q39hanare = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-hanaretemasune-v1.json'));
assert.strictEqual(q39hanare.cloze_sentence, '間新開嘅拉麵舖離地鐵站行過去要二十分鐘，真係___。');

const groupJs = read('js/group.js');
assert.ok(groupJs.indexOf("if (file.indexOf('hanaretemasune') !== -1) return '?v=' + HANARETEMASUNE_CACHE;") !== -1);
assert.ok(groupJs.indexOf("HANARETEMASUNE_CACHE = '20261224hana'") !== -1);
[
  'meaning-object-hanaretemasune-v1.json',
  'sounding-hanaretemasune-v1.json',
  'example-listen-hanaretemasune-v1.json',
  'pronunciation-contrast-hanaretemasune-v1.json',
  'q39-cloze-speak-chunk-hanaretemasune-v1.json',
  'q44-hear-tap-hanaretemasune-v1.json',
  'q49-hanaretemasune-sounding-mnemonic-to-combined-image-v1.json',
  'q50-hanaretemasune-combined-image-to-meaning-object-v1.json',
  'q51-hanaretemasune-yifa-to-meaning-object-link-v1.json',
  'q52-hanaretemasune-sounding-short-to-sounding-split-link-v1.json',
  'q53-hanaretemasune-sounding-object-description-to-sounding-split-v1.json',
  'q54-hanaretemasune-sounding-mnemonic-to-spoken-japanese-v1.json',
  'q55-hanaretemasune-combined-image-to-sounding-short-bubbles-v1.json',
  'q56-hanaretemasune-listen-sounding-pieces-combined-image-v1.json',
  'q57-hanaretemasune-combined-image-to-sounding-object-v1.json',
  'q59-hanaretemasune-passage-yifa-to-yue-example-v1.json',
  'q60-hanaretemasune-yifa-to-sounding-object-v1.json',
  'q61-hanaretemasune-sounding-object-to-speaking-v1.json',
  'yifa-to-yue-example-hanaretemasune-v1.json',
  'shadow-025-hanaretemasune-v1.json',
  'shadow-05-hanaretemasune-v1.json',
  'yifa-to-spoken-target-hanaretemasune-v1.json',
].forEach(function (file) {
  assert.ok(file.indexOf('hanaretemasune') !== -1, file);
});
assert.ok(groupJs.indexOf("value.indexOf('audio/chuusha/hanaretemasune/')") !== -1);
assert.ok(groupJs.indexOf("value.indexOf('audio/chuusha/q10/hanaretemasune-')") !== -1);
assert.ok(groupJs.indexOf("value.indexOf('audio/chuusha/q33/hanaretemasune/')") !== -1);
assert.ok(groupJs.indexOf("value.indexOf('audio/chuusha/q44/hanaretemasune/')") !== -1);
assert.ok(groupJs.indexOf("value.indexOf('images/chuusha/hanaretemasune-combined.png')") !== -1);
assert.ok(groupJs.indexOf('cacheBustReplacedHanaretemasuneAssets') !== -1);

const q33 = JSON.parse(read('data/quizzes/pronunciation-contrast-kekkou-v1.json'));
assert.deepStrictEqual(q33.classification.slides[0].bins.map(function (bin) { return bin.label; }), ['男聲', '女聲']);
assert.ok(q33.reading_type_pools['女聲'].clips.some(function (clip) { return clip.file === 'cut01r_4989.mp3'; }));

const q39 = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-chuushajou-v1.json'));
assert.strictEqual(q39.cloze_sentence, '間餐廳___都幾遠喎，一陣行過去記得帶把遮。');

assert.ok(read('js/app.js').indexOf('chuushajou-kara-kekkou-hanaretemasune') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-chuushajou.json') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261223v2') !== -1);
assert.strictEqual(groups.groups[2].slug, 'iika-minna-kyouwa-tadano-bbq-janaizo');

console.log('chuusha sentence tests passed');

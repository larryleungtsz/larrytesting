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
assert.strictEqual(q3.slides[0].text, '深炭灰長方木座上直立插住兩塊部分交疊嘅半透明圓玻璃片，左藍右暖琥珀黃，中間重疊出透光翠綠杏仁形交疊區。');
assert.ok(q3.slides[0].text.indexOf('代表「') === -1);
assert.strictEqual(q3.slides[1].hotspot.shape, 'polygon');
assert.ok(q3.slides[1].hotspot.points.length >= 3);
assert.ok(QuizRunner.pointInHotspot({ x: 50, y: 40 }, q3.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 90, y: 10 }, q3.slides[1].hotspot));

const q57 = JSON.parse(read('data/quizzes/q57-aruimi-combined-image-to-sounding-object-v1.json'));
assert.strictEqual(q57.hotspot.shape, 'polygon');
assert.ok(QuizRunner.pointInHotspot({ x: 50, y: 80 }, q57.hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 5, y: 5 }, q57.hotspot));

const q50 = JSON.parse(read('data/quizzes/q50-aruimi-combined-image-to-meaning-object-v1.json'));
assert.strictEqual(q50.slides[0].hotspot.shape, 'polygon');
assert.deepStrictEqual(q50.slides[1].correct_texts, [
  '深炭灰磨砂長方木座',
  '直立插住兩塊半透明圓玻璃片',
  '左面寶藍色、右面暖琥珀黃色',
  '中間部分交疊透出翠綠杏仁區',
]);

const q44t = JSON.parse(read('data/quizzes/q44-hear-tap-taisetsuna-v1.json'));
assert.strictEqual(q44t.items[3].mixed_sentence, '對自己嚟講，呢樣應該係一件大切な事嚟㗎。');
assert.strictEqual(q44t.items[4].mixed_sentence, '嗱，呢樣嘢與其話係感冒嗰陣先理，不如話平時日常就已經係一件大切な事嚟㗎啦。');
assert.ok(q44t.items[0].file.indexOf('clip01_fujita.mp3') !== -1);

const q6aruimi = JSON.parse(read('data/quizzes/sounding-aruimi-v1.json'));
assert.strictEqual(q6aruimi.slides[1].correct, '啞螺耳咪');
assert.deepStrictEqual(q6aruimi.slides[1].distractors, ['梯蛇豬南', '掃單', '笛蘑鴨龍打']);

const q6taisetsuna = JSON.parse(read('data/quizzes/sounding-taisetsuna-v1.json'));
assert.strictEqual(q6taisetsuna.slides[1].correct, '梯蛇豬南');
assert.deepStrictEqual(q6taisetsuna.slides[2].pieces, ['梯', '蛇', '豬', '南']);

const q44s = JSON.parse(read('data/quizzes/q44-hear-tap-shoudan-v1.json'));
assert.strictEqual(q44s.items[1].mixed_sentence, '另外呢，例如喺同客人做商談嘅時候，都可以喺知識上唔輸蝕噉同對方傾到偈。');

const q44d = JSON.parse(read('data/quizzes/q44-hear-tap-demoarunda-v1.json', 'data/quizzes/q44-hear-tap-nanoni-v1.json'));
assert.strictEqual(q44d.items[1].mixed_sentence, '呢個其實係「係咪真係需要創意」呢類話題でもあるんだ，係咪先。');
assert.strictEqual(q44d.items[4].mixed_sentence, '就算我講「細路仔嘅課題其實係父母嘅課題でもあるんだ喎」都好……');

const q33 = JSON.parse(read('data/quizzes/pronunciation-contrast-demoarunda-v1.json', 'data/quizzes/pronunciation-contrast-nanoni-v1.json'));
assert.deepStrictEqual(q33.classification.slides[0].bins.map(function (bin) { return bin.label; }), ['男聲', '女聲']);
assert.strictEqual(q33.reading_type_pools['女聲'].clips.length, 2);
assert.strictEqual(q33.reading_type_pools['男聲'].clips.length, 3);
assert.strictEqual(q33.reading_type_pools['女聲'].clips[0].file, 'cut04_seyposi.mp3');

const q56 = JSON.parse(read('data/quizzes/q56-aruimi-listen-sounding-pieces-combined-image-v1.json'));
assert.deepStrictEqual(q56.slides[3].distractors.slice(0, 3), [
  'images/aruimi/taisetsuna-combined.png',
  'images/aruimi/shoudan-combined.png',
  'images/aruimi/demoarunda-combined.png',
]);
assert.strictEqual(q56.slides[3].distractors.length, 9);
assert.ok(q56.slides[3].distractors.indexOf('images/bbq/iika-combined-scene-trial.png') !== -1);
assert.ok(q56.slides[3].distractors.indexOf('images/chuusha/chuushajou-kara-combined.png') !== -1);
assert.ok(q56.slides[3].distractors.some(function (src) { return src.indexOf('goku-combined-v1.jpeg') !== -1; }));

const q39 = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-aruimi-v1.json'));
assert.strictEqual(q39.cloze_sentence, '___，呢次聚餐都算係一次好重要嘅交流機會。');

const q39t = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-taisetsuna-v1.json'));
assert.strictEqual(q39t.cloze_sentence, '聽日有一場___會議，我今晚要早啲準備好啲資料。');

const q10 = JSON.parse(read('data/quizzes/example-listen-aruimi-v1.json'));
assert.strictEqual(q10.slides[0].audio, 'audio/aruimi/q10/aruimi-L1-L2-L3.mp3');

assert.ok(read('js/app.js').indexOf('aruimi-taisetsuna-shoudan-demoarunda') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-aruimi.json') !== -1);
assert.ok(read('index.html').indexOf('ある意味 大切な商談でもあるんだ開始只得ある意味') !== -1);
assert.ok(fs.existsSync(path.join(root, 'images/aruimi/aruimi-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/aruimi/q33/demoarunda/cut01_hoikubase.mp3')));
assert.ok(read('data/quizzes/q51-aruimi-yifa-to-meaning-object-link-v1.json').indexOf('代表「') === -1);
assert.ok(read('js/group.js').indexOf("ARUIMI_CACHE = '20261225sib2aruimi'") !== -1);
assert.ok(read('js/group.js').indexOf("TAISETSUNA_CACHE = '20261225sib2taisetsuna'") !== -1);
assert.ok(read('js/group.js').indexOf("SHOUDAN_CACHE = '20261225freshshoudan'") !== -1);
assert.ok(read('js/group.js').indexOf("DEMOARUNDA_CACHE = '20261225freshdemoarunda'") !== -1);

const q51aruimi = JSON.parse(read('data/quizzes/q51-aruimi-yifa-to-meaning-object-link-v1.json'));
assert.strictEqual(q51aruimi.pairs[1].left, '重要嘅');
assert.strictEqual(q51aruimi.pairs[1].right, '木座古銅天平秤，左盤放純金磚重重墜低，右盤放白羽毛高翹。');
assert.strictEqual(q51aruimi.pairs[2].left, '傾生意');
assert.strictEqual(q51aruimi.pairs[2].right, '木會議枱後西裝小人握手，枱面放啡公事包同白文件夾配銀筆。');
const q51shoudan = JSON.parse(read('data/quizzes/q51-shoudan-yifa-to-meaning-object-link-v1.json'));
assert.strictEqual(q51shoudan.pairs[0].right, '深灰木座上兩塊部分交疊嘅藍黃玻璃圓片，中間疊出翠綠區。');
assert.strictEqual(q51shoudan.pairs[1].left, '重要嘅');
assert.strictEqual(q51shoudan.pairs[2].left, '傾生意');
assert.strictEqual(q51shoudan.pairs[2].right, '木會議枱後西裝小人握手，枱面放啡公事包同白文件夾配銀筆。');
const q52shoudan = JSON.parse(read('data/quizzes/q52-shoudan-sounding-short-to-sounding-split-link-v1.json'));
assert.deepStrictEqual(q52shoudan.chunks[0].pieces.map(function (piece) { return piece.right; }), ['啞', '螺', '耳', '咪']);
assert.deepStrictEqual(q52shoudan.chunks[1].pieces.map(function (piece) { return piece.right; }), ['梯', '蛇', '豬', '南']);
assert.deepStrictEqual(q52shoudan.chunks[2].pieces.map(function (piece) { return piece.right; }), ['掃', '單']);
assert.ok(fs.existsSync(path.join(root, 'audio/aruimi/q44/aruimi/clip01_chariderryu.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/aruimi/q33/taisetsuna/cut01_fujita.mp3')));

console.log('aruimi sentence tests passed');

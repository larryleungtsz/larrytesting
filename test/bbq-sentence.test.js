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
assert.strictEqual(q3.slides[1].image, 'images/bbq/iika-combined-scene-trial.png');
assert.strictEqual(q3.slides[1].hotspot.shape, 'polygon');
assert.ok(q3.slides[1].hotspot.points.length >= 3);
assert.ok(QuizRunner.pointInHotspot({ x: 28, y: 30 }, q3.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 90, y: 10 }, q3.slides[1].hotspot));
assert.strictEqual(q3.slides[0].text, '石膏半身雕像，右手兜喺耳背，左手面側豎起食指。');
assert.ok(q3.slides[0].text.indexOf('代表「') === -1);
assert.strictEqual(q3.slides[1].hotspot.points.length, 95);

const gokuTap = JSON.parse(read('data/quizzes/meaning-object-roji-1-v1.json'));
assert.ok(QuizRunner.pointInHotspot({ x: 30, y: 10 }, gokuTap.slides[1].hotspot));
assert.ok(!QuizRunner.pointInHotspot({ x: 1, y: 1 }, gokuTap.slides[1].hotspot));

const q57 = JSON.parse(read('data/quizzes/q57-iika-combined-image-to-sounding-object-v1.json'));
assert.strictEqual(q57.image, 'images/bbq/iika-combined-scene-trial.png');
assert.strictEqual(q57.hotspot.type, 'multi_polygon');
assert.strictEqual(q57.hotspot.polygons.length, 3);
const q57Boxes = QuizRunner.copySoundingHotspots(q57, null);
assert.strictEqual(q57Boxes.length, 3);
assert.ok(QuizRunner.frontSoundingBoxAt({ x: 40, y: 75 }, q57Boxes));
assert.ok(!QuizRunner.frontSoundingBoxAt({ x: 5, y: 5 }, q57Boxes));

const q50 = JSON.parse(read('data/quizzes/q50-iika-combined-image-to-meaning-object-v1.json'));
assert.strictEqual(q50.slides[0].image, 'images/bbq/iika-combined-scene-trial.png');
assert.strictEqual(q50.slides[0].hotspot.shape, 'polygon');

const q44 = JSON.parse(read('data/quizzes/q44-hear-tap-janaizo-v1.json'));
assert.ok(q44.items[2].file.indexOf('clip03_suichu.mp3') !== -1);
assert.strictEqual(q44.items[0].mixed_sentence, '唔係呀，你有冇試過俾人用「嗰個名じゃないぞ」呢種語氣講過呀？');
assert.strictEqual(q44.items[4].mixed_sentence, '心諗「呢個似乎算係個好比喻じゃないぞ」咁樣。');
assert.strictEqual(q44.items[0].valid_file_start, 0.845);
assert.strictEqual(q44.items[0].valid_file_end, 1.775);

const q3minna = JSON.parse(read('data/quizzes/meaning-object-minna-v1.json'));
assert.strictEqual(q3minna.slides[0].text, '深木圓座上六個彩色木雕小人，手拖手圍成一個圓圈。');
assert.ok(q3minna.slides[0].text.indexOf('代表「') === -1);
assert.strictEqual(q3minna.slides[1].image, 'images/bbq/minna-combined-scene-trial.png');
assert.strictEqual(q3minna.slides[1].hotspot.points.length, 88);

const q3kyouwa = JSON.parse(read('data/quizzes/meaning-object-kyouwa-v1.json'));
assert.strictEqual(q3kyouwa.slides[0].text, '無字方格座枱月曆，前格劃灰交叉，緊接一格紅圈插紅頭針。');
assert.ok(q3kyouwa.slides[0].text.indexOf('代表「') === -1);
assert.strictEqual(q3kyouwa.slides[1].image, 'images/bbq/kyouwa-combined-scene-trial.png');
assert.strictEqual(q3kyouwa.slides[1].hotspot.points.length, 34);

const q3bbq = JSON.parse(read('data/quizzes/meaning-object-bbq-v1.json'));
assert.strictEqual(q3bbq.slides[0].text, '黑圓摺腳炭爐，紅炭銀網上烤住金黃雞翼同彩椒肉串。');
assert.strictEqual(q3bbq.slides[1].image, 'images/bbq/bbq-combined-scene-trial.png');

const q3janaizo = JSON.parse(read('data/quizzes/meaning-object-janaizo-v1.json'));
assert.strictEqual(q3janaizo.slides[0].text, '啞黑底托鮮紅圓環斜槓無字禁止牌，頂部裝亮紅圓頂警示燈。');
assert.strictEqual(q3janaizo.slides[1].image, 'images/bbq/janaizo-combined-scene-story.png');

const q6minna = JSON.parse(read('data/quizzes/sounding-minna-v1.json'));
assert.strictEqual(q6minna.slides[1].correct, '棉奶');
assert.deepStrictEqual(q6minna.slides[2].pieces, ['棉', '奶']);

const q6kyouwa = JSON.parse(read('data/quizzes/sounding-kyouwa-v1.json'));
assert.strictEqual(q6kyouwa.slides[1].correct, '橋蛙');
assert.deepStrictEqual(q6kyouwa.slides[2].pieces, ['橋', '蛙']);

const q39minna = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-minna-v1.json'));
assert.strictEqual(q39minna.cloze_sentence, '___一陣記住準時喺門口集合，唔好遲到喎。');

const q39kyouwa = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-kyouwa-v1.json'));
assert.strictEqual(q39kyouwa.cloze_sentence, '___天氣咁好，不如一齊出去行下山啦。');

const q44minna = JSON.parse(read('data/quizzes/q44-hear-tap-minna-v1.json'));
assert.ok(q44minna.items[0].file.indexOf('clip01_rony.mp3') !== -1);

const q44kyouwa = JSON.parse(read('data/quizzes/q44-hear-tap-kyouwa-v1.json'));
assert.ok(q44kyouwa.items[0].file.indexOf('clip01_karaage.mp3') !== -1);

const q3tadano = JSON.parse(read('data/quizzes/meaning-object-tadano-v1.json'));
assert.strictEqual(q3tadano.slides[0].text, '木托盤三隻陶瓷杯，左右鑲金戴皇冠，正中紅杯墊放全素純白杯。');
assert.ok(q3tadano.slides[0].text.indexOf('代表「') === -1);
assert.strictEqual(q3tadano.slides[1].hotspot.points.length, 72);
assert.strictEqual(q3tadano.slides[1].image, 'images/bbq/tadano-combined-scene-trial-2.png');

const q6tadano = JSON.parse(read('data/quizzes/sounding-tadano-v1.json'));
assert.strictEqual(q6tadano.slides[1].correct, '塔蛋腦');
assert.deepStrictEqual(q6tadano.slides[1].distractors, ['衣意卡', '棉奶', '橋蛙']);

const q6bbq = JSON.parse(read('data/quizzes/sounding-bbq-v1.json'));
assert.strictEqual(q6bbq.slides[1].correct, '巴啤箍');

const q6janaizo = JSON.parse(read('data/quizzes/sounding-janaizo-v1.json'));
assert.strictEqual(q6janaizo.slides[1].correct, '榨泥座');
assert.deepStrictEqual(q6janaizo.slides[2].pieces, ['榨', '泥', '座']);

const q49janaizo = JSON.parse(read('data/quizzes/q49-janaizo-sounding-mnemonic-to-combined-image-v1.json'));
assert.strictEqual(q49janaizo.image, 'images/bbq/janaizo-combined-scene-story.png');
assert.strictEqual(q49janaizo.prompts[2].hotspot.left, 70.6);
assert.strictEqual(q49janaizo.prompts[2].hotspot.width, 23.8);
assert.ok(Math.abs((q49janaizo.prompts[2].hotspot.left + q49janaizo.prompts[2].hotspot.width) - 94.4) < 1e-9);

const q39tadano = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-tadano-v1.json'));
assert.strictEqual(q39tadano.cloze_sentence, '呢部唔係___相機，落大雨嗰陣都可以照樣影相。');

const q44iika = JSON.parse(read('data/quizzes/q44-hear-tap-iika-v1.json'));
assert.strictEqual(q44iika.instruction, '聽到呢個字就要撳');
assert.strictEqual(q44iika.draw_count, 2);
assert.strictEqual(q44iika.items[0].mixed_sentence, 'いいか，留心聽住。而家我講嘅嘢你即刻去做。');
assert.strictEqual(q44iika.items[0].valid_file_start, 0.6);
assert.strictEqual(q44iika.items[0].valid_file_end, 1.56);
assert.ok(q44iika.items[0].file.indexOf('clip01_extradio.mp3') !== -1);

const q33 = JSON.parse(read('data/quizzes/pronunciation-contrast-iika-v1.json'));
assert.deepStrictEqual(q33.classification.slides[0].bins.map(function (bin) { return bin.label; }), ['男聲', '女聲']);
assert.strictEqual(q33.classification.slides.length, 1);

const q39 = JSON.parse(read('data/quizzes/q39-cloze-speak-chunk-iika-v1.json'));
assert.strictEqual(q39.cloze_sentence, '___，聽日朝早七點半準時喺大堂集合，千祈唔好遲到。');

const q10 = JSON.parse(read('data/quizzes/example-listen-iika-v1.json'));
assert.strictEqual(q10.slides[0].audio, 'audio/bbq/q10/iika-L1-L2-L3.mp3');

const q6 = JSON.parse(read('data/quizzes/sounding-iika-v1.json'));
assert.strictEqual(q6.slides[1].distractors.length, 3);
assert.strictEqual(q6.slides[1].correct, '衣意卡');
assert.deepStrictEqual(q6.slides[1].distractors, ['棉奶', '橋蛙', '塔蛋腦']);
assert.ok(q6.slides[1].distractors.indexOf('衣意卡') === -1);

const groupJs = read('js/group.js');
assert.ok(groupJs.indexOf("if (file.indexOf('iika') !== -1) return '?v=' + IIKA_CACHE;") !== -1);
assert.ok(groupJs.indexOf("IIKA_CACHE = '20261225sibiika'") !== -1);
assert.ok(groupJs.indexOf("MINNA_CACHE = '20261225sibminna'") !== -1);
assert.ok(groupJs.indexOf("KYOUWA_CACHE = '20261225sibkyouwa'") !== -1);
assert.ok(groupJs.indexOf("TADANO_CACHE = '20261225sibtadano'") !== -1);
assert.ok(groupJs.indexOf("BBQ_CHUNK_CACHE = '20261225sibbbqchunk'") !== -1);
assert.ok(groupJs.indexOf("JANAIZO_CACHE = '20261225sibjanaizo'") !== -1);

const q51tadano = JSON.parse(read('data/quizzes/q51-tadano-yifa-to-meaning-object-link-v1.json'));
assert.deepStrictEqual(
  q51tadano.pairs.map(function (pair) { return [pair.id, pair.left, pair.right]; }),
  [
    ['iika', '聽好呀', '石膏半身雕像，右手兜喺耳背，左手面側豎起食指。'],
    ['minna', '大家', '深木圓座上六個彩色木雕小人，手拖手圍成一個圓圈。'],
    ['kyouwa', '今日', '無字方格座枱月曆，前格劃灰交叉，緊接一格紅圈插紅頭針。'],
    ['tadano', '普通', '木托盤三隻陶瓷杯，左右鑲金戴皇冠，正中紅杯墊放全素純白杯。'],
    ['bbq', '燒烤', '黑圓摺腳炭爐，紅炭銀網上烤住金黃雞翼同彩椒肉串。'],
    ['janaizo', '唔係㗎', '啞黑底托鮮紅圓環斜槓無字禁止牌，頂部裝亮紅圓頂警示燈。'],
  ]
);
const q51iika = JSON.parse(read('data/quizzes/q51-iika-yifa-to-meaning-object-link-v1.json'));
assert.strictEqual(q51iika.pairs[0].left, '聽好呀');
assert.strictEqual(q51iika.pairs[3].left, '普通');
assert.strictEqual(q51iika.pairs[5].left, '唔係㗎');
const q52tadano = JSON.parse(read('data/quizzes/q52-tadano-sounding-short-to-sounding-split-link-v1.json'));
assert.deepStrictEqual(
  q52tadano.chunks.map(function (chunk) { return chunk.pieces.map(function (piece) { return piece.right; }); }),
  [['衣', '意', '卡'], ['棉', '奶'], ['橋', '蛙'], ['塔', '蛋', '腦'], ['巴', '啤', '箍'], ['榨', '泥', '座']]
);
const q52iika = JSON.parse(read('data/quizzes/q52-iika-sounding-short-to-sounding-split-link-v1.json'));
assert.deepStrictEqual(q52iika.chunks[0].pieces.map(function (piece) { return piece.right; }), ['衣', '意', '卡']);
assert.deepStrictEqual(q52iika.chunks[1].pieces.map(function (piece) { return piece.right; }), ['棉', '奶']);
[
  'meaning-object-tadano-v1.json',
  'sounding-tadano-v1.json',
  'example-listen-tadano-v1.json',
  'q44-hear-tap-tadano-v1.json',
  'shadow-025-tadano-v1.json',
  'shadow-05-tadano-v1.json',
  'yifa-to-spoken-target-tadano-v1.json',
  'meaning-object-bbq-v1.json',
  'sounding-bbq-v1.json',
  'q44-hear-tap-bbq-v1.json',
  'shadow-025-bbq-v1.json',
  'meaning-object-janaizo-v1.json',
  'sounding-janaizo-v1.json',
  'q44-hear-tap-janaizo-v1.json',
  'shadow-05-janaizo-v1.json',
].forEach(function (file) {
  assert.ok(
    file.indexOf('tadano') !== -1 ||
    file.indexOf('janaizo') !== -1 ||
    file.indexOf('bbq') !== -1
  );
});
[
  'meaning-object-iika-v1.json',
  'sounding-iika-v1.json',
  'example-listen-iika-v1.json',
  'pronunciation-contrast-iika-v1.json',
  'q39-cloze-speak-chunk-iika-v1.json',
  'q44-hear-tap-iika-v1.json',
  'q49-iika-sounding-mnemonic-to-combined-image-v1.json',
  'q50-iika-combined-image-to-meaning-object-v1.json',
  'q51-iika-yifa-to-meaning-object-link-v1.json',
  'q52-iika-sounding-short-to-sounding-split-link-v1.json',
  'q53-iika-sounding-object-description-to-sounding-split-v1.json',
  'q54-iika-sounding-mnemonic-to-spoken-japanese-v1.json',
  'q55-iika-combined-image-to-sounding-short-bubbles-v1.json',
  'q56-iika-listen-sounding-pieces-combined-image-v1.json',
  'q57-iika-combined-image-to-sounding-object-v1.json',
  'q59-iika-passage-yifa-to-yue-example-v1.json',
  'q60-iika-yifa-to-sounding-object-v1.json',
  'q61-iika-sounding-object-to-speaking-v1.json',
  'yifa-to-yue-example-iika-v1.json',
  'shadow-025-iika-v1.json',
  'shadow-05-iika-v1.json',
  'yifa-to-spoken-target-iika-v1.json',
].forEach(function (file) {
  assert.ok(file.indexOf('iika') !== -1);
});

assert.ok(read('js/app.js').indexOf('iika-minna-kyouwa-tadano-bbq-janaizo') !== -1);
assert.ok(read('js/group.js').indexOf('data/manifest-iika.json') !== -1);
assert.ok(read('index.html').indexOf('いいか みんな今日はただのバーベキューじゃないぞ開始只得いいか') !== -1);
assert.ok(fs.existsSync(path.join(root, 'images/bbq/iika-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/iika-combined-scene-trial.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/bbq/q44/janaizo/clip03_suichu.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/bbq/tadano/chunk-tadano.mp3')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/tadano-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/tadano-combined-scene-trial-2.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/bbq-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/bbq-combined-scene-trial.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/janaizo-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/janaizo-combined-scene-story.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/minna-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/minna-combined-scene-trial.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/kyouwa-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/bbq/kyouwa-combined-scene-trial.png')));
assert.ok(groupJs.indexOf("BBQ_FIVE_SCENE_CACHE = '20261229bbq5img'") !== -1);
assert.ok(fs.existsSync(path.join(root, 'audio/bbq/q44/minna/clip01_rony.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/bbq/q33/kyouwa/cut01_karaage.mp3')));

console.log('bbq sentence tests passed');

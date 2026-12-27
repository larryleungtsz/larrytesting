/**
 * Three new V2 sentence groups from the delivered packs.
 * 野原さん and じゃないですか? are live after their packs arrived.
 *   node test/three-new-sentences.test.js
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

function loadJson(rel) {
  return JSON.parse(read(rel));
}

const groups = loadJson('data/groups.json').groups;
const bySlug = {};
groups.forEach(function (group) { bySlug[group.slug] = group; });

assert.strictEqual(groups[groups.length - 6].slug, 'arewa-tashika-beigetsushojino');
assert.strictEqual(groups[groups.length - 5].slug, 'korewa-futabashojino-noharasan-janaidesuka');
assert.strictEqual(groups[groups.length - 4].slug, 'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide');
assert.strictEqual(groups[groups.length - 3].slug, 'moshikashite-sochiramo-tareisanno-osasoide');
assert.strictEqual(groups[groups.length - 2].slug, 'masaka-raibaruno-made-yobareteitanante');
assert.strictEqual(groups[groups.length - 1].slug, 'touchan-oratachimo-hayaku-youishite-oniku-tabeyo');

assert.deepStrictEqual(bySlug['arewa-tashika-beigetsushojino'].chunks.map(function (c) { return c.text; }), [
  'あれは', '確か', '米月商事の',
]);
assert.deepStrictEqual(bySlug['korewa-futabashojino-noharasan-janaidesuka'].chunks.map(function (c) { return c.text; }), [
  'これは', '双葉商事の', '野原さん', 'じゃないですか?',
]);
assert.deepStrictEqual(
  bySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'].chunks.map(function (c) { return c.text; }),
  ['お久しぶりですね', '場津田さん']
);
assert.strictEqual(
  bySlug['ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide'].sentence,
  'お久しぶりですね 場津田さん'
);
assert.deepStrictEqual(
  bySlug['moshikashite-sochiramo-tareisanno-osasoide'].chunks.map(function (c) { return c.text; }),
  ['もしかして', 'そちらも', '多礼賀さんの', 'お誘いで']
);
assert.strictEqual(
  bySlug['moshikashite-sochiramo-tareisanno-osasoide'].sentence,
  'もしかして そちらも 多礼賀さんの お誘いで'
);
assert.deepStrictEqual(
  bySlug['masaka-raibaruno-made-yobareteitanante'].chunks.map(function (c) { return c.text; }),
  ['まさか', 'ライバルの', 'まで', '呼ばれていたなんて']
);
assert.strictEqual(bySlug['masaka-raibaruno-made-yobareteitanante'].sentence, 'まさか ライバルの まで 呼ばれていたなんて');
assert.ok(bySlug['masaka-raibaruno-made-yobareteitanante'].chunks.every(function (c) {
  return c.text !== '米月商事';
}));
assert.deepStrictEqual(
  bySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'].chunks.map(function (c) { return c.text; }),
  ['父ちゃん']
);
assert.strictEqual(bySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'].title, '父ちゃん オラたちも 早く 用意して お肉 食べよ');
assert.strictEqual(bySlug['touchan-oratachimo-hayaku-youishite-oniku-tabeyo'].sentence, '父ちゃん オラたちも 早く 用意して お肉 食べよ');

const liveKeys = [
  ['arewa', 1, 'あれは 確か 米月商事の'],
  ['tashika', 2, 'あれは 確か 米月商事の'],
  ['beigetsushojino', 3, 'あれは 確か 米月商事の'],
  ['korewa', 1, 'これは 双葉商事の 野原さん じゃないですか?'],
  ['futabashojino', 2, 'これは 双葉商事の 野原さん じゃないですか?'],
  ['noharasan', 3, 'これは 双葉商事の 野原さん じゃないですか?'],
  ['janaidesuka', 4, 'これは 双葉商事の 野原さん じゃないですか?'],
  ['ohisashiburidesune', 1, 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで'],
  ['batsudasan', 2, 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで'],
  ['moshikashite', 3, 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで'],
  ['sochiramo', 4, 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで'],
  ['tareisanno', 5, 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで'],
  ['osasoide', 6, 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで'],
  ['masaka', 1, 'まさか ライバルの まで 呼ばれていたなんて'],
  ['raibaruno', 2, 'まさか ライバルの まで 呼ばれていたなんて'],
  ['made', 3, 'まさか ライバルの まで 呼ばれていたなんて'],
  ['yobareteitanante', 4, 'まさか ライバルの まで 呼ばれていたなんて'],
  ['touchan', 1, '父ちゃん オラたちも 早く 用意して お肉 食べよ'],
];

const iyaiya = loadJson('data/manifest-iyaiya.json');
liveKeys.forEach(function (row) {
  const manifest = loadJson('data/manifest-' + row[0] + '.json');
  assert.strictEqual(manifest.quizzes.length, 61, row[0]);
  assert.deepStrictEqual(
    manifest.quizzes.map(function (q) { return q.q_number; }),
    iyaiya.quizzes.map(function (q) { return q.q_number; })
  );
  assert.ok(manifest.quizzes.every(function (q) {
    return q.chunk_id === row[1] && q.sentence === row[2];
  }), row[0]);
  const start = Schedule.practiceSequenceGate(manifest.quizzes, {}, Date.parse('2026-12-27T08:00:00+08:00'));
  assert.deepStrictEqual(start.steps.map(function (q) { return q.q_number; }), ['Q51', 'Q7']);
});

assert.ok(fs.existsSync(path.join(root, 'data/manifest-janaidesuka.json')));
assert.ok(fs.existsSync(path.join(root, 'data/quizzes/meaning-object-janaidesuka-v1.json')));
assert.ok(fs.existsSync(path.join(root, 'data/manifest-noharasan.json')));
assert.ok(fs.existsSync(path.join(root, 'data/quizzes/meaning-object-noharasan-v1.json')));

const q3 = loadJson('data/quizzes/meaning-object-arewa-v1.json');
assert.ok(q3.slides[0].text.indexOf('代表「') === -1);
['meaning-object-noharasan-v1.json', 'meaning-object-janaidesuka-v1.json'].forEach(function (name) {
  const quiz = loadJson('data/quizzes/' + name);
  assert.ok(quiz.slides[0].text.indexOf('代表「譯法」') === -1, name);
});
['q50-noharasan-combined-image-to-meaning-object-v1.json', 'q50-janaidesuka-combined-image-to-meaning-object-v1.json'].forEach(function (name) {
  const quiz = loadJson('data/quizzes/' + name);
  quiz.slides[1].bubbles.forEach(function (bubble) {
    assert.ok(String(bubble.text).indexOf('代表「譯法」') === -1, name);
  });
});
assert.strictEqual(q3.slides[1].hotspot.shape, 'polygon');
assert.ok(QuizRunner.pointInHotspot({ x: 50, y: 30 }, q3.slides[1].hotspot) || q3.slides[1].hotspot.points.length >= 3);

const q6 = loadJson('data/quizzes/sounding-ohisashiburidesune-v1.json');
assert.strictEqual(q6.slides[1].correct, '窩氣鯊士布梨的士女');
assert.deepStrictEqual(q6.slides[2].pieces, ['窩', '氣', '鯊', '士', '布', '梨', '的士', '女']);

const q44 = loadJson('data/quizzes/q44-hear-tap-arewa-v1.json');
assert.strictEqual(q44.items[0].mixed_sentence, '呀，不過又係喎，隻眼呢，あれは用肌肉嚟調節厚度㗎喎。');
assert.ok(fs.existsSync(path.join(root, q44.items[0].file)));
assert.ok(fs.existsSync(path.join(root, 'audio/arewa/arewa/chunk-arewa.mp3')));
assert.ok(fs.existsSync(path.join(root, 'images/arewa/arewa-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/ohisashiburidesune/batsudasan/chunk-batsudasan.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/ohisashiburidesune/tareisanno/chunk-tareisanno.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/korewa/noharasan/chunk-noharasan.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/korewa/janaidesuka/chunk-janaidesuka.mp3')));
assert.ok(fs.existsSync(path.join(root, 'images/korewa/noharasan-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/korewa/janaidesuka-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/masaka/chunk-masaka.mp3')));
assert.ok(fs.existsSync(path.join(root, 'images/masaka/masaka-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/q10/masaka-L1-L2-L3.mp3')));
const q3m = loadJson('data/quizzes/meaning-object-masaka-v1.json');
assert.ok(q3m.slides[0].text.indexOf('代表「譯法」') === -1);
const q50m = loadJson('data/quizzes/q50-masaka-combined-image-to-meaning-object-v1.json');
q50m.slides[1].bubbles.forEach(function (bubble) {
  assert.ok(String(bubble.text).indexOf('代表「譯法」') === -1);
});
const q6m = loadJson('data/quizzes/sounding-masaka-v1.json');
assert.strictEqual(q6m.slides[1].correct, '馬沙咖');
assert.deepStrictEqual(q6m.slides[2].pieces, ['馬', '沙', '咖']);
const q44m = loadJson('data/quizzes/q44-hear-tap-masaka-v1.json');
assert.strictEqual(q44m.items[0].mixed_sentence, '咁即係，但係兩個人都まさか會係單身，一直當咗對方已經有伴侶、已經結咗婚，純粹係先入為主。');
assert.ok(fs.existsSync(path.join(root, q44m.items[0].file)));
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/raibaruno/chunk-raibaruno.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/made/chunk-made.mp3')));
assert.ok(fs.existsSync(path.join(root, 'images/masaka/raibaruno-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/masaka/made-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/q10/raibaruno-L1-L2-L3.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/q10/made-L1-L2-L3.mp3')));
['meaning-object-raibaruno-v1.json', 'meaning-object-made-v1.json'].forEach(function (name) {
  const quiz = loadJson('data/quizzes/' + name);
  assert.ok(quiz.slides[0].text.indexOf('代表「譯法」') === -1, name);
});
['q50-raibaruno-combined-image-to-meaning-object-v1.json', 'q50-made-combined-image-to-meaning-object-v1.json'].forEach(function (name) {
  const quiz = loadJson('data/quizzes/' + name);
  quiz.slides[1].bubbles.forEach(function (bubble) {
    assert.ok(String(bubble.text).indexOf('代表「譯法」') === -1, name);
  });
});
const q6r = loadJson('data/quizzes/sounding-raibaruno-v1.json');
assert.strictEqual(q6r.slides[1].correct, '拉巴老腦');
assert.deepStrictEqual(q6r.slides[2].pieces, ['拉', '巴', '老', '腦']);
const q6made = loadJson('data/quizzes/sounding-made-v1.json');
assert.strictEqual(q6made.slides[1].correct, '馬地');
assert.deepStrictEqual(q6made.slides[2].pieces, ['馬', '地']);
const q44r = loadJson('data/quizzes/q44-hear-tap-raibaruno-v1.json');
assert.strictEqual(q44r.items[0].mixed_sentence, '所以運慶嘅作品隨著時代越嚟越精益求精，始終都係因為呢個ライバルの存在影響好大。');
assert.ok(fs.existsSync(path.join(root, q44r.items[0].file)));
const q44made = loadJson('data/quizzes/q44-hear-tap-made-v1.json');
assert.strictEqual(q44made.items[0].mixed_sentence, '舉例講，見到身邊嘅人開開心心咁挑戰緊啲咩、或者活出真我嘅樣，唔知點解 まで 自己都得到勇氣。');
assert.ok(fs.existsSync(path.join(root, q44made.items[0].file)));
assert.ok(read('index.html').indexOf('お久しぶりですね做完 T1，再等 1 小時之後，先加入もしかして') !== -1);
assert.ok(read('index.html').indexOf('もしかして做完 T1，再等 1 小時之後，先加入まさか') !== -1);
assert.ok(read('index.html').indexOf('お久しぶりですね做完 T1，再等 1 小時之後，先加入まさか') === -1);
assert.ok(read('index.html').indexOf('まさか ライバルの まで 呼ばれていたなんて開始只得まさか') !== -1);
assert.ok(read('index.html').indexOf('まさか做完 T1，再等 6 小時之後，先加入ライバルの') !== -1);
assert.ok(read('index.html').indexOf('ライバルの做完 T1，再等 6 小時之後，先加入まで') !== -1);
assert.ok(read('index.html').indexOf('まで做完 T1，再等 6 小時之後，先加入呼ばれていたなんて') !== -1);
assert.ok(read('index.html').indexOf('まさか做完 T1，再等 1 小時之後，先加入父ちゃん') !== -1);
assert.ok(read('index.html').indexOf('父ちゃん オラたちも 早く 用意して お肉 食べよ開始只得父ちゃん') !== -1);
assert.ok(read('index.html').indexOf('お久しぶりですね 場津田さん開始只得お久しぶりですね') !== -1);
assert.ok(read('index.html').indexOf('もしかして そちらも 多礼賀さんの お誘いで開始只得もしかして') !== -1);
assert.ok(read('js/app.js').indexOf('data/manifest-masaka.json?v=20261227masaka') !== -1);
assert.ok(read('js/app.js').indexOf('data/manifest-raibaruno.json?v=20261227raibaruno') !== -1);
assert.ok(read('js/app.js').indexOf('data/manifest-made.json?v=20261227raibaruno') !== -1);
assert.ok(read('js/app.js').indexOf('data/manifest-yobareteitanante.json?v=20261227yobare') !== -1);
assert.ok(read('js/app.js').indexOf('data/manifest-touchan.json?v=20261227yobare') !== -1);
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/yobareteitanante/chunk-yobareteitanante.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/touchan/touchan/chunk-touchan.mp3')));
assert.ok(fs.existsSync(path.join(root, 'images/masaka/yobareteitanante-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'images/touchan/touchan-combined.png')));
assert.ok(fs.existsSync(path.join(root, 'audio/masaka/q10/yobareteitanante-L1-L2-L3.mp3')));
assert.ok(fs.existsSync(path.join(root, 'audio/touchan/q10/touchan-L1-L2-L3.mp3')));
['meaning-object-yobareteitanante-v1.json', 'meaning-object-touchan-v1.json'].forEach(function (name) {
  const quiz = loadJson('data/quizzes/' + name);
  assert.ok(quiz.slides[0].text.indexOf('代表「譯法」') === -1, name);
});

const q33b = loadJson('data/quizzes/pronunciation-contrast-batsudasan-v1.json');
assert.deepStrictEqual(q33b.confirmed_reading_types, ['男聲']);
assert.strictEqual(q33b.reading_type_pools['男聲'].clips.length, 1);
assert.ok(!q33b.reading_type_pools['女聲']);
const slides = QuizRunner.pronunciationContrastSlides(q33b);
assert.ok(slides.length >= 1);
assert.ok(slides[0].clips && slides[0].clips.length === 1);
assert.strictEqual(slides[0].clips[0].reading_type, '男聲');

const q33m = loadJson('data/quizzes/pronunciation-contrast-beigetsushojino-v1.json');
assert.deepStrictEqual(q33m.confirmed_reading_types, ['男聲']);
assert.strictEqual(q33m.reading_type_pools['男聲'].clips.length, 5);

assert.ok(read('index.html').indexOf('あれは 確か 米月商事の開始只得あれは') !== -1);
assert.ok(read('index.html').indexOf('双葉商事の做完 T1，再等 6 小時之後，先加入野原さん') !== -1);
assert.ok(read('index.html').indexOf('野原さん做完 T1，再等 6 小時之後，先加入じゃないですか?') !== -1);
assert.ok(read('index.html').indexOf('野原さん未有材料，じゃないですか?未加入') === -1);
assert.ok(read('js/group.js').indexOf('上一句第一個 chunk 做完 T1，再等 1 小時之後先可以開始。') !== -1);
assert.ok(read('js/app.js').indexOf('data/manifest-arewa.json?v=20261227three') !== -1);
assert.ok(read('js/unlocked-run.js').indexOf('data/manifest-korewa.json?v=20261227three') !== -1);
assert.ok(read('data/schedule.json').length > 0);

console.log('three new sentence tests passed');

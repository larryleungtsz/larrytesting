/**
 * Q6 pronunciation_sounding_select stays on disk and off goku-semai-roji.
 * Nine roji files plus the official shared ある row. No sounding-roji-6.
 * Slide 2 keeps the official sounding string and distractors.
 * Slide 3 asks one piece at a time, using the accepted descriptions.
 * The JSON stays, including the redesigned slides and the runner.
 * Those rows are not in the manifest. pronunciation-contrast-aru-v1 stays.
 * Q1–Q5 and Q39–Q46 stay off. pronunciation-contrast-aru-v1 is the live queue.
 *   node test/pronunciation-sounding-select.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const CACHE = '20261216q7step';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';
const CHUNKS = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
const SHARED_ID = 'sounding-chashu-shittori-8-v1';
const SCHEDULE_SHA256 = '30458b8d76a6bc4fed6f6dfce9c2bf1237d8588068bf093826e608354081ae84';
const NOW = Date.parse('2026-12-16T12:00:00+08:00');
const LIVE = [
  'sounding-roji-1-v1',
  'sounding-roji-2-v1',
  'sounding-roji-3-v1',
  'sounding-roji-4-v1',
  'sounding-roji-5-v1',
  'q59-goku-passage-yifa-to-yue-example-v1',
  SHARED_ID,
  'sounding-roji-7-v1',
  'sounding-roji-8-v1',
  'sounding-roji-9-v1',
  'sounding-roji-10-v1',
];
const AUDIO = {
  1: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3',
  2: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-semai.mp3',
  3: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-rojino.mp3',
  4: 'audio/chunk-okuni-start-earlier.mp3',
  5: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/4bc4cf9c58f31df39548b5b584c66c11145a3578/audio/chunk-hissorito.mp3',
  6: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-aru.mp3',
  7: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/9bb9cbac845d0da464e3e275835569e4dcc6cc10/audio/chunk-misede.mp3',
  8: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-sukoshidemo.mp3',
  9: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-kiwonukuto.mp3',
  10: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-miotoshiteshimau.mp3',
};
const SLIDE2 = {
  1: { correct: '哥拳', distractors: ['蛇賣', '攞氈螺', '鱷拳梨'] },
  2: { correct: '蛇賣', distractors: ['攞氈螺', '鱷拳梨', 'Heat鎖裂駝'] },
  3: { correct: '攞氈螺', distractors: ['鱷拳梨', 'Heat鎖裂駝', '壓路'] },
  4: { correct: '鱷拳梨', distractors: ['Heat鎖裂駝', '壓路', 'meat蛇掟'] },
  5: { correct: 'Heat鎖裂駝', distractors: ['壓路', 'meat蛇掟', 'squat獅釘磨'] },
  6: { correct: '壓路', distractors: ['call機咩毛', '座多', '𦣇call'] },
  7: { correct: 'meat蛇掟', distractors: ['squat獅釘磨', '企鵝碌cool丼', '米鵝dog舌釘獅馬烏'] },
  8: { correct: 'squat獅釘磨', distractors: ['企鵝碌cool丼', '米鵝dog舌釘獅馬烏', 'meat蛇掟'] },
  9: { correct: '企鵝碌cool丼', distractors: ['米鵝dog舌釘獅馬烏', 'squat獅釘磨', 'meat蛇掟'] },
  10: { correct: '米鵝dog舌釘獅馬烏', distractors: ['企鵝碌cool丼', 'squat獅釘磨', 'meat蛇掟'] },
};
const PIECES = {
  1: { pieces: ['哥', '拳'], options: ['綠色尖耳哥布林', '超巨型綠色拳頭'] },
  2: { pieces: ['蛇', '賣'], options: ['盤起身體、抬高頭的蛇', '掛牆小型木製雜貨檔'] },
  3: { pieces: ['攞', '氈', '螺'], options: ['伸手向高處抓取的動作', '向外垂下的流蘇長氈', '仰頭向上望的卡通螺'] },
  4: { pieces: ['鱷', '拳', '梨'], options: ['站在走廊模型旁的鱷魚', '戴住拳套、握實揮出的拳頭', '表情暈眩、身體後傾的卡通梨'] },
  5: { pieces: ['Heat鎖', '裂駝'], options: ['蹲在明火 gas 爐旁、手持鎖鏈的人形', '身體出現裂紋的駱駝'] },
  6: { pieces: ['壓路'], options: ['輾過路面的重型壓路機'] },
  7: { pieces: ['meat', '蛇', '掟'], options: ['一塊未煮的生牛扒', '盤在石路上、張開嘴的大蛇', '拋向店鋪、停在半空的投擲動作'] },
  8: { pieces: ['squat', '獅', '釘', '磨'], options: ['屈膝下蹲的深蹲姿勢', '一隻獅子', '垂直豎立、正被敲打的一粒釘', '放在木座上的石製豆腐磨機'] },
  9: { pieces: ['企鵝', '碌cool', '丼'], options: ['一隻黑白身軀的企鵝', '在冰面上不停翻滾滑動的動作', '一碗丼飯'] },
  10: { pieces: ['米鵝', 'dog', '舌釘', '獅馬烏'], options: ['全身羽毛變成米粒的鵝', '一隻站立的狗', '嘴前端的一粒銀色圓珠', '皮膚偏黑、獅上身馬下身、背部融合光頭男上身的動物'] },
};
const OFF_PREFIXES = [
  'q39-', 'q40-', 'q41-', 'q42-', 'q43-', 'q44-', 'q45-', 'q46-',
  'loci-roji-', 'gloss-palace-roji-', 'meaning-object-', 'shadow-025-', 'story-roji-', 'story-aru-',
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
  return 'data/quizzes/sounding-roji-' + n + '-v1.json';
}

function dueIds(manifest, schedule, chunkState, completedStages) {
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: chunkState,
      completedStages: completedStages || [],
      now: NOW,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  return Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; });
}

function objectiveDue(schedule, chunkState, completedStages) {
  return Schedule.dueStages({
    objective: 'pronunciation_sounding_select',
    kind: 'chunk',
    schedule: schedule,
    chunkState: chunkState,
    completedStages: completedStages || [],
    now: NOW,
    admitted: true,
    skipped: false,
  });
}

test('ten Q6 quizzes stay on disk and off the manifest', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const scheduleBytes = fs.readFileSync(path.join(root, 'data/schedule.json'));
  const schedule = JSON.parse(scheduleBytes.toString('utf8'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(crypto.createHash('sha256').update(scheduleBytes).digest('hex'), SCHEDULE_SHA256);
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_sounding_select, [
    'T01', 'T02', 'T03', 'T1', 'T5', 'T8',
  ]);
  LIVE.forEach(function (id) {
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1' || id === 'sounding-roji-1-v1') {
      assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
      return;
    }
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'pronunciation_sounding_select' && meta.quiz_id === 'sounding-roji-1-v1'; }));
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/sounding-roji-6-v1.json')));
  assert.deepStrictEqual(objectiveDue(schedule, { stageIndex: 0, lastCompletedAt: null }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, { stageIndex: 1, lastCompletedAt: null }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, {
    stageIndex: 1,
    lastCompletedAt: new Date(NOW - 30 * 60 * 1000).toISOString(),
  }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: new Date(NOW - 60 * 1000).toISOString(),
  }), ['T01']);
  assert.deepStrictEqual(objectiveDue(schedule, {
    stageIndex: Schedule.T1_STAGE_INDEX + 1,
    lastCompletedAt: new Date(NOW - 10 * 24 * 3600 * 1000).toISOString(),
  }), ['T01']);
  assert.ok(Schedule.OBJECTIVE_PRACTICE_ORDER.indexOf('pronunciation_sounding_select') === -1);
  assert.ok(Schedule.compareObjectives('pronunciation_contrast', 'pronunciation_sounding_select') < 0);
  OFF_PREFIXES.forEach(function (prefix) {
    assert.ok(!manifest.quizzes.some(function (meta) {
      return String(meta.quiz_id).indexOf(prefix) === 0 && ['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(meta.quiz_id) === -1;
    }), prefix);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.sentence === CHASHU_SENTENCE; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'story_select_image'; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === SHARED_ID; }));
  CHUNKS.forEach(function (text, index) {
    const n = index + 1;
    const rel = fileFor(n);
    const raw = fs.readFileSync(path.join(root, rel));
    const quiz = JSON.parse(raw.toString('utf8'));
    const meta = manifest.quizzes.filter(function (row) { return row.file === rel; })[0];
    const piece = PIECES[n];
    assert.strictEqual(quiz.objective, 'pronunciation_sounding_select');
    assert.strictEqual(quiz.level, 1);
    assert.strictEqual(quiz.variant, 1);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.slides[0].type, 'audio_listen');
    assert.strictEqual(quiz.slides[0].instruction, '請聆聽。');
    assert.strictEqual(quiz.slides[0].self_check, false);
    assert.strictEqual(quiz.slides[0].rate, 1);
    assert.strictEqual(quiz.slides[0].audio, AUDIO[n]);
    assert.strictEqual(quiz.slides[1].type, 'select_text');
    assert.strictEqual(quiz.slides[1].instruction, '選出正確的諧音串。');
    assert.strictEqual(quiz.slides[1].shuffle, true);
    assert.strictEqual(quiz.slides[1].correct, SLIDE2[n].correct);
    assert.deepStrictEqual(quiz.slides[1].distractors, SLIDE2[n].distractors);
    assert.deepStrictEqual(quiz.feedback, { on_wrong: 'show_correct' });
    if (n === 1) assert.ok(meta && meta.quiz_id === 'sounding-roji-1-v1');
    else assert.strictEqual(meta, undefined);
    assert.strictEqual(quiz.slides.length, 3);
    assert.strictEqual(quiz.slides[2].type, 'sounding_piece');
    assert.strictEqual(quiz.slides[2].shuffle, false);
    assert.strictEqual(quiz.slides[2].instruction, undefined);
    assert.deepStrictEqual(quiz.slides[2].pieces, piece.pieces);
    assert.deepStrictEqual(quiz.slides[2].options, piece.options);
    assert.strictEqual(quiz.slides[2].options.length, quiz.slides[2].pieces.length);
    quiz.slides[2].options.forEach(function (option) {
      assert.ok(option.indexOf(' = ') === -1, option);
      assert.ok(option.indexOf('待對圖確認') === -1, option);
      assert.ok(option.indexOf('暫擬') === -1, option);
    });
    if (n === 6) {
      assert.strictEqual(quiz.quiz_id, SHARED_ID);
      assert.strictEqual(quiz.chunk.id, 8);
      assert.strictEqual(quiz.sentence, CHASHU_SENTENCE);
      assert.strictEqual(quiz.slides[2].options.length, 1);
    } else {
      assert.strictEqual(quiz.quiz_id, 'sounding-roji-' + n + '-v1');
      assert.strictEqual(quiz.chunk.id, n);
      assert.strictEqual(quiz.sentence, SENTENCE);
    }
    assert.deepStrictEqual(QuizRunner.prepareSlides(quiz), quiz.slides);
  });
  const freshDue = dueIds(manifest, schedule, { stageIndex: 0, lastCompletedAt: null });
  const caughtUp = dueIds(manifest, schedule, {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: new Date(NOW - 60 * 1000).toISOString(),
  });
  LIVE.forEach(function (id) {
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1' || id === 'sounding-roji-1-v1') {
      assert.ok(freshDue.indexOf(id) !== -1, id);
      assert.ok(caughtUp.indexOf(id) !== -1, id);
      return;
    }
    assert.strictEqual(freshDue.indexOf(id), -1, id);
    assert.strictEqual(caughtUp.indexOf(id), -1, id);
  });
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('sounding-roji-') !== -1 || file.indexOf('sounding-chashu-shittori-') !== -1") !== -1);
  assert.ok(read('data/schedule.json').indexOf(CACHE) === -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('十題 Q6 `pronunciation_sounding_select`') === 0 && line.indexOf('暫時下架') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('已登記') === -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(how[0].indexOf('開始練習唔會載入') !== -1);
  assert.ok(how[0].indexOf('時間表唔會自己發明題目') !== -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('pronunciation-contrast-aru-v1') !== -1);
  assert.ok(how[0].indexOf('冇改 `data/schedule.json`') !== -1);
  assert.ok(how[0].indexOf('catch-up') === -1);
  assert.ok(how[0].indexOf('已記住讀音') !== -1);
  assert.ok(how[0].indexOf('記住咗') === -1);
  assert.ok(how[0].indexOf('播放') !== -1);
  assert.ok(how[0].indexOf('重播') !== -1);
  assert.ok(how[0].indexOf('未播之前唔顯示「已記住讀音」') !== -1);
  assert.ok(how[0].indexOf('隔離同一行') !== -1);
  assert.ok(how[0].indexOf('每一截揀啱都先浮出綠色「啱」') !== -1);
  assert.ok(how[0].indexOf('800ms') !== -1);
  assert.ok(how[0].indexOf('最後一截揀啱都浮出「啱」，唔出「下一題」') !== -1);
  assert.ok(how[0].indexOf('請聆聽。') !== -1);
  assert.ok(how[0].indexOf('選出正確的諧音串。') !== -1);
  assert.ok(how[0].indexOf('唔再顯示「將各截諧音排成正確次序。」') !== -1);
  assert.ok(how[0].indexOf('冇 `sounding-roji-6-v1`') !== -1);
  assert.ok(how[0].indexOf('音檔同干擾一字不改') !== -1);
  assert.ok(how[0].indexOf('綠色尖耳哥布林') !== -1);
  assert.ok(how[0].indexOf('超巨型綠色拳頭') !== -1);
  assert.ok(how[0].indexOf('輾過路面的重型壓路機') !== -1);
  assert.ok(how[0].indexOf('待對圖確認') === -1);
  assert.ok(how[0].indexOf('暫擬') === -1);
  assert.ok(how[0].indexOf(CHASHU_SENTENCE) !== -1);
  assert.ok(how[0].indexOf('chunk 1–5，然後 `pronunciation-contrast-aru-v1`，然後 `sounding-chashu-shittori-8-v1`，然後 chunk 7–10') === -1);
  LIVE.forEach(function (id) {
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1') return;
    assert.ok(how[0].indexOf(id) !== -1, id);
  });
  CHUNKS.forEach(function (_, index) {
    const quiz = JSON.parse(read(fileFor(index + 1)));
    const correct = quiz.slides.filter(function (slide) { return slide.type === 'select_text'; })[0].correct;
    assert.ok(how[0].indexOf(correct) !== -1, quiz.quiz_id);
  });
});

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
    this.attributes = {};
    this.listeners = {};
    this.style = {};
    this._text = '';
    this.playCalls = 0;
    this.controls = false;
    this.playbackRate = 1;
    this.currentTime = 0;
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
  Node.prototype.setAttribute = function (name, value) {
    this.attributes[name] = value == null ? '' : String(value);
  };
  Node.prototype.getAttribute = function (name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  };
  Node.prototype.addEventListener = function (type, fn) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(fn);
  };
  Node.prototype.removeEventListener = function () {};
  Node.prototype.appendChild = function (child) {
    if (child.parentNode && child.parentNode.children) {
      const old = child.parentNode.children;
      const at = old.indexOf(child);
      if (at !== -1) old.splice(at, 1);
    }
    child.parentNode = this;
    this.children.push(child);
    return child;
  };
  Node.prototype.remove = function () {
    if (!this.parentNode || !this.parentNode.children) return;
    const at = this.parentNode.children.indexOf(this);
    if (at !== -1) this.parentNode.children.splice(at, 1);
    this.parentNode = null;
  };
  Node.prototype.click = function () {
    (this.listeners.click || []).slice().forEach(function (fn) {
      fn({ type: 'click', preventDefault: function () {} });
    });
  };
  Node.prototype.play = function () {
    this.playCalls += 1;
    this.playedRate = this.playbackRate;
    return { catch: function () {} };
  };
  Node.prototype.pause = function () {};
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
  const timers = [];
  global.setTimeout = function (fn, ms) {
    const item = { fn: fn, ms: ms, cleared: false };
    timers.push(item);
    return item;
  };
  global.clearTimeout = function (id) {
    if (id) id.cleared = true;
  };
  global.__flushQ6 = function (ms) {
    timers.slice().forEach(function (item) {
      if (item.cleared) return;
      if (ms != null && item.ms !== ms) return;
      item.cleared = true;
      item.fn();
    });
  };
  global.__q6Timers = timers;
}

function walk(node, fn) {
  if (!node) return;
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function findAll(rootNode, pred) {
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function buttonByText(rootNode, text) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === text;
  })[0] || null;
}

function texts(rootNode) {
  const out = [];
  walk(rootNode, function (node) {
    if (node._text) out.push(node._text);
  });
  return out;
}

function choiceButtons(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('choice') !== -1;
  });
}

function loadQuiz(n) {
  return JSON.parse(read(fileFor(n)));
}

function runQuiz(quiz) {
  installDom();
  const host = global.document.createElement('div');
  const passed = { n: 0 };
  QuizRunner.run(quiz, host, {
    context: { groupSlug: 'goku-semai-roji', kind: 'chunk', chunkId: 1, chunkText: '極く' },
    onPass: function () { passed.n += 1; },
  });
  return { host: host, passed: passed };
}

function openSlide3(n) {
  const view = runQuiz(loadQuiz(n));
  const remember = buttonByText(view.host, '已記住讀音');
  remember.disabled = false;
  buttonByText(view.host, '播放').click();
  remember.click();
  buttonByText(view.host, SLIDE2[n].correct).click();
  return view;
}

test('極く slide 1 plays once before 已記住讀音 can advance', function () {
  const view = runQuiz(loadQuiz(1));
  const host = view.host;
  assert.ok(texts(host).indexOf('請聆聽。') !== -1);
  const play = buttonByText(host, '播放');
  const remember = buttonByText(host, '已記住讀音');
  assert.ok(play);
  assert.ok(remember);
  assert.strictEqual(remember.hidden, true);
  assert.strictEqual(remember.getAttribute('hidden'), '');
  assert.strictEqual(remember.parentNode, play.parentNode);
  assert.ok(play.parentNode.className.indexOf('q6-listen-row') !== -1);
  assert.ok(play.parentNode.children.indexOf(play) < play.parentNode.children.indexOf(remember));
  assert.ok(!buttonByText(host, '記住咗'));
  assert.ok(!buttonByText(host, '開始錄音'));
  assert.ok(!buttonByText(host, '完成跟讀'));
  assert.ok(!buttonByText(host, '✓ 通過'));
  assert.ok(!buttonByText(host, '✗ 再試'));
  const audio = findAll(host, function (node) { return node.tagName === 'AUDIO'; })[0];
  assert.strictEqual(audio.controls, false);
  assert.strictEqual(audio.src, AUDIO[1]);
  remember.click();
  assert.ok(texts(host).indexOf('選出正確的諧音串。') === -1);
  assert.strictEqual(buttonByText(host, '播放'), play);
  play.click();
  assert.strictEqual(play.textContent, '重播');
  assert.strictEqual(audio.playCalls, 1);
  assert.strictEqual(audio.playedRate, 1);
  assert.strictEqual(audio.currentTime, 0);
  assert.strictEqual(remember.hidden, false);
  assert.strictEqual(remember.getAttribute('hidden'), null);
  assert.strictEqual(remember.parentNode, play.parentNode);
  play.click();
  assert.strictEqual(play.textContent, '重播');
  assert.strictEqual(audio.playCalls, 2);
  assert.strictEqual(audio.currentTime, 0);
  remember.click();
  assert.ok(texts(host).indexOf('選出正確的諧音串。') !== -1);
  assert.ok(buttonByText(host, '哥拳'));
});

test('極く slide 3 asks 哥 then 拳 and keeps both descriptions', function () {
  const orders = [];
  for (var i = 0; i < 12; i++) {
    const view = openSlide3(1);
    const labels = choiceButtons(view.host).map(function (button) { return button.textContent; });
    orders.push(labels.join('|'));
    assert.deepStrictEqual(labels.slice().sort(), PIECES[1].options.slice().sort());
    assert.ok(texts(view.host).indexOf('哥') !== -1);
    assert.ok(texts(view.host).indexOf('將各截諧音排成正確次序。') === -1);
    assert.ok(!buttonByText(view.host, '確認'));
    buttonByText(view.host, '超巨型綠色拳頭').click();
    assert.ok(texts(view.host).indexOf('唔啱') !== -1);
    assert.ok(texts(view.host).indexOf('正確') === -1);
    assert.strictEqual(findAll(view.host, function (node) {
      return node.className.indexOf('sounding-piece') !== -1;
    })[0].textContent, '哥');
    assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), labels);
    buttonByText(view.host, '綠色尖耳哥布林').click();
    assert.strictEqual(findAll(view.host, function (node) {
      return node.className.indexOf('sounding-piece') !== -1;
    })[0].textContent, '哥');
    assert.ok(!buttonByText(view.host, '下一題'));
    var held = findAll(view.host, function (node) { return node.textContent === '啱'; })[0];
    assert.ok(held.className.indexOf('q6-ok') !== -1);
    global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
    assert.ok(buttonByText(view.host, '下一題'));
    assert.strictEqual(findAll(view.host, function (node) { return node.textContent === '啱'; })[0].textContent, '啱');
    assert.strictEqual(findAll(view.host, function (node) {
      return node.className.indexOf('sounding-piece') !== -1;
    })[0].textContent, '哥');
    buttonByText(view.host, '下一題').click();
    assert.strictEqual(findAll(view.host, function (node) {
      return node.className.indexOf('sounding-piece') !== -1;
    })[0].textContent, '拳');
    assert.strictEqual(texts(view.host).indexOf('啱'), -1);
    assert.ok(!buttonByText(view.host, '下一題'));
    assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), labels);
    buttonByText(view.host, '綠色尖耳哥布林').click();
    assert.strictEqual(findAll(view.host, function (node) {
      return node.className.indexOf('sounding-piece') !== -1;
    })[0].textContent, '拳');
    assert.ok(texts(view.host).indexOf('唔啱') !== -1);
    assert.ok(!buttonByText(view.host, '下一題'));
    buttonByText(view.host, '超巨型綠色拳頭').click();
    const done = findAll(view.host, function (node) { return node.textContent === '啱'; })[0];
    assert.ok(done.className.indexOf('q6-ok') !== -1);
    assert.ok(!buttonByText(view.host, '下一題'));
    assert.strictEqual(texts(view.host).indexOf('正確！'), -1);
    assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), labels);
    assert.strictEqual(view.passed.n, 0);
    global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
    assert.ok(!buttonByText(view.host, '下一題'));
    assert.ok(texts(view.host).indexOf('正確！') !== -1);
  }
  assert.ok(new Set(orders).size > 1);
});

test('奥に slide 3 shuffles the three descriptions once and grades by piece', function () {
  const orders = [];
  for (var i = 0; i < 12; i++) {
    const view = openSlide3(4);
    const labels = choiceButtons(view.host).map(function (button) { return button.textContent; });
    orders.push(labels.join('|'));
    assert.deepStrictEqual(labels.slice().sort(), PIECES[4].options.slice().sort());
  }
  assert.ok(new Set(orders).size > 1);
  const view = openSlide3(4);
  const shown = choiceButtons(view.host).map(function (button) { return button.textContent; });
  assert.strictEqual(findAll(view.host, function (node) {
    return node.className.indexOf('sounding-piece') !== -1;
  })[0].textContent, '鱷');
  buttonByText(view.host, PIECES[4].options[1]).click();
  assert.ok(texts(view.host).indexOf('唔啱') !== -1);
  buttonByText(view.host, PIECES[4].options[0]).click();
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  buttonByText(view.host, '下一題').click();
  assert.strictEqual(findAll(view.host, function (node) {
    return node.className.indexOf('sounding-piece') !== -1;
  })[0].textContent, '拳');
  assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), shown);
  buttonByText(view.host, PIECES[4].options[1]).click();
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  buttonByText(view.host, '下一題').click();
  assert.strictEqual(findAll(view.host, function (node) {
    return node.className.indexOf('sounding-piece') !== -1;
  })[0].textContent, '梨');
  assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), shown);
  buttonByText(view.host, PIECES[4].options[2]).click();
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  assert.ok(texts(view.host).indexOf('正確！') !== -1);
});

test('ある slide 3 shows one description for 壓路', function () {
  const view = openSlide3(6);
  const prompt = findAll(view.host, function (node) {
    return node.className.indexOf('sounding-piece') !== -1;
  })[0];
  assert.strictEqual(prompt.textContent, '壓路');
  assert.deepStrictEqual(choiceButtons(view.host).map(function (button) { return button.textContent; }), PIECES[6].options);
  assert.ok(texts(view.host).indexOf('將各截諧音排成正確次序。') === -1);
  buttonByText(view.host, '輾過路面的重型壓路機').click();
  const done = findAll(view.host, function (node) { return node.textContent === '啱'; })[0];
  assert.ok(done.className.indexOf('q6-ok') !== -1);
  assert.ok(!buttonByText(view.host, '下一題'));
  assert.strictEqual(texts(view.host).indexOf('正確！'), -1);
  assert.strictEqual(prompt.textContent, '壓路');
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  assert.ok(!buttonByText(view.host, '下一題'));
  assert.ok(texts(view.host).indexOf('正確！') !== -1);
  assert.strictEqual(view.passed.n, 0);
});

test('leaving slide 3 before the pause does not advance or add 下一題', function () {
  const view = openSlide3(1);
  buttonByText(view.host, '綠色尖耳哥布林').click();
  assert.ok(!buttonByText(view.host, '下一題'));
  const waiting = global.__q6Timers.filter(function (item) {
    return !item.cleared && item.ms === QuizRunner.Q6_NEXT_DELAY_MS;
  });
  assert.strictEqual(waiting.length, 1);
  QuizRunner.run({
    objective: 'form_familiarity',
    slides: [{ type: 'show_form', instruction: '之後', show_name: false, button_label: '記住咗' }],
  }, view.host, { onPass: function () { view.passed.n += 1; } });
  global.__flushQ6(QuizRunner.Q6_NEXT_DELAY_MS);
  assert.strictEqual(view.passed.n, 0);
  assert.ok(buttonByText(view.host, '記住咗'));
  assert.strictEqual(texts(view.host).indexOf('哥'), -1);
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all pronunciation-sounding-select tests passed');

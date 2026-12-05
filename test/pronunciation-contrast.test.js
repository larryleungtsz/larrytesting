/**
 * Q33 pronunciation_contrast on the test site.
 * One registered quiz, pronunciation-contrast-goku-v1, for 極く.
 * Q31 and Q32 stay out of the manifest.
 *   node test/pronunciation-contrast.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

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

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const PROMPT = '你剛聽過嘅兩段，分別喺邊啲地方唔同？';
const HELP = '可選多項；要揀齊所有正確項，而且唔好揀錯項。';
const COMBINED = '一段係2拍／有最後烏音（goku）、一段係1拍／冇最後烏音（gok）';
const CORRECT = ['1個音／2個音', '有烏同無烏音'];
const DISTRACTORS = ['高音／低音', '大聲／細聲'];
const AUTHORED_ORDER = CORRECT.concat(DISTRACTORS);
const TYPE_GOKU = '2拍／有最後烏音（goku）';
const TYPE_GOK = '1拍／冇最後烏音（gok）';

const CLIPS = {
  '46PxgGJiqqA-goku.wav': {
    sha256: '0f4cbdeeab67de02b5c50c9743ee3170c4fd1be72761759dc9f156bc4d1bff7e',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/eac8bcbbd1cf4367287f546d1b43633700850476/audio/youglish-goku/46PxgGJiqqA-goku.wav',
  },
  '2L8dWMX8u3o-goku.wav': {
    sha256: 'a1a758bcb9bbb91876bd520941fb0d5563f0d63dfd3382136b376e747e8eb690',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/414fdbc9d307f47f27d4547caf6a021c27e9c8a1/audio/youglish-goku/2L8dWMX8u3o-goku.wav',
  },
  'd0DrguC0Flc-gok.wav': {
    sha256: 'f1bac97cd0925c274cd809edfe91890c760ef08e90070bfb23a8f3cea167f77b',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/f0b645b23d898a968e7f1427821acc4a199aefc6/audio/youglish-goku/d0DrguC0Flc-gok.wav',
  },
  'gZfjyzbKscY-gok.wav': {
    sha256: 'acdf8868acd8ab471002592c7bfe287b9e3b8f8c46348f01eb8ec2fa60872bef',
    url: 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/f0b645b23d898a968e7f1427821acc4a199aefc6/audio/youglish-goku/gZfjyzbKscY-gok.wav',
  },
};

function loadQuiz() {
  return JSON.parse(read('data/quizzes/pronunciation-contrast-goku-v1.json'));
}

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.type = '';
    this.value = '';
    this.disabled = false;
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this._text = '';
    this.controls = false;
    this.loop = false;
    this.preload = '';
    this.src = '';
    this.playbackRate = 1;
    this.playsInline = false;
    const self = this;
    this.classList = {
      add: function (name) {
        const parts = self.className.split(/\s+/).filter(Boolean);
        if (parts.indexOf(name) === -1) parts.push(name);
        self.className = parts.join(' ');
      },
      remove: function (name) {
        self.className = self.className.split(/\s+/).filter(function (part) {
          return part && part !== name;
        }).join(' ');
      },
      contains: function (name) {
        return self.className.split(/\s+/).indexOf(name) !== -1;
      },
    };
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
  Node.prototype.removeEventListener = function (type, fn) {
    const list = this.listeners[type] || [];
    const at = list.indexOf(fn);
    if (at !== -1) list.splice(at, 1);
  };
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
    if (!this.parentNode) return;
    const list = this.parentNode.children;
    const at = list.indexOf(this);
    if (at !== -1) list.splice(at, 1);
    this.parentNode = null;
  };
  Node.prototype.focus = function () { this.focused = true; };
  function createElement(tag) { return new Node(tag); }
  global.document = {
    createElement: createElement,
    body: createElement('body'),
  };
}

function walk(node, fn) {
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function find(root, pred) {
  let found = null;
  walk(root, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function findAll(root, pred) {
  const found = [];
  walk(root, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function bodyText(root) {
  const body = find(root, function (node) { return node.className === 'quiz-body'; });
  const parts = [];
  walk(body, function (node) {
    if (node._text) parts.push(node._text);
  });
  return parts.join('\n');
}

function click(node) {
  (node.listeners.click || []).forEach(function (fn) {
    fn({ type: 'click', preventDefault: function () {} });
  });
}

function fire(node, type) {
  (node.listeners[type] || []).slice().forEach(function (fn) { fn({ type: type }); });
}

function choiceButtons(root) {
  return findAll(root, function (node) {
    return node.tagName === 'BUTTON' && node.className.indexOf('choice') !== -1;
  });
}

function clickChoice(root, label) {
  const button = choiceButtons(root).filter(function (node) {
    return node.textContent === label;
  })[0];
  assert.ok(button, label);
  click(button);
  return button;
}

function audioOf(root) {
  return find(root, function (node) { return node.tagName === 'AUDIO'; });
}

function statusText(root) {
  return find(root, function (node) { return node.className === 'quiz-status'; }).textContent;
}

function feedbackText(root) {
  const node = find(root, function (nodeItem) {
    return nodeItem.className && nodeItem.className.indexOf('quiz-feedback') !== -1;
  });
  return node ? node.textContent : '';
}

function withRandom(value, fn) {
  const prev = Math.random;
  Math.random = function () { return value; };
  try {
    return fn();
  } finally {
    Math.random = prev;
  }
}

function assertPlaybackQuiet(root, quiz) {
  const text = bodyText(root);
  assert.ok(text.indexOf('極く') === -1, text);
  assert.ok(text.indexOf(SENTENCE) === -1);
  assert.ok(text.indexOf(TYPE_GOKU) === -1, text);
  assert.ok(text.indexOf(TYPE_GOK) === -1, text);
  assert.ok(text.indexOf(COMBINED) === -1, text);
  assert.ok(text.indexOf(PROMPT) === -1, text);
  const pools = quiz.reading_type_pools;
  Object.keys(pools).forEach(function (typeName) {
    pools[typeName].clips.forEach(function (clip) {
      assert.ok(text.indexOf(clip.sentence_name) === -1, clip.sentence_name);
      assert.ok(text.indexOf(clip.youtube_video_id) === -1, clip.youtube_video_id);
      assert.ok(text.indexOf(clip.passage_palace_url) === -1);
    });
  });
  assert.ok(!find(root, function (node) { return node.tagName === 'TRACK'; }));
  assert.ok(!find(root, function (node) { return node.className === 'self-check'; }));
  assert.ok(!find(root, function (node) { return node.textContent === '完成跟讀'; }));
  assert.ok(!find(root, function (node) { return node.textContent === '下一題'; }));
  assert.ok(!find(root, function (node) { return node.textContent === '確認'; }));
  assert.ok(find(root, function (node) { return node.className === 'record-box'; }));
  assert.ok(find(root, function (node) { return node.textContent === '開始錄音'; }));
  const audio = audioOf(root);
  assert.ok(audio);
  assert.strictEqual(audio.controls, false);
  assert.strictEqual(audio.loop, false);
  assert.strictEqual(audio.playbackRate, 0.25);
  assert.ok(audio.src.indexOf('/main/') === -1, audio.src);
}

test('the shipped quiz keeps the locked copy, commit-pin audio, and 揀', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/pronunciation-contrast-goku-v1.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, 'pronunciation-contrast-goku-v1');
  assert.strictEqual(quiz.objective, 'pronunciation_contrast');
  assert.strictEqual(quiz.q_number, 'Q33');
  assert.strictEqual(quiz.revision, 'score-page-contrast-dimensions-v1');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.deepStrictEqual(quiz.confirmed_reading_types, [TYPE_GOKU, TYPE_GOK]);
  assert.strictEqual(quiz.score.prompt, PROMPT);
  assert.strictEqual(quiz.score.prompt_help, HELP);
  assert.strictEqual(quiz.score.prompt_help.indexOf('握'), -1);
  assert.strictEqual(quiz.score.prompt_help.indexOf('撿'), -1);
  assert.strictEqual(quiz.score.prompt_help.split('揀').length, 3);
  assert.strictEqual(quiz.score.interaction, 'multi_select');
  assert.strictEqual(quiz.score.pass_rule, 'all_correct_and_no_distractors');
  assert.strictEqual(quiz.score.answer.combined_correct_text, COMBINED);
  assert.deepStrictEqual(quiz.score.choices.map(function (choice) { return choice.label; }), AUTHORED_ORDER);
  assert.deepStrictEqual(
    quiz.score.choices.filter(function (choice) { return choice.correct; }).map(function (choice) { return choice.label; }),
    CORRECT
  );
  assert.deepStrictEqual(
    quiz.score.choices.filter(function (choice) { return !choice.correct; }).map(function (choice) { return choice.label; }),
    DISTRACTORS
  );
  DISTRACTORS.concat(CORRECT).forEach(function (label) {
    assert.ok(quiz.confirmed_reading_types.indexOf(label) === -1, label);
  });
  assert.strictEqual(quiz.score.future_rule_if_three_confirmed_types.distractors, 6);
  assert.ok(raw.indexOf('url_main_also_ok') === -1);
  assert.ok(raw.indexOf('/main/') === -1);
  assert.ok(raw.indexOf('握') === -1);
  assert.ok(raw.indexOf('撿') === -1);
  const files = [];
  quiz.confirmed_reading_types.forEach(function (typeName) {
    const clips = quiz.reading_type_pools[typeName].clips;
    assert.strictEqual(clips.length, 2, typeName);
    clips.forEach(function (clip) {
      assert.ok(CLIPS[clip.file], clip.file);
      assert.strictEqual(clip.sha256, CLIPS[clip.file].sha256, clip.file);
      assert.strictEqual(clip.url, CLIPS[clip.file].url, clip.file);
      assert.ok(clip.passage_palace_url);
      assert.ok(clip.sentence_name);
      assert.ok(clip.youtube_video_id);
      files.push(clip.file);
    });
  });
  assert.strictEqual(new Set(files).size, 4);
  assert.strictEqual(QuizRunner.CONTRAST_PROMPT, PROMPT);
  assert.strictEqual(QuizRunner.CONTRAST_HELP, HELP);
  const runner = read('js/quiz-runner.js');
  assert.ok(runner.indexOf(PROMPT) !== -1);
  assert.ok(runner.indexOf(HELP) !== -1);
  assert.ok(runner.indexOf('握') === -1);
  assert.ok(runner.indexOf('撿') === -1);
  assert.strictEqual(manifest.quizzes.length, 1);
  assert.strictEqual(manifest.quizzes[0].quiz_id, quiz.quiz_id);
  assert.strictEqual(manifest.quizzes[0].objective, 'pronunciation_contrast');
  assert.strictEqual(manifest.quizzes[0].chunk_id, 1);
  assert.strictEqual(manifest.quizzes[0].sentence, groups.groups[0].sentence);
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'handwriting_shadowing' || meta.objective === 'form_familiarity';
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.ok(!schedule.passage_schedule.pronunciation_contrast);
  assert.ok(!schedule.sentence_schedule.pronunciation_contrast);
  const now = Date.parse('2026-12-05T12:00:00+08:00');
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'pronunciation_contrast',
    kind: 'chunk',
    schedule: schedule,
    chunkState: { stageIndex: 0, lastCompletedAt: null },
    completedStages: [],
    now: now,
    admitted: true,
    skipped: false,
  }), ['T01']);
});

test('each attempt draws two different sentences and shuffles type order', function () {
  const quiz = loadQuiz();
  const seenOrders = {};
  for (let n = 0; n < 40; n++) {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    const playback = slides.filter(function (slide) { return slide.type === 'contrast_playback'; });
    assert.strictEqual(slides.length, 3);
    assert.strictEqual(playback.length, 2);
    assert.strictEqual(slides[2].type, 'contrast_score');
    assert.notStrictEqual(playback[0].reading_type, playback[1].reading_type);
    assert.ok(QuizRunner.contrastSentencesDiffer(playback[0].clip, playback[1].clip));
    assert.strictEqual(playback[0].rate, 0.25);
    assert.strictEqual(playback[1].rate, 0.25);
    assert.strictEqual(playback[0].show_name, false);
    assert.strictEqual(playback[0].show_subtitle, false);
    assert.strictEqual(playback[0].show_captions, false);
    assert.strictEqual(playback[0].auto_advance_after_audio, true);
    assert.strictEqual(playback[0].recording, true);
    assert.strictEqual(playback[0].check_recording, false);
    assert.strictEqual(playback[0].scoring, false);
    assert.strictEqual(playback[0].audio, playback[0].clip.url);
    assert.ok(playback[0].audio.indexOf('/main/') === -1);
    assert.strictEqual(slides[2].prompt, PROMPT);
    assert.strictEqual(slides[2].prompt_help, HELP);
    assert.deepStrictEqual(slides[2].correct, CORRECT);
    assert.deepStrictEqual(slides[2].distractors, DISTRACTORS);
    assert.strictEqual(slides[2].combined_correct_text, COMBINED);
    assert.strictEqual(slides[2].interaction, 'multi_select');
    seenOrders[playback[0].reading_type + '>' + playback[1].reading_type] = true;
  }
  assert.ok(seenOrders[TYPE_GOKU + '>' + TYPE_GOK]);
  assert.ok(seenOrders[TYPE_GOK + '>' + TYPE_GOKU]);
  withRandom(0, function () {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides[0].reading_type, TYPE_GOK);
    assert.strictEqual(slides[0].clip.file, 'gZfjyzbKscY-gok.wav');
    assert.strictEqual(slides[1].reading_type, TYPE_GOKU);
    assert.strictEqual(slides[1].clip.file, '2L8dWMX8u3o-goku.wav');
  });
  withRandom(0.9, function () {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides[0].reading_type, TYPE_GOKU);
    assert.strictEqual(slides[0].clip.file, '46PxgGJiqqA-goku.wav');
    assert.strictEqual(slides[1].reading_type, TYPE_GOK);
    assert.strictEqual(slides[1].clip.file, 'd0DrguC0Flc-gok.wav');
  });
});

test('a shared sentence identity is not played on both pages', function () {
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u', sentence_name: 'a', youtube_video_id: '1' },
    { passage_palace_url: 'u', sentence_name: 'b', youtube_video_id: '2' }
  ), false);
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u1', sentence_name: 'same', youtube_video_id: '1' },
    { passage_palace_url: 'u2', sentence_name: 'same', youtube_video_id: '2' }
  ), false);
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u1', sentence_name: 'a', youtube_video_id: 'same' },
    { passage_palace_url: 'u2', sentence_name: 'b', youtube_video_id: 'same' }
  ), false);
  assert.strictEqual(QuizRunner.contrastSentencesDiffer(
    { passage_palace_url: 'u1', sentence_name: 'a', youtube_video_id: '1' },
    { passage_palace_url: 'u2', sentence_name: 'b', youtube_video_id: '2' }
  ), true);
  function clip(id, sentence) {
    return {
      url: 'https://example.com/' + id + '.wav',
      passage_palace_url: 'https://app.notion.com/p/' + sentence,
      sentence_name: sentence,
      youtube_video_id: id,
    };
  }
  const quiz = {
    objective: 'pronunciation_contrast',
    confirmed_reading_types: ['A', 'B'],
    reading_type_pools: {
      A: { clips: [clip('shared', 'sentence-a-only')] },
      B: { clips: [clip('unique', 'sentence-unique'), clip('shared', 'sentence-shared')] },
    },
    score: {
      prompt: PROMPT,
      prompt_help: HELP,
      choices: [
        { label: CORRECT[0], correct: true },
        { label: CORRECT[1], correct: true },
        { label: DISTRACTORS[0], correct: false },
        { label: DISTRACTORS[1], correct: false },
      ],
    },
  };
  withRandom(0, function () {
    const slides = QuizRunner.pronunciationContrastSlides(quiz);
    assert.strictEqual(slides.filter(function (slide) { return slide.type === 'contrast_playback'; }).length, 2);
    assert.strictEqual(slides[0].clip.youtube_video_id, 'unique');
    assert.strictEqual(slides[0].clip.sentence_name, 'sentence-unique');
    assert.strictEqual(slides[1].clip.youtube_video_id, 'shared');
    assert.ok(QuizRunner.contrastSentencesDiffer(slides[0].clip, slides[1].clip));
  });
});

test('grading requires both correct options and neither distractor', function () {
  assert.strictEqual(QuizRunner.gradeContrastSelection(CORRECT, CORRECT), true);
  assert.strictEqual(QuizRunner.gradeContrastSelection(CORRECT.slice().reverse(), CORRECT), true);
  assert.strictEqual(QuizRunner.gradeContrastSelection([CORRECT[0]], CORRECT), false);
  assert.strictEqual(QuizRunner.gradeContrastSelection([CORRECT[1]], CORRECT), false);
  assert.strictEqual(QuizRunner.gradeContrastSelection(CORRECT.concat(DISTRACTORS[0]), CORRECT), false);
  assert.strictEqual(QuizRunner.gradeContrastSelection(DISTRACTORS, CORRECT), false);
  assert.strictEqual(QuizRunner.gradeContrastSelection([], CORRECT), false);
});

test('playback auto-advances at 0.25× without the word, then the score page grades', function () {
  installDom();
  const quiz = loadQuiz();
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  const prevRandom = Math.random;
  Math.random = function () { return 0; };
  try {
    const root = document.createElement('div');
    let passed = 0;
    QuizRunner.run(quiz, root, { onPass: function () { passed += 1; } });
    assert.ok(statusText(root).indexOf('1/3') !== -1, statusText(root));
    assertPlaybackQuiet(root, quiz);
    const first = audioOf(root);
    assert.ok(first.src.indexOf('gZfjyzbKscY-gok.wav') !== -1, first.src);
    assert.ok(first.src.indexOf('f0b645b23d898a968e7f1427821acc4a199aefc6') !== -1, first.src);
    fire(first, 'ended');
    fire(first, 'ended');
    assert.strictEqual(passed, 0);
    assert.ok(statusText(root).indexOf('2/3') !== -1, statusText(root));
    assertPlaybackQuiet(root, quiz);
    const second = audioOf(root);
    assert.notStrictEqual(second, first);
    assert.ok(second.src.indexOf('2L8dWMX8u3o-goku.wav') !== -1, second.src);
    assert.ok(second.src.indexOf('414fdbc9d307f47f27d4547caf6a021c27e9c8a1') !== -1, second.src);
    fire(second, 'ended');
    assert.strictEqual(passed, 0);
    assert.ok(statusText(root).indexOf('3/3') !== -1, statusText(root));
    assert.ok(!audioOf(root));
    assert.ok(!find(root, function (node) { return node.textContent === '開始錄音'; }));
    const text = bodyText(root);
    assert.ok(text.indexOf('極く') === -1);
    assert.ok(text.indexOf(COMBINED) === -1);
    assert.ok(text.indexOf(TYPE_GOKU) === -1);
    assert.ok(text.indexOf('握') === -1);
    assert.ok(text.indexOf('撿') === -1);
    const prompt = find(root, function (node) { return node.className === 'prompt'; });
    const help = find(root, function (node) { return node.className.indexOf('hint') !== -1; });
    assert.strictEqual(prompt.textContent, PROMPT);
    assert.strictEqual(help.textContent, HELP);
    const labels = choiceButtons(root).map(function (node) { return node.textContent; });
    assert.deepStrictEqual(labels, ['有烏同無烏音', '高音／低音', '大聲／細聲', '1個音／2個音']);
    assert.notDeepStrictEqual(labels, AUTHORED_ORDER);
    click(find(root, function (node) { return node.textContent === '確認'; }));
    assert.strictEqual(passed, 0);
    assert.ok(feedbackText(root).indexOf('未全對') !== -1);
    assert.ok(feedbackText(root).indexOf(COMBINED) === -1);
    clickChoice(root, CORRECT[1]);
    click(find(root, function (node) { return node.textContent === '確認'; }));
    assert.strictEqual(passed, 0);
    clickChoice(root, CORRECT[0]);
    clickChoice(root, DISTRACTORS[0]);
    click(find(root, function (node) { return node.textContent === '確認'; }));
    assert.strictEqual(passed, 0);
    assert.ok(statusText(root).indexOf('3/3') !== -1);
    clickChoice(root, DISTRACTORS[0]);
    click(find(root, function (node) { return node.textContent === '確認'; }));
    assert.strictEqual(passed, 1);
    assert.strictEqual(feedbackText(root), '正確！');
    assert.ok(feedbackText(root).indexOf(COMBINED) === -1);
  } finally {
    global.setTimeout = prevTimeout;
    Math.random = prevRandom;
  }
});

test('score choices are not pinned correct-first', function () {
  installDom();
  const quiz = loadQuiz();
  withRandom(0.4, function () {
    const root = document.createElement('div');
    QuizRunner.run(quiz, root, {});
    fire(audioOf(root), 'ended');
    fire(audioOf(root), 'ended');
    const labels = choiceButtons(root).map(function (node) { return node.textContent; });
    assert.deepStrictEqual(labels, ['高音／低音', '1個音／2個音', '大聲／細聲', '有烏同無烏音']);
    assert.notStrictEqual(labels[0], CORRECT[0]);
    assert.notDeepStrictEqual(labels, AUTHORED_ORDER);
  });
});

test('Q4 0.25 playback still waits for 完成跟讀 and does not auto-advance', function () {
  installDom();
  const root = document.createElement('div');
  let passed = 0;
  QuizRunner.run({
    quiz_id: 'word-shadow-sample',
    objective: 'word_shadowing_025',
    level: 1,
    chunk: { id: 1, text: '極く' },
    slides: [{
      type: 'audio_listen',
      audio: 'https://example.com/word.wav',
      rate: 0.25,
      self_check: false,
    }],
  }, root, { onPass: function () { passed += 1; } });
  const audio = audioOf(root);
  assert.strictEqual(audio.playbackRate, 0.25);
  fire(audio, 'ended');
  assert.strictEqual(passed, 0);
  assert.ok(find(root, function (node) { return node.textContent === '完成跟讀'; }));
  assert.ok(find(root, function (node) { return node.className === 'record-box'; }));
  assert.ok(!find(root, function (node) { return node.className === 'self-check'; }));
  const prevTimeout = global.setTimeout;
  global.setTimeout = function (fn) { fn(); return 0; };
  try {
    click(find(root, function (node) { return node.textContent === '完成跟讀'; }));
    assert.strictEqual(passed, 1);
  } finally {
    global.setTimeout = prevTimeout;
  }
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all pronunciation-contrast tests passed');

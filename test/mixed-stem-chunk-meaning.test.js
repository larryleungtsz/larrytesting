/**
 * Q40 mixed_stem_to_chunk_meaning for 極く on the test site.
 * Mixed stem, highlighted 極く, one correct short name, three distractors.
 * Temporarily off the practice group: JSON and the runner stay, the manifest does not.
 *   node test/mixed-stem-chunk-meaning.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const failed = [];
const queue = [];

function test(name, fn) {
  queue.push({ name: name, fn: fn });
}

function runQueue() {
  function next() {
    if (!queue.length) return Promise.resolve();
    const item = queue.shift();
    let result;
    try {
      result = item.fn();
    } catch (err) {
      failed.push(item.name);
      console.error('FAIL ' + item.name);
      console.error(err && err.stack ? err.stack : err);
      return next();
    }
    if (result && typeof result.then === 'function') {
      return result.then(function () {
        console.log('ok  ' + item.name);
        return next();
      }, function (err) {
        failed.push(item.name);
        console.error('FAIL ' + item.name);
        console.error(err && err.stack ? err.stack : err);
        return next();
      });
    }
    console.log('ok  ' + item.name);
    return next();
  }
  return next();
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const STEM = '係一間靜靜地開喺一條極く窄嘅橫巷最入面嘅舖頭、';
const PROMPT = '以上日文部分嘅意思係咩？';
const CORRECT = '極之';
const QUIZ_ID = 'q40-goku-mixed-chunk-meaning-v1';
const CACHE = '20261216q7step';
const PREVIOUS_CACHE = '20261212q42off';
const FAIL = '情況不對';
const PAIRED = '係一間靜靜地開喺一條極之窄嘅橫巷最入面嘅舖頭，';

function loadQuiz() {
  return JSON.parse(read('data/quizzes/q40-goku-mixed-chunk-meaning-v1.json'));
}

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
    this.attributes = {};
    this.listeners = {};
    this._text = '';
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
  Node.prototype.click = function () {
    (this.listeners.click || []).slice().forEach(function (fn) {
      fn({ type: 'click', preventDefault: function () {} });
    });
  };
  global.document = {
    createElement: function (tag) { return new Node(tag); },
    body: new Node('body'),
  };
}

function walk(node, fn) {
  if (!node) return;
  fn(node);
  (node.children || []).forEach(function (child) { walk(child, fn); });
}

function find(rootNode, pred) {
  let found = null;
  walk(rootNode, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function findAll(rootNode, pred) {
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

test('極く Q40 stays on disk under Soft locks and off the practice group', function () {
  const quiz = loadQuiz();
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.objective, 'mixed_stem_to_chunk_meaning');
  assert.strictEqual(quiz.objective, QuizRunner.MIXED_STEM_OBJECTIVE);
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.q_number, 'Q40');
  assert.strictEqual(quiz.not_written_to_chunk_quiz_objectives, true);
  assert.strictEqual(quiz.soft_test_site_only, true);
  assert.strictEqual(quiz.not_written_to_notion, true);
  assert.strictEqual(quiz.not_written_to_official_cqo, true);
  assert.strictEqual(quiz.not_written_to_lucid, true);
  assert.strictEqual(quiz.not_written_to_memory, true);
  assert.strictEqual(quiz.not_written_to_stack, true);
  assert.strictEqual(quiz.not_published_prod_site, true);
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(quiz.sentence, groups.groups[0].sentence);
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(quiz.stem.mixed_sentence, STEM);
  assert.strictEqual(STEM.slice(10, 12), '極く');
  assert.strictEqual(quiz.stem.highlight_spans[0].text, '極く');
  assert.strictEqual(quiz.stem.highlight_spans[0].start, 10);
  assert.strictEqual(quiz.stem.highlight_spans[0].end, 12);
  assert.strictEqual(quiz.learner_facing_prompt, PROMPT);
  assert.strictEqual(quiz.prompt, PROMPT);
  assert.strictEqual(quiz.instruction, PROMPT);
  assert.strictEqual(quiz.correct_answer.yifa_short, CORRECT);
  assert.strictEqual(quiz.correct_answer.tid, 'S1-T1');
  assert.strictEqual(quiz.correct_answer.source, 'passage_occasion');
  assert.strictEqual(quiz.runtime_rules.on_fail_message, FAIL);
  assert.strictEqual(quiz.runtime_rules.on_fail_allow_retry, true);
  assert.strictEqual(quiz.runtime_rules.on_fail_do_not_reveal_answers, true);
  assert.strictEqual(quiz.runtime_rules.correct_count, 1);
  assert.strictEqual(quiz.runtime_rules.distractor_count, 3);
  assert.strictEqual(quiz.runtime_rules.option_count, 4);
  assert.strictEqual(quiz.demo_distractors_locked, false);
  assert.deepStrictEqual(quiz.demo_distractors.map(function (item) { return item.yifa_short; }), [
    '（所）叫嘅嘢／訂購內容',
    '稱呼',
    '諗好',
  ]);
  assert.strictEqual(quiz.distractor_pool.length, 29);
  assert.strictEqual(quiz.pool_counts.total_drawable, 29);
  assert.strictEqual(quiz.pool_counts.unique_short_surfaces, 27);
  assert.strictEqual(quiz.pool_counts.shortfall, 0);
  assert.strictEqual(quiz.pool_counts.same_group_drawable, 0);
  const surfaces = {};
  quiz.distractor_pool.forEach(function (item) {
    assert.notStrictEqual(item.passage_group, 'goku_roji', item.id);
    assert.strictEqual(item.notion_review_status, '已確認', item.id);
    assert.notStrictEqual(item.yifa_short, CORRECT, item.id);
    assert.notStrictEqual(item.yifa_short, '極', item.id);
    assert.notStrictEqual(item.yifa_short, '極其', item.id);
    assert.notStrictEqual(item.yifa_short, '非常', item.id);
    assert.notStrictEqual(item.yifa_short, '細', item.id);
    surfaces[item.yifa_short] = (surfaces[item.yifa_short] || 0) + 1;
  });
  assert.strictEqual(Object.keys(surfaces).length, 27);
  assert.strictEqual(surfaces['叫'], 2);
  assert.strictEqual(surfaces['請'], 2);
  assert.ok(quiz.notes.indexOf('Soft') !== -1);
  assert.ok(quiz.notes.indexOf('not_written_to_chunk_quiz_objectives') !== -1);
  assert.strictEqual(JSON.stringify(quiz).indexOf(PAIRED), -1);
  assert.deepStrictEqual(schedule.chunk_schedule.mixed_stem_to_chunk_meaning, ['T01']);
  assert.ok(!schedule.passage_schedule.mixed_stem_to_chunk_meaning);
  assert.ok(!schedule.sentence_schedule.mixed_stem_to_chunk_meaning);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID || meta.objective === 'mixed_stem_to_chunk_meaning';
  }));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.strictEqual(manifest.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'cloze_speak_chunk' && meta.quiz_id === 'q39-cloze-speak-chunk-goku-v1'; }));
  const now = Date.parse('2026-12-09T04:00:00.000Z');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  const presented = Schedule.fixedPracticeSequence(manifest.quizzes);
  const ids = presented.map(function (meta) { return meta.quiz_id; });
  assert.deepStrictEqual(ids, ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261209q39rest9') === -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261209q39ans') === -1);
  assert.ok(read('index.html').indexOf('js/app.js?v=20261221rojino') !== -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q40-') !== -1 && file.indexOf('mixed-chunk-meaning-') !== -1") !== -1);
  const q40How = read('README.md').split('\n').filter(function (line) {
    return line.indexOf(QUIZ_ID) !== -1 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(q40How.length, 1);
  assert.ok(q40How[0].indexOf('暫時下架') !== -1);
  assert.ok(q40How[0].indexOf('開始練習唔會載入') !== -1);
  assert.ok(q40How[0].indexOf('時間表唔會自己發明題目') !== -1);
  assert.ok(q40How[0].indexOf(CACHE) !== -1);
  assert.ok(q40How[0].indexOf(PREVIOUS_CACHE) === -1);
  assert.ok(read('js/group.js').indexOf("quiz.objective === 'mixed_stem_to_chunk_meaning'") !== -1);
  assert.ok(read('css/app.css').indexOf('.mixed-stem-mark') !== -1);
  assert.strictEqual(QuizRunner.MIXED_STEM_STEP_LABEL, '日廣混合體 → 目標chunk意思');
  assert.strictEqual(QuizRunner.MIXED_STEM_PROMPT, PROMPT);
  assert.strictEqual(QuizRunner.MIXED_STEM_FAIL_MESSAGE, FAIL);
});

test('highlight offsets mark 極く and distractors keep distinct short names', function () {
  const quiz = loadQuiz();
  const parts = QuizRunner.mixedStemHighlightParts(STEM, quiz.stem.highlight_spans[0]);
  assert.strictEqual(parts.before + parts.mark + parts.after, STEM);
  assert.strictEqual(parts.mark, '極く');
  assert.strictEqual(parts.before.slice(-1), '條');
  assert.strictEqual(parts.after.slice(0, 1), '窄');
  const seenSeats = {};
  const seenTriples = {};
  const seenShorts = {};
  for (var i = 0; i < 40; i++) {
    const slides = QuizRunner.mixedStemToChunkMeaningSlides(quiz);
    assert.strictEqual(slides.length, 1);
    const slide = slides[0];
    assert.strictEqual(slide.type, 'mixed_stem_chunk_meaning');
    assert.strictEqual(slide.stem, STEM);
    assert.strictEqual(slide.instruction, PROMPT);
    assert.strictEqual(slide.correct, CORRECT);
    assert.strictEqual(slide.reveal_answers, false);
    assert.strictEqual(slide.distractors.length, 3);
    assert.strictEqual(slide.options.length, 4);
    const unique = {};
    slide.distractors.forEach(function (text) {
      assert.notStrictEqual(text, CORRECT);
      assert.ok(quiz.distractor_pool.some(function (item) { return item.yifa_short === text; }), text);
      unique[text] = true;
      seenShorts[text] = true;
    });
    assert.strictEqual(Object.keys(unique).length, 3);
    assert.strictEqual(slide.options.filter(function (text) { return text === CORRECT; }).length, 1);
    seenSeats[slide.options.indexOf(CORRECT)] = true;
    seenTriples[slide.distractors.slice().sort().join('\n')] = true;
  }
  assert.ok(Object.keys(seenSeats).length > 1);
  assert.ok(Object.keys(seenTriples).length > 1);
  assert.ok(Object.keys(seenShorts).length > 3);
  const dupes = [
    { yifa_short: '叫' },
    { yifa_short: '叫' },
    { yifa_short: '請' },
    { yifa_short: '稱呼' },
  ];
  for (var n = 0; n < 20; n++) {
    const picked = QuizRunner.sampleMixedStemDistractors(dupes, 3).map(function (item) {
      return item.yifa_short;
    });
    assert.strictEqual(picked.length, 3);
    assert.strictEqual(new Set(picked).size, 3);
    assert.strictEqual(picked.filter(function (text) { return text === '叫'; }).length, 1);
  }
  assert.strictEqual(QuizRunner.gradeMixedStemSelection('', CORRECT), false);
  assert.strictEqual(QuizRunner.gradeMixedStemSelection('稱呼', CORRECT), false);
  assert.strictEqual(QuizRunner.gradeMixedStemSelection(CORRECT, CORRECT), true);
});

test('a wrong choice shows 情況不對 and does not reveal the answer', async function () {
  installDom();
  const quiz = loadQuiz();
  const rootNode = document.createElement('div');
  let passed = 0;
  QuizRunner.run(quiz, rootNode, {
    onPass: function () { passed += 1; },
    context: {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: '極く',
    },
  });
  const mark = find(rootNode, function (node) {
    return String(node.className || '').indexOf('mixed-stem-mark') !== -1;
  });
  const instruction = find(rootNode, function (node) { return node.className === 'instruction'; });
  const choices = findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && String(node.className || '').indexOf('choice') !== -1;
  });
  const submit = find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '提交';
  });
  const feedback = find(rootNode, function (node) { return node.className === 'quiz-feedback'; });
  assert.strictEqual(mark.textContent, '極く');
  assert.strictEqual(mark.getAttribute('data-highlight'), '極く');
  assert.strictEqual(instruction.textContent, PROMPT);
  assert.strictEqual(choices.length, 4);
  const labels = choices.map(function (node) { return node.textContent; });
  assert.strictEqual(labels.filter(function (text) { return text === CORRECT; }).length, 1);
  assert.strictEqual(new Set(labels).size, 4);
  const page = labels.join('\n') + '\n' + mark.textContent + '\n' + instruction.textContent;
  assert.strictEqual(page.indexOf(PAIRED), -1);
  assert.ok(page.indexOf('極く') !== -1);
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  const wrong = choices.filter(function (node) { return node.textContent !== CORRECT; })[0];
  wrong.click();
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  choices.forEach(function (node) {
    assert.strictEqual(String(node.className).indexOf('correct'), -1, node.textContent);
    assert.strictEqual(node.getAttribute('data-correct'), null);
  });
  assert.ok(wrong.classList.contains('selected'));
  const right = choices.filter(function (node) { return node.textContent === CORRECT; })[0];
  assert.strictEqual(right.classList.contains('selected'), false);
  right.click();
  submit.click();
  await wait(500);
  assert.strictEqual(passed, 1);
});

const REST = [
  ['q40-semai-mixed-chunk-meaning-v1', 2, '狭い', '係一間靜靜地開喺一條極之狭い嘅橫巷最入面嘅舖頭、', '狭い', 12, 14, '窄（空間）'],
  ['q40-rojino-mixed-chunk-meaning-v1', 3, '路地の', '係一間靜靜地開喺一條極之窄嘅路地の最入面嘅舖頭、', '路地の', 14, 17, '橫巷嘅'],
  ['q40-okuni-mixed-chunk-meaning-v1', 4, '奥に', '係一間靜靜地開喺一條極之窄嘅橫巷奥に嘅舖頭、', '奥に', 16, 18, '…最入面'],
  ['q40-hissorito-mixed-chunk-meaning-v1', 5, 'ひっそりと', '係一間ひっそりと開喺一條極之窄嘅橫巷最入面嘅舖頭、', 'ひっそりと', 3, 8, '靜靜地'],
  ['q40-aru-mixed-chunk-meaning-v1', 6, 'ある', '係一間靜靜地ある一條極之窄嘅橫巷最入面嘅舖頭、', 'ある', 6, 8, '喺'],
  ['q40-misede-mixed-chunk-meaning-v1', 7, '店で', '係一間靜靜地開喺一條極之窄嘅橫巷最入面嘅店で、', '店で', 20, 22, '係一間…舖，'],
  ['q40-sukoshidemo-mixed-chunk-meaning-v1', 8, '少しでも', '只要少しでも唔留神，就會睇漏眼。', '少しでも', 2, 6, '只要…少少'],
  ['q40-kiwonukuto-mixed-chunk-meaning-v1', 9, '気を抜くと', '只要有少少気を抜くと，就會睇漏眼。', '気を抜くと', 5, 10, '一唔留神就'],
  ['q40-miotoshiteshimau-mixed-chunk-meaning-v1', 10, '見落としてしまう', '只要有少少唔留神，就會見落としてしまう。', '見落としてしまう', 11, 19, '會唔小心睇漏'],
];

test('nine split Q40 quizzes stay on disk and Q39 stays unregistered', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const goku = loadQuiz();
  assert.strictEqual(goku.stem.mixed_sentence, STEM);
  assert.strictEqual(goku.stem.highlight_spans[0].text, '極く');
  assert.strictEqual(goku.correct_answer.yifa_short, CORRECT);
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q39-cloze-speak-chunk-goku-v1' && meta.objective === 'cloze_speak_chunk';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return String(meta.quiz_id).indexOf('q39-') === 0 && meta.quiz_id !== 'q39-cloze-speak-chunk-goku-v1';
  }));
  ['goku', 'semai', 'rojino', 'okuni', 'hissorito', 'aru', 'misede', 'sukoshidemo', 'kiwonukuto', 'miotoshiteshimau'].forEach(function (slug) {
    const rel = 'data/quizzes/q39-cloze-speak-chunk-' + slug + '-v1.json';
    assert.ok(fs.existsSync(path.join(root, rel)), rel);
  });
  const ids = manifest.quizzes.map(function (meta) { return meta.quiz_id; });
  assert.deepStrictEqual(ids, ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === QUIZ_ID; }));
  REST.forEach(function (spec) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + spec[0] + '.json')));
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === spec[0]; }));
    const quiz = JSON.parse(read('data/quizzes/' + spec[0] + '.json'));
    assert.strictEqual(quiz.chunk.id, spec[1]);
    assert.strictEqual(quiz.chunk.text, spec[2]);
    assert.notStrictEqual(quiz.chunk.text, 'ひっそりとある');
    assert.strictEqual(quiz.stem.mixed_sentence, spec[3]);
    assert.strictEqual(quiz.stem.highlight_spans[0].text, spec[4]);
    assert.strictEqual(quiz.stem.highlight_spans[0].start, spec[5]);
    assert.strictEqual(quiz.stem.highlight_spans[0].end, spec[6]);
    assert.strictEqual(spec[3].slice(spec[5], spec[6]), spec[4]);
    assert.strictEqual(quiz.correct_answer.yifa_short, spec[7]);
    assert.strictEqual(quiz.learner_facing_prompt, PROMPT);
    assert.strictEqual(quiz.runtime_rules.on_fail_message, FAIL);
    assert.strictEqual(quiz.runtime_rules.on_fail_allow_retry, true);
    assert.strictEqual(quiz.runtime_rules.on_fail_do_not_reveal_answers, true);
    quiz.distractor_pool.forEach(function (item) {
      assert.strictEqual(item.passage_group, 'other', item.id);
      assert.strictEqual(item.notion_review_status, '已確認', item.id);
    });
    const slide = QuizRunner.mixedStemToChunkMeaningSlides(quiz)[0];
    assert.strictEqual(slide.options.length, 4);
    assert.strictEqual(new Set(slide.options).size, 4);
    assert.strictEqual(slide.reveal_answers, false);
  });
  const aru = JSON.parse(read('data/quizzes/q40-aru-mixed-chunk-meaning-v1.json'));
  assert.strictEqual(aru.stem.mixed_sentence.indexOf('ある喺'), -1);
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q40-hissoritoaru-mixed-chunk-meaning-v1.json')));
});

runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
});

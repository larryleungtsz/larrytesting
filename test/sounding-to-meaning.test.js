/**
 * Q41 sounding_to_meaning on the test site.
 * Chunk audio, one locked heading plus three distractors, single choice.
 * Temporarily off the practice group: JSON and the runner stay, the manifest does not.
 * Q39 and Q40 stay on disk and stay off the manifest.
 *   node test/sounding-to-meaning.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q41-sounding-to-meaning-goku-v1';
const AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const PROMPT = '聽完揀啱既';
const FAIL = '唔啱';
const CACHE = '20261216q7step';
const PREVIOUS_CACHE = '20261212q42off';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const OWN = ['極之', '極', '極其', '非常'];
const DEMO_OPTIONS = [
  '極之',
  '極其',
  '只要…少少',
  '細',
  '非常',
  '（所）叫嘅嘢／訂購內容',
  '極',
];
const Q39 = [
  'q39-cloze-speak-chunk-goku-v1',
  'q39-cloze-speak-chunk-semai-v1',
  'q39-cloze-speak-chunk-rojino-v1',
  'q39-cloze-speak-chunk-okuni-v1',
  'q39-cloze-speak-chunk-hissorito-v1',
  'q39-cloze-speak-chunk-aru-v1',
  'q39-cloze-speak-chunk-misede-v1',
  'q39-cloze-speak-chunk-sukoshidemo-v1',
  'q39-cloze-speak-chunk-kiwonukuto-v1',
  'q39-cloze-speak-chunk-miotoshiteshimau-v1',
];
const Q40 = [
  'q40-goku-mixed-chunk-meaning-v1',
  'q40-semai-mixed-chunk-meaning-v1',
  'q40-rojino-mixed-chunk-meaning-v1',
  'q40-okuni-mixed-chunk-meaning-v1',
  'q40-hissorito-mixed-chunk-meaning-v1',
  'q40-aru-mixed-chunk-meaning-v1',
  'q40-misede-mixed-chunk-meaning-v1',
  'q40-sukoshidemo-mixed-chunk-meaning-v1',
  'q40-kiwonukuto-mixed-chunk-meaning-v1',
  'q40-miotoshiteshimau-mixed-chunk-meaning-v1',
];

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

function loadQuiz() {
  return JSON.parse(read('data/quizzes/' + QUIZ_ID + '.json'));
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
    this.playCalls = 0;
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
    return { then: function (ok) { if (ok) ok(); } };
  };
  Node.prototype.pause = function () { this.paused = true; };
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

function visibleText(rootNode) {
  const parts = [];
  walk(rootNode, function (node) {
    if (node._text) parts.push(node._text);
    Object.keys(node.attributes || {}).forEach(function (name) {
      if (name === 'src') return;
      parts.push(node.attributes[name]);
    });
  });
  return parts.join('\n');
}

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function visibleHeading(text) {
  return String(text == null ? '' : text).replace(/（Gemini 譯法 [^）]*）$/, '');
}

function displays(items) {
  return (items || []).map(function (item) {
    var raw = typeof item === 'string' ? item : item.option_display;
    return visibleHeading(raw);
  });
}

test('極く Q41 stays on disk and off the practice group', function () {
  const quiz = loadQuiz();
  const raw = read('data/quizzes/' + QUIZ_ID + '.json');
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.objective, 'sounding_to_meaning');
  assert.strictEqual(quiz.q_number, 'Q41');
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.learner_facing_prompt, PROMPT);
  assert.strictEqual(quiz.instruction, PROMPT);
  assert.strictEqual(quiz.prompt, PROMPT);
  assert.strictEqual(quiz.answer_mode, 'single_select_notion_heading_display');
  assert.strictEqual(quiz.grading.on_fail_message, FAIL);
  assert.strictEqual(quiz.grading.submit_button_label, '提交');
  assert.strictEqual(quiz.grading.on_fail_allow_retry, true);
  assert.strictEqual(quiz.grading.on_fail_do_not_reveal_answers, true);
  assert.strictEqual(quiz.grading.on_pass, '直接去下一題');
  assert.strictEqual(quiz.demo_sampling_locked, false);
  assert.strictEqual(raw.indexOf('options_in_demo_order'), -1);
  assert.strictEqual(raw.indexOf('duplicate_short_handling'), -1);
  assert.ok(raw.indexOf('未鎖') === -1);
  assert.ok(quiz.distractor_rule.dedupe_rule.indexOf('option_display') !== -1);
  assert.deepStrictEqual(quiz.distractor_rule.count_allowed, [3]);
  assert.strictEqual(quiz.distractor_rule.count_min, 3);
  assert.strictEqual(quiz.distractor_rule.count_max, 3);
  assert.strictEqual(quiz.correct_sampling_rule.count_min, 1);
  assert.strictEqual(quiz.correct_sampling_rule.count_max, 1);
  assert.strictEqual(quiz.correct_sampling_rule.fixed_option_display, '極之');
  assert.strictEqual(quiz.grading.pass_requires, '揀中出示咗嘅唯一正解，而且冇揀任何 distractor');
  assert.strictEqual(quiz.stimulus.audio_url, AUDIO);
  assert.strictEqual(quiz.stimulus.autoplay_on_enter, true);
  assert.strictEqual(quiz.stimulus.replay_button, true);
  assert.strictEqual(quiz.stimulus.show_sounding_text, false);
  assert.strictEqual(quiz.stimulus.show_chunk_text, false);
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, '極く');
  assert.strictEqual(quiz.level, 1);
  assert.strictEqual(quiz.variant, 1);
  assert.strictEqual(quiz.sentence, SENTENCE);
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.strictEqual(groups.groups[0].chunks[0].id, 1);
  assert.strictEqual(groups.groups[0].chunks[0].text, '極く');
  assert.deepStrictEqual(quiz.correct_pool.entries.map(function (item) { return item.option_display; }), OWN);
  assert.strictEqual(quiz.distractor_pool.entries.length, 81);
  assert.strictEqual(quiz.distractor_pool.count_entries_same_passage_group, 52);
  assert.strictEqual(quiz.distractor_pool.count_entries_other_passage_group, 29);
  const surfaces = {};
  let same = 0;
  let other = 0;
  quiz.distractor_pool.entries.forEach(function (item) {
    assert.strictEqual(item.notion_review_status, '已確認', item.pool_id);
    assert.notStrictEqual(item.source_chunk, '極く', item.pool_id);
    assert.ok(OWN.indexOf(item.option_display) === -1, item.pool_id);
    if (item.passage_group === 'goku_roji') same += 1;
    else if (item.passage_group === 'other') other += 1;
    else assert.fail(item.pool_id);
    surfaces[item.option_display] = (surfaces[item.option_display] || 0) + 1;
  });
  assert.strictEqual(same, 52);
  assert.strictEqual(other, 29);
  assert.strictEqual(Object.keys(surfaces).length, 78);
  assert.strictEqual(surfaces['細'], 2);
  assert.strictEqual(surfaces['叫'], 2);
  assert.strictEqual(surfaces['請'], 2);
  const geminiVisible = {
    '落單（Gemini 譯法 1A）': '落單',
    '叫（嘢食）（Gemini 譯法 1B）': '叫（嘢食）',
    '點餐（Gemini 譯法 1C）': '點餐',
    '訂購（Gemini 譯法 1D）': '訂購',
    '訂單（Gemini 譯法 2A）': '訂單',
    '（所）叫嘅嘢／訂購內容（Gemini 譯法 2B）': '（所）叫嘅嘢／訂購內容',
  };
  Object.keys(geminiVisible).forEach(function (stored) {
    assert.ok(quiz.distractor_pool.entries.some(function (item) {
      return item.option_display === stored;
    }), stored);
    assert.strictEqual(visibleHeading(stored), geminiVisible[stored]);
  });
  const visibleCounts = {};
  quiz.distractor_pool.entries.forEach(function (item) {
    const shown = visibleHeading(item.option_display);
    visibleCounts[shown] = (visibleCounts[shown] || 0) + 1;
  });
  assert.deepStrictEqual(Object.keys(visibleCounts).filter(function (text) {
    return visibleCounts[text] > 1;
  }).sort(), ['叫', '細', '請']);
  assert.strictEqual(visibleCounts['叫（嘢食）'], 1);
  assert.ok(quiz.distractor_pool.entries.some(function (item) {
    return item.option_display === '諗好（場合：餐廳、咖啡店睇餐牌，指腦海中有決定）' &&
      visibleHeading(item.option_display) === item.option_display;
  }));
  assert.ok(quiz.distractor_pool.entries.some(function (item) {
    return item.option_display === '有（存在）' && visibleHeading(item.option_display) === '有（存在）';
  }));
  assert.ok(quiz.distractor_pool.entries.some(function (item) {
    return item.option_display === '窄（空間）' && visibleHeading(item.option_display) === '窄（空間）';
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_meaning, ['T01']);
  assert.ok(!schedule.passage_schedule.sounding_to_meaning);
  assert.ok(!schedule.sentence_schedule.sounding_to_meaning);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + QUIZ_ID + '.json')));
  [
    QUIZ_ID,
    'q41-sounding-to-meaning-semai-v1',
    'q41-sounding-to-meaning-rojino-v1',
    'q41-sounding-to-meaning-okuni-v1',
    'q41-sounding-to-meaning-hissorito-v1',
    'q41-sounding-to-meaning-aru-v1',
    'q41-sounding-to-meaning-misede-v1',
    'q41-sounding-to-meaning-sukoshidemo-v1',
    'q41-sounding-to-meaning-kiwonukuto-v1',
    'q41-sounding-to-meaning-miotoshiteshimau-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'sounding_to_meaning'; }));
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.strictEqual(manifest.quizzes[0].quiz_id, 'q51-goku-yifa-to-meaning-object-link-v1');
  Q39.concat(Q40).forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.objective === 'cloze_speak_chunk' && meta.quiz_id === 'q39-cloze-speak-chunk-goku-v1';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'mixed_stem_to_chunk_meaning';
  }));
  const now = Date.parse('2026-12-12T04:00:00.000Z');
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
  assert.deepStrictEqual(presented.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=' + PREVIOUS_CACHE) === -1);
  assert.ok(read('js/group.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q41-sounding-to-meaning-') !== -1") !== -1);
  const q41How = read('README.md').split('\n').filter(function (line) {
    return line.indexOf(QUIZ_ID) !== -1 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(q41How.length, 1);
  assert.ok(q41How[0].indexOf('暫時下架') !== -1);
  assert.ok(q41How[0].indexOf('開始練習唔會載入') !== -1);
  assert.ok(q41How[0].indexOf('時間表唔會自己發明題目') !== -1);
  assert.ok(q41How[0].indexOf(CACHE) !== -1);
  assert.ok(q41How[0].indexOf(PREVIOUS_CACHE) === -1);
  assert.strictEqual(QuizRunner.SOUNDING_MEANING_PROMPT, PROMPT);
  assert.strictEqual(QuizRunner.SOUNDING_MEANING_FAIL_MESSAGE, FAIL);
  assert.strictEqual(QuizRunner.SOUNDING_MEANING_AUDIO_URL, AUDIO);
});

test('each entry shows 極之 and exactly three distractors', function () {
  const quiz = loadQuiz();
  const seenOrders = {};
  const seenSeats = {};
  let sawSame = false;
  let sawOther = false;
  let sawOccasion = false;
  const demoHits = [];
  for (var i = 0; i < 160; i++) {
    const drawn = QuizRunner.sampleSoundingToMeaning(quiz);
    assert.strictEqual(drawn.k, 1);
    assert.strictEqual(drawn.distractor_count, 3);
    assert.strictEqual(drawn.correct.length, 1);
    assert.strictEqual(drawn.distractors.length, 3);
    assert.strictEqual(drawn.options.length, 4);
    const optionText = displays(drawn.options);
    assert.deepStrictEqual(displays(drawn.correct), ['極之']);
    assert.strictEqual(new Set(optionText).size, optionText.length);
    displays(drawn.distractors).forEach(function (text) {
      assert.ok(OWN.indexOf(text) === -1, text);
      assert.notStrictEqual(text, '極之');
      const source = quiz.distractor_pool.entries.filter(function (item) {
        return visibleHeading(item.option_display) === text;
      });
      assert.ok(source.length >= 1, text);
      assert.strictEqual(source.every(function (item) { return item.notion_review_status === '已確認'; }), true, text);
      assert.strictEqual(text.indexOf('Gemini 譯法'), -1, text);
      if (source.some(function (item) { return item.passage_group === 'goku_roji'; })) sawSame = true;
      if (source.some(function (item) { return item.passage_group === 'other'; })) sawOther = true;
      if (text.indexOf('場合：') !== -1) sawOccasion = true;
    });
    seenOrders[optionText.join('\n')] = true;
    seenSeats[optionText.indexOf('極之')] = true;
    if (optionText.join('\n') === DEMO_OPTIONS.join('\n')) demoHits.push(i);
  }
  assert.ok(Object.keys(seenOrders).length > 8);
  assert.ok(Object.keys(seenSeats).length > 1);
  assert.strictEqual(demoHits.length, 0);
  assert.strictEqual(sawSame, true);
  assert.strictEqual(sawOther, true);
  assert.strictEqual(sawOccasion, true);
  const slides = QuizRunner.soundingToMeaningSlides(quiz);
  assert.strictEqual(slides.length, 1);
  assert.strictEqual(slides[0].type, 'sounding_to_meaning');
  assert.strictEqual(slides[0].selection, 'single');
  assert.strictEqual(slides[0].audio_url, AUDIO);
  assert.strictEqual(slides[0].autoplay, true);
  assert.strictEqual(slides[0].replay, true);
  assert.strictEqual(slides[0].show_sounding_text, false);
  assert.strictEqual(slides[0].show_chunk_text, false);
  assert.strictEqual(slides[0].instruction, PROMPT);
  assert.deepStrictEqual(slides[0].correct, ['極之']);
  assert.strictEqual(slides[0].options.length, 4);
  assert.strictEqual(slides[0].distractor_count, 3);
  assert.strictEqual(slides[0].reveal_answers, false);
  assert.strictEqual(slides[0].fail_message, FAIL);
});

test('dedupe is by option_display and the pool size is not the distractor cap', function () {
  const quiz = {
    chunk: { text: '極く' },
    correct_sampling_rule: { count_min: 1, count_max: 4 },
    distractor_rule: {
      count_max: 81,
      count_allowed: [2, 3, 81],
      duplicate_short_handling: '未鎖，待 QD 確認',
    },
    correct_pool: {
      entries: OWN.map(function (text) {
        return { option_display: text, notion_review_status: '已確認', source_chunk: '極く' };
      }),
    },
    distractor_pool: {
      entries: [
        { option_display: '細', pool_id: 'a', notion_review_status: '已確認', source_chunk: '狭い', passage_group: 'goku_roji' },
        { option_display: '細', pool_id: 'b', notion_review_status: '已確認', source_chunk: '狭い', passage_group: 'goku_roji' },
        { option_display: '叫', pool_id: 'c', notion_review_status: '已確認', source_chunk: 'お呼び', passage_group: 'other' },
        { option_display: '叫', pool_id: 'd', notion_review_status: '已確認', source_chunk: 'お呼び', passage_group: 'other' },
        { option_display: '請', pool_id: 'e', notion_review_status: '已確認', source_chunk: 'ください', passage_group: 'other' },
        { option_display: '請', pool_id: 'f', notion_review_status: '已確認', source_chunk: 'お呼び', passage_group: 'other' },
        { option_display: '叫（嘢食）（Gemini 譯法 1B）', yifa_short: '叫（嘢食）', notion_review_status: '已確認', source_chunk: 'ご注文', passage_group: 'other' },
        { option_display: '有（存在）', yifa_short: '有（存在）', notion_review_status: '已確認', source_chunk: 'ある', passage_group: 'goku_roji' },
        { option_display: '極之', notion_review_status: '已確認', source_chunk: '別處', passage_group: 'other' },
        { option_display: '未確認', notion_review_status: '草稿', source_chunk: 'ある', passage_group: 'goku_roji' },
        { option_display: '自己譯法', notion_review_status: '已確認', source_chunk: '極く', passage_group: 'goku_roji' },
      ],
    },
  };
  const seenM = {};
  let sawFull = false;
  let sawTogether = false;
  let sawExist = false;
  for (var i = 0; i < 80; i++) {
    const slide = QuizRunner.soundingToMeaningSlides(quiz)[0];
    const texts = slide.options;
    assert.ok(slide.distractor_count === 2 || slide.distractor_count === 3);
    assert.ok(slide.distractor_count < 81);
    assert.strictEqual(new Set(texts).size, texts.length);
    assert.strictEqual(texts.join('\n').indexOf('Gemini 譯法'), -1);
    assert.ok(texts.indexOf('未確認') === -1);
    assert.ok(texts.indexOf('自己譯法') === -1);
    slide.distractors.forEach(function (text) {
      assert.ok(OWN.indexOf(text) === -1, text);
    });
    if (texts.indexOf('叫（嘢食）') !== -1) sawFull = true;
    if (texts.indexOf('叫') !== -1 && texts.indexOf('叫（嘢食）') !== -1) sawTogether = true;
    if (texts.indexOf('有（存在）') !== -1) sawExist = true;
    seenM[slide.distractor_count] = true;
  }
  assert.strictEqual(sawFull, true);
  assert.strictEqual(sawTogether, true);
  assert.strictEqual(sawExist, true);
  assert.ok(seenM[2] && seenM[3]);
  assert.strictEqual(QuizRunner.gradeSoundingToMeaningSelection(['極之'], ['極之', '極']), false);
  assert.strictEqual(QuizRunner.gradeSoundingToMeaningSelection(['極之', '細'], ['極之']), false);
  assert.strictEqual(QuizRunner.gradeSoundingToMeaningSelection(['極', '非常'], ['非常', '極']), true);
});

test('a wrong submit shows 唔啱 and a full correct set advances', async function () {
  installDom();
  const quiz = loadQuiz();
  quiz._random = function () { return 0; };
  const expected = QuizRunner.soundingToMeaningSlides(quiz)[0];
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
  const audio = find(rootNode, function (node) { return node.getAttribute('data-sounding-audio') === '1'; });
  const instruction = find(rootNode, function (node) { return node.className === 'instruction'; });
  const replay = find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '重播';
  });
  const choices = findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && String(node.className || '').indexOf('choice') !== -1;
  });
  const submit = find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '提交';
  });
  const feedback = find(rootNode, function (node) { return node.className === 'quiz-feedback'; });
  assert.strictEqual(audio.src, AUDIO);
  assert.strictEqual(audio.hidden, true);
  assert.strictEqual(audio.controls, false);
  assert.ok(audio.playCalls >= 1);
  assert.strictEqual(instruction.textContent, PROMPT);
  assert.strictEqual(replay.textContent, '重播');
  assert.deepStrictEqual(choices.map(function (node) { return node.textContent; }), expected.options);
  assert.strictEqual(choices.length, 4);
  assert.deepStrictEqual(expected.correct, ['極之']);
  choices[0].click();
  choices[1].click();
  assert.strictEqual(choices.filter(function (node) { return node.classList.contains('selected'); }).length, 1);
  assert.ok(choices[1].classList.contains('selected'));
  assert.ok(!choices[0].classList.contains('selected'));
  choices[1].click();
  assert.strictEqual(choices.filter(function (node) { return node.classList.contains('selected'); }).length, 0);
  assert.strictEqual(visibleText(rootNode).indexOf('極く'), -1);
  assert.strictEqual(expected.show_chunk_text, false);
  assert.strictEqual(expected.show_sounding_text, false);
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  const wrong = choices.filter(function (node) {
    return expected.correct.indexOf(node.textContent) === -1;
  })[0];
  wrong.click();
  submit.click();
  assert.strictEqual(passed, 0);
  assert.strictEqual(feedback.textContent, FAIL);
  choices.forEach(function (node) {
    assert.strictEqual(String(node.className).indexOf('correct'), -1);
    assert.strictEqual(node.getAttribute('data-correct'), null);
  });
  replay.click();
  assert.ok(audio.playCalls >= 2);
  expected.correct.forEach(function (text) {
    const button = choices.filter(function (node) { return node.textContent === text; })[0];
    if (!button.classList.contains('selected')) button.click();
  });
  if (wrong.classList.contains('selected')) wrong.click();
  submit.click();
  await wait(500);
  assert.strictEqual(passed, 1);
});

const REST = [
  ['q41-sounding-to-meaning-semai-v1', 2, '狭い', 'semai', 6, '窄（空間）'],
  ['q41-sounding-to-meaning-rojino-v1', 3, '路地の', 'rojino', 4, '巷仔嘅'],
  ['q41-sounding-to-meaning-okuni-v1', 4, '奥に', 'okuni', 7, '…最入面'],
  ['q41-sounding-to-meaning-hissorito-v1', 5, 'ひっそりと', 'hissorito', 5, '靜靜地'],
  ['q41-sounding-to-meaning-aru-v1', 6, 'ある', 'aru', 8, '喺'],
  ['q41-sounding-to-meaning-misede-v1', 7, '店で', 'misede', 7, '係一間…舖，'],
  ['q41-sounding-to-meaning-sukoshidemo-v1', 8, '少しでも', 'sukoshidemo', 5, '只要…少少'],
  ['q41-sounding-to-meaning-kiwonukuto-v1', 9, '気を抜くと', 'kiwonukuto', 5, '一唔留神就'],
  ['q41-sounding-to-meaning-miotoshiteshimau-v1', 10, '見落としてしまう', 'miotoshiteshimau', 4, '會唔小心睇漏'],
];

test('the other nine Q41 quizzes lock one heading and three distractors', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const goku = loadQuiz();
  assert.strictEqual(goku.correct_sampling_rule.count_max, 1);
  assert.strictEqual(goku.correct_sampling_rule.fixed_option_display, '極之');
  assert.strictEqual(goku.stimulus.audio_url, AUDIO);
  assert.strictEqual(goku.distractor_pool.entries.length, 81);
  assert.deepStrictEqual(goku.correct_pool.entries.map(function (item) { return item.option_display; }), OWN);
  REST.forEach(function (spec) {
    const quiz = JSON.parse(read('data/quizzes/' + spec[0] + '.json'));
    assert.strictEqual(quiz.quiz_id, spec[0]);
    assert.notStrictEqual(quiz.chunk.text, 'ひっそりとある');
    assert.strictEqual(quiz.chunk.id, spec[1]);
    assert.strictEqual(quiz.chunk.text, spec[2]);
    assert.strictEqual(quiz.chunk.roman, spec[3]);
    assert.strictEqual(quiz.learner_facing_prompt, PROMPT);
    assert.strictEqual(quiz.prompt, PROMPT);
    assert.strictEqual(quiz.instruction, PROMPT);
    assert.strictEqual(quiz.answer_mode, 'single_select_notion_heading_display');
    assert.strictEqual(quiz.grading.on_fail_message, FAIL);
    assert.strictEqual(quiz.demo_sampling_locked, false);
    assert.strictEqual(quiz.stimulus.show_chunk_text, false);
    assert.strictEqual(quiz.stimulus.show_sounding_text, false);
    assert.ok(quiz.stimulus.audio_url.indexOf('/audio/chunk-' + spec[3] + '.mp3') !== -1, quiz.stimulus.audio_url);
    assert.strictEqual(quiz.stimulus.audio_url.indexOf('chunk-goku.mp3'), -1);
    const correctShown = {};
    quiz.correct_pool.entries.forEach(function (item) {
      const shown = visibleHeading(item.option_display);
      assert.strictEqual(shown.indexOf('Gemini 譯法'), -1, shown);
      correctShown[shown] = true;
    });
    assert.strictEqual(Object.keys(correctShown).length, spec[4]);
    assert.ok(correctShown[spec[5]], spec[0]);
    assert.strictEqual(quiz.correct_sampling_rule.count_min, 1);
    assert.strictEqual(quiz.correct_sampling_rule.count_max, 1);
    assert.strictEqual(quiz.correct_sampling_rule.fixed_option_display, spec[5]);
    assert.deepStrictEqual(quiz.distractor_rule.count_allowed, [3]);
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + spec[0] + '.json')));
    assert.ok(!manifest.quizzes.some(function (row) { return row.quiz_id === spec[0]; }));
    const seenSeats = {};
    let sawSame = false;
    let sawOther = false;
    for (var i = 0; i < 80; i++) {
      const slide = QuizRunner.soundingToMeaningSlides(quiz)[0];
      assert.strictEqual(slide.selection, 'single');
      assert.strictEqual(slide.audio_url, quiz.stimulus.audio_url);
      assert.strictEqual(slide.instruction, PROMPT);
      assert.strictEqual(slide.draw_k, 1, spec[0]);
      assert.strictEqual(slide.distractor_count, 3, spec[0]);
      assert.strictEqual(slide.options.length, 4, spec[0]);
      assert.deepStrictEqual(slide.correct, [spec[5]]);
      assert.strictEqual(new Set(slide.options).size, slide.options.length);
      assert.strictEqual(slide.options.join('\n').indexOf('Gemini 譯法'), -1);
      assert.strictEqual(slide.options.join('\n').indexOf(spec[2]), -1);
      slide.distractors.forEach(function (text) {
        assert.ok(!correctShown[text], text);
        assert.notStrictEqual(text, spec[5]);
      });
      seenSeats[slide.options.indexOf(spec[5])] = true;
    }
    quiz.distractor_pool.entries.forEach(function (item) {
      assert.notStrictEqual(item.source_chunk, spec[2], item.pool_id);
      if (item.passage_group === 'goku_roji') sawSame = true;
      if (item.passage_group === 'other') sawOther = true;
    });
    assert.strictEqual(sawSame, true);
    assert.strictEqual(sawOther, true);
    assert.ok(Object.keys(seenSeats).length > 1, spec[0]);
  });
  const bare = {
    chunk: { text: 'テスト' },
    correct_pool: { entries: [1, 2, 3, 4, 5, 6].map(function (n) {
      return { option_display: '正' + n, notion_review_status: '已確認', source_chunk: 'テスト' };
    }) },
    distractor_pool: { entries: [
      { option_display: '甲', notion_review_status: '已確認', source_chunk: '他', passage_group: 'other' },
      { option_display: '乙', notion_review_status: '已確認', source_chunk: '他', passage_group: 'goku_roji' },
      { option_display: '丙', notion_review_status: '已確認', source_chunk: '他', passage_group: 'other' },
    ] },
    stimulus: {},
  };
  const seenBare = {};
  for (var n = 0; n < 80; n++) {
    const slide = QuizRunner.soundingToMeaningSlides(bare)[0];
    assert.strictEqual(slide.audio_url, '');
    assert.strictEqual(String(slide.audio_url).indexOf('chunk-goku.mp3'), -1);
    seenBare[slide.draw_k] = true;
  }
  assert.strictEqual(seenBare[6], true);
  assert.ok(!manifest.quizzes.some(function (row) {
    return row.quiz_id.indexOf('hissoritoaru') !== -1 || row.chunk_id === 'ひっそりとある';
  }));
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all sounding-to-meaning tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});

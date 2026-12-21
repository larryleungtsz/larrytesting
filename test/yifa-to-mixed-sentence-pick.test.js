/**
 * Q37 譯法 → 揀返日廣混合句 on the test site.
 * Ten chunk quizzes, 56 pages, stay on disk and out of goku-semai-roji.
 * The official objective id stays null. Each page draws k in {1, 2, 3}
 * mixed sentences and (4-k) hard-swap distractors at runtime.
 * v2 prompt is 「以下邊個正確」. The short name stays off the learner stem.
 *   node test/yifa-to-mixed-sentence-pick.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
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
const PROMPT = '以下邊個正確';
const CACHE = '20261216q7step';
const FAIL = '情況不對';
const TITLE = '譯法 → 揀返日廣混合句';
const CHUNKS = [
  ['goku', 1, '極く', 4, '961b064477df4217e94e17d6ea6e505d04376dc52193a1440ad121e35c00bfde'],
  ['semai', 2, '狭い', 7, '9509c3376a553852b03b15c629f1bbbceee3641eba80a89d130df9f2427854d1'],
  ['rojino', 3, '路地の', 4, '381991cc0a97bb2957bc0732f03b0b1751bd6f0dce1435efc70d51712e1e67ab'],
  ['okuni', 4, '奥に', 7, 'acd4cb5266669b8a2a9adb6f1d97e0e051a338720aa89142c22396084d892017'],
  ['hissorito', 5, 'ひっそりと', 5, '2aa1be931bc4871529dbae1dafa167c680657c77066f3f78115e2231da6d5b7a'],
  ['aru', 6, 'ある', 8, '85e47c0053e1de46b5c4cd66e840eff733c5cac2d21104bb5d20e705a2e67e2f'],
  ['misede', 7, '店で', 7, 'ce8cbc8b90de71d01d3af0f05d397112c2d9156dd33e6461dcae2ed923508345'],
  ['sukoshidemo', 8, '少しでも', 5, 'd958e75076611a872a32e81baba12f9d8d217cb506e43926d5fece76243052bd'],
  ['kiwonukuto', 9, '気を抜くと', 5, 'd780c68981a8cad23a9a8efc2cd199a6a24b720929da0f8c8a78d6dcb62beb4f'],
  ['miotoshiteshimau', 10, '見落としてしまう', 4, '880e53bf1a393c13aa3a42c2b43e033671b1fbd83132207c56aacd5a690a4030'],
];
const PICK_IDS = CHUNKS.map(function (row) { return 'q37-' + row[0] + '-mixed-pick-v2'; });
const MANIFEST_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const PRACTICE_IDS = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
const CLASSIFY_IDS = CHUNKS.map(function (row) { return 'q37-' + row[0] + '-mixed-classify-v1'; });

function loadQuiz(roman) {
  return JSON.parse(read('data/quizzes/q37-' + roman + '-mixed-pick-v2.json'));
}

function optionHash(pages) {
  const lines = [];
  pages.forEach(function (page) {
    lines.push(page.tid + '\t' + page.yifa_short);
    page.correct_pool.forEach(function (item) {
      lines.push(item.id + '\t' + item.mixed_sentence + '\t' + item.paired_yue);
    });
    page.distractor_pool.forEach(function (item) {
      lines.push(item.id + '\t' + item.mixed_sentence);
    });
  });
  return crypto.createHash('sha256').update(lines.join('\n'), 'utf8').digest('hex');
}

function countWord(text, word) {
  let n = 0;
  let i = 0;
  while (true) {
    const at = String(text).indexOf(word, i);
    if (at === -1) return n;
    n += 1;
    i = at + word.length;
  }
}

function installDom() {
  function Node(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.className = '';
    this.id = '';
    this.hidden = false;
    this.type = '';
    this.disabled = false;
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.listeners = {};
    this.attributes = {};
    this._text = '';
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

function findAll(rootNode, pred) {
  const found = [];
  walk(rootNode, function (node) {
    if (pred(node)) found.push(node);
  });
  return found;
}

function find(rootNode, pred) {
  return findAll(rootNode, pred)[0] || null;
}

function choices(rootNode) {
  return findAll(rootNode, function (node) {
    return node.tagName === 'BUTTON' && String(node.className).split(/\s+/).indexOf('choice') !== -1;
  });
}

function submitButton(rootNode) {
  return find(rootNode, function (node) {
    return node.tagName === 'BUTTON' && node.textContent === '提交';
  });
}

function feedback(rootNode) {
  return find(rootNode, function (node) {
    return String(node.className || '').indexOf('quiz-feedback') !== -1;
  });
}

function statusText(rootNode) {
  const node = find(rootNode, function (item) { return item.className === 'quiz-status'; });
  return node ? node.textContent : '';
}

test('ten pick quizzes keep the draft pools and stay off the practice group', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  let pages = 0;
  CHUNKS.forEach(function (row) {
    const roman = row[0];
    const id = row[1];
    const text = row[2];
    const count = row[3];
    const hash = row[4];
    const quiz = loadQuiz(roman);
    pages += quiz.pages.length;
    assert.strictEqual(quiz.quiz_id, 'q37-' + roman + '-mixed-pick-v2');
    assert.strictEqual(quiz.objective, 'yifa_to_mixed_sentence_pick');
    assert.strictEqual(quiz.official_objective_id, null);
    assert.strictEqual(quiz.objective_status, 'pending-lock');
    assert.strictEqual(quiz.q_number, 'Q37');
    assert.strictEqual(quiz.question_title, TITLE);
    assert.ok(quiz.question_title.indexOf('\u63c0') !== -1, roman);
    assert.strictEqual(quiz.question_title.indexOf('\u64bf'), -1, roman);
    assert.strictEqual(quiz.title, TITLE);
    assert.strictEqual(quiz.instruction, PROMPT);
    assert.strictEqual(quiz.prompt, PROMPT);
    assert.strictEqual(quiz.learner_facing_prompt, PROMPT);
    assert.strictEqual(quiz.item_spec.prompt, PROMPT);
    assert.strictEqual(quiz.item_spec.surface.prompt_only, PROMPT);
    assert.strictEqual(quiz.supersedes_quiz_id, 'q37-' + roman + '-mixed-pick-v1');
    assert.strictEqual(quiz.revision, 'v2');
    assert.strictEqual(quiz.item_spec.grading.on_fail_message, FAIL);
    assert.strictEqual(quiz.item_spec.grading.require_fixed_selection_count_before_check, false);
    assert.strictEqual(quiz.item_spec.grading.pass_requires_all_drawn_correct_and_no_distractors, true);
    assert.strictEqual(quiz.item_spec.grading.on_fail_allow_retry, true);
    assert.strictEqual(quiz.item_spec.grading.on_fail_do_not_reveal_answers, true);
    assert.strictEqual(quiz.item_spec.surface.show_yifa_short_only, false);
    assert.strictEqual(quiz.item_spec.surface.show_yifa_short, false);
    assert.strictEqual(quiz.item_spec.surface.label_above_short, null);
    assert.strictEqual(quiz.item_spec.surface.hide_chunk_name, true);
    assert.strictEqual(quiz.item_spec.surface.hide_full_cantonese, true);
    assert.strictEqual(quiz.item_spec.surface.hide_audio, true);
    assert.strictEqual(quiz.item_spec.surface.options_are_jp_yue_mixed_sentences, true);
    assert.strictEqual(quiz.page_order, 'follow_inventory_tid_order');
    assert.strictEqual(quiz.pages.length, count);
    assert.strictEqual(quiz.page_count, count);
    assert.strictEqual(quiz.chunk.id, id);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(quiz.not_written_to_notion, true);
    assert.strictEqual(quiz.not_written_to_official_cqo, true);
    assert.strictEqual(quiz.not_published_prod_site, true);
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'draft_only'));
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'not_published_test_site'));
    assert.strictEqual(optionHash(quiz.pages), hash, roman);
    const raw = read('data/quizzes/' + quiz.quiz_id + '.json');
    assert.strictEqual(raw.indexOf('撿'), -1, roman);
    assert.strictEqual(raw.indexOf('以下邊句例子啱'), -1, roman);
    assert.strictEqual(raw.indexOf('"why_wrong"'), -1, roman);
    assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q37-' + roman + '-mixed-pick-v1.json')));
    quiz.pages.forEach(function (page) {
      assert.strictEqual(page.correct_pool.length, 3, page.tid);
      assert.strictEqual(page.distractor_pool.length, 4, page.tid);
      assert.strictEqual(page.label, '譯法');
      assert.ok(!Object.prototype.hasOwnProperty.call(page.learner_surface, 'yifa_short'), page.tid);
      assert.strictEqual(page.learner_surface.show_yifa_short_only, false);
      assert.strictEqual(page.learner_surface.show_yifa_short, false);
      assert.strictEqual(page.learner_surface.hide_yifa_short, true);
      assert.strictEqual(page.learner_surface.prompt_only, PROMPT);
      assert.deepStrictEqual(page.distractor_pool.map(function (item) { return item.id; }), ['D1', 'D2', 'D3', 'D4']);
      page.distractor_pool.forEach(function (item) {
        assert.strictEqual(item.source_pool, 'hardswap', page.tid + ' ' + item.id);
        assert.ok(!Object.prototype.hasOwnProperty.call(item, 'why_wrong'));
        assert.notStrictEqual(item.source_chunk, text);
        assert.strictEqual(item.replace.to, text);
      });
      assert.deepStrictEqual(page.correct_answers_selection.draw_range, [1, 2, 3]);
      const seen = {};
      page.correct_pool.concat(page.distractor_pool).forEach(function (item) {
        assert.ok(item.mixed_sentence, page.tid);
        assert.strictEqual(item.mixed_sentence.indexOf('____'), -1, item.mixed_sentence);
        assert.strictEqual(item.mixed_sentence.indexOf('（此句'), -1, item.mixed_sentence);
        assert.strictEqual(countWord(item.mixed_sentence, text), 1, item.id + ' ' + item.mixed_sentence);
        assert.ok(!seen[item.mixed_sentence], item.mixed_sentence);
        seen[item.mixed_sentence] = true;
        assert.ok(raw.indexOf(item.mixed_sentence) !== -1);
      });
      page.correct_pool.forEach(function (item) {
        assert.notStrictEqual(item.paired_yue, item.mixed_sentence);
        assert.strictEqual(item.paired_yue.indexOf(text), -1, item.id);
      });
    });
    const rel = 'data/quizzes/' + quiz.quiz_id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), roman);
    const meta = manifest.quizzes.filter(function (item) { return item.quiz_id === quiz.quiz_id; });
    assert.strictEqual(meta.length, 0, roman);
    assert.ok(!manifest.quizzes.some(function (item) {
      return item.quiz_id === quiz.quiz_id ||
        item.file === rel ||
        item.objective === 'yifa_to_mixed_sentence_pick';
    }), roman);
  });
  assert.strictEqual(pages, 56);
  assert.strictEqual(manifest.quizzes.length, 76);
  assert.deepStrictEqual(manifest.quizzes.map(function (item) { return item.quiz_id; }), MANIFEST_IDS);
  PICK_IDS.forEach(function (pickId) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + pickId + '.json')), pickId);
    assert.ok(!manifest.quizzes.some(function (item) { return item.quiz_id === pickId; }), pickId);
  });
  CLASSIFY_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (item) { return item.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (item) {
    return item.objective === 'yifa_to_mixed_sentence_pick' ||
      item.objective === 'mixed_sentence_to_yifa_classification' ||
      item.objective === 'name_to_spoken_target' ||
      item.objective === 'form_familiarity' ||
      item.objective === 'handwriting_shadowing' ||
      item.objective === 'yifa_grid_memory_palace';
  }));
  const live = manifest.quizzes.filter(function (item) { return item.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1'; });
  assert.strictEqual(live.length, 4);
  assert.strictEqual(live[0].objective, 'passage_yifa_to_yue_example');
  assert.strictEqual(live[0].chunk_id, 1);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (item) { return item.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  const semai = loadQuiz('semai');
  const fine = semai.pages.filter(function (page) { return page.yifa_short === '細'; });
  assert.deepStrictEqual(fine.map(function (page) { return page.tid; }), ['S1-T2', 'S2-T2']);
  const hiss = loadQuiz('hissorito');
  const notePage = hiss.pages.filter(function (page) { return page.tid === 'S2-T2'; })[0];
  const e3 = notePage.correct_pool.filter(function (item) { return item.id === 'S2-T2-E3'; })[0];
  assert.strictEqual(e3.source_field, 'sentence_without_note');
  assert.strictEqual(e3.mixed_sentence.indexOf('（此句'), -1);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_mixed_sentence_pick, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_mixed_sentence_pick);
  assert.ok(!schedule.sentence_schedule.yifa_to_mixed_sentence_pick);
  assert.deepStrictEqual(Schedule.OBJECTIVE_PRACTICE_ORDER.slice(0, 2), [
    'yifa_to_mixed_sentence_pick',
    'mixed_sentence_to_yifa_classification',
  ]);
  assert.ok(Schedule.compareObjectives('yifa_to_mixed_sentence_pick', 'pronunciation_contrast') < 0);
  assert.strictEqual(QuizRunner.MIXED_PICK_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.MIXED_PICK_PROMPT, PROMPT);
  assert.strictEqual(QuizRunner.MIXED_PICK_FAIL_MESSAGE, FAIL);
  assert.strictEqual(QuizRunner.MIXED_PICK_SENSE_LABEL, '譯法');
  assert.ok(read('js/group.js').indexOf(TITLE) !== -1);
  assert.ok(read('js/app.js').indexOf('data/manifest.json?v=20261221semai') !== -1);
  ['js/group.js', 'group.html', 'index.html', 'stats.html'].forEach(function (rel) {
    const src = read(rel);
    if (rel === 'group.html' || rel === 'index.html' || rel === 'stats.html') {
      assert.ok(src.indexOf('20261221semai') !== -1, rel);
    } else {
      assert.ok(src.indexOf(CACHE) !== -1, rel);
    }
    assert.strictEqual(src.split(CACHE).join('').indexOf('20261208q37pick'), -1, rel);
  });
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('js/group.js').indexOf("return '?v=" + CACHE + "'") !== -1);
  assert.ok(read('css/app.css').indexOf('.choice { text-align: left; width: 100%; white-space: normal; }') !== -1);
});

test('draw uses mixed sentences, keeps k in 1..3, and leaves page order as the draft', function () {
  CHUNKS.forEach(function (row) {
    const quiz = loadQuiz(row[0]);
    const rounds = [0, 0.5, 0.99];
    rounds.forEach(function (value) {
      const previous = Math.random;
      Math.random = function () { return value; };
      try {
        const slides = QuizRunner.yifaToMixedPickSlides(quiz);
        assert.strictEqual(slides.length, quiz.pages.length, row[0]);
        slides.forEach(function (slide, index) {
          const page = quiz.pages[index];
          assert.strictEqual(slide.type, 'yifa_mixed_pick');
          assert.strictEqual(slide.tid, page.tid);
          assert.strictEqual(slide.show_yifa_short, false);
          assert.strictEqual(slide.yifa_short, '');
          assert.strictEqual(slide.label, '');
          assert.notStrictEqual(page.yifa_short, '');
          assert.strictEqual(slide.instruction, PROMPT);
          assert.strictEqual(slide.fail_message, FAIL);
          assert.ok(slide.draw_k >= 1 && slide.draw_k <= 3);
          assert.strictEqual(slide.correct.length, slide.draw_k);
          assert.strictEqual(slide.distractors.length, 4 - slide.draw_k);
          const correctText = page.correct_pool.map(function (item) { return item.mixed_sentence; });
          const distractorText = page.distractor_pool.map(function (item) { return item.mixed_sentence; });
          const paired = page.correct_pool.map(function (item) { return item.paired_yue; });
          slide.correct.forEach(function (text) {
            assert.ok(correctText.indexOf(text) !== -1, text);
            assert.ok(paired.indexOf(text) === -1, text);
            assert.strictEqual(text.indexOf('____'), -1);
          });
          slide.distractors.forEach(function (text) {
            assert.ok(distractorText.indexOf(text) !== -1, text);
            assert.ok(correctText.indexOf(text) === -1, text);
          });
        });
      } finally {
        Math.random = previous;
      }
    });
  });
  const page = JSON.parse(JSON.stringify(loadQuiz('goku').pages[0]));
  page.distractor_pool = [];
  assert.strictEqual(QuizRunner.drawMixedPickPage(page), null);
});

test('submit requires every drawn correct line and does not reveal paired Yue', function () {
  installDom();
  const quiz = loadQuiz('goku');
  const previous = Math.random;
  Math.random = function () { return 0; };
  let passed = 0;
  let rootNode;
  let slides;
  try {
    slides = QuizRunner.yifaToMixedPickSlides(quiz);
    assert.strictEqual(slides[0].draw_k, 1);
    rootNode = document.createElement('div');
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
    const buttons = choices(rootNode);
    assert.strictEqual(buttons.length, 4);
    assert.ok(!submitButton(rootNode).disabled);
    const label = find(rootNode, function (node) { return node.className === 'yifa-sense-label'; });
    const prompt = find(rootNode, function (node) { return String(node.className).split(/\s+/).indexOf('yifa-prompt') !== -1; });
    const instruction = find(rootNode, function (node) { return node.className === 'instruction'; });
    assert.strictEqual(label, null);
    assert.strictEqual(prompt, null);
    assert.strictEqual(instruction.textContent, PROMPT);
    assert.ok(statusText(rootNode).indexOf(TITLE) !== -1, statusText(rootNode));
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1, statusText(rootNode));
    assert.ok(statusText(rootNode).indexOf('yifa_to_mixed_sentence_pick') === -1);
    assert.ok(!find(rootNode, function (node) { return node.tagName === 'AUDIO'; }));
    const body = find(rootNode, function (node) { return node.className === 'quiz-body'; });
    let bodyText = '';
    walk(body, function (node) { if (node._text) bodyText += '\n' + node._text; });
    assert.ok(bodyText.indexOf(PROMPT) !== -1);
    assert.strictEqual(bodyText.indexOf(quiz.pages[0].yifa_short), -1, quiz.pages[0].yifa_short);
    assert.strictEqual(bodyText.indexOf('譯法'), -1);
    quiz.pages[0].correct_pool.forEach(function (item) {
      assert.ok(bodyText.indexOf(item.paired_yue) === -1, item.paired_yue);
    });
    const lines = QuizRunner.reportLines(quiz, {
      groupTitle: SENTENCE,
      groupSlug: 'goku-semai-roji',
      kind: 'chunk',
      chunkId: 1,
      chunkText: '極く',
    });
    const report = lines.map(function (line) { return line.value; }).join('\n');
    assert.strictEqual(lines[0].value, TITLE);
    assert.ok(report.indexOf('極く') === -1, report);
    assert.ok(report.indexOf(quiz.pages[0].yifa_short) === -1, report);
    assert.ok(report.indexOf(SENTENCE) === -1, report);
    assert.ok(report.indexOf('yifa_to_mixed_sentence_pick') === -1, report);

    const submit = submitButton(rootNode);
    const correctButton = buttons.filter(function (node) {
      return node.textContent === slides[0].correct[0];
    })[0];
    const wrongButton = buttons.filter(function (node) {
      return node.textContent === slides[0].distractors[0];
    })[0];
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    wrongButton.click();
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    buttons.forEach(function (node) {
      assert.ok(String(node.className).indexOf('correct') === -1);
    });
    correctButton.click();
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    wrongButton.click();
    submit.click();
    assert.strictEqual(passed, 0);
    assert.ok(statusText(rootNode).indexOf('步驟 2/4') !== -1, statusText(rootNode));
  } finally {
    Math.random = previous;
  }
});

test('each drawn k passes only the exact correct set, and the last page finishes the quiz', function () {
  installDom();
  const quiz = loadQuiz('rojino');
  const rounds = [
    { random: 0, k: 1 },
    { random: 0.5, k: 2 },
    { random: 0.99, k: 3 },
  ];
  function runRound(round) {
    return new Promise(function (resolve) {
      const previous = Math.random;
      Math.random = function () { return round.random; };
      let passed = 0;
      let rootNode;
      const slides = QuizRunner.yifaToMixedPickSlides(quiz);
      try {
        slides.forEach(function (slide) {
          assert.strictEqual(slide.draw_k, round.k, 'k ' + round.k);
        });
        rootNode = document.createElement('div');
        QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
        slides.forEach(function (slide, index) {
          const buttons = choices(rootNode);
          assert.strictEqual(buttons.length, 4, 'page ' + index);
          const wrong = buttons.filter(function (node) {
            return slide.distractors.indexOf(node.textContent) !== -1;
          })[0];
          if (slide.correct.length > 1) {
            buttons.forEach(function (node) {
              if (node.textContent === slide.correct[0]) node.click();
            });
            submitButton(rootNode).click();
            assert.strictEqual(passed, 0);
            assert.strictEqual(feedback(rootNode).textContent, FAIL);
            buttons.forEach(function (node) {
              if (node.textContent === slide.correct[0]) node.click();
            });
          }
          wrong.click();
          submitButton(rootNode).click();
          assert.strictEqual(passed, 0);
          wrong.click();
          buttons.forEach(function (node) {
            if (slide.correct.indexOf(node.textContent) !== -1) node.click();
          });
          submitButton(rootNode).click();
          if (index < slides.length - 1) assert.strictEqual(passed, 0);
        });
      } finally {
        Math.random = previous;
      }
      setTimeout(function () {
        assert.strictEqual(passed, 1, 'k ' + round.k);
        resolve();
      }, 450);
    });
  }
  return rounds.reduce(function (chain, round) {
    return chain.then(function () { return runRound(round); });
  }, Promise.resolve());
});

test('a fresh practice queue is ある Q33; Q7, Q40, Q39, and the ten pick quizzes stay off', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const now = Date.parse('2026-12-08T12:00:00+08:00');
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
  assert.deepStrictEqual(Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; }), PRACTICE_IDS);
  PICK_IDS.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    assert.ok(!due.some(function (meta) { return meta.quiz_id === id; }), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!due.some(function (meta) { return meta.objective === 'yifa_to_mixed_sentence_pick'; }));
  assert.ok(!due.some(function (meta) { return meta.objective === 'yifa_grid_memory_palace'; }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.objective === 'yifa_grid_memory_palace' ||
      String(meta.quiz_id).indexOf('yifa-grid-palace') !== -1;
  }));
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all yifa-to-mixed-sentence-pick tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});

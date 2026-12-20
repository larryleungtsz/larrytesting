/**
 * Q36 譯法 → 揀返廣東話例子 on the test site.
 * Ten chunk quizzes, 54 pages, stay on disk and out of goku-semai-roji.
 * The official objective id stays null. Each page draws k in {1, 2, 3}
 * correct answers and (4-k) distractors at runtime.
 *   node test/yifa-to-yue-example.test.js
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
const PROMPT = '以下邊句例子啱';
const FAIL = '情況不對';
const TITLE = '譯法 → 揀返廣東話例子 (Q36)';
const CHUNKS = [
  ['goku', 1, '極く', 4, '0ba620dbb6613fc118088e509a26255f07b63dd26a31aac3f0e7bca96ac437f5'],
  ['semai', 2, '狭い', 6, '3db7db71af2a1cf1d88a5f0b9f5abab49ff166006cea70857b96d0ef3e1e9a7f'],
  ['rojino', 3, '路地の', 3, '0e69215e0966f119d15bad8000911006d279dae4736707a36327c147314ea64c'],
  ['okuni', 4, '奥に', 7, '9149098248ea798a7a4bb339fadc983e5ff9c118eca7db213422767ff7621141'],
  ['hissorito', 5, 'ひっそりと', 5, '65153553fbffa6f8b993cbf700df9f0740a7d13b6366678f02534658c1fe25f5'],
  ['aru', 6, 'ある', 8, '437f2383396c683d109ab2faf0276af1719c91648f48cd74fa73dbdf3a30771f'],
  ['misede', 7, '店で', 7, '30d89c9c2df5a9b8888481f9cee2889a608d18fe960a87566f9a58851307c16e'],
  ['sukoshidemo', 8, '少しでも', 5, '9970903d9bcc62168a8964f80070691f268f2b3a27145c8742d8c3c4a59084f3'],
  ['kiwonukuto', 9, '気を抜くと', 5, '67c5941c07f283748528b51714da859fee28711166cc83cbd385594dc60d92de'],
  ['miotoshiteshimau', 10, '見落としてしまう', 4, '20cf77f61d14c5be763bc0899551809721f7bedfb30c9c720e5f216a1a5833d5'],
];

function loadQuiz(roman) {
  return JSON.parse(read('data/quizzes/yifa-to-yue-example-' + roman + '-v1.json'));
}

function optionHash(pages) {
  const lines = [];
  pages.forEach(function (page) {
    lines.push(page.tid + '\t' + page.yifa_short);
    page.correct_pool.forEach(function (item) {
      lines.push(item.id + '\t' + item.display_yue + '\t' + item.original_yue);
    });
    page.distractors.forEach(function (item) {
      lines.push(item.source_chunk + '\t' + item.source_eid + '\t' + item.source_yifa + '\t' + item.display_yue + '\t' + item.original_yue);
    });
  });
  return crypto.createHash('sha256').update(lines.join('\n'), 'utf8').digest('hex');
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

test('ten quizzes keep the draft pools, skips, and pending official id', function () {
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
    assert.strictEqual(quiz.quiz_id, 'yifa-to-yue-example-' + roman + '-v1');
    assert.strictEqual(quiz.objective, 'yifa_to_yue_example');
    assert.strictEqual(quiz.official_objective_id, null);
    assert.strictEqual(quiz.objective_status, 'pending-lock');
    assert.strictEqual(quiz.q_number, 'Q36');
    assert.strictEqual(quiz.question_title, '譯法 → 揀返廣東話例子');
    assert.ok(quiz.question_title.indexOf('\u63c0') !== -1, roman);
    assert.strictEqual(quiz.question_title.indexOf('\u64bf'), -1, roman);
    assert.strictEqual(quiz.item_spec.prompt, PROMPT);
    assert.strictEqual(quiz.item_spec.learner_facing_prompt, PROMPT);
    assert.strictEqual(quiz.item_spec.prompt.indexOf('邊兩句'), -1);
    assert.strictEqual(quiz.item_spec.prompt.indexOf('場合'), -1);
    assert.strictEqual(quiz.item_spec.option_display_rule.field, 'display_yue');
    assert.strictEqual(quiz.item_spec.option_display_rule.do_not_show_cleaned_yue_to_learner, true);
    assert.ok(quiz.item_spec.option_display_rule.A_ellipsis_B.indexOf('兩個 ____') !== -1);
    assert.ok(quiz.item_spec.correct_selection_rule.indexOf('k∈{1,2,3}') !== -1);
    assert.strictEqual(quiz.item_spec.grading.require_exactly_two_selections_before_check, false);
    assert.strictEqual(quiz.item_spec.grading.require_fixed_selection_count_before_check, false);
    assert.strictEqual(quiz.item_spec.grading.pass_requires_all_drawn_correct_and_no_distractors, true);
    assert.strictEqual(quiz.item_spec.grading.on_fail_message, FAIL);
    assert.strictEqual(quiz.draft_stamp, '20261208-134108');
    assert.strictEqual(quiz.page_order, 'randomizable');
    assert.strictEqual(quiz.pages.length, count);
    assert.strictEqual(quiz.page_count, count);
    assert.strictEqual(quiz.chunk.id, id);
    assert.strictEqual(quiz.chunk.text, text);
    assert.strictEqual(quiz.sentence, SENTENCE);
    assert.strictEqual(optionHash(quiz.pages), hash, roman);
    const raw = read('data/quizzes/' + quiz.quiz_id + '.json');
    assert.strictEqual(raw.indexOf('撿'), -1, roman);
    quiz.pages.forEach(function (page) {
      assert.strictEqual(page.correct_pool.length, 3, page.tid);
      assert.ok(page.distractor_pool.length >= 3, page.tid);
      assert.strictEqual(page.distractors.length, page.distractor_pool.length, page.tid);
      assert.strictEqual(page.label, '譯法');
      assert.strictEqual(page.correct_answers_selection.locked, false);
      assert.deepStrictEqual(page.correct_answers_selection.draw_range, [1, 2, 3]);
      assert.notStrictEqual(page.yifa_short, '巷（省去「嘅」）');
      const pageBlanks = page.correct_pool[0].blank_occurrences;
      assert.ok(pageBlanks === 1 || pageBlanks === 2, page.tid);
      page.correct_pool.concat(page.distractors).forEach(function (item) {
        const blanks = String(item.display_yue).split('____').length - 1;
        assert.strictEqual(blanks, pageBlanks, page.tid + ' ' + (item.id || item.source_eid));
        assert.strictEqual(item.blank_occurrences, blanks);
        assert.strictEqual(item.display_yue.indexOf('＿'), -1);
        assert.notStrictEqual(item.display_yue, item.cleaned_yue);
        assert.notStrictEqual(item.display_yue, item.original_yue);
        assert.notStrictEqual(item.cleaned_yue, '');
        assert.notStrictEqual(item.cleaned_yue, item.original_yue);
        assert.ok(raw.indexOf(item.display_yue) !== -1);
        assert.ok(raw.indexOf(item.original_yue) !== -1);
        assert.ok(raw.indexOf(item.cleaned_yue) !== -1);
        assert.ok(!/[\u3040-\u30ff]/.test(item.display_yue), item.display_yue);
        assert.strictEqual(String(item.display_yue).indexOf('\u92ea'), -1);
        assert.strictEqual(String(item.original_yue).indexOf('\u92ea'), -1);
        assert.strictEqual(String(page.yifa_short).indexOf('\u92ea'), -1);
      });
      page.distractors.forEach(function (item) {
        assert.notStrictEqual(item.source_chunk, text, page.tid);
        assert.ok(item.source_eid);
        assert.ok(item.source_yifa);
      });
    });
    const rel = 'data/quizzes/' + quiz.quiz_id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)));
    const meta = manifest.quizzes.filter(function (item) { return item.quiz_id === quiz.quiz_id; });
    if (quiz.quiz_id === 'yifa-to-yue-example-goku-v1') {
      assert.strictEqual(meta.length, 4);
      return;
    }
    assert.strictEqual(meta.length, 0);
    assert.ok(!manifest.quizzes.some(function (item) {
      return item.quiz_id === quiz.quiz_id || item.file === rel;
    }));
  });
  assert.deepStrictEqual(manifest.quizzes.map(function (item) { return item.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q58-goku-passage-yifa-to-scene-v1.json')));
  assert.ok(!manifest.quizzes.some(function (item) {
    return item.quiz_id === 'q58-goku-passage-yifa-to-scene-v1' ||
      item.objective === 'passage_yifa_to_scene';
  }));
  assert.strictEqual(pages, 54);
  const semai = loadQuiz('semai');
  assert.ok(semai.pages.some(function (page) {
    return page.tid === 'S1-T2' && page.yifa_short === '細';
  }));
  assert.ok(!semai.pages.some(function (page) { return page.tid === 'S2-T2'; }));
  assert.ok(semai.skipped_in_this_chunk.some(function (page) {
    return page.tid === 'S2-T2' && page.yifa_short === '細' && page.out_of_pages === true;
  }));
  const rojino = loadQuiz('rojino');
  assert.strictEqual(rojino.pages.length, 3);
  assert.ok(!rojino.pages.some(function (page) { return page.tid === 'S1-T4'; }));
  assert.ok(rojino.skipped_in_this_chunk.some(function (page) {
    return page.tid === 'S1-T4' && page.yifa_short === '巷（省去「嘅」）' && page.out_of_pages === true;
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_yue_example, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_yue_example);
  assert.ok(!schedule.sentence_schedule.yifa_to_yue_example);
  assert.ok(!manifest.quizzes.some(function (item) {
    return item.objective === 'name_to_spoken_target' ||
      item.objective === 'form_familiarity' ||
      item.objective === 'handwriting_shadowing';
  }));
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_STEP_LABEL, TITLE);
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_SENSE_LABEL, '譯法');
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_FAIL_MESSAGE, FAIL);
  assert.strictEqual(QuizRunner.YUE_EXAMPLE_PROMPT, PROMPT);
  const groupHtml = read('group.html');
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261221semai') !== -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q37pickv2') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q37mixed') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q36blank4') === -1);
  assert.ok(groupHtml.indexOf('js/quiz-runner.js?v=20261208q36blank3') === -1);
  assert.ok(read('js/group.js').indexOf('?v=20261221semai') !== -1);
  assert.ok(read('js/group.js').indexOf('?v=20261208q36blank4') === -1);
  assert.ok(read('js/group.js').indexOf('fetch(item.meta.file + quizCacheQuery(item.meta))') !== -1);
  assert.strictEqual(read('js/quiz-runner.js').indexOf('撿'), -1);
  assert.strictEqual(read('js/quiz-runner.js').indexOf('\u64bf'), -1);
  assert.ok(read('js/group.js').indexOf(TITLE) !== -1);
  const gokuDisplay = '條路行到後段變得____窄，兩個人迎面行過都要側身。';
  const gokuOriginal = '條路行到後段變得極窄，兩個人迎面行過都要側身。';
  const oldOriginal = '條路去到後段變得極窄，兩個人打對面行過都要側身先過到。';
  const goku = loadQuiz('goku');
  const kept = goku.pages.some(function (page) {
    return page.correct_pool.some(function (item) {
      return item.display_yue === gokuDisplay && item.original_yue === gokuOriginal;
    });
  });
  assert.strictEqual(kept, true);
  assert.strictEqual(read('data/quizzes/yifa-to-yue-example-goku-v1.json').indexOf(oldOriginal), -1);

  const parenShorts = [
    ['aru', 'S1-T2', '有（存在）'],
    ['aru', 'S2-T1', '有（擁有）'],
    ['aru', 'S3-T1', '有（舉行／發生）'],
    ['aru', 'S4-T1', '有（數量／尺度）'],
    ['semai', 'S1-T1', '窄（空間）'],
    ['semai', 'S2-T1', '窄（範圍）'],
    ['semai', 'S3-T1', '窄（心胸）'],
    ['okuni', 'S1-T1', '…深處（地方）'],
    ['okuni', 'S3-T2', '…深處（心理）'],
  ];
  parenShorts.forEach(function (row) {
    const page = loadQuiz(row[0]).pages.filter(function (item) { return item.tid === row[1]; })[0];
    assert.ok(page, row.join(' '));
    assert.strictEqual(page.yifa_short, row[2]);
    page.correct_pool.forEach(function (item) {
      assert.ok(item.display_yue.indexOf(row[2]) === -1, item.display_yue);
      assert.ok(item.original_yue.indexOf('（') === -1, item.original_yue);
    });
  });

  function poolItem(roman, tid, id) {
    const page = loadQuiz(roman).pages.filter(function (item) { return item.tid === tid; })[0];
    return page.correct_pool.filter(function (item) { return item.id === id; })[0];
  }
  assert.strictEqual(poolItem('okuni', 'S2-T2', 'S2-T2-E3').display_yue, '棵老松樹啲根____泥土____紮到好實，打十號風球都吹唔冧。');
  assert.strictEqual(poolItem('okuni', 'S2-T2', 'S2-T2-E3').blank_occurrences, 2);
  assert.strictEqual(poolItem('misede', 'S2-T1', 'S2-T1-E1').display_yue, '嗰度____專賣二手黑膠唱片嘅____週末成日有發燒友過嚟尋寶。');
  assert.strictEqual(poolItem('misede', 'S2-T2', 'S2-T2-E2').display_yue, '嗰度____廿四小時營業嘅自助打印____半夜趕唔切交功課都可以落去印。');
  assert.strictEqual(poolItem('sukoshidemo', 'S1-T1', 'S1-T1-E2').display_yue, '過數輸入戶口號碼，____打錯____就會轉帳失敗甚至過錯俾人。');
  assert.strictEqual(poolItem('sukoshidemo', 'S1-T3', 'S1-T3-E1').display_yue, '煤氣喉管____漏氣____都唔可以拖，一定要即刻搵合資格師傅檢查。');
  assert.strictEqual(poolItem('sukoshidemo', 'S2-T1', 'S2-T1-E2').display_yue, '買機票之前我格咗三個網站，都係想飛長途機票價____平____。');
  assert.strictEqual(poolItem('sukoshidemo', 'S1-T2', 'S1-T2-E1').display_yue, '影夜景長曝光嗰陣，個腳架____郁到____，張相就會鬆郁矇。');
  const place = loadQuiz('okuni').pages.filter(function (item) { return item.tid === 'S1-T1'; })[0];
  assert.ok(place.correct_pool.some(function (item) {
    return item.display_yue === '嗰片樹林____有個天然石潭，識路嘅行山友先會搵到。' && item.blank_occurrences === 1;
  }));
  const mind = loadQuiz('okuni').pages.filter(function (item) { return item.tid === 'S3-T2'; })[0];
  assert.ok(mind.correct_pool.some(function (item) {
    return item.display_yue === '一聞到陣白蘭花香，童年記憶____嗰啲畫面即刻湧返出嚟。' && item.blank_occurrences === 1;
  }));
  assert.strictEqual(mind.yifa_short, '…深處（心理）');

  const inwardMost = loadQuiz('okuni').pages.filter(function (item) { return item.tid === 'S1-T2'; })[0];
  inwardMost.distractor_pool.forEach(function (item) {
    assert.notStrictEqual(item.source_chunk, 'ひっそりと');
    assert.notStrictEqual(item.source_yifa, '靜靜地');
    assert.ok(item.display_yue.indexOf('靜靜地') === -1);
  });
  const replaced = inwardMost.distractor_pool.filter(function (item) { return item.source_eid === 'S2-T1-E1'; })[0];
  assert.strictEqual(replaced.source_chunk, '見落としてしまう');
  assert.strictEqual(replaced.source_yifa, '會唔覺意忽略');
  assert.strictEqual(replaced.display_yue, '做採購預算如果淨係睇眼前報價，長遠保養成本好容易____。');
  assert.strictEqual(replaced.original_yue, '做採購預算如果淨係睇眼前報價，長遠保養成本好容易會唔覺意忽略。');
});

test('inherited residuals stay, and same-blank pages keep the locks that still match', function () {
  const rojino = loadQuiz('rojino');
  const alley = rojino.pages.filter(function (page) { return page.tid === 'S1-T3'; })[0];
  const nonAlley = alley.distractors.filter(function (item) {
    return item.source_chunk === '極く' && item.source_eid === 'S1-T4-E3';
  })[0];
  assert.ok(nonAlley);
  assert.strictEqual(nonAlley.source_yifa, '非常');
  assert.strictEqual(nonAlley.display_yue, '大家會有呢個反應其實____自然，唔需要太介意。');

  const okuni = loadQuiz('okuni');
  const inward = okuni.pages.filter(function (page) { return page.tid === 'S2-T2'; })[0];
  assert.strictEqual(inward.yifa_short, '向…深處');
  assert.ok(!inward.distractors.some(function (item) {
    return item.source_chunk === '狭い' && item.source_eid === 'S2-T2-E2';
  }));
  inward.distractors.forEach(function (item) {
    assert.strictEqual(item.blank_occurrences, 2, item.source_eid);
    assert.notStrictEqual(item.source_chunk, '奥に');
    assert.notStrictEqual(item.display_yue, '本地設計界個圈子其實好____，兜兜轉轉大家總會識得同一個人。');
  });

  const misede = loadQuiz('misede');
  const shop = misede.pages.filter(function (page) { return page.tid === 'S2-T2'; })[0];
  assert.strictEqual(shop.yifa_short, '本身係間…舖，');
  assert.ok(!shop.distractors.some(function (item) { return item.source_eid === 'S3-T2-E2' && item.blank_occurrences === 1; }));
  shop.distractors.forEach(function (item) {
    assert.strictEqual(item.blank_occurrences, 2);
    assert.notStrictEqual(item.display_yue, '佢笑住講冇事，但對眼____明顯藏住一絲疲態。');
  });
  const shopNamed = misede.pages.filter(function (page) { return page.tid === 'S2-T1'; })[0];
  assert.ok([...shopNamed.yifa_short].some(function (ch) { return ch.codePointAt(0) === 0x8216; }));
  assert.ok(![...shopNamed.yifa_short].some(function (ch) { return ch.codePointAt(0) === 0x92ea; }));

  const kiwo = loadQuiz('kiwonukuto');
  const cavePage = kiwo.pages.filter(function (page) { return page.tid === 'S1-T3'; })[0];
  const cave = cavePage.distractors.filter(function (item) { return item.source_eid === 'S1-T1-E2'; })[0];
  assert.strictEqual(cave.source_chunk, '奥に');
  assert.strictEqual(cave.source_yifa, '…深處（地方）');
  assert.strictEqual(cave.display_yue, '石灰岩洞____長滿鐘乳石，入面氣溫比出面涼成五六度。');
  assert.strictEqual(cave.blank_occurrences, 1);

  const tailorPage = kiwo.pages.filter(function (page) { return page.tid === 'S1-T2'; })[0];
  assert.strictEqual(tailorPage.yifa_short, '一唔留神就');
  assert.ok(!tailorPage.distractors.some(function (item) {
    return item.display_yue === '嗰度____採用全預約制嘅手工西裝____由度身到起貨大概要等三個禮拜。';
  }));
  tailorPage.distractors.forEach(function (item) {
    assert.strictEqual(item.blank_occurrences, 1);
    assert.notStrictEqual(item.source_chunk, '見落としてしまう');
  });
});

test('grading accepts only the drawn correct lines for k of 1, 2, or 3', function () {
  const a = '甲____';
  const b = '乙____';
  const c = '丙____';
  const d = '丁____';
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a], [a]), true);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([], [a]), false);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a, d], [a]), false);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a, b], [a, b]), true);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a], [a, b]), false);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a, b, d], [a, b]), false);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a, b, c], [a, b, c]), true);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a, b], [a, b, c]), false);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a, b, c, d], [a, b, c]), false);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([], []), false);
  assert.strictEqual(QuizRunner.gradeYueExampleSelection([a, b, c, d], [a, b, c, d]), false);
});

test('each attempt draws k of 1, 2, or 3 and fills the other options from the distractor pool', function () {
  const quiz = loadQuiz('goku');
  const page = quiz.pages[0];
  const pool = page.correct_pool.map(function (item) { return item.display_yue; });
  const distractors = page.distractor_pool.map(function (item) { return item.display_yue; });
  const seenK = {};
  const leftOutCorrect = {};
  const leftOutDistractor = {};
  for (let n = 0; n < 80; n++) {
    const drawn = QuizRunner.drawYueExamplePage(page);
    assert.ok(drawn.k === 1 || drawn.k === 2 || drawn.k === 3);
    assert.strictEqual(drawn.correct.length, drawn.k);
    assert.strictEqual(drawn.distractors.length, 4 - drawn.k);
    seenK[drawn.k] = true;
    drawn.correct.forEach(function (text) {
      assert.ok(pool.indexOf(text) !== -1, text);
    });
    drawn.distractors.forEach(function (text) {
      assert.ok(distractors.indexOf(text) !== -1, text);
    });
    assert.strictEqual(new Set(drawn.correct.concat(drawn.distractors)).size, 4);
    pool.filter(function (text) { return drawn.correct.indexOf(text) === -1; }).forEach(function (text) {
      leftOutCorrect[text] = true;
    });
    distractors.filter(function (text) { return drawn.distractors.indexOf(text) === -1; }).forEach(function (text) {
      leftOutDistractor[text] = true;
    });
  }
  assert.deepStrictEqual(Object.keys(seenK).sort(), ['1', '2', '3']);
  assert.strictEqual(Object.keys(leftOutCorrect).length, 3);
  assert.strictEqual(Object.keys(leftOutDistractor).length, 3);

  const seenOrder = {};
  for (let n = 0; n < 24; n++) {
    const slides = QuizRunner.yifaToYueExampleSlides(quiz);
    assert.strictEqual(slides.length, quiz.pages.length);
    const tids = slides.map(function (slide) { return slide.tid; }).join(',');
    seenOrder[tids] = true;
    const pageTids = quiz.pages.map(function (item) { return item.tid; }).sort();
    assert.deepStrictEqual(slides.map(function (slide) { return slide.tid; }).sort(), pageTids);
    slides.forEach(function (slide) {
      const source = quiz.pages.filter(function (item) {
        return item.tid === slide.tid && item.yifa_short === slide.yifa_short;
      })[0];
      assert.ok(source);
      assert.strictEqual(slide.type, 'yifa_yue_example');
      assert.strictEqual(slide.label, '譯法');
      assert.strictEqual(slide.instruction, PROMPT);
      assert.strictEqual(slide.fail_message, FAIL);
      assert.strictEqual(slide.draw_k, slide.correct.length);
      assert.ok(slide.correct.length >= 1 && slide.correct.length <= 3);
      assert.strictEqual(slide.correct.length + slide.distractors.length, 4);
      const correctPool = source.correct_pool.map(function (item) { return item.display_yue; });
      const distractorPool = source.distractor_pool.map(function (item) { return item.display_yue; });
      slide.correct.forEach(function (text) { assert.ok(correctPool.indexOf(text) !== -1); });
      slide.distractors.forEach(function (text) { assert.ok(distractorPool.indexOf(text) !== -1); });
      const texts = slide.correct.concat(slide.distractors);
      assert.strictEqual(new Set(texts).size, 4);
      source.correct_pool.concat(source.distractors).forEach(function (item) {
        assert.ok(texts.indexOf(item.original_yue) === -1);
        assert.ok(texts.indexOf(item.cleaned_yue) === -1);
      });
      const targetBlanks = String(source.correct_pool[0].display_yue).split('____').length - 1;
      texts.forEach(function (text) {
        assert.strictEqual(text.split('____').length - 1, targetBlanks, text);
      });
      assert.ok(slide.yifa_short.indexOf(quiz.chunk.text) === -1);
      assert.ok(slide.instruction.indexOf(quiz.chunk.text) === -1);
      texts.forEach(function (text) {
        assert.ok(text.indexOf(quiz.chunk.text) === -1, text);
      });
    });
  }
  assert.ok(Object.keys(seenOrder).length > 1);
  assert.ok(distractors.length >= 3);
});

test('draw refuses a different blank count, and omits a page that cannot fill four', function () {
  CHUNKS.forEach(function (row) {
    const quiz = loadQuiz(row[0]);
    quiz.pages.forEach(function (page) {
      const target = page.correct_pool[0].blank_occurrences;
      for (let n = 0; n < 4; n++) {
        const drawn = QuizRunner.drawYueExamplePage(page);
        assert.ok(drawn, page.tid);
        assert.strictEqual(drawn.correct.length + drawn.distractors.length, 4);
        drawn.correct.concat(drawn.distractors).forEach(function (text) {
          assert.strictEqual(text.split('____').length - 1, target, page.tid + ' ' + text);
        });
      }
    });
  });
  const page = JSON.parse(JSON.stringify(loadQuiz('goku').pages[0]));
  const alien = '甲____乙____丙';
  page.distractor_pool = page.distractor_pool.concat([{ display_yue: alien, blank_occurrences: 2 }]);
  for (let n = 0; n < 24; n++) {
    const drawn = QuizRunner.drawYueExamplePage(page);
    assert.ok(drawn.distractors.indexOf(alien) === -1);
    drawn.correct.concat(drawn.distractors).forEach(function (text) {
      assert.strictEqual(text.split('____').length - 1, 1);
    });
  }
  page.distractor_pool = [{ display_yue: alien, blank_occurrences: 2 }];
  page.distractors = page.distractor_pool.slice();
  assert.strictEqual(QuizRunner.drawYueExamplePage(page), null);
  assert.strictEqual(QuizRunner.yifaToYueExampleSlides({ pages: [page], item_spec: {} }).length, 0);
  const mixed = JSON.parse(JSON.stringify(loadQuiz('misede').pages.filter(function (item) {
    return item.tid === 'S2-T1';
  })[0]));
  mixed.correct_pool[0].display_yue = '只有一個____。';
  assert.strictEqual(QuizRunner.drawYueExamplePage(mixed), null);
});

test('a page that still says draw 2 keeps exactly two answers and two distractors', function () {
  const quiz = JSON.parse(JSON.stringify(loadQuiz('goku')));
  quiz.pages.forEach(function (page) {
    page.correct_answers_selection = { method: 'runtime_random_draw', draw: 2, locked: false };
    page.distractors = page.distractors.slice(0, 2);
    delete page.distractor_pool;
  });
  for (let n = 0; n < 12; n++) {
    const slides = QuizRunner.yifaToYueExampleSlides(quiz);
    assert.strictEqual(slides.length, quiz.pages.length);
    slides.forEach(function (slide) {
      assert.strictEqual(slide.correct.length, 2);
      assert.strictEqual(slide.distractors.length, 2);
    });
  }
});

test('submit requires every drawn correct line, rejects distractors, and does not reveal the answers', function () {
  installDom();
  const quiz = loadQuiz('goku');
  const previous = Math.random;
  Math.random = function () { return 0; };
  let passed = 0;
  let rootNode;
  let slides;
  try {
    slides = QuizRunner.yifaToYueExampleSlides(quiz);
    assert.strictEqual(slides[0].draw_k, 1);
    assert.strictEqual(slides[0].correct.length, 1);
    assert.strictEqual(slides[0].distractors.length, 3);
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
    assert.strictEqual(buttons.map(function (node) { return node.textContent; }).sort().join('\n'), slides[0].correct.concat(slides[0].distractors).sort().join('\n'));
    const label = find(rootNode, function (node) { return node.className === 'yifa-sense-label'; });
    const prompt = find(rootNode, function (node) { return String(node.className).split(/\s+/).indexOf('yifa-prompt') !== -1; });
    const instruction = find(rootNode, function (node) { return node.className === 'instruction'; });
    assert.strictEqual(label.textContent, '譯法');
    assert.strictEqual(prompt.textContent, slides[0].yifa_short);
    assert.strictEqual(instruction.textContent, PROMPT);
    assert.ok(instruction.textContent.indexOf('邊兩句') === -1);
    assert.ok(statusText(rootNode).indexOf(TITLE) !== -1, statusText(rootNode));
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1, statusText(rootNode));
    assert.ok(statusText(rootNode).indexOf('yifa_to_yue_example') === -1);
    assert.ok(!find(rootNode, function (node) { return node.tagName === 'AUDIO'; }));
    assert.ok(!find(rootNode, function (node) { return node.textContent === '播放'; }));
    const body = find(rootNode, function (node) { return node.className === 'quiz-body'; });
    let bodyText = '';
    walk(body, function (node) { if (node._text) bodyText += node._text; });
    assert.ok(bodyText.indexOf('極く') === -1, bodyText);
    assert.ok(bodyText.indexOf(slides[0].yifa_short) !== -1);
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
    assert.ok(report.indexOf(SENTENCE) === -1, report);
    assert.ok(report.indexOf('yifa_to_yue_example') === -1, report);

    const submit = submitButton(rootNode);
    const correctButton = buttons.filter(function (node) {
      return node.textContent === slides[0].correct[0];
    })[0];
    const wrongButton = buttons.filter(function (node) {
      return node.textContent === slides[0].distractors[0];
    })[0];
    const optionText = buttons.map(function (node) { return node.textContent; }).join('\n');

    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1);

    wrongButton.click();
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    buttons.forEach(function (node) {
      assert.ok(String(node.className).indexOf('correct') === -1);
      assert.ok(node.textContent.indexOf('正確') === -1);
    });
    assert.strictEqual(buttons.map(function (node) { return node.textContent; }).join('\n'), optionText);

    correctButton.click();
    submit.click();
    assert.strictEqual(passed, 0);
    assert.strictEqual(feedback(rootNode).textContent, FAIL);
    assert.ok(statusText(rootNode).indexOf('步驟 1/4') !== -1);

    wrongButton.click();
    assert.strictEqual(passed, 0);
    submit.click();
    assert.strictEqual(passed, 0);
    assert.ok(statusText(rootNode).indexOf('步驟 2/4') !== -1, statusText(rootNode));
    const nextPrompt = find(rootNode, function (node) {
      return String(node.className).split(/\s+/).indexOf('yifa-prompt') !== -1;
    });
    assert.strictEqual(nextPrompt.textContent, slides[1].yifa_short);
  } finally {
    Math.random = previous;
  }
  assert.strictEqual(passed, 0);
  assert.ok(rootNode);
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
      const slides = QuizRunner.yifaToYueExampleSlides(quiz);
      try {
        slides.forEach(function (slide) {
          assert.strictEqual(slide.draw_k, round.k, 'k ' + round.k);
          assert.strictEqual(slide.correct.length, round.k);
          assert.strictEqual(slide.distractors.length, 4 - round.k);
        });
        rootNode = document.createElement('div');
        QuizRunner.run(quiz, rootNode, { onPass: function () { passed += 1; } });
        slides.forEach(function (slide, index) {
          const buttons = choices(rootNode);
          assert.strictEqual(buttons.length, 4, 'page ' + index + ' k ' + round.k);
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
          assert.strictEqual(feedback(rootNode).textContent, FAIL);
          buttons.forEach(function (node) {
            assert.ok(String(node.className).indexOf('correct') === -1);
          });
          wrong.click();
          buttons.forEach(function (node) {
            if (slide.correct.indexOf(node.textContent) !== -1) node.click();
          });
          assert.strictEqual(passed, 0);
          submitButton(rootNode).click();
          if (index < slides.length - 1) {
            assert.strictEqual(passed, 0);
            assert.ok(statusText(rootNode).indexOf('步驟 ' + (index + 2) + '/' + slides.length) !== -1);
          }
        });
      } finally {
        Math.random = previous;
      }
      setTimeout(function () {
        assert.strictEqual(passed, 1, 'k ' + round.k);
        assert.strictEqual(feedback(rootNode).textContent, '正確！');
        resolve();
      }, 450);
    });
  }
  return rounds.reduce(function (chain, round) {
    return chain.then(function () { return runRound(round); });
  }, Promise.resolve());
});

function finish() {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('all yifa-to-yue-example tests passed');
}

runQueue().then(finish, function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});

/**
 * The larrytesting copy stays off the live bank. The registered quizzes are
 * the ten Q32 form_familiarity items (form-familiarity-goku-v1 plus the nine
 * chunk 2–10 quizzes). The ten Q31 handwriting_shadowing JSON files stay on
 * disk and the runner stays, but they are not in the manifest, so a fresh
 * practice queue does not serve them. writing_shadowing, writing_to_sounding,
 * sounding_to_writing, input_method, and handwriting_shadowing stay on the
 * chunk schedule, with no shipped Q13, Q28, Q29, or Q30 quiz files.
 *   node test/empty-bank.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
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

const LIVE_KEYS = [
  'website-manager-progress-v2',
  'website-manager-timing-v1',
  'website-manager-sync-queue-v1',
  'website-manager-sync-meta-v1',
];

const GOKU_SHA256 = '488f6810572d8e743caa47787b9767f932a0f80bcbea5c56d804d9561442e241';

const FORM_IDS = [
  'form-familiarity-goku-v1',
  'form-familiarity-semai-v1',
  'form-familiarity-rojino-v1',
  'form-familiarity-okuni-v1',
  'form-familiarity-hissorito-v1',
  'form-familiarity-aru-v1',
  'form-familiarity-misede-v1',
  'form-familiarity-sukoshidemo-v1',
  'form-familiarity-kiwonukuto-v1',
  'form-familiarity-miotoshiteshimau-v1',
];

const NAME_CODES = {
  '極く': [0x6975, 0x304f],
  '狭い': [0x72ed, 0x3044],
  '路地の': [0x8def, 0x5730, 0x306e],
  '奥に': [0x5965, 0x306b],
  'ひっそりと': [0x3072, 0x3063, 0x305d, 0x308a, 0x3068],
  'ある': [0x3042, 0x308b],
  '店で': [0x5e97, 0x3067],
  '少しでも': [0x5c11, 0x3057, 0x3067, 0x3082],
  '気を抜くと': [0x6c17, 0x3092, 0x629c, 0x304f, 0x3068],
  '見落としてしまう': [0x898b, 0x843d, 0x3068, 0x3057, 0x3066, 0x3057, 0x307e, 0x3046],
};

const QUIZ_SHA256 = {
  'handwriting-roji-1-v1.json': 'd9911b12269adad045ff4b46324e50771a893c306c90d56e3aed843796a4d3ce',
  'handwriting-roji-2-v1.json': '3f20681706a830db0bed2f9461eba579478287c4e4473cb69f20e6cbde4d0047',
  'handwriting-roji-3-v1.json': '3494d30ac8ba1e2f700adfa92eb723e3a794f11c18fade694386e23fc9e7a68c',
  'handwriting-roji-4-v1.json': '60946b2ff183be1b1210b8ed46fcfec03a405bde83d6a6b7617de4802db8f5f2',
  'handwriting-roji-5-v1.json': '56888cbec76db6535c68001b6b5507de1ab5b501de31093919f3da8950ef07c6',
  'handwriting-roji-6-v1.json': 'dc8e22eb3ed7f3f571845fcee54ca568fe890701e0bb3d095172d26d4b679fb2',
  'handwriting-roji-7-v1.json': '8fdb5b3dd58d78892ad1b46fce79d412c898c917afd30055ea55b36f154b3ed5',
  'handwriting-roji-8-v1.json': '1493a01c9a2155291e6a0a8f3bf36ead6100a9c8ed8a60d897dd5f76c218066b',
  'handwriting-roji-9-v1.json': '3773115289d8f3ea59d753910e88923167eb52a8d3d106aa2027f798b1a879ae',
  'handwriting-roji-10-v1.json': 'b046a9a5b4f604e94e1a1b97b00596b101c8283710c4d4fe9f65bb73891783fc',
};

test('live catalog is the ten Q32 form_familiarity quizzes; Q31 files stay unregistered', function () {
  const groups = JSON.parse(read('data/groups.json'));
  const manifest = JSON.parse(read('data/manifest.json'));
  const sentence = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
  const names = ['極く', '狭い', '路地の', '奥に', 'ひっそりと', 'ある', '店で', '少しでも', '気を抜くと', '見落としてしまう'];
  assert.strictEqual(groups.groups.length, 1);
  const group = groups.groups[0];
  assert.strictEqual(group.slug, 'goku-semai-roji');
  assert.strictEqual(group.title, sentence);
  assert.strictEqual(group.sentence, sentence);
  assert.strictEqual(group.chunks.length, 10);
  group.chunks.forEach(function (chunk, i) {
    assert.strictEqual(chunk.id, i + 1);
    assert.strictEqual(chunk.text, names[i]);
    assert.strictEqual(chunk.already_introduced, true);
  });
  assert.strictEqual(manifest.quizzes.length, 10);
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.objective === 'handwriting_shadowing' ||
      String(q.quiz_id).indexOf('handwriting-roji-') === 0;
  }));
  names.forEach(function (name, i) {
    const fileName = 'handwriting-roji-' + (i + 1) + '-v1.json';
    const rel = 'data/quizzes/' + fileName;
    const raw = fs.readFileSync(path.join(root, rel));
    const sha = crypto.createHash('sha256').update(raw).digest('hex');
    assert.strictEqual(sha, QUIZ_SHA256[fileName], fileName);
    const quiz = JSON.parse(raw.toString('utf8'));
    assert.strictEqual(quiz.quiz_id, 'handwriting-roji-' + (i + 1) + '-v1');
    assert.strictEqual(quiz.objective, 'handwriting_shadowing');
    assert.strictEqual(quiz.chunk.id, i + 1);
    assert.strictEqual(quiz.chunk.text, name);
    assert.strictEqual(quiz.slides.length, 1);
    assert.strictEqual(quiz.slides[0].type, 'handwriting');
    assert.strictEqual(quiz.slides[0].instruction, '請抄寫。');
    assert.strictEqual(quiz.slides[0].target, name);
    assert.strictEqual(quiz.slides[0].handwriting_pad, true);
    assert.strictEqual(quiz.slides[0].self_check, false);
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'feedback'));
    assert.ok(!manifest.quizzes.some(function (q) {
      return q.quiz_id === quiz.quiz_id || q.file === rel;
    }));
  });
  const form = manifest.quizzes.filter(function (q) {
    return q.objective === 'form_familiarity';
  });
  assert.strictEqual(form.length, 10);
  assert.deepStrictEqual(form.map(function (q) { return q.quiz_id; }), FORM_IDS);
  const gokuRaw = fs.readFileSync(path.join(root, 'data/quizzes/form-familiarity-goku-v1.json'));
  assert.strictEqual(crypto.createHash('sha256').update(gokuRaw).digest('hex'), GOKU_SHA256);
  form.forEach(function (formMeta, i) {
    assert.strictEqual(formMeta.kind, 'chunk');
    assert.strictEqual(formMeta.level, 1);
    assert.strictEqual(formMeta.chunk_id, i + 1);
    assert.strictEqual(formMeta.sentence, sentence);
    assert.strictEqual(formMeta.objective, 'form_familiarity');
    assert.strictEqual(formMeta.file, 'data/quizzes/' + formMeta.quiz_id + '.json');
    const formQuiz = JSON.parse(read(formMeta.file));
    assert.strictEqual(formQuiz.quiz_id, formMeta.quiz_id);
    assert.strictEqual(formQuiz.objective, 'form_familiarity');
    assert.strictEqual(formQuiz.level, 1);
    assert.strictEqual(formQuiz.variant, 1);
    assert.strictEqual(formQuiz.sentence, sentence);
    assert.strictEqual(formQuiz.chunk.id, i + 1);
    assert.strictEqual(formQuiz.chunk.text, names[i]);
    assert.deepStrictEqual(
      Array.from(formQuiz.chunk.text).map(function (ch) { return ch.codePointAt(0); }),
      NAME_CODES[names[i]]
    );
    assert.ok(formQuiz.chunk.text.indexOf('狹') === -1);
    assert.ok(formQuiz.chunk.text.indexOf('奧') === -1);
    assert.ok(formQuiz.chunk.text.indexOf('氣') === -1);
    assert.ok(formQuiz.chunk.text.indexOf('拔') === -1);
    assert.ok(formQuiz.chunk.text !== '見落してしまう');
    assert.strictEqual(formQuiz.slides.length, 2);
    assert.strictEqual(formQuiz.slides[0].type, 'show_form');
    assert.strictEqual(formQuiz.slides[0].show_name, true);
    assert.strictEqual(formQuiz.slides[0].name, names[i]);
    assert.strictEqual(formQuiz.slides[0].instruction, '請記住呢個詞嘅寫法。');
    assert.strictEqual(formQuiz.slides[0].button_label, '記住咗');
    assert.ok(formQuiz.slides[0].button_label !== '記住哇');
    assert.strictEqual(formQuiz.slides[0].recording, false);
    assert.strictEqual(formQuiz.slides[0].self_check, false);
    const highlight = formQuiz.slides[1];
    assert.strictEqual(highlight.type, 'highlight');
    assert.strictEqual(highlight.show_name, false);
    assert.ok(!Object.prototype.hasOwnProperty.call(highlight, 'name'));
    assert.strictEqual(highlight.instruction, '請喺段文入面劃出剛才嗰個詞。');
    assert.strictEqual(highlight.instruction.indexOf('啲'), -1);
    assert.strictEqual(highlight.instruction.charCodeAt(highlight.instruction.indexOf('嗰')), 0x55f0);
    assert.strictEqual(highlight.recording, false);
    assert.strictEqual(highlight.self_check, false);
    assert.strictEqual(highlight.submit_button, false);
    assert.strictEqual(highlight.check_while_selecting, false);
    assert.strictEqual(highlight.answer.expected_text, names[i]);
    assert.strictEqual(highlight.answer.match, 'exact_string_equals_name');
    assert.strictEqual(highlight.answer.allow_partial_or_extra, false);
    assert.strictEqual(highlight.passages.length, 3);
    highlight.passages.forEach(function (passage) {
      assert.deepStrictEqual(Object.keys(passage), ['segment', 'text']);
      assert.strictEqual(passage.text.split(names[i]).length, 2);
    });
    const raw = read(formMeta.file);
    ['not_written_to_chunk_quiz_objectives', 'lexicon_url', 'source_page', 'source_url', 'q_number', '"pages"'].forEach(function (needle) {
      assert.ok(raw.indexOf(needle) === -1, formMeta.quiz_id + ' ' + needle);
    });
  });
  const quizFiles = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.endsWith('.json');
  });
  function byName(a, b) { return a.localeCompare(b, 'en', { numeric: true }); }
  assert.deepStrictEqual(quizFiles.slice().sort(byName), names.map(function (_, i) {
    return 'handwriting-roji-' + (i + 1) + '-v1.json';
  }).concat(FORM_IDS.map(function (id) { return id + '.json'; })).sort(byName));
  assert.ok(!fs.existsSync(path.join(root, 'data/fixtures')));
  assert.ok(!fs.existsSync(path.join(root, 'data/audio')));
  assert.ok(fs.existsSync(path.join(root, 'data/schedule.json')));
  assert.ok(!fs.existsSync(path.join(root, 'js/sync-config.js')));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.ok(schedule.chunk_schedule);
  assert.ok(schedule.passage_schedule);
  assert.ok(schedule.sentence_schedule);
  assert.deepStrictEqual(schedule.chunk_schedule.handwriting_shadowing, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.form_familiarity, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.writing_shadowing, ['T01', 'T02', 'T03', 'T2', 'T6', 'T11', 'T16']);
  assert.deepStrictEqual(schedule.chunk_schedule.writing_to_sounding, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_writing, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.input_method, ['T01']);
  assert.ok(!schedule.passage_schedule.handwriting_shadowing);
  assert.ok(!schedule.passage_schedule.form_familiarity);
  assert.ok(!schedule.passage_schedule.writing_shadowing);
  assert.ok(!schedule.passage_schedule.writing_to_sounding);
  assert.ok(!schedule.passage_schedule.sounding_to_writing);
  assert.ok(!schedule.passage_schedule.input_method);
  assert.ok(!schedule.sentence_schedule.handwriting_shadowing);
  assert.ok(!schedule.sentence_schedule.form_familiarity);
  assert.ok(!schedule.sentence_schedule.writing_shadowing);
  assert.ok(!schedule.sentence_schedule.writing_to_sounding);
  assert.ok(!schedule.sentence_schedule.sounding_to_writing);
  assert.ok(!schedule.sentence_schedule.input_method);
  const now = Date.parse('2026-12-05T12:00:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const admitted = Schedule.admittedChunkIds(group.chunks, function () { return fresh; }, now);
  assert.strictEqual(admitted.size, 10);
  manifest.quizzes.forEach(function (meta) {
    assert.deepStrictEqual(Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: admitted.has(meta.chunk_id),
      skipped: false,
    }), ['T01']);
  });
  const due = manifest.quizzes.filter(function (meta) {
    return Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: admitted.has(meta.chunk_id),
      skipped: false,
    }).length > 0;
  }).sort(function (a, b) {
    const ca = a.chunk_id == null ? 0 : a.chunk_id;
    const cb = b.chunk_id == null ? 0 : b.chunk_id;
    if (ca !== cb) return ca - cb;
    return (a.objective || '').localeCompare(b.objective || '') || a.quiz_id.localeCompare(b.quiz_id);
  });
  assert.deepStrictEqual(due.map(function (meta) { return meta.quiz_id; }), FORM_IDS);
  due.forEach(function (meta) {
    const quiz = JSON.parse(read(meta.file));
    quiz.slides.forEach(function (slide) {
      assert.ok(slide.type !== 'handwriting', meta.quiz_id);
      assert.ok(slide.handwriting_pad !== true, meta.quiz_id);
    });
  });
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf('manifest.quizzes') !== -1);
  assert.ok(groupJs.indexOf('fetch(item.meta.file)') !== -1);
  assert.ok(groupJs.indexOf('readdir') === -1);
  assert.ok(groupJs.indexOf('data/quizzes') === -1);
  const runner = read('js/quiz-runner.js');
  assert.ok(runner.indexOf("type === 'handwriting'") !== -1);
  assert.ok(runner.indexOf('handwriting-canvas') !== -1);
  const readme = read('README.md');
  assert.ok(readme.indexOf('handwriting_shadowing') !== -1);
  assert.ok(readme.indexOf('goku-semai-roji') !== -1);
  assert.ok(readme.indexOf('請抄寫。') !== -1);
  assert.ok(readme.indexOf('writing_shadowing') !== -1);
  assert.ok(readme.indexOf('writing_to_sounding') !== -1);
  assert.ok(readme.indexOf('sounding_to_writing') !== -1);
  assert.ok(readme.indexOf('input_method') !== -1);
  assert.ok(readme.indexOf('題庫係空') === -1);
  assert.ok(readme.indexOf('handwriting-roji-') !== -1);
  assert.ok(readme.indexOf('form-familiarity-goku-v1') !== -1);
  assert.ok(readme.indexOf('form-familiarity-semai-v1') !== -1);
  assert.ok(readme.indexOf('form-familiarity-miotoshiteshimau-v1') !== -1);
  assert.ok(readme.indexOf('form_familiarity') !== -1);
  assert.ok(readme.indexOf('10 題 Q32') !== -1);
  assert.ok(readme.indexOf('請喺段文入面劃出剛才嗰個詞。') !== -1);
  assert.ok(readme.indexOf('啲個詞') === -1);
  assert.ok(readme.indexOf('唔會出到手寫板') !== -1);
  assert.ok(readme.indexOf('未登記') !== -1);
  assert.ok(readme.indexOf('只得 1 題') === -1);
  assert.ok(readme.indexOf('只得 chunk「極く」') === -1);
  assert.ok(readme.indexOf('今次練習得呢一題') === -1);
  assert.ok(readme.indexOf('10 題手寫跟讀加 1 題') === -1);
  assert.ok(readme.indexOf('詞形熟悉會先出') === -1);
  assert.ok(readme.indexOf('試手寫') === -1);
  assert.ok(!/(^|[^a-z])writing-roji-/.test(readme));
  assert.ok(readme.indexOf('js/sync-config.js') !== -1);
});

test('pages load the blank example config and show the test banner', function () {
  assert.ok(!fs.existsSync(path.join(root, 'js/sync-config.js')));
  const example = read('js/sync-config.example.js');
  assert.ok(example.indexOf("supabaseUrl: ''") !== -1);
  assert.ok(example.indexOf("supabaseAnonKey: ''") !== -1);
  ['index.html', 'group.html', 'stats.html', 'export.html'].forEach(function (file) {
    const html = read(file);
    assert.ok(html.indexOf('test-site-banner') !== -1, file);
    assert.ok(html.indexOf('TEST / 測試') !== -1, file);
    assert.ok(html.indexOf('測試題庫') !== -1, file);
    assert.ok(html.indexOf('題庫係空嘅') === -1, file);
    assert.ok(html.indexOf('唔係正式練習站') !== -1, file);
    assert.ok(html.indexOf('js/sync-config.js') === -1, file);
  });
  assert.ok(read('index.html').indexOf('js/sync-config.example.js') !== -1);
  assert.ok(read('css/app.css').indexOf('.test-site-banner') !== -1);
});

test('localStorage keys use the -test suffix and do not keep the live names', function () {
  const files = [
    'js/progress.js',
    'js/timing.js',
    'js/sync.js',
    'js/sync-merge.js',
    'js/export-backup.js',
    'export.html',
  ];
  const blob = files.map(read).join('\n');
  LIVE_KEYS.forEach(function (key) {
    assert.ok(blob.indexOf(key + '-test') !== -1, key);
    const bare = blob.split(key + '-test').join('');
    assert.ok(bare.indexOf(key) === -1, key);
  });
  assert.strictEqual(require(path.join(root, 'js/progress.js')).KEY, 'website-manager-progress-v2-test');
  assert.strictEqual(require(path.join(root, 'js/sync-merge.js')).TIMING_KEY, 'website-manager-timing-v1-test');
  assert.strictEqual(require(path.join(root, 'js/sync-merge.js')).PROGRESS_KEY, 'website-manager-progress-v2-test');
});

test('site paths stay relative to /larrytesting/ and do not hardcode the live path', function () {
  ['index.html', 'group.html', 'stats.html', 'export.html', 'js/app.js', 'js/group.js', 'js/stats.js'].forEach(function (file) {
    const text = read(file);
    assert.ok(text.indexOf('/sentence-group/') === -1, file);
    assert.ok(text.indexOf('base href') === -1, file);
  });
  assert.ok(read('js/app.js').indexOf("fetch('data/groups.json')") !== -1);
  assert.ok(read('js/app.js').indexOf("a.href = 'group.html?slug='") !== -1);
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all empty-bank tests passed');

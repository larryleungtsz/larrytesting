/**
 * The larrytesting copy stays off the live bank. The only quizzes are the
 * Q13 writing_shadowing roji set (self_check false, no feedback). The
 * writing_to_sounding, sounding_to_writing, and input_method runners stay on
 * the schedule, with no shipped Q28, Q29, or Q30 quiz files. The bank is not
 * empty: 10 quizzes and the goku-semai-roji group.
 *   node test/empty-bank.test.js
 */
'use strict';

const assert = require('assert');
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

test('quiz bank is the 10 Q13 writing_shadowing quizzes and is not empty', function () {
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
  manifest.quizzes.forEach(function (q, i) {
    assert.strictEqual(q.quiz_id, 'writing-roji-' + (i + 1) + '-v2');
    assert.strictEqual(q.objective, 'writing_shadowing');
    assert.strictEqual(q.kind, 'chunk');
    assert.strictEqual(q.level, 1);
    assert.strictEqual(q.chunk_id, i + 1);
    assert.strictEqual(q.sentence, sentence);
    assert.strictEqual(q.file, 'data/quizzes/' + q.quiz_id + '.json');
    assert.ok(q.kind !== 'passage' && q.kind !== 'sentence');
    assert.ok(q.quiz_id.indexOf('input-method') === -1);
    assert.ok(q.quiz_id.indexOf('sounding-to-writing') === -1);
    assert.ok(q.quiz_id.indexOf('writing-to-sounding') === -1);
    const raw = read(q.file);
    assert.ok(raw.indexOf('"self_check": false') !== -1, q.quiz_id);
    assert.ok(raw.indexOf('"self_check": true') === -1, q.quiz_id);
    assert.ok(raw.indexOf('feedback') === -1, q.quiz_id);
    const quiz = JSON.parse(raw);
    assert.strictEqual(quiz.quiz_id, q.quiz_id);
    assert.strictEqual(quiz.objective, 'writing_shadowing');
    assert.strictEqual(quiz.chunk.id, i + 1);
    assert.strictEqual(quiz.chunk.text, names[i]);
    assert.strictEqual(quiz.slides.length, 1);
    assert.strictEqual(quiz.slides[0].type, 'writing');
    assert.strictEqual(quiz.slides[0].instruction, '請抄寫。');
    assert.strictEqual(quiz.slides[0].target, names[i]);
    assert.strictEqual(quiz.slides[0].self_check, false);
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz, 'feedback'));
    assert.ok(!Object.prototype.hasOwnProperty.call(quiz.slides[0], 'feedback'));
  });
  const quizFiles = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.endsWith('.json');
  });
  assert.deepStrictEqual(quizFiles.slice().sort(function (a, b) {
    return a.localeCompare(b, 'en', { numeric: true });
  }), names.map(function (_, i) {
    return 'writing-roji-' + (i + 1) + '-v2.json';
  }));
  quizFiles.forEach(function (name) {
    assert.ok(name.indexOf('writing-roji-') === 0, name);
    assert.ok(name.indexOf('input-method') === -1, name);
    assert.ok(name.indexOf('sounding-to-writing') === -1, name);
    assert.ok(name.indexOf('writing-to-sounding') === -1, name);
  });
  assert.ok(!fs.existsSync(path.join(root, 'data/fixtures')));
  assert.ok(!fs.existsSync(path.join(root, 'data/audio')));
  assert.ok(fs.existsSync(path.join(root, 'data/schedule.json')));
  assert.ok(!fs.existsSync(path.join(root, 'js/sync-config.js')));
  const schedule = JSON.parse(read('data/schedule.json'));
  assert.ok(schedule.chunk_schedule);
  assert.ok(schedule.passage_schedule);
  assert.ok(schedule.sentence_schedule);
  assert.deepStrictEqual(schedule.chunk_schedule.writing_shadowing, ['T01', 'T02', 'T03', 'T2', 'T6', 'T11', 'T16']);
  assert.deepStrictEqual(schedule.chunk_schedule.writing_to_sounding, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_writing, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.input_method, ['T01']);
  assert.ok(!schedule.passage_schedule.writing_shadowing);
  assert.ok(!schedule.passage_schedule.writing_to_sounding);
  assert.ok(!schedule.passage_schedule.sounding_to_writing);
  assert.ok(!schedule.passage_schedule.input_method);
  assert.ok(!schedule.sentence_schedule.writing_shadowing);
  assert.ok(!schedule.sentence_schedule.writing_to_sounding);
  assert.ok(!schedule.sentence_schedule.sounding_to_writing);
  assert.ok(!schedule.sentence_schedule.input_method);
  const now = Date.parse('2026-12-04T12:00:00+08:00');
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
  const readme = read('README.md');
  assert.ok(readme.indexOf('writing_shadowing') !== -1);
  assert.ok(readme.indexOf('10 題 Q13 `writing_shadowing`') !== -1);
  assert.ok(readme.indexOf('self_check') !== -1);
  assert.ok(readme.indexOf('10 題 `writing_to_sounding`') === -1);
  assert.ok(readme.indexOf('10 題 `sounding_to_writing`') === -1);
  assert.ok(readme.indexOf('題庫係空') === -1);
  assert.ok(readme.indexOf('group.html?slug=goku-semai-roji') !== -1);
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
    assert.ok(html.indexOf('唔係正式練習站') !== -1, file);
    assert.ok(html.indexOf('題庫係空嘅') === -1, file);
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

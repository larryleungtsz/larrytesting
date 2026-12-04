/**
 * The larrytesting copy is the practice-site shell with an empty bank.
 * writing_shadowing, writing_to_sounding, sounding_to_writing, and
 * input_method stay on the chunk schedule, with no shipped Q13, Q28, Q29,
 * or Q30 quiz files.
 *   node test/empty-bank.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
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

test('groups, manifest, and quiz files are empty', function () {
  const groups = JSON.parse(read('data/groups.json'));
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.deepStrictEqual(groups.groups, []);
  assert.deepStrictEqual(manifest.quizzes, []);
  const quizFiles = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.endsWith('.json');
  });
  assert.deepStrictEqual(quizFiles, []);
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
  const readme = read('README.md');
  assert.ok(readme.indexOf('題庫係空') !== -1);
  assert.ok(readme.indexOf('writing_shadowing') !== -1);
  assert.ok(readme.indexOf('writing_to_sounding') !== -1);
  assert.ok(readme.indexOf('sounding_to_writing') !== -1);
  assert.ok(readme.indexOf('input_method') !== -1);
  assert.ok(readme.indexOf('10 題') === -1);
  assert.ok(readme.indexOf('goku-semai-roji') === -1);
  assert.ok(readme.indexOf('writing-roji-') === -1);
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
    assert.ok(html.indexOf('題庫係空嘅') !== -1, file);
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

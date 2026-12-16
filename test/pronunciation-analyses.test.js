/**
 * Stats pronunciation analyses are a site file, not a practice session.
 *   node test/pronunciation-analyses.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const PA = require(path.join(root, 'js/pronunciation-analyses.js'));

const COMMENT =
  '聽感上估計大致讀到慢版嘅「ご……く」，前高後低嘅音高走勢同兩個元音方向都貼近示範音。放慢跟讀本身唔當讀錯。主要差距係收音偏悶、雜音幾大，子音唔夠清楚：「ご」開頭可以實淨啲；尾音「く」讀得偏重偏濁，聽感上有啲似「ぐ」。對照示範音，可以將 /k/ 嘅爆破讀得乾脆啲、尾音收得輕啲。';
const QUESTION = 'shadow-025-roji-1-v1 (Q4, word_shadowing_025)';
const TIMES = [
  '2026-12-16 16:03:21 HKT',
  '2026-12-16 16:25:50 HKT',
  '2026-12-16 16:26:43 HKT',
];
const Q7_TIME = '2026-12-17 01:09:35 HKT';
const Q7_QUESTION = 'shadow-05-roji-1-v1 (Q7, tone_shadowing_05)';
const Q7_COMMENT =
  '「極く」嘅音高走勢掌握得準確，整體做到頭高型嘅前高後低對比：第一拍處於高位並帶輕微上揚，與示範音嘅高拍走向相符；第二拍明顯落低並向下收尾，雖然示範音尾拍本身無聲化而學習者尾拍拉落得稍長，但純以聲調走勢而言與示範一致。';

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

test('the site file lists the three Q4 results by received time, then the Q7 result', function () {
  const data = JSON.parse(read('data/pronunciation-analyses.json'));
  assert.deepStrictEqual(Object.keys(data), ['entries']);
  assert.strictEqual(data.entries.length, 4);
  data.entries.slice(0, 3).forEach(function (entry, index) {
    assert.deepStrictEqual(Object.keys(entry), PA.FIELDS);
    assert.strictEqual(entry.time, TIMES[index]);
    assert.strictEqual(entry.target_word, '極く');
    assert.strictEqual(entry.question, QUESTION);
  });
  assert.strictEqual(data.entries[0].comment, PA.UNANALYZED);
  assert.strictEqual(data.entries[1].comment, PA.UNANALYZED);
  assert.strictEqual(data.entries[2].comment, COMMENT);
  assert.notStrictEqual(data.entries[2].comment, PA.UNANALYZED);
  const q7 = data.entries[3];
  assert.deepStrictEqual(Object.keys(q7), PA.FIELDS);
  assert.strictEqual(q7.time, Q7_TIME);
  assert.strictEqual(q7.target_word, '極く');
  assert.strictEqual(q7.question, Q7_QUESTION);
  assert.strictEqual(q7.comment, Q7_COMMENT);
  assert.strictEqual(PA.timeMs(TIMES[2]) < PA.timeMs(Q7_TIME), true);
  assert.deepStrictEqual(
    PA.sortedEntries(data.entries).map(function (entry) {
      return entry.time;
    }),
    TIMES.concat([Q7_TIME])
  );
  const blob = JSON.stringify(data);
  ['session', 'recording', 'audio', 'localStorage', 'supabase', 'user', 'email'].forEach(function (word) {
    assert.strictEqual(blob.toLowerCase().indexOf(word), -1, word);
  });
});

test('entries sort by time, earliest first, without rewriting the comment', function () {
  const shuffled = [
    { time: TIMES[2], target_word: '極く', question: QUESTION, comment: COMMENT },
    { time: TIMES[0], target_word: '極く', question: QUESTION, comment: PA.UNANALYZED },
    { time: TIMES[1], target_word: '極く', question: QUESTION, comment: PA.UNANALYZED },
  ];
  const sorted = PA.sortedEntries(shuffled);
  assert.deepStrictEqual(
    sorted.map(function (entry) {
      return entry.time;
    }),
    TIMES
  );
  assert.strictEqual(PA.present(sorted[0]).comment, PA.UNANALYZED);
  assert.strictEqual(PA.present(sorted[2]).comment, COMMENT);
  assert.strictEqual(PA.present(sorted[2]).targetWord, '極く');
  assert.strictEqual(PA.timeMs(TIMES[0]) < PA.timeMs(TIMES[1]), true);
  assert.strictEqual(PA.timeMs(TIMES[1]) < PA.timeMs(TIMES[2]), true);
  const tied = PA.sortedEntries([
    { time: TIMES[0], comment: 'a' },
    { time: TIMES[0], comment: 'b' },
  ]);
  assert.deepStrictEqual(
    tied.map(function (entry) {
      return entry.comment;
    }),
    ['a', 'b']
  );
});

test('stats reads the site file and does not store analyses in localStorage or sync', function () {
  const html = read('stats.html');
  const stats = read('js/stats.js');
  const lib = read('js/pronunciation-analyses.js');
  assert.ok(html.indexOf('id="pronunciation-analyses"') !== -1);
  assert.ok(html.indexOf('讀音分析') !== -1);
  assert.ok(html.indexOf('css/app.css?v=20261216q7step') !== -1);
  assert.ok(html.indexOf('js/sync.js?v=20261209q34relay') !== -1);
  assert.ok(html.indexOf('js/sync-config.js') === -1);
  assert.ok(html.indexOf('js/pronunciation-analyses.js?v=20261216pron') !== -1);
  assert.ok(html.indexOf('css/pronunciation-analyses.css?v=20261216pron') !== -1);
  assert.ok(html.indexOf('js/stats.js?v=20261217q7pron') !== -1);
  assert.ok(html.indexOf('js/stats.js?v=20261216pron') === -1);
  assert.ok(stats.indexOf("fetch('data/pronunciation-analyses.json?v=20261217q7pron')") !== -1);
  assert.ok(stats.indexOf('20261216pron') === -1);
  assert.ok(stats.indexOf('entry.comment') !== -1);
  assert.ok(stats.indexOf('localStorage') === -1);
  assert.ok(lib.indexOf('localStorage') === -1);
  assert.ok(stats.indexOf('Sync.') === -1 || stats.indexOf('Sync.ready') !== -1);
  assert.ok(lib.indexOf('Sync') === -1);
  assert.ok(stats.indexOf('sessionId') === -1);
  assert.ok(stats.indexOf('pronunciation-entry') !== -1);
  assert.ok(html.indexOf('/sentence-group/') === -1);
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all pronunciation-analyses tests passed');

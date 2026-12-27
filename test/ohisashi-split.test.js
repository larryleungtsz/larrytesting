/**
 * Split 「お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで」
 * into two sentence cards without rewriting quiz packs or resetting progress.
 *   node test/ohisashi-split.test.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const Schedule = require(path.join(root, 'js/schedule.js'));
const UnlockedRun = require(path.join(root, 'js/unlocked-run.js'));

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function loadJson(rel) {
  return JSON.parse(read(rel));
}

function manifestPath(url) {
  return String(url || '').split('?')[0];
}

function loadManifestsBySlug() {
  const out = {};
  Object.keys(UnlockedRun.MANIFEST_URLS).forEach(function (slug) {
    out[slug] = {};
    const byChunk = UnlockedRun.MANIFEST_URLS[slug];
    Object.keys(byChunk).forEach(function (chunkId) {
      out[slug][chunkId | 0] = loadJson(manifestPath(byChunk[chunkId]));
    });
  });
  return out;
}

const OLD_SLUG = 'ohisashiburidesune-batsudasan-moshikashite-sochiramo-tareisanno-osasoide';
const NEW_SLUG = 'moshikashite-sochiramo-tareisanno-osasoide';
const PACKED = 'お久しぶりですね 場津田さん もしかして そちらも 多礼賀さんの お誘いで';

const groups = loadJson('data/groups.json').groups;
const bySlug = {};
groups.forEach(function (group) { bySlug[group.slug] = group; });
const manifestsBySlug = loadManifestsBySlug();

assert.strictEqual(bySlug[OLD_SLUG].title, 'お久しぶりですね 場津田さん');
assert.strictEqual(bySlug[OLD_SLUG].sentence, 'お久しぶりですね 場津田さん');
assert.strictEqual(bySlug[OLD_SLUG].legacySentence, PACKED);
assert.deepStrictEqual(
  bySlug[OLD_SLUG].chunks.map(function (chunk) { return chunk.id + ':' + chunk.text; }),
  ['1:お久しぶりですね', '2:場津田さん']
);
assert.strictEqual(bySlug[NEW_SLUG].title, 'もしかして そちらも 多礼賀さんの お誘いで');
assert.strictEqual(bySlug[NEW_SLUG].sentence, 'もしかして そちらも 多礼賀さんの お誘いで');
assert.strictEqual(bySlug[NEW_SLUG].legacySentence, PACKED);
assert.deepStrictEqual(
  bySlug[NEW_SLUG].chunks.map(function (chunk) { return chunk.id + ':' + chunk.text; }),
  ['3:もしかして', '4:そちらも', '5:多礼賀さんの', '6:お誘いで']
);

const korewaIndex = groups.findIndex(function (group) { return group.slug === 'korewa-futabashojino-noharasan-janaidesuka'; });
assert.strictEqual(groups[korewaIndex + 1].slug, OLD_SLUG);
assert.strictEqual(groups[korewaIndex + 2].slug, NEW_SLUG);
assert.strictEqual(groups[korewaIndex + 3].slug, 'masaka-raibaruno-made-yobareteitanante');

[
  [OLD_SLUG, 1, 'ohisashiburidesune'],
  [OLD_SLUG, 2, 'batsudasan'],
  [NEW_SLUG, 3, 'moshikashite'],
  [NEW_SLUG, 4, 'sochiramo'],
  [NEW_SLUG, 5, 'tareisanno'],
  [NEW_SLUG, 6, 'osasoide'],
].forEach(function (row) {
  const group = bySlug[row[0]];
  const quizzes = UnlockedRun.quizzesForChunk(group, manifestsBySlug[row[0]], row[1]);
  assert.strictEqual(quizzes.length, 61, row[2] + ' quizzes still load');
  assert.ok(quizzes.every(function (quiz) {
    return quiz.chunk_id === row[1] && quiz.sentence === PACKED;
  }), row[2]);
  assert.ok(Schedule.quizMatchesGroupSentence(quizzes[0], group), row[2] + ' matches split group');
});

assert.deepStrictEqual(
  UnlockedRun.practiceChunkIds(bySlug[OLD_SLUG], manifestsBySlug[OLD_SLUG]),
  [1, 2]
);
assert.deepStrictEqual(
  UnlockedRun.practiceChunkIds(bySlug[NEW_SLUG], manifestsBySlug[NEW_SLUG]),
  [3, 4, 5, 6]
);

assert.ok(read('data/schedule.json').length > 0);
assert.ok(!/"sentence": "お久しぶりですね 場津田さん"/.test(read('data/manifest-ohisashiburidesune.json')));
assert.ok(read('data/manifest-moshikashite.json').indexOf(PACKED) !== -1);

const store = {};
global.localStorage = {
  getItem: function (key) { return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null; },
  setItem: function (key, value) { store[key] = String(value); },
  removeItem: function (key) { delete store[key]; },
};

const Progress = require(path.join(root, 'js/progress.js'));
const t1FinishedAt = '2026-12-27T00:00:00.000Z';
store[Progress.KEY] = JSON.stringify({
  quizzes: {},
  chunks: {},
  passages: {},
  sentences: {},
  sentenceUnits: {},
  practiceSlots: {
    [OLD_SLUG + ':schedule-v2:1']: {
      completedSequences: [1, 2],
      t1FinishedAt: t1FinishedAt,
    },
    [OLD_SLUG + ':schedule-v2:2']: {
      completedSequences: [1, 2],
      t1FinishedAt: t1FinishedAt,
    },
    [OLD_SLUG + ':schedule-v2:3']: {
      completedSequences: [1, 2, 3],
      t1FinishedAt: t1FinishedAt,
    },
    [OLD_SLUG + ':schedule-v2:4']: {
      completedSequences: [1],
      t1FinishedAt: null,
    },
    [OLD_SLUG + ':schedule-v2:5']: {
      completedSequences: [1, 2],
      t1FinishedAt: t1FinishedAt,
    },
    [OLD_SLUG + ':schedule-v2:6']: {
      completedSequences: [1, 2],
      t1FinishedAt: t1FinishedAt,
    },
  },
});

assert.deepStrictEqual(Progress.getPracticeSlot(OLD_SLUG, 1).completedSequences, [1, 2]);
assert.strictEqual(Progress.getPracticeSlot(OLD_SLUG, 1).t1FinishedAt, t1FinishedAt);
assert.deepStrictEqual(Progress.getPracticeSlot(OLD_SLUG, 2).completedSequences, [1, 2]);
assert.deepStrictEqual(Progress.getPracticeSlot(NEW_SLUG, 3).completedSequences, [1, 2, 3]);
assert.strictEqual(Progress.getPracticeSlot(NEW_SLUG, 3).t1FinishedAt, t1FinishedAt);
assert.deepStrictEqual(Progress.getPracticeSlot(NEW_SLUG, 4).completedSequences, [1]);
assert.deepStrictEqual(Progress.getPracticeSlot(NEW_SLUG, 5).completedSequences, [1, 2]);
assert.strictEqual(Progress.getPracticeSlot(NEW_SLUG, 6).t1FinishedAt, t1FinishedAt);

Progress.markPracticeSequenceStep(NEW_SLUG, 4, 'T1', [1, 2, 3, 4], '2026-12-27T02:00:00.000Z', 3);
const afterWrite = JSON.parse(store[Progress.KEY]);
assert.deepStrictEqual(
  afterWrite.practiceSlots[OLD_SLUG + ':schedule-v2:3'].completedSequences,
  [1, 2, 3],
  'old もしかして key stays in place'
);
assert.ok(afterWrite.practiceSlots[NEW_SLUG + ':schedule-v2:3']);
assert.deepStrictEqual(Progress.getPracticeSlot(NEW_SLUG, 3).completedSequences, [1, 2, 3, 4]);
assert.strictEqual(Progress.getPracticeSlot(NEW_SLUG, 3).t1FinishedAt, t1FinishedAt);

const homepage = read('index.html');
assert.ok(homepage.indexOf('お久しぶりですね 場津田さん開始只得お久しぶりですね') !== -1);
assert.ok(homepage.indexOf('もしかして そちらも 多礼賀さんの お誘いで開始只得もしかして') !== -1);
assert.ok(homepage.indexOf(PACKED + '開始只得お久しぶりですね') === -1);

console.log('ohisashi split tests passed');

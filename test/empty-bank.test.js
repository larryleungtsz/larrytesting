/**
 * The larrytesting copy stays off the live bank. Q31 handwriting_shadowing,
 * Q32 form_familiarity, Q34 yifa_to_spoken_target, Q36
 * yifa_to_yue_example, Q37 yifa_to_mixed_sentence_pick, and Q37
 * mixed_sentence_to_yifa_classification stay on disk and out of the
 * manifest. The practice queue serves pronunciation-contrast-aru-v1 for ある.
 * The ten Q42 sounding_to_sounding_mnemonic JSON files stay on disk and out of the
 * manifest. The ten Q41 sounding_to_meaning JSON files stay on disk and out of the
 * manifest. The ten Q40 mixed_stem_to_chunk_meaning JSON files stay on disk and out of the
 * manifest. The ten Q39
 * cloze_speak_chunk JSON files stay on disk and out of the manifest. The five
 * earlier pronunciation_contrast drafts stay on disk and out of the manifest.
 * The Q34 JSON (yifa-to-spoken-target-goku-v1), the ten Q32 form_familiarity
 * JSON files (form-familiarity-goku-v1 through
 * form-familiarity-miotoshiteshimau-v1), and the ten Q31 handwriting_shadowing
 * JSON files stay on disk. None of those objectives is in the manifest, so a
 * fresh practice queue does not serve them. writing_shadowing,
 * writing_to_sounding, sounding_to_writing, input_method,
 * handwriting_shadowing, form_familiarity, and yifa_to_spoken_target stay on
 * the chunk schedule, with no shipped Q13, Q28, Q29, or Q30 quiz files.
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

const FORM_PASSAGE_SHA256 = {
  'form-familiarity-goku-v1': [
    'c2ea0d114494c3a4a9fb989e2656c8badf608507f5e4c376201fc91e6b2bf395',
    'e79a693922e65fd59065537c62e671532e21df471b0972c572ab4bbd52c20b27',
    '53104e9d5b11418cd5ced9caef9e7af5e9a92a3e6434097266ef6526f6a04f30',
  ],
  'form-familiarity-semai-v1': [
    '3a6d354199fc86cf597907944c25ba731ffcb7abeeed5ae602bdaa0c65323979',
    'd2d776ce0274e8eb0d6339e5925ab546b1cbe9ff45f3fd93409aea9c683d38bc',
    '9093aeac33180d436cd2c30a46ae0214f03feda773c1de38bc9634654acaa916',
  ],
  'form-familiarity-rojino-v1': [
    'bee02415d85d80891aa789b7fbae5c2c18f62ff8bae61060feb4f0428b73cb77',
    '5ba6d2f218c447261fffef5c5b0e71d2bc0d598bc68305103edb2333d0d3ca2b',
    '28a46c2dfc9da1fb91924ea10c7d951575b33e652e5b3296f23af126173d128f',
  ],
  'form-familiarity-okuni-v1': [
    '5dfb36f760e977c7eda07ce5f8044b50bf059d71a065e47ec6910a1af1fb123d',
    '1320a77af4dc882670fe6151cf737f05021d73de484dc907a37d4c645ea66b7c',
    '69d04cad9823944c70b2f24982b7f46bc0643e6eb3a2f63a8776cd8a5e118c20',
  ],
  'form-familiarity-hissorito-v1': [
    'f74d296b844b156db89e4a37d2494e69cd13a54d1c1e27062b2f1d8d59235e76',
    '7c02e14304364319d6a8d2b212147f4eefa8a56a6dce5784ad039b42e445e3dd',
    'fd75a4655051a94a1330b5891a85bad56498aeb625a87d092d79711270361ba9',
  ],
  'form-familiarity-aru-v1': [
    'fe75978b43a36deb902edd45254a2c42389cde9696444c95cd2476c06bc6ba12',
    '827152f88d016e8666f13906566799dc0403b8381417aac5c1c4761406a85cc9',
    'e045eff8e0cd765cdabcca5f4e129b906443a2e3f7435f4af3071bf8c60a9600',
  ],
  'form-familiarity-misede-v1': [
    'adfe48ed379c2162f50f5b0b08feb8813861c868c5645ee63e93ac52ab8d9c07',
    '668971fb3928678b9d0ca819b915f6641f41f020dfcfb999b100ad57842fdd4d',
    'd58112c98b83a6e50e4b023f77221c6d0350baedb611aa8888fe26ec60c0c699',
  ],
  'form-familiarity-sukoshidemo-v1': [
    'f8630e8e8b0904c30ca6e94fe268ebc5e06401d7a181eea189ceff7abe2e7c91',
    'c40a9f80d901dcbfaddfad990ea52b0ad72e9a1d949d5512da7d75d1174aae80',
    'da3f633dc2062121d038b26617e8962a8209d7200164b0728c87dc9cf29104c0',
  ],
  'form-familiarity-kiwonukuto-v1': [
    '6cced2ab1692826175e75d8ada18ebcf73bf6c0d3e14ccfb6562800ca907d73d',
    '7708f63b515f8309fb56a95fb8a935f7dd085edb0ed0f7fad36713bf92d0bf35',
    '5c597537d35ad38141e17d6fa18f697c7289272113a3221774be3941122031b1',
  ],
  'form-familiarity-miotoshiteshimau-v1': [
    '0a35a1c6eaba6654e91a4c24c567a2d32dc48d0763f86fabcfb61341a4482376',
    'bee21b78deb622919cbdcd5a0ef927731b3b5bc74cc2177a896a56f07b1e2979',
    'f028306a6e772c45ef5c144ada55f1851005d82c8ef64e8162e8a0195165b3e7',
  ],
};

test('live catalog has no form_familiarity or handwriting_shadowing; both quiz files stay on disk', function () {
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
  assert.strictEqual(manifest.quizzes.length, 76);
  const live = manifest.quizzes.filter(function (q) {
    return q.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1';
  })[0];
  assert.strictEqual(live.objective, 'passage_yifa_to_yue_example');
  assert.strictEqual(live.kind, 'chunk');
  assert.strictEqual(live.level, 1);
  assert.strictEqual(live.variant, 1);
  assert.strictEqual(live.chunk_id, 1);
  assert.strictEqual(live.sentence, sentence);
  assert.strictEqual(live.file, 'data/quizzes/q59-goku-passage-yifa-to-yue-example-v1.json');
  assert.ok(manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q51-goku-yifa-to-meaning-object-link-v1' &&
      q.objective === 'yifa_to_meaning_object_link';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) { return q.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  [
    'q37-goku-mixed-pick-v2',
    'q37-semai-mixed-pick-v2',
    'q37-rojino-mixed-pick-v2',
    'q37-okuni-mixed-pick-v2',
    'q37-hissorito-mixed-pick-v2',
    'q37-aru-mixed-pick-v2',
    'q37-misede-mixed-pick-v2',
    'q37-sukoshidemo-mixed-pick-v2',
    'q37-kiwonukuto-mixed-pick-v2',
    'q37-miotoshiteshimau-mixed-pick-v2',
  ].forEach(function (id) {
    const rel = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), id);
    const pickQuiz = JSON.parse(read(rel));
    assert.strictEqual(pickQuiz.quiz_id, id);
    assert.strictEqual(pickQuiz.objective, 'yifa_to_mixed_sentence_pick');
    assert.ok(!manifest.quizzes.some(function (q) {
      return q.quiz_id === id || q.file === rel || q.objective === 'yifa_to_mixed_sentence_pick';
    }), id);
  });
  const q36Ids = [
    'yifa-to-yue-example-goku-v1',
    'yifa-to-yue-example-semai-v1',
    'yifa-to-yue-example-rojino-v1',
    'yifa-to-yue-example-okuni-v1',
    'yifa-to-yue-example-hissorito-v1',
    'yifa-to-yue-example-aru-v1',
    'yifa-to-yue-example-misede-v1',
    'yifa-to-yue-example-sukoshidemo-v1',
    'yifa-to-yue-example-kiwonukuto-v1',
    'yifa-to-yue-example-miotoshiteshimau-v1',
  ];
  q36Ids.forEach(function (id) {
    const rel = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), id);
    const yueQuiz = JSON.parse(read(rel));
    assert.strictEqual(yueQuiz.quiz_id, id);
    assert.strictEqual(yueQuiz.objective, 'yifa_to_yue_example');
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1' || id === 'yifa-to-yue-example-goku-v1') {
      assert.ok(manifest.quizzes.some(function (q) {
        return q.quiz_id === id && q.file === rel;
      }), id);
      return;
    }
    if (['pronunciation-contrast-goku-v1','q39-cloze-speak-chunk-goku-v1','q44-hear-tap-goku-v1','yifa-to-yue-example-goku-v1'].indexOf(id) === -1) {
      assert.ok(!manifest.quizzes.some(function (q) {
        return q.quiz_id === id || q.file === rel;
      }), id);
    }
  });
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q58-goku-passage-yifa-to-scene-v1.json')));
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.quiz_id === 'q58-goku-passage-yifa-to-scene-v1' ||
      q.objective === 'passage_yifa_to_scene';
  }));
  const q37Ids = [
    'q37-goku-mixed-classify-v1',
    'q37-semai-mixed-classify-v1',
    'q37-rojino-mixed-classify-v1',
    'q37-okuni-mixed-classify-v1',
    'q37-hissorito-mixed-classify-v1',
    'q37-aru-mixed-classify-v1',
    'q37-misede-mixed-classify-v1',
    'q37-sukoshidemo-mixed-classify-v1',
    'q37-kiwonukuto-mixed-classify-v1',
    'q37-miotoshiteshimau-mixed-classify-v1',
  ];
  q37Ids.forEach(function (id) {
    const rel = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), id);
    const mixedQuiz = JSON.parse(read(rel));
    assert.strictEqual(mixedQuiz.quiz_id, id);
    assert.strictEqual(mixedQuiz.objective, 'mixed_sentence_to_yifa_classification');
    assert.ok(!manifest.quizzes.some(function (q) {
      return q.quiz_id === id || q.file === rel || q.objective === 'mixed_sentence_to_yifa_classification';
    }), id);
  });
  const q33Ids = [
    'pronunciation-contrast-goku-v1',
    'pronunciation-contrast-semai-v1',
    'pronunciation-contrast-rojino-v1',
    'pronunciation-contrast-okuni-v1',
    'pronunciation-contrast-kiwonukuto-v1',
  ];
  q33Ids.forEach(function (id) {
    const rel = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), id);
    const contrastQuiz = JSON.parse(read(rel));
    assert.strictEqual(contrastQuiz.quiz_id, id);
    assert.strictEqual(contrastQuiz.objective, 'pronunciation_contrast');
    if (['pronunciation-contrast-goku-v1','q39-cloze-speak-chunk-goku-v1','q44-hear-tap-goku-v1','yifa-to-yue-example-goku-v1'].indexOf(id) === -1) {
      assert.ok(!manifest.quizzes.some(function (q) {
        return q.quiz_id === id || q.file === rel;
      }), id);
    }
  });
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.objective === 'name_to_spoken_target' ||
      String(q.quiz_id).indexOf('name-to-spoken-target-') === 0;
  }));
  const yifaRel = 'data/quizzes/yifa-to-spoken-target-goku-v1.json';
  assert.ok(fs.existsSync(path.join(root, yifaRel)));
  const yifaQuiz = JSON.parse(read(yifaRel));
  assert.strictEqual(yifaQuiz.quiz_id, 'yifa-to-spoken-target-goku-v1');
  assert.strictEqual(yifaQuiz.objective, 'yifa_to_spoken_target');
  assert.strictEqual(yifaQuiz.q_number, 'Q34');
  assert.strictEqual(yifaQuiz.chunk.id, 1);
  assert.strictEqual(manifest.quizzes.filter(function (q) {
    return q.objective === 'pronunciation_contrast';
  }).length, 3);
  assert.strictEqual(manifest.quizzes.filter(function (q) {
    return q.objective === 'sounding_mnemonic_to_spoken_japanese';
  }).length, 4);
  assert.strictEqual(manifest.quizzes.filter(function (q) {
    return q.objective === 'passage_yifa_to_yue_example';
  }).length, 4);
  assert.strictEqual(manifest.quizzes.filter(function (q) {
    return q.objective === 'form_familiarity' ||
      q.objective === 'name_to_spoken_target' ||
      q.objective === 'mixed_sentence_to_yifa_classification';
  }).length, 0);
  assert.strictEqual(manifest.quizzes.filter(function (q) {
    return q.objective === 'yifa_to_spoken_target';
  }).length, 4);
  assert.ok(!manifest.quizzes.some(function (q) {
    return q.objective === 'handwriting_shadowing' ||
      q.objective === 'form_familiarity' ||
      q.objective === 'name_to_spoken_target' ||
      q.objective === 'mixed_sentence_to_yifa_classification' ||
      String(q.quiz_id).indexOf('handwriting-roji-') === 0 ||
      String(q.quiz_id).indexOf('form-familiarity-') === 0 ||
      String(q.quiz_id).indexOf('name-to-spoken-target-') === 0;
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
  FORM_IDS.forEach(function (id, i) {
    const rel = 'data/quizzes/' + id + '.json';
    assert.ok(fs.existsSync(path.join(root, rel)), id);
    assert.ok(!manifest.quizzes.some(function (q) {
      return q.quiz_id === id || q.file === rel || q.objective === 'form_familiarity';
    }), id);
    const formQuiz = JSON.parse(read(rel));
    assert.strictEqual(formQuiz.quiz_id, id);
    assert.strictEqual(formQuiz.objective, 'form_familiarity');
    assert.strictEqual(formQuiz.level, 1);
    assert.strictEqual(formQuiz.variant, 1);
    assert.strictEqual(formQuiz.sentence, sentence);
    assert.strictEqual(formQuiz.chunk.id, i + 1);
    assert.strictEqual(formQuiz.chunk.text, names[i]);
    assert.strictEqual(formQuiz.slides.length, 2);
    assert.strictEqual(formQuiz.slides[0].type, 'show_form');
    assert.strictEqual(formQuiz.slides[0].show_name, true);
    assert.strictEqual(formQuiz.slides[0].name, names[i]);
    assert.strictEqual(formQuiz.slides[0].recording, false);
    assert.strictEqual(formQuiz.slides[0].self_check, false);
    assert.deepStrictEqual([
      formQuiz.slides[0].button_label.charCodeAt(0),
      formQuiz.slides[0].button_label.charCodeAt(1),
      formQuiz.slides[0].button_label.charCodeAt(2),
      formQuiz.slides[0].button_label.length,
    ], [0x8a18, 0x4f4f, 0x5497, 3]);
    assert.strictEqual(formQuiz.slides[1].type, 'highlight');
    assert.strictEqual(formQuiz.slides[1].show_name, false);
    assert.strictEqual(formQuiz.slides[1].answer.expected_text, names[i]);
    assert.strictEqual(formQuiz.slides[1].answer.match, 'exact_string_equals_name');
    assert.strictEqual(formQuiz.slides[1].passages.length, 3);
    formQuiz.slides[1].passages.forEach(function (passage, p) {
      const hash = crypto.createHash('sha256').update(Buffer.from(passage.text, 'utf8')).digest('hex');
      assert.strictEqual(hash, FORM_PASSAGE_SHA256[FORM_IDS[i]][p], FORM_IDS[i] + ' passage ' + (p + 1));
      assert.strictEqual(passage.text.split(names[i]).length, 2);
      assert.deepStrictEqual(Object.keys(passage), ['segment', 'text']);
    });
    const rawQuiz = read(rel);
    ['"status"', '"q_number"', '"lexicon_url"', '"pages"', '"prompt"', '"source_page"', '"source_url"', '"origin"'].forEach(function (key) {
      assert.strictEqual(rawQuiz.indexOf(key), -1, rel + ' ' + key);
    });
  });
  const quizFiles = fs.readdirSync(path.join(root, 'data/quizzes')).filter(function (name) {
    return name.endsWith('.json');
  });
  function byName(a, b) { return a.localeCompare(b, 'en', { numeric: true }); }
  assert.deepStrictEqual(quizFiles.slice().sort(byName), names.map(function (_, i) {
    return 'handwriting-roji-' + (i + 1) + '-v1.json';
  }).concat(FORM_IDS.map(function (id) { return id + '.json'; })).concat([
    'gloss-palace-roji-1-v1.json',
    'gloss-palace-roji-2-v1.json',
    'gloss-palace-roji-3-v1.json',
    'gloss-palace-roji-4-v1.json',
    'gloss-palace-roji-5-v1.json',
    'gloss-palace-roji-6-v1.json',
    'gloss-palace-roji-7-v1.json',
    'gloss-palace-roji-8-v1.json',
    'gloss-palace-roji-9-v1.json',
    'gloss-palace-roji-10-v1.json',
    'example-listen-roji-1-v1.json',
    'example-listen-roji-2-v1.json',
    'example-listen-roji-3-v1.json',
    'example-listen-roji-4-v1.json',
    'meaning-object-chashu-shittori-8-v1.json',
    'meaning-object-roji-1-v1.json',
    'meaning-object-roji-2-v1.json',
    'meaning-object-roji-3-v1.json',
    'meaning-object-roji-4-v1.json',
    'meaning-object-roji-5-v1.json',
    'meaning-object-roji-7-v1.json',
    'meaning-object-roji-8-v1.json',
    'meaning-object-roji-9-v1.json',
    'meaning-object-roji-10-v1.json',
    'shadow-05-chashu-shittori-8-v1.json',
    'shadow-05-roji-1-v1.json',
    'shadow-05-roji-2-v1.json',
    'shadow-05-roji-3-v1.json',
    'shadow-05-roji-4-v1.json',
    'shadow-05-roji-5-v1.json',
    'shadow-05-roji-7-v1.json',
    'shadow-05-roji-8-v1.json',
    'shadow-05-roji-9-v1.json',
    'shadow-05-roji-10-v1.json',
    'shadow-025-chashu-shittori-8-v1.json',
    'shadow-025-roji-1-v1.json',
    'shadow-025-roji-2-v1.json',
    'shadow-025-roji-3-v1.json',
    'shadow-025-roji-4-v1.json',
    'shadow-025-roji-5-v1.json',
    'shadow-025-roji-7-v1.json',
    'shadow-025-roji-8-v1.json',
    'shadow-025-roji-9-v1.json',
    'shadow-025-roji-10-v1.json',
    'story-aru-8-v1.json',
    'story-roji-1-v1.json',
    'story-roji-2-v1.json',
    'story-roji-3-v1.json',
    'story-roji-4-v1.json',
    'story-roji-5-v1.json',
    'story-roji-7-v1.json',
    'story-roji-8-v1.json',
    'story-roji-9-v1.json',
    'story-roji-10-v1.json',
    'sounding-chashu-shittori-8-v1.json',
    'sounding-roji-1-v1.json',
    'sounding-roji-2-v1.json',
    'sounding-roji-3-v1.json',
    'sounding-roji-4-v1.json',
    'sounding-roji-5-v1.json',
    'sounding-roji-7-v1.json',
    'sounding-roji-8-v1.json',
    'sounding-roji-9-v1.json',
    'sounding-roji-10-v1.json',
    'loci-roji-1-v1.json',
    'loci-roji-2-v1.json',
    'loci-roji-3-v1.json',
    'loci-roji-4-v1.json',
    'loci-roji-5-v1.json',
    'loci-roji-6-v1.json',
    'loci-roji-7-v1.json',
    'loci-roji-8-v1.json',
    'loci-roji-9-v1.json',
    'loci-roji-10-v1.json',
    'pronunciation-contrast-aru-v1.json',
    'q9-aru-type3-v1.json',
    'q9-goku-type3-v1.json',
    'q9-hissorito-type3-v1.json',
    'q9-kiwonukuto-type3-v1.json',
    'q9-misede-type3-v1.json',
    'q9-okuni-type3-v1.json',
    'q9-rojino-type3-v1.json',
    'q9-semai-type3-v1.json',
    'q9-sukoshidemo-type3-v1.json',
    'q42-sounding-to-sounding-mnemonic-goku-v1.json',
    'q42-sounding-to-sounding-mnemonic-semai-v1.json',
    'q42-sounding-to-sounding-mnemonic-rojino-v1.json',
    'q42-sounding-to-sounding-mnemonic-okuni-v1.json',
    'q42-sounding-to-sounding-mnemonic-hissorito-v1.json',
    'q42-sounding-to-sounding-mnemonic-aru-v1.json',
    'q42-sounding-to-sounding-mnemonic-misede-v1.json',
    'q42-sounding-to-sounding-mnemonic-sukoshidemo-v1.json',
    'q42-sounding-to-sounding-mnemonic-kiwonukuto-v1.json',
    'q42-sounding-to-sounding-mnemonic-miotoshiteshimau-v1.json',
    'q43-concept-bubbles-goku-v1.json',
    'q43-concept-bubbles-semai-v1.json',
    'q43-concept-bubbles-rojino-v1.json',
    'q43-concept-bubbles-okuni-v1.json',
    'q43-concept-bubbles-hissorito-v1.json',
    'q43-concept-bubbles-aru-v1.json',
    'q43-concept-bubbles-misede-v1.json',
    'q43-concept-bubbles-sukoshidemo-v1.json',
    'q43-concept-bubbles-kiwonukuto-v1.json',
    'q43-concept-bubbles-miotoshiteshimau-v1.json',
    'q37-goku-mixed-classify-v1.json',
    'q37-semai-mixed-classify-v1.json',
    'q37-rojino-mixed-classify-v1.json',
    'q37-okuni-mixed-classify-v1.json',
    'q37-hissorito-mixed-classify-v1.json',
    'q37-aru-mixed-classify-v1.json',
    'q37-misede-mixed-classify-v1.json',
    'q37-sukoshidemo-mixed-classify-v1.json',
    'q37-kiwonukuto-mixed-classify-v1.json',
    'q37-miotoshiteshimau-mixed-classify-v1.json',
    'q37-goku-mixed-pick-v2.json',
    'q37-semai-mixed-pick-v2.json',
    'q37-rojino-mixed-pick-v2.json',
    'q37-okuni-mixed-pick-v2.json',
    'q37-hissorito-mixed-pick-v2.json',
    'q37-aru-mixed-pick-v2.json',
    'q37-misede-mixed-pick-v2.json',
    'q37-sukoshidemo-mixed-pick-v2.json',
    'q37-kiwonukuto-mixed-pick-v2.json',
    'q37-miotoshiteshimau-mixed-pick-v2.json',
    'q38-goku-yifa-grid-palace-v1.json',
    'q38-semai-yifa-grid-palace-v1.json',
    'q38-rojino-yifa-grid-palace-v1.json',
    'q38-okuni-yifa-grid-palace-v1.json',
    'q38-hissorito-yifa-grid-palace-v1.json',
    'q38-aru-yifa-grid-palace-v1.json',
    'q38-misede-yifa-grid-palace-v1.json',
    'q38-sukoshidemo-yifa-grid-palace-v1.json',
    'q38-kiwonukuto-yifa-grid-palace-v1.json',
    'q38-miotoshiteshimau-yifa-grid-palace-v1.json',
    'q39-cloze-speak-chunk-goku-v1.json',
    'q40-goku-mixed-chunk-meaning-v1.json',
    'q40-semai-mixed-chunk-meaning-v1.json',
    'q40-rojino-mixed-chunk-meaning-v1.json',
    'q40-okuni-mixed-chunk-meaning-v1.json',
    'q40-hissorito-mixed-chunk-meaning-v1.json',
    'q40-aru-mixed-chunk-meaning-v1.json',
    'q40-misede-mixed-chunk-meaning-v1.json',
    'q40-sukoshidemo-mixed-chunk-meaning-v1.json',
    'q40-kiwonukuto-mixed-chunk-meaning-v1.json',
    'q40-miotoshiteshimau-mixed-chunk-meaning-v1.json',
    'q41-sounding-to-meaning-goku-v1.json',
    'q41-sounding-to-meaning-semai-v1.json',
    'q41-sounding-to-meaning-rojino-v1.json',
    'q41-sounding-to-meaning-okuni-v1.json',
    'q41-sounding-to-meaning-hissorito-v1.json',
    'q41-sounding-to-meaning-aru-v1.json',
    'q41-sounding-to-meaning-misede-v1.json',
    'q41-sounding-to-meaning-sukoshidemo-v1.json',
    'q41-sounding-to-meaning-kiwonukuto-v1.json',
    'q41-sounding-to-meaning-miotoshiteshimau-v1.json',
    'q39-cloze-speak-chunk-semai-v1.json',
    'q39-cloze-speak-chunk-rojino-v1.json',
    'q39-cloze-speak-chunk-okuni-v1.json',
    'q39-cloze-speak-chunk-hissorito-v1.json',
    'q39-cloze-speak-chunk-aru-v1.json',
    'q39-cloze-speak-chunk-misede-v1.json',
    'q39-cloze-speak-chunk-sukoshidemo-v1.json',
    'q39-cloze-speak-chunk-kiwonukuto-v1.json',
    'q39-cloze-speak-chunk-miotoshiteshimau-v1.json',
    'pronunciation-contrast-goku-v1.json',
    'pronunciation-contrast-semai-v1.json',
    'pronunciation-contrast-rojino-v1.json',
    'name-to-spoken-target-goku-v1.json',
    'name-to-spoken-target-semai-v1.json',
    'name-to-spoken-target-rojino-v1.json',
    'name-to-spoken-target-okuni-v1.json',
    'name-to-spoken-target-hissorito-v1.json',
    'name-to-spoken-target-aru-v1.json',
    'name-to-spoken-target-misede-v1.json',
    'name-to-spoken-target-sukoshidemo-v1.json',
    'name-to-spoken-target-kiwonukuto-v1.json',
    'name-to-spoken-target-miotoshiteshimau-v1.json',
    'pronunciation-contrast-okuni-v1.json',
    'pronunciation-contrast-kiwonukuto-v1.json',
    'q44-hear-tap-goku-v1.json',
    'q44-hear-tap-semai-v1.json',
    'q44-hear-tap-rojino-v1.json',
    'q44-hear-tap-okuni-v1.json',
    'q44-hear-tap-hissorito-v1.json',
    'q44-hear-tap-aru-v1.json',
    'q44-hear-tap-misede-v1.json',
    'q44-hear-tap-sukoshidemo-v1.json',
    'q44-hear-tap-kiwonukuto-v1.json',
    'q45-aru-object-description-to-meaning-v1.json',
    'q45-goku-object-description-to-meaning-v1.json',
    'q45-hissorito-object-description-to-meaning-v1.json',
    'q45-kiwonukuto-object-description-to-meaning-v1.json',
    'q45-miotoshiteshimau-object-description-to-meaning-v1.json',
    'q45-misede-object-description-to-meaning-v1.json',
    'q45-okuni-object-description-to-meaning-v1.json',
    'q45-rojino-object-description-to-meaning-v1.json',
    'q45-semai-object-description-to-meaning-v1.json',
    'q45-sukoshidemo-object-description-to-meaning-v1.json',
    'q46-listen-sequence-roji-v1.json',
    'q47-goku-native-meaning-to-meaning-object-v1.json',
    'q49-goku-sounding-mnemonic-to-combined-image-v1.json',
    'q49-semai-sounding-mnemonic-to-combined-image-v1.json',
    'q49-rojino-sounding-mnemonic-to-combined-image-v1.json',
    'q49-okuni-sounding-mnemonic-to-combined-image-v1.json',
    'q50-goku-combined-image-to-meaning-object-v1.json',
    'q50-semai-combined-image-to-meaning-object-v1.json',
    'q50-rojino-combined-image-to-meaning-object-v1.json',
    'q50-okuni-combined-image-to-meaning-object-v1.json',
    'q51-goku-yifa-to-meaning-object-link-v1.json',
    'q51-semai-yifa-to-meaning-object-link-v1.json',
    'q51-rojino-yifa-to-meaning-object-link-v1.json',
    'q51-okuni-yifa-to-meaning-object-link-v1.json',
    'q52-goku-sounding-short-to-sounding-split-link-v1.json',
    'q52-semai-sounding-short-to-sounding-split-link-v1.json',
    'q52-rojino-sounding-short-to-sounding-split-link-v1.json',
    'q52-okuni-sounding-short-to-sounding-split-link-v1.json',
    'q53-goku-sounding-object-description-to-sounding-split-v1.json',
    'q53-semai-sounding-object-description-to-sounding-split-v1.json',
    'q53-rojino-sounding-object-description-to-sounding-split-v1.json',
    'q53-okuni-sounding-object-description-to-sounding-split-v1.json',
    'q54-goku-sounding-mnemonic-to-spoken-japanese-v1.json',
    'q54-semai-sounding-mnemonic-to-spoken-japanese-v1.json',
    'q54-rojino-sounding-mnemonic-to-spoken-japanese-v1.json',
    'q54-okuni-sounding-mnemonic-to-spoken-japanese-v1.json',
    'q55-goku-combined-image-to-sounding-short-bubbles-v1.json',
    'q55-semai-combined-image-to-sounding-short-bubbles-v1.json',
    'q55-rojino-combined-image-to-sounding-short-bubbles-v1.json',
    'q55-okuni-combined-image-to-sounding-short-bubbles-v1.json',
    'q56-goku-listen-sounding-pieces-combined-image-v1.json',
    'q56-semai-listen-sounding-pieces-combined-image-v1.json',
    'q56-rojino-listen-sounding-pieces-combined-image-v1.json',
    'q56-okuni-listen-sounding-pieces-combined-image-v1.json',
    'q57-goku-combined-image-to-sounding-object-v1.json',
    'q57-semai-combined-image-to-sounding-object-v1.json',
    'q57-rojino-combined-image-to-sounding-object-v1.json',
    'q57-okuni-combined-image-to-sounding-object-v1.json',
    'q58-goku-passage-yifa-to-scene-v1.json',
    'yifa-to-spoken-target-goku-v1.json',
    'yifa-to-spoken-target-semai-v1.json',
    'yifa-to-spoken-target-rojino-v1.json',
    'yifa-to-spoken-target-okuni-v1.json',
    'q59-goku-passage-yifa-to-yue-example-v1.json',
    'q59-semai-passage-yifa-to-yue-example-v1.json',
    'q59-rojino-passage-yifa-to-yue-example-v1.json',
    'q59-okuni-passage-yifa-to-yue-example-v1.json',
    'q60-goku-yifa-to-sounding-object-v1.json',
    'q60-semai-yifa-to-sounding-object-v1.json',
    'q60-rojino-yifa-to-sounding-object-v1.json',
    'q60-okuni-yifa-to-sounding-object-v1.json',
    'q61-goku-sounding-object-to-speaking-v1.json',
    'q61-semai-sounding-object-to-speaking-v1.json',
    'q61-rojino-sounding-object-to-speaking-v1.json',
    'q61-okuni-sounding-object-to-speaking-v1.json',
    'yifa-to-yue-example-goku-v1.json',
    'yifa-to-yue-example-semai-v1.json',
    'yifa-to-yue-example-rojino-v1.json',
    'yifa-to-yue-example-okuni-v1.json',
    'yifa-to-yue-example-hissorito-v1.json',
    'yifa-to-yue-example-aru-v1.json',
    'yifa-to-yue-example-misede-v1.json',
    'yifa-to-yue-example-sukoshidemo-v1.json',
    'yifa-to-yue-example-kiwonukuto-v1.json',
    'yifa-to-yue-example-miotoshiteshimau-v1.json',
  ]).sort(byName));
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
  assert.deepStrictEqual(schedule.chunk_schedule.pronunciation_contrast, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_spoken_target, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.name_to_spoken_target, ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_yue_example, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_yue_example);
  assert.ok(!schedule.sentence_schedule.yifa_to_yue_example);
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_mixed_sentence_pick, ['T01']);
  assert.ok(!schedule.passage_schedule.yifa_to_mixed_sentence_pick);
  assert.ok(!schedule.sentence_schedule.yifa_to_mixed_sentence_pick);
  assert.deepStrictEqual(schedule.chunk_schedule.mixed_sentence_to_yifa_classification, ['T01']);
  assert.ok(!schedule.passage_schedule.mixed_sentence_to_yifa_classification);
  assert.ok(!schedule.sentence_schedule.mixed_sentence_to_yifa_classification);
  assert.ok(!schedule.passage_schedule.pronunciation_contrast);
  assert.ok(!schedule.sentence_schedule.pronunciation_contrast);
  assert.ok(!schedule.passage_schedule.yifa_to_spoken_target);
  assert.ok(!schedule.sentence_schedule.yifa_to_spoken_target);
  assert.ok(!schedule.passage_schedule.name_to_spoken_target);
  assert.ok(!schedule.sentence_schedule.name_to_spoken_target);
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
  ['form_familiarity', 'handwriting_shadowing'].forEach(function (objective) {
    assert.deepStrictEqual(Schedule.dueStages({
      objective: objective,
      kind: 'chunk',
      schedule: schedule,
      chunkState: fresh,
      completedStages: [],
      now: now,
      admitted: true,
      skipped: false,
    }), ['T01'], objective);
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
  });
  // Q60 and Q61 are not on the old chunk SRS table, so those four
  // scheduled steps are not "due" at T01. The practice sequence still
  // lists all 76 steps, including those repeats.
  assert.strictEqual(due.length, 72);
  assert.deepStrictEqual(
    manifest.quizzes.filter(function (meta) {
      return due.indexOf(meta) === -1;
    }).map(function (meta) {
      return meta.sequence + ':' + meta.q_number + ':' + meta.quiz_id;
    }),
    [
      '71:Q60:q60-goku-yifa-to-sounding-object-v1',
      '72:Q61:q61-goku-sounding-object-to-speaking-v1',
      '74:Q60:q60-goku-yifa-to-sounding-object-v1',
      '75:Q61:q61-goku-sounding-object-to-speaking-v1',
    ]
  );
  assert.deepStrictEqual(Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  q36Ids.forEach(function (id) {
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1' || id === 'yifa-to-yue-example-goku-v1') {
      assert.ok(due.some(function (meta) { return meta.quiz_id === id; }), id);
      return;
    }
    assert.ok(due.every(function (meta) { return meta.quiz_id !== id; }), id);
  });
  assert.ok(!due.some(function (meta) {
    return meta.objective === 'yifa_to_mixed_sentence_pick' ||
      meta.objective === 'mixed_sentence_to_yifa_classification' ||
      meta.quiz_id === 'q58-goku-passage-yifa-to-scene-v1' ||
      meta.objective === 'passage_yifa_to_scene';
  }));
  assert.strictEqual(due.filter(function (meta) {
    return meta.objective === 'pronunciation_contrast';
  }).length, 3);
  assert.strictEqual(due.filter(function (meta) {
    return meta.objective === 'sounding_mnemonic_to_spoken_japanese';
  }).length, 4);
  assert.strictEqual(due.filter(function (meta) {
    return meta.objective === 'combined_image_to_sounding_short_bubbles';
  }).length, 4);
  assert.strictEqual(due.filter(function (meta) {
    return meta.objective === 'passage_yifa_to_yue_example';
  }).length, 4);
  const practice = Schedule.fixedPracticeSequence(manifest.quizzes);
  assert.deepStrictEqual(practice.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  assert.ok(!practice.some(function (meta) { return meta.objective === 'name_to_spoken_target'; }));
  assert.ok(Schedule.compareObjectives('yifa_to_spoken_target', 'pronunciation_contrast') > 0);
  assert.ok('pronunciation_contrast'.localeCompare('yifa_to_spoken_target') < 0);
  due.forEach(function (meta) {
    const quiz = JSON.parse(read(meta.file));
    assert.ok(meta.objective !== 'handwriting_shadowing', meta.quiz_id);
    assert.ok(meta.objective !== 'form_familiarity', meta.quiz_id);
    (quiz.slides || []).forEach(function (slide) {
      assert.ok(slide.type !== 'handwriting', meta.quiz_id);
      assert.ok(slide.handwriting_pad !== true, meta.quiz_id);
    });
  });
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf('manifest.quizzes') !== -1);
  assert.ok(groupJs.indexOf('fetch(item.meta.file + quizCacheQuery(item.meta))') !== -1);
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
  assert.ok(readme.indexOf('10 題 Q32') !== -1);
  assert.ok(readme.indexOf('開始練習唔會') !== -1);
  assert.ok(readme.indexOf('練習目錄有 10 題') === -1);
  assert.ok(readme.indexOf('用嚟練 Q32') === -1);
  assert.ok(readme.indexOf('詞形熟悉喺 T01 到期') === -1);
  assert.ok(readme.indexOf('只得 1 題') === -1);
  FORM_IDS.forEach(function (id) {
    assert.ok(readme.indexOf(id) !== -1, id);
  });
  assert.ok(readme.indexOf('form_familiarity') !== -1);
  assert.ok(readme.indexOf('唔會出到手寫板') !== -1);
  assert.ok(readme.indexOf('未登記') !== -1);
  assert.ok(readme.indexOf('10 題手寫跟讀加 1 題') === -1);
  assert.ok(readme.indexOf('詞形熟悉會先出') === -1);
  assert.ok(readme.indexOf('試手寫') === -1);
  assert.ok(!/(^|[^a-z])writing-roji-/.test(readme));
  assert.ok(readme.indexOf('js/sync-config.js') !== -1);
});

test('fresh queue is ある Q33; Q7, Q46, Q45, Q44, Q43, Q42, Q41, Q40, Q39, Q38 palace, Q37 pick, classify, Q36, the other Q33s, Q35, and Q34 stay out', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const now = Date.parse('2026-12-07T12:00:00+08:00');
  const fresh = { stageIndex: 0, lastCompletedAt: null };
  const atT1 = {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: '2020-01-01T00:00:00.000Z',
  };
  const waitingAtT1 = {
    stageIndex: Schedule.T1_STAGE_INDEX,
    lastCompletedAt: new Date(now).toISOString(),
  };
  const atT2 = {
    stageIndex: Schedule.T1_STAGE_INDEX + 1,
    lastCompletedAt: '2020-01-01T00:00:00.000Z',
  };
  function chunkState(meta, mode) {
    if (meta.chunk_id !== 1 || mode === 'fresh') return fresh;
    if (mode === 'waiting') return waitingAtT1;
    if (mode === 't2') return atT2;
    return atT1;
  }
  function completedFor(meta, mode) {
    if (mode === 'fresh') return [];
    if (meta.quiz_id === 'pronunciation-contrast-goku-v1') return ['T01'];
    return [];
  }
  function queue(mode) {
    const due = manifest.quizzes.filter(function (meta) {
      return Schedule.dueStages({
        objective: meta.objective,
        kind: meta.kind,
        schedule: schedule,
        chunkState: chunkState(meta, mode),
        completedStages: completedFor(meta, mode),
        now: now,
        admitted: true,
        skipped: false,
      }).length > 0;
    });
    return Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; });
  }
  const liveQueue = ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1'];
  assert.deepStrictEqual(queue('fresh'), liveQueue);
  assert.deepStrictEqual(queue('t1'), liveQueue);
  assert.deepStrictEqual(queue('waiting'), liveQueue);
  assert.deepStrictEqual(queue('t2'), liveQueue);
  [
    'yifa-to-yue-example-goku-v1',
    'yifa-to-yue-example-semai-v1',
    'yifa-to-yue-example-rojino-v1',
    'yifa-to-yue-example-okuni-v1',
    'yifa-to-yue-example-hissorito-v1',
    'yifa-to-yue-example-aru-v1',
    'yifa-to-yue-example-misede-v1',
    'yifa-to-yue-example-sukoshidemo-v1',
    'yifa-to-yue-example-kiwonukuto-v1',
    'yifa-to-yue-example-miotoshiteshimau-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (id === 'q59-goku-passage-yifa-to-yue-example-v1' || id === 'yifa-to-yue-example-goku-v1') {
      assert.ok(queue('fresh').indexOf(id) !== -1, id);
      assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
      return;
    }
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q58-goku-passage-yifa-to-scene-v1.json')));
  assert.ok(queue('fresh').indexOf('q58-goku-passage-yifa-to-scene-v1') === -1);
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q58-goku-passage-yifa-to-scene-v1';
  }));
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_yue_example, ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'yifa_to_yue_example',
    kind: 'chunk',
    schedule: schedule,
    chunkState: fresh,
    completedStages: [],
    now: now,
    admitted: true,
  }), ['T01']);
  [
    'q37-goku-mixed-classify-v1',
    'q37-semai-mixed-classify-v1',
    'q37-rojino-mixed-classify-v1',
    'q37-okuni-mixed-classify-v1',
    'q37-hissorito-mixed-classify-v1',
    'q37-aru-mixed-classify-v1',
    'q37-misede-mixed-classify-v1',
    'q37-sukoshidemo-mixed-classify-v1',
    'q37-kiwonukuto-mixed-classify-v1',
    'q37-miotoshiteshimau-mixed-classify-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  [
    'q37-goku-mixed-pick-v2',
    'q37-semai-mixed-pick-v2',
    'q37-rojino-mixed-pick-v2',
    'q37-okuni-mixed-pick-v2',
    'q37-hissorito-mixed-pick-v2',
    'q37-aru-mixed-pick-v2',
    'q37-misede-mixed-pick-v2',
    'q37-sukoshidemo-mixed-pick-v2',
    'q37-kiwonukuto-mixed-pick-v2',
    'q37-miotoshiteshimau-mixed-pick-v2',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_to_mixed_sentence_pick, ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'yifa_to_mixed_sentence_pick',
    kind: 'chunk',
    schedule: schedule,
    chunkState: fresh,
    completedStages: [],
    now: now,
    admitted: true,
  }), ['T01']);
  assert.deepStrictEqual(schedule.chunk_schedule.mixed_sentence_to_yifa_classification, ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'mixed_sentence_to_yifa_classification',
    kind: 'chunk',
    schedule: schedule,
    chunkState: fresh,
    completedStages: [],
    now: now,
    admitted: true,
  }), ['T01']);
  [
    'pronunciation-contrast-goku-v1',
    'pronunciation-contrast-semai-v1',
    'pronunciation-contrast-rojino-v1',
    'pronunciation-contrast-okuni-v1',
    'pronunciation-contrast-kiwonukuto-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (id === 'pronunciation-contrast-goku-v1') {
      assert.ok(queue('fresh').indexOf(id) !== -1, id);
      return;
    }
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  const chunk1Due = manifest.quizzes.filter(function (meta) {
    return meta.chunk_id === 1 && Schedule.dueStages({
      objective: meta.objective,
      kind: meta.kind,
      schedule: schedule,
      chunkState: atT1,
      completedStages: meta.quiz_id === 'pronunciation-contrast-goku-v1' ? ['T01'] : [],
      now: now,
      admitted: true,
      skipped: false,
    }).length > 0;
  });
  assert.deepStrictEqual(Schedule.fixedPracticeSequence(manifest.quizzes).map(function (meta) { return meta.quiz_id; }), liveQueue);
  [
    'q45-goku-object-description-to-meaning-v1',
    'q45-semai-object-description-to-meaning-v1',
    'q45-rojino-object-description-to-meaning-v1',
    'q45-okuni-object-description-to-meaning-v1',
    'q45-hissorito-object-description-to-meaning-v1',
    'q45-aru-object-description-to-meaning-v1',
    'q45-misede-object-description-to-meaning-v1',
    'q45-sukoshidemo-object-description-to-meaning-v1',
    'q45-kiwonukuto-object-description-to-meaning-v1',
    'q45-miotoshiteshimau-object-description-to-meaning-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'object_description_to_meaning'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.object_description_to_meaning, ['T01']);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q9-goku-type3-v1.json')));
  assert.ok(queue('fresh').indexOf('q9-goku-type3-v1') === -1);
  [
    'q44-hear-tap-goku-v1',
    'q44-hear-tap-semai-v1',
    'q44-hear-tap-rojino-v1',
    'q44-hear-tap-okuni-v1',
    'q44-hear-tap-hissorito-v1',
    'q44-hear-tap-aru-v1',
    'q44-hear-tap-misede-v1',
    'q44-hear-tap-sukoshidemo-v1',
    'q44-hear-tap-kiwonukuto-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q44-hear-tap-miotoshiteshimau-v1.json')));
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'hear_and_tap' && meta.quiz_id === 'q44-hear-tap-goku-v1'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.hear_and_tap, ['T01']);
  [
    'q43-concept-bubbles-goku-v1',
    'q43-concept-bubbles-semai-v1',
    'q43-concept-bubbles-rojino-v1',
    'q43-concept-bubbles-okuni-v1',
    'q43-concept-bubbles-hissorito-v1',
    'q43-concept-bubbles-aru-v1',
    'q43-concept-bubbles-misede-v1',
    'q43-concept-bubbles-sukoshidemo-v1',
    'q43-concept-bubbles-kiwonukuto-v1',
    'q43-concept-bubbles-miotoshiteshimau-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'concept_bubbles'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.concept_bubbles, ['T01']);
  [
    'q42-sounding-to-sounding-mnemonic-goku-v1',
    'q42-sounding-to-sounding-mnemonic-semai-v1',
    'q42-sounding-to-sounding-mnemonic-rojino-v1',
    'q42-sounding-to-sounding-mnemonic-okuni-v1',
    'q42-sounding-to-sounding-mnemonic-hissorito-v1',
    'q42-sounding-to-sounding-mnemonic-aru-v1',
    'q42-sounding-to-sounding-mnemonic-misede-v1',
    'q42-sounding-to-sounding-mnemonic-sukoshidemo-v1',
    'q42-sounding-to-sounding-mnemonic-kiwonukuto-v1',
    'q42-sounding-to-sounding-mnemonic-miotoshiteshimau-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'sounding_to_sounding_mnemonic'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_sounding_mnemonic, ['T01']);
  [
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
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(manifest.quizzes.some(function (meta) { return meta.objective === 'cloze_speak_chunk' && meta.quiz_id === 'q39-cloze-speak-chunk-goku-v1'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.cloze_speak_chunk, ['T01']);
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'cloze_speak_chunk',
    kind: 'chunk',
    schedule: schedule,
    chunkState: fresh,
    completedStages: [],
    now: now,
    admitted: true,
  }), ['T01']);
  [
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
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'mixed_stem_to_chunk_meaning'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.mixed_stem_to_chunk_meaning, ['T01']);
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q40-hissoritoaru-mixed-chunk-meaning-v1.json')));
  [
    'q41-sounding-to-meaning-goku-v1',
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
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'sounding_to_meaning'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.sounding_to_meaning, ['T01']);
  [
    'q38-goku-yifa-grid-palace-v1',
    'q38-semai-yifa-grid-palace-v1',
    'q38-rojino-yifa-grid-palace-v1',
    'q38-okuni-yifa-grid-palace-v1',
    'q38-hissorito-yifa-grid-palace-v1',
    'q38-aru-yifa-grid-palace-v1',
    'q38-misede-yifa-grid-palace-v1',
    'q38-sukoshidemo-yifa-grid-palace-v1',
    'q38-kiwonukuto-yifa-grid-palace-v1',
    'q38-miotoshiteshimau-yifa-grid-palace-v1',
  ].forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) !== -1) assert.ok(queue('fresh').indexOf(id) !== -1, id);
    else assert.ok(queue('fresh').indexOf(id) === -1, id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!queue('fresh').some(function (id) { return id.indexOf('yifa-grid-palace') !== -1; }));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === 'yifa_grid_memory_palace'; }));
  assert.deepStrictEqual(schedule.chunk_schedule.yifa_grid_memory_palace, ['T01']);
  ['goku', 'semai', 'rojino', 'okuni', 'hissorito', 'aru', 'misede', 'sukoshidemo', 'kiwonukuto', 'miotoshiteshimau'].forEach(function (slug) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/name-to-spoken-target-' + slug + '-v1.json')));
  });
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/yifa-to-spoken-target-goku-v1.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'yifa-to-spoken-target-goku-v1' &&
      meta.objective === 'yifa_to_spoken_target';
  }));
  assert.deepStrictEqual(Schedule.dueStages({
    objective: 'yifa_to_spoken_target',
    kind: 'chunk',
    schedule: schedule,
    chunkState: atT1,
    completedStages: [],
    now: now,
    admitted: true,
  }), ['T01']);
  assert.ok(queue('fresh').indexOf('yifa-to-spoken-target-goku-v1') !== -1);
  assert.ok(queue('t1').indexOf('pronunciation-contrast-goku-v1') !== -1);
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
  assert.ok(read('js/app.js').indexOf("'group.html?slug='") !== -1);
});

if (failed.length) {
  console.error(failed.length + ' failed');
  process.exit(1);
}
console.log('all empty-bank tests passed');

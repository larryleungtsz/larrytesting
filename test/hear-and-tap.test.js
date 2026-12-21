/**
 * Q44 hear_and_tap 「聽到就撳」 for 極く through 気を抜くと.
 * Nine quizzes stay on disk and off goku-semai-roji. No 見落としてしまう quiz.
 * 極く starts with one listen slide: only 「播放」, then 「重播」 and
 * 「我已經記住咗」, using the 極く chunk audio. Then two hear-and-tap
 * sentences drawn from 5 draft excerpt-start clips. Both hits complete
 * the round. 「播放」 starts each sentence. A miss floats the new speed
 * and waits. A hit reveals that item's 廣日混合句.
 *   node test/hear-and-tap.test.js
 */
'use strict';

const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const QuizRunner = require(path.join(root, 'js/quiz-runner.js'));
const Schedule = require(path.join(root, 'js/schedule.js'));

const QUIZ_ID = 'q44-hear-tap-goku-v1';
const SENTENCE = '極く狭い路地の奥にひっそりとある店で、少しでも気を抜くと見落としてしまう。';
const INSTRUCTION = '聽到呢個字就要撳';
const TARGET = '極く';
const READING = 'ごく';
const BUTTON = '撳';
const PLAY = '播放';
const NEXT = '下一題';
const MISS_HALF = '唔啱，而家用 0.5 速播';
const MISS_QUARTER = '唔啱，而家用 0.25 速播';
const MIXED = [
  '實踐過嘅嘢係極く有限㗎',
  '知道嘅嘢仲係極く少㗎喎',
  '放喺世界嚟睇，雖然係極く理所當然嘅事',
  '我作為工程師，寫出嚟嘅係極く普通嘅感受嚟㗎',
  '正如有寫到「極く貼近生活嘅小故事」咁',
];
const FULL_YUE = [
  '實踐過嘅嘢係極之有限㗎',
  '知道嘅嘢仲係極之少㗎喎',
  '放喺世界嚟睇，雖然係非常理所當然嘅事',
  '我作為工程師，寫出嚟嘅係極之普通嘅感受嚟㗎',
  '正如有寫到「非常貼近生活嘅小故事」咁',
];
const CACHE = '20261221semai';
const CHUNK_AUDIO = 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-goku.mp3';
const REPLAY = '重播';
const REMEMBER = '我已經記住咗';
const FILES = [
  '01-0jJLyvNn_to-type2-from-excerpt-start.wav',
  '02-3xs-XWk_oQA-type2-from-excerpt-start.wav',
  '03-JF8VIVddiv0-type2-from-excerpt-start.wav',
  '04-TYItq88nHMI-type2-from-excerpt-start.wav',
  '05-yLoDLxIALz0-type2-from-excerpt-start.wav',
];
const SHA256 = {
  '01-0jJLyvNn_to-type2-from-excerpt-start.wav': '881c7ecafad8cce148ef3cec7e7b09ce41cc0d5670817566879995329f297795',
  '02-3xs-XWk_oQA-type2-from-excerpt-start.wav': '21a3e84a99fb78a5d81eaa31e74de13336e4400ebf6d6a7e0db23ebb6dc11740',
  '03-JF8VIVddiv0-type2-from-excerpt-start.wav': '5ea2ea3ecd301b758e07b07c255f03f2d4d30e653c17bdc4c76ba6bd40b402ea',
  '04-TYItq88nHMI-type2-from-excerpt-start.wav': '55a546f2e396d9680a391e0666ee2435d215e28c4ff4dbf7f3381a97fbede5b2',
  '05-yLoDLxIALz0-type2-from-excerpt-start.wav': '03523afb0d8e24b697e3b84af67b29556cf81ba065e981b7f16e9912d2c61420',
};
const WINDOWS = [
  [1.88, 2.68],
  [1.96, 2.92],
  [1.5, 2.36],
  [2.44, 3.34],
  [1.08, 1.8],
];
const OFF = [
  'q39-cloze-speak-chunk-goku-v1',
  'q40-goku-mixed-chunk-meaning-v1',
  'q41-sounding-to-meaning-goku-v1',
  'q42-sounding-to-sounding-mnemonic-goku-v1',
  'q43-concept-bubbles-goku-v1',
];

const REST = [
  {
    id: "q44-hear-tap-semai-v1",
    chunkId: 2,
    writing: "狭い",
    items: [
      {
        file: "01-e9er_Ym7KsM-from-excerpt-start.wav",
        sha256: "8f099d284cd70274a46784bc2eec626d2440d0d78bdc3b473d8f5f556323805c",
        start: 0.64,
        end: 1.96,
        mixed: "呢度因為太狭い，所以飛唔到，不過……",
        full: "呢度因為太窄，所以飛唔到，不過……",
      },
      {
        file: "02-O0FxgLshiE4-from-excerpt-start.wav",
        sha256: "517e4c0e42ec545b8306da6eaa246558fdb5b4d60365423f3eab77fc20c50179",
        start: 2.92,
        end: 3.76,
        mixed: "行路嘅位得 15cm 或者 20cm 左右，就係嗰種石仔路好狭い嘅地方。",
        full: "行路嘅位得 15cm 或者 20cm 左右，就係嗰種石仔路好窄嘅地方。",
      },
      {
        file: "03-arDLkbSzwnM-from-excerpt-start.wav",
        sha256: "24278108000df54b099ae24333ab53f61a151b72843dd1967b14283b191a26ee",
        start: 0.42,
        end: 1.4,
        mixed: "如果控制部無人機，好似要穿過某個狭い嘅空間咁飛嘅話，",
        full: "如果控制部無人機，好似要穿過某個窄嘅空間咁飛嘅話，",
      },
      {
        file: "04-D_tdPf2eTa8-from-excerpt-start.wav",
        sha256: "3b5d1657a4cd16a0e962ba8f8d27ccc11d4fad96c954498fc57a27c3a7e5e56e",
        start: 0.84,
        end: 1.94,
        mixed: "返到屋企就會喺個狭い嘅廚房度煮飯。",
        full: "返到屋企就會喺個窄嘅廚房度煮飯。",
      },
      {
        file: "05-zwW9qvs2M50-from-excerpt-start.wav",
        sha256: "1476e4f8950352d2ae9419cdc38ca1cc40ce679126a45e36d1f93718ae20ab0b",
        start: 2.76,
        end: 4.16,
        mixed: "以前墓園入面都係石仔路同埋狭い嘅路，",
        full: "以前墓園入面都係石仔路同埋窄嘅路，",
      },
    ],
  },
  {
    id: "q44-hear-tap-rojino-v1",
    chunkId: 3,
    writing: "路地の",
    items: [
      {
        file: "01-U9Nzc1NY22A-from-excerpt-start.wav",
        sha256: "2974cb6770c570b87cb6a4ca8d8ebf42bc0c4aa763dfb01b17b116097cfd1fff",
        start: 0.78,
        end: 2.02,
        mixed: "好似定下路地の規矩咁呀，",
        full: "好似定下巷仔嘅規矩咁呀，",
      },
      {
        file: "02-evJ8kH2dMD0-from-excerpt-start.wav",
        sha256: "29576ac97147f82a50ef4c27335b9b79c571b4b273c4448b9a66920bb590b720",
        start: 1.54,
        end: 2.64,
        mixed: "周邊感覺就好似喺時尚路地の入面孤零零咁聳立喺度，周圍非常……",
        full: "周邊感覺就好似喺時尚巷仔嘅入面孤零零咁聳立喺度，周圍非常……",
      },
      {
        file: "03-CGglRaUYaDM-from-excerpt-start.wav",
        sha256: "964e98a29397a28708508608fc9cbb877fc7520ced0de98d324d1c5bb5095349",
        start: 4.66,
        end: 5.78,
        mixed: "感覺原來一直推進緊。好似呢隻色調咁呀，呢條路地の、好窄嘅路地の……",
        full: "感覺原來一直推進緊。好似呢隻色調咁呀，呢條巷仔嘅、好窄嘅巷仔嘅……",
      },
      {
        file: "04-NqKWVLMhW18-from-excerpt-start.wav",
        sha256: "d4e9297562dcfa51839cf94d3bf70e260a7bc38a71d635b60d3097503e039804",
        start: 4.12,
        end: 5.44,
        mixed: "嗰間舖頭，係喺由熱鬧大街行入一步嘅路地の入面。",
        full: "嗰間舖頭，係喺由熱鬧大街行入一步嘅巷仔嘅入面。",
      },
      {
        file: "05-xVSsZbF7Zws-from-excerpt-start.wav",
        sha256: "9eb082a5eb82468ed5ae8da62ca3389a37bbe438a087c76f03b27a37f1c55a4f",
        start: 4.96,
        end: 5.96,
        mixed: "因為呢樣係當年啲細路嘅精神支柱嚟㗎嘛。跟住呢，咁呀，聽講佢哋會喺嗰頭路地の後面瞓覺咁，做嗰啲咁嘅嘢囉。",
        full: "因為呢樣係當年啲細路嘅精神支柱嚟㗎嘛。跟住呢，咁呀，聽講佢哋會喺嗰頭巷仔嘅後面瞓覺咁，做嗰啲咁嘅嘢囉。",
      },
    ],
  },
  {
    id: "q44-hear-tap-okuni-v1",
    chunkId: 4,
    writing: "奥に",
    items: [
      {
        file: "01-NrBwEOmDe6I-from-excerpt-start.wav",
        sha256: "67464e53b51d3a1ee931ca17ffcbb2628ef9f7f74185cc188647b19c24fd1ce4",
        start: 1.06,
        end: 2.16,
        mixed: "挖空之後，你估奥に會放啲乜嘢呢？",
        full: "挖空之後，你估最入面會放啲乜嘢呢？",
      },
      {
        file: "02-_Ghejp17HoY-from-excerpt-start.wav",
        sha256: "6552ddd7110e4f534e9f74299e13647dc29625c461573b20dd0b741097375b09",
        start: 0.8,
        end: 1.62,
        mixed: "心嘅奥に一直都懷住。",
        full: "心嘅深處一直都懷住。",
      },
      {
        file: "03--IhtF44fZoA-from-excerpt-start.wav",
        sha256: "42bbc02e2b6504b88d2d827cf91a59dbfd57017e2de256c27994047db7f34ea0",
        start: 0.7,
        end: 1.52,
        mixed: "眼球奥に嘅視網膜",
        full: "眼球最入面嘅視網膜",
      },
      {
        file: "04-x4ECxR1rTsI-from-excerpt-start.wav",
        sha256: "d44607e6e5d56bee56539a8f8ff786746744ea11e43174736c3719a1957bf176",
        start: 2.66,
        end: 3.48,
        mixed: "可以咁樣大聲講出嚟㗎，應該連呢個禮堂奥に嘅人都得。",
        full: "可以咁樣大聲講出嚟㗎，應該連呢個禮堂最入面嘅人都得。",
      },
      {
        file: "05-KqdT9J10rg0-from-excerpt-start.wav",
        sha256: "04b96c1c347e7eb5f6e170a3f7c5933b93eb41c19ab39f349891db4cf07b9ff9",
        start: 2.92,
        end: 3.74,
        mixed: "大家心嘅奥に，都懷住呢種信念。",
        full: "大家心嘅深處，都懷住呢種信念。",
      },
    ],
  },
  {
    id: "q44-hear-tap-hissorito-v1",
    chunkId: 5,
    writing: "ひっそりと",
    items: [
      {
        file: "01-v2rkDDczVPA-from-excerpt-start.wav",
        sha256: "39decbec2b427a280f84c26f299b25307c6daa7aa991f6c4f425ca574f8412a6",
        start: 1.9,
        end: 3.18,
        mixed: "喺山入面ひっそりと斬樹，淨係咁就已經好夠㗎喇。",
        full: "喺山入面靜靜哋斬樹，淨係咁就已經好夠㗎喇。",
      },
      {
        file: "02-3raVxH4bK-o-from-excerpt-start.wav",
        sha256: "76010abecbb1988872818add3cfe0032e64e5e1f86b155eb831d7f9a05e659f7",
        start: 2.06,
        end: 3.26,
        mixed: "可以ひっそりと生活落去嘅機率就會提高。村落社會、人際關係……",
        full: "可以靜靜哋生活落去嘅機率就會提高。村落社會、人際關係……",
      },
      {
        file: "03-6iOag0_8Pz4-from-excerpt-start.wav",
        sha256: "61d26acca0263bf06f824dfc92520d025e3326a965ffaacd45e32e6736b6de7f",
        start: 1.74,
        end: 3.28,
        mixed: "一直都ひっそりと、無間斷咁做緊㗎。",
        full: "一直都靜悄悄、無間斷咁做緊㗎。",
      },
      {
        file: "04-kWKxTp8ljgg-from-excerpt-start.wav",
        sha256: "756ec9d8e3c1c68520c4cc0d235c450e4d1afcd8208fd6da3562f7e41a3dc480",
        start: 5.28,
        end: 6.34,
        mixed: "會用到嘅。Coffee Money 係一間喺表參道後街行入去嗰度、ひっそりと開喺度嘅人氣咖啡店嚟，跟自己鍾意嘅咖啡口味……",
        full: "會用到嘅。Coffee Money 係一間喺表參道後街行入去嗰度、靜靜哋開喺度嘅人氣咖啡店嚟，跟自己鍾意嘅咖啡口味……",
      },
      {
        file: "05-qf3y7p261k8-from-excerpt-start.wav",
        sha256: "26b2b634d338bdbc04d046956f741bef739dbc1407dd2cdb34473a95f53e0a9d",
        start: 2.14,
        end: 4.16,
        mixed: "係咪已經ひっそりと流咗入你自己個心入面呢？",
        full: "係咪已經靜悄悄咁流咗入你自己個心入面呢？",
      },
    ],
  },
  {
    id: "q44-hear-tap-aru-v1",
    chunkId: 6,
    writing: "ある",
    items: [
      {
        file: "01-s1VcJLdrygw-from-excerpt-start.wav",
        sha256: "9aaf0f5727f88f0c46f09ed0aab72de7b719a26f3871b58d2536e416641d97de",
        start: 1.48,
        end: 2.1,
        mixed: "搵出大家心入面ある嘅某個開關掣，",
        full: "搵出大家心入面有嘅某個開關掣，",
      },
      {
        file: "02-JysrbxSFsAY-from-excerpt-start.wav",
        sha256: "93c7c56ba79a568124d301e6e1072cba98b6565bdc4417a36cdd2638c5ce2eb5",
        start: 1.32,
        end: 2.0,
        mixed: "建築呢樣嘢，係為咗ある錢嘅人……",
        full: "建築呢樣嘢，係為咗有錢嘅人……",
      },
      {
        file: "03-Ibw0yLy8h20-from-excerpt-start.wav",
        sha256: "38360e3b92e6970dda13a22b01fc231d11a159a2d2eb26df1f1d7523c3e62254",
        start: 1.74,
        end: 2.4,
        mixed: "五十音每一個音都ある意思嘅語言，其實淨係得日文咋喎。",
        full: "五十音每一個音都有意思嘅語言，其實淨係得日文咋喎。",
      },
      {
        file: "04-tRsFL12DURw-from-excerpt-start.wav",
        sha256: "520d2e061dae09ebf83f10638e31ee27cd4d6a212ad542fdb9725ac28bac338d",
        start: 0.98,
        end: 1.64,
        mixed: "ある咁樣嘅歷史，呢個就係漆。",
        full: "有咁樣嘅歷史，呢個就係漆。",
      },
      {
        file: "05-6rTt0Ak4nuA-from-excerpt-start.wav",
        sha256: "744b4e985eab137c5f1b56b6a4ee66991ac6df3b8e2308737dba6cffdc5f6ed8",
        start: 1.3,
        end: 2.16,
        mixed: "其中一個就ある呢度，係由 1998 年開始做嘅。",
        full: "其中一個就喺呢度，係由 1998 年開始做嘅。",
      },
    ],
  },
  {
    id: "q44-hear-tap-misede-v1",
    chunkId: 7,
    writing: "店で",
    items: [
      {
        file: "01-n2EH3o7n6-A-from-excerpt-start.wav",
        sha256: "7a81bbcb43a747889d64456c1e473f34d9820856a37febf2a84a65cc6347a14d",
        start: 3.04,
        end: 3.82,
        mixed: "有支寫住「食之陣」嘅紅色直幡，呢間店で有賣蘆筍㗎。",
        full: "有支寫住「食之陣」嘅紅色直幡，呢間舖頭有賣蘆筍㗎。",
      },
      {
        file: "02-3r7cRS0w5MU-from-excerpt-start.wav",
        sha256: "f1cd6f1adec5b7f210a76759dae894c75b17670c94d0918f92b025b57b5c7b02",
        start: 0.56,
        end: 1.42,
        mixed: "而且呢間店で，舒爾茨想建立嘅係一間單純嘅咖啡店……",
        full: "而且呢間舖頭度，舒爾茨想建立嘅係一間單純嘅咖啡店……",
      },
      {
        file: "03-jCv7FArdlOk-from-excerpt-start.wav",
        sha256: "bd9ff263e372780cd776c983a177327021327be79bc5b54ae5629a4a47eb063f",
        start: 0.26,
        end: 1.08,
        mixed: "呢間店で係咪以後都食唔到烏冬㗎喇？",
        full: "呢間舖頭係咪以後都食唔到烏冬㗎喇？",
      },
      {
        file: "04-Qe_XdGgCoB0-from-excerpt-start.wav",
        sha256: "c36abd295f458b8a1a51b69a6dfcb243743a9b6de90e2c2dca7f8b4e2d94cfac",
        start: 1.52,
        end: 2.54,
        mixed: "將來我哋嘅目標，係呢間店で可以畀殘障人士就業。",
        full: "將來我哋嘅目標，係呢間舖頭度可以畀殘障人士就業。",
      },
      {
        file: "05-8FP539W6l0o-from-excerpt-start.wav",
        sha256: "0cf8fa4629b181483fd6c6743249488cc46c993ebe7cd1012c16db6dde76a05b",
        start: 0.58,
        end: 1.66,
        mixed: "聽講呢間店では，最推介佢哋獨創製法嘅「發芽蕎麥麵」。",
        full: "聽講呢間舖頭，最推介佢哋獨創製法嘅「發芽蕎麥麵」。",
      },
    ],
  },
  {
    id: "q44-hear-tap-sukoshidemo-v1",
    chunkId: 8,
    writing: "少しでも",
    items: [
      {
        file: "01-4VHGBAGm_y0-from-excerpt-start.wav",
        sha256: "8f15b82a7172fc47ca5bf6f651960f860ef079650481f9e6fb9e2778ef854a94",
        start: 4.38,
        end: 5.34,
        mixed: "就算唔係全部都係事實，如果只係有少しでも係事實，我都覺得作為一個人嚟講完全講唔過去。",
        full: "就算唔係全部都係事實，如果只係有少少係事實，我都覺得作為一個人嚟講完全講唔過去。",
      },
      {
        file: "02-nSW5kGstNT8-from-excerpt-start.wav",
        sha256: "1c75a2e157151c4c16366edbe28baf6b57df7a4b214ba17dac741a773796b522",
        start: 2.12,
        end: 3.12,
        mixed: "喺死之前，少しでも，我都想變成一個更好嘅人，所以有努力緊。我有修行緊。",
        full: "喺死之前，就算少少都好，我都想變成一個更好嘅人，所以有努力緊。我有修行緊。",
      },
      {
        file: "03-L3wZ8vaDymA-from-excerpt-start.wav",
        sha256: "628b1699a06634e0243dba3de50154cbb3e48cf046e2b087cffd2f9ce81c3f4d",
        start: 1.46,
        end: 2.34,
        mixed: "自己只要有少しでも興趣嘅嘢，或者有參與緊嘅嘢，都試下出盡全力做到尾。",
        full: "自己只要有少少興趣嘅嘢，或者有參與緊嘅嘢，都試下出盡全力做到尾。",
      },
      {
        file: "04-0MPzAacGkjQ-from-excerpt-start.wav",
        sha256: "979c12c5af6b64a9373655cafa60c4a9964de0b5ddc82e34a0d82cb7afcd3c2a",
        start: 0.18,
        end: 1.24,
        mixed: "我諗住喺嗰方面，如果只係幫到少しでも手就好啦，所以先做緊呢類活動嘅。",
        full: "我諗住喺嗰方面，如果只係幫到少少手就好啦，所以先做緊呢類活動嘅。",
      },
      {
        file: "05-qZaRyjXNOzE-from-excerpt-start.wav",
        sha256: "accc45ecc780d5b32ed826287ed1d192a42bb6e48237de721da9e88d0ebdbd1e",
        start: 0.82,
        end: 2.06,
        mixed: "如果只係有少しでも影響嘅話，應該點樣將佢拉長，",
        full: "如果只係有少少影響嘅話，應該點樣將佢拉長，",
      },
    ],
  },
  {
    id: "q44-hear-tap-kiwonukuto-v1",
    chunkId: 9,
    writing: "気を抜くと",
    items: [
      {
        file: "01-Z_ZYEW7s0uU-from-excerpt-start.wav",
        sha256: "316881e17ed69467b3dec02aebae4160e41e0e2eb49c55cc95a6d51bde5f63e6",
        start: 3.14,
        end: 4.28,
        mixed: "稍微気を抜くと就好易變成咁嘅弧度，所以大家試下小心啲啦。",
        full: "稍微一唔留神就好易變成咁嘅弧度，所以大家試下小心啲啦。",
      },
      {
        file: "02-aIZ22lujbg0-from-excerpt-start.wav",
        sha256: "9eb938ae475fcf7472523ae49ef12096d8a6c07ac13f3d7cccc5112350f42401",
        start: 2.1,
        end: 3.4,
        mixed: "本來已經執到好企理㗎喇，不過気を抜くと就會變污糟呢。",
        full: "本來已經執到好企理㗎喇，不過一鬆懈就會變污糟呢。",
      },
      {
        file: "03-hiWplSRkxrQ-from-excerpt-start.wav",
        sha256: "6fb0d0dc6fc19e265d40203bc064e2c345c821bb0690037f5a94f8b7cfed0540",
        start: 0.9,
        end: 1.86,
        mixed: "就算只係一瞬間気を抜くと，所有嘢都會付諸流水，",
        full: "就算只係一瞬間鬆懈咗，所有嘢都會付諸流水，",
      },
      {
        file: "04-a-TsrH5o_tU-from-excerpt-start.wav",
        sha256: "ad4b13d343adeda4517954ed712962b8ea830799b7fbd7c39d9f9fe9c15f6701",
        start: 1.88,
        end: 2.8,
        mixed: "不過，我覺得気を抜くと就唔好，所以……",
        full: "不過，我覺得一鬆懈就唔好，所以……",
      },
      {
        file: "05-Ho88wqvMyGk-from-excerpt-start.wav",
        sha256: "bbecb86267a9b40e572ceee546ffc03b03c7da8a714daf37f9efc21c584e299d",
        start: 0.48,
        end: 1.8,
        mixed: "稍微気を抜くと，就會好似隻碗咁，其中一邊開咗出嚟，所以……",
        full: "稍微一鬆懈，就會好似隻碗咁，其中一邊開咗出嚟，所以……",
      },
    ],
  },
];


const failed = [];
const queue = [];
let blockedPlays = 0;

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
    this.disabled = false;
    this.type = '';
    this.controls = false;
    this.preload = '';
    this.src = '';
    this.currentTime = 0;
    this.playbackRate = 1;
    this.defaultPlaybackRate = 1;
    this.paused = true;
    this.attributes = {};
    this.listeners = {};
    this.style = {};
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
    if (name === 'hidden') this.hidden = true;
  };
  Node.prototype.removeAttribute = function (name) {
    delete this.attributes[name];
    if (name === 'hidden') this.hidden = false;
  };
  Node.prototype.getAttribute = function (name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  };
  Node.prototype.addEventListener = function (type, fn) {
    if (!this.listeners[type]) this.listeners[type] = [];
    this.listeners[type].push(fn);
  };
  Node.prototype.removeEventListener = function (type, fn) {
    const list = this.listeners[type] || [];
    const at = list.indexOf(fn);
    if (at !== -1) list.splice(at, 1);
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
    if (!this.parentNode || !this.parentNode.children) return;
    const at = this.parentNode.children.indexOf(this);
    if (at !== -1) this.parentNode.children.splice(at, 1);
    this.parentNode = null;
  };
  Node.prototype.play = function () {
    this.playCalls = (this.playCalls || 0) + 1;
    if (blockedPlays > 0) {
      blockedPlays -= 1;
      this.paused = true;
      return Promise.reject(new Error('autoplay-blocked'));
    }
    this.paused = false;
    return Promise.resolve();
  };
  Node.prototype.pause = function () {
    this.paused = true;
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

function find(host, pred) {
  let found = null;
  walk(host, function (node) {
    if (!found && pred(node)) found = node;
  });
  return found;
}

function visibleText(node) {
  if (!node || node.hidden) return '';
  if (node.tagName === 'AUDIO') return '';
  const own = node._text || '';
  const kids = (node.children || []).map(visibleText).join('');
  return own + kids;
}

function buttons(host) {
  const out = [];
  walk(host, function (node) {
    if (node.tagName === 'BUTTON') out.push(node);
  });
  return out;
}

function buttonByText(host, text) {
  return buttons(host).filter(function (node) { return node.textContent === text; })[0];
}

function audioNode(host) {
  return find(host, function (node) { return node.tagName === 'AUDIO'; });
}

function flushPlay() {
  return Promise.resolve();
}

function missNote(host) {
  return find(host, function (node) { return node.className === 'hear-tap-miss'; });
}

function enterHearTap(host) {
  const play = buttonByText(host, PLAY);
  const remember = buttonByText(host, REMEMBER);
  if (!play || !remember) return;
  if (String(play.className || '').indexOf('hear-tap-play') !== -1) return;
  play.click();
  remember.click();
}

function runQuiz(quiz, opts) {
  blockedPlays = 0;
  installDom();
  const host = global.document.createElement('div');
  const passed = { n: 0 };
  const original = Math.random;
  Math.random = function () { return 0.999; };
  try {
    QuizRunner.run(quiz, host, {
      context: {
        groupTitle: SENTENCE,
        groupSlug: 'goku-semai-roji',
        kind: 'chunk',
        chunkId: 1,
        chunkText: TARGET,
      },
      onPass: function () { passed.n += 1; },
    });
  } finally {
    Math.random = original;
  }
  if (!(opts && opts.stayOnListen)) enterHearTap(host);
  blockedPlays = opts && opts.blockPlays ? opts.blockPlays : 0;
  return { host: host, passed: passed };
}

test('nine Q44 quizzes stay on disk and off the practice group', function () {
  const manifest = JSON.parse(read('data/manifest.json'));
  const schedule = JSON.parse(read('data/schedule.json'));
  const groups = JSON.parse(read('data/groups.json'));
  assert.strictEqual(groups.groups[0].slug, 'goku-semai-roji');
  assert.deepStrictEqual(manifest.quizzes.map(function (meta) { return meta.quiz_id; }), ['q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'meaning-object-roji-1-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q39-cloze-speak-chunk-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q51-goku-yifa-to-meaning-object-link-v1', 'q50-goku-combined-image-to-meaning-object-v1', 'q56-goku-listen-sounding-pieces-combined-image-v1', 'q49-goku-sounding-mnemonic-to-combined-image-v1', 'sounding-roji-1-v1', 'q52-goku-sounding-short-to-sounding-split-link-v1', 'example-listen-roji-1-v1', 'q44-hear-tap-goku-v1', 'pronunciation-contrast-goku-v1', 'shadow-025-roji-1-v1', 'shadow-05-roji-1-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'q39-cloze-speak-chunk-goku-v1', 'yifa-to-yue-example-goku-v1', 'meaning-object-roji-1-v1', 'q57-goku-combined-image-to-sounding-object-v1', 'q55-goku-combined-image-to-sounding-short-bubbles-v1', 'q53-goku-sounding-object-description-to-sounding-split-v1', 'q54-goku-sounding-mnemonic-to-spoken-japanese-v1', 'shadow-025-roji-1-v1', 'q44-hear-tap-goku-v1', 'q59-goku-passage-yifa-to-yue-example-v1', 'yifa-to-spoken-target-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1', 'q60-goku-yifa-to-sounding-object-v1', 'q61-goku-sounding-object-to-speaking-v1', 'q39-cloze-speak-chunk-goku-v1']);
  const ids = [QUIZ_ID].concat(REST.map(function (spec) { return spec.id; }));
  assert.strictEqual(ids.length, 9);
  ids.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (id === QUIZ_ID) {
      assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
      return;
    }
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q44-hear-tap-miotoshiteshimau-v1.json')));
  assert.ok(manifest.quizzes.some(function (meta) {
    return meta.quiz_id === QUIZ_ID && meta.objective === 'hear_and_tap';
  }));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return String(meta.quiz_id).indexOf('q44-hear-tap-') === 0 && meta.quiz_id !== QUIZ_ID;
  }));
  const live = manifest.quizzes.filter(function (meta) {
    return meta.quiz_id === 'q59-goku-passage-yifa-to-yue-example-v1';
  })[0];
  assert.strictEqual(live.quiz_id, 'q59-goku-passage-yifa-to-yue-example-v1');
  assert.strictEqual(live.objective, 'passage_yifa_to_yue_example');
  assert.strictEqual(live.chunk_id, 1);
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/pronunciation-contrast-aru-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === 'pronunciation-contrast-aru-v1'; }));
  OFF.forEach(function (id) {
    assert.ok(fs.existsSync(path.join(root, 'data/quizzes/' + id + '.json')), id);
    if (['q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','meaning-object-roji-1-v1','q50-goku-combined-image-to-meaning-object-v1','q57-goku-combined-image-to-sounding-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','q53-goku-sounding-object-description-to-sounding-split-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q39-cloze-speak-chunk-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q51-goku-yifa-to-meaning-object-link-v1','q50-goku-combined-image-to-meaning-object-v1','q56-goku-listen-sounding-pieces-combined-image-v1','q49-goku-sounding-mnemonic-to-combined-image-v1','sounding-roji-1-v1','q52-goku-sounding-short-to-sounding-split-link-v1','example-listen-roji-1-v1','q44-hear-tap-goku-v1','pronunciation-contrast-goku-v1','shadow-025-roji-1-v1','shadow-05-roji-1-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','q39-cloze-speak-chunk-goku-v1','yifa-to-yue-example-goku-v1','meaning-object-roji-1-v1','q57-goku-combined-image-to-sounding-object-v1','q55-goku-combined-image-to-sounding-short-bubbles-v1','q53-goku-sounding-object-description-to-sounding-split-v1','q54-goku-sounding-mnemonic-to-spoken-japanese-v1','shadow-025-roji-1-v1','q44-hear-tap-goku-v1','q59-goku-passage-yifa-to-yue-example-v1','yifa-to-spoken-target-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1','q60-goku-yifa-to-sounding-object-v1','q61-goku-sounding-object-to-speaking-v1','q39-cloze-speak-chunk-goku-v1'].indexOf(id) === -1) assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === id; }), id);
  });
  ['mixed_stem_to_chunk_meaning', 'sounding_to_meaning', 'sounding_to_sounding_mnemonic', 'concept_bubbles'].forEach(function (objective) {
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.objective === objective; }), objective);
  });
  assert.deepStrictEqual(schedule.chunk_schedule.hear_and_tap, ['T01']);
  assert.ok(!schedule.passage_schedule.hear_and_tap);
  assert.ok(!schedule.sentence_schedule.hear_and_tap);
  const now = Date.parse('2026-12-12T12:00:00+08:00');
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
  const groupJs = read('js/group.js');
  assert.ok(groupJs.indexOf("quiz.objective === 'hear_and_tap'") !== -1);
  assert.ok(groupJs.indexOf("firstObjective === 'hear_and_tap'") !== -1);
  assert.ok(groupJs.indexOf("file.indexOf('q44-hear-tap-') !== -1") !== -1);
  const how = read('README.md').split('\n').filter(function (line) {
    return line.indexOf('Q44 `' + QUIZ_ID + '`') === 0 && line.indexOf('點樣運作') !== -1;
  });
  assert.strictEqual(how.length, 1);
  assert.ok(how[0].indexOf('暫時下架') !== -1);
  assert.ok(how[0].indexOf('冇寫入 `data/manifest.json`') !== -1);
  assert.ok(how[0].indexOf('唔會出到呢個題型') !== -1);
  assert.ok(how[0].indexOf(INSTRUCTION) !== -1);
  assert.ok(how[0].indexOf(TARGET) !== -1);
  assert.ok(how[0].indexOf(PLAY) !== -1);
  assert.ok(how[0].indexOf(MISS_HALF) !== -1);
  assert.ok(how[0].indexOf(MISS_QUARTER) !== -1);
  assert.ok(how[0].indexOf('廣日混合句') !== -1);
  assert.ok(how[0].indexOf('唔用 0.75×') !== -1);
  assert.ok(how[0].indexOf('唔會自動播') !== -1);
  assert.ok(how[0].indexOf('錯咗唔會自動再播') !== -1);
  assert.ok(how[0].indexOf('如果瀏覽器擋自動播') === -1);
  assert.ok(how[0].indexOf(CACHE) !== -1);
  assert.ok(how[0].indexOf('20261216q44') === -1);
  assert.ok(how[0].indexOf('group.html?slug=goku-semai-roji') !== -1);
});

test('the five draft wav files are the supplied bytes and the windows sit inside them', function () {
  const quiz = loadQuiz();
  assert.strictEqual(quiz.quiz_id, QUIZ_ID);
  assert.strictEqual(quiz.objective, 'hear_and_tap');
  assert.strictEqual(quiz.official_objective_id, null);
  assert.strictEqual(quiz.q_number, 'Q44');
  assert.strictEqual(quiz.chunk.id, 1);
  assert.strictEqual(quiz.chunk.text, TARGET);
  assert.strictEqual(quiz.instruction, INSTRUCTION);
  assert.strictEqual(quiz.target_writing, TARGET);
  assert.strictEqual(quiz.show_reading, false);
  assert.strictEqual(quiz.cantonese_translation, null);
  assert.strictEqual(quiz.ear_checked, false);
  assert.strictEqual(quiz.items.length, 5);
  quiz.items.forEach(function (item, i) {
    assert.strictEqual(item.n, i + 1);
    assert.strictEqual(path.basename(item.file), FILES[i]);
    assert.strictEqual(item.file, 'audio/q44-goku/' + FILES[i]);
    const bytes = fs.readFileSync(path.join(root, item.file));
    assert.strictEqual(crypto.createHash('sha256').update(bytes).digest('hex'), SHA256[FILES[i]]);
    assert.strictEqual(bytes.slice(0, 4).toString('ascii'), 'RIFF');
    assert.strictEqual(item.valid_file_start, WINDOWS[i][0]);
    assert.strictEqual(item.valid_file_end, WINDOWS[i][1]);
    assert.ok(item.valid_file_end > item.valid_file_start);
    assert.ok(item.sentence.indexOf(READING) !== -1, item.sentence);
    assert.strictEqual(item.mixed_sentence, MIXED[i]);
    assert.notStrictEqual(item.mixed_sentence, item.sentence);
    assert.ok(!Object.prototype.hasOwnProperty.call(item, 'yue'));
    assert.ok(!Object.prototype.hasOwnProperty.call(item, 'cantonese'));
    assert.strictEqual(JSON.stringify(quiz).indexOf(FULL_YUE[i]), -1);
  });
  assert.strictEqual(JSON.stringify(quiz).indexOf('極之'), -1);
  assert.strictEqual(JSON.stringify(quiz).indexOf('非常'), -1);
});

test('a run draws two different sentences and the window is inclusive file time', function () {
  const quiz = loadQuiz();
  const seen = {};
  for (let n = 0; n < 40; n++) {
    const drawn = QuizRunner.drawHearTapItems(quiz.items, Math.random, QuizRunner.HEAR_TAP_DRAW_COUNT);
    assert.strictEqual(drawn.length, 2);
    assert.notStrictEqual(drawn[0].n, drawn[1].n);
    drawn.forEach(function (item) { seen[item.n] = true; });
  }
  assert.strictEqual(Object.keys(seen).length, 5);
  const fixed = QuizRunner.hearTapSlides(quiz, function () { return 0.999; });
  assert.strictEqual(fixed.length, 3);
  assert.strictEqual(fixed[0].type, 'hear_tap_listen');
  assert.strictEqual(fixed[0].audio, CHUNK_AUDIO);
  assert.strictEqual(quiz.chunk_audio, CHUNK_AUDIO);
  assert.strictEqual(fixed[1].n, 1);
  assert.strictEqual(fixed[2].n, 2);
  assert.strictEqual(fixed[1].target_writing, TARGET);
  assert.strictEqual(fixed[1].instruction, INSTRUCTION);
  assert.strictEqual(fixed[1].type, 'hear_and_tap');
  assert.strictEqual(fixed[1].mixed_sentence, MIXED[0]);
  assert.strictEqual(fixed[2].mixed_sentence, MIXED[1]);
  assert.notStrictEqual(fixed[1].mixed_sentence, fixed[1].sentence);
  assert.ok(!Object.prototype.hasOwnProperty.call(fixed[0], 'yue'));
  assert.deepStrictEqual(QuizRunner.HEAR_TAP_RATES, [1, 0.5, 0.25]);
  assert.ok(QuizRunner.HEAR_TAP_RATES.indexOf(0.75) === -1);
  assert.strictEqual(QuizRunner.hearTapMissNote(0.5), MISS_HALF);
  assert.strictEqual(QuizRunner.hearTapMissNote(0.25), MISS_QUARTER);
  assert.strictEqual(QuizRunner.hearTapMissNote(0.75), '');
  assert.strictEqual(QuizRunner.hearTapMissNote(1), '');
  assert.strictEqual(QuizRunner.hearTapRateForMisses(0), 1);
  assert.strictEqual(QuizRunner.hearTapRateForMisses(1), 0.5);
  assert.strictEqual(QuizRunner.hearTapRateForMisses(2), 0.25);
  assert.strictEqual(QuizRunner.hearTapRateForMisses(8), 0.25);
  const start = WINDOWS[0][0];
  const end = WINDOWS[0][1];
  assert.strictEqual(QuizRunner.hearTapWindowHit(start, start, end), true);
  assert.strictEqual(QuizRunner.hearTapWindowHit(end, start, end), true);
  assert.strictEqual(QuizRunner.hearTapWindowHit(start - 0.001, start, end), false);
  assert.strictEqual(QuizRunner.hearTapWindowHit(end + 0.001, start, end), false);
  assert.strictEqual(QuizRunner.hearTapWindowHit(NaN, start, end), false);
});

test('極く Q44 starts with only 播放, then 重播 and 我已經記住咗, using the chunk audio', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz, { stayOnListen: true });
  const host = session.host;
  const play = buttonByText(host, PLAY);
  const remember = buttonByText(host, REMEMBER);
  assert.ok(play);
  assert.strictEqual(play.textContent, PLAY);
  assert.ok(remember);
  assert.strictEqual(remember.hidden, true);
  assert.strictEqual(remember.getAttribute('hidden'), '');
  assert.strictEqual(remember.parentNode, play.parentNode);
  assert.ok(String(play.parentNode.className || '').indexOf('q6-listen-row') !== -1);
  assert.ok(!buttonByText(host, BUTTON));
  assert.ok(!buttonByText(host, REPLAY));
  assert.ok(!buttonByText(host, '已記住讀音'));
  assert.strictEqual(visibleText(host).indexOf(TARGET), -1);
  assert.strictEqual(visibleText(host).indexOf(INSTRUCTION), -1);
  assert.strictEqual(visibleText(host).indexOf(READING), -1);
  const audio = audioNode(host);
  assert.ok(audio);
  assert.strictEqual(audio.controls, false);
  assert.strictEqual(audio.src, CHUNK_AUDIO);
  assert.ok(String(audio.src).indexOf('chunk-goku.mp3') !== -1);
  assert.ok(String(audio.src).indexOf('q44-goku') === -1);
  assert.strictEqual(audio.playCalls || 0, 0);
  remember.click();
  assert.ok(!buttonByText(host, BUTTON));
  assert.strictEqual(buttonByText(host, PLAY), play);
  play.click();
  assert.strictEqual(play.textContent, REPLAY);
  assert.strictEqual(audio.playCalls, 1);
  assert.strictEqual(remember.hidden, false);
  assert.strictEqual(remember.getAttribute('hidden'), null);
  assert.strictEqual(remember.textContent, REMEMBER);
  assert.strictEqual(remember.parentNode, play.parentNode);
  play.click();
  assert.strictEqual(play.textContent, REPLAY);
  assert.strictEqual(audio.playCalls, 2);
  assert.strictEqual(audio.src, CHUNK_AUDIO);
  remember.click();
  assert.ok(visibleText(host).indexOf(INSTRUCTION) !== -1);
  assert.ok(visibleText(host).indexOf(TARGET) !== -1);
  assert.ok(buttonByText(host, BUTTON));
  assert.strictEqual(buttonByText(host, PLAY).className, 'hear-tap-play');
  assert.ok(!buttonByText(host, REMEMBER));
  const hearAudio = audioNode(host);
  assert.strictEqual(hearAudio.src, quiz.items[0].file);
  assert.strictEqual(hearAudio.playCalls || 0, 0);
});

test('播放 restarts the current clip at the current speed and is not a miss', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz);
  return flushPlay().then(function () {
    const host = session.host;
    const audio = audioNode(host);
    const play = buttonByText(host, PLAY);
    assert.strictEqual(play.tagName, 'BUTTON');
    assert.strictEqual(play.type, 'button');
    assert.strictEqual(play.className, 'hear-tap-play');
    assert.strictEqual(play.hidden, false);
    assert.strictEqual(buttonByText(host, BUTTON).textContent, BUTTON);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.autoplay, false);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(audio.playbackRate, 1);
    audio.currentTime = 1.4;
    play.click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(missNote(host).textContent, '');
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playCalls, 1);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0.2);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.playCalls, 1);
    return new Promise(function (resolve) {
      setTimeout(resolve, QuizRunner.HEAR_TAP_MISS_NOTE_MS + 40);
    });
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    audio.currentTime = 1.1;
    buttonByText(host, PLAY).click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 0.5);
    assert.strictEqual(missNote(host).hidden, true);
    return flushPlay();
  }).then(function () {
    const audio = audioNode(session.host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playCalls, 2);
    assert.strictEqual(audio.playbackRate, 0.5);
  });
});

test('a tap before playback starts is not scored, even when the first 播放 is blocked', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz, { blockPlays: 1 });
  return flushPlay().then(function () {
    const host = session.host;
    const audio = audioNode(host);
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(missNote(host).hidden, true);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual(audio.playbackRate, 1);
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    assert.strictEqual(find(host, function (node) { return node.className === 'hear-tap-sentence'; }).hidden, true);
    assert.strictEqual(missNote(host).textContent, '');
    assert.strictEqual(audio.playbackRate, 1);
    buttonByText(host, PLAY).click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playbackRate, 1);
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playCalls, 2);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 2);
    assert.strictEqual(missNote(host).textContent, MISS_HALF);
  });
});

test('a tap inside the window reveals only the mixed sentence, and the next sentence waits at 1.0×', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz);
  return flushPlay().then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.ok(audio);
    assert.strictEqual(audio.controls, false);
    assert.strictEqual(audio.src, quiz.items[0].file);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(audio.playbackRate, 1);
    assert.ok(visibleText(host).indexOf(INSTRUCTION) !== -1);
    assert.ok(visibleText(host).indexOf(TARGET) !== -1);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(visibleText(host).indexOf(MIXED[0]), -1);
    assert.strictEqual(buttonByText(host, NEXT).hidden, true);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(sentence.textContent, '');
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playbackRate, 1);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual(missNote(host).hidden, false);
    assert.strictEqual(missNote(host).textContent, MISS_HALF);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    assert.ok(visibleText(host).indexOf(MISS_HALF) !== -1);
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.playCalls, 1);
    walk(host, function (node) {
      assert.ok(String(node.className || '').indexOf('q42-fail') === -1);
      assert.ok(String(node.className || '').indexOf('q43-fail') === -1);
    });
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.paused, false);
    assert.strictEqual(audio.playbackRate, 0.5);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.25);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 2);
    assert.strictEqual(missNote(host).textContent, MISS_QUARTER);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = 0.2;
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.25);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 3);
    assert.strictEqual(missNote(host).textContent, MISS_QUARTER);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = WINDOWS[0][0];
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, false);
    assert.strictEqual(sentence.textContent, MIXED[0]);
    assert.strictEqual(visibleText(host).indexOf(quiz.items[0].sentence), -1);
    assert.ok(visibleText(host).indexOf(MIXED[0]) !== -1);
    FULL_YUE.forEach(function (line) {
      assert.strictEqual(visibleText(host).indexOf(line), -1, line);
    });
    assert.strictEqual(buttonByText(host, BUTTON).hidden, true);
    assert.strictEqual(buttonByText(host, NEXT).hidden, false);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(session.passed.n, 0);
    assert.ok(visibleText(host).indexOf('極之') === -1);
    audio.currentTime = 0.8;
    buttonByText(host, PLAY).click();
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(sentence.textContent, MIXED[0]);
    assert.strictEqual(sentence.hidden, false);
    buttonByText(host, NEXT).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.src, quiz.items[1].file);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.currentTime, 0);
    assert.strictEqual(audio.playCalls || 0, 0);
    assert.strictEqual(audio.playbackRate, 1);
    assert.strictEqual(Number(buttonByText(host, BUTTON).getAttribute('data-rate')), 1);
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(visibleText(host).indexOf(MIXED[1]), -1);
    assert.strictEqual(session.passed.n, 0);
    audio.currentTime = WINDOWS[1][1];
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.hidden, true);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playbackRate, 1);
    buttonByText(host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    audio.currentTime = WINDOWS[1][1];
    buttonByText(host, BUTTON).click();
    const sentence = find(host, function (node) { return node.className === 'hear-tap-sentence'; });
    assert.strictEqual(sentence.textContent, MIXED[1]);
    assert.strictEqual(sentence.hidden, false);
    assert.strictEqual(visibleText(host).indexOf(quiz.items[1].sentence), -1);
    buttonByText(host, NEXT).click();
    const feedback = find(host, function (node) {
      return String(node.className || '').split(/\s+/).indexOf('quiz-feedback') !== -1;
    });
    assert.strictEqual(feedback.textContent, '正確！');
    return new Promise(function (resolve) { setTimeout(resolve, 450); });
  }).then(function () {
    assert.strictEqual(session.passed.n, 1);
  });
});

test('the clip ending with no tap is a miss and stays stopped until 播放', function () {
  const quiz = loadQuiz();
  const session = runQuiz(quiz);
  return flushPlay().then(function () {
    const audio = audioNode(session.host);
    assert.strictEqual((audio.listeners.ended || []).length, 0);
    assert.strictEqual(audio.paused, true);
    buttonByText(session.host, PLAY).click();
    return flushPlay();
  }).then(function () {
    const audio = audioNode(session.host);
    const ended = (audio.listeners.ended || []).slice();
    assert.strictEqual(ended.length, 1);
    assert.strictEqual(audio.paused, false);
    ended[0]();
    return flushPlay();
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
    assert.strictEqual((audio.listeners.ended || []).length, 0);
    assert.strictEqual(visibleText(host).indexOf(READING), -1);
    assert.strictEqual(find(host, function (node) { return node.className === 'hear-tap-sentence'; }).hidden, true);
    assert.strictEqual(missNote(host).hidden, false);
    assert.strictEqual(missNote(host).textContent, MISS_HALF);
    assert.strictEqual(buttonByText(host, PLAY).hidden, true);
    buttonByText(host, BUTTON).click();
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.playCalls, 1);
    return new Promise(function (resolve) {
      setTimeout(resolve, QuizRunner.HEAR_TAP_MISS_NOTE_MS + 40);
    });
  }).then(function () {
    const host = session.host;
    const audio = audioNode(host);
    assert.strictEqual(missNote(host).hidden, true);
    assert.strictEqual(missNote(host).textContent, '');
    assert.strictEqual(buttonByText(host, PLAY).hidden, false);
    assert.strictEqual(audio.playbackRate, 0.5);
    assert.strictEqual(audio.paused, true);
    assert.strictEqual(audio.playCalls, 1);
  });
});

test('the play button is a tappable bottom-center pill and the page cache is bumped', function () {
  const css = read('css/app.css');
  const ruleAt = css.indexOf('.quiz-feedback.q42-fail');
  const rule = css.slice(ruleAt, ruleAt + 800);
  assert.ok(rule.indexOf('.hear-tap-play') !== -1);
  assert.ok(rule.indexOf('.hear-tap-miss') !== -1);
  assert.ok(rule.indexOf('position: fixed') !== -1 && rule.indexOf('position: fixed') < 280);
  assert.ok(rule.indexOf('left: 50%') !== -1);
  assert.ok(rule.indexOf('border-radius: 999px') !== -1 && rule.indexOf('border-radius: 999px') < 520);
  const playRule = css.slice(css.indexOf('.hear-tap-play {'));
  assert.ok(playRule.indexOf('pointer-events: auto') !== -1 && playRule.indexOf('pointer-events: auto') < 80);
  assert.ok(playRule.indexOf('touch-action: manipulation') !== -1);
  assert.ok(playRule.indexOf('min-height: 44px') !== -1);
  assert.ok(read('group.html').indexOf('js/quiz-runner.js?v=20261221piece') !== -1);
  assert.ok(read('group.html').indexOf('css/app.css?v=20261221semai') !== -1);
  assert.ok(read('group.html').indexOf('20261216q44') === -1);
  assert.ok(read('group.html').indexOf('20261220q51n12') === -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q44-hear-tap-') !== -1") !== -1);
  assert.ok(read('js/group.js').indexOf("return '?v=" + CACHE + "'") !== -1);
  assert.ok(read('js/group.js').indexOf("file.indexOf('q44-hear-tap-') !== -1) return '?v=20261216q7step'") === -1);
});


test('eight more Q44 quizzes keep their draft windows and mixed sentences', function () {
  assert.ok(!fs.existsSync(path.join(root, 'data/quizzes/q44-hear-tap-miotoshiteshimau-v1.json')));
  const manifest = JSON.parse(read('data/manifest.json'));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q44-hear-tap-miotoshiteshimau-v1';
  }));
  assert.ok(fs.existsSync(path.join(root, 'data/quizzes/q45-miotoshiteshimau-object-description-to-meaning-v1.json')));
  assert.ok(!manifest.quizzes.some(function (meta) {
    return meta.quiz_id === 'q45-miotoshiteshimau-object-description-to-meaning-v1' ||
      meta.objective === 'object_description_to_meaning';
  }));
  REST.forEach(function (spec) {
    const rel = 'data/quizzes/' + spec.id + '.json';
    const quiz = JSON.parse(read(rel));
    const raw = read(rel);
    assert.strictEqual(quiz.quiz_id, spec.id);
    assert.strictEqual(quiz.objective, 'hear_and_tap');
    assert.strictEqual(quiz.q_number, 'Q44');
    assert.strictEqual(quiz.official_objective_id, null);
    assert.strictEqual(quiz.chunk.id, spec.chunkId);
    assert.strictEqual(quiz.chunk.text, spec.writing);
    assert.strictEqual(quiz.target_writing, spec.writing);
    assert.strictEqual(quiz.show_reading, false);
    assert.strictEqual(quiz.instruction, INSTRUCTION);
    assert.strictEqual(quiz.draw_count, 2);
    assert.deepStrictEqual(quiz.rates, [1, 0.5, 0.25]);
    assert.strictEqual(quiz.ear_checked, false);
    assert.strictEqual(quiz.cantonese_translation, null);
    assert.strictEqual(quiz.items.length, 5);
    assert.ok(!manifest.quizzes.some(function (meta) { return meta.quiz_id === spec.id; }));
    assert.ok(manifest.quizzes.some(function (meta) { return meta.quiz_id === QUIZ_ID && meta.objective === 'hear_and_tap'; }));
    quiz.items.forEach(function (item, i) {
      const expect = spec.items[i];
      assert.strictEqual(item.n, i + 1);
      assert.strictEqual(path.basename(item.file), expect.file);
      assert.ok(item.file.indexOf('audio/q44-') === 0, item.file);
      const bytes = fs.readFileSync(path.join(root, item.file));
      assert.strictEqual(crypto.createHash('sha256').update(bytes).digest('hex'), expect.sha256);
      assert.strictEqual(bytes.slice(0, 4).toString('ascii'), 'RIFF');
      assert.strictEqual(item.valid_file_start, expect.start);
      assert.strictEqual(item.valid_file_end, expect.end);
      assert.ok(item.valid_file_end > item.valid_file_start);
      assert.strictEqual(item.mixed_sentence, expect.mixed);
      assert.notStrictEqual(item.mixed_sentence, expect.full);
      assert.notStrictEqual(item.mixed_sentence, item.sentence);
      assert.strictEqual(raw.indexOf(expect.full), -1, spec.id + ' ' + (i + 1));
      assert.ok(item.sentence.indexOf(spec.writing) !== -1 || item.sentence.indexOf('店では') !== -1, item.sentence);
    });
    const slides = QuizRunner.hearTapSlides(quiz, function () { return 0; });
    const listenFirst = spec.id === 'q44-hear-tap-semai-v1' || spec.id === 'q44-hear-tap-rojino-v1' || spec.id === 'q44-hear-tap-okuni-v1';
    const hearSlides = listenFirst ? slides.slice(1) : slides;
    if (spec.id === 'q44-hear-tap-semai-v1') {
      assert.strictEqual(slides.length, 3);
      assert.strictEqual(slides[0].type, 'hear_tap_listen');
      assert.strictEqual(quiz.chunk_audio, 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-semai.mp3');
    } else if (spec.id === 'q44-hear-tap-rojino-v1') {
      assert.strictEqual(slides.length, 3);
      assert.strictEqual(slides[0].type, 'hear_tap_listen');
      assert.strictEqual(quiz.chunk_audio, 'https://raw.githubusercontent.com/larryleungtsz/flashcard-app/03207c8ba3aaf48c0dc161abdc69d9c595a8fae0/audio/chunk-rojino.mp3');
    } else if (spec.id === 'q44-hear-tap-okuni-v1') {
      assert.strictEqual(slides.length, 3);
      assert.strictEqual(slides[0].type, 'hear_tap_listen');
      assert.strictEqual(quiz.chunk_audio, 'audio/chunk-okuni-start-earlier.mp3');
    } else {
      assert.strictEqual(slides.length, 2);
    }
    assert.notStrictEqual(hearSlides[0].n, hearSlides[1].n);
    hearSlides.forEach(function (slide) {
      assert.strictEqual(slide.target_writing, spec.writing);
      assert.strictEqual(slide.instruction, INSTRUCTION);
      assert.strictEqual(slide.type, 'hear_and_tap');
    });
  });
  const semai = JSON.parse(read('data/quizzes/q44-hear-tap-semai-v1.json'));
  assert.ok(semai.items[2].mixed_sentence.indexOf('控制部') !== -1);
  const hissori = JSON.parse(read('data/quizzes/q44-hear-tap-hissorito-v1.json'));
  assert.ok(hissori.items[3].mixed_sentence.indexOf('Coffee Money') !== -1);
  const sukoshi = JSON.parse(read('data/quizzes/q44-hear-tap-sukoshidemo-v1.json'));
  assert.ok(sukoshi.items[2].mixed_sentence.indexOf('只要') !== -1);
  const mise = JSON.parse(read('data/quizzes/q44-hear-tap-misede-v1.json'));
  assert.ok(mise.items[4].sentence.indexOf('この店では') !== -1);
  assert.ok(mise.items[4].mixed_sentence.indexOf('店では') !== -1);
  const session = runQuiz(semai);
  const host = session.host;
  const target = find(host, function (node) { return node.className === 'hear-tap-target'; });
  assert.strictEqual(target.textContent, '狭い');
  assert.strictEqual(visibleText(host).indexOf('極く'), -1);
  assert.strictEqual(visibleText(host).indexOf('せまい'), -1);
  const audio = audioNode(host);
  assert.strictEqual(audio.paused, true);
  assert.strictEqual(audio.playCalls || 0, 0);
  assert.strictEqual(audio.playbackRate, 1);
  buttonByText(host, BUTTON).click();
  assert.strictEqual(audio.playCalls || 0, 0);
  assert.strictEqual(missNote(host).hidden, true);
  assert.strictEqual(missNote(host).textContent, '');
});


runQueue().then(function () {
  if (failed.length) {
    console.error(failed.length + ' failed');
    process.exit(1);
  }
  console.log('hear-and-tap tests passed');
});

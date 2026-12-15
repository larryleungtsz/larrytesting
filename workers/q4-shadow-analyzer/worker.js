/**
 * Q4 word_shadowing_025 analyzer. Separate from q34-test-site-relay.
 * GEMINI_API_KEY is a Worker secret. It is not in this file.
 * If the secret is missing, the response is not_configured.
 * This file does not invent a pronunciation comment.
 */

export const MODEL = 'gemini-3.8-flash';
export const SHARED_QUIZ_ID = 'shadow-025-chashu-shittori-8-v1';
export const CHASHU_SENTENCE = '叉焼はめっちゃしっとりしてて、味も濃厚。ちょっと焦げ目もある。';

const ALLOWED_ORIGINS = new Set(['https://larryleungtsz.github.io']);
const DEMO_HOST = 'raw.githubusercontent.com';
const DEMO_PREFIX = '/larryleungtsz/flashcard-app/';
const MAX_BODY_CHARS = 3000000;
const MAX_DEMO_BYTES = 2000000;
const STATUSES = { close: true, retry: true, unclear: true };

const recentHits = [];

function corsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
  if (ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin) },
  });
}

function logEvent(fields) {
  try {
    console.log(JSON.stringify(fields));
  } catch (err) { /* logging must not change the response */ }
}

export function sentenceForPrompt(quizId, sentence) {
  const text = String(sentence || '').trim();
  if (quizId === SHARED_QUIZ_ID) return '';
  if (text === CHASHU_SENTENCE) return '';
  return text;
}

function oneLine(value) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return text.length > 180 ? text.slice(0, 180) : text;
}

function looksLikeScore(text) {
  return /\d+\s*%/.test(text) || /百分/.test(text) || /\/\s*100/.test(text);
}

export function acceptModelAnalysis(raw) {
  let data = raw;
  if (typeof raw === 'string') {
    try { data = JSON.parse(raw); } catch (err) {
      return { ok: false, error: 'invalid_model_output' };
    }
  }
  if (!data || typeof data !== 'object' || !STATUSES[data.status]) {
    return { ok: false, error: 'invalid_model_output' };
  }
  const comment = oneLine(data.comment);
  const hint = oneLine(data.hint);
  if (!comment || !hint || looksLikeScore(comment) || looksLikeScore(hint)) {
    return { ok: false, error: 'rejected_result' };
  }
  return { ok: true, status: data.status, comment, hint };
}

export function buildPrompt(fields) {
  const target = String((fields && fields.target) || '');
  const sentence = sentenceForPrompt(fields && fields.quizId, fields && fields.sentence);
  const lines = [
    '你係日語跟讀教練。評語同提示用廣東話。',
    '第一段音訊係原版示範。檔案本身係正常語速。網站只用 playbackRate 0.25 慢播。學習者可能跟住慢讀。讀得慢、成段較長、或者母音只係因為慢讀而被拉長，都唔好當成讀錯。',
    '第二段音訊先係學習者最後一次跟讀。只評呢一次。',
    '目標字書面係「' + target + '」。冇提供假名讀音。唔好因為冇假名就當學習者讀錯，亦唔好自己作一個假名當標準答案。對照示範音同書面字。',
    '唔好解釋個字嘅意思。唔好打分數，唔好百分比，唔好數字評分。',
    'status 只可以係 close、retry、unclear。close 表示讀得幾準。retry 表示差少少，建議再試。unclear 表示聽唔清楚或者似讀錯字。',
    'comment 係一句短粵語，講最關鍵嘅發音分別。hint 係一句短粵語，講下次可以點試。',
    '如果第二段係靜音、雜音或者聽唔到目標字，status 用 unclear。',
  ];
  if (sentence) {
    lines.push('語境句只供對照，唔好當學習者要讀完整句：「' + sentence + '」。');
  } else {
    lines.push('呢題冇可靠嘅句子語境。唔好假設任何例句，只比較目標字同兩段音。');
  }
  return lines.join('\n');
}

function allowedDemoUrl(value) {
  try {
    const url = new URL(String(value || ''));
    if (url.protocol !== 'https:' || url.username || url.password) return false;
    if (url.hostname !== DEMO_HOST) return false;
    if (!url.pathname.startsWith(DEMO_PREFIX)) return false;
    return /\.(mp3|wav|m4a|ogg)$/i.test(url.pathname);
  } catch (err) {
    return false;
  }
}

function demoMime(url) {
  const path = String(url || '').toLowerCase();
  if (path.endsWith('.wav')) return 'audio/wav';
  if (path.endsWith('.ogg')) return 'audio/ogg';
  if (path.endsWith('.m4a')) return 'audio/mp4';
  return 'audio/mpeg';
}

function learnerMime(value) {
  const base = String(value || '').toLowerCase().split(';')[0].trim();
  if (base === 'audio/mp3') return 'audio/mpeg';
  if (
    base === 'audio/wav' ||
    base === 'audio/webm' ||
    base === 'audio/mp4' ||
    base === 'audio/mpeg' ||
    base === 'audio/ogg'
  ) {
    return base;
  }
  return '';
}

function bytesToBase64(bytes) {
  let out = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(out);
}

function demoCache() {
  try {
    if (typeof caches !== 'undefined' && caches && caches.default) return caches.default;
  } catch (err) { /* node tests have no Worker cache */ }
  return null;
}

async function loadDemo(url) {
  const cache = demoCache();
  const key = new Request(url, { method: 'GET' });
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return new Uint8Array(await hit.arrayBuffer());
  }
  const res = await fetch(url);
  if (!res || !res.ok) return null;
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (!bytes.byteLength || bytes.byteLength > MAX_DEMO_BYTES) return null;
  if (cache) {
    try {
      await cache.put(key, new Response(bytes, { headers: { 'Content-Type': demoMime(url) } }));
    } catch (err) { /* a cache miss next time is still a valid analysis */ }
  }
  return bytes;
}

function rateOk() {
  const now = Date.now();
  while (recentHits.length && now - recentHits[0] > 60000) recentHits.shift();
  if (recentHits.length >= 20) return false;
  recentHits.push(now);
  return true;
}

function modelText(payload) {
  const parts = payload &&
    payload.candidates &&
    payload.candidates[0] &&
    payload.candidates[0].content &&
    payload.candidates[0].content.parts;
  if (!Array.isArray(parts)) return '';
  let text = '';
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i] || parts[i].thought || typeof parts[i].text !== 'string') continue;
    text += parts[i].text;
  }
  return text;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      if (!ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, origin);
    if (!ALLOWED_ORIGINS.has(origin)) return json({ error: 'forbidden' }, 403, origin);
    if (!env || !env.GEMINI_API_KEY) {
      logEvent({ event: 'q4_analyze', error: 'not_configured' });
      try { if (request.body && request.body.cancel) request.body.cancel(); } catch (err) { /* ignore */ }
      return json({ error: 'not_configured' }, 503, origin);
    }

    const declared = Number(request.headers.get('Content-Length') || '0');
    if (declared > MAX_BODY_CHARS) return json({ error: 'too_large' }, 413, origin);

    let data;
    try {
      data = await request.json();
    } catch (err) {
      return json({ error: 'invalid_json' }, 400, origin);
    }

    const quizId = data && typeof data.quiz_id === 'string' ? data.quiz_id : '';
    const target = data && typeof data.target === 'string' ? data.target.trim() : '';
    const demoUrl = data && typeof data.demo_url === 'string' ? data.demo_url : '';
    const audio = data && typeof data.audio === 'string' ? data.audio : '';
    const mime = learnerMime(data && data.mime);
    const sentence = sentenceForPrompt(quizId, data && data.sentence);
    if (!quizId || !target || !demoUrl || !audio || !mime) {
      return json({ error: 'missing_fields' }, 400, origin);
    }
    if (!allowedDemoUrl(demoUrl)) return json({ error: 'invalid_demo' }, 400, origin);
    if (audio.length > 2200000) return json({ error: 'too_large' }, 413, origin);
    if (!rateOk()) return json({ error: 'rate_limited' }, 429, origin);

    let demo;
    try {
      demo = await loadDemo(demoUrl);
    } catch (err) {
      logEvent({ event: 'q4_analyze', error: 'demo_unavailable', quiz_id: quizId });
      return json({ error: 'demo_unavailable' }, 502, origin);
    }
    if (!demo) {
      logEvent({ event: 'q4_analyze', error: 'demo_unavailable', quiz_id: quizId });
      return json({ error: 'demo_unavailable' }, 502, origin);
    }

    const prompt = buildPrompt({ quizId, target, sentence });
    const modelBody = {
      contents: [{
        role: 'user',
        parts: [
          { text: prompt },
          { text: '第一段音訊係正常語速嘅原版示範。' },
          { inlineData: { mimeType: demoMime(demoUrl), data: bytesToBase64(demo) } },
          { text: '第二段音訊係學習者最後一次跟讀。可能讀得慢，唔好因為慢就當錯。' },
          { inlineData: { mimeType: mime, data: audio } },
        ],
      }],
      generationConfig: {
        thinkingConfig: { thinkingLevel: 'LOW' },
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['close', 'retry', 'unclear'] },
            comment: { type: 'string' },
            hint: { type: 'string' },
          },
          required: ['status', 'comment', 'hint'],
        },
      },
    };

    let modelRes;
    try {
      modelRes = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': env.GEMINI_API_KEY,
          },
          body: JSON.stringify(modelBody),
        }
      );
    } catch (err) {
      logEvent({ event: 'q4_analyze', error: 'model_failed', quiz_id: quizId });
      return json({ error: 'model_failed' }, 502, origin);
    }
    if (!modelRes || !modelRes.ok) {
      logEvent({ event: 'q4_analyze', error: 'model_failed', quiz_id: quizId, status: modelRes && modelRes.status });
      return json({ error: 'model_failed' }, 502, origin);
    }

    let modelJson;
    try {
      modelJson = await modelRes.json();
    } catch (err) {
      return json({ error: 'invalid_model_output' }, 502, origin);
    }
    const accepted = acceptModelAnalysis(modelText(modelJson));
    if (!accepted.ok) {
      logEvent({ event: 'q4_analyze', error: accepted.error, quiz_id: quizId });
      return json({ error: accepted.error }, 502, origin);
    }
    logEvent({ event: 'q4_analyze', ok: true, quiz_id: quizId, status: accepted.status });
    return json({
      ok: true,
      status: accepted.status,
      comment: accepted.comment,
      hint: accepted.hint,
    }, 200, origin);
  },
};

const ALLOWED_ORIGIN = 'https://captainamiri7-dotcom.github.io';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MAX_COUNT = 20;

// Finds every key named GROQ_API_KEY, GROQ_API_KEY_2, GROQ_API_KEY_3, and so on
function getKeys() {
  return Object.keys(process.env)
    .filter((name) => /^GROQ_API_KEY(_\d+)?$/.test(name))
    .sort((a, b) => keyNumber(a) - keyNumber(b))
    .map((name) => process.env[name])
    .filter(Boolean);
}

function keyNumber(name) {
  const match = name.match(/_(\d+)$/);
  return match ? parseInt(match[1], 10) : 1;
}

// Tries each key in turn. Moves to the next key if one fails or is rate-limited.
async function callGroq(payload) {
  const keys = getKeys();
  if (keys.length === 0) {
    return { ok: false, status: 500, text: 'No Groq keys are set in Vercel' };
  }

  let last = { ok: false, status: 502, text: 'No key succeeded' };

  for (let i = 0; i < keys.length; i++) {
    try {
      const r = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${keys[i]}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const text = await r.text();
      if (r.ok) {
        return { ok: true, status: r.status, text: text, keyUsed: i + 1 };
      }
      last = { ok: false, status: r.status, text: text, keyUsed: i + 1 };
    } catch (e) {
      last = { ok: false, status: 502, text: 'Could not reach Groq', keyUsed: i + 1 };
    }
  }

  return last;
}

// Removes code fences the AI sometimes adds around JSON
function cleanJson(text) {
  return String(text || '').replace(/```json|```/gi, '').trim();
}

// Keeps only questions that have the exact shape the app needs
function validQuestions(list) {
  return list.filter((q) =>
    q &&
    typeof q.question === 'string' &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((o) => typeof o === 'string') &&
    Number.isInteger(q.answer) &&
    q.answer >= 0 &&
    q.answer <= 3 &&
    typeof q.explanation === 'string'
  );
}

// Asks the AI for a number of questions and returns the valid ones
async function generate(topic, difficulty, need, model) {
  const prompt =
    `Create exactly ${need} multiple-choice quiz questions about "${topic}" at ${difficulty} level. ` +
    'Return only JSON in this shape: ' +
    '{"questions":[{"question":"...","options":["A","B","C","D"],"answer":0,"explanation":"..."}]}. ' +
    'Each question must have exactly 4 options. "answer" is the index (0 to 3) of the correct option. ' +
    'The explanation is one or two sentences. Make sure the answer index matches the correct option. ' +
    'Use proper mathematical notation, such as x^2 for powers and a square root symbol where needed.';

  const result = await callGroq({
    model: model,
    messages: [
      { role: 'system', content: 'You write accurate educational quiz questions. Reply with JSON only.' },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' },
    reasoning_effort: 'low',
    temperature: 0.4,
    max_tokens: 8000
  });

  if (!result.ok) return { error: result };

  try {
    const data = JSON.parse(result.text);
    const message = data.choices[0].message;
    const content = cleanJson(message.content);
    if (!content) {
      return { error: { ok: false, status: 502, text: 'The AI ran out of room before writing the questions' } };
    }
    const parsed = JSON.parse(content);
    const list = Array.isArray(parsed.questions) ? parsed.questions : [];
    return { questions: validQuestions(list) };
  } catch (e) {
    return { error: { ok: false, status: 502, text: 'AI returned an unreadable answer' } };
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

  if (req.method === 'GET') {
    if (req.query && req.query.test === '1') {
      return testGroq(model, res);
    }
    return res.status(200).json({
      status: 'ok',
      service: 'scholy-quiz',
      keyCount: getKeys().length
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  const topic = String(body.topic || '').trim().slice(0, 80);
  const difficulty = ['Easy', 'Intermediate', 'Advanced'].includes(body.difficulty)
    ? body.difficulty
    : 'Easy';
  const count = Math.min(Math.max(parseInt(body.count, 10) || 5, 1), MAX_COUNT);

  if (topic.length < 2) {
    return res.status(400).json({ error: 'Please enter a topic' });
  }

  // Ask for the full number. If the AI returns fewer, ask for the shortfall (up to 3 tries).
  let collected = [];
  let lastError = null;

  for (let attempt = 0; attempt < 3 && collected.length < count; attempt++) {
    const need = count - collected.length;
    const result = await generate(topic, difficulty, need, model);

    if (result.error) {
      lastError = result.error;
      continue;
    }

    for (const q of result.questions) {
      const key = q.question.trim().toLowerCase();
      const already = collected.some((c) => c.question.trim().toLowerCase() === key);
      if (!already) collected.push(q);
    }
  }

  if (collected.length === 0) {
    const e = lastError || { status: 502, text: 'No valid questions were produced' };
    return res.status(502).json({
      error: 'AI service unavailable',
      groqStatus: e.status,
      detail: String(e.text || '').slice(0, 300)
    });
  }

  return res.status(200).json({
    topic,
    difficulty,
    source: 'ai',
    count: Math.min(collected.length, count),
    questions: collected.slice(0, count)
  });
};

// Sends one tiny request through the key list and reports whether an answer came back
async function testGroq(model, res) {
  const result = await callGroq({
    model: model,
    messages: [{ role: 'user', content: 'Reply with the word OK' }],
    reasoning_effort: 'low',
    max_tokens: 300
  });

  let answer = '';
  try {
    answer = JSON.parse(result.text).choices[0].message.content || '';
  } catch (e) {}

  return res.status(200).json({
    ok: result.ok && answer.trim().length > 0,
    groqStatus: result.status,
    keyCount: getKeys().length,
    keyUsed: result.keyUsed || null,
    answer: answer.trim().slice(0, 50),
    detail: result.ok ? '' : result.text.slice(0, 300)
  });
      }

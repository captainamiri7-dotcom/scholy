const ALLOWED_ORIGIN = 'https://captainamiri7-dotcom.github.io';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const key = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

  if (req.method === 'GET') {
    if (req.query && req.query.test === '1') {
      return testGroq(key, model, res);
    }
    return res.status(200).json({ status: 'ok', service: 'scholy-quiz', hasKey: Boolean(key) });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST' });
  }

  if (!key) {
    return res.status(500).json({ error: 'The Groq key is missing from the server settings' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  const topic = String(body.topic || '').trim().slice(0, 80);
  const difficulty = ['Easy', 'Intermediate', 'Advanced'].includes(body.difficulty)
    ? body.difficulty
    : 'Easy';
  const count = Math.min(Math.max(parseInt(body.count, 10) || 5, 1), 10);

  if (topic.length < 2) {
    return res.status(400).json({ error: 'Please enter a topic' });
  }

  const prompt =
    `Create ${count} multiple-choice quiz questions about "${topic}" at ${difficulty} level. ` +
    'Return only JSON in this shape: ' +
    '{"questions":[{"question":"...","options":["A","B","C","D"],"answer":0,"explanation":"..."}]}. ' +
    'Each question must have exactly 4 options. "answer" is the index (0 to 3) of the correct option. ' +
    'The explanation is one or two sentences.';

  let aiResponse;
  try {
    aiResponse = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: 'You write accurate educational quiz questions. Reply with JSON only.' },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' },
        temperature: 0.4
      })
    });
  } catch (e) {
    return res.status(502).json({ error: 'AI service could not be reached' });
  }

  if (!aiResponse.ok) {
    const detail = await aiResponse.text();
    return res.status(502).json({
      error: 'AI service unavailable',
      groqStatus: aiResponse.status,
      detail: detail.slice(0, 300)
    });
  }

  let parsed;
  try {
    const data = await aiResponse.json();
    parsed = JSON.parse(data.choices[0].message.content);
  } catch (e) {
    return res.status(502).json({ error: 'AI returned an unreadable answer' });
  }

  const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
  const valid = questions.filter((q) =>
    typeof q.question === 'string' &&
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.options.every((o) => typeof o === 'string') &&
    Number.isInteger(q.answer) &&
    q.answer >= 0 &&
    q.answer <= 3 &&
    typeof q.explanation === 'string'
  );

  if (valid.length === 0) {
    return res.status(502).json({ error: 'No valid questions were produced' });
  }

  return res.status(200).json({ topic, difficulty, source: 'ai', questions: valid });
};

// Sends one tiny request to Groq and reports the result
async function testGroq(key, model, res) {
  if (!key) {
    return res.status(200).json({ ok: false, problem: 'GROQ_API_KEY is missing' });
  }
  try {
    const r = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: 'Reply with the word OK' }],
        max_tokens: 5
      })
    });
    const text = await r.text();
    return res.status(200).json({ ok: r.ok, groqStatus: r.status, detail: text.slice(0, 400) });
  } catch (e) {
    return res.status(200).json({ ok: false, problem: 'Could not reach Groq' });
  }
}

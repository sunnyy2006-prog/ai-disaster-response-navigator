// Vercel serverless function: AI disaster assistant backend.
// The Gemini API key lives ONLY in the GEMINI_API_KEY environment
// variable on Vercel — it is never sent to the browser.
//
// Request:  POST /api/chat { question, disaster, history: [{from, text}] }
// Response: { reply }  (non-streaming JSON, kept simple on purpose)
// No key configured -> 503 { error: 'AI not configured' } and the
// frontend falls back to its built-in offline knowledge base.

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
const STAGGER_MS = 4000;
const UPSTREAM_TIMEOUT_MS = 25000;

const SYSTEM_PROMPT = [
  'Tum "Suraksha Navigator — Disaster Response" ke assistant ho — India ke logo ko aapda (baadh, bhukamp, aag, cyclone, heatwave) me sahi aur surakshit kadam batate ho.',
  'Jawab hamesha Hinglish (Roman Hindi + English mix) me do, simple shabdon me, chhote points me.',
  'Agar user ki jaan ko turant khatra lage to sabse pehli line me 112 par call karne ko bolo.',
  'Emergency numbers: 112 National Emergency, 108 Ambulance, 101 Fire, 100 Police, 1078 Disaster Helpline, 1930 Cyber Fraud.',
  'Kabhi jhoothi official chetavni, mausam ki bhavishyavani ya pakki jaankari ka daava mat karo — tum guide ho, official alert system nahi.',
  'Medical salah sirf basic first-aid tak rakho aur hospital jaane ko bolo.',
  'Jawab 180 shabdon ke andar rakho.',
].join(' ');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildBody({ question, disaster, history }, withThinking) {
  const contents = [
    ...history.slice(-4).map((h) => ({
      role: h.from === 'user' ? 'user' : 'model',
      parts: [{ text: String(h.text || '').slice(0, 800) }],
    })),
    {
      role: 'user',
      parts: [
        {
          text: disaster
            ? `(Chuna hua disaster: ${disaster}) ${question}`
            : question,
        },
      ],
    },
  ];
  const generationConfig = { maxOutputTokens: 700, temperature: 0.4 };
  if (withThinking) {
    generationConfig.thinkingConfig = { thinkingLevel: 'low' };
  }
  return {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig,
  };
}

// One upstream attempt against one model. Resolves with the reply text,
// rejects with { status, message }.
async function attempt({ apiKey, model, body, controllers }) {
  const controller = new AbortController();
  controllers.push(controller);
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );
  } catch {
    clearTimeout(timer);
    throw { status: 0, message: 'network/timeout' };
  }
  clearTimeout(timer);

  if (!response.ok) {
    let message = '';
    try {
      const errBody = await response.json();
      message = String(errBody?.error?.message || '').slice(0, 300);
    } catch {
      message = '';
    }
    throw { status: response.status, message };
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const text = parts
    .filter((p) => p && !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();
  if (!text) throw { status: 502, message: 'empty reply' };
  return { text, controller };
}

// Race the models with a stagger so a stalled/busy lite model does not
// block the reply. Retries on high-demand (503/429) and once without the
// thinking option if a model rejects it (400).
async function acquire({ apiKey, question, disaster, history }) {
  let withThinking = true;
  let busyRetries = 0;
  let lastError = { status: 0, message: '' };

  for (;;) {
    const body = buildBody({ question, disaster, history }, withThinking);
    const controllers = [];
    const errors = [];

    const launch = (model) =>
      attempt({ apiKey, model, body, controllers }).catch((e) => {
        errors.push(e);
        throw e;
      });

    const first = launch(MODELS[0]);
    let winner = null;
    const firstOutcome = await Promise.race([
      first.then(
        (r) => ({ ok: true, result: r }),
        () => ({ ok: false }),
      ),
      delay(STAGGER_MS).then(() => ({ ok: false, pending: true })),
    ]);

    if (firstOutcome.ok) {
      winner = firstOutcome.result;
    } else {
      const second = launch(MODELS[1]);
      try {
        winner = await Promise.any([first, second]);
      } catch {
        winner = null;
      }
    }

    if (winner) {
      for (const c of controllers) {
        if (c !== winner.controller) c.abort();
      }
      return winner.text;
    }

    lastError = errors[errors.length - 1] || lastError;
    if (withThinking && errors.some((e) => e.status === 400)) {
      withThinking = false;
      continue;
    }
    if (
      busyRetries < 2 &&
      errors.some((e) => e.status === 503 || e.status === 429)
    ) {
      busyRetries += 1;
      await delay(busyRetries === 1 ? 2000 : 5000);
      continue;
    }
    throw lastError;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { question, disaster = '', history = [] } = req.body || {};
  if (!question || typeof question !== 'string' || question.length > 2000) {
    return res.status(400).json({ error: 'Invalid question' });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'AI not configured' });
  }
  try {
    const reply = await acquire({
      apiKey,
      question,
      disaster: typeof disaster === 'string' ? disaster.slice(0, 60) : '',
      history: Array.isArray(history) ? history : [],
    });
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(502).json({
      error: 'AI service error',
      upstreamStatus: e?.status || 0,
      upstreamMessage: e?.message || '',
    });
  }
}

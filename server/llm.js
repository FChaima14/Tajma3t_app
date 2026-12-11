// One function to call the language model. Pick the provider with env variables (see .env.example).
const A = process.env.ANTHROPIC_API_KEY;
const O = process.env.OPENAI_API_KEY;
const MODEL = process.env.LLM_MODEL;

export const hasAI = Boolean((A || O) && MODEL);

export async function complete({ system, user, maxTokens = 1200 }) {
  if (!hasAI) throw new Error('No AI key or model configured');
  if (A) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': A, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] })
    });
    if (!r.ok) throw new Error('Anthropic ' + r.status + ' ' + (await r.text()).slice(0, 200));
    const j = await r.json();
    return j.content.map((c) => c.text || '').join('');
  }
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + O },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] })
  });
  if (!r.ok) throw new Error('OpenAI ' + r.status + ' ' + (await r.text()).slice(0, 200));
  const j = await r.json();
  return j.choices[0].message.content;
}

// Models sometimes wrap JSON in text or code fences: take the first {...} block.
export function parseJSON(text) {
  const s = text.indexOf('{');
  const e = text.lastIndexOf('}');
  if (s < 0 || e < s) throw new Error('No JSON in model answer');
  return JSON.parse(text.slice(s, e + 1));
}

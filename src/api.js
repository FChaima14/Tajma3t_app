// Talks to the server when it exists; otherwise everything runs in the page (hosted demo).
let health = null;

async function call(path, body, timeout = 12000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch('api/' + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctl.signal
    });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

export async function getHealth() {
  if (health) return health;
  try {
    health = await call('health', undefined, 2500);
  } catch {
    health = { ok: false, ai: false };
  }
  return health;
}

// Each AI call returns null on any failure, so the caller falls back to the scripted answer.
export async function aiAsk(message, lang) {
  if (!(await getHealth()).ai) return null;
  try { return await call('ask', { message, lang }); } catch { return null; }
}
export async function aiBrief(answers, lang) {
  if (!(await getHealth()).ai) return null;
  try { return await call('brief', { answers, lang }); } catch { return null; }
}
export async function aiLetter(caseData, lang) {
  if (!(await getHealth()).ai) return null;
  try { return (await call('letter', { caseData, lang }, 20000)).text; } catch { return null; }
}

// Case store: on the server when it runs (citizen and lawyer can be on two devices), else in memory.
export const store = {
  async create(c) {
    if ((await getHealth()).ok) { try { return await call('cases', c); } catch { /* fall through */ } }
    return { ...c, id: String(Date.now()) };
  },
  async update(id, patch) {
    if ((await getHealth()).ok) {
      try {
        await fetch('api/cases/' + id, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(patch) });
      } catch { /* ignore */ }
    }
  },
  async list() {
    if (!(await getHealth()).ok) return null;
    try { return await call('cases'); } catch { return null; }
  },
  async reset() {
    if ((await getHealth()).ok) { try { await call('reset', {}); } catch { /* ignore */ } }
  }
};

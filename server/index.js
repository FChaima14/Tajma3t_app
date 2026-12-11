// Tajmaât API: AI routes + an in-memory case store shared by the citizen app and the lawyer desk.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

// Load .env without an extra package.
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
const { hasAI } = await import('./llm.js');
const ai = await import('./ai.js');

const app = express();
app.use(express.json({ limit: '5mb' }));

const wrap = (fn) => async (req, res) => {
  if (!hasAI) return res.status(503).json({ error: 'no_ai' });
  try {
    res.json(await fn(req.body || {}));
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'ai_failed' });
  }
};

app.get('/api/health', (req, res) => res.json({ ok: true, ai: hasAI }));
app.post('/api/ask', wrap((b) => ai.ask(String(b.message || '').slice(0, 2000), b.lang)));
app.post('/api/brief', wrap((b) => ai.brief(b)));
app.post('/api/letter', wrap((b) => ai.letter(b)));

// Cases: kept in memory, enough for a demo on one server.
let cases = [];
app.get('/api/cases', (req, res) => res.json(cases));
app.post('/api/cases', (req, res) => {
  const c = { ...req.body, id: String(Date.now()) };
  cases.unshift(c);
  res.json(c);
});
app.patch('/api/cases/:id', (req, res) => {
  const c = cases.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).end();
  Object.assign(c, req.body);
  res.json(c);
});
app.post('/api/reset', (req, res) => {
  cases = [];
  res.json({ ok: true });
});

// In production, serve the built app.
const dist = path.join(root, 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Tajmaât API on http://localhost:${port} · AI ${hasAI ? 'on' : 'off (scripted demo answers)'}`));

// The AI layer: classify a question, answer only from the corpus, build the brief, draft the letter.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { complete, parseJSON } from './llm.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'corpus');
const corpus = {};
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  corpus[c.domain] = c.chunks;
}

const LANG = { fr: 'French', ar: 'Modern Standard Arabic' };

const ROUTER = `You route questions for an Algerian legal and administrative guide.
Return JSON only: {"intent": "procedure" | "law" | "out_of_scope", "domain": "s12" | "labor" | "property" | "none"}.
- procedure: an Algerian administrative procedure (documents, offices, forms).
- law: rights or obligations under Algerian law.
- out_of_scope: anything not about Algerian law or administration (other countries, sport, weather, chit-chat).
Domains available: s12 (birth certificate 12S/S12, civil status), labor (work contract, dismissal), property (buying or selling real estate, notary). Use "none" if no domain fits.`;

export async function ask(message, lang = 'fr') {
  const route = parseJSON(await complete({ system: ROUTER, user: message, maxTokens: 100 }));
  if (route.intent === 'out_of_scope') return { type: 'refusal' };
  const chunks = corpus[route.domain];
  if (!chunks || !chunks.length) return { type: 'no_source' };

  const system = `You are Tajmaât, a guide to Algerian administration and law. Answer in ${LANG[lang] || 'French'}.
Use ONLY the sources below. If they do not answer the question, return {"type":"no_source"}.
Never invent articles, costs, delays or documents. If a detail is not in the sources, leave it out.
You give legal information, not legal advice.
Return JSON only, with this shape:
{"type": "procedure" | "law",
 "tag": "short topic label",
 "summary": "2 to 3 plain sentences",
 "steps": ["..."],            (procedure only, may be empty)
 "documents": ["..."],        (procedure only, may be empty)
 "confidence": "high" | "medium" | "low",
 "sources": [{"title": "...", "ref": "...", "date": "...", "url": "..."}],
 "next": "fill_form" | "questions" | null}
Use next = "fill_form" for the S12 procedure, "questions" when the user describes a dismissal.

SOURCES:
${chunks.map((c) => `[${c.title} | ${c.ref} | ${c.date} | ${c.url}]\n${c.text}`).join('\n\n')}`;

  return parseJSON(await complete({ system, user: message }));
}

export async function brief({ answers, lang = 'fr', client = 'Yasmine BENSALEM', wilaya = 'Blida' }) {
  const system = `You write a short case brief for an Algerian labor lawyer, in ${LANG[lang] || 'French'}.
Use only the facts given. Do not invent dates, names or facts; write [à préciser] when something is unknown.
Return JSON only: {"facts": ["..."], "parties": "...", "wants": "...", "articles": "Loi n° 90-11, art. 73 et 73-4", "open_questions": ["...", "..."]}`;
  const user = `Client: ${client}, wilaya of ${wilaya}. Dismissed after 6 years in the company.
Answers: ${JSON.stringify(answers)}`;
  return parseJSON(await complete({ system, user }));
}

export async function letter({ caseData, lang = 'fr' }) {
  const system = `You are drafting, for an Algerian lawyer, a first formal notice (mise en demeure) to an employer after a dismissal, in ${LANG[lang] || 'French'}.
Base it only on the brief. Cite only Law 90-11 articles 73 and 73-4. Keep placeholders like [Employeur] for unknown facts.
Return plain text only: place and date, subject, body, signature.`;
  return { text: await complete({ system, user: JSON.stringify(caseData) }) };
}

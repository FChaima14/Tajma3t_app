// Demo shell: the citizen phone and the lawyer desk side by side, sharing one case.
import { useEffect, useState } from 'react';
import { T } from './i18n.js';
import { findPro } from './data.js';
import { scriptedAnswer, scriptedBrief, scriptedLetter, byKey } from './scripted.js';
import { aiAsk, aiBrief, aiLetter, getHealth, store } from './api.js';
import { Home, Assistant, Form, Pros, Consent, Dossier, Tabs } from './Citizen.jsx';
import Desk from './Desk.jsx';

const now = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const TAB = { home: 'home', assistant: 'assistant', form: 'assistant', pros: 'pros', consent: 'pros', dossier: 'dossier' };

function fresh() {
  return { screen: 'home', msgs: [], left: 12, answers: {}, kind: 'lawyer', picked: 'ar', share: { docs: true, phone: false }, consent: false, checked: { nom: true, prenom: true }, formDone: false, brief: null, kase: null };
}

export default function App() {
  const [lang, setLang] = useState('ar');
  const [s, setS] = useState(fresh);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState('citizen');
  const [health, setHealth] = useState({ ok: false, ai: false });
  const t = T[lang];
  const set = (p) => setS((x) => ({ ...x, ...(typeof p === 'function' ? p(x) : p) }));

  useEffect(() => { getHealth().then(setHealth); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  // With a server, the case lives there: poll it so a lawyer on another device sees it too.
  const [serverCases, setServerCases] = useState(null);
  useEffect(() => {
    if (!health.ok) return;
    const tick = async () => {
      const list = await store.list();
      if (!list) return;
      setServerCases(list);
      setS((x) => (x.kase ? { ...x, kase: list.find((c) => c.id === x.kase.id) || x.kase } : x));
    };
    tick();
    const id = setInterval(tick, 2500);
    return () => clearInterval(id);
  }, [health.ok]);

  const go = (screen, kind) => {
    set((x) => ({ screen, kind: kind || x.kind, picked: kind && kind !== x.kind ? (kind === 'notary' ? 'nb' : 'ar') : x.picked }));
    if (screen === 'consent') makeBrief();
  };

  async function ask(text) {
    if (busy) return;
    set((x) => ({ screen: 'assistant', msgs: [...x.msgs, { role: 'me', text }], left: Math.max(0, x.left - 1) }));
    setBusy(true);
    const [ai] = await Promise.all([aiAsk(text, lang), new Promise((r) => setTimeout(r, 700))]);
    const data = ai && ai.type ? (ai.type === 'refusal' || ai.type === 'no_source' ? { _k: ai.type } : ai) : scriptedAnswer(text);
    set((x) => ({ msgs: [...x.msgs, { role: 'bot', data }] }));
    setBusy(false);
  }

  async function makeBrief() {
    set({ brief: null });
    const ai = await aiBrief(s.answers, lang);
    set({ brief: ai || { scripted: true } });
  }

  function patchCase(id, p) {
    set((x) => (x.kase && x.kase.id === id ? { kase: { ...x.kase, ...p } } : {}));
    setServerCases((l) => (l ? l.map((c) => (c.id === id ? { ...c, ...p } : c)) : l));
    store.update(id, p);
  }

  async function sendBrief() {
    const c = await store.create({ status: 'shared', lawyerId: s.picked, brief: s.brief, answers: s.answers, share: s.share, sharedAt: now(), messages: [] });
    set({ kase: c, screen: 'dossier' });
    setServerCases((l) => (l ? [c, ...l] : l));
  }

  const actions = {
    read: (id) => patchCase(id, { status: 'read', readAt: now() }),
    accept: (id) => patchCase(id, { status: 'accepted', acceptedAt: now() }),
    decline: (id) => patchCase(id, { status: 'declined' }),
    message: (id, text) => {
      const c = cases.find((x) => x.id === id);
      patchCase(id, { messages: [...(c?.messages || []), { text, at: now() }] });
    },
    letter: async (c) => {
      const lawyerName = findPro(lang, c.lawyerId).name;
      const text = (await aiLetter({ brief: c.brief, answers: c.answers, lawyerName }, lang)) || scriptedLetter(lang, { ...c, lawyerName });
      patchCase(c.id, { letter: text });
      return text;
    }
  };

  // A scripted brief is rebuilt in the current language; an AI brief stays as written.
  const showBrief = (b, answers) => (!b || b.scripted ? scriptedBrief(lang, answers) : b);
  const cases = (serverCases ?? (s.kase ? [s.kase] : [])).map((c) => ({ ...c, brief: showBrief(c.brief, c.answers) }));

  async function reset() {
    await store.reset();
    setServerCases(health.ok ? [] : null);
    setS(fresh());
  }

  const ctx = {
    t, lang, go, ask, busy, ...s, brief: s.brief && showBrief(s.brief, s.answers),
    setAnswer: (i, v) => set((x) => ({ answers: { ...x.answers, [i]: v } })),
    setKind: (kind) => set({ kind }), setPicked: (picked) => set({ picked }),
    setShare: (share) => set({ share }), setConsent: (consent) => set({ consent }),
    setChecked: (checked) => set({ checked }), setFormDone: (formDone) => set({ formDone }),
    sendBrief, withdraw: () => s.kase && patchCase(s.kase.id, { status: 'withdrawn' })
  };
  const lawyerName = s.kase ? findPro(lang, s.kase.lawyerId).name : '';
  const Screen = { assistant: Assistant, form: Form, pros: Pros, consent: Consent, dossier: Dossier }[s.screen];

  return (
    <div dir={t.dir}>
      <div className="bar">
        <div className="in">
          <div><b>{t.app}</b> <small>{t.demoBar}</small></div>
          <div className="ctl">
            <span className={'pill' + (health.ai ? ' on' : '')}>{health.ai ? t.aiOn : t.aiOff}</span>
            <div className="seg2" role="group" aria-label="Langue">
              <button type="button" aria-pressed={lang === 'fr'} onClick={() => setLang('fr')}>FR</button>
              <button type="button" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>ع</button>
            </div>
            <div className="seg2 views" role="group">
              <button type="button" aria-pressed={view === 'citizen'} onClick={() => setView('citizen')}>{t.citizen}</button>
              <button type="button" aria-pressed={view === 'lawyer'} onClick={() => setView('lawyer')}>{t.lawyer}</button>
            </div>
            <button type="button" className="ghost" onClick={reset}>{t.reset}</button>
          </div>
        </div>
      </div>
      <main className="stage" data-v={view}>
        <section className="phone" aria-label={t.citizen}>
          <div className="screen">
            {s.screen === 'home' ? <Home t={t} go={go} ask={ask} left={s.left} kase={s.kase} lawyerName={lawyerName} /> : <Screen ctx={ctx} />}
            <Tabs t={t} tab={TAB[s.screen]} go={go} />
          </div>
        </section>
        <Desk t={t} lang={lang} cases={cases} actions={actions} />
      </main>
    </div>
  );
}

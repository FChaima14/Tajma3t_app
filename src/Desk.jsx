// The lawyer web app: brief inbox, case view, accept, message the client, draft the formal notice.
import { useEffect, useState } from 'react';
import { findPro, answerText } from './data.js';

export default function Desk({ t, lang, cases, actions }) {
  const live = cases.filter((c) => c.status !== 'withdrawn');
  const [sel, setSel] = useState(null);
  const [msg, setMsg] = useState('');
  const [letter, setLetter] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [copied, setCopied] = useState(false);
  const c = live.find((x) => x.id === sel);

  useEffect(() => { setMsg(t.defaultMsg); }, [t, sel]);
  useEffect(() => { if (!live.length) { setSel(null); setLetter(''); } }, [live.length]);
  useEffect(() => { if (sel === null && live[0]) open(live[0]); }, [live.length]); // auto-open a new brief

  function open(x) {
    setSel(x.id);
    setLetter(x.letter || '');
    if (x.status === 'shared') actions.read(x.id);
  }
  async function draft() {
    setDrafting(true);
    const text = await actions.letter(c);
    setLetter(text);
    setDrafting(false);
  }
  const pro = c && findPro(lang, c.lawyerId);
  const sentMsg = c?.messages?.length > 0;

  return (
    <section className="desk" aria-label={t.lawyer}>
      <div className="dh"><div><b>{t.deskTitle}</b>{pro && <span> · {pro.name}</span>}</div><span>{t.deskSub}</span></div>
      <div className="dbody">
        <aside className="inbox">
          <h3 className="lbl" style={{ margin: '4px 4px 2px' }}>{t.inbox}</h3>
          {live.length === 0 && <div className="wait">{t.deskWait}</div>}
          {live.map((x) => (
            <button type="button" key={x.id} className="item" aria-pressed={x.id === sel} onClick={() => open(x)}>
              {x.status === 'shared' && <span className="new">{t.newTag}</span>}
              <b>{t.caseTitle}</b><small>{t.clientShort} · {t.wilaya} · {t.now}</small>
            </button>
          ))}
          {t.oldCases.map(([a, b]) => (
            <button type="button" key={a} className="item" aria-pressed={sel === a} onClick={() => setSel(a)}><b>{a}</b><small>{b}</small></button>
          ))}
        </aside>
        <div className="case">
          {!sel && <div className="empty"><p>{t.deskEmpty}</p></div>}
          {sel && !c && <><h2>{sel}</h2><p className="small">{t.oldNote}</p></>}
          {c && (
            <>
              <h2>{t.caseTitle} · {t.client}</h2>
              <div className="metas"><span>{t.wilaya}</span><span>{t.critLawyer[0]}</span><span>{t.consentGiven} · {c.sharedAt}</span></div>
              <div className="grid2">
                <div className="box"><h3 className="lbl">{t.secFacts}</h3><ul>{c.brief.facts.map((f) => <li key={f}>{f}</li>)}</ul></div>
                <div className="box"><h3 className="lbl">{t.secParties}</h3><p>{c.brief.parties}</p><h3 className="lbl" style={{ marginTop: 10 }}>{t.secWants}</h3><p>{c.brief.wants}</p></div>
                <div className="box"><h3 className="lbl">{t.secArticles}</h3><p>{c.brief.articles}</p><h3 className="lbl" style={{ marginTop: 10 }}>{t.secOpen}</h3><ul>{c.brief.open_questions.map((f) => <li key={f}>{f}</li>)}</ul></div>
                <div className="box"><h3 className="lbl">{t.youShare}</h3><ul>{answerText(lang, c.answers).map((x) => <li key={x.q}>{x.q} <b>{x.a}</b></li>)}{c.share?.docs && <li>{t.shareDocs}</li>}</ul></div>
              </div>
              <div className="acts">
                {c.status === 'declined' ? <span className="ok">{t.declinedMsg}</span>
                  : c.status !== 'accepted' ? (
                    <>
                      <button type="button" className="btn" onClick={() => actions.accept(c.id)}>{t.accept}</button>
                      <button type="button" className="btn line" onClick={() => actions.decline(c.id)}>{t.decline}</button>
                    </>
                  ) : <span className="ok">{t.accepted}</span>}
              </div>
              {c.status === 'accepted' && (
                <>
                  <div style={{ display: 'grid', gap: 8 }}>
                    <h3 className="lbl">{t.msgClient}</h3>
                    <textarea rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} disabled={sentMsg} />
                    <div className="acts"><button type="button" className="btn" disabled={sentMsg || !msg.trim()} onClick={() => actions.message(c.id, msg)}>{sentMsg ? t.msgSent : t.sendMsg}</button></div>
                  </div>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {!letter && <div className="acts"><button type="button" className="btn" onClick={draft} disabled={drafting}>{drafting ? t.drafting : t.draftBtn}</button></div>}
                    {letter && (
                      <>
                        <h3 className="lbl">{t.draftTitle}</h3>
                        <textarea rows={16} value={letter} onChange={(e) => setLetter(e.target.value)} />
                        <div className="acts">
                          <button type="button" className="btn" onClick={() => navigator.clipboard?.writeText(letter).then(() => setCopied(true), () => {})}>{copied ? t.copied : t.copy}</button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

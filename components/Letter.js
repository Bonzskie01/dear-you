'use client';
import { useEffect, useRef, useState } from 'react';
import { THEMES, FONTS } from '@/lib/themes';

const BOKEH = Array.from({ length: 9 }, (_, i) => ({
  left: (i * 29 + 5) % 100, top: (i * 43 + 10) % 90, size: 90 + (i % 4) * 55, delay: -i * 3.1, dur: 16 + (i % 3) * 6,
}));
const HEARTS = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 8) % 96, delay: (i * 0.9) % 8, dur: 9 + (i % 5) * 2, size: 14 + (i % 4) * 6,
}));

export default function Letter({ data, preview = false }) {
  const [revealed, setRevealed] = useState(false);
  const [hearted, setHearted] = useState(false);
  const [count, setCount] = useState(data.heart_count || 0);
  const [reacting, setReacting] = useState(false);
  const [reactionError, setReactionError] = useState('');
  useEffect(() => {
    if (!preview && data.slug) {
      try { setHearted(localStorage.getItem(`letter-heart-${data.slug}`) === '1'); } catch {}
    }
  }, [preview, data.slug]);
  async function sendHeart() {
    if (hearted || reacting || !data.slug) return;
    setReacting(true); setReactionError('');
    try {
      const res = await fetch('/api/reactions', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({slug:data.slug})});
      const j = await res.json().catch(() => null);
      if (!res.ok || !Number.isInteger(j?.count)) throw new Error('Could not send your heart. Try again.');
      setCount(j.count); setHearted(true);
      try { localStorage.setItem(`letter-heart-${data.slug}`, '1'); } catch {}
    } catch(e) { setReactionError(e.message); } finally { setReacting(false); }
  }
  const [stage, setStage] = useState('closed'); // closed -> opening -> open
  const t = THEMES[data.theme] || THEMES.rose;
  const vars = {
    '--bg': t.bg, '--paper': t.paper, '--ink': t.ink, '--env': t.env,
    '--accent': data.accent || t.accent,
    '--font': (FONTS[data.font] || FONTS.hand).css,
  };
  const timers = useRef([]);
  const busy = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const openIt = () => {
    if (busy.current) return;
    busy.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStage('finished');
      
      return;
    }
    setStage('unsealing');
    timers.current = [setTimeout(() => setStage('opening'), 250), setTimeout(() => setStage('rising'), 1100)];
    timers.current.push(setTimeout(() => setStage('open'), 2350), setTimeout(() => setStage('finished'), 3000));
  };
  const replay = () => {
    timers.current.forEach(clearTimeout); timers.current = []; busy.current = false;
    setRevealed(false); setStage('closed'); window.scrollTo({top:0, behavior:'auto'});
  };
  const shown = preview || stage === 'open' || stage === 'finished';

  return (
    <main className={`stage letter-stage ${preview ? 'is-preview' : ''}`} style={vars}>
      {data.bg_image && <div className="bgphoto" style={{ backgroundImage: `url("${data.bg_image}")` }} aria-hidden="true" />}
      <div className="bokeh" aria-hidden="true">
        {BOKEH.map((b, i) => (
          <span key={i} style={{ left: `${b.left}%`, top: `${b.top}%`, width: b.size, height: b.size, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }} />
        ))}
      </div>
      {data.hearts && (
        <div className="hearts" aria-hidden="true">
          {HEARTS.map((h, i) => (
            <span key={i} style={{ left: `${h.left}%`, animationDelay: `${h.delay}s`, animationDuration: `${h.dur}s`, fontSize: h.size }}>♥</span>
          ))}
        </div>
      )}

      {!preview && stage !== 'finished' && (
        <div className={`env-layer ${stage}`} aria-hidden={stage === 'open'}>
          <div className="env-scene">
            <div className="envelope">
              <div className="env-back" />
              <div className="env-card">
                <b>{data.title || `For ${data.to_name}`}</b>
                <i /><i /><i />
              </div>
              <div className="env-front"><span>For {data.to_name}</span></div>
              <div className="flap" />
              <button className="seal" onClick={openIt} aria-label="Open the letter" disabled={stage !== 'closed'}>{data.seal}</button>
            </div>
            <p className="hint">Tap the seal to open</p>
          </div>
        </div>
      )}

      {shown && (
        <article className="paper" tabIndex={-1}>
          {data.title && <h1>{data.title}</h1>}
          <p className="greet">Dear {data.to_name || (preview ? "your recipient" : "")},</p>
          <div className="body">{data.body || (preview ? "Your message will appear here…" : "")}</div>
          {data.photos?.length > 0 && (
            <div className="photos">
              {data.photos.map((u, i) => (
                <figure key={u} style={{ '--r': `${[-3, 2.5, -1.5][i % 3]}deg` }}><img src={u} alt="" loading="lazy" /></figure>
              ))}
            </div>
          )}
          <p className="sign">{data.from_name || (preview ? "Your name" : "")}</p>
          <section className="letter-ending" aria-label="After the letter">
            <span className="ending-heart" aria-hidden="true">♥</span>
            <h2>One more thing...</h2>
            <p>I hope this letter made you smile.</p>
            {data.surprise && <><button type="button" onClick={() => setRevealed(v => !v)} aria-expanded={revealed}>{revealed ? 'Hide surprise' : 'Reveal a little surprise'}</button>{revealed && <div className="surprise-message">{data.surprise}</div>}</>}
            {!preview && <>
              <button type="button" className="ending-primary" disabled={hearted || reacting} onClick={sendHeart}>{hearted ? '♥ Heart sent!' : reacting ? 'Sending…' : '♥ Send a heart back'}</button>
              <p aria-live="polite">{count} {count === 1 ? 'heart' : 'hearts'} received</p>
              {reactionError && <p role="alert">{reactionError}</p>}
              <a href={`/create?${new URLSearchParams({replyTo:data.from_name,replyFrom:data.to_name})}`}>Write a reply</a>
              <button type="button" onClick={replay}>Read the letter again</button>
            </>}
            <small>Made with love, just for you.</small>
          </section>
          <span className="stamp" aria-hidden="true">{data.seal}</span>
        </article>
      )}
    </main>
  );
}

'use client';
import { useEffect, useRef, useState } from 'react';
import Surprise from './Surprise';
import ReadingReveal from './ReadingReveal';
import { THEMES, FONTS } from '@/lib/themes';

const BOKEH = Array.from({ length: 9 }, (_, i) => ({
  left: (i * 29 + 5) % 100, top: (i * 43 + 10) % 90, size: 90 + (i % 4) * 55, delay: -i * 3.1, dur: 16 + (i % 3) * 6,
}));
const HEARTS = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 37 + 8) % 96, delay: (i * 0.9) % 8, dur: 9 + (i % 5) * 2, size: 14 + (i % 4) * 6,
}));

export default function Letter({ data, preview = false, animatePreview = false }) {
  const [readDone, setReadDone] = useState(false);
  const [memories, setMemories] = useState([]);
  const [cycle, setCycle] = useState(0);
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
    setReadDone(false); setMemories([]); setCycle(v=>v+1); setStage('closed'); window.scrollTo({top:0, behavior:'auto'});
  };
  const shown = preview || stage === 'open' || stage === 'finished';

  const finishedReading = readDone || (preview && !animatePreview);
  const memoriesAllowed = finishedReading || data.reading_gate === false;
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
          <ReadingReveal key={cycle} data={data} active={preview || stage === 'finished'} instantPreview={preview && !animatePreview} preview={preview} onDone={setReadDone}/>
          {(finishedReading || data.reading_signature === false) && <p className="sign reading-sign">{data.from_name || (preview ? "Your name" : "")}</p>}
          {!memoriesAllowed && !!data.photos?.length && <p className="reading-lock">♥ Finish reading to unlock your memories.</p>}
          {memoriesAllowed && data.photos?.length > 0 && <section className="memory-section"><h2>Our little memories</h2><p>{data.photos.filter((u,i)=>memories.includes(i+':'+u)).length} of {data.photos.length} revealed</p><div className="memory-grid">{data.photos.map((u,i)=>{const id=i+':'+u; const open=memories.includes(id);return <div className="memory-card" key={id}>{open ? <a href={u} target="_blank" rel="noreferrer"><img src={u} alt={`Memory ${i+1}`} /></a> : <><span aria-hidden="true">💌</span><p>Memory {i+1}</p><button type="button" onClick={()=>setMemories(v=>[...v,id])}>Reveal photo</button></>}</div>})}</div></section>}
          {finishedReading && <section className="letter-ending" aria-label="After the letter">
            <span className="ending-heart" aria-hidden="true">♥</span>
            <h2>One more thing...</h2>
            <p>I hope this letter made you smile.</p>
            {data.surprise && data.surprise_type !== 'none' && <Surprise key={`${cycle}:${data.surprise_type}:${data.surprise}:${data.surprise_answer}`} data={data} locked={!!data.surprise_gate && !data.photos?.every((u,i)=>memories.includes(i+':'+u)) && !!data.photos?.length} />}

            {!preview && <>
              <button type="button" className="ending-primary" disabled={hearted || reacting} onClick={sendHeart}>{hearted ? '♥ Heart sent!' : reacting ? 'Sending…' : '♥ Send a heart back'}</button>
              <p aria-live="polite">{count} {count === 1 ? 'heart' : 'hearts'} received</p>
              {reactionError && <p role="alert">{reactionError}</p>}
              <a href={`/create?${new URLSearchParams({replyTo:data.from_name,replyFrom:data.to_name})}`}>Write a reply</a>
              <button type="button" onClick={replay}>Read the letter again</button>
            </>}
            <small>Made with love, just for you.</small>
          </section>}
          <span className="stamp" aria-hidden="true">{data.seal}</span>
        </article>
      )}
    </main>
  );
}

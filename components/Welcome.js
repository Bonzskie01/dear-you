'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { THEMES } from '@/lib/themes';

const STEPS = [
  { t: 'Write', d: 'Say what you have been meaning to say. Add who it is for and who it is from.' },
  { t: 'Make it yours', d: 'Pick colors, a handwriting style, and a wax seal. Add your photos as a background or inside the letter.' },
  { t: 'Send the link', d: 'Share one link. They tap the seal, the envelope opens, and your letter slides out.' },
];
const GLOWS = [[8, 12, 180], [70, 8, 140], [82, 58, 220], [14, 66, 160], [46, 84, 120]];

export default function Welcome() {
  const t = THEMES.rose;
  const vars = { '--bg': t.bg, '--paper': t.paper, '--ink': t.ink, '--env': t.env, '--accent': t.accent };
  const [stage, setStage] = useState('closed');
  const timers = useRef([]);
  const busy = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const play = () => {
    if (busy.current) return;
    busy.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStage('rising');
      timers.current.push(setTimeout(() => { setStage('closed'); busy.current = false; }, 1500));
      return;
    }
    setStage('unsealing');
    timers.current = [setTimeout(() => setStage('opening'), 250), setTimeout(() => setStage('rising'), 1100)];
    timers.current.push(setTimeout(() => setStage('resetting'), 4000), setTimeout(() => { setStage('closed'); busy.current = false; }, 4900));
  };

  return (
    <main className="stage welcome" style={vars}>
      <div className="bokeh" aria-hidden="true">
        {GLOWS.map(([l, tp, s], i) => (
          <span key={i} style={{ left: `${l}%`, top: `${tp}%`, width: s, height: s, animationDelay: `${-i * 3}s`, animationDuration: `${17 + i * 2}s` }} />
        ))}
      </div>

      <div className="w-wrap">
        <header className="w-top"><span className="w-mark">♥</span> Love Letter</header>

        <section className="w-hero">
          <div>
            <h1>Some things sound better on paper.</h1>
            <p className="w-lead">Write a love letter, add your photos, and send it as a link. When they open it, an envelope appears. They tap the wax seal and your words slide out.</p>
            <div className="w-cta">
              <Link href="/create" className="btn primary">Write a letter</Link>
            </div>
          </div>

          <div className="w-demo">
            <div className={`env-layer demo ${stage}`}>
              <div className="env-scene">
                <div className="envelope" role="button" tabIndex={0} aria-label="Preview the envelope opening" aria-disabled={stage !== 'closed'} onClick={play}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), play())}>
                  <div className="env-back" />
                  <div className="env-card"><b>Open when you miss me</b><i /><i /><i /></div>
                  <div className="env-front"><span>For you</span></div>
                  <div className="flap" />
                  <div className="seal">♥</div>
                </div>
                <p className="hint">{stage === 'closed' ? 'Tap the envelope to see how it opens' : ' '}</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.t}><span className="n">{i + 1}</span><h3>{s.t}</h3><p>{s.d}</p></li>
            ))}
          </ol>
          <div className="w-cta mid"><Link href="/create" className="btn primary">Start your letter</Link></div>
        </section>

        <footer className="w-foot">Each letter gets its own link, so only the people you send it to will see it.</footer>
      </div>
    </main>
  );
}

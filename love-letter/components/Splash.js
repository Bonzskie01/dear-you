'use client';
import { useEffect, useState } from 'react';
import LoadingMark from './LoadingMark';

// Shows once per browser tab session, then fades out.
export default function Splash() {
  const [phase, setPhase] = useState('show'); // show -> fade -> gone
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('splash-seen') === '1'; } catch {}
    if (seen) { setPhase('gone'); return; }
    const a = setTimeout(() => setPhase('fade'), 1700);
    const b = setTimeout(() => {
      setPhase('gone');
      try { sessionStorage.setItem('splash-seen', '1'); } catch {}
    }, 2300);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  if (phase === 'gone') return null;
  return (
    <div className={`splash ${phase}`} role="status" aria-live="polite">
      <LoadingMark />
    </div>
  );
}

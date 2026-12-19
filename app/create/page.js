'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Letter from '@/components/Letter';
import { THEMES, FONTS, SEALS, DEFAULTS, SURPRISES, REVEALS } from '@/lib/themes';

async function shrink(file, max) {
  const bmp = await createImageBitmap(file);
  const r = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
  try { c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); } finally { bmp.close(); }
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.82));
}

export default function Create() {
  const [f, setF] = useState(DEFAULTS);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.has('replyTo')) setF(p => ({ ...p, to_name: (q.get('replyTo') || '').slice(0,60), from_name: (q.get('replyFrom') || '').slice(0,60) }));
  }, []);
  const [previewCycle, setPreviewCycle] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const [up, setUp] = useState('');
  const pending = useRef(false);
  async function addImage(e, kind) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || pending.current) return;
    pending.current = true;
    setUp(kind); setErr('');
    try {
      const blob = await shrink(file, kind === 'bg' ? 1800 : 1200);
      if (!blob || blob.size > 1500000) throw new Error('Photo is too large or could not be converted. Try a smaller JPG or PNG.');
      const fd = new FormData(); fd.append('file', blob, 'photo.jpg');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.error || `Upload failed (${res.status}). Check the Vercel logs.`);
      if (typeof j?.url !== 'string' || !j.url) throw new Error('Upload returned no photo URL.');
      setF((p) => kind === 'bg' ? { ...p, bg_image: j.url } : { ...p, photos: [...p.photos, j.url].slice(0, 3) });
    } catch (x) { setErr(x.message || 'Could not add that photo. Use a JPG or PNG.'); }
    finally { setUp(''); pending.current = false; }
  }

  async function publish(e) {
    e.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setBusy(true); setErr(''); setLink('');
    try {
      const res = await fetch('/api/letters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const j = await res.json().catch(() => null);
      if (!res.ok) throw new Error(j?.error || `Server error (${res.status}). Check server logs.`);
      if (typeof j?.slug !== 'string' || !/^[a-z0-9_-]+$/i.test(j.slug)) throw new Error('Server returned an invalid letter link. Check server logs.');
      setLink(`${window.location.origin}/l/${j.slug}`);
    } catch (x) {
      setErr(x.message || 'Unable to save the letter.');
    } finally {
      setBusy(false); pending.current = false;
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="builder">
      <form className="panel" onSubmit={publish}>
        <Link href="/" className="back">← Welcome</Link>
        <h2>Write your letter</h2>
        <label>To<input placeholder="e.g. My love" value={f.to_name} onChange={set('to_name')} maxLength={60} required /></label>
        <label>From<input placeholder="e.g. Your name" value={f.from_name} onChange={set('from_name')} maxLength={60} required /></label>
        <label>Title<input placeholder="e.g. Open when you miss me" value={f.title} onChange={set('title')} maxLength={100} /></label>
        <label>Message<textarea rows={9} placeholder="Write what your heart wants to say..." value={f.body} onChange={set('body')} maxLength={5000} required /></label>

        <fieldset><legend>Letter reading experience</legend>
          <label>Text animation<select value={f.reading_effect} onChange={set('reading_effect')}>{Object.entries(REVEALS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
          <label>Animation speed<select value={f.reading_speed} onChange={set('reading_speed')}><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select></label>
          {Object.entries({reading_skip:'Allow skip animation',reading_sound:'Soft typing sound',reading_signature:'Reveal signature last',reading_gate:'Unlock photos after text reveal',reading_scroll:'Automatic scrolling'}).map(([k,v])=><label className="check" key={k}><input type="checkbox" checked={f[k]} onChange={set(k)}/>{v}</label>)}
          <button type="button" onClick={()=>setPreviewCycle(v=>v+1)}>Preview animation</button>
        </fieldset>
        <fieldset><legend>Customize your surprise</legend>
          <label>Surprise type<select value={f.surprise_type} onChange={set('surprise_type')}>{Object.entries(SURPRISES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
          {f.surprise_type !== 'none' && <>
            <label>Surprise title<input value={f.surprise_title} onChange={set('surprise_title')} maxLength={100} placeholder="A little something for you" /></label>
            <label>{f.surprise_type === 'jar' ? 'Love notes (one per line)' : 'Secret message'}<textarea rows={4} value={f.surprise} onChange={set('surprise')} maxLength={1000} placeholder="Write your surprise here..." /></label>
            {f.surprise_type === 'lock' && <><label>Secret question<input value={f.surprise_question} onChange={set('surprise_question')} maxLength={150} required={!!f.surprise.trim()} placeholder="When did we first meet?" /></label><label>Correct answer<input value={f.surprise_answer} onChange={set('surprise_answer')} maxLength={100} required={!!f.surprise.trim()} placeholder="Your shared answer" /></label></>}
            <label className="check"><input type="checkbox" checked={f.surprise_gate} onChange={set('surprise_gate')} /> Unlock after all photos</label>
            <label className="check"><input type="checkbox" checked={f.surprise_confetti} onChange={set('surprise_confetti')} /> Confetti</label>
            <label className="check"><input type="checkbox" checked={f.surprise_hearts} onChange={set('surprise_hearts')} /> Floating hearts</label>
          </>}
        </fieldset>

        <fieldset>
          <legend>Look</legend>
          <div className="row">
            {Object.entries(THEMES).map(([k, t]) => (
              <button type="button" key={k} className={`swatch ${f.theme === k ? 'on' : ''}`} onClick={() => setF({ ...f, theme: k, accent: '' })} style={{ background: t.paper, borderColor: t.accent }} title={t.label}>
                <i style={{ background: t.accent }} />{t.label}
              </button>
            ))}
          </div>
          <label>Handwriting
            <select value={f.font} onChange={set('font')}>
              {Object.entries(FONTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
          <label>Accent color
            <input type="color" value={f.accent || THEMES[f.theme].accent} onChange={set('accent')} />
          </label>
          <div className="row seals" role="group" aria-label="Seal">
            {SEALS.map((s) => (
              <button type="button" key={s} className={f.seal === s ? 'on' : ''} onClick={() => setF({ ...f, seal: s })} aria-label={`Seal ${s}`}>{s}</button>
            ))}
          </div>
          <label className="check"><input type="checkbox" checked={f.hearts} onChange={set('hearts')} /> Floating hearts</label>
        </fieldset>

        <fieldset>
          <legend>Photos</legend>
          <div className="photo-row">
            <span>Background photo</span>
            {f.bg_image && <img src={f.bg_image} alt="" className="thumb" />}
            <label className="filebtn">{up === 'bg' ? 'Uploading…' : f.bg_image ? 'Change' : 'Add'}<input type="file" disabled={busy || !!up} accept="image/*" onChange={(e) => addImage(e, 'bg')} hidden /></label>
            {f.bg_image && <button type="button" className="x" onClick={() => setF({ ...f, bg_image: '' })}>Remove</button>}
          </div>
          <div className="photo-row">
            <span>Inside the letter ({f.photos.length}/3)</span>
            {f.photos.map((u) => (
              <span key={u} className="thumbwrap"><img src={u} alt="" className="thumb" />
                <button type="button" className="x" aria-label="Remove photo" onClick={() => setF({ ...f, photos: f.photos.filter((p) => p !== u) })}>×</button></span>
            ))}
            {f.photos.length < 3 && <label className="filebtn">{up === 'in' ? 'Uploading…' : 'Add photo'}<input type="file" disabled={busy || !!up} accept="image/*" onChange={(e) => addImage(e, 'in')} hidden /></label>}
          </div>
        </fieldset>

        {err && <p className="err" role="alert">{err}</p>}
        <button className="primary" disabled={busy || !!up}>{busy ? 'Saving…' : 'Create shareable link'}</button>

        {link && (
          <div className="done">
            <p>Your letter is ready. Send this link:</p>
            <input readOnly value={link} onFocus={(e) => e.target.select()} />
            <div className="row">
              <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button>
              <a href={link} target="_blank" rel="noreferrer">Open letter</a>
            </div>
          </div>
        )}
      </form>

      <section className="preview" aria-label="Live preview">
        <Letter key={previewCycle} data={f} preview animatePreview={previewCycle>0} />
      </section>
    </div>
  );
}

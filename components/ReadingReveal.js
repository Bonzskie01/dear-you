'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
export default function ReadingReveal({data,active,instantPreview,preview,onDone}) {
  const mode=instantPreview?'instant':(data.reading_effect || 'instant');
  const body=data.body || (preview?'Your message will appear here…':'');
  const units=useMemo(()=>mode==='magic'?body.split(/(\s+)/).filter(Boolean):['paragraph','cinematic'].includes(mode)?body.split(/\n\s*\n/):Array.from(body),[body,mode]);
  const [n,setN]=useState(0),[intro,setIntro]=useState(0),[sound,setSound]=useState(false);
  const audio=useRef(null),tail=useRef(null);
  const done=active && (mode==='instant'||(intro===2&&n>=units.length));
  useEffect(()=>{setN(0);setIntro(0);onDone(false);},[body,mode,onDone]);
  useEffect(()=>{onDone(done);},[done,onDone]);
  useEffect(()=>()=>{audio.current?.close().catch(()=>{});},[]);
  function enableSound(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audio.current ||= new C();audio.current.resume().catch(()=>{});setSound(true);}catch{}}
  useEffect(()=>{
    if(!active||done||mode==='instant')return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setIntro(2);setN(units.length);return;}
    const factor=data.reading_speed==='slow'?1.6:data.reading_speed==='fast'?.5:1;
    if(intro<2){const id=setTimeout(()=>setIntro(v=>v+1),(mode==='cinematic'?650:120)*factor);return()=>clearTimeout(id);}
    if(mode==='paragraph'&&n>0)return;
    const delay=mode==='cinematic'?1000:mode==='magic'?100:mode==='paragraph'?0:/[.!?]/.test(units[n-1]||'')?300:mode==='hand'?48:30;
    const id=setTimeout(()=>{setN(v=>v+1);if(sound&&data.reading_sound&&audio.current?.state==='running'&&['type','hand'].includes(mode)){try{const c=audio.current,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=180;g.gain.setValueAtTime(.018,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.035);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.04);}catch{}}},delay*factor);
    return()=>clearTimeout(id);
  },[active,done,intro,n,units,mode,data.reading_speed,data.reading_sound,sound]);
  useEffect(()=>{if(!preview&&active&&data.reading_scroll!==false&&n%12===0&&n>0){const r=tail.current?.getBoundingClientRect();if(r&&r.bottom>window.innerHeight-45)tail.current.scrollIntoView({block:'nearest',behavior:'auto'});}},[n,active,preview,data.reading_scroll]);
  const visible=mode==='instant'?units:units.slice(0,n);
  return <section className={`reading-reveal reading-${mode}`}>
    {(mode==='instant'||intro>=1)&&data.title&&<h1 className="reading-intro">{data.title}</h1>}
    {(mode==='instant'||intro>=2)&&<p className="greet reading-intro">Dear {data.to_name||(preview?'your recipient':'')},</p>}
    <div className="body reading-body" aria-label="Letter message" aria-live="off">{mode==='instant'?body:mode==='magic'?visible.map((v,i)=><span key={i} className="reading-word">{v}</span>):['paragraph','cinematic'].includes(mode)?visible.map((v,i)=><p key={i} className="reading-paragraph">{v}</p>):visible.join('')}{active&&!done&&intro===2&&['type','hand'].includes(mode)&&<span className="reading-cursor" aria-hidden="true"/>}</div>
    <div ref={tail}/>
    {active&&!done&&<div className="reading-controls">{mode==='paragraph'&&intro===2&&n>0&&<button type="button" onClick={()=>setN(v=>v+1)}>Continue reading →</button>}{data.reading_skip!==false&&<button type="button" onClick={()=>{setIntro(2);setN(units.length);}}>Skip animation</button>}{data.reading_sound&&['type','hand'].includes(mode)&&<button type="button" onClick={()=>sound?setSound(false):enableSound()}>{sound?'Mute typing':'Enable typing sound'}</button>}</div>}
  </section>;
}

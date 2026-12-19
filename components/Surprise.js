'use client';
import {useState,useRef,useEffect} from 'react';
export default function Surprise({data,locked}) {
 const type=data.surprise_type||'gift';
 const [open,setOpen]=useState(false),[answer,setAnswer]=useState(''),[error,setError]=useState(''),[cells,setCells]=useState([]),[tiles,setTiles]=useState([2,0,3,1]),[selected,setSelected]=useState(-1),[note,setNote]=useState(-1),[holding,setHolding]=useState(false);
 const timer=useRef(null), dragging=useRef(false);
 const notes=data.surprise.split(/\n/).map(x=>x.trim()).filter(Boolean);
 const stop=()=>{clearTimeout(timer.current);timer.current=null;setHolding(false);};
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 function scratch(i){setCells(old=>old.includes(i)?old:[...old,i]);}
 useEffect(()=>{if(cells.length>=18)setOpen(true);},[cells]);
 function swap(i){if(selected<0){setSelected(i);return;} const next=[...tiles];[next[i],next[selected]]=[next[selected],next[i]];setTiles(next);setSelected(-1);if(next.every((v,j)=>v===j))setOpen(true);}
 function start(){if(timer.current)return;setHolding(true);timer.current=setTimeout(()=>{setOpen(true);stop();},3000);}
 if(locked)return <div className="surprise-play">🔒 Reveal all your memories to unlock the surprise.</div>;
 return <div className="surprise-play"><h3>{data.surprise_title||'A little something for you'}</h3>
 {!open && type==='gift' && <button type="button" className="gift-open" onClick={()=>setOpen(true)}><span>🎁</span>Open your gift</button>}
 {!open && type==='scratch' && <><p>Rub or tap the golden tiles to reveal your surprise.</p><div className="scratch-grid" onPointerDown={()=>{dragging.current=true;}} onPointerUp={()=>{dragging.current=false;}} onPointerCancel={()=>{dragging.current=false;}} onPointerLeave={()=>{dragging.current=false;}} onPointerMove={e=>{if(!dragging.current)return;const el=document.elementFromPoint(e.clientX,e.clientY);if(el?.dataset.scratch!==undefined)scratch(Number(el.dataset.scratch));}}>{Array.from({length:25},(_,i)=><button type="button" key={i} data-scratch={i} aria-label={`Scratch tile ${i+1}`} onPointerDown={()=>scratch(i)} onClick={()=>scratch(i)} className={cells.includes(i)?'scratched':''}>{cells.includes(i)?'♥':'✦'}</button>)}</div><p>{Math.min(100,Math.round(cells.length/18*100))}% unlocked</p></>}
 {!open && type==='hold' && <><p>Hold the heart for three seconds.</p><button type="button" className={`hold-heart ${holding?'holding':''}`} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);start();}} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();start();}}} onKeyUp={stop} onBlur={stop}>♥</button></>}
 {type==='jar' && <><button type="button" className="gift-open" disabled={note>=notes.length-1} onClick={()=>{setNote(v=>v+1);setOpen(true);}}><span>🫙</span>{note<0?'Pick a love note':'Pick another note'}</button><p>{note+1} / {notes.length} notes</p></>}
 {!open && type==='puzzle' && <><p>Swap two tiles to arrange them in order: 1, 2, 3, 4.</p><div className="love-puzzle">{tiles.map((v,i)=><button type="button" key={i} aria-pressed={selected===i} onClick={()=>swap(i)}>{['♥','♡','✿','✦'][v]} {v+1}</button>)}</div></>}
 {!open && type==='lock' && <><p>{data.surprise_question}</p><input aria-label="Secret answer" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Your answer"/><button type="button" onClick={()=>{if(answer.trim().toLowerCase()===String(data.surprise_answer).trim().toLowerCase()){setOpen(true);setError('');}else setError('Not quite. Try again!');}}>Unlock my heart</button>{error&&<p role="alert">{error}</p>}</>}
 {open && <div className="surprise-reveal" aria-live="polite">{(data.surprise_confetti!==false||data.surprise_hearts!==false)&&<div className="surprise-particles" aria-hidden="true">{Array.from({length:18},(_,i)=><span key={i} style={{left:`${i*37%100}%`,animationDelay:`${i%6*.12}s`}}>{data.surprise_hearts!==false&& (i%2===0||data.surprise_confetti===false)?'♥':'✦'}</span>)}</div>}<p>{type==='jar'?notes[note]:data.surprise}</p></div>}
 </div>;
}

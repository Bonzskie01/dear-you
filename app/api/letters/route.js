import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { db } from '@/lib/supabase';
import { THEMES, FONTS, SEALS, SURPRISES, REVEALS } from '@/lib/themes';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const PREFIX = () => `${process.env.SUPABASE_URL?.trim().replace(/\/+$/, '')}/storage/v1/object/public/letter-photos/`;
const okUrl = (u) => typeof u === 'string' && u.startsWith(PREFIX());
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

export async function POST(req) {
  let b;
  try { b = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return NextResponse.json({error:'Invalid request.'},{status:400});
  const body = clip(b.body, 5000);
  const to_name = clip(b.to_name, 60);
  const from_name = clip(b.from_name, 60);
  if (!body || !to_name || !from_name)
    return NextResponse.json({ error: 'Add who it is to, who it is from, and the message.' }, { status: 400 });

  const type = Object.hasOwn(SURPRISES,b.surprise_type) ? b.surprise_type : 'gift';
  if (type === 'lock' && clip(b.surprise,1000) && (!clip(b.surprise_question,150) || !clip(b.surprise_answer,100))) return NextResponse.json({error:'Add a question and answer.'},{status:400});
  const row = {
    slug: randomBytes(12).toString('hex'),
    to_name, from_name, body,
    title: clip(b.title, 100),
    reading_effect: Object.hasOwn(REVEALS,b.reading_effect) ? b.reading_effect : 'type',
    reading_speed: ['slow','normal','fast'].includes(b.reading_speed) ? b.reading_speed : 'normal',
    reading_skip: b.reading_skip !== false, reading_sound: b.reading_sound === true,
    reading_signature: b.reading_signature !== false, reading_gate: b.reading_gate !== false, reading_scroll: b.reading_scroll !== false,
    surprise: type === 'none' ? '' : clip(b.surprise, 1000),
    surprise_type: type, surprise_title: clip(b.surprise_title,100),
    surprise_question: type === 'lock' ? clip(b.surprise_question,150) : '',
    surprise_answer: type === 'lock' ? clip(b.surprise_answer,100) : '',
    surprise_gate: !!b.surprise_gate, surprise_confetti: b.surprise_confetti !== false, surprise_hearts: b.surprise_hearts !== false,
    theme: Object.hasOwn(THEMES,b.theme) ? b.theme : 'rose',
    font: Object.hasOwn(FONTS,b.font) ? b.font : 'hand',
    accent: /^#[0-9a-f]{6}$/i.test(b.accent) ? b.accent : null,
    seal: SEALS.includes(b.seal) ? b.seal : '♥',
    hearts: !!b.hearts,
    bg_image: okUrl(b.bg_image) ? b.bg_image : null,
    photos: Array.isArray(b.photos) ? b.photos.filter(okUrl).slice(0, 3) : [],
  };
  let error;
  try { ({ error } = await db().from('letters').insert(row)); }
  catch (e) { error = e; }
  if (error) {
    console.error('Save letter failed:', error.message || error);
    return NextResponse.json({ error: 'Could not save the letter. Check server logs.' }, { status: 500 });
  }
  return NextResponse.json({ slug: row.slug });
}

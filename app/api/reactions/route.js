import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
export const runtime = 'nodejs';
export async function POST(req) {
  try {
    const b = await req.json().catch(() => null);
    if (typeof b?.slug !== 'string' || !/^[a-z0-9_-]{1,64}$/i.test(b.slug)) return NextResponse.json({error:'Invalid letter.'},{status:400});
    const {data,error} = await db().rpc('add_letter_heart',{letter_slug:b.slug});
    if(error) throw error;
    if(data === null) return NextResponse.json({error:'Letter not found.'},{status:404});
    return NextResponse.json({count:data});
  } catch(e) { console.error('[REACTION ERROR]',e); return NextResponse.json({error:'Could not send heart.'},{status:500}); }
}

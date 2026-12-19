import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { db } from '@/lib/supabase';

export const runtime = 'nodejs';
export async function POST(req) {
  try {
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'No photo received.' }, { status: 400 });
  if (file.type !== 'image/jpeg') return NextResponse.json({ error: 'Photo must be a JPEG.' }, { status: 400 });
  if (file.size > 1_500_000) return NextResponse.json({ error: 'Photo is too large.' }, { status: 413 });

  const path = `${new Date().toISOString().slice(0, 7)}/${randomBytes(8).toString('hex')}.jpg`;
  const supa = db();
  const { error } = await supa.storage.from('letter-photos').upload(path, Buffer.from(await file.arrayBuffer()), {
    contentType: 'image/jpeg', cacheControl: '31536000',
  });
  if (error) return NextResponse.json({ error: 'Could not upload the photo. Did you run the storage SQL?' }, { status: 500 });
  const { data } = supa.storage.from('letter-photos').getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl });
  } catch (error) {
    console.error('[PHOTO UPLOAD ERROR]', error);
    return NextResponse.json({ error: 'Photo upload failed. Check server logs.' }, { status: 500 });
  }
}

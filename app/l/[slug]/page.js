import { notFound } from 'next/navigation';
import { db } from '@/lib/supabase';
import Letter from '@/components/Letter';

export const dynamic = 'force-dynamic';

async function get(slug) {
  const { data } = await db().from('letters').select('*').eq('slug', slug).maybeSingle();
  return data;
}
export async function generateMetadata({ params }) {
  const l = await get(params.slug);
  return { title: l ? `A letter for ${l.to_name}` : 'Letter not found', robots: { index: false } };
}
export default async function Page({ params }) {
  const l = await get(params.slug);
  if (!l) notFound();
  return <Letter data={l} />;
}

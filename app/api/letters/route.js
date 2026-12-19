import { NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { db } from '@/lib/supabase';
import { THEMES, FONTS, SEALS } from '@/lib/themes';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PREFIX = () => {
    const url = process.env.SUPABASE_URL
        ?.trim()
        .replace(/\/+$/, '');

    return url
        ? `${url}/storage/v1/object/public/letter-photos/`
        : null;
};

const okUrl = (url) => {
    const prefix = PREFIX();

    return Boolean(
        prefix &&
        typeof url === 'string' &&
        url.startsWith(prefix)
    );
};

const clip = (value, length) =>
    typeof value === 'string'
        ? value.trim().slice(0, length)
        : '';

export async function POST(req) {
    try {
        const b = await req.json().catch(() => null);

        if (!b || typeof b !== 'object' || Array.isArray(b)) {
            return NextResponse.json(
                { error: 'Invalid request.' },
                { status: 400 }
            );
        }

        const body = clip(b.body, 5000);
        const to_name = clip(b.to_name, 60);
        const from_name = clip(b.from_name, 60);

        if (!body || !to_name || !from_name) {
            return NextResponse.json(
                {
                    error: 'Add who it is to, who it is from, and the message.'
                },
                { status: 400 }
            );
        }

        const row = {
            slug: randomBytes(12).toString('hex'),

            to_name,
            from_name,
            body,

            title: clip(b.title, 100),

            theme: Object.hasOwn(THEMES, b.theme)
                ? b.theme
                : 'rose',

            font: Object.hasOwn(FONTS, b.font)
                ? b.font
                : 'hand',

            accent:
                typeof b.accent === 'string' &&
                /^#[0-9a-f]{6}$/i.test(b.accent)
                    ? b.accent
                    : null,

            seal: SEALS.includes(b.seal)
                ? b.seal
                : '♥',

            hearts: Boolean(b.hearts),

            bg_image: okUrl(b.bg_image)
                ? b.bg_image
                : null,

            photos: Array.isArray(b.photos)
                ? b.photos.filter(okUrl).slice(0, 3)
                : [],
        };

        const supabase = db();

        const { error } = await supabase
            .from('letters')
            .insert(row);

        if (error) {
            console.error('[LETTER DATABASE ERROR]', {
                code: error.code,
                message: error.message,
                details: error.details,
                hint: error.hint,
            });

            return NextResponse.json(
                {
                    error: 'Could not save the letter.',
                    code: error.code || 'DATABASE_ERROR',
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            slug: row.slug,
        });

    } catch (error) {
        console.error('[LETTER SERVER ERROR]', error);

        return NextResponse.json(
            {
                success: false,
                error: 'Unable to create the letter. Check the server logs.',
            },
            { status: 500 }
        );
    }
}
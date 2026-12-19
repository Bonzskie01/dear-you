import 'server-only';
import { createClient } from '@supabase/supabase-js';

let client = null;

export const db = () => {
    const url = process.env.SUPABASE_URL
        ?.trim()
        .replace(/\/+$/, '');

    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
        ?.trim();

    if (!url) {
        throw new Error('Missing SUPABASE_URL.');
    }

    if (!key) {
        throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY.');
    }

    try {
        new URL(url);
    } catch {
        throw new Error('Invalid SUPABASE_URL.');
    }

    if (!client) {
        client = createClient(url, key, {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false,
            },
        });
    }

    return client;
};
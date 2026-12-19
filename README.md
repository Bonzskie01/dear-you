# Love Letter Site

A customizable love letter website. Write a letter, choose a look, add your photos, and share it as a link. The recipient sees a sealed envelope, taps the wax seal, and the letter slides out.

Built with **Next.js 14** and **Supabase** (Postgres + Storage), and ready to deploy on **Vercel**.

## Features

- Welcome page that explains the site, with a clickable envelope demo
- Loading screen (once per visit) and loading state between pages
- Letter builder with a live preview
- Four color themes plus a custom accent color
- Three lettering styles: handwritten, classic serif, typewriter
- Five wax seal symbols
- Animated envelope opening (3D flap, letter slides out, then unfolds)
- Background photo and up to three polaroid-style photos inside the letter
- Floating hearts and soft glowing background
- Shareable link for every letter (`/l/<slug>`)
- Respects reduced-motion settings

## Tech stack

| Part | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database | Supabase Postgres |
| Photo storage | Supabase Storage (`letter-photos` bucket) |
| Hosting | Vercel |
| Fonts | Fontsource (Caveat, Cormorant Garamond, Special Elite) |

## Getting started

Requires Node.js 18 or newer.

### 1. Install

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql`. This creates the `letters` table and the `letter-photos` storage bucket.
   - Already ran an older version of the schema? Run `supabase/migration-photos.sql` instead.
3. Go to **Project Settings → API** and copy your **Project URL** and your **service role** (or secret) key.

### 3. Add environment variables

Copy the example file and fill it in:

```bash
cp .env.example .env.local
```

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

On Windows PowerShell, use `copy .env.example .env.local`.

> The service role key is secret. It is only used in server code. Never prefix it with `NEXT_PUBLIC_` and never commit `.env.local`.

### 4. Run it

```bash
npm run dev
```

Open http://localhost:3000, click **Write a letter**, click **Create shareable link**, then open the link to see the envelope animation. The builder preview shows the finished letter, so the envelope only appears on the shared link.

## Deploy to Vercel

1. Push this project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Under **Environment Variables**, add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
4. Click **Deploy**.

If you add the variables after the first deploy, redeploy so they take effect.

## Project structure

```
app/
  page.js                  Welcome page
  create/page.js           Letter builder with live preview
  l/[slug]/page.js         Public letter page
  api/letters/route.js     Saves a letter
  api/upload/route.js      Uploads a photo to Supabase Storage
  layout.js, globals.css   Fonts and all styling
components/Letter.js       Envelope animation and letter display
components/Welcome.js      Welcome page
components/Splash.js       Loading screen (LoadingMark.js is its artwork)
lib/supabase.js            Server-side Supabase client
lib/themes.js              Themes, fonts, seals, and defaults
supabase/                  SQL for the table and storage bucket
```

## Customizing

- **Themes:** edit `lib/themes.js` to add or change colors.
- **Animation timing:** change the delays in the `openIt` function in `components/Letter.js`, and the matching durations in `app/globals.css` under "envelope opening".
- **Fonts:** swap the Fontsource imports in `app/layout.js` and the font names at the top of `app/globals.css`.

## Privacy notes

- Row-level security is on with no public policies. Only the server reads and writes letters.
- Anyone with a letter's link can read it. Letter pages are set to `noindex` so search engines skip them.
- Photos are stored in a public bucket. They are unlisted but accessible to anyone with the direct URL.
- There is no login, so anyone who finds your site's address can create letters and upload photos. Keep the site private or add protection before sharing it widely.

## Troubleshooting

| Problem | Fix |
|---|---|
| `supabaseUrl is required` | `.env.local` is missing, misnamed, or has empty values. Fix it and restart `npm run dev`. |
| "Could not save the letter" | The SQL hasn't been run, or the service role key is wrong. |
| "Could not upload the photo" | The `letter-photos` bucket doesn't exist. Run the storage SQL. |
| Photo from iPhone fails | HEIC isn't supported in some browsers. Use a JPG or PNG. |

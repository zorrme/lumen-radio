# Lumen — Lossless Online Radio

Premium SaaS landing page for a fictional lossless radio service. Next.js 16 (App Router) + Tailwind v4 + Postgres via Drizzle + postgres.js.

## Run

```bash
nvm use --lts            # node 24+
cp .env.example .env.local
docker compose up -d postgres
pnpm install
pnpm dev                 # http://localhost:3000
```

The first connection bootstraps tables and indexes via `CREATE … IF NOT EXISTS`, so there's no separate migrate step in dev. For production, set `DATABASE_URL` (and `LR_FINGERPRINT_PEPPER`) and the app does the same.

```bash
pnpm build && pnpm start # production build (still reads DATABASE_URL)
```

## What's here

- **Hero** with a working `<audio>` player, Web-Audio-driven animated waveform, and a waitlist signup wired to Postgres.
- **A/B comparison** between `sample.flac` (lossless) and `sample-128.mp3` so visitors can hear (and see) the difference.
- **`/listen`** page: live HLS player (hls.js on Chrome/Firefox/Edge, native HLS on Safari), now-playing widget with album art polled from the upstream, recently-played list, and 👍/👎 ratings stored per-listener-fingerprint.
- **Features bento**, **stations grid**, **two-tier pricing**, **editorial testimonials**, native-`<details>` **FAQ**, and a final CTA.
- All sections share a dark + amber-gold palette, Fraunces display serif + Inter body, with a single ease curve site-wide.

## API

`POST /api/subscribe`
- Body: `{ email: string }`
- Returns `{ ok: true }` on success (200), `{ ok: false, error }` on validation failure (400).
- `ON CONFLICT (email) DO NOTHING` — duplicate submissions return 200 without leaking existence.
- Token-bucket rate limit (5 / minute / IP) at `src/lib/rate-limit.ts`.

`GET /api/subscribe` returns the current subscriber count.

`POST /api/rate`
- Body: `{ artist, title, vote: 'up' | 'down' }`
- One vote per listener per song (enforced by `UNIQUE (user_id, song_key)`). Duplicate attempt → 409 with the existing tally.

`GET /api/rate?artist=…&title=…` returns the current tally + this listener's vote.

## Inspect tables

```bash
docker compose exec postgres psql -U lumen -d lumen -c '
  SELECT id, email, created_at FROM subscribers ORDER BY id;'

docker compose exec postgres psql -U lumen -d lumen -c '
  SELECT id, substr(user_id, 1, 8) AS fp, artist, title, vote, created_at
  FROM ratings ORDER BY id DESC LIMIT 20;'
```

## Audio samples

`public/audio/sample.flac` and `sample-128.mp3` are a synthesized 30-second C-major pad generated with ffmpeg — a placeholder so the demo works out of the box. Swap them for a real royalty-free track (Pixabay, Uppbeat, Free Music Archive) before going live and add attribution to the footer if the license requires it.

## Debugging the live player

```bash
DURATION_MS=20000 OUT=/tmp/player.log node scripts/debug-player.mjs
```

Drives `/listen` in headed Chromium, samples the `<video>` element every second, and captures every console + network event. Useful when the live HLS stream misbehaves.

## Next steps (intentionally out of scope)

- Switch to drizzle-kit migrations once the schema starts changing in non-additive ways (today's `CREATE … IF NOT EXISTS` bootstrap doesn't handle drift).
- Double opt-in email confirmation.
- Stripe + accounts when moving past landing-page stage.
- Admin export beyond the `psql` CLI.

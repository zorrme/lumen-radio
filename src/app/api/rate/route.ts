import { NextResponse } from 'next/server';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db/client';
import { ratings } from '@/db/schema';
import { rateSchema } from '@/lib/rate-validation';
import { songKey } from '@/lib/song-key';
import { getListenerFingerprint } from '@/lib/listener-id';
import { consumeToken } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';

type Tally = { up: number; down: number; myVote: 'up' | 'down' | null };

async function tallyFor(key: string, userId: string): Promise<Tally> {
  const [row] = await db
    .select({
      up: sql<number>`COALESCE(SUM(CASE WHEN vote = 1 THEN 1 ELSE 0 END), 0)::int`,
      down: sql<number>`COALESCE(SUM(CASE WHEN vote = -1 THEN 1 ELSE 0 END), 0)::int`,
    })
    .from(ratings)
    .where(eq(ratings.songKey, key));

  const [mine] = await db
    .select({ vote: ratings.vote })
    .from(ratings)
    .where(and(eq(ratings.songKey, key), eq(ratings.userId, userId)))
    .limit(1);

  return {
    up: Number(row?.up ?? 0),
    down: Number(row?.down ?? 0),
    myVote: mine ? (mine.vote === 1 ? 'up' : 'down') : null,
  };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const artist = url.searchParams.get('artist');
  const title = url.searchParams.get('title');
  if (!artist || !title) {
    return NextResponse.json(
      { ok: false, error: 'Missing artist or title.' },
      { status: 400 },
    );
  }
  const userId = getListenerFingerprint(req);
  try {
    const tally = await tallyFor(songKey(artist, title), userId);
    return NextResponse.json({ ok: true, ...tally });
  } catch (err) {
    logger.error('rate.GET tally failed', { err });
    return NextResponse.json(
      { ok: false, error: 'Something went wrong.' },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  if (!consumeToken(`rate:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = rateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Invalid payload.' },
      { status: 400 },
    );
  }

  const { artist, title, vote } = parsed.data;
  const userId = getListenerFingerprint(req);
  const key = songKey(artist, title);
  const voteValue = vote === 'up' ? 1 : -1;

  try {
    const inserted = await db
      .insert(ratings)
      .values({ userId, songKey: key, artist, title, vote: voteValue })
      .onConflictDoNothing({ target: [ratings.userId, ratings.songKey] })
      .returning({ id: ratings.id });

    if (inserted.length === 0) {
      const tally = await tallyFor(key, userId);
      return NextResponse.json(
        {
          ok: false,
          error: 'You already rated this song.',
          ...tally,
        },
        { status: 409 },
      );
    }
  } catch (err) {
    logger.error('rate.POST insert failed', { err, songKey: key });
    return NextResponse.json(
      { ok: false, error: 'Something went wrong.' },
      { status: 500 },
    );
  }

  try {
    const tally = await tallyFor(key, userId);
    return NextResponse.json({ ok: true, ...tally });
  } catch (err) {
    logger.error('rate.POST tally failed', { err, songKey: key });
    return NextResponse.json(
      { ok: false, error: 'Something went wrong.' },
      { status: 500 },
    );
  }
}

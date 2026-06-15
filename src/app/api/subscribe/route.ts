import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db/client';
import { subscribers } from '@/db/schema';
import { subscribeSchema } from '@/lib/validation';
import { consumeToken } from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';

  if (!consumeToken(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests. Try again in a minute.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Please enter a valid email.' },
      { status: 400 },
    );
  }

  try {
    await db
      .insert(subscribers)
      .values({ email: parsed.data.email })
      .onConflictDoNothing({ target: subscribers.email });
  } catch (err) {
    logger.error('subscribe.POST insert failed', { err });
    return NextResponse.json(
      { ok: false, error: 'Something went wrong. Please try again.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  try {
    const [row] = await db
      .select({ c: sql<number>`count(*)::int` })
      .from(subscribers);
    return NextResponse.json({ count: row?.c ?? 0 });
  } catch (err) {
    logger.error('subscribe.GET count failed', { err });
    return NextResponse.json({ count: 0 }, { status: 500 });
  }
}

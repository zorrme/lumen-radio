'use client';

import { useEffect, useRef, useState } from 'react';
import { SongRating } from './SongRating';

type Metadata = {
  bit_depth: number;
  sample_rate: number;
  artist: string;
  title: string;
  album?: string;
  date?: string;
  prev_artist_1?: string; prev_title_1?: string;
  prev_artist_2?: string; prev_title_2?: string;
  prev_artist_3?: string; prev_title_3?: string;
  prev_artist_4?: string; prev_title_4?: string;
  prev_artist_5?: string; prev_title_5?: string;
  is_new?: boolean;
  is_summer?: boolean;
  is_vidgames?: boolean;
};

type Track = { artist: string; title: string };

const METADATA_URL = 'https://d3d4yli4hf5bmh.cloudfront.net/metadatav2.json';
const COVER_URL = 'https://d3d4yli4hf5bmh.cloudfront.net/cover.jpg';
const POLL_MS = 12_000;

function previous(meta: Metadata): Track[] {
  const out: Track[] = [];
  for (let i = 1; i <= 5; i++) {
    const artist = meta[`prev_artist_${i}` as keyof Metadata] as string | undefined;
    const title = meta[`prev_title_${i}` as keyof Metadata] as string | undefined;
    if (artist && title) out.push({ artist, title });
  }
  return out;
}

function formatHz(hz: number) {
  return hz % 1000 === 0 ? `${hz / 1000} kHz` : `${(hz / 1000).toFixed(1)} kHz`;
}

export function LiveMetadata() {
  const [meta, setMeta] = useState<Metadata | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const [changedAt, setChangedAt] = useState<number>(Date.now());
  const lastSignatureRef = useRef<string>('');

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function tick() {
      try {
        const res = await fetch(`${METADATA_URL}?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as Metadata;
        if (cancelled) return;
        const sig = `${json.artist}::${json.title}`;
        if (sig !== lastSignatureRef.current) {
          lastSignatureRef.current = sig;
          setChangedAt(Date.now());
        }
        setMeta(json);
        setStatus('ok');
      } catch {
        if (!cancelled) setStatus('error');
      } finally {
        if (!cancelled) timer = setTimeout(tick, POLL_MS);
      }
    }

    tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (status === 'loading' && !meta) {
    return <Skeleton />;
  }

  if (status === 'error' && !meta) {
    return (
      <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/60 p-6 text-[13px] text-[var(--color-fg-muted)]">
        Couldn’t reach the metadata feed. We’ll keep trying.
      </div>
    );
  }

  if (!meta) return null;

  const history = previous(meta);
  const format = `FLAC · ${meta.bit_depth}-bit · ${formatHz(meta.sample_rate)}`;

  return (
    <div className="flex flex-col gap-6">
      <NowPlaying meta={meta} format={format} changedAt={changedAt} />
      <RecentlyPlayed tracks={history} />
    </div>
  );
}

function NowPlaying({
  meta,
  format,
  changedAt,
}: {
  meta: Metadata;
  format: string;
  changedAt: number;
}) {
  return (
    <article
      key={changedAt}
      className="reveal relative isolate overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/70"
    >
      <div className="absolute inset-0 hero-glow pointer-events-none opacity-60" />
      <div className="relative p-7 sm:p-8">
        <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.22em]">
          <div className="flex items-center gap-2 text-[var(--color-fg-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] pulse-dot" />
            Now playing
          </div>
          <div className="flex items-center gap-2">
            {meta.is_new && <Badge tone="accent">New</Badge>}
            {meta.is_summer && <Badge>Summer</Badge>}
            {meta.is_vidgames && <Badge>Game OST</Badge>}
          </div>
        </div>

        <div className="mt-6 flex items-start gap-5 sm:gap-7">
          <AlbumArt
            cacheKey={changedAt}
            seed={`${meta.artist}-${meta.title}`}
            isNew={!!meta.is_new}
            alt={`${meta.title} by ${meta.artist}`}
          />
          <div className="min-w-0 flex-1 pt-1">
            <div
              className="font-display text-[26px] leading-[1.05] tracking-tight text-[var(--color-fg)] sm:text-[34px]"
              title={meta.title}
            >
              {meta.title}
            </div>
            <div className="mt-2 truncate text-[15px] text-[var(--color-fg-muted)]">
              {meta.artist}
            </div>
            {(meta.album || meta.date) && (
              <div className="mt-3 truncate text-[12px] text-[var(--color-fg-dim)]">
                {meta.album}
                {meta.album && meta.date && (
                  <span className="mx-2 opacity-50">·</span>
                )}
                {meta.date}
              </div>
            )}
          </div>
        </div>

        <div className="mt-7 border-t border-[var(--color-line)] pt-6">
          <SongRating
            key={`${meta.artist}::${meta.title}`}
            artist={meta.artist}
            title={meta.title}
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.22em]">
          <span className="text-[var(--color-accent-dim)]">{format}</span>
          <span className="text-[var(--color-fg-dim)]">
            Auto-refresh every {POLL_MS / 1000}s
          </span>
        </div>
      </div>
    </article>
  );
}

function RecentlyPlayed({ tracks }: { tracks: Track[] }) {
  if (!tracks.length) return null;
  return (
    <article className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/40">
      <header className="flex items-center justify-between border-b border-[var(--color-line)] px-7 py-5">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-fg-muted)]">
          Recently played
        </div>
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-fg-dim)]">
          Last 5
        </div>
      </header>
      <ol className="divide-y divide-[var(--color-line)]">
        {tracks.map((t, i) => (
          <li
            key={`${i}-${t.artist}-${t.title}`}
            className="group flex items-center gap-5 px-7 py-4 transition-colors hover:bg-[var(--color-bg-soft)]/60"
          >
            <span className="w-5 font-mono text-[11px] text-[var(--color-fg-dim)] tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] text-[var(--color-fg)]">
                {t.title}
              </div>
              <div className="mt-0.5 truncate text-[12px] text-[var(--color-fg-muted)]">
                {t.artist}
              </div>
            </div>
            <span className="hidden text-[10px] uppercase tracking-[0.22em] text-[var(--color-fg-dim)] sm:inline">
              {minutesAgoLabel(i)}
            </span>
          </li>
        ))}
      </ol>
    </article>
  );
}

function minutesAgoLabel(idx: number) {
  const approx = (idx + 1) * 4;
  return `~${approx} min ago`;
}

function Badge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'accent';
}) {
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] ${
        tone === 'accent'
          ? 'border-[var(--color-accent)]/40 bg-[var(--color-accent)]/10 text-[var(--color-accent)]'
          : 'border-[var(--color-line-strong)] text-[var(--color-fg-muted)]'
      }`}
    >
      {children}
    </span>
  );
}

function AlbumArt({
  cacheKey,
  seed,
  isNew,
  alt,
}: {
  cacheKey: number;
  seed: string;
  isNew: boolean;
  alt: string;
}) {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setErrored(false);
    setLoaded(false);
  }, [cacheKey]);

  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  const hue = Math.abs(hash) % 360;
  const hue2 = (hue + 40) % 360;
  const fallbackBg = `linear-gradient(135deg, hsl(${hue} 50% 30%), hsl(${hue2} 60% 18%))`;

  return (
    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--color-line)] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.7)] sm:h-32 sm:w-32">
      <div className="absolute inset-0" style={{ background: fallbackBg }}>
        <div className="absolute inset-0 grain" />
      </div>
      {!errored && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={cacheKey}
          src={`${COVER_URL}?t=${cacheKey}`}
          alt={alt}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[var(--color-line)]" />
      {isNew && (
        <div className="absolute left-1.5 top-1.5 rounded-sm bg-[var(--color-accent)] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--color-bg)]">
          New
        </div>
      )}
      <div className="absolute bottom-2 right-2 h-2 w-2 rounded-full bg-[var(--color-accent)] pulse-dot" />
    </div>
  );
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="h-48 animate-pulse rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/40" />
      <div className="h-72 animate-pulse rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/30" />
    </div>
  );
}

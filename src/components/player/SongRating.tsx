'use client';

import { useEffect, useState } from 'react';

type Tally = { up: number; down: number; myVote: 'up' | 'down' | null };

export function SongRating({
  artist,
  title,
}: {
  artist: string;
  title: string;
}) {
  const [tally, setTally] = useState<Tally | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<'up' | 'down' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ artist, title });
    fetch(`/api/rate?${params}`, { cache: 'no-store', credentials: 'same-origin' })
      .then((r) => r.json())
      .then((json: { ok: boolean } & Tally) => {
        if (cancelled || !json.ok) return;
        setTally({ up: json.up, down: json.down, myVote: json.myVote });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [artist, title]);

  async function submit(vote: 'up' | 'down') {
    if (tally?.myVote || submitting) return;
    setSubmitting(vote);
    setError(null);
    try {
      const res = await fetch('/api/rate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ artist, title, vote }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
      } & Partial<Tally>;
      if (typeof json.up === 'number' && typeof json.down === 'number') {
        setTally({
          up: json.up,
          down: json.down,
          myVote: json.myVote ?? vote,
        });
      }
      if (!json.ok) setError(json.error ?? 'Could not save your rating.');
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(null);
    }
  }

  const voted = tally?.myVote ?? null;
  const disabled = loading || voted !== null || submitting !== null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <RateButton
          variant="up"
          active={voted === 'up'}
          count={tally?.up ?? 0}
          loading={submitting === 'up'}
          disabled={disabled}
          onClick={() => submit('up')}
        />
        <RateButton
          variant="down"
          active={voted === 'down'}
          count={tally?.down ?? 0}
          loading={submitting === 'down'}
          disabled={disabled}
          onClick={() => submit('down')}
        />
      </div>
      <div className="h-4 text-[11px] uppercase tracking-[0.18em]">
        {error ? (
          <span className="text-red-400/90">{error}</span>
        ) : voted ? (
          <span className="text-[var(--color-accent-dim)]">
            Thanks — your rating is locked in
          </span>
        ) : !loading ? (
          <span className="text-[var(--color-fg-dim)]">
            Rate this track · one vote per listener
          </span>
        ) : null}
      </div>
    </div>
  );
}

function RateButton({
  variant,
  active,
  count,
  loading,
  disabled,
  onClick,
}: {
  variant: 'up' | 'down';
  active: boolean;
  count: number;
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const label = variant === 'up' ? 'Thumbs up' : 'Thumbs down';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      className={`group flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] tabular-nums transition-colors ${
        active
          ? variant === 'up'
            ? 'border-[var(--color-accent)]/60 bg-[var(--color-accent)]/15 text-[var(--color-accent)]'
            : 'border-red-400/40 bg-red-400/10 text-red-300'
          : 'border-[var(--color-line-strong)] text-[var(--color-fg-muted)] hover:enabled:border-[var(--color-accent)]/40 hover:enabled:text-[var(--color-fg)]'
      } disabled:cursor-not-allowed disabled:opacity-70`}
    >
      {loading ? (
        <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : variant === 'up' ? (
        <ThumbUp />
      ) : (
        <ThumbDown />
      )}
      <span className="font-medium">{count}</span>
    </button>
  );
}

function ThumbUp() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M6.5 7.5 9 2.5c1.1 0 2 .9 2 2v2h3.4c.9 0 1.6.8 1.4 1.7l-1 5c-.2.9-.9 1.5-1.8 1.5H6.5m0-7.2V14.7M6.5 7.5H4a1.5 1.5 0 0 0-1.5 1.5v4.2A1.5 1.5 0 0 0 4 14.7h2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ThumbDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M11.5 10.5 9 15.5c-1.1 0-2-.9-2-2v-2H3.6c-.9 0-1.6-.8-1.4-1.7l1-5c.2-.9.9-1.5 1.8-1.5h6.5m0 7.2V3.3M11.5 10.5H14a1.5 1.5 0 0 0 1.5-1.5V4.8A1.5 1.5 0 0 0 14 3.3h-2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

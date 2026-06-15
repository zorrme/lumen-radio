'use client';

import { useState } from 'react';

type Variant = 'hero' | 'footer';

type Status = 'idle' | 'submitting' | 'success' | 'error';

export function WaitlistForm({
  variant = 'hero',
  placeholder = 'you@studio.com',
  cta = 'Request invite',
}: {
  variant?: Variant;
  placeholder?: string;
  cta?: string;
}) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'submitting') return;
    setStatus('submitting');
    setMessage('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (json.ok) {
        setStatus('success');
        setMessage('You’re on the list. We’ll be in touch.');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(json.error ?? 'Something went wrong.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  }

  const isFooter = variant === 'footer';

  return (
    <form
      onSubmit={submit}
      className={
        isFooter
          ? 'flex w-full max-w-md flex-col gap-2 sm:flex-row sm:items-center'
          : 'flex w-full max-w-lg flex-col gap-2 sm:flex-row sm:items-center'
      }
    >
      <div
        className={`flex flex-1 items-center gap-2 rounded-full border bg-[var(--color-bg-elevated)] pl-5 pr-1.5 py-1.5 transition-colors ${
          status === 'error'
            ? 'border-red-500/40'
            : 'border-[var(--color-line)] focus-within:border-[var(--color-accent)]/60'
        }`}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'idle') setStatus('idle');
          }}
          placeholder={placeholder}
          disabled={status === 'submitting' || status === 'success'}
          aria-label="Email address"
          className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-[var(--color-fg)] placeholder:text-[var(--color-fg-dim)] outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={status === 'submitting' || status === 'success'}
          className="shrink-0 rounded-full bg-[var(--color-accent)] px-5 py-2 text-[13px] font-medium tracking-wide text-[var(--color-bg)] hover:bg-[#f0cf9c] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {status === 'submitting'
            ? 'Sending…'
            : status === 'success'
              ? 'Welcome'
              : cta}
        </button>
      </div>
      {message && (
        <p
          aria-live="polite"
          className={`pl-5 text-[12px] sm:pl-0 sm:ml-3 ${
            status === 'error'
              ? 'text-red-400/90'
              : 'text-[var(--color-accent-dim)]'
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}

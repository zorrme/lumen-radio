'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from '@phosphor-icons/react';

export function StreamUrl({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable; the URL is still selectable below */
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[14px] text-[var(--color-fg)]">Stream URL</span>
        <button
          onClick={copy}
          aria-label="Copy stream URL"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line-strong)] px-3.5 py-1.5 text-[12px] text-[var(--color-fg-muted)] transition-colors hover:border-[var(--color-accent)]/60 hover:text-[var(--color-fg)] active:scale-[0.98]"
        >
          {copied ? (
            <>
              <Check size={13} weight="bold" className="text-[var(--color-accent)]" />
              Copied
            </>
          ) : (
            <>
              <Copy size={13} weight="bold" />
              Copy
            </>
          )}
        </button>
      </div>
      <div className="mt-2.5 break-all rounded-[12px] border border-[var(--color-line)] bg-[var(--color-bg-soft)] px-3.5 py-2.5 font-mono text-[12px] leading-relaxed text-[var(--color-fg-muted)]">
        {url}
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-fg-dim)]">
        Prefer your own player? Open it in VLC, ffplay, or any HLS-capable client.
      </p>
    </div>
  );
}

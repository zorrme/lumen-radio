'use client';

import { useEffect, useRef, useState } from 'react';

type Mode = 'lossless' | 'lossy';

export function HowItSounds() {
  const losslessRef = useRef<HTMLAudioElement>(null);
  const lossyRef = useRef<HTMLAudioElement>(null);
  const [mode, setMode] = useState<Mode>('lossless');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      losslessRef.current?.pause();
      lossyRef.current?.pause();
    };
  }, []);

  function refFor(m: Mode) {
    return m === 'lossless' ? losslessRef : lossyRef;
  }
  function otherRefFor(m: Mode) {
    return m === 'lossless' ? lossyRef : losslessRef;
  }

  async function togglePlay() {
    const current = refFor(mode).current;
    const other = otherRefFor(mode).current;
    if (!current) return;
    other?.pause();
    if (isPlaying) {
      current.pause();
      setIsPlaying(false);
    } else {
      try {
        await current.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  }

  async function switchTo(target: Mode) {
    if (target === mode) return;
    const current = refFor(mode).current;
    const next = refFor(target).current;
    if (!current || !next) return;
    const wasPlaying = isPlaying;
    next.currentTime = current.currentTime;
    current.pause();
    setMode(target);
    if (wasPlaying) {
      try {
        await next.play();
      } catch {
        setIsPlaying(false);
      }
    }
  }

  return (
    <section
      id="sound"
      className="relative border-b border-[var(--color-line)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
              The blindfold test
            </div>
            <h2 className="mt-4 font-display text-[40px] leading-[1.02] tracking-tight sm:text-5xl lg:text-[56px] text-balance">
              The difference is{' '}
              <em className="not-italic text-[var(--color-accent)]">
                obvious
              </em>{' '}
              when you hear it.
            </h2>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
              The same 30-second passage, encoded two ways. One is the master.
              The other is what every other streaming service sends you. Tap to
              compare while it plays.
            </p>
            <p className="mt-4 text-[12px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
              Best on headphones.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/60 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Pause comparison' : 'Play comparison'}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-fg)] text-[var(--color-bg)] hover:scale-105 active:scale-95"
                  >
                    {isPlaying ? (
                      <svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor">
                        <rect x="3" y="2" width="4" height="14" rx="1" />
                        <rect x="11" y="2" width="4" height="14" rx="1" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M5 2.5v15l13-7.5L5 2.5z" />
                      </svg>
                    )}
                  </button>
                  <div>
                    <div className="text-[13px] font-medium tracking-wide text-[var(--color-fg)]">
                      Glasshouse — Aria Lindqvist
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
                      Now playing · {mode === 'lossless' ? 'Lumen master' : 'Standard streaming'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3 rounded-full border border-[var(--color-line)] bg-[var(--color-bg)] p-1">
                <Toggle
                  active={mode === 'lossless'}
                  onClick={() => switchTo('lossless')}
                  title="Lumen"
                  meta="FLAC · 24/96"
                />
                <Toggle
                  active={mode === 'lossy'}
                  onClick={() => switchTo('lossy')}
                  title="Everyone else"
                  meta="MP3 · 128"
                />
              </div>

              <div className="mt-7">
                <SpectrumBars mode={mode} />
              </div>
              <div className="mt-3 flex justify-between text-[10px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
                <span>20 Hz</span>
                <span>1 kHz</span>
                <span>20 kHz</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <audio ref={losslessRef} src="/audio/sample.flac" preload="metadata" loop />
      <audio ref={lossyRef} src="/audio/sample-128.mp3" preload="metadata" loop />
    </section>
  );
}

function Toggle({
  active,
  onClick,
  title,
  meta,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  meta: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-3 text-left transition-colors ${
        active
          ? 'bg-[var(--color-accent)] text-[var(--color-bg)]'
          : 'text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]'
      }`}
    >
      <div className="text-[13px] font-medium">{title}</div>
      <div
        className={`mt-0.5 text-[10px] uppercase tracking-[0.18em] ${
          active ? 'text-[var(--color-bg)]/70' : 'text-[var(--color-fg-dim)]'
        }`}
      >
        {meta}
      </div>
    </button>
  );
}

function SpectrumBars({ mode }: { mode: Mode }) {
  const BARS = 56;
  return (
    <div className="flex h-32 items-end gap-1">
      {Array.from({ length: BARS }).map((_, i) => {
        const x = i / (BARS - 1);
        const losslessAmp =
          0.45 +
          0.4 * Math.sin(x * Math.PI) +
          0.15 * Math.sin(x * 12) -
          Math.max(0, x - 0.92) * 4;
        const lossyAmp = losslessAmp * (x < 0.78 ? 0.92 : Math.max(0.02, 1 - (x - 0.78) * 6));
        const amp = mode === 'lossless' ? losslessAmp : lossyAmp;
        // Quantize to a fixed precision. Math.sin is not guaranteed to be
        // correctly rounded, so Node (SSR) and the browser can disagree on the
        // trailing digits, which React reports as a hydration mismatch.
        // toFixed is spec-defined and identical across engines.
        const h = Math.max(2, amp * 100).toFixed(2);
        const dim = mode === 'lossy' && x > 0.78;
        return (
          <div
            key={i}
            className="flex-1 rounded-sm transition-[height,background-color] duration-700"
            style={{
              height: `${h}%`,
              background: dim
                ? 'rgba(232, 194, 138, 0.15)'
                : mode === 'lossless'
                  ? 'linear-gradient(180deg, rgba(232,194,138,0.95), rgba(232,194,138,0.5))'
                  : 'linear-gradient(180deg, rgba(245,241,232,0.7), rgba(245,241,232,0.25))',
              transitionTimingFunction: 'cubic-bezier(0.25,1,0.5,1)',
            }}
          />
        );
      })}
    </div>
  );
}

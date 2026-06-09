import type { Metadata } from 'next';
import Link from 'next/link';
import { HlsRadioPlayer } from '@/components/player/HlsRadioPlayer';
import { LiveMetadata } from '@/components/player/LiveMetadata';
import { Nav } from '@/components/sections/Nav';
import { Footer } from '@/components/sections/Footer';

export const metadata: Metadata = {
  title: 'Listen live — Lumen',
  description:
    'Listen to the Lumen flagship station, streaming continuously in lossless HLS.',
};

const STREAM_URL = 'https://d3d4yli4hf5bmh.cloudfront.net/hls/live.m3u8';

export default function ListenPage() {
  return (
    <>
      <Nav />
      <main className="relative isolate min-h-screen pt-32 pb-24 sm:pt-40">
        <div className="absolute -top-20 right-0 h-[700px] w-[700px] hero-glow pointer-events-none" />

        <div className="relative mx-auto max-w-[1100px] px-6 sm:px-10 lg:px-16">
          <div className="reveal-eager">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.22em] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M8.5 3 4.5 7l4 4"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to overview
            </Link>
          </div>

          <div className="reveal-eager mt-8" style={{ animationDelay: '0.1s' }}>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
              Flagship station
            </div>
            <h1 className="mt-4 font-display text-[44px] leading-[0.98] tracking-tight sm:text-6xl lg:text-[72px] text-balance">
              Listen{' '}
              <em className="not-italic text-[var(--color-accent)]">live</em>.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
              An uninterrupted lossless transmission, broadcast over HLS so it
              reaches every device you own. Tap play, put on your best
              headphones, and stay a while.
            </p>
          </div>

          <div className="reveal-eager mt-14" style={{ animationDelay: '0.2s' }}>
            <HlsRadioPlayer
              src={STREAM_URL}
              station="Lumen One"
              label="Live · HLS · lossless"
            />
          </div>

          <div className="reveal-eager mt-10" style={{ animationDelay: '0.25s' }}>
            <LiveMetadata />
          </div>

          <div
            className="reveal mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-line)] sm:grid-cols-3"
            style={{ animationDelay: '0.3s' }}
          >
            <Tile
              eyebrow="Transport"
              title="HLS adaptive"
              body="Adapts to your network without re-encoding the source PCM."
            />
            <Tile
              eyebrow="Latency"
              title="~6 seconds"
              body="Tuned for stability over millisecond chase — this is radio, not a livestream."
            />
            <Tile
              eyebrow="Devices"
              title="Everything"
              body="Native HLS on Safari and iOS; hls.js everywhere else."
            />
          </div>

          <div
            className="reveal mt-14 rounded-2xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/60 p-7 sm:p-9"
            style={{ animationDelay: '0.4s' }}
          >
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
              Stream
            </div>
            <div className="mt-3 break-all font-mono text-[13px] text-[var(--color-fg-muted)]">
              {STREAM_URL}
            </div>
            <p className="mt-5 text-[13px] text-[var(--color-fg-dim)]">
              Open it in VLC, ffplay, or any HLS-capable client if you&apos;d
              rather not use the browser.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Tile({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="bg-[var(--color-bg)] p-7">
      <div className="text-[10px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
        {eyebrow}
      </div>
      <div className="mt-3 font-display text-[22px] tracking-tight text-[var(--color-fg)]">
        {title}
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-fg-muted)]">
        {body}
      </p>
    </div>
  );
}

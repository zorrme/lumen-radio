import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
// SSR-safe import path for use inside a Server Component.
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr';
import { HlsRadioPlayer } from '@/components/player/HlsRadioPlayer';
import { LiveMetadata } from '@/components/player/LiveMetadata';
import { StreamUrl } from '@/components/player/StreamUrl';
import { Nav } from '@/components/sections/Nav';
import { Footer } from '@/components/sections/Footer';

export const metadata: Metadata = {
  title: 'Listen live · Lumen',
  description:
    'Listen to the Lumen flagship station, streaming continuously in lossless HLS.',
};

const STREAM_URL = 'https://d3d4yli4hf5bmh.cloudfront.net/hls/live.m3u8';

export default function ListenPage() {
  return (
    <>
      <Nav />
      <main className="relative isolate min-h-[100dvh] pt-32 pb-24 sm:pt-36">
        <div className="absolute -top-24 right-0 h-[640px] w-[640px] hero-glow pointer-events-none" />

        <div className="relative mx-auto max-w-[1200px] px-6 sm:px-10 lg:px-16">
          {/* Header */}
          <div className="reveal-eager">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[13px] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
            >
              <ArrowLeft size={15} weight="bold" aria-hidden />
              Back to overview
            </Link>
          </div>

          <div className="reveal-eager mt-7" style={{ animationDelay: '0.1s' }}>
            <h1 className="font-display text-[44px] leading-[0.98] tracking-tight sm:text-6xl lg:text-[68px] text-balance">
              Listen{' '}
              <em className="not-italic text-[var(--color-accent)]">live</em>.
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
              An uninterrupted lossless transmission over HLS, to every device
              you own. Tap play and stay a while.
            </p>
          </div>

          {/* Live experience (left) + sticky info rail (right) */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            <div
              className="reveal-eager flex flex-col gap-10 lg:col-span-7"
              style={{ animationDelay: '0.2s' }}
            >
              <HlsRadioPlayer
                src={STREAM_URL}
                station="Lumen One"
                label="Live · lossless HLS"
              />
              <LiveMetadata />
            </div>

            <aside
              className="reveal-eager lg:col-span-5"
              style={{ animationDelay: '0.25s' }}
            >
              <div className="soft-card overflow-hidden lg:sticky lg:top-28">
                {/* PLACEHOLDER station cover (picsum, seeded). Replace with real
                    Lumen One studio/cover photography before launch. */}
                <div className="relative aspect-[16/10]">
                  <Image
                    src="https://picsum.photos/seed/lumen-one-flagship/720/450"
                    alt="Lumen One studio"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-7 sm:p-8">
                  <h2 className="font-display text-[22px] tracking-tight text-[var(--color-fg)]">
                  About this stream
                </h2>

                <dl className="mt-6 divide-y divide-[var(--color-line)]">
                  <Spec
                    term="HLS adaptive"
                    desc="Adapts to your network without re-encoding the source PCM."
                  />
                  <Spec
                    term="~6s latency"
                    desc="Tuned for stability over millisecond chase. This is radio, not a livestream."
                  />
                  <Spec
                    term="Every device"
                    desc="Native HLS on Safari and iOS, hls.js everywhere else."
                  />
                </dl>

                  <div className="mt-6 border-t border-[var(--color-line)] pt-6">
                    <StreamUrl url={STREAM_URL} />
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Spec({ term, desc }: { term: string; desc: string }) {
  return (
    <div className="py-4 first:pt-0">
      <dt className="text-[15px] font-medium text-[var(--color-fg)]">{term}</dt>
      <dd className="mt-1 text-[13px] leading-relaxed text-[var(--color-fg-muted)]">
        {desc}
      </dd>
    </div>
  );
}

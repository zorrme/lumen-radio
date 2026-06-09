import { LosslessPlayer } from '@/components/player/LosslessPlayer';
import { WaitlistForm } from '@/components/ui/WaitlistForm';

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32">
      <div className="absolute -top-40 right-0 h-[800px] w-[800px] hero-glow pointer-events-none" />

      <div className="relative mx-auto grid max-w-[1320px] grid-cols-1 gap-14 px-6 sm:px-10 lg:grid-cols-12 lg:gap-16 lg:px-16">
        <div className="lg:col-span-7 lg:pt-6">
          <div className="reveal-eager" style={{ animationDelay: '0.05s' }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--color-bg-elevated)] px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
              <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]" />
              Now in private beta
            </span>
          </div>

          <h1
            className="reveal-eager mt-6 font-display text-balance text-[44px] leading-[0.98] tracking-tight sm:text-6xl lg:text-[80px]"
            style={{ animationDelay: '0.15s' }}
          >
            Radio,{' '}
            <em className="not-italic text-[var(--color-accent)]">in studio</em>{' '}
            quality.
          </h1>

          <p
            className="reveal-eager mt-7 max-w-xl text-pretty text-[17px] leading-relaxed text-[var(--color-fg-muted)] sm:text-[18px]"
            style={{ animationDelay: '0.25s' }}
          >
            Lumen streams human-curated stations in 24-bit FLAC. No compression
            artifacts, no algorithmic filler, no ads — just bit-perfect sound
            sent directly from the master tape to your living room.
          </p>

          <div
            id="hero-cta"
            className="reveal-eager mt-9"
            style={{ animationDelay: '0.35s' }}
          >
            <WaitlistForm />
          </div>

          <div
            className="reveal-eager mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]"
            style={{ animationDelay: '0.45s' }}
          >
            <span>24-bit / 96kHz</span>
            <span className="h-1 w-1 rounded-full bg-current opacity-40" />
            <span>FLAC · ALAC · DSD</span>
            <span className="h-1 w-1 rounded-full bg-current opacity-40" />
            <span>No ads, ever</span>
          </div>
        </div>

        <div
          className="reveal-eager lg:col-span-5 lg:pt-2"
          style={{ animationDelay: '0.3s' }}
        >
          <LosslessPlayer src="/audio/sample.flac" />

          <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
            <Stat label="kHz" value="96" />
            <Stat label="Bit depth" value="24" />
            <Stat label="Stations" value="320+" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-bg-elevated)]/60 px-4 py-3.5">
      <div className="font-display text-2xl text-[var(--color-fg)]">{value}</div>
      <div className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
        {label}
      </div>
    </div>
  );
}

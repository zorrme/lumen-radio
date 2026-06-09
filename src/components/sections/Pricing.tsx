export function Pricing() {
  return (
    <section
      id="pricing"
      className="relative py-24 sm:py-32 border-b border-[var(--color-line)]"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
              Pricing
            </div>
            <h2 className="mt-4 font-display text-[40px] leading-[1.02] tracking-tight sm:text-5xl text-balance">
              Two plans.{' '}
              <em className="not-italic text-[var(--color-accent)]">Both</em>{' '}
              ad-free.
            </h2>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
              Cancel anytime. Lumen is paid because audio engineers and music
              programmers need to eat. We&apos;ll never run an ad on this service.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:col-span-8 sm:grid-cols-2">
            <Plan
              name="Open Dial"
              price="Free"
              cadence="forever"
              description="Get a feel for the rooms before you commit."
              features={[
                'All 320 stations',
                'Stereo, 256 kbps AAC',
                'One device at a time',
                'Web and mobile playback',
              ]}
              cta="Start free"
            />
            <Plan
              name="Studio"
              price="$9.99"
              cadence="per month"
              description="The real thing. Lossless on every device, hi-fi DAC support, offline."
              features={[
                'Everything in Open Dial',
                'FLAC · 24-bit / 96 kHz',
                'Unlimited devices and hand-off',
                'Bit-perfect to external DACs',
                'Offline lossless playback',
                'Founders’ private Discord',
              ]}
              cta="Request access"
              accent
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Plan({
  name,
  price,
  cadence,
  description,
  features,
  cta,
  accent = false,
}: {
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  cta: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`relative flex flex-col overflow-hidden rounded-2xl border p-7 sm:p-8 ${
        accent
          ? 'border-[var(--color-accent)]/40 bg-gradient-to-b from-[var(--color-bg-elevated)] to-[var(--color-bg)]'
          : 'border-[var(--color-line)] bg-[var(--color-bg-elevated)]/60'
      }`}
    >
      {accent && (
        <span className="absolute right-6 top-6 rounded-full bg-[var(--color-accent)] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--color-bg)]">
          Most chosen
        </span>
      )}

      <div className="font-display text-2xl tracking-tight">{name}</div>
      <div className="mt-5 flex items-baseline gap-2">
        <div className="font-display text-[44px] leading-none tracking-tight">
          {price}
        </div>
        <div className="text-[12px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
          {cadence}
        </div>
      </div>
      <p className="mt-5 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
        {description}
      </p>

      <ul className="mt-7 flex-1 space-y-3 border-t border-[var(--color-line)] pt-6">
        {features.map((f) => (
          <li
            key={f}
            className="flex items-start gap-3 text-[14px] text-[var(--color-fg)]"
          >
            <Tick accent={accent} />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <a
        href="#hero-cta"
        className={`mt-8 inline-flex items-center justify-center rounded-full px-5 py-3 text-[14px] font-medium ${
          accent
            ? 'bg-[var(--color-accent)] text-[var(--color-bg)] hover:bg-[#f0cf9c]'
            : 'border border-[var(--color-line-strong)] text-[var(--color-fg)] hover:border-[var(--color-accent)]/60'
        }`}
      >
        {cta}
      </a>
    </div>
  );
}

function Tick({ accent }: { accent: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      className="mt-0.5 shrink-0"
    >
      <path
        d="M4 9.5l3.2 3 6.8-7"
        stroke={accent ? 'var(--color-accent)' : 'var(--color-fg-muted)'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

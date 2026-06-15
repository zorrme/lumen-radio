export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32 border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 className="font-display text-[40px] leading-[1.02] tracking-tight sm:text-5xl text-balance">
              Built by people who{' '}
              <em className="not-italic text-[var(--color-accent)]">refuse</em>{' '}
              to settle.
            </h2>
            <p className="mt-6 text-[16px] leading-relaxed text-[var(--color-fg-muted)] text-pretty max-w-sm">
              Every byte from master to ear is engineered for fidelity, not
              CDN economics. The result is a stream you can&apos;t un-hear.
            </p>
          </div>

          <div className="mt-12 lg:col-span-8 lg:mt-0">
            <div className="grid grid-cols-6 grid-rows-[auto] gap-4">
              <Tile className="col-span-6 sm:col-span-4">
                <Heading>Bit-perfect, end to end.</Heading>
                <Body>
                  We negotiate WASAPI / Core Audio exclusive mode so nothing in
                  your OS touches the signal. No resampling. No SRC.
                </Body>
                <Waveformish />
              </Tile>

              <Tile className="col-span-6 sm:col-span-2">
                <Heading>Adaptive FLAC.</Heading>
                <Body>
                  Switches resolution without dropping a sample on slow networks.
                </Body>
              </Tile>

              <Tile className="col-span-6 sm:col-span-2">
                <Heading>Humans, not models.</Heading>
                <Body>
                  Forty programmers across six cities. Nothing on Lumen is autoplaylisted.
                </Body>
              </Tile>

              <Tile className="col-span-6 sm:col-span-4 row-span-1">
                <Heading>Hand-off without a hitch.</Heading>
                <Body>
                  Pass a stream from phone to studio monitors to car deck in
                  &lt; 80 ms. Same timeline, same buffer state, same DAC.
                </Body>
                <DeviceRow />
              </Tile>

              <Tile className="col-span-6 sm:col-span-3">
                <Heading>Lossless on a plane.</Heading>
                <Body>
                  Cache full sessions at full resolution. Nothing gets re-encoded.
                </Body>
              </Tile>

              <Tile className="col-span-6 sm:col-span-3">
                <Heading>None. Not even one.</Heading>
                <Body>
                  Lumen is a paid product on purpose. No interruptions, no host reads.
                </Body>
              </Tile>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Tile({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`soft-card group relative overflow-hidden p-6 sm:p-7 ${className}`}
    >
      {children}
    </div>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-3 font-display text-[22px] leading-tight tracking-tight text-[var(--color-fg)] sm:text-[26px]">
      {children}
    </div>
  );
}

function Body({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
      {children}
    </p>
  );
}

function Waveformish() {
  return (
    <div className="mt-6 flex items-end gap-[3px] h-14 opacity-90">
      {Array.from({ length: 56 }).map((_, i) => {
        const t = i / 55;
        const h = 0.2 + 0.65 * Math.abs(Math.sin(t * 8)) + 0.15 * Math.sin(t * 22);
        return (
          <div
            key={i}
            className="w-[3px] flex-1 rounded-sm"
            style={{
              height: `${h * 100}%`,
              background:
                'linear-gradient(180deg, rgba(232,194,138,0.9), rgba(232,194,138,0.35))',
            }}
          />
        );
      })}
    </div>
  );
}

function DeviceRow() {
  const labels = ['iPhone', 'Studio', 'CarPlay', 'Mac', 'Sonos'];
  return (
    <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1">
      {labels.map((l, i) => (
        <div
          key={l}
          className={`rounded-full border px-3 py-1.5 text-[11px] tracking-wide ${
            i === 1
              ? 'border-[var(--color-accent)]/40 text-[var(--color-accent)]'
              : 'border-[var(--color-line)] text-[var(--color-fg-muted)]'
          }`}
        >
          {l}
        </div>
      ))}
    </div>
  );
}

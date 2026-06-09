const credits = [
  'STUDIO MAGAZINE',
  'TAPE OP',
  'RESIDENT ADVISOR',
  'SOUND ON SOUND',
  'MIX',
  'PITCHFORK',
  'BBC RADIOPHONIC',
  'STEREOPHILE',
];

export function TrustStrip() {
  const doubled = [...credits, ...credits];
  return (
    <section className="relative border-y border-[var(--color-line)] bg-[var(--color-bg-elevated)]/40 py-8 overflow-hidden">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="text-center text-[11px] uppercase tracking-[0.22em] text-[var(--color-fg-dim)]">
          Heard in the rooms of
        </div>
      </div>
      <div className="mt-6 flex">
        <div className="marquee-track flex shrink-0 gap-16 whitespace-nowrap pr-16">
          {doubled.map((c, i) => (
            <span
              key={i}
              className="text-sm font-medium tracking-[0.32em] text-[var(--color-fg-muted)]"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

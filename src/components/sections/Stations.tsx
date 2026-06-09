const stations = [
  {
    name: 'Nordic Late Night',
    tag: 'Ambient · Modern Classical',
    now: 'Nils Frahm — Says',
    host: 'Curated by Eirik Vold',
    accent: '#E8C28A',
  },
  {
    name: 'Studio 7',
    tag: 'Analog Jazz',
    now: 'Bill Evans — Peace Piece',
    host: 'From the Blue Note tape vault',
    accent: '#C99A78',
  },
  {
    name: 'Black Box FM',
    tag: 'Dub Techno · Detroit',
    now: 'Basic Channel — Phylyps Trak',
    host: 'Late shift, Berghain residents',
    accent: '#9B7FB5',
  },
  {
    name: 'The Drift',
    tag: 'Shoegaze · Dream Pop',
    now: 'Slowdive — Sugar for the Pill',
    host: 'Sundays only',
    accent: '#A8B89C',
  },
  {
    name: 'Lagos Heat',
    tag: 'Afrobeats · Highlife',
    now: 'Asake — Lonely at the Top',
    host: 'Live from Surulere',
    accent: '#D9874A',
  },
  {
    name: 'Pacific Slow',
    tag: 'Lo-fi · Beats',
    now: 'Nujabes — Aruarian Dance',
    host: 'Programmed in Tokyo',
    accent: '#7FA8B5',
  },
];

export function Stations() {
  return (
    <section
      id="stations"
      className="relative py-24 sm:py-32 border-b border-[var(--color-line)]"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
              On the air right now
            </div>
            <h2 className="mt-4 font-display text-[40px] leading-[1.02] tracking-tight sm:text-5xl text-balance">
              Stations you{' '}
              <em className="not-italic text-[var(--color-accent)]">won&apos;t</em>{' '}
              find on Spotify.
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
            Three hundred and twenty stations, each programmed by a human who
            cares about transitions, tone, and the time of day.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-line)] sm:grid-cols-2 lg:grid-cols-3">
          {stations.map((s) => (
            <article
              key={s.name}
              className="group relative overflow-hidden bg-[var(--color-bg)] p-7 transition-colors hover:bg-[var(--color-bg-elevated)]"
            >
              <div
                className="absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-30 blur-3xl transition-opacity group-hover:opacity-50"
                style={{ background: s.accent }}
              />
              <div className="relative">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--color-fg-dim)]">
                  <span
                    className="h-1.5 w-1.5 rounded-full pulse-dot"
                    style={{ background: s.accent }}
                  />
                  Live
                </div>
                <h3 className="mt-5 font-display text-[28px] leading-tight tracking-tight text-[var(--color-fg)]">
                  {s.name}
                </h3>
                <div className="mt-1 text-[12px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
                  {s.tag}
                </div>
                <div className="mt-8 border-t border-[var(--color-line)] pt-5">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
                    Now playing
                  </div>
                  <div className="mt-2 text-[15px] text-[var(--color-fg)]">
                    {s.now}
                  </div>
                  <div className="mt-1 text-[12px] text-[var(--color-fg-muted)]">
                    {s.host}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import Image from 'next/image';

const stations = [
  {
    name: 'Nordic Late Night',
    tag: 'Ambient · Modern Classical',
    artist: 'Nils Frahm',
    title: 'Says',
    host: 'Curated by Eirik Vold',
    accent: '#E8C28A',
  },
  {
    name: 'Studio 7',
    tag: 'Analog Jazz',
    artist: 'Bill Evans',
    title: 'Peace Piece',
    host: 'From the Blue Note tape vault',
    accent: '#C99A78',
  },
  {
    name: 'Black Box FM',
    tag: 'Dub Techno · Detroit',
    artist: 'Basic Channel',
    title: 'Phylyps Trak',
    host: 'Late shift, Berghain residents',
    accent: '#9B7FB5',
  },
  {
    name: 'The Drift',
    tag: 'Shoegaze · Dream Pop',
    artist: 'Slowdive',
    title: 'Sugar for the Pill',
    host: 'Sundays only',
    accent: '#A8B89C',
  },
  {
    name: 'Lagos Heat',
    tag: 'Afrobeats · Highlife',
    artist: 'Asake',
    title: 'Lonely at the Top',
    host: 'Live from Surulere',
    accent: '#D9874A',
  },
  {
    name: 'Pacific Slow',
    tag: 'Lo-fi · Beats',
    artist: 'Nujabes',
    title: 'Aruarian Dance',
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
            <h2 className="font-display text-[40px] leading-[1.02] tracking-tight sm:text-5xl text-balance">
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

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stations.map((s) => (
            <article
              key={s.name}
              className="soft-card group overflow-hidden"
            >
              {/* PLACEHOLDER station art (picsum, seeded). Replace with real
                  cover photography before launch. */}
              <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-bg-soft)]">
                <Image
                  src={`https://picsum.photos/seed/lumen-${s.name.toLowerCase().replace(/\s+/g, '-')}/640/480`}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-[var(--color-bg)]/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)] backdrop-blur-sm">
                  <span
                    className="h-1.5 w-1.5 rounded-full pulse-dot"
                    style={{ background: s.accent }}
                  />
                  Live
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-display text-[24px] leading-tight tracking-tight text-[var(--color-fg)]">
                  {s.name}
                </h3>
                <div className="mt-1 text-[12px] uppercase tracking-[0.18em] text-[var(--color-fg-muted)]">
                  {s.tag}
                </div>
                <div className="mt-5 border-t border-[var(--color-line)] pt-4">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[var(--color-fg-dim)]">
                    Now playing
                  </div>
                  <div className="mt-1.5 text-[15px] text-[var(--color-fg)]">
                    {s.title}
                  </div>
                  <div className="text-[13px] text-[var(--color-fg-muted)]">
                    {s.artist}
                  </div>
                  <div className="mt-1 text-[12px] text-[var(--color-fg-dim)]">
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

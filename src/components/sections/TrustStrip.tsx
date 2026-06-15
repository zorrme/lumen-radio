/* eslint-disable @next/next/no-img-element -- external single-colour CDN SVGs in a marquee; next/image adds no value and fights the auto-width track */
// Real brand marks via the Simple Icons CDN (single-colour SVGs), tinted to
// the muted foreground so they sit on the dark theme. Logo-only: no category
// labels under each mark (design-taste §4.8). Slugs verified to resolve.
const LOGO_TINT = 'a09a8e'; // matches --color-fg-muted

const brands = [
  { name: 'Sonos', slug: 'sonos' },
  { name: 'Sennheiser', slug: 'sennheiser' },
  { name: 'Bose', slug: 'bose' },
  { name: 'JBL', slug: 'jbl' },
  { name: 'Beats', slug: 'beats' },
  { name: 'Denon', slug: 'denon' },
  { name: 'Roon', slug: 'roon' },
];

export function TrustStrip() {
  // Duplicated so the marquee loops seamlessly (the track translates -50%).
  const doubled = [...brands, ...brands];
  return (
    <section className="relative overflow-hidden border-y border-[var(--color-line)] bg-[var(--color-bg-elevated)]/40 py-8">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="text-center text-[11px] uppercase tracking-[0.22em] text-[var(--color-fg-dim)]">
          Bit-perfect on the gear you already own
        </div>
      </div>
      <div className="mt-7 flex">
        <div className="marquee-track flex shrink-0 items-center gap-16 whitespace-nowrap pr-16">
          {doubled.map((b, i) => (
            <img
              key={`${b.slug}-${i}`}
              src={`https://cdn.simpleicons.org/${b.slug}/${LOGO_TINT}`}
              alt={b.name}
              width={96}
              height={28}
              loading="lazy"
              aria-hidden={i >= brands.length}
              className="h-7 w-auto opacity-70 transition-opacity hover:opacity-100"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

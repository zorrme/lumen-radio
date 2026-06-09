const quotes = [
  {
    body: 'I haven’t turned on my regular service in two months. The cymbals just... breathe. I keep noticing details on records I’ve known for twenty years.',
    name: 'Mara Vidal',
    role: 'Mastering Engineer, Field Studios',
  },
  {
    body: 'Lumen is what every audiophile has been asking radio to be since the 90s. Late Night feels like a station, not a feed.',
    name: 'Yusuf Adeyemi',
    role: 'Stereophile contributing editor',
  },
  {
    body: 'My drive home is sacred again. CarPlay hand-off is so clean I forget I started the stream on the kitchen speakers.',
    name: 'Helena Brandt',
    role: 'Composer · Berlin',
  },
];

export function Testimonials() {
  return (
    <section className="relative py-24 sm:py-32 border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
              In the field
            </div>
            <h2 className="mt-4 font-display text-[40px] leading-[1.02] tracking-tight sm:text-5xl text-balance">
              People who hear for a{' '}
              <em className="not-italic text-[var(--color-accent)]">living</em>.
            </h2>
          </div>
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 divide-y divide-[var(--color-line)] md:grid-cols-2 md:divide-y-0 md:divide-x">
              {quotes.map((q, i) => (
                <figure
                  key={q.name}
                  className={`px-2 py-8 md:px-8 md:py-2 ${
                    i === 2 ? 'md:col-span-2 md:border-t md:border-[var(--color-line)] md:pt-10 md:mt-2' : ''
                  }`}
                >
                  <blockquote className="font-display text-[22px] leading-snug tracking-tight text-[var(--color-fg)] sm:text-[24px] text-balance">
                    <span className="text-[var(--color-accent)]">&ldquo;</span>
                    {q.body}
                    <span className="text-[var(--color-accent)]">&rdquo;</span>
                  </blockquote>
                  <figcaption className="mt-6 text-[13px]">
                    <div className="text-[var(--color-fg)]">{q.name}</div>
                    <div className="text-[var(--color-fg-muted)]">{q.role}</div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

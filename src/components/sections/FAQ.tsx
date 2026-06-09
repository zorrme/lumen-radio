const faqs = [
  {
    q: 'Do I need special hardware to hear the difference?',
    a: 'Decent headphones or speakers are enough. A USB DAC is a nice upgrade but Lumen is engineered to sound right on Apple AirPods Pro and a MacBook just as much as on a $4,000 chain.',
  },
  {
    q: 'How is Lumen different from Tidal or Apple Music Lossless?',
    a: 'They’re catalogs. Lumen is radio — 320 human-curated stations programmed by working DJs and music journalists. We use the same lossless formats but we sequence them like a station, not an algorithm.',
  },
  {
    q: 'What does “bit-perfect” actually mean?',
    a: 'The exact PCM samples from the master leave our servers, traverse the network unmodified, and reach your DAC without any resampling, dithering, or platform mixing. Most “lossless” apps don’t actually do this.',
  },
  {
    q: 'How much bandwidth does it use?',
    a: 'Around 4 Mbps for 24/96 FLAC. We have adaptive modes that drop to 16/44 (~1 Mbps) when your connection can’t keep up, but never re-encode.',
  },
  {
    q: 'Will I be charged during beta?',
    a: 'No. Beta access is free. When we open Studio plans, beta users get the first three months on us.',
  },
  {
    q: 'Where are you based?',
    a: 'A studio in Reykjavík and a server room in Stockholm. Programming staff in Lagos, Tokyo, London, Detroit, Berlin, and Brooklyn.',
  },
];

export function FAQ() {
  return (
    <section className="relative py-24 sm:py-32 border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
              Questions
            </div>
            <h2 className="mt-4 font-display text-[40px] leading-[1.02] tracking-tight sm:text-5xl text-balance">
              The short answers.
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-[var(--color-fg-muted)] max-w-sm">
              Still curious? Write to{' '}
              <a
                href="mailto:hello@lumen.fm"
                className="text-[var(--color-accent)] underline-offset-4 hover:underline"
              >
                hello@lumen.fm
              </a>{' '}
              and we&apos;ll get back the same day.
            </p>
          </div>
          <div className="lg:col-span-8">
            <div className="border-t border-[var(--color-line)]">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group border-b border-[var(--color-line)]"
                >
                  <summary className="flex items-start justify-between gap-6 py-6 text-[17px] leading-snug text-[var(--color-fg)] sm:text-[19px]">
                    <span className="text-balance">{f.q}</span>
                    <span className="mt-1 shrink-0 text-[var(--color-accent)] transition-transform group-open:rotate-45">
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path
                          d="M9 3v12M3 9h12"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </summary>
                  <div className="pb-7 pr-12 text-[15px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
                    {f.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative bg-[var(--color-bg)] py-16 sm:py-20">
      <div className="mx-auto max-w-[1320px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-2">
            <div className="flex items-center gap-2.5">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle
                  cx="11"
                  cy="11"
                  r="10"
                  stroke="currentColor"
                  strokeOpacity="0.4"
                />
                <circle cx="11" cy="11" r="5" fill="var(--color-accent)" />
              </svg>
              <span className="font-display text-xl tracking-tight">Lumen</span>
            </div>
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
              Lossless, human-curated radio from Reykjavík and Stockholm,
              everywhere you listen.
            </p>
          </div>

          <FooterCol
            title="Product"
            links={[
              { label: 'Stations', href: '#stations' },
              { label: 'Pricing', href: '#pricing' },
              { label: 'Engineering', href: '#features' },
              { label: 'Status', href: '#' },
            ]}
          />
          <FooterCol
            title="Company"
            links={[
              { label: 'About', href: '#' },
              { label: 'Press', href: '#' },
              { label: 'Privacy', href: '#' },
              { label: 'Terms', href: '#' },
            ]}
          />
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[var(--color-line)] pt-7 text-[12px] text-[var(--color-fg-dim)] sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} Lumen Radio AB · Org no. 559-244-1830</div>
          <div className="uppercase tracking-[0.18em]">
            Built for ears, not algorithms.
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-fg-dim)]">
        {title}
      </div>
      <ul className="mt-5 space-y-3">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              className="text-[14px] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

import Link from 'next/link';

export function Nav() {
  return (
    <header className="absolute top-0 left-0 right-0 z-50">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-6 py-6 sm:px-10 lg:px-16">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo />
          <span className="font-display text-xl tracking-tight">Lumen</span>
        </Link>
        <nav className="hidden items-center gap-9 text-sm text-[var(--color-fg-muted)] md:flex">
          <Link href="/listen" className="hover:text-[var(--color-fg)]">
            Listen live
          </Link>
          <a href="/#sound" className="hover:text-[var(--color-fg)]">
            Sound
          </a>
          <a href="/#features" className="hover:text-[var(--color-fg)]">
            Engineering
          </a>
          <a href="/#stations" className="hover:text-[var(--color-fg)]">
            Stations
          </a>
          <a href="/#pricing" className="hover:text-[var(--color-fg)]">
            Pricing
          </a>
        </nav>
        <Link
          href="/listen"
          className="rounded-full border border-[var(--color-line-strong)] px-4 py-2 text-[13px] text-[var(--color-fg)] hover:border-[var(--color-accent)]/60 hover:text-[var(--color-accent)]"
        >
          Listen live
        </Link>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <circle cx="11" cy="11" r="10" stroke="currentColor" strokeOpacity="0.4" />
      <circle cx="11" cy="11" r="5" fill="var(--color-accent)" />
    </svg>
  );
}

import { WaitlistForm } from '@/components/ui/WaitlistForm';

export function FinalCTA() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--color-line)] py-28 sm:py-36">
      <div className="absolute inset-0 hero-glow pointer-events-none" />
      <div className="relative mx-auto max-w-[1320px] px-6 text-center sm:px-10 lg:px-16">
        <div className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-dim)]">
          One more thing
        </div>
        <h2 className="mx-auto mt-6 max-w-3xl font-display text-[44px] leading-[1.02] tracking-tight sm:text-6xl lg:text-[72px] text-balance">
          Hear what radio was{' '}
          <em className="not-italic text-[var(--color-accent)]">always</em>{' '}
          supposed to sound like.
        </h2>
        <p className="mx-auto mt-7 max-w-xl text-[16px] leading-relaxed text-[var(--color-fg-muted)] text-pretty">
          Private beta opens monthly. Leave your email and we&apos;ll send the
          invite when your slot comes up. No newsletter, no spam.
        </p>
        <div className="mt-10 flex justify-center">
          <WaitlistForm placeholder="you@studio.com" cta="Request invite" />
        </div>
      </div>
    </section>
  );
}

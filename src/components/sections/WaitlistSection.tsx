import { Check, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import { isValidEmail } from '../../utils/keywords';
import type { ThemeMode } from '../../utils/themeMode';

export function WaitlistSection({ themeMode = 'nebula' }: { themeMode?: ThemeMode }) {
  const isBlack = themeMode === 'black';
  const [email, setEmail] = useState('');
  const [error, setError] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError(true);
      inputRef.current?.focus();
      return;
    }
    setError(false);
    setSubmitted(true);
  };

  return (
    <section id="cta" className="px-4 pb-24 scroll-mt-24">
      <div
        className="reveal relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#ff5c8a]/30 black:border-white/15 backdrop-blur-md px-6 py-16 sm:py-20 text-center shadow-[0_0_32px_rgba(255,31,90,0.16)] black:shadow-[0_0_32px_rgba(255,255,255,0.06)]"
        style={{
          background: isBlack
            ? 'linear-gradient(160deg, rgba(22, 22, 26, 0.94) 0%, rgba(10, 10, 12, 0.96) 52%, rgba(5, 5, 7, 0.98) 100%)'
            : 'linear-gradient(160deg, rgba(36, 12, 44, 0.86) 0%, rgba(11, 5, 18, 0.88) 52%, rgba(5, 3, 9, 0.92) 100%)',
        }}
      >
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050309]/85 via-[#050309]/40 to-transparent black:from-black/85 black:via-black/40"
        />
        <div
          className="absolute left-1/2 top-[-120px] h-64 w-[520px] -translate-x-1/2 rounded-full glow-backdrop pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-tight">
            One stop for every game.
            <br />
            Zero wasted hours.
            <span className="font-mono-tech mt-2.5 block text-lg sm:text-xl font-semibold text-[#ff6b98] black:text-emerald-400">
              (Yet to release)
            </span>
          </h2>

          {!submitted ? (
            <form
              id="waitlist-form"
              className="mx-auto mt-9 flex max-w-md flex-col sm:flex-row gap-3"
              noValidate
              onSubmit={handleSubmit}
            >
              <label htmlFor="waitlist-email" className="sr-only">
                Your email
              </label>
              <input
                ref={inputRef}
                id="waitlist-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="Your email"
                className={`flex-1 rounded-xl border bg-[#07030c]/70 black:bg-[#060608] px-4 py-3 text-sm text-[#f6e2e8] black:text-white placeholder-[#9e8798] black:placeholder-neutral-500 focus:border-[#ff5c8a]/70 focus:outline-none focus:ring-2 focus:ring-[#ff1f5a]/25 black:focus:border-emerald-400/70 black:focus:ring-emerald-500/25 transition-colors ${
                  error
                    ? 'border-[#ff1f5a] black:border-rose-500'
                    : 'border-[#3b1646]/80 black:border-white/15'
                }`}
              />
              <button
                type="submit"
                className="gradient-button gradient-button--waitlist shrink-0"
              >
                <Sparkles className="gradient-button__icon" aria-hidden="true" />
                <span className="gradient-text">Join Fluid Flow</span>
              </button>
            </form>
          ) : (
            <p
              id="waitlist-success"
              className="mx-auto mt-9 flex max-w-md items-center justify-center gap-2 rounded-xl border border-[#ff5c8a]/40 bg-[#ff1f5a]/15 black:border-emerald-400/40 black:bg-emerald-500/15 px-4 py-3 text-sm font-medium text-[#f6e2e8] black:text-white"
            >
              <Check className="h-4 w-4 shrink-0 text-[#ff5c8a] black:text-emerald-400" aria-hidden="true" /> This is just testing. Your email was not stored or sent.
            </p>
          )}

          {error && (
            <p id="waitlist-error" className="mt-3 text-xs font-medium text-[#ff5c8a] black:text-rose-400">
              Please enter a valid email address.
            </p>
          )}

          <p
            id="waitlist-disclaimer"
            className="mt-3.5 text-xs font-medium text-[var(--text-secondary)]"
          >
            Testing only: this email waitlist is just testing and does not store or send addresses.
          </p>

          <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
            Free to browse &nbsp;·&nbsp; Story, Graphics &amp; Action ratings &nbsp;·&nbsp; Tailored suggestions
          </p>
        </div>
      </div>
    </section>
  );
}

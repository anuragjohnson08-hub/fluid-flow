import { ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { KEYWORDS, VERDICT_TIERS, getVerdictDisplay, type OwnVerdict } from '../../utils/keywords';

const TIER_META: Record<
  OwnVerdict,
  {
    accentText: string;
    accentDot: string;
    accentBorder: string;
    meterLeft: string;
    meterWidth: string;
    meterFill: string;
    surfaceStyle?: React.CSSProperties;
    rankLabel: string;
  }
> = {
  Perfect: {
    accentText: 'text-[#34d399]',
    accentDot: 'bg-[#10b981]',
    accentBorder: 'border-[#34d399]/35 hover:border-[#34d399]/75 hover:shadow-[0_0_24px_rgba(52,211,153,0.28)]',
    meterLeft: '85%',
    meterWidth: '15%',
    meterFill: 'bg-gradient-to-r from-[#10b981] to-[#a7f3d0]',
    surfaceStyle: {
      background: 'linear-gradient(115deg, rgba(6, 78, 59, 0.52) 0%, rgba(10, 5, 16, 0.84) 55%)',
    },
    rankLabel: 'Tier 01 · Must Play',
  },
  Okish: {
    accentText: 'text-[#f59e0b]',
    accentDot: 'bg-[#f59e0b]',
    accentBorder: 'border-[#3b1646]/70 black:border-white/12 hover:border-[#f59e0b]/60 hover:shadow-[0_0_24px_rgba(245,158,11,0.2)]',
    meterLeft: '65%',
    meterWidth: '20%',
    meterFill: 'bg-gradient-to-r from-[#f59e0b] to-amber-300',
    rankLabel: 'Tier 02 · Play With Caveats',
  },
  'Time Waste': {
    accentText: 'text-rose-300',
    accentDot: 'bg-rose-400',
    accentBorder: 'border-[#3b1646]/70 black:border-white/12 hover:border-rose-400/60 hover:shadow-[0_0_24px_rgba(251,113,133,0.2)]',
    meterLeft: '0%',
    meterWidth: '65%',
    meterFill: 'bg-gradient-to-r from-rose-600 to-rose-400',
    rankLabel: 'Tier 03 · Skip & Redirect',
  },
};

const RUBRIC_ORDER: OwnVerdict[] = ['Perfect', 'Okish', 'Time Waste'];

export function PricingSection() {
  const [showActionRule, setShowActionRule] = useState(false);

  const orderedTiers = useMemo(() => {
    const byName = new Map(VERDICT_TIERS.map((t) => [t.name, t]));
    return RUBRIC_ORDER.map((name) => byName.get(name)).filter(
      (tier): tier is (typeof VERDICT_TIERS)[number] => Boolean(tier),
    );
  }, []);

  const examplesByVerdict = useMemo(() => {
    const grouped: Record<OwnVerdict, string[]> = {
      Perfect: [],
      Okish: [],
      'Time Waste': [],
    };
    for (const row of KEYWORDS) {
      grouped[row.verdict].push(row.term);
    }
    return grouped;
  }, []);

  return (
    <section id="pricing" className="px-4 py-20 scroll-mt-24">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="reveal font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#ff6b98] black:text-emerald-400">
              Rating Rubric &amp; Verdict Scale
            </p>
            <h2 className="reveal mt-2 font-display nebula-heading text-4xl sm:text-5xl font-semibold tracking-tight text-white">
              Simple Own Ratings
            </h2>
            <p className="reveal mt-3 text-sm sm:text-base text-[#d8c7d4] black:text-neutral-400 nebula-copy leading-relaxed">
              Every game on Fluid Flow receives one clear verdict alongside Story, Graphics, and Action scores and tailored game suggestions.
            </p>
          </div>

          <div className="reveal flex flex-wrap items-center gap-3 rounded-2xl border border-[#3b1646]/75 bg-[#0a0510]/80 black:border-white/12 black:bg-[#09090b]/92 backdrop-blur-md px-4 py-3 shrink-0">
            <span className="text-xs font-medium text-[#d8c7d4] black:text-neutral-400">
              {showActionRule ? 'Showing Action Rule' : 'Showing 0–10 Score'}
            </span>
            <button
              type="button"
              id="billing-toggle"
              role="switch"
              aria-checked={showActionRule}
              aria-label="Toggle suggestion rules view"
              onClick={() => setShowActionRule((prev) => !prev)}
              className={`relative h-6 w-11 rounded-full border border-[#3b1646]/80 black:border-white/15 transition-colors cursor-pointer ${
                showActionRule ? 'bg-[#ff1f5a] black:bg-emerald-500' : 'bg-[#1b0d26] black:bg-neutral-800'
              }`}
            >
              <span
                id="toggle-knob"
                className="toggle-knob absolute left-0.5 top-0.5 h-[18px] w-[18px] rounded-full bg-[#f6e2e8] black:bg-white shadow"
                style={{ transform: showActionRule ? 'translateX(20px)' : 'translateX(0)' }}
              />
            </button>
            <span className="text-xs font-semibold text-[#f6e2e8] black:text-white">Show Suggestion Action</span>
          </div>
        </div>

        {/* Continuous 0-10 Verdict Scale Bar */}
        <div className="reveal mt-10 rounded-2xl border border-[#3b1646]/70 bg-[#0a0510]/80 black:border-white/12 black:bg-[#09090b]/92 backdrop-blur-md p-4 sm:p-5 shadow-[0_0_20px_-5px_rgba(255,31,90,0.1)] black:shadow-none">
          <div className="font-mono-tech flex items-center justify-between text-[11px] font-semibold text-[#d8c7d4] black:text-neutral-400">
            <span>0.0 · Time Waste</span>
            <span>6.5 · Okish Cutoff</span>
            <span>8.5 · Perfect Cutoff</span>
            <span>10.0</span>
          </div>
          <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#06030a] black:bg-neutral-900">
            <div className="h-full bg-rose-500/75" style={{ width: '65%' }} title="Time Waste: Below 6.5" />
            <div className="h-full bg-[#f59e0b]/85" style={{ width: '20%' }} title="Okish: 6.5 - 8.4" />
            <div
              className="h-full bg-gradient-to-r from-[#10b981] to-[#a7f3d0]"
              style={{ width: '15%' }}
              title="Perfect: 8.5 - 10"
            />
          </div>
        </div>

        {/* Verdict Rubric Rows */}
        <div id="plans" className="mt-5 space-y-4">
          {orderedTiers.map((tier) => {
            const display = getVerdictDisplay(tier, showActionRule);
            const meta = TIER_META[tier.name];
            const examples = examplesByVerdict[tier.name];

            return (
              <article
                key={tier.name}
                className={`reveal group relative overflow-hidden rounded-2xl border bg-[#0a0510]/80 black:bg-[#09090b]/92 backdrop-blur-md p-6 sm:p-7 shadow-[0_0_20px_-5px_rgba(255,31,90,0.08)] black:shadow-none hover:-translate-y-1.5 transition-all duration-300 ${meta.accentBorder}`}
                style={meta.surfaceStyle}
              >
                {meta.surfaceStyle && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050309]/85 via-[#050309]/40 to-transparent black:from-black/85 black:via-black/40"
                  />
                )}
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-center">
                  {/* Verdict Name & Score / Action Threshold */}
                  <div className="lg:col-span-4">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${meta.accentDot}`} aria-hidden="true" />
                      <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#d8c7d4] black:text-neutral-400">
                        {meta.rankLabel}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-baseline justify-between lg:block gap-3">
                      <h3 className="font-display text-2xl font-semibold text-[#f6e2e8] black:text-white group-hover:text-white transition-colors">
                        {tier.name}
                      </h3>
                      <p className="lg:mt-2 flex items-baseline gap-1.5">
                        <span
                          key={`${tier.name}-${showActionRule ? 'action' : 'score'}`}
                          className={`price-pop font-mono-tech inline-flex items-center rounded-lg border border-white/10 bg-[#07030c]/80 black:bg-[#050507] px-2.5 py-0.5 text-2xl sm:text-3xl font-bold ${meta.accentText}`}
                        >
                          {display.headline}
                        </span>
                        {!showActionRule && <span className="font-mono-tech text-xs font-semibold text-[#d8c7d4] black:text-neutral-400">/10</span>}
                      </p>
                    </div>

                    <p className="mt-2 text-xs text-[#d8c7d4] black:text-neutral-400">{display.subtext}</p>

                    <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/5 relative overflow-hidden">
                      <div
                        className={`absolute top-0 bottom-0 rounded-full ${meta.meterFill}`}
                        style={{ left: meta.meterLeft, width: meta.meterWidth }}
                      />
                    </div>
                  </div>

                  {/* Story, Graphics & Action Rubric Breakdown */}
                  <div className="lg:col-span-5 lg:border-l lg:border-[#3b1646]/65 black:lg:border-white/10 lg:pl-6">
                    <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#d8c7d4] black:text-neutral-400">
                      How Story, Graphics &amp; Action Score Here
                    </p>
                    <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 text-xs sm:text-sm text-[#f6e2e8]/92 black:text-neutral-200">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 leading-snug">
                          <span
                            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${meta.accentDot}`}
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Real Examples & Verdict Action */}
                  <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 lg:border-l lg:border-[#3b1646]/65 black:lg:border-white/10 lg:pl-6">
                    {examples.length > 0 && (
                      <div className="lg:text-right">
                        <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#d8c7d4] black:text-neutral-400">
                          Rated Examples
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#f6e2e8]/92 black:text-neutral-200">
                          {examples.join(' · ')}
                        </p>
                      </div>
                    )}

                    <a
                      href="#cta"
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                        tier.popular
                          ? 'btn-emerald-preserve text-white group-hover:brightness-110'
                          : 'border border-[#3b1646]/80 bg-[#140a1f]/85 text-[#f6e2e8] hover:bg-[#1e0d2e] hover:border-[#ff1f5a]/60 group-hover:text-[#ff5c8a] black:border-white/15 black:bg-[#111114] black:text-neutral-100 black:hover:bg-[#18181b] black:hover:border-white/35 black:group-hover:text-emerald-400'
                      }`}
                    >
                      <span>{tier.ctaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

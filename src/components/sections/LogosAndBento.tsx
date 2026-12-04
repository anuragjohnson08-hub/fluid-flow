import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { REVIEW_API_PROVIDERS } from '../../data/reviewApis';
import { buildWallWavePath } from '../../utils/bentoWave';
import type { ThemeMode } from '../../utils/themeMode';

const INITIAL_TOP_WAVE = buildWallWavePath({
  startX: 112,
  startY: 48,
  endX: 154,
  endY: 47,
  phase: 0,
});

const INITIAL_BOTTOM_WAVE = buildWallWavePath({
  startX: 112,
  startY: 110,
  endX: 154,
  endY: 107,
  phase: 0.42,
});

const LOGOS = [
  {
    name: 'Story Rich',
    mark: (
      <path d="M4 12 L12 4 L12 10 L20 10 L20 14 L12 14 L12 20 Z" fill="currentColor" />
    ),
  },
  {
    name: 'Graphics Craft',
    mark: (
      <path
        d="M4 4 L12 12 L4 20 M20 4 L12 12 L20 20"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    ),
  },
  {
    name: 'Fast Action',
    mark: (
      <>
        <circle cx="8" cy="8" r="4" fill="currentColor" />
        <circle cx="16" cy="8" r="4" fill="currentColor" opacity=".7" />
        <circle cx="8" cy="16" r="4" fill="currentColor" opacity=".7" />
        <circle cx="16" cy="16" r="4" fill="currentColor" />
      </>
    ),
  },
  {
    name: 'Perfect Picks',
    mark: (
      <path
        d="M2 12 H7 L10 5 L14 19 L17 12 H22"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    name: 'Okish Titles',
    mark: (
      <>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M12 3 V21" stroke="currentColor" strokeWidth="2.5" />
      </>
    ),
  },
  {
    name: 'Time Waste Alerts',
    mark: (
      <path
        d="M12 3 L21 20 H3 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    ),
  },
  {
    name: 'Smart Suggestions',
    mark: (
      <path
        d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z"
        fill="currentColor"
      />
    ),
  },
  {
    name: 'One-Stop Hub',
    mark: (
      <path
        d="M4 8 H14 M4 16 H14 M17 6 L21 12 L17 18"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
];

const CREDIT_FLOAT_MOTION = [
  { offsetClass: 'sm:-translate-y-1', dur: '5.8s', delay: '0s', x: '2px', y: '-4px', featured: true },
  { offsetClass: 'sm:translate-y-1', dur: '6.6s', delay: '-1.4s', x: '-2.5px', y: '-3.5px', featured: false },
  { offsetClass: 'sm:-translate-y-1', dur: '6.1s', delay: '-2.8s', x: '2px', y: '-4.5px', featured: true },
  { offsetClass: 'sm:translate-y-0.5', dur: '7.0s', delay: '-0.9s', x: '-2px', y: '-3.5px', featured: true },
  { offsetClass: 'sm:-translate-y-0.5', dur: '5.5s', delay: '-3.3s', x: '2.5px', y: '-4px', featured: false },
  { offsetClass: 'sm:translate-y-1', dur: '6.4s', delay: '-2.1s', x: '-2px', y: '-4px', featured: false },
] as const;

export function LogosAndBento({ themeMode = 'nebula' }: { themeMode?: ThemeMode }) {
  const isBlack = themeMode === 'black';
  const sectionRef = useRef<HTMLElement | null>(null);
  const creditsStageRef = useRef<HTMLDivElement | null>(null);
  const suggestWrapRef = useRef<HTMLDivElement | null>(null);
  const topWaveRef = useRef<SVGPathElement | null>(null);
  const bottomWaveRef = useRef<SVGPathElement | null>(null);
  const [mouseActive, setMouseActive] = useState(false);
  const [creditsVisible, setCreditsVisible] = useState(true);

  useEffect(() => {
    const stage = creditsStageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setCreditsVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wrap = suggestWrapRef.current;
    const topPath = topWaveRef.current;
    const bottomPath = bottomWaveRef.current;
    if (!wrap || !topPath || !bottomPath) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    const rect = wrap.getBoundingClientRect();
    let isVisible = rect.bottom > 0 && rect.top < window.innerHeight;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      // Slow traveling wave (~0.32 cycles/sec)
      const phase = ((now - startTime) / 1000) * 0.32;
      topPath.setAttribute(
        'd',
        buildWallWavePath({
          startX: 112,
          startY: 48,
          endX: 154,
          endY: 47,
          phase,
        }),
      );
      bottomPath.setAttribute(
        'd',
        buildWallWavePath({
          startX: 112,
          startY: 110,
          endX: 154,
          endY: 107,
          phase: phase + 0.42,
        }),
      );
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === 0 && isVisible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    if (isVisible) {
      startLoop();
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0 },
      );
      observer.observe(wrap);
      return () => {
        stopLoop();
        observer.disconnect();
      };
    }

    isVisible = true;
    startLoop();
    return () => stopLoop();
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const secRect = sec.getBoundingClientRect();
    const sx = e.clientX - secRect.left;
    const sy = e.clientY - secRect.top;
    sec.style.setProperty('--section-mx', `${sx.toFixed(1)}px`);
    sec.style.setProperty('--section-my', `${sy.toFixed(1)}px`);

    const cards = sec.querySelectorAll<HTMLElement>('.logo-glow-card');
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--card-mx', `${(e.clientX - r.left).toFixed(1)}px`);
      card.style.setProperty('--card-my', `${(e.clientY - r.top).toFixed(1)}px`);
    });
  };

  return (
    <>
      <section
        ref={sectionRef}
        data-testid="logos-tracker-section"
        data-mouse-active={mouseActive ? 'true' : 'false'}
        onMouseEnter={(e) => {
          setMouseActive(true);
          handleMouseMove(e);
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setMouseActive(false)}
        className={`logos-tracker-section relative overflow-hidden px-4 py-16 ${
          mouseActive ? 'is-mouse-active' : ''
        }`}
      >
        <div className="relative z-10 mx-auto max-w-4xl reveal">
          <p className="text-center text-sm text-[#d8c7d4] black:text-neutral-400 nebula-copy">
            Everything Fluid Flow tracks across every game review
          </p>
          <div id="logos" className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {LOGOS.map((logo) => (
              <div
                key={logo.name}
                className="logo-glow-card relative flex items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-[#3b1646]/70 bg-[#0a0510]/80 backdrop-blur-md px-4 py-5 text-[#d8c7d4] opacity-95 hover:-translate-y-1.5 hover:opacity-100 hover:text-white hover:bg-[#140920]/85 hover:border-[#ff1f5a]/55 hover:shadow-[0_0_24px_rgba(255,31,90,0.22)] black:border-white/12 black:bg-[#09090b]/92 black:text-neutral-300 black:hover:bg-[#111114] black:hover:border-white/30 black:hover:shadow-[0_0_24px_rgba(255,255,255,0.08)] transition-all duration-300"
              >
                <svg viewBox="0 0 24 24" className="relative z-10 h-5 w-5 shrink-0" aria-hidden="true">
                  {logo.mark}
                </svg>
                <span className="relative z-10 text-sm font-semibold tracking-tight">{logo.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="bento" className="px-4 py-16 scroll-mt-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="reveal mx-auto max-w-2xl text-center font-display nebula-heading text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
            All game reviews in one stop, paired with honest ratings and tailored suggestions.
          </h2>

          <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-5">
            <article className="reveal group relative rounded-2xl border border-[#3b1646]/70 bg-[#0a0510]/80 backdrop-blur-md p-6 shadow-[0_0_20px_-5px_rgba(255,31,90,0.08)] hover:-translate-y-1.5 hover:border-[#ff1f5a]/55 hover:shadow-[0_0_26px_rgba(255,31,90,0.2)] black:border-white/12 black:bg-[#09090b]/92 black:shadow-none black:hover:border-white/30 black:hover:shadow-[0_0_24px_rgba(255,255,255,0.08)] transition-all duration-300 overflow-hidden">
              <div className="flex h-44 items-center justify-center rounded-xl border border-[#3b1646]/65 bg-[#07030c]/80 black:border-white/10 black:bg-[#050507] p-2">
                <svg
                  viewBox="0 0 280 150"
                  className="h-40 w-full max-w-[280px]"
                  role="img"
                  aria-label="All 3 own ratings: Perfect, Okish, and Time Waste"
                >
                  <defs>
                    <linearGradient id="ringPerfect" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#6EE7B7" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                    <linearGradient id="ringOkish" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FDE68A" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                    <linearGradient id="ringWaste" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FDA4AF" />
                      <stop offset="100%" stopColor="#E11D48" />
                    </linearGradient>
                  </defs>

                  <ellipse cx="64" cy="128" rx="44" ry="7" fill={isBlack ? '#10b981' : '#ff1f5a'} opacity=".2" />

                  <g transform="rotate(-90 64 74)">
                    <circle
                      cx="64"
                      cy="74"
                      r="40"
                      fill={isBlack ? '#09090b' : '#090410'}
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth="9"
                    />
                    <circle
                      cx="64"
                      cy="74"
                      r="40"
                      fill="none"
                      stroke="url(#ringPerfect)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray="92 260"
                      strokeDashoffset="0"
                    />
                    <circle
                      cx="64"
                      cy="74"
                      r="40"
                      fill="none"
                      stroke="url(#ringOkish)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray="71 260"
                      strokeDashoffset="-106"
                    />
                    <circle
                      cx="64"
                      cy="74"
                      r="40"
                      fill="none"
                      stroke="url(#ringWaste)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray="46 260"
                      strokeDashoffset="-191"
                    />
                  </g>

                  <text
                    x="64"
                    y="71"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="800"
                  >
                    3
                  </text>
                  <text
                    x="64"
                    y="85"
                    textAnchor="middle"
                    fill="#9ca3af"
                    fontSize="8"
                    fontWeight="700"
                    letterSpacing="0.08em"
                  >
                    RATINGS
                  </text>

                  <g>
                    <rect
                      x="126"
                      y="22"
                      width="142"
                      height="30"
                      rx="8"
                      fill={isBlack ? '#09090b' : '#090410'}
                      stroke="rgba(52,211,153,0.4)"
                      strokeWidth="1"
                    />
                    <circle cx="141" cy="37" r="4" fill="#34D399" />
                    <text x="152" y="40.5" fill="#f9fafb" fontSize="11" fontWeight="700">
                      Perfect
                    </text>
                    <text
                      x="257"
                      y="40.5"
                      textAnchor="end"
                      fill="#6EE7B7"
                      fontSize="10"
                      fontWeight="700"
                    >
                      8.5–10
                    </text>

                    <rect
                      x="126"
                      y="59"
                      width="142"
                      height="30"
                      rx="8"
                      fill={isBlack ? '#09090b' : '#090410'}
                      stroke="rgba(251,191,36,0.38)"
                      strokeWidth="1"
                    />
                    <circle cx="141" cy="74" r="4" fill="#FBBF24" />
                    <text x="152" y="77.5" fill="#f9fafb" fontSize="11" fontWeight="700">
                      Okish
                    </text>
                    <text
                      x="257"
                      y="77.5"
                      textAnchor="end"
                      fill="#FCD34D"
                      fontSize="10"
                      fontWeight="700"
                    >
                      6.5–8.4
                    </text>

                    <rect
                      x="126"
                      y="96"
                      width="142"
                      height="30"
                      rx="8"
                      fill={isBlack ? '#09090b' : '#090410'}
                      stroke="rgba(251,113,133,0.38)"
                      strokeWidth="1"
                    />
                    <circle cx="141" cy="111" r="4" fill="#FB7185" />
                    <text x="152" y="114.5" fill="#f9fafb" fontSize="11" fontWeight="700">
                      Time Waste
                    </text>
                    <text
                      x="257"
                      y="114.5"
                      textAnchor="end"
                      fill="#FDA4AF"
                      fontSize="10"
                      fontWeight="700"
                    >
                      &lt; 6.5
                    </text>
                  </g>
                </svg>
              </div>
              <h3 className="mt-5 text-base font-bold text-[#f6e2e8] black:text-white group-hover:text-white transition-colors">
                Simple own rating
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#d8c7d4] black:text-neutral-400">
                No confusing decimals. Every game gets a direct verdict: Perfect, Okish, or Time Waste.
              </p>
            </article>

            <article
              className="reveal group relative lg:col-span-2 rounded-2xl border border-[#3b1646]/75 backdrop-blur-md p-6 shadow-[0_0_20px_-5px_rgba(255,31,90,0.1)] hover:-translate-y-1.5 hover:border-[#ff1f5a]/55 hover:shadow-[0_0_26px_rgba(255,31,90,0.22)] black:border-white/12 black:shadow-none black:hover:border-white/30 black:hover:shadow-[0_0_24px_rgba(255,255,255,0.08)] transition-all duration-300 overflow-hidden"
              style={{
                background: isBlack
                  ? 'linear-gradient(135deg, rgba(20, 20, 24, 0.92) 0%, rgba(10, 10, 12, 0.94) 55%, rgba(5, 5, 7, 0.96) 100%)'
                  : 'linear-gradient(135deg, rgba(28, 11, 38, 0.84) 0%, rgba(11, 5, 18, 0.84) 55%, rgba(5, 3, 9, 0.88) 100%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050309]/85 via-[#050309]/35 to-transparent black:from-black/85 black:via-black/35"
              />
              <div
                className="absolute -right-16 -top-16 h-56 w-56 rounded-full glow-backdrop pointer-events-none"
                aria-hidden="true"
              />
              <div
                ref={creditsStageRef}
                data-testid="review-apis-panel"
                className={`credit-float-stage relative overflow-hidden rounded-xl border border-[#3b1646]/70 bg-[#07030c]/85 black:border-white/10 black:bg-[#050507]/95 px-4 py-3.5 ${
                  creditsVisible ? 'is-visible' : ''
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-70"
                  style={{
                    background: isBlack
                      ? 'radial-gradient(ellipse 65% 55% at 50% 52%, rgba(52, 211, 153, 0.08), transparent 72%)'
                      : 'radial-gradient(ellipse 65% 55% at 50% 52%, rgba(255, 31, 90, 0.12), transparent 72%)',
                  }}
                />

                <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-[#3b1646]/75 black:border-white/10">
                  <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ff6b98] black:text-emerald-400 whitespace-nowrap">
                    Review Credits
                  </span>
                  <span className="font-mono-tech text-[10px] font-medium text-[#d8c7d4] black:text-neutral-400 whitespace-nowrap">
                    {REVIEW_API_PROVIDERS.length} API Sources
                  </span>
                </div>

                <div
                  role="list"
                  aria-label="Game review websites credited via API"
                  className="relative z-10 grid grid-cols-2 sm:grid-cols-3 place-items-center gap-x-4 gap-y-5 py-6"
                >
                  {REVIEW_API_PROVIDERS.map((provider, idx) => {
                    const motion = CREDIT_FLOAT_MOTION[idx % CREDIT_FLOAT_MOTION.length];
                    const floatStyle = {
                      '--float-dur': motion.dur,
                      '--float-delay': motion.delay,
                      '--float-x': motion.x,
                      '--float-y': motion.y,
                    } as CSSProperties;

                    return (
                      <div key={provider.id} role="listitem" className={`${motion.offsetClass} text-center`}>
                        <a
                          href={provider.siteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid={`review-credit-${provider.id}`}
                          aria-label={`Visit ${provider.name} official site`}
                          style={floatStyle}
                          className="credit-float-item inline-block text-sm sm:text-base font-bold tracking-tight text-white/85 underline decoration-white/25 underline-offset-4 hover:text-white hover:decoration-white transition-colors"
                        >
                          {provider.name}
                        </a>
                      </div>
                    );
                  })}
                </div>

                <p className="relative z-10 pt-2 border-t border-[#3b1646]/70 black:border-white/10 text-center text-[10px] text-[#d8c7d4] black:text-neutral-400">
                  All game scores &amp; review snippets credited to their source APIs · Metacritic via RAWG
                </p>
              </div>
              <h3 className="relative z-10 mt-5 text-base font-bold text-[#f6e2e8] black:text-white group-hover:text-white transition-colors">
                All game reviews in one stop
              </h3>
              <p className="relative z-10 mt-2 text-sm leading-relaxed text-[#d8c7d4] black:text-neutral-400">
                Read full breakdowns, verdict tags, and score summaries side by side without bouncing between scattered sites.
              </p>
            </article>

            <article
              className="reveal group relative lg:col-span-2 rounded-2xl border border-[#3b1646]/70 backdrop-blur-md p-6 shadow-[0_0_20px_-5px_rgba(255,31,90,0.08)] hover:-translate-y-1.5 hover:border-[#ff1f5a]/55 hover:shadow-[0_0_26px_rgba(255,31,90,0.2)] black:border-white/12 black:shadow-none black:hover:border-white/30 black:hover:shadow-[0_0_24px_rgba(255,255,255,0.08)] transition-all duration-300 overflow-hidden"
              style={{
                background: isBlack
                  ? 'linear-gradient(160deg, rgba(20, 20, 24, 0.92) 0%, rgba(8, 8, 10, 0.96) 60%)'
                  : 'linear-gradient(160deg, rgba(28, 11, 38, 0.84) 0%, rgba(11, 5, 18, 0.86) 60%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050309]/85 via-[#050309]/35 to-transparent black:from-black/85 black:via-black/35"
              />
              <div className="chart relative z-10 rounded-xl border border-[#3b1646]/70 bg-[#07030c]/85 black:border-white/10 black:bg-[#050507]/95 p-5">
                <p className="font-mono-tech flex items-baseline gap-2.5 text-3xl font-bold text-white">
                  <span data-count="9.4" data-dec="1" data-suffix="/10">
                    9.4/10
                  </span>
                  <span className="text-xs font-semibold text-[#ff6b98] black:text-emerald-400">Story · Graphics · Action</span>
                </p>
                <svg viewBox="0 0 560 150" className="mt-3 w-full" role="img" aria-label="Story, graphics, and action ratings chart">
                  <defs>
                    <linearGradient id="gd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={isBlack ? '#10b981' : '#ff1f5a'} stopOpacity=".42" />
                      <stop offset="100%" stopColor={isBlack ? '#10b981' : '#ff1f5a'} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 35H560 M0 75H560 M0 115H560 M80 0V150 M200 0V150 M320 0V150 M440 0V150"
                    stroke={isBlack ? 'rgba(255,255,255,.07)' : 'rgba(246,226,232,.07)'}
                  />
                  <text x="4" y="30" fontSize="9" fill={isBlack ? '#71717a' : '#9e8798'}>
                    10
                  </text>
                  <text x="4" y="70" fontSize="9" fill={isBlack ? '#71717a' : '#9e8798'}>
                    7.5
                  </text>
                  <path
                    className="area"
                    d="M0 122 C60 116 90 104 150 96 C210 88 240 98 300 74 C360 50 400 60 460 38 C505 22 540 20 560 16 L560 150 L0 150 Z"
                    fill="url(#gd)"
                  />
                  <path
                    className="line"
                    d="M0 122 C60 116 90 104 150 96 C210 88 240 98 300 74 C360 50 400 60 460 38 C505 22 540 20 560 16"
                    fill="none"
                    stroke={isBlack ? '#34d399' : '#ff1f5a'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle className="dot" cx="560" cy="16" r="4" fill={isBlack ? '#ffffff' : '#f6e2e8'} />
                </svg>
              </div>
              <h3 className="relative z-10 mt-5 text-base font-bold text-[#f6e2e8] black:text-white group-hover:text-white transition-colors">
                Rated on Story, Graphics &amp; Action
              </h3>
              <p className="relative z-10 mt-2 text-sm leading-relaxed text-[#d8c7d4] black:text-neutral-400">
                Every title is scored on the three pillars players care about most: narrative depth, visual craft, and action feel.
              </p>
            </article>

            <article className="reveal group relative rounded-2xl border border-[#3b1646]/70 bg-[#0a0510]/80 backdrop-blur-md p-6 shadow-[0_0_20px_-5px_rgba(255,31,90,0.08)] hover:-translate-y-1.5 hover:border-[#ff1f5a]/55 hover:shadow-[0_0_26px_rgba(255,31,90,0.2)] black:border-white/12 black:bg-[#09090b]/92 black:shadow-none black:hover:border-white/30 black:hover:shadow-[0_0_24px_rgba(255,255,255,0.08)] transition-all duration-300 overflow-hidden">
              <div ref={suggestWrapRef} className="flex h-44 items-center justify-center rounded-xl border border-[#3b1646]/65 bg-[#07030c]/80 black:border-white/10 black:bg-[#050507] p-2">
                <svg
                  viewBox="0 0 280 154"
                  className="h-40 w-full max-w-[280px]"
                  role="img"
                  aria-label="Game suggestions matched from Story, Graphics, and Action scores"
                >
                  <defs>
                    <linearGradient id="suggestFlow" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={isBlack ? '#059669' : '#c01245'} stopOpacity="0.55" />
                      <stop offset="50%" stopColor={isBlack ? '#34d399' : '#ff1f5a'} stopOpacity="0.98" />
                      <stop offset="100%" stopColor={isBlack ? '#ffffff' : '#f6e2e8'} stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="barFill" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={isBlack ? '#059669' : '#c01245'} />
                      <stop offset="100%" stopColor={isBlack ? '#34d399' : '#ff5c8a'} />
                    </linearGradient>
                  </defs>

                  {/* Connecting flow lines from Story/Graphics/Action ratings to suggested games */}
                  <path
                    ref={topWaveRef}
                    data-testid="suggest-wave-top"
                    d={INITIAL_TOP_WAVE}
                    fill="none"
                    stroke="url(#suggestFlow)"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M112 79 C134 79, 134 52, 154 52"
                    fill="none"
                    stroke="url(#suggestFlow)"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                  <path
                    ref={bottomWaveRef}
                    data-testid="suggest-wave-bottom"
                    d={INITIAL_BOTTOM_WAVE}
                    fill="none"
                    stroke="url(#suggestFlow)"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Left panel: Story, Graphics, Action rating inputs */}
                  <g>
                    <rect
                      x="8"
                      y="18"
                      width="104"
                      height="118"
                      rx="10"
                      fill={isBlack ? '#09090b' : '#0a0510'}
                      stroke={isBlack ? 'rgba(255,255,255,0.16)' : 'rgba(255,92,138,0.35)'}
                      strokeWidth="1"
                    />
                    <text
                      x="18"
                      y="33"
                      fill={isBlack ? '#a1a1aa' : '#c4b1be'}
                      fontSize="7.5"
                      fontWeight="700"
                      letterSpacing="0.08em"
                    >
                      YOUR RATINGS
                    </text>

                    {/* Story */}
                    <text x="18" y="48" fill={isBlack ? '#f4f4f5' : '#f6e2e8'} fontSize="9.5" fontWeight="600">
                      Story
                    </text>
                    <text x="102" y="48" textAnchor="end" fill={isBlack ? '#f4f4f5' : '#f6e2e8'} fontSize="9.5" fontWeight="700">
                      9.2
                    </text>
                    <rect x="18" y="53" width="84" height="4.5" rx="2.25" fill={isBlack ? 'rgba(255,255,255,0.08)' : 'rgba(255,92,138,0.12)'} />
                    <rect x="18" y="53" width="74" height="4.5" rx="2.25" fill="url(#barFill)" />

                    {/* Graphics */}
                    <text x="18" y="77" fill={isBlack ? '#f4f4f5' : '#f6e2e8'} fontSize="9.5" fontWeight="600">
                      Graphics
                    </text>
                    <text x="102" y="77" textAnchor="end" fill={isBlack ? '#f4f4f5' : '#f6e2e8'} fontSize="9.5" fontWeight="700">
                      9.5
                    </text>
                    <rect x="18" y="82" width="84" height="4.5" rx="2.25" fill={isBlack ? 'rgba(255,255,255,0.08)' : 'rgba(255,92,138,0.12)'} />
                    <rect x="18" y="82" width="79" height="4.5" rx="2.25" fill="url(#barFill)" />

                    {/* Action */}
                    <text x="18" y="106" fill={isBlack ? '#f4f4f5' : '#f6e2e8'} fontSize="9.5" fontWeight="600">
                      Action
                    </text>
                    <text x="102" y="106" textAnchor="end" fill="#ffffff" fontSize="9.5" fontWeight="700">
                      9.8
                    </text>
                    <rect x="18" y="111" width="84" height="4.5" rx="2.25" fill={isBlack ? 'rgba(255,255,255,0.08)' : 'rgba(255,92,138,0.12)'} />
                    <rect x="18" y="111" width="82" height="4.5" rx="2.25" fill="url(#barFill)" />
                  </g>

                  {/* Center match indicator node */}
                  <circle cx="133" cy="77" r="10" fill={isBlack ? '#09090b' : '#0a0510'} stroke={isBlack ? '#34d399' : '#ff5c8a'} strokeWidth="1.25" />
                  <path
                    d="M129.5 77 H136.5 M134 74.2 L136.8 77 L134 79.8"
                    fill="none"
                    stroke={isBlack ? '#ffffff' : '#f6e2e8'}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Right panel: Matched game suggestions */}
                  <g>
                    {/* Suggestion 1 */}
                    <rect
                      x="154"
                      y="22"
                      width="118"
                      height="50"
                      rx="10"
                      fill={isBlack ? '#111114' : '#180b24'}
                      stroke={isBlack ? 'rgba(52,211,153,0.45)' : 'rgba(255,92,138,0.5)'}
                      strokeWidth="1"
                    />
                    <text
                      x="164"
                      y="36"
                      fill={isBlack ? '#34d399' : '#ff5c8a'}
                      fontSize="7.5"
                      fontWeight="700"
                      letterSpacing="0.06em"
                    >
                      TOP MATCH
                    </text>
                    <text x="262" y="36" textAnchor="end" fill={isBlack ? '#f4f4f5' : '#f6e2e8'} fontSize="8.5" fontWeight="800">
                      98%
                    </text>
                    <text x="164" y="51" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
                      Sekiro
                    </text>
                    <text x="164" y="63" fill={isBlack ? '#a1a1aa' : '#c4b1be'} fontSize="8">
                      Action 9.8 · Story 9.0
                    </text>

                    {/* Suggestion 2 */}
                    <rect
                      x="154"
                      y="82"
                      width="118"
                      height="50"
                      rx="10"
                      fill={isBlack ? '#09090b' : '#0a0510'}
                      stroke={isBlack ? 'rgba(255,255,255,0.14)' : 'rgba(255,92,138,0.28)'}
                      strokeWidth="1"
                    />
                    <text
                      x="164"
                      y="96"
                      fill={isBlack ? '#a1a1aa' : '#c4b1be'}
                      fontSize="7.5"
                      fontWeight="700"
                      letterSpacing="0.06em"
                    >
                      NEXT PICK
                    </text>
                    <text x="262" y="96" textAnchor="end" fill={isBlack ? '#f4f4f5' : '#f6e2e8'} fontSize="8.5" fontWeight="800">
                      94%
                    </text>
                    <text x="164" y="111" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
                      Lies of P
                    </text>
                    <text x="164" y="123" fill={isBlack ? '#a1a1aa' : '#c4b1be'} fontSize="8">
                      Graphics 9.4 · Action 9.2
                    </text>
                  </g>
                </svg>
              </div>
              <h3 className="mt-5 text-base font-bold text-[#f6e2e8] black:text-white group-hover:text-white transition-colors">
                Game suggestions based on ratings
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#d8c7d4] black:text-neutral-400">
                Get smart next-game picks matched directly to the Story, Graphics, and Action scores you love.
              </p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

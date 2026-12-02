import {
  BarChart3,
  Bell,
  FileCheck,
  Gauge,
  Link2,
  MousePointerClick,
  Radar,
  Sparkles,
  Target,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Gauge,
    title: 'One-stop review feed',
    desc: 'Every game review, core verdict, and score summary lives in one clean, searchable place.',
  },
  {
    icon: MousePointerClick,
    title: 'Simple own rating',
    desc: 'Skip bloated 100-point scales. Every review ends with Perfect, Okish, or Time Waste.',
  },
  {
    icon: FileCheck,
    title: 'Story rating',
    desc: 'Evaluates narrative depth, dialogue, pacing, and worldbuilding before you commit.',
  },
  {
    icon: Sparkles,
    title: 'Graphics rating',
    desc: 'Measures art direction, lighting, visual polish, and frame stability across platforms.',
  },
  {
    icon: Link2,
    title: 'Action rating',
    desc: 'Scores combat responsiveness, encounter variety, and moment-to-moment gameplay flow.',
  },
  {
    icon: Bell,
    title: 'Suggestions from your ratings',
    desc: 'Recommends your next game directly from the Story, Graphics, and Action scores you prefer.',
  },
  {
    icon: BarChart3,
    title: 'Perfect picks spotlight',
    desc: 'Surface unforgettable, must-play titles right away when you only want top-tier quality.',
  },
  {
    icon: Radar,
    title: 'Time waste filter',
    desc: 'Spot repetitive padding, broken launches, and weak loops before spending money or time.',
  },
  {
    icon: Target,
    title: 'Instant Dynamic Island search',
    desc: 'Filter titles by game name, Perfect/Okish/Time Waste verdict, or Story, Graphics, and Action.',
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="px-4 py-20 scroll-mt-24"
      style={{
        background: 'linear-gradient(180deg, transparent, rgba(255, 31, 90, 0.05) 30%, transparent)',
      }}
    >
      <div className="mx-auto max-w-5xl">
        <h2 className="reveal text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.05]">
          Play smarter.
          <br />
          Skip the noise.
        </h2>
        <div
          id="feature-list"
          className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="reveal group relative overflow-hidden rounded-2xl border border-[#3b1646]/70 bg-[#0a0510]/80 backdrop-blur-md p-6 shadow-[0_0_20px_-5px_rgba(255,31,90,0.08),0_24px_48px_-12px_rgba(5,3,9,0.85)] hover:-translate-y-1.5 hover:border-[#ff1f5a]/55 hover:bg-[#140a1f]/85 hover:shadow-[0_0_26px_rgba(255,31,90,0.22)] transition-all duration-300"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050309]/85 via-transparent to-transparent"
                />
                <p className="relative z-10 flex items-center gap-2.5 rounded-xl border border-[#3b1646]/70 bg-[#080410]/80 px-3.5 py-2.5 text-sm font-bold text-[#f6e2e8] group-hover:border-[#ff5c8a]/40 group-hover:bg-[#ff1f5a]/10 group-hover:text-white transition-colors">
                  <Icon className="h-4 w-4 shrink-0 text-[#ff5c8a]" aria-hidden="true" />
                  <span>{feat.title}</span>
                </p>
                <p className="relative z-10 mt-3.5 px-1 text-sm leading-relaxed text-[#c4b1be] group-hover:text-[#f6e2e8]/95 transition-colors">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

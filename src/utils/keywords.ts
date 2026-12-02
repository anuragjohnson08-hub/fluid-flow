export type OwnVerdict = 'Perfect' | 'Okish' | 'Time Waste';

export interface KeywordRow {
  term: string;
  verdict: OwnVerdict;
  story: number;
  graphics: number;
  action: number;
  suggestion: string;
  widthPct: number;
  highlight: boolean;
}

export interface VerdictTier {
  name: OwnVerdict;
  scoreBadge: string;
  actionBadge: string;
  scoreSubtext: string;
  actionSubtext: string;
  popular: boolean;
  ctaLabel: string;
  features: string[];
}

export const KEYWORDS: KeywordRow[] = [
  {
    term: 'Elden Ring',
    verdict: 'Perfect',
    story: 9.2,
    graphics: 9.5,
    action: 9.8,
    suggestion: 'Next: Sekiro / Lies of P',
    widthPct: 95,
    highlight: true,
  },
  {
    term: 'Cyberpunk 2077',
    verdict: 'Perfect',
    story: 9.4,
    graphics: 9.8,
    action: 9.1,
    suggestion: 'Next: Deus Ex / Ghostrunner',
    widthPct: 93,
    highlight: true,
  },
  {
    term: 'Starfield',
    verdict: 'Okish',
    story: 7.1,
    graphics: 8.0,
    action: 6.8,
    suggestion: 'Try instead: Mass Effect LE',
    widthPct: 72,
    highlight: false,
  },
  {
    term: 'Forspoken',
    verdict: 'Time Waste',
    story: 4.3,
    graphics: 6.9,
    action: 5.4,
    suggestion: 'Play instead: Control',
    widthPct: 45,
    highlight: false,
  },
];

export const VERDICT_TIERS: VerdictTier[] = [
  {
    name: 'Okish',
    scoreBadge: '6.5 - 8.4',
    actionBadge: 'Wait for Sale',
    scoreSubtext: 'Story, Graphics & Action average',
    actionSubtext: 'Suggestion rule for mixed titles',
    popular: false,
    ctaLabel: 'Browse Okish Picks',
    features: [
      'Solid core loop with minor pacing dips',
      'Clean Graphics without standout direction',
      'Fun Action for dedicated genre fans',
      'Flags specific strengths before you buy',
      'Suggests sharper alternatives in the genre',
    ],
  },
  {
    name: 'Perfect',
    scoreBadge: '8.5 - 10',
    actionBadge: 'Must Play',
    scoreSubtext: 'Top Story, Graphics & Action marks',
    actionSubtext: 'Suggestion rule for top-tier games',
    popular: true,
    ctaLabel: 'Explore Perfect Games',
    features: [
      'Gripping Story with memorable pacing',
      'Standout Graphics, lighting & art direction',
      'Responsive, rewarding Action gameplay',
      'Zero filler or wasted weekend hours',
      'Unlocks tailored next-game recommendations',
      'Featured in our One-Stop Hall of Fame',
    ],
  },
  {
    name: 'Time Waste',
    scoreBadge: 'Below 6.5',
    actionBadge: 'Skip Now',
    scoreSubtext: 'Low Story, Graphics or Action score',
    actionSubtext: 'Suggestion rule for weak releases',
    popular: false,
    ctaLabel: 'See Better Alternatives',
    features: [
      'Thin or forgettable Story progression',
      'Flat Graphics or rough optimization',
      'Repetitive, clunky Action encounters',
      'Saves you money and hours of grind',
      'Instantly redirects to Perfect-rated picks',
    ],
  },
];

export type SearchCategoryId = 'reviews' | 'suggestions' | 'gaming' | 'perfect' | 'time-waste';

export interface SearchCategory {
  id: SearchCategoryId;
  label: string;
  placeholder: string;
}

export const SEARCH_CATEGORIES: readonly SearchCategory[] = [
  {
    id: 'reviews',
    label: 'Reviews',
    placeholder: 'Search game reviews, Story, Graphics...',
  },
  {
    id: 'suggestions',
    label: 'Suggestions',
    placeholder: 'Search swap picks & alternatives...',
  },
  {
    id: 'gaming',
    label: 'Gaming',
    placeholder: 'Search action & graphics titles...',
  },
  {
    id: 'perfect',
    label: 'Perfect',
    placeholder: 'Search Perfect 8.5+ games...',
  },
  {
    id: 'time-waste',
    label: 'Time Waste',
    placeholder: 'Search Time Waste alerts...',
  },
] as const;

export function getSearchCategory(category: SearchCategoryId | null | undefined): SearchCategory | null {
  if (!category) return null;
  return SEARCH_CATEGORIES.find((c) => c.id === category) ?? null;
}

export function matchesSearchCategory(
  item: KeywordRow,
  category: SearchCategoryId | null | undefined,
): boolean {
  if (!category || category === 'reviews') return true;
  if (category === 'suggestions') {
    return item.suggestion.toLowerCase().includes('instead');
  }
  if (category === 'gaming') {
    return item.action >= 6.8 && item.graphics >= 8.0;
  }
  if (category === 'perfect') {
    return item.verdict === 'Perfect';
  }
  if (category === 'time-waste') {
    return item.verdict === 'Time Waste';
  }
  return true;
}

export function filterKeywords(
  query: string,
  items: KeywordRow[] = KEYWORDS,
  category: SearchCategoryId | null = null,
): KeywordRow[] {
  const categoryItems = category
    ? items.filter((item) => matchesSearchCategory(item, category))
    : items;
  const normalized = (query || '').trim().toLowerCase();
  if (!normalized) return categoryItems;
  return categoryItems.filter((item) => {
    const searchable = [
      item.term,
      item.verdict,
      item.suggestion,
      `story ${item.story}`,
      `graphics ${item.graphics}`,
      `action ${item.action}`,
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(normalized);
  });
}

export function getCategoryMatchCount(
  category: SearchCategoryId,
  query: string,
  items: KeywordRow[] = KEYWORDS,
): number {
  return filterKeywords(query, items, category).length;
}

export function getKeywordSummary(
  matchCount: number,
  query: string,
  category: SearchCategoryId | null = null,
): {
  heading: string;
  subtitle: string;
} {
  const normalized = (query || '').trim();
  const activeCat = getSearchCategory(category);
  if (!normalized && !activeCat) {
    return {
      heading: 'One-Stop Game Reviews',
      subtitle: 'Story · Graphics · Action + Suggestions',
    };
  }
  if (activeCat && !normalized) {
    return {
      heading: `Game Reviews · ${matchCount} match${matchCount === 1 ? '' : 'es'}`,
      subtitle: `Filtered by ${activeCat.label}`,
    };
  }
  if (activeCat && normalized) {
    return {
      heading: `Game Reviews · ${matchCount} match${matchCount === 1 ? '' : 'es'}`,
      subtitle: `${activeCat.label} · Fluid Flow Search`,
    };
  }
  return {
    heading: `Game Reviews · ${matchCount} match${matchCount === 1 ? '' : 'es'}`,
    subtitle: 'Filtered by Fluid Flow Search',
  };
}

export function getVerdictDisplay(tier: VerdictTier, showActionRule: boolean): {
  headline: string;
  subtext: string;
} {
  return showActionRule
    ? { headline: tier.actionBadge, subtext: tier.actionSubtext }
    : { headline: tier.scoreBadge, subtext: tier.scoreSubtext };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
}

export interface TrendingGameSearch {
  id: string;
  label: string;
  query: string;
  score: string;
}

export const TRENDING_GAME_SEARCHES: readonly TrendingGameSearch[] = [
  { id: 'elden-ring', label: 'Elden Ring', query: 'Elden Ring', score: '9.5' },
  { id: 'cyberpunk-2077', label: 'Cyberpunk 2077', query: 'Cyberpunk 2077', score: '9.4' },
  { id: 'sekiro', label: 'Sekiro', query: 'Sekiro', score: '9.6' },
  { id: 'lies-of-p', label: 'Lies of P', query: 'Lies of P', score: '9.2' },
  { id: 'starfield', label: 'Starfield', query: 'Starfield', score: '7.3' },
  { id: 'mass-effect-le', label: 'Mass Effect LE', query: 'Mass Effect LE', score: '9.1' },
  { id: 'ghostrunner', label: 'Ghostrunner', query: 'Ghostrunner', score: '8.9' },
  { id: 'control', label: 'Control', query: 'Control', score: '8.8' },
] as const;

export function isTrendingSearchActive(term: string, currentQuery: string): boolean {
  const a = (term || '').trim().toLowerCase();
  const b = (currentQuery || '').trim().toLowerCase();
  return a.length > 0 && a === b;
}

export function resolveTrendingSelection(
  term: string,
  currentQuery: string,
  activeCategory: SearchCategoryId | null,
  items: KeywordRow[] = KEYWORDS,
): { nextQuery: string; nextCategory: SearchCategoryId | null; committedTerm: string | null } {
  const normalized = (term || '').trim();
  if (!normalized) {
    return { nextQuery: '', nextCategory: activeCategory, committedTerm: null };
  }
  if (isTrendingSearchActive(normalized, currentQuery)) {
    return { nextQuery: '', nextCategory: activeCategory, committedTerm: null };
  }
  const hasMatchesInCategory =
    !activeCategory || filterKeywords(normalized, items, activeCategory).length > 0;
  return {
    nextQuery: normalized,
    nextCategory: hasMatchesInCategory ? activeCategory : null,
    committedTerm: normalized,
  };
}

export interface HorizontalScrollState {
  canScrollLeft: boolean;
  canScrollRight: boolean;
  isScrollable: boolean;
}

export function computeHorizontalScrollState(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
  threshold = 2,
): HorizontalScrollState {
  const maxScroll = Math.max(0, scrollWidth - clientWidth);
  if (maxScroll <= threshold) {
    return { canScrollLeft: false, canScrollRight: false, isScrollable: false };
  }
  const clamped = Math.min(maxScroll, Math.max(0, scrollLeft));
  return {
    canScrollLeft: clamped > threshold,
    canScrollRight: maxScroll - clamped > threshold,
    isScrollable: true,
  };
}


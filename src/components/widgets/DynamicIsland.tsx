import { ChevronLeft, ChevronRight, ChevronUp, Clock, History, Search, TrendingUp, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SEARCH_CATEGORIES,
  TRENDING_GAME_SEARCHES,
  computeHorizontalScrollState,
  filterKeywords,
  getCategoryMatchCount,
  getSearchCategory,
  isTrendingSearchActive,
  resolveTrendingSelection,
  type HorizontalScrollState,
  type KeywordRow,
  type SearchCategoryId,
} from '../../utils/keywords';
import { normalizeSearchQuery } from '../../utils/recentSearches';

interface DynamicIslandProps {
  inHeader?: boolean;
  isOpen: boolean;
  query: string;
  activeCategory?: SearchCategoryId | null;
  matchCount: number;
  visibleKeywords: KeywordRow[];
  recentSearches?: string[];
  onOpen: () => void;
  onClose: () => void;
  onQueryChange: (value: string) => void;
  onCategoryChange?: (category: SearchCategoryId | null) => void;
  onCommitSearch?: (value: string) => void;
  onRemoveRecentSearch?: (value: string) => void;
  onClearRecentSearches?: () => void;
}

export function DynamicIsland({
  inHeader = false,
  isOpen,
  query,
  activeCategory = null,
  matchCount,
  visibleKeywords: _visibleKeywords,
  recentSearches = [],
  onOpen,
  onClose,
  onQueryChange,
  onCategoryChange,
  onCommitSearch,
  onRemoveRecentSearch,
  onClearRecentSearches,
}: DynamicIslandProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const diRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const trendingRailRef = useRef<HTMLDivElement | null>(null);
  const latestQueryRef = useRef(query);
  latestQueryRef.current = query;

  const [bumping, setBumping] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [trendingScroll, setTrendingScroll] = useState<HorizontalScrollState>({
    canScrollLeft: false,
    canScrollRight: true,
    isScrollable: true,
  });
  const prevOpenRef = useRef(isOpen);

  const activeCategoryMeta = getSearchCategory(activeCategory);
  const showCategories = isOpen && isInputFocused;

  const syncTrendingScrollState = useCallback(() => {
    const rail = trendingRailRef.current;
    if (!rail) return;
    setTrendingScroll(
      computeHorizontalScrollState(rail.scrollLeft, rail.scrollWidth, rail.clientWidth),
    );
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const raf = window.requestAnimationFrame(syncTrendingScrollState);
    const timer = window.setTimeout(syncTrendingScrollState, 220);
    window.addEventListener('resize', syncTrendingScrollState);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener('resize', syncTrendingScrollState);
    };
  }, [isOpen, syncTrendingScrollState]);

  const railAnimRef = useRef<number>(0);

  const animateRailTo = useCallback(
    (targetLeft: number) => {
      const rail = trendingRailRef.current;
      if (!rail) return;
      if (railAnimRef.current !== 0) {
        window.cancelAnimationFrame(railAnimRef.current);
        railAnimRef.current = 0;
      }
      const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
      const clampedTarget = Math.min(maxScroll, Math.max(0, targetLeft));
      const startLeft = rail.scrollLeft;
      const delta = clampedTarget - startLeft;

      if (
        Math.abs(delta) < 1 ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        rail.scrollLeft = clampedTarget;
        syncTrendingScrollState();
        return;
      }

      const durationMs = 180;
      const startTime = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        rail.scrollLeft = startLeft + delta * eased;
        syncTrendingScrollState();
        if (t < 1) {
          railAnimRef.current = window.requestAnimationFrame(step);
        } else {
          railAnimRef.current = 0;
          rail.scrollLeft = clampedTarget;
          syncTrendingScrollState();
        }
      };
      railAnimRef.current = window.requestAnimationFrame(step);
    },
    [syncTrendingScrollState],
  );

  useEffect(() => {
    return () => {
      if (railAnimRef.current !== 0) {
        window.cancelAnimationFrame(railAnimRef.current);
      }
    };
  }, []);

  const scrollTrendingBy = useCallback(
    (direction: -1 | 1) => {
      const rail = trendingRailRef.current;
      if (!rail) return;
      const step = Math.max(150, Math.round(rail.clientWidth * 0.68));
      animateRailTo(rail.scrollLeft + direction * step);
    },
    [animateRailTo],
  );

  const commitCurrentQuery = useCallback(
    (rawValue: string) => {
      const normalized = normalizeSearchQuery(rawValue);
      if (normalized) {
        onCommitSearch?.(normalized);
      }
    },
    [onCommitSearch],
  );

  const closeWithCommit = useCallback(() => {
    commitCurrentQuery(latestQueryRef.current);
    setIsInputFocused(false);
    onClose();
  }, [commitCurrentQuery, onClose]);

  useEffect(() => {
    if (prevOpenRef.current !== isOpen) {
      prevOpenRef.current = isOpen;
      setBumping(false);
      const raf = window.requestAnimationFrame(() => {
        setBumping(true);
      });
      const timer = window.setTimeout(() => {
        setBumping(false);
      }, 540);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setIsInputFocused(false);
      return;
    }
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 260);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        closeWithCommit();
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isOpen, closeWithCommit]);

  const handleCategoryToggle = (categoryId: SearchCategoryId) => {
    const next = activeCategory === categoryId ? null : categoryId;
    onCategoryChange?.(next);
    inputRef.current?.focus();
  };

  const handleTrendingSelect = (
    term: string,
    buttonEl: HTMLButtonElement | null,
  ) => {
    const { nextQuery, nextCategory, committedTerm } = resolveTrendingSelection(
      term,
      query,
      activeCategory,
    );
    if (nextCategory !== activeCategory) {
      onCategoryChange?.(nextCategory);
    }
    onQueryChange(nextQuery);
    if (committedTerm) {
      onCommitSearch?.(committedTerm);
    }
    if (buttonEl && trendingRailRef.current) {
      const rail = trendingRailRef.current;
      const centeredLeft =
        buttonEl.offsetLeft - Math.round((rail.clientWidth - buttonEl.offsetWidth) / 2);
      animateRailTo(centeredLeft);
    }
    inputRef.current?.focus();
  };

  return (
    <div
      ref={wrapRef}
      className={`di-wrap ${inHeader ? 'di-in-header' : ''}`}
      onBlur={(e) => {
        const nextFocused = e.relatedTarget as Node | null;
        if (!nextFocused || !wrapRef.current?.contains(nextFocused)) {
          setIsInputFocused(false);
        }
      }}
    >
      <div
        ref={diRef}
        id="di"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-controls="di-recent-dropdown"
        aria-label={isOpen ? 'Search game reviews' : 'Open search'}
        className={`di ${isOpen ? 'expanded' : ''} ${bumping ? 'bump' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          if (!isOpen) {
            onOpen();
            return;
          }
          if (e.target === diRef.current) {
            inputRef.current?.focus();
          }
        }}
        onKeyDown={(e) => {
          if (!isOpen && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onOpen();
          }
        }}
      >
        <div className="di-idle">
          <span className="di-dot" />
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Search</span>
        </div>

        <div className="di-expanded">
          <Search className="di-search-icon h-4 w-4" aria-hidden="true" />
          <input
            ref={inputRef}
            id="di-input"
            className="di-input"
            type="text"
            value={query}
            placeholder={
              activeCategoryMeta
                ? activeCategoryMeta.placeholder
                : 'Search games, Perfect, Story, Action...'
            }
            autoComplete="off"
            spellCheck={false}
            aria-label="Search game reviews"
            onFocus={() => setIsInputFocused(true)}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                setIsInputFocused(false);
                onClose();
                diRef.current?.focus();
              } else if (e.key === 'Enter') {
                e.preventDefault();
                const normalized = normalizeSearchQuery(latestQueryRef.current);
                if (normalized) {
                  if (normalized !== latestQueryRef.current) {
                    onQueryChange(normalized);
                  }
                  onCommitSearch?.(normalized);
                }
              }
            }}
          />
          <span className="di-count tabular-nums" id="di-count">
            {matchCount}
          </span>
          <button
            type="button"
            className="di-btn"
            id="di-clear"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              onQueryChange('');
              onCategoryChange?.(null);
              inputRef.current?.focus();
            }}
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="di-btn"
            id="di-close"
            aria-label="Close search"
            onClick={(e) => {
              e.stopPropagation();
              closeWithCommit();
              diRef.current?.focus();
            }}
          >
            <ChevronUp className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="di-recent-dropdown"
        data-testid="di-recent-dropdown"
        data-focused={showCategories ? 'true' : 'false'}
        role="region"
        aria-label="Search categories and recent searches"
        aria-hidden={!isOpen}
        onClick={(e) => e.stopPropagation()}
        className={`di-dropdown ${isOpen ? 'is-open' : ''}`}
      >
        {showCategories && (
          <div className="di-categories" data-testid="di-category-tags">
            <div className="di-categories-header">
              <span className="text-[11px] font-medium text-neutral-300">
                Filter by category
              </span>
              {activeCategory && (
                <button
                  type="button"
                  data-testid="di-category-reset"
                  tabIndex={showCategories ? 0 : -1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onCategoryChange?.(null);
                    inputRef.current?.focus();
                  }}
                  className="text-[11px] font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
            <div
              className="di-category-list"
              role="group"
              aria-label="Filter search by category"
            >
              {SEARCH_CATEGORIES.map((category) => {
                const isSelected = activeCategory === category.id;
                const count = getCategoryMatchCount(category.id, query);
                return (
                  <button
                    key={category.id}
                    type="button"
                    data-testid={`di-category-${category.id}`}
                    aria-pressed={isSelected}
                    tabIndex={showCategories ? 0 : -1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleCategoryToggle(category.id)}
                    className={`di-category-tag ${isSelected ? 'is-active' : ''}`}
                  >
                    <span className="di-category-label">{category.label}</span>
                    <span className="di-category-count tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="di-trending" data-testid="di-trending-section">
          <div className="di-trending-header">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3 text-white/85" aria-hidden="true" />
              <span className="text-[11px] font-medium text-neutral-300">Trending Now</span>
            </div>
            {trendingScroll.isScrollable && (
              <div className="di-trending-nav" aria-label="Scroll trending searches">
                <button
                  type="button"
                  data-testid="di-trending-scroll-left"
                  aria-label="Scroll trending searches left"
                  disabled={!trendingScroll.canScrollLeft}
                  tabIndex={isOpen ? 0 : -1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => scrollTrendingBy(-1)}
                  className="di-trending-nav-btn"
                >
                  <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="di-trending-scroll-right"
                  aria-label="Scroll trending searches right"
                  disabled={!trendingScroll.canScrollRight}
                  tabIndex={isOpen ? 0 : -1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => scrollTrendingBy(1)}
                  className="di-trending-nav-btn"
                >
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          <div
            className="di-trending-viewport"
            data-fade-left={trendingScroll.canScrollLeft ? 'true' : 'false'}
            data-fade-right={trendingScroll.canScrollRight ? 'true' : 'false'}
          >
            <div
              ref={trendingRailRef}
              data-testid="di-trending-rail"
              role="group"
              aria-label="Trending game searches"
              className="di-trending-rail"
              onScroll={syncTrendingScrollState}
              onWheel={(e) => {
                const rail = trendingRailRef.current;
                if (!rail || rail.scrollWidth <= rail.clientWidth) return;
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  e.preventDefault();
                  rail.scrollLeft += e.deltaY;
                }
              }}
            >
              {TRENDING_GAME_SEARCHES.map((item) => {
                const isSelected = isTrendingSearchActive(item.query, query);
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`di-trending-chip-${item.id}`}
                    aria-pressed={isSelected}
                    tabIndex={isOpen ? 0 : -1}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => handleTrendingSelect(item.query, e.currentTarget)}
                    className={`di-trending-chip ${isSelected ? 'is-active' : ''}`}
                  >
                    <span className="di-trending-label">{item.label}</span>
                    <span className="di-trending-score tabular-nums">{item.score}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="di-dropdown-header">
          <div className="flex items-center gap-1.5">
            <History className="h-3 w-3 text-white" aria-hidden="true" />
            <span className="text-[11px] font-medium text-neutral-300">
              Recent searches
            </span>
          </div>
          {recentSearches.length > 0 && (
            <button
              type="button"
              id="di-clear-recent"
              data-testid="di-clear-recent"
              tabIndex={isOpen ? 0 : -1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onClearRecentSearches?.();
                inputRef.current?.focus();
              }}
              className="text-[11px] font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {recentSearches.length > 0 ? (
          <ul className="di-recent-list" role="list">
            {recentSearches.map((term) => {
              const hits = filterKeywords(term, undefined, activeCategory).length;
              return (
                <li key={term} className="di-recent-row">
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    data-testid="di-recent-item"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onQueryChange(term);
                      onCommitSearch?.(term);
                      inputRef.current?.focus();
                    }}
                    className="di-recent-select"
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate text-xs font-medium text-slate-100">{term}</span>
                    <span className="ml-auto shrink-0 text-[10px] font-medium tabular-nums text-slate-400">
                      {hits} {hits === 1 ? 'hit' : 'hits'}
                    </span>
                  </button>
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    aria-label={`Remove ${term} from recent searches`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onRemoveRecentSearch?.(term);
                      inputRef.current?.focus();
                    }}
                    className="di-recent-remove"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="di-recent-empty" data-testid="di-recent-empty">
            <p className="text-xs font-medium text-slate-300">No recent searches yet</p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Search a game or pick a category and press Enter to save your last 5 queries.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  KEYWORDS,
  SEARCH_CATEGORIES,
  TRENDING_GAME_SEARCHES,
  VERDICT_TIERS,
  computeHorizontalScrollState,
  filterKeywords,
  getCategoryMatchCount,
  getKeywordSummary,
  getSearchCategory,
  getVerdictDisplay,
  isTrendingSearchActive,
  isValidEmail,
  matchesSearchCategory,
  resolveTrendingSelection,
} from '../src/utils/keywords.ts';

test('filterKeywords returns all game reviews on empty query and filters by title, verdict, and suggestion', () => {
  assert.equal(filterKeywords('').length, KEYWORDS.length);
  assert.equal(filterKeywords('   ').length, KEYWORDS.length);

  const perfectMatches = filterKeywords('PERFECT');
  assert.equal(perfectMatches.length, 2);
  assert.deepEqual(
    perfectMatches.map((m) => m.term),
    ['Elden Ring', 'Cyberpunk 2077'],
  );

  const wasteMatches = filterKeywords('time waste');
  assert.equal(wasteMatches.length, 1);
  assert.equal(wasteMatches[0].term, 'Forspoken');

  const suggestionMatches = filterKeywords('mass effect');
  assert.equal(suggestionMatches.length, 1);
  assert.equal(suggestionMatches[0].term, 'Starfield');

  assert.equal(filterKeywords('zzzz').length, 0);
});

test('SEARCH_CATEGORIES exposes filterable intent tags including Reviews, Suggestions, and Gaming', () => {
  const labels = SEARCH_CATEGORIES.map((c) => c.label);
  assert.ok(labels.includes('Reviews'));
  assert.ok(labels.includes('Suggestions'));
  assert.ok(labels.includes('Gaming'));
  for (const cat of SEARCH_CATEGORIES) {
    assert.ok(cat.placeholder.trim().length > 10);
    assert.equal(getSearchCategory(cat.id)?.label, cat.label);
  }
  assert.equal(getSearchCategory(null), null);
});

test('filterKeywords and matchesSearchCategory filter accurately by category alone and combined with query', () => {
  assert.equal(filterKeywords('', KEYWORDS, 'reviews').length, 4);
  assert.deepEqual(
    filterKeywords('', KEYWORDS, 'suggestions').map((k) => k.term),
    ['Starfield', 'Forspoken'],
  );
  assert.deepEqual(
    filterKeywords('', KEYWORDS, 'gaming').map((k) => k.term),
    ['Elden Ring', 'Cyberpunk 2077', 'Starfield'],
  );
  assert.deepEqual(
    filterKeywords('', KEYWORDS, 'perfect').map((k) => k.term),
    ['Elden Ring', 'Cyberpunk 2077'],
  );
  assert.deepEqual(
    filterKeywords('', KEYWORDS, 'time-waste').map((k) => k.term),
    ['Forspoken'],
  );

  // Combined category + text query
  assert.deepEqual(
    filterKeywords('control', KEYWORDS, 'suggestions').map((k) => k.term),
    ['Forspoken'],
  );
  assert.equal(filterKeywords('control', KEYWORDS, 'gaming').length, 0);
  assert.equal(getCategoryMatchCount('gaming', 'star'), 1);
  assert.equal(getCategoryMatchCount('suggestions', 'star'), 1);
  assert.equal(matchesSearchCategory(KEYWORDS[0], 'perfect'), true);
  assert.equal(matchesSearchCategory(KEYWORDS[3], 'gaming'), false);
});

test('getKeywordSummary formats singular, plural, category-only, combined, and idle Fluid Flow labels accurately', () => {
  assert.deepEqual(getKeywordSummary(4, ''), {
    heading: 'One-Stop Game Reviews',
    subtitle: 'Story · Graphics · Action + Suggestions',
  });
  assert.deepEqual(getKeywordSummary(1, 'okish'), {
    heading: 'Game Reviews · 1 match',
    subtitle: 'Filtered by Fluid Flow Search',
  });
  assert.deepEqual(getKeywordSummary(0, 'zzz'), {
    heading: 'Game Reviews · 0 matches',
    subtitle: 'Filtered by Fluid Flow Search',
  });
  assert.deepEqual(getKeywordSummary(2, '', 'suggestions'), {
    heading: 'Game Reviews · 2 matches',
    subtitle: 'Filtered by Suggestions',
  });
  assert.deepEqual(getKeywordSummary(1, 'control', 'suggestions'), {
    heading: 'Game Reviews · 1 match',
    subtitle: 'Suggestions · Fluid Flow Search',
  });
});

test('getVerdictDisplay switches between score benchmarks and suggestion rules for Perfect, Okish, and Time Waste', () => {
  assert.deepEqual(
    VERDICT_TIERS.map((t) => getVerdictDisplay(t, false).headline),
    ['6.5 - 8.4', '8.5 - 10', 'Below 6.5'],
  );
  assert.deepEqual(
    VERDICT_TIERS.map((t) => getVerdictDisplay(t, true).headline),
    ['Wait for Sale', 'Must Play', 'Skip Now'],
  );
});

test('isValidEmail validates realistic addresses and rejects invalid ones', () => {
  assert.equal(isValidEmail('alex@example.com'), true);
  assert.equal(isValidEmail('  gamer.tag+reviews@fluidflow.gg '), true);
  assert.equal(isValidEmail('bad'), false);
  assert.equal(isValidEmail('missing@domain'), false);
  assert.equal(isValidEmail(''), false);
});

test('TRENDING_GAME_SEARCHES provides curated popular game queries that match live reviews', () => {
  assert.ok(TRENDING_GAME_SEARCHES.length >= 6);
  const seenIds = new Set<string>();
  for (const item of TRENDING_GAME_SEARCHES) {
    assert.ok(!seenIds.has(item.id), `duplicate trending id: ${item.id}`);
    seenIds.add(item.id);
    assert.ok(item.label.trim().length > 0);
    assert.ok(
      filterKeywords(item.query).length >= 1,
      `trending term "${item.query}" should return at least 1 live review match`,
    );
  }
});

test('isTrendingSearchActive and resolveTrendingSelection handle selection, toggling, and category conflict recovery', () => {
  assert.equal(isTrendingSearchActive('Elden Ring', '  elden ring  '), true);
  assert.equal(isTrendingSearchActive('Elden Ring', 'Starfield'), false);
  assert.equal(isTrendingSearchActive('Elden Ring', ''), false);

  // Selecting a trending chip commits query and keeps compatible category
  assert.deepEqual(resolveTrendingSelection('Elden Ring', '', 'perfect'), {
    nextQuery: 'Elden Ring',
    nextCategory: 'perfect',
    committedTerm: 'Elden Ring',
  });

  // Selecting a trending chip that conflicts with active category clears the conflicting category
  assert.deepEqual(resolveTrendingSelection('Elden Ring', '', 'time-waste'), {
    nextQuery: 'Elden Ring',
    nextCategory: null,
    committedTerm: 'Elden Ring',
  });

  // Clicking the already-active trending chip toggles query back off
  assert.deepEqual(resolveTrendingSelection('Elden Ring', 'elden ring', 'perfect'), {
    nextQuery: '',
    nextCategory: 'perfect',
    committedTerm: null,
  });
});

test('computeHorizontalScrollState reports scroll availability and left/right bounds accurately', () => {
  assert.deepEqual(computeHorizontalScrollState(0, 300, 300), {
    canScrollLeft: false,
    canScrollRight: false,
    isScrollable: false,
  });
  assert.deepEqual(computeHorizontalScrollState(0, 620, 300), {
    canScrollLeft: false,
    canScrollRight: true,
    isScrollable: true,
  });
  assert.deepEqual(computeHorizontalScrollState(120, 620, 300), {
    canScrollLeft: true,
    canScrollRight: true,
    isScrollable: true,
  });
  assert.deepEqual(computeHorizontalScrollState(320, 620, 300), {
    canScrollLeft: true,
    canScrollRight: false,
    isScrollable: true,
  });
});

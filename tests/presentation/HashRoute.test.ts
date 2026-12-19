import { describe, expect, it } from 'vitest';
import {
  buildHashHref,
  parseHashRoute,
  type AppRoute,
} from '../../src/presentation/hooks/useHashRoute';

describe('useHashRoute helpers', () => {
  it('parses home, curriculum, contact, and articles routes', () => {
    expect(parseHashRoute('')).toEqual({ page: 'home' });
    expect(parseHashRoute('#')).toEqual({ page: 'home' });
    expect(parseHashRoute('#/')).toEqual({ page: 'home' });
    expect(parseHashRoute('#/home')).toEqual({ page: 'home' });
    expect(parseHashRoute('#/curriculum')).toEqual({ page: 'curriculum' });
    expect(parseHashRoute('#/curriculum/export')).toEqual({ page: 'curriculum' });
    expect(parseHashRoute('#/contact')).toEqual({ page: 'contact' });
    expect(parseHashRoute('#/articles')).toEqual({ page: 'articles' });
  });

  it('decodes article slugs and handles trailing empty slug', () => {
    expect(parseHashRoute('#/articles/my-essay%20slug')).toEqual({
      page: 'articles',
      articleSlug: 'my-essay slug',
    });
    expect(parseHashRoute('#/articles/')).toEqual({
      page: 'articles',
      articleSlug: undefined,
    });
  });

  it('falls back to home for unknown hashes', () => {
    expect(parseHashRoute('#/non-existent-route')).toEqual({ page: 'home' });
  });

  it('builds and round-trips hash hrefs for every route variant', () => {
    const routes: readonly AppRoute[] = [
      { page: 'home' },
      { page: 'curriculum' },
      { page: 'contact' },
      { page: 'articles' },
      { page: 'articles', articleSlug: 'my-essay slug' },
    ];

    for (const route of routes) {
      const href = buildHashHref(route);
      expect(parseHashRoute(href)).toEqual(route);
    }

    expect(buildHashHref({ page: 'home' })).toBe('#/');
    expect(buildHashHref({ page: 'articles', articleSlug: 'my-essay slug' })).toBe(
      '#/articles/my-essay%20slug',
    );
  });
});

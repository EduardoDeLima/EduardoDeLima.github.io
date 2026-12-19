import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { readonly page: 'home' }
  | { readonly page: 'articles'; readonly articleSlug?: string }
  | { readonly page: 'curriculum' }
  | { readonly page: 'contact' };

export function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/' || cleaned === '/home') {
    return { page: 'home' };
  }
  if (cleaned === '/curriculum' || cleaned.startsWith('/curriculum/')) {
    return { page: 'curriculum' };
  }
  if (cleaned === '/contact') {
    return { page: 'contact' };
  }
  if (cleaned === '/articles') {
    return { page: 'articles' };
  }
  if (cleaned.startsWith('/articles/')) {
    const slug = decodeURIComponent(cleaned.slice('/articles/'.length)).trim();
    return { page: 'articles', articleSlug: slug || undefined };
  }
  return { page: 'home' };
}

export function buildHashHref(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'articles':
      return route.articleSlug
        ? `#/articles/${encodeURIComponent(route.articleSlug)}`
        : '#/articles';
    case 'curriculum':
      return '#/curriculum';
    case 'contact':
      return '#/contact';
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const handleChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', handleChange);
    return () => window.removeEventListener('hashchange', handleChange);
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const targetHash = buildHashHref(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { route, navigate };
}

import type { AppRoute } from '../hooks/useHashRoute';
import type { UiDictionary } from '../i18n/uiDictionary';
import { buildHashHref } from '../hooks/useHashRoute';

interface SiteFooterProps {
  readonly brandTitle: string;
  readonly nav: UiDictionary['nav'];
  readonly onNavigate: (route: AppRoute) => void;
}

export function SiteFooter({ brandTitle, nav, onNavigate }: SiteFooterProps) {
  const year = new Date().getFullYear();

  const items: readonly { label: string; route: AppRoute }[] = [
    { label: nav.home, route: { page: 'home' } },
    { label: nav.articles, route: { page: 'articles' } },
    { label: nav.curriculum, route: { page: 'curriculum' } },
    { label: nav.contact, route: { page: 'contact' } },
  ];

  return (
    <footer className="no-print border-t border-[#E2E5EB] bg-[#FAF9F6]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-[#526075] sm:flex-row sm:items-center lg:px-10">
        <p className="font-medium text-[#162338]">
          {brandTitle}{' '}
          <span className="mx-1 text-[#CBD5E1]" aria-hidden="true">
            ·
          </span>{' '}
          <span className="font-mono font-normal tabular-nums text-[#526075]">{year}</span>
        </p>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          {items.map((item) => (
            <a
              key={item.label}
              href={buildHashHref(item.route)}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(item.route);
              }}
              className="whitespace-nowrap transition-colors hover:text-[#162338] hover:underline hover:underline-offset-4"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}

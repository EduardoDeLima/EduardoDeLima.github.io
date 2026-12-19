import { useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { buildHashHref, type AppRoute } from '../hooks/useHashRoute';
import type { UiDictionary } from '../i18n/uiDictionary';

interface TopBarProps {
  readonly brandTitle: string;
  readonly nav: UiDictionary['nav'];
  readonly currentPage: AppRoute['page'];
  readonly onNavigate: (route: AppRoute) => void;
  readonly onExportPdf: () => void;
  readonly exportDisabled: boolean;
}

export function TopBar({
  brandTitle,
  nav,
  currentPage,
  onNavigate,
  onExportPdf,
  exportDisabled,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const items: readonly { page: AppRoute['page']; label: string; route: AppRoute }[] = [
    { page: 'home', label: nav.home, route: { page: 'home' } },
    { page: 'articles', label: nav.articles, route: { page: 'articles' } },
    { page: 'curriculum', label: nav.curriculum, route: { page: 'curriculum' } },
    { page: 'contact', label: nav.contact, route: { page: 'contact' } },
  ];

  const handleLinkClick = (event: React.MouseEvent, route: AppRoute) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E5EB] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Single-line display wordmark */}
        <a
          href={buildHashHref({ page: 'home' })}
          onClick={(e) => handleLinkClick(e, { page: 'home' })}
          className="font-display text-xl font-bold tracking-tight text-[#162338] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88A1E]"
        >
          {brandTitle}
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 text-sm font-medium text-[#526075] md:flex"
        >
          {items.map((item) => {
            const active = currentPage === item.page;
            return (
              <a
                key={item.page}
                href={buildHashHref(item.route)}
                onClick={(e) => handleLinkClick(e, item.route)}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'font-semibold text-[#162338] underline decoration-[#B88A1E] decoration-2 underline-offset-8'
                    : 'hover:text-[#162338] hover:underline hover:decoration-[#B88A1E] hover:underline-offset-8'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu toggle on small screens only) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onExportPdf}
            disabled={exportDisabled}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#162338] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#223554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A1E] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{nav.exportPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E2E5EB] bg-white text-[#162338] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E2E5EB] bg-[#FAF9F6] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E2E5EB]">
            {items.map((item) => {
              const active = currentPage === item.page;
              return (
                <a
                  key={item.page}
                  href={buildHashHref(item.route)}
                  onClick={(e) => handleLinkClick(e, item.route)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-3 text-sm ${
                    active ? 'font-semibold text-[#162338]' : 'font-medium text-[#526075]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

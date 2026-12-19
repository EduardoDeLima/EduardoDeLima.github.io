import { Download } from 'lucide-react';
import type { UiDictionary } from '../i18n/uiDictionary';

interface TopBarProps {
  readonly brandTitle: string;
  readonly nav: UiDictionary['nav'];
  readonly onExportPdf: () => void;
  readonly exportDisabled: boolean;
}

export function TopBar({ brandTitle, nav, onExportPdf, exportDisabled }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E5EB] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line display wordmark */}
        <a
          href="#overview"
          className="font-display text-xl font-bold tracking-tight text-[#162338] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88A1E]"
        >
          {brandTitle}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-7 text-sm font-medium text-[#526075] md:flex"
        >
          <a
            href="#overview"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#162338] hover:underline hover:underline-offset-8 decoration-[#B88A1E]"
          >
            {nav.overview}
          </a>
          <a
            href="#experience"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#162338] hover:underline hover:underline-offset-8 decoration-[#B88A1E]"
          >
            {nav.experience}
          </a>
          <a
            href="#education"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#162338] hover:underline hover:underline-offset-8 decoration-[#B88A1E]"
          >
            {nav.education}
          </a>
          <a
            href="#credentials"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#162338] hover:underline hover:underline-offset-8 decoration-[#B88A1E]"
          >
            {nav.credentials}
          </a>
          <a
            href="#publications"
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#162338] hover:underline hover:underline-offset-8 decoration-[#B88A1E]"
          >
            {nav.publications}
          </a>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onExportPdf}
            disabled={exportDisabled}
            className="inline-flex items-center gap-2 rounded-lg bg-[#162338] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#223554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A1E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{nav.exportPdf}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  PenLine,
  Search,
  Trash2,
} from 'lucide-react';
import articleCoverImg from '../../assets/images/article_engineering_cover_1797711754210.jpg';
import {
  formatArticleDate,
  type ArticleDraftInput,
  type ArticleRecord,
} from '../../domain/entities/Article';
import type {
  ArticleSourceCounts,
  ArticleSourceFilter,
} from '../../domain/services/ArticleCatalogService';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { AppRoute } from '../hooks/useHashRoute';
import type { UiDictionary } from '../i18n/uiDictionary';
import { ArticleComposerDrawer } from './ArticleComposerDrawer';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ArticlesViewProps {
  readonly allArticles: readonly ArticleRecord[];
  readonly filteredArticles: readonly ArticleRecord[];
  readonly activeArticleSlug?: string;
  readonly counts: ArticleSourceCounts;
  readonly localDraftCount: number;
  readonly isLoading: boolean;
  readonly loadError: string | null;
  readonly sourceFilter: ArticleSourceFilter;
  readonly onSourceFilterChange: (source: ArticleSourceFilter) => void;
  readonly query: string;
  readonly onQueryChange: (query: string) => void;
  readonly substackUrl: string;
  readonly onSubstackUrlChange: (url: string) => void;
  readonly onImportSubstack: (url: string) => Promise<void>;
  readonly isSyncingRss: boolean;
  readonly rssError: string | null;
  readonly onAddDraft: (input: ArticleDraftInput) => void;
  readonly onRemoveDraft: (draftId: string) => void;
  readonly onExportJson: () => void;
  readonly locale: LocaleCode;
  readonly dictionary: UiDictionary;
  readonly onNavigate: (route: AppRoute) => void;
}

const FILTER_ORDER: readonly ArticleSourceFilter[] = [
  'all',
  'native',
  'substack',
  'linkedin',
  'academic',
];

export function ArticlesView({
  allArticles,
  filteredArticles,
  activeArticleSlug,
  counts,
  localDraftCount,
  isLoading,
  loadError,
  sourceFilter,
  onSourceFilterChange,
  query,
  onQueryChange,
  substackUrl,
  onSubstackUrlChange,
  onImportSubstack,
  isSyncingRss,
  rssError,
  onAddDraft,
  onRemoveDraft,
  onExportJson,
  locale,
  dictionary,
  onNavigate,
}: ArticlesViewProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const copy = dictionary.articles;
  const sourceLabels = copy.sourceLabels;

  const activeArticle = activeArticleSlug
    ? allArticles.find((item) => item.slug === activeArticleSlug)
    : undefined;

  if (activeArticle && activeArticle.bodyMarkdown) {
    return (
      <article className="mx-auto max-w-3xl py-8 pb-20">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'articles' })}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#526075] transition-colors hover:text-[#162338]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backToList}</span>
        </button>

        <header className="mt-8 border-b border-[#E2E5EB] pb-8">
          <p className="text-xs text-[#526075]">
            <span className="font-semibold text-[#162338]">
              {sourceLabels[activeArticle.source]}
            </span>
            <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
              ·
            </span>
            <span className="font-mono tabular-nums">
              {formatArticleDate(activeArticle.publishedAt, locale)}
            </span>
            <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">{copy.minRead(activeArticle.readMinutes)}</span>
            {activeArticle.isLocalDraft && (
              <>
                <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                  ·
                </span>
                <span className="font-medium text-[#9A7114]">{copy.localDraftTag}</span>
              </>
            )}
          </p>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#162338] sm:text-4xl">
            {activeArticle.title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[#475569]">{activeArticle.excerpt}</p>
        </header>

        <div className="my-8 overflow-hidden rounded-xl border border-[#E2E5EB] bg-[#E8E4DB]">
          <img
            src={articleCoverImg}
            alt="Architectural modernist colonnade backdrop"
            referrerPolicy="no-referrer"
            className="aspect-[16/9] max-h-[340px] w-full object-cover"
          />
        </div>

        <MarkdownRenderer content={activeArticle.bodyMarkdown} />

        {activeArticle.tags.length > 0 && (
          <footer className="mt-12 border-t border-[#E2E5EB] pt-6 text-xs text-[#526075]">
            <span>{copy.topicsPrefix} </span>
            <span className="text-[#162338]">{activeArticle.tags.join(' · ')}</span>
          </footer>
        )}
      </article>
    );
  }

  return (
    <div className="space-y-10 py-6 pb-20">
      {/* Masthead */}
      <header className="flex flex-col justify-between gap-6 border-b border-[#E2E5EB] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="h-1 w-14 bg-[#B88A1E]" aria-hidden="true" />
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-[#162338]">
            {copy.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">{copy.lead}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D4D9E2] bg-white px-4 py-2.5 text-xs font-semibold text-[#162338] whitespace-nowrap transition-colors hover:border-[#162338]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {copy.exportJson}
              {localDraftCount > 0 ? ` (${localDraftCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setComposerOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#162338] px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#223554]"
          >
            <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.addPost}</span>
          </button>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label={copy.filterAriaLabel}
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EFECE6] p-1"
        >
          {FILTER_ORDER.map((source) => {
            const active = sourceFilter === source;
            return (
              <button
                key={source}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSourceFilterChange(source)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'bg-white text-[#162338] shadow-xs'
                    : 'text-[#526075] hover:text-[#162338]'
                }`}
              >
                {copy.tabs[source]}{' '}
                <span className="ml-1 font-mono text-[11px] font-normal tabular-nums text-[#64748B]">
                  {counts[source]}
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative block w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className="w-full rounded-lg border border-[#D4D9E2] bg-white py-2 pr-3 pl-9 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
          />
        </label>
      </section>

      {loadError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {loadError}
        </p>
      )}

      {/* Articles List */}
      {isLoading ? (
        <div className="space-y-6 animate-pulse">
          {[1, 2, 3].map((row) => (
            <div key={row} className="border-b border-[#E2E5EB] pb-6">
              <div className="h-3 w-48 rounded bg-[#EFECE6]" />
              <div className="mt-3 h-6 w-2/3 rounded bg-[#E2E5EB]" />
              <div className="mt-2 h-4 w-full max-w-xl rounded bg-[#EFECE6]" />
            </div>
          ))}
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="rounded-xl border border-[#E2E5EB] bg-white p-10 text-center">
          <h2 className="font-display text-xl font-bold text-[#162338]">{copy.emptyTitle}</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#526075]">
            {copy.emptyDesc}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                onSourceFilterChange('all');
                onQueryChange('');
              }}
              className="cursor-pointer rounded-lg border border-[#D4D9E2] bg-white px-4 py-2 text-xs font-semibold text-[#162338] hover:border-[#162338]"
            >
              {copy.clearFilter}
            </button>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="cursor-pointer rounded-lg bg-[#162338] px-4 py-2 text-xs font-semibold text-white hover:bg-[#223554]"
            >
              {copy.addPost}
            </button>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E5EB] border-y border-[#E2E5EB]">
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              className="flex flex-col justify-between gap-4 py-7 md:flex-row md:items-start"
            >
              <div className="max-w-3xl">
                <p className="text-xs text-[#526075]">
                  <span className="font-semibold text-[#162338]">
                    {sourceLabels[article.source]}
                  </span>
                  {article.sourceLabel &&
                    article.sourceLabel !== sourceLabels[article.source] &&
                    !(article.source === 'native' && article.sourceLabel === 'Notebook') && (
                      <>
                        <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                          /
                        </span>
                        <span>{article.sourceLabel}</span>
                      </>
                    )}
                  <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">
                    {formatArticleDate(article.publishedAt, locale)}
                  </span>
                  <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="tabular-nums">{copy.minRead(article.readMinutes)}</span>
                  {article.isLocalDraft && (
                    <>
                      <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-medium text-[#9A7114]">{copy.localDraftTag}</span>
                    </>
                  )}
                </p>

                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#162338]">
                  {article.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{article.excerpt}</p>

                {article.tags.length > 0 && (
                  <p className="mt-3 text-xs text-[#64748B]">{article.tags.join(' · ')}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-4 pt-1">
                {article.bodyMarkdown ? (
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'articles', articleSlug: article.slug })}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#162338] whitespace-nowrap underline-offset-4 hover:text-[#9A7114] hover:underline"
                  >
                    <span>{copy.readEssay}</span>
                  </button>
                ) : article.externalUrl ? (
                  <a
                    href={article.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#162338] whitespace-nowrap underline-offset-4 hover:text-[#9A7114] hover:underline"
                  >
                    <span>{copy.openExternal}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : null}

                {article.isLocalDraft && (
                  <button
                    type="button"
                    onClick={() => onRemoveDraft(article.id)}
                    aria-label={`${copy.removeDraft}: ${article.title}`}
                    className="cursor-pointer rounded-md p-1.5 text-[#64748B] transition-colors hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ArticleComposerDrawer
        isOpen={composerOpen}
        onClose={() => setComposerOpen(false)}
        onAddDraft={onAddDraft}
        substackUrl={substackUrl}
        onSubstackUrlChange={onSubstackUrlChange}
        onImportSubstack={onImportSubstack}
        isSyncingRss={isSyncingRss}
        rssError={rssError}
        onExportJson={onExportJson}
        localDraftCount={localDraftCount}
        copy={dictionary.composer}
      />
    </div>
  );
}

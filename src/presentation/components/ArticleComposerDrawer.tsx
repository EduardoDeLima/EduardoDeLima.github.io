import { useState, type FormEvent } from 'react';
import { Download, Loader2, Rss, X } from 'lucide-react';
import type { ArticleDraftInput, ArticleSource } from '../../domain/entities/Article';
import type { ComposerDictionary } from '../i18n/uiDictionary';
import { MarkdownRenderer } from './MarkdownRenderer';

interface ArticleComposerDrawerProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onAddDraft: (input: ArticleDraftInput) => void;
  readonly substackUrl: string;
  readonly onSubstackUrlChange: (url: string) => void;
  readonly onImportSubstack: (url: string) => Promise<void>;
  readonly isSyncingRss: boolean;
  readonly rssError: string | null;
  readonly onExportJson: () => void;
  readonly localDraftCount: number;
  readonly copy: ComposerDictionary;
}

type ComposerTab = 'write' | 'substack';

export function ArticleComposerDrawer({
  isOpen,
  onClose,
  onAddDraft,
  substackUrl,
  onSubstackUrlChange,
  onImportSubstack,
  isSyncingRss,
  rssError,
  onExportJson,
  localDraftCount,
  copy,
}: ArticleComposerDrawerProps) {
  const [tab, setTab] = useState<ComposerTab>('write');
  const [source, setSource] = useState<Exclude<ArticleSource, 'academic'>>('native');
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [publishedAt, setPublishedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [language, setLanguage] = useState('en');
  const [tagsInput, setTagsInput] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [bodyMarkdown, setBodyMarkdown] = useState('');
  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !excerpt.trim()) {
      setFormError(copy.validationTitleExcerpt);
      return;
    }
    if (source !== 'native' && !externalUrl.trim()) {
      setFormError(copy.validationUrlRequired);
      return;
    }
    if (source !== 'native' && !/^https?:\/\//i.test(externalUrl.trim())) {
      setFormError(copy.validationUrlScheme);
      return;
    }

    setFormError(null);
    onAddDraft({
      title,
      source,
      sourceLabel,
      excerpt,
      publishedAt,
      language,
      tags: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      externalUrl: externalUrl.trim() || undefined,
      bodyMarkdown: source === 'native' ? bodyMarkdown : undefined,
    });

    setTitle('');
    setExcerpt('');
    setSourceLabel('');
    setTagsInput('');
    setExternalUrl('');
    setBodyMarkdown('');
    setPreviewMarkdown(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-dialog-title"
    >
      <div
        className="fixed inset-0 bg-[#162338]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-[#FAF9F6] p-6 shadow-xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E5EB] pb-4">
          <div>
            <h2
              id="composer-dialog-title"
              className="font-display text-2xl font-bold text-[#162338]"
            >
              {copy.title}
            </h2>
            <p className="mt-1 text-xs text-[#526075]">
              {copy.subtitleBeforeFile}{' '}
              <code className="font-mono text-[#162338]">articles-data.json</code>{' '}
              {copy.subtitleAfterFile}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAriaLabel}
            className="cursor-pointer rounded-md p-1.5 text-[#526075] hover:bg-[#EFECE6] hover:text-[#162338]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-[#EFECE6] p-1">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={`cursor-pointer rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              tab === 'write'
                ? 'bg-white text-[#162338] shadow-xs'
                : 'text-[#526075] hover:text-[#162338]'
            }`}
          >
            {copy.tabWrite}
          </button>
          <button
            type="button"
            onClick={() => setTab('substack')}
            className={`cursor-pointer rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              tab === 'substack'
                ? 'bg-white text-[#162338] shadow-xs'
                : 'text-[#526075] hover:text-[#162338]'
            }`}
          >
            {copy.tabSubstack}
          </button>
        </div>

        {tab === 'write' ? (
          <form onSubmit={handleSubmit} className="mt-6 flex-1 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold text-[#526075]">{copy.sourceTypeLabel}</span>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as Exclude<ArticleSource, 'academic'>)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#162338] focus:outline-none"
                >
                  <option value="native">{copy.sourceNative}</option>
                  <option value="linkedin">{copy.sourceLinkedin}</option>
                  <option value="substack">{copy.sourceSubstack}</option>
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#526075]">
                  {copy.publishedDateLabel}
                </span>
                <input
                  type="date"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 font-mono text-sm text-[#1E293B] focus:border-[#162338] focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[#526075]">{copy.titleLabel}</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={copy.titlePlaceholder}
                className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#526075]">{copy.excerptLabel}</span>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder={copy.excerptPlaceholder}
                className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block sm:col-span-1">
                <span className="text-xs font-semibold text-[#526075]">{copy.languageLabel}</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 text-sm text-[#1E293B] focus:border-[#162338] focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="pt-BR">Português</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-[#526075]">{copy.tagsLabel}</span>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder={copy.tagsPlaceholder}
                  className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
                />
              </label>
            </div>

            {source !== 'native' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[#526075]">
                    {copy.externalUrlLabel}
                  </span>
                  <input
                    type="url"
                    value={externalUrl}
                    onChange={(e) => setExternalUrl(e.target.value)}
                    placeholder={
                      source === 'linkedin'
                        ? 'https://www.linkedin.com/posts/...'
                        : 'https://yourname.substack.com/p/...'
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 font-mono text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
                  />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-[#526075]">
                    {copy.sourceLabelField}
                  </span>
                  <input
                    type="text"
                    value={sourceLabel}
                    onChange={(e) => setSourceLabel(e.target.value)}
                    placeholder={source === 'linkedin' ? 'LinkedIn' : 'My Substack'}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
                  />
                </label>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#526075]">
                    {copy.markdownBodyLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewMarkdown((prev) => !prev)}
                    className="cursor-pointer text-xs font-semibold text-[#9A7114] underline-offset-4 hover:underline"
                  >
                    {previewMarkdown ? copy.editMarkdown : copy.previewMarkdown}
                  </button>
                </div>
                {previewMarkdown ? (
                  <div className="mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-[#E2E5EB] bg-white p-4">
                    <MarkdownRenderer content={bodyMarkdown || copy.markdownEmptyPreview} />
                  </div>
                ) : (
                  <textarea
                    rows={8}
                    value={bodyMarkdown}
                    onChange={(e) => setBodyMarkdown(e.target.value)}
                    placeholder={copy.markdownPlaceholder}
                    className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 font-mono text-xs leading-relaxed text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
                  />
                )}
              </div>
            )}

            {formError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-[#E2E5EB] pt-5">
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#D4D9E2] bg-white px-3.5 py-2 text-xs font-semibold text-[#162338] transition-colors hover:border-[#162338]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  {copy.exportJson}
                  {localDraftCount > 0 ? ` ${copy.draftCountLabel(localDraftCount)}` : ''}
                </span>
              </button>

              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#162338] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#223554]"
              >
                {copy.saveDraftButton}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-5">
            <p className="text-sm leading-relaxed text-[#475569]">
              {copy.rssIntroBefore}{' '}
              <code className="font-mono text-xs text-[#162338]">
                https://yourhandle.substack.com/feed
              </code>
              . {copy.rssIntroAfter}
            </p>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void onImportSubstack(substackUrl);
              }}
              className="space-y-3"
            >
              <label className="block">
                <span className="text-xs font-semibold text-[#526075]">{copy.rssUrlLabel}</span>
                <input
                  type="url"
                  value={substackUrl}
                  onChange={(e) => onSubstackUrlChange(e.target.value)}
                  placeholder="https://yourhandle.substack.com/feed"
                  className="mt-1.5 w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 font-mono text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={isSyncingRss || !substackUrl.trim()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#162338] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#223554] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSyncingRss ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Rss className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isSyncingRss ? copy.rssFetching : copy.rssImportButton}</span>
              </button>
            </form>

            {rssError && (
              <p
                role="alert"
                className="rounded-lg border border-[#D9B664] bg-[#FDF9EE] p-3 text-xs leading-relaxed text-[#162338]"
              >
                {rssError}
              </p>
            )}

            <div className="space-y-2 border-t border-[#E2E5EB] pt-5">
              <p className="text-xs font-semibold text-[#526075]">{copy.rssSyncHeading}</p>
              <pre className="overflow-x-auto rounded-lg border border-[#E2E5EB] bg-[#162338] p-3.5 font-mono text-xs text-[#F8FAFC]">
                <code>
                  npm run sync-substack --{' '}
                  {substackUrl.trim() || 'https://yourhandle.substack.com/feed'}
                </code>
              </pre>
              <p className="text-xs leading-relaxed text-[#526075]">
                {copy.rssSyncNoteBefore}{' '}
                <code className="font-mono text-[#162338]">public/articles-data.json</code>{' '}
                {copy.rssSyncNoteAfter}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

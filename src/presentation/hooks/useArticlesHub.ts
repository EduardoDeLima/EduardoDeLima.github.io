import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ArticleDraftInput,
  ArticleRecord,
  ArticlesCatalogDocument,
} from '../../domain/entities/Article';
import type { Curriculum } from '../../domain/entities/Curriculum';
import {
  ArticleCatalogService,
  type ArticleSourceFilter,
} from '../../domain/services/ArticleCatalogService';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { StudioContainer } from '../../infrastructure/container';
import { UI_DICTIONARY } from '../i18n/uiDictionary';

export function useArticlesHub(
  container: StudioContainer,
  curriculum: Curriculum | null,
  locale: LocaleCode,
  onNotify?: (kind: 'success' | 'error', text: string) => void,
) {
  const dictionary = UI_DICTIONARY[locale];

  const [catalog, setCatalog] = useState<ArticlesCatalogDocument | null>(null);
  const [localDrafts, setLocalDrafts] = useState<readonly ArticleRecord[]>(() =>
    container.articleDraftStorage.loadDrafts(),
  );
  const [substackUrl, setSubstackUrl] = useState<string>(() =>
    container.articleDraftStorage.loadSubstackFeedUrl(),
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSyncingRss, setIsSyncingRss] = useState<boolean>(false);
  const [rssError, setRssError] = useState<string | null>(null);

  const [sourceFilter, setSourceFilter] = useState<ArticleSourceFilter>('all');
  const [query, setQuery] = useState<string>('');

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const parsed = await container.loadArticles.execute();
      setCatalog(parsed);
      if (parsed.sources.substackFeedUrl && !container.articleDraftStorage.loadSubstackFeedUrl()) {
        setSubstackUrl(parsed.sources.substackFeedUrl);
      }
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load articles.');
    } finally {
      setIsLoading(false);
    }
  }, [container]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const allArticles = useMemo(
    () =>
      ArticleCatalogService.mergeCatalog(
        catalog?.articles ?? [],
        localDrafts,
        curriculum,
        locale,
      ),
    [catalog, localDrafts, curriculum, locale],
  );

  const counts = useMemo(() => ArticleCatalogService.countBySource(allArticles), [allArticles]);

  const filteredArticles = useMemo(
    () => ArticleCatalogService.filter(allArticles, { source: sourceFilter, query }),
    [allArticles, sourceFilter, query],
  );

  const addDraft = useCallback(
    (input: ArticleDraftInput): ArticleRecord => {
      const result = container.saveArticleDraft.execute(localDrafts, input);
      setLocalDrafts(result.drafts);
      onNotify?.('success', dictionary.feedback.draftSaved);
      return result.created;
    },
    [container, dictionary.feedback.draftSaved, localDrafts, onNotify],
  );

  const removeDraft = useCallback(
    (draftId: string) => {
      const next = container.removeArticleDraft.execute(localDrafts, draftId);
      setLocalDrafts(next);
      onNotify?.('success', dictionary.feedback.draftRemoved);
    },
    [container, dictionary.feedback.draftRemoved, localDrafts, onNotify],
  );

  const importSubstackFeed = useCallback(
    async (rawUrl: string) => {
      setIsSyncingRss(true);
      setRssError(null);
      setSubstackUrl(rawUrl.trim());

      try {
        const result = await container.importSubstackFeed.execute(rawUrl, localDrafts);
        setSubstackUrl(result.feedUrl);
        setLocalDrafts(result.drafts);
        onNotify?.('success', dictionary.feedback.rssImported(result.importedCount));
      } catch (error) {
        const command = `npm run sync-substack -- ${rawUrl.trim()}`;
        const message =
          error instanceof Error && /valid https|no RSS items/i.test(error.message)
            ? error.message
            : dictionary.feedback.rssCorsFallback(command);
        setRssError(message);
      } finally {
        setIsSyncingRss(false);
      }
    },
    [container, dictionary.feedback, localDrafts, onNotify],
  );

  const exportCatalogJson = useCallback(() => {
    const json = container.exportArticlesCatalog.execute({
      canonicalCatalog: catalog,
      localDrafts,
      locale,
      substackFeedUrl: substackUrl,
      fallbackLinkedinUrl: curriculum?.profile.contact.linkedin,
    });

    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'articles-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify?.('success', dictionary.feedback.articlesExported);
  }, [
    catalog,
    container,
    curriculum,
    dictionary.feedback.articlesExported,
    localDrafts,
    locale,
    onNotify,
    substackUrl,
  ]);

  return {
    catalog,
    allArticles,
    filteredArticles,
    counts,
    localDraftCount: localDrafts.length,
    isLoading,
    loadError,
    sourceFilter,
    setSourceFilter,
    query,
    setQuery,
    substackUrl,
    setSubstackUrl,
    isSyncingRss,
    rssError,
    addDraft,
    removeDraft,
    importSubstackFeed,
    exportCatalogJson,
    reloadCatalog: loadCatalog,
  };
}

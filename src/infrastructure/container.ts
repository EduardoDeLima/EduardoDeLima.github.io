import {
  ExportArticlesCatalogUseCase,
  ImportSubstackFeedUseCase,
  LoadArticlesCatalogUseCase,
  RemoveArticleDraftUseCase,
  SaveArticleDraftUseCase,
} from '../application/use-cases/ArticleUseCases';
import {
  ExportCurriculumPdfUseCase,
  SerializeCurriculumUseCase,
} from '../application/use-cases/ExportUseCases';
import { LoadCurriculumUseCase } from '../application/use-cases/LoadCurriculumUseCase';
import { TranslateCurriculumUseCase } from '../application/use-cases/TranslateCurriculumUseCase';
import { ZodArticlesCatalogParser } from './parsers/ArticlesParser';
import { CompositeCurriculumParser } from './parsers/CompositeCurriculumParser';
import { JsPdfExporterAdapter } from './pdf/JsPdfExporterAdapter';
import { FetchRssFeedAdapter } from './repositories/FetchRssFeedAdapter';
import { GitHubRawRepositoryAdapter } from './repositories/GitHubRawRepositoryAdapter';
import { StaticArticlesRepositoryAdapter } from './repositories/StaticArticlesRepositoryAdapter';
import { LocalStorageArticlesAdapter } from './storage/LocalStorageArticlesAdapter';
import { LocalStoragePreferencesAdapter } from './storage/LocalStoragePreferencesAdapter';
import { FreePublicTranslationAdapter } from './translation/FreePublicTranslationAdapter';

export interface StudioContainer {
  readonly loadCurriculum: LoadCurriculumUseCase;
  readonly translateCurriculum: TranslateCurriculumUseCase;
  readonly exportPdf: ExportCurriculumPdfUseCase;
  readonly serializeCurriculum: SerializeCurriculumUseCase;
  readonly preferencesStorage: LocalStoragePreferencesAdapter;
  readonly loadArticles: LoadArticlesCatalogUseCase;
  readonly saveArticleDraft: SaveArticleDraftUseCase;
  readonly removeArticleDraft: RemoveArticleDraftUseCase;
  readonly importSubstackFeed: ImportSubstackFeedUseCase;
  readonly exportArticlesCatalog: ExportArticlesCatalogUseCase;
  readonly articleDraftStorage: LocalStorageArticlesAdapter;
}

export function createStudioContainer(): StudioContainer {
  const parser = new CompositeCurriculumParser();
  const repository = new GitHubRawRepositoryAdapter('./cv-data.json');
  const translationService = new FreePublicTranslationAdapter();
  const pdfExporter = new JsPdfExporterAdapter();
  const preferencesStorage = new LocalStoragePreferencesAdapter();

  const articlesParser = new ZodArticlesCatalogParser();
  const articlesRepository = new StaticArticlesRepositoryAdapter('./articles-data.json');
  const rssFeedReader = new FetchRssFeedAdapter();
  const articleDraftStorage = new LocalStorageArticlesAdapter();

  return {
    loadCurriculum: new LoadCurriculumUseCase(repository, parser),
    translateCurriculum: new TranslateCurriculumUseCase(translationService, preferencesStorage),
    exportPdf: new ExportCurriculumPdfUseCase(pdfExporter),
    serializeCurriculum: new SerializeCurriculumUseCase(parser),
    preferencesStorage,
    loadArticles: new LoadArticlesCatalogUseCase(articlesRepository, articlesParser),
    saveArticleDraft: new SaveArticleDraftUseCase(articleDraftStorage),
    removeArticleDraft: new RemoveArticleDraftUseCase(articleDraftStorage),
    importSubstackFeed: new ImportSubstackFeedUseCase(rssFeedReader, articleDraftStorage),
    exportArticlesCatalog: new ExportArticlesCatalogUseCase(articlesParser),
    articleDraftStorage,
  };
}

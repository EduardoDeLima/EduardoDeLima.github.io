import { ExportCurriculumPdfUseCase, SerializeCurriculumUseCase } from '../application/use-cases/ExportUseCases';
import { LoadCurriculumUseCase } from '../application/use-cases/LoadCurriculumUseCase';
import { TranslateCurriculumUseCase } from '../application/use-cases/TranslateCurriculumUseCase';
import { CompositeCurriculumParser } from './parsers/CompositeCurriculumParser';
import { JsPdfExporterAdapter } from './pdf/JsPdfExporterAdapter';
import { GitHubRawRepositoryAdapter } from './repositories/GitHubRawRepositoryAdapter';
import { LocalStoragePreferencesAdapter } from './storage/LocalStoragePreferencesAdapter';
import { FreePublicTranslationAdapter } from './translation/FreePublicTranslationAdapter';

export interface StudioContainer {
  readonly loadCurriculum: LoadCurriculumUseCase;
  readonly translateCurriculum: TranslateCurriculumUseCase;
  readonly exportPdf: ExportCurriculumPdfUseCase;
  readonly serializeCurriculum: SerializeCurriculumUseCase;
  readonly preferencesStorage: LocalStoragePreferencesAdapter;
}

export function createStudioContainer(): StudioContainer {
  const parser = new CompositeCurriculumParser();
  const repository = new GitHubRawRepositoryAdapter('./cv-data.json');
  const translationService = new FreePublicTranslationAdapter();
  const pdfExporter = new JsPdfExporterAdapter();
  const preferencesStorage = new LocalStoragePreferencesAdapter();

  return {
    loadCurriculum: new LoadCurriculumUseCase(repository, parser),
    translateCurriculum: new TranslateCurriculumUseCase(translationService, preferencesStorage),
    exportPdf: new ExportCurriculumPdfUseCase(pdfExporter),
    serializeCurriculum: new SerializeCurriculumUseCase(parser),
    preferencesStorage,
  };
}

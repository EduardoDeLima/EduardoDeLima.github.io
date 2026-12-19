import type { Curriculum } from '../../domain/entities/Curriculum';
import type { DataFormat, GitSourceRef } from '../../domain/value-objects/GitSourceRef';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { SelectionSpecSnapshot } from '../../domain/value-objects/SelectionSpec';
import type { TranslationTask } from '../../domain/services/TranslationMergeService';

export type PdfTemplateId = 'executive' | 'ats-minimal' | 'us-resume';

export interface LoadedRawDocument {
  readonly content: string;
  readonly format: DataFormat;
  readonly sourceLabel: string;
}

export interface CurriculumRepositoryPort {
  fetchDefault(): Promise<LoadedRawDocument>;
  fetchFromGit(ref: GitSourceRef): Promise<LoadedRawDocument>;
}

export interface CurriculumParserPort {
  parse(raw: string, format: DataFormat): Curriculum;
  serialize(curriculum: Curriculum, format: DataFormat): string;
}

export interface TranslationProgress {
  readonly completed: number;
  readonly total: number;
}

export interface TranslationServicePort {
  translateBatch(
    tasks: readonly TranslationTask[],
    targetLocale: LocaleCode,
    onProgress?: (progress: TranslationProgress) => void,
  ): Promise<Readonly<Record<string, string>>>;
}

export interface PdfExportRequest {
  readonly curriculum: Curriculum;
  readonly locale: LocaleCode;
  readonly template: PdfTemplateId;
  readonly activeAreaNames: readonly string[];
  readonly contactVisibility: SelectionSpecSnapshot['contactVisibility'];
  readonly sectionLabels: Readonly<Record<string, string>>;
}

export interface PdfExporterPort {
  export(request: PdfExportRequest): void;
}

export interface PersistedStudioPreferences {
  readonly locale: LocaleCode;
  readonly pdfTemplate: PdfTemplateId;
  readonly selection: SelectionSpecSnapshot;
  readonly lastGitSourceInput?: string;
}

export interface PreferencesStoragePort {
  loadPreferences(): PersistedStudioPreferences | null;
  savePreferences(prefs: PersistedStudioPreferences): void;
  loadCachedTranslation(targetLocale: LocaleCode, sourceText: string): string | null;
  saveCachedTranslation(targetLocale: LocaleCode, sourceText: string, translatedText: string): void;
}

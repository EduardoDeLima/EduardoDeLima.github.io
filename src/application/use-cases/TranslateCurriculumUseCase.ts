import type { Curriculum } from '../../domain/entities/Curriculum';
import {
  TranslationMergeService,
  type TranslationTask,
} from '../../domain/services/TranslationMergeService';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type {
  PreferencesStoragePort,
  TranslationProgress,
  TranslationServicePort,
} from '../ports/Ports';

export interface TranslateCurriculumResult {
  readonly curriculum: Curriculum;
  readonly translatedCount: number;
  readonly cacheHitCount: number;
}

export class TranslateCurriculumUseCase {
  constructor(
    private readonly translationService: TranslationServicePort,
    private readonly storage: PreferencesStoragePort,
  ) {}

  public countMissingFields(curriculum: Curriculum, targetLocale: LocaleCode): number {
    return TranslationMergeService.collectMissingTasks(curriculum, targetLocale).length;
  }

  public async execute(
    curriculum: Curriculum,
    targetLocale: LocaleCode,
    onProgress?: (progress: TranslationProgress) => void,
  ): Promise<TranslateCurriculumResult> {
    if (targetLocale === 'en') {
      return { curriculum, translatedCount: 0, cacheHitCount: 0 };
    }

    const missingTasks = TranslationMergeService.collectMissingTasks(curriculum, targetLocale);
    if (missingTasks.length === 0) {
      return { curriculum, translatedCount: 0, cacheHitCount: 0 };
    }

    const cachedResults: Record<string, string> = {};
    const uncachedTasks: TranslationTask[] = [];

    for (const task of missingTasks) {
      const cached = this.storage.loadCachedTranslation(targetLocale, task.sourceText);
      if (cached) {
        cachedResults[task.key] = cached;
      } else {
        uncachedTasks.push(task);
      }
    }

    const cacheHitCount = Object.keys(cachedResults).length;
    onProgress?.({ completed: cacheHitCount, total: missingTasks.length });

    let fetchedResults: Readonly<Record<string, string>> = {};
    if (uncachedTasks.length > 0) {
      fetchedResults = await this.translationService.translateBatch(
        uncachedTasks,
        targetLocale,
        ({ completed }) => {
          onProgress?.({
            completed: cacheHitCount + completed,
            total: missingTasks.length,
          });
        },
      );

      for (const task of uncachedTasks) {
        const translated = fetchedResults[task.key];
        if (translated) {
          this.storage.saveCachedTranslation(targetLocale, task.sourceText, translated);
        }
      }
    }

    const combined = { ...cachedResults, ...fetchedResults };
    const updatedCurriculum = TranslationMergeService.applyTranslations(
      curriculum,
      targetLocale,
      combined,
    );

    return {
      curriculum: updatedCurriculum,
      translatedCount: Object.keys(fetchedResults).length,
      cacheHitCount,
    };
  }
}

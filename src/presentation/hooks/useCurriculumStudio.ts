import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PdfTemplateId, TranslationProgress } from '../../application/ports/Ports';
import type { Curriculum } from '../../domain/entities/Curriculum';
import {
  CurriculumFilterService,
  type CuratedCurriculumProjection,
} from '../../domain/services/CurriculumFilterService';
import {
  ResumeLengthEstimator,
  type ResumeLengthEstimate,
} from '../../domain/services/ResumeLengthEstimator';
import type { DataFormat } from '../../domain/value-objects/GitSourceRef';
import { isSupportedLocale, type LocaleCode } from '../../domain/value-objects/LocaleCode';
import {
  SelectionSpec,
  type ContactFieldKey,
  type SectionKey,
} from '../../domain/value-objects/SelectionSpec';
import { createStudioContainer } from '../../infrastructure/container';
import { UI_DICTIONARY } from '../i18n/uiDictionary';

export type DocumentMode = 'preview' | 'curate';

export interface ToastMessage {
  readonly id: number;
  readonly kind: 'success' | 'error';
  readonly text: string;
}

export function useCurriculumStudio() {
  const containerRef = useRef(createStudioContainer());
  const container = containerRef.current;

  const initialPrefs = useMemo(() => container.preferencesStorage.loadPreferences(), [container]);

  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>('');
  const [gitInput, setGitInput] = useState<string>(initialPrefs?.lastGitSourceInput ?? '');
  const [isLoadingSource, setIsLoadingSource] = useState<boolean>(true);
  const [sourceError, setSourceError] = useState<string | null>(null);

  const [locale, setLocale] = useState<LocaleCode>(
    initialPrefs?.locale && isSupportedLocale(initialPrefs.locale) ? initialPrefs.locale : 'en',
  );
  const [pdfTemplate, setPdfTemplate] = useState<PdfTemplateId>(
    initialPrefs?.pdfTemplate ?? 'executive',
  );
  const [selection, setSelection] = useState<SelectionSpec>(() =>
    initialPrefs?.selection
      ? SelectionSpec.fromSnapshot(initialPrefs.selection)
      : SelectionSpec.createDefault(),
  );
  const [mode, setMode] = useState<DocumentMode>('preview');

  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translationProgress, setTranslationProgress] = useState<TranslationProgress | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const dictionary = UI_DICTIONARY[locale];

  const notify = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist user preferences cleanly
  useEffect(() => {
    container.preferencesStorage.savePreferences({
      locale,
      pdfTemplate,
      selection: selection.toSnapshot(),
      lastGitSourceInput: gitInput || undefined,
    });
  }, [container, locale, pdfTemplate, selection, gitInput]);

  // Initial load of default repository dataset
  const loadDefaultDataset = useCallback(async () => {
    setIsLoadingSource(true);
    setSourceError(null);
    try {
      const loaded = await container.loadCurriculum.executeDefault();
      setCurriculum(loaded.curriculum);
      setSourceLabel(loaded.sourceLabel);
    } catch (error) {
      setSourceError(error instanceof Error ? error.message : 'Unable to load curriculum.');
    } finally {
      setIsLoadingSource(false);
    }
  }, [container]);

  useEffect(() => {
    void loadDefaultDataset();
  }, [loadDefaultDataset]);

  const loadFromGitRepository = useCallback(
    async (inputValue: string) => {
      setIsLoadingSource(true);
      setSourceError(null);
      try {
        const loaded = await container.loadCurriculum.executeFromGitInput(inputValue);
        setCurriculum(loaded.curriculum);
        setSourceLabel(loaded.sourceLabel);
        setGitInput(inputValue);
        notify('success', dictionary.feedback.gitLoaded(loaded.sourceLabel));
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to load public Git repository.';
        setSourceError(message);
        notify('error', message);
      } finally {
        setIsLoadingSource(false);
      }
    },
    [container, dictionary.feedback, notify],
  );

  const projection: CuratedCurriculumProjection | null = useMemo(() => {
    if (!curriculum) return null;
    return CurriculumFilterService.project(curriculum, selection);
  }, [curriculum, selection]);

  const usLengthEstimate: ResumeLengthEstimate | null = useMemo(() => {
    if (!projection) return null;
    return ResumeLengthEstimator.estimateUsLetter(projection.filtered, locale, selection);
  }, [projection, locale, selection]);

  const missingTranslationCount = useMemo(() => {
    if (!curriculum) return 0;
    return container.translateCurriculum.countMissingFields(curriculum, locale);
  }, [container, curriculum, locale]);

  const translateMissingEntries = useCallback(async () => {
    if (!curriculum || locale === 'en') return;
    setIsTranslating(true);
    setTranslationError(null);
    setTranslationProgress({ completed: 0, total: missingTranslationCount });

    try {
      const result = await container.translateCurriculum.execute(
        curriculum,
        locale,
        (progress) => setTranslationProgress(progress),
      );
      setCurriculum(result.curriculum);
      notify(
        'success',
        dictionary.feedback.translatedSuccess(result.translatedCount, result.cacheHitCount),
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Translation failed.';
      setTranslationError(message);
      notify('error', message);
    } finally {
      setIsTranslating(false);
      setTranslationProgress(null);
    }
  }, [container, curriculum, dictionary.feedback, locale, missingTranslationCount, notify]);

  const handleLocaleChange = useCallback((nextLocale: LocaleCode) => {
    setLocale(nextLocale);
    setTranslationError(null);
  }, []);

  const toggleArea = useCallback((areaId: string) => {
    setSelection((prev) => prev.toggleArea(areaId));
  }, []);

  const clearAreas = useCallback(() => {
    setSelection((prev) => prev.clearAreas());
  }, []);

  const toggleEntry = useCallback((entryId: string, entryAreaIds: readonly string[]) => {
    setSelection((prev) => prev.toggleEntry(entryId, entryAreaIds));
  }, []);

  const clearManualOverrides = useCallback(() => {
    setSelection((prev) => prev.clearManualOverrides());
  }, []);

  const resetAllFilters = useCallback(() => {
    setSelection(SelectionSpec.createDefault());
  }, []);

  const toggleSection = useCallback((section: SectionKey) => {
    setSelection((prev) => prev.toggleSection(section));
  }, []);

  const toggleContactField = useCallback((field: ContactFieldKey) => {
    setSelection((prev) => prev.toggleContactField(field));
  }, []);

  const exportPdf = useCallback(
    (templateOverride?: PdfTemplateId) => {
      if (!curriculum) return;
      const resolvedTemplate = templateOverride ?? pdfTemplate;
      container.exportPdf.execute({
        curriculum,
        selection,
        locale,
        template: resolvedTemplate,
        sectionLabels: {
          ...dictionary.sections,
          focusPrefix: dictionary.sheet.focusPrefix,
        },
      });
      notify(
        'success',
        resolvedTemplate === 'us-resume'
          ? dictionary.feedback.usResumeExported
          : dictionary.feedback.pdfExported,
      );
    },
    [container, curriculum, dictionary, locale, notify, pdfTemplate, selection],
  );

  const exportUsResumePdf = useCallback(() => {
    exportPdf('us-resume');
  }, [exportPdf]);

  const printDocument = useCallback(() => {
    let beforePrintFired = false;
    const handleBeforePrint = () => {
      beforePrintFired = true;
    };

    window.addEventListener('beforeprint', handleBeforePrint, { once: true });
    const startedAt = Date.now();
    let printThrew = false;

    try {
      window.print();
    } catch {
      printThrew = true;
    }

    const elapsedMs = Date.now() - startedAt;
    window.removeEventListener('beforeprint', handleBeforePrint);

    const printSucceeded = !printThrew && (beforePrintFired || elapsedMs >= 250);
    if (!printSucceeded) {
      if (curriculum) {
        container.exportPdf.execute({
          curriculum,
          selection,
          locale,
          template: pdfTemplate,
          sectionLabels: {
            ...dictionary.sections,
            focusPrefix: dictionary.sheet.focusPrefix,
          },
        });
      }
      notify('success', dictionary.feedback.printBlockedFallback);
    }
  }, [container, curriculum, dictionary, locale, notify, pdfTemplate, selection]);

  const downloadCanonicalDataset = useCallback(
    (format: DataFormat) => {
      if (!curriculum) return;
      const serialized = container.serializeCurriculum.execute(curriculum, format);
      const mime = format === 'yaml' ? 'application/x-yaml' : 'application/json';
      const blob = new Blob([serialized], { type: `${mime};charset=utf-8` });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cv-data.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      notify('success', dictionary.feedback.datasetExported(format));
    },
    [container, curriculum, dictionary.feedback, notify],
  );

  return {
    curriculum,
    projection,
    sourceLabel,
    gitInput,
    setGitInput,
    isLoadingSource,
    sourceError,
    locale,
    handleLocaleChange,
    pdfTemplate,
    setPdfTemplate,
    selection,
    mode,
    setMode,
    dictionary,
    missingTranslationCount,
    isTranslating,
    translationProgress,
    translationError,
    toast,
    loadDefaultDataset,
    loadFromGitRepository,
    translateMissingEntries,
    toggleArea,
    clearAreas,
    toggleEntry,
    clearManualOverrides,
    resetAllFilters,
    toggleSection,
    toggleContactField,
    exportPdf,
    exportUsResumePdf,
    printDocument,
    usLengthEstimate,
    downloadCanonicalDataset,
  };
}

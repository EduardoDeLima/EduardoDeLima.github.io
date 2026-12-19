import type { FormEvent } from 'react';
import {
  Check,
  FileCode2,
  FileDown,
  GitBranch,
  Globe,
  Loader2,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { PdfTemplateId, TranslationProgress } from '../../application/ports/Ports';
import type { Curriculum } from '../../domain/entities/Curriculum';
import type { CuratedCurriculumProjection } from '../../domain/services/CurriculumFilterService';
import type { ResumeLengthEstimate } from '../../domain/services/ResumeLengthEstimator';
import type { DataFormat } from '../../domain/value-objects/GitSourceRef';
import {
  LOCALE_DESCRIPTORS,
  SUPPORTED_LOCALES,
  type LocaleCode,
} from '../../domain/value-objects/LocaleCode';
import type { ContactFieldKey, SelectionSpec } from '../../domain/value-objects/SelectionSpec';
import type { DocumentMode } from '../hooks/useCurriculumStudio';
import type { UiDictionary } from '../i18n/uiDictionary';

interface CuratorRailProps {
  readonly curriculum: Curriculum | null;
  readonly projection: CuratedCurriculumProjection | null;
  readonly locale: LocaleCode;
  readonly onLocaleChange: (locale: LocaleCode) => void;
  readonly mode: DocumentMode;
  readonly onModeChange: (mode: DocumentMode) => void;
  readonly selection: SelectionSpec;
  readonly onToggleArea: (areaId: string) => void;
  readonly onClearAreas: () => void;
  readonly onClearManualOverrides: () => void;
  readonly pdfTemplate: PdfTemplateId;
  readonly onPdfTemplateChange: (template: PdfTemplateId) => void;
  readonly onExportUsResumePdf: () => void;
  readonly onPrint: () => void;
  readonly usLengthEstimate: ResumeLengthEstimate | null;
  readonly onToggleContactField: (field: ContactFieldKey) => void;
  readonly missingTranslationCount: number;
  readonly isTranslating: boolean;
  readonly translationProgress: TranslationProgress | null;
  readonly translationError: string | null;
  readonly onTranslateMissing: () => void;
  readonly gitInput: string;
  readonly onGitInputChange: (value: string) => void;
  readonly onLoadGit: (value: string) => void;
  readonly onResetDefault: () => void;
  readonly isLoadingSource: boolean;
  readonly sourceLabel: string;
  readonly sourceError: string | null;
  readonly onDownloadDataset: (format: DataFormat) => void;
  readonly dictionary: UiDictionary;
  readonly isOpenMobile: boolean;
  readonly onCloseMobile: () => void;
}

const CONTACT_ORDER: readonly ContactFieldKey[] = [
  'email',
  'phone',
  'location',
  'linkedin',
  'github',
  'scholar',
  'lattes',
];

export function CuratorRail({
  curriculum,
  projection,
  locale,
  onLocaleChange,
  mode,
  onModeChange,
  selection,
  onToggleArea,
  onClearAreas,
  onClearManualOverrides,
  pdfTemplate,
  onPdfTemplateChange,
  onExportUsResumePdf,
  onPrint,
  usLengthEstimate,
  onToggleContactField,
  missingTranslationCount,
  isTranslating,
  translationProgress,
  translationError,
  onTranslateMissing,
  gitInput,
  onGitInputChange,
  onLoadGit,
  onResetDefault,
  isLoadingSource,
  sourceLabel,
  sourceError,
  onDownloadDataset,
  dictionary,
  isOpenMobile,
  onCloseMobile,
}: CuratorRailProps) {
  const t = dictionary.curator;

  const handleGitSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!gitInput.trim()) return;
    onLoadGit(gitInput);
  };

  const areaCoverageMap = new Map(
    (projection?.areaCoverage ?? []).map((item) => [item.areaId, item.entryCount]),
  );

  const railContent = (
    <div className="min-w-0 space-y-6 pb-8">
      {/* Header & Selection Summary */}
      <div className="flex items-start justify-between gap-4 border-b border-[#E2E5EB] pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#162338]">{t.title}</h2>
          {projection && (
            <p className="mt-1 font-mono text-xs tabular-nums text-[#526075]">
              {t.includedSummary(projection.totalIncludedEntries, projection.totalAvailableEntries)}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label={t.closeFilters}
          className="rounded-md p-1.5 text-[#526075] hover:bg-[#ECEAE4] hover:text-[#162338] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Document Mode Switch */}
      <section aria-label={t.modeLabel}>
        <p className="mb-2 text-xs font-semibold text-[#526075]">{t.modeLabel}</p>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EFECE6] p-1">
          <button
            type="button"
            onClick={() => onModeChange('preview')}
            className={`rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
              mode === 'preview'
                ? 'bg-white text-[#162338] shadow-xs'
                : 'text-[#526075] hover:text-[#162338]'
            }`}
          >
            {t.modePreview}
          </button>
          <button
            type="button"
            onClick={() => onModeChange('curate')}
            className={`rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
              mode === 'curate'
                ? 'bg-white text-[#162338] shadow-xs'
                : 'text-[#526075] hover:text-[#162338]'
            }`}
          >
            {t.modeCurate}
          </button>
        </div>
        {mode === 'curate' && <p className="mt-2 text-xs text-[#526075]">{t.modeHint}</p>}
      </section>

      {/* Grand Areas of Work Filter */}
      <section aria-label={t.areasLabel} className="border-t border-[#E2E5EB] pt-6">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#526075]">{t.areasLabel}</p>
          {selection.manualOverrideCount > 0 && (
            <button
              type="button"
              onClick={onClearManualOverrides}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#9A7114] underline-offset-4 hover:underline whitespace-nowrap"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{t.clearOverrides(selection.manualOverrideCount)}</span>
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onClearAreas}
            className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
              !selection.hasAreaFilter
                ? 'border-[#162338] bg-[#162338] font-semibold text-white'
                : 'border-[#E2E5EB] bg-white text-[#1E293B] hover:border-[#B88A1E]'
            }`}
          >
            <span className="truncate">{t.allAreas}</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                !selection.hasAreaFilter ? 'text-white/80' : 'text-[#526075]'
              }`}
            >
              {projection?.totalAvailableEntries ?? 0}
            </span>
          </button>

          {curriculum?.workAreas.map((area) => {
            const active = selection.isAreaActive(area.id);
            const count = areaCoverageMap.get(area.id) ?? 0;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => onToggleArea(area.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors duration-150 ${
                  active
                    ? 'border-[#B88A1E] bg-[#FDF9EE] font-semibold text-[#162338]'
                    : 'border-[#E2E5EB] bg-white text-[#1E293B] hover:border-[#94A3B8]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      active
                        ? 'border-[#B88A1E] bg-[#B88A1E] text-white'
                        : 'border-[#CBD5E1] bg-white'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" aria-hidden="true" />}
                  </span>
                  <span className="truncate">{area.name.resolve(locale)}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-[#526075]">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Internationalization & Free Translation */}
      <section aria-label={t.languageLabel} className="border-t border-[#E2E5EB] pt-6">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#526075]">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.languageLabel}</span>
        </div>

        <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#EFECE6] p-1">
          {SUPPORTED_LOCALES.map((code) => {
            const desc = LOCALE_DESCRIPTORS[code];
            const isSelected = locale === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onLocaleChange(code)}
                title={desc.nativeName}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                  isSelected
                    ? 'bg-white text-[#162338] shadow-xs'
                    : 'text-[#526075] hover:text-[#162338]'
                }`}
              >
                {desc.shortLabel}
              </button>
            );
          })}
        </div>

        {locale !== 'en' && (
          <div className="mt-3">
            {missingTranslationCount > 0 ? (
              <button
                type="button"
                onClick={onTranslateMissing}
                disabled={isTranslating}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#B88A1E] bg-[#FDF9EE] px-3 py-2 text-xs font-semibold text-[#162338] transition-colors duration-150 hover:bg-[#F7EED6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span className="tabular-nums">
                      {translationProgress
                        ? t.translatingProgress(
                            translationProgress.completed,
                            translationProgress.total,
                          )
                        : t.translatingProgress(0, missingTranslationCount)}
                    </span>
                  </>
                ) : (
                  <span>{t.translateMissing(missingTranslationCount)}</span>
                )}
              </button>
            ) : (
              <p className="text-xs text-[#526075]">{t.allTranslated}</p>
            )}
            {translationError && (
              <p role="alert" className="mt-2 text-xs text-red-700">
                {translationError}
              </p>
            )}
          </div>
        )}
      </section>

      {/* PDF Style, US Resume Export & Print */}
      <section aria-label={t.pdfStyleLabel} className="border-t border-[#E2E5EB] pt-5">
        <p className="mb-2 text-xs font-semibold text-[#526075]">{t.pdfStyleLabel}</p>
        <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#EFECE6] p-1">
          <button
            type="button"
            onClick={() => onPdfTemplateChange('executive')}
            className={`min-w-0 truncate rounded-md px-1.5 py-2 text-xs font-semibold transition-colors duration-150 ${
              pdfTemplate === 'executive'
                ? 'bg-white text-[#162338] shadow-xs'
                : 'text-[#526075] hover:text-[#162338]'
            }`}
          >
            {t.styleExecutive}
          </button>
          <button
            type="button"
            onClick={() => onPdfTemplateChange('ats-minimal')}
            className={`min-w-0 truncate rounded-md px-1.5 py-2 text-xs font-semibold transition-colors duration-150 ${
              pdfTemplate === 'ats-minimal'
                ? 'bg-white text-[#162338] shadow-xs'
                : 'text-[#526075] hover:text-[#162338]'
            }`}
          >
            {t.styleAts}
          </button>
          <button
            type="button"
            onClick={() => onPdfTemplateChange('us-resume')}
            className={`min-w-0 truncate rounded-md px-1.5 py-2 text-xs font-semibold transition-colors duration-150 ${
              pdfTemplate === 'us-resume'
                ? 'bg-white text-[#162338] shadow-xs'
                : 'text-[#526075] hover:text-[#162338]'
            }`}
          >
            {t.styleUsLetter}
          </button>
        </div>

        <button
          type="button"
          onClick={onExportUsResumePdf}
          disabled={!curriculum || isLoadingSource}
          className="mt-2.5 flex w-full min-w-0 items-center justify-center gap-2 rounded-lg bg-[#162338] px-3 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#223554] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.exportUsResume}</span>
        </button>

        {usLengthEstimate && (
          <div
            className={`mt-2.5 rounded-lg border px-3 py-2.5 text-xs leading-relaxed ${
              usLengthEstimate.exceedsUsTarget
                ? 'border-[#D9B664] bg-[#FDF9EE] text-[#162338]'
                : 'border-[#E2E5EB] bg-white text-[#526075]'
            }`}
          >
            <p className="font-mono text-[11px] font-semibold tabular-nums text-[#162338]">
              {t.usResumeLengthLabel(usLengthEstimate.estimatedPages)}
            </p>
            <p className="mt-1 text-[#526075]">
              {usLengthEstimate.exceedsUsTarget ? t.usResumeHintTrim : t.usResumeHintTarget}
            </p>
            {usLengthEstimate.exceedsUsTarget && mode !== 'curate' && (
              <button
                type="button"
                onClick={() => {
                  onModeChange('curate');
                  onCloseMobile();
                }}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#9A7114] underline-offset-4 hover:underline"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>{t.trimInCurateMode}</span>
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onPrint();
          }}
          disabled={!curriculum || isLoadingSource}
          className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#526075] transition-colors hover:text-[#162338] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.printFallback}</span>
        </button>
      </section>

      {/* Contact Privacy Toggles */}
      <section aria-label={t.privacyLabel} className="border-t border-[#E2E5EB] pt-6">
        <p className="mb-2.5 text-xs font-semibold text-[#526075]">{t.privacyLabel}</p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          {CONTACT_ORDER.map((field) => {
            const enabled = selection.contactVisibility[field];
            return (
              <label
                key={field}
                className="flex cursor-pointer items-center gap-2 text-xs text-[#1E293B]"
              >
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => onToggleContactField(field)}
                  className="h-4 w-4 rounded border-[#CBD5E1] accent-[#162338]"
                />
                <span className="truncate">{dictionary.contacts[field]}</span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Public Git Repository Loader */}
      <section aria-label={t.gitSourceLabel} className="border-t border-[#E2E5EB] pt-6">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#526075]">
          <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.gitSourceLabel}</span>
        </div>

        <form onSubmit={handleGitSubmit} className="space-y-2">
          <input
            type="text"
            value={gitInput}
            onChange={(e) => onGitInputChange(e.target.value)}
            placeholder={t.gitPlaceholder}
            aria-label={t.gitSourceLabel}
            className="w-full rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 font-mono text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#162338] focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isLoadingSource || !gitInput.trim()}
              className="flex-1 rounded-lg bg-[#162338] px-3 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#223554] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoadingSource ? t.loadingGit : t.loadGit}
            </button>
            <button
              type="button"
              onClick={onResetDefault}
              disabled={isLoadingSource}
              className="rounded-lg border border-[#D4D9E2] bg-white px-3 py-2 text-xs font-medium text-[#1E293B] whitespace-nowrap transition-colors duration-150 hover:bg-[#F1F5F9]"
            >
              {t.resetDefault}
            </button>
          </div>
        </form>

        {sourceLabel && (
          <p className="mt-2.5 break-all font-mono text-[11px] text-[#526075]">
            {t.activeSourcePrefix}: {sourceLabel}
          </p>
        )}
        {sourceError && (
          <p role="alert" className="mt-2 text-xs text-red-700">
            {sourceError}
          </p>
        )}

        {/* Export Canonical Dataset (JSON / YAML) */}
        <div className="mt-4 border-t border-[#E2E5EB] pt-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#526075]">
            <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.exportDataLabel}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onDownloadDataset('json')}
              disabled={!curriculum}
              className="rounded-lg border border-[#D4D9E2] bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#162338] transition-colors hover:border-[#162338] disabled:opacity-50"
            >
              {t.downloadJson}
            </button>
            <button
              type="button"
              onClick={() => onDownloadDataset('yaml')}
              disabled={!curriculum}
              className="rounded-lg border border-[#D4D9E2] bg-white px-3 py-1.5 font-mono text-xs font-medium text-[#162338] transition-colors hover:border-[#162338] disabled:opacity-50"
            >
              {t.downloadYaml}
            </button>
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <>
      {/* Desktop Left Rail */}
      <aside className="no-print hidden w-[340px] shrink-0 lg:block">
        {railContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isOpenMobile && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#162338]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-full max-w-sm overflow-y-auto bg-[#FAF9F6] p-6 shadow-xl">
            {railContent}
          </aside>
        </div>
      )}
    </>
  );
}

export function MobileCuratorTrigger({
  label,
  summary,
  onClick,
}: {
  readonly label: string;
  readonly summary: string;
  readonly onClick: () => void;
}) {
  return (
    <div className="no-print mb-5 flex items-center justify-between gap-3 rounded-lg border border-[#E2E5EB] bg-white px-4 py-3 lg:hidden">
      <span className="font-mono text-xs tabular-nums text-[#526075]">{summary}</span>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center gap-2 rounded-md bg-[#162338] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>
    </div>
  );
}

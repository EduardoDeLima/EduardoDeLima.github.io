import { useState } from 'react';
import { CuratorRail, MobileCuratorTrigger } from './presentation/components/CuratorRail';
import { CurriculumSheet } from './presentation/components/CurriculumSheet';
import { TopBar } from './presentation/components/TopBar';
import { useCurriculumStudio } from './presentation/hooks/useCurriculumStudio';

export function App() {
  const studio = useCurriculumStudio();
  const [mobileRailOpen, setMobileRailOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E293B]">
      <TopBar
        brandTitle={studio.curriculum?.profile.shortBrand ?? 'Carlos Eduardo'}
        nav={studio.dictionary.nav}
        onExportPdf={() => studio.exportPdf()}
        exportDisabled={!studio.curriculum || studio.isLoadingSource}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {studio.projection && (
          <MobileCuratorTrigger
            label={studio.dictionary.curator.openFilters}
            summary={studio.dictionary.curator.includedSummary(
              studio.projection.totalIncludedEntries,
              studio.projection.totalAvailableEntries,
            )}
            onClick={() => setMobileRailOpen(true)}
          />
        )}

        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
          <CuratorRail
            curriculum={studio.curriculum}
            projection={studio.projection}
            locale={studio.locale}
            onLocaleChange={studio.handleLocaleChange}
            mode={studio.mode}
            onModeChange={studio.setMode}
            selection={studio.selection}
            onToggleArea={studio.toggleArea}
            onClearAreas={studio.clearAreas}
            onClearManualOverrides={studio.clearManualOverrides}
            pdfTemplate={studio.pdfTemplate}
            onPdfTemplateChange={studio.setPdfTemplate}
            onExportUsResumePdf={studio.exportUsResumePdf}
            onPrint={studio.printDocument}
            usLengthEstimate={studio.usLengthEstimate}
            onToggleContactField={studio.toggleContactField}
            missingTranslationCount={studio.missingTranslationCount}
            isTranslating={studio.isTranslating}
            translationProgress={studio.translationProgress}
            translationError={studio.translationError}
            onTranslateMissing={() => void studio.translateMissingEntries()}
            gitInput={studio.gitInput}
            onGitInputChange={studio.setGitInput}
            onLoadGit={(value) => void studio.loadFromGitRepository(value)}
            onResetDefault={() => void studio.loadDefaultDataset()}
            isLoadingSource={studio.isLoadingSource}
            sourceLabel={studio.sourceLabel}
            sourceError={studio.sourceError}
            onDownloadDataset={studio.downloadCanonicalDataset}
            dictionary={studio.dictionary}
            isOpenMobile={mobileRailOpen}
            onCloseMobile={() => setMobileRailOpen(false)}
          />

          {studio.isLoadingSource && !studio.curriculum ? (
            <div className="flex-1 animate-pulse rounded-xl border border-[#E2E5EB] bg-white p-12">
              <div className="h-2 w-14 bg-[#E2E5EB]" />
              <div className="mt-6 h-9 w-80 rounded bg-[#E2E5EB]" />
              <div className="mt-3 h-4 w-full max-w-xl rounded bg-[#EFECE6]" />
              <div className="mt-10 space-y-4">
                <div className="h-4 w-full rounded bg-[#EFECE6]" />
                <div className="h-4 w-5/6 rounded bg-[#EFECE6]" />
                <div className="h-4 w-4/6 rounded bg-[#EFECE6]" />
              </div>
            </div>
          ) : studio.curriculum && studio.projection ? (
            <CurriculumSheet
              fullCurriculum={studio.curriculum}
              projection={studio.projection}
              locale={studio.locale}
              selection={studio.selection}
              mode={studio.mode}
              dictionary={studio.dictionary}
              onToggleEntry={studio.toggleEntry}
              onToggleSection={studio.toggleSection}
              onResetFilters={studio.resetAllFilters}
            />
          ) : (
            <div className="flex-1 rounded-xl border border-[#E2E5EB] bg-white p-10">
              <h2 className="font-display text-xl font-bold text-[#162338]">
                Unable to load curriculum dataset
              </h2>
              <p className="mt-2 text-sm text-red-700">{studio.sourceError}</p>
              <button
                type="button"
                onClick={() => void studio.loadDefaultDataset()}
                className="mt-4 rounded-lg bg-[#162338] px-4 py-2 text-sm font-semibold text-white"
              >
                Retry default source
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Non-intrusive Completion / Error Toast */}
      {studio.toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed right-6 bottom-6 z-50 max-w-sm rounded-lg border px-4 py-3 text-sm font-medium shadow-md ${
            studio.toast.kind === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-[#162338]/15 bg-[#162338] text-white'
          }`}
        >
          {studio.toast.text}
        </div>
      )}
    </div>
  );
}
export default App;

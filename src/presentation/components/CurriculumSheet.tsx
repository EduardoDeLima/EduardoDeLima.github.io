import { ExternalLink } from 'lucide-react';
import type { Curriculum } from '../../domain/entities/Curriculum';
import type { CuratedCurriculumProjection } from '../../domain/services/CurriculumFilterService';
import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { SectionKey, SelectionSpec } from '../../domain/value-objects/SelectionSpec';
import type { DocumentMode } from '../hooks/useCurriculumStudio';
import type { UiDictionary } from '../i18n/uiDictionary';

interface CurriculumSheetProps {
  readonly fullCurriculum: Curriculum;
  readonly projection: CuratedCurriculumProjection;
  readonly locale: LocaleCode;
  readonly selection: SelectionSpec;
  readonly mode: DocumentMode;
  readonly dictionary: UiDictionary;
  readonly onToggleEntry: (entryId: string, areaIds: readonly string[]) => void;
  readonly onToggleSection: (section: SectionKey) => void;
  readonly onResetFilters: () => void;
}

interface SectionHeaderProps {
  readonly id?: string;
  readonly sectionKey: SectionKey;
  readonly title: string;
  readonly includedCount: number;
  readonly totalCount: number;
  readonly isVisible: boolean;
  readonly mode: DocumentMode;
  readonly visibleLabel: string;
  readonly hiddenLabel: string;
  readonly onToggleSection: (section: SectionKey) => void;
}

function SectionHeading({
  id,
  sectionKey,
  title,
  includedCount,
  totalCount,
  isVisible,
  mode,
  visibleLabel,
  hiddenLabel,
  onToggleSection,
}: SectionHeaderProps) {
  return (
    <div
      id={id}
      className="scroll-mt-24 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E2E5EB] pb-2.5"
    >
      <div className="flex items-baseline gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[#162338]">{title}</h2>
        {mode === 'curate' && (
          <span className="font-mono text-xs tabular-nums text-[#526075]">
            {includedCount}/{totalCount}
          </span>
        )}
      </div>

      {mode === 'curate' && (
        <button
          type="button"
          onClick={() => onToggleSection(sectionKey)}
          className={`no-print rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
            isVisible
              ? 'border-[#D4D9E2] bg-white text-[#162338] hover:border-[#162338]'
              : 'border-[#E2E5EB] bg-[#F1F5F9] text-[#64748B]'
          }`}
        >
          {isVisible ? visibleLabel : hiddenLabel}
        </button>
      )}
    </div>
  );
}

export function CurriculumSheet({
  fullCurriculum,
  projection,
  locale,
  selection,
  mode,
  dictionary,
  onToggleEntry,
  onToggleSection,
  onResetFilters,
}: CurriculumSheetProps) {
  const isCurate = mode === 'curate';
  const activeDataset = isCurate ? fullCurriculum : projection.filtered;
  const { profile } = fullCurriculum;

  const resolveAreaNames = (areaIds: readonly string[]): string =>
    areaIds
      .map((id) => fullCurriculum.getWorkAreaById(id)?.name.resolve(locale))
      .filter((name): name is string => Boolean(name))
      .join(' · ');

  const activeFocusNames = selection.activeAreaIds
    .map((id) => fullCurriculum.getWorkAreaById(id)?.name.resolve(locale))
    .filter((name): name is string => Boolean(name));

  // Build contact links strictly honoring owner's visibility toggles
  const contactItems: Array<{ key: string; label: string; href?: string }> = [];
  if (selection.contactVisibility.location) {
    contactItems.push({ key: 'loc', label: profile.contact.location.resolve(locale) });
  }
  if (selection.contactVisibility.email && profile.contact.email) {
    contactItems.push({
      key: 'email',
      label: profile.contact.email,
      href: `mailto:${profile.contact.email}`,
    });
  }
  if (selection.contactVisibility.phone && profile.contact.phone) {
    contactItems.push({
      key: 'phone',
      label: profile.contact.phone,
      href: `tel:${profile.contact.phone.replace(/\s+/g, '')}`,
    });
  }
  if (selection.contactVisibility.linkedin && profile.contact.linkedin) {
    contactItems.push({
      key: 'linkedin',
      label: 'LinkedIn',
      href: profile.contact.linkedin,
    });
  }
  if (selection.contactVisibility.github && profile.contact.github) {
    contactItems.push({
      key: 'github',
      label: 'GitHub',
      href: profile.contact.github,
    });
  }
  if (selection.contactVisibility.scholar && profile.contact.scholar) {
    contactItems.push({
      key: 'scholar',
      label: 'Google Scholar',
      href: profile.contact.scholar,
    });
  }
  if (selection.contactVisibility.lattes && profile.contact.lattes) {
    contactItems.push({
      key: 'lattes',
      label: 'Lattes CV',
      href: profile.contact.lattes,
    });
  }

  const isEmptyPreview = !isCurate && projection.totalIncludedEntries === 0;

  return (
    <article className="print-sheet min-w-0 flex-1 rounded-xl border border-[#E2E5EB] bg-white px-7 py-10 sm:px-12 sm:py-14">
      {/* Document Masthead */}
      <header id="overview" className="scroll-mt-24 border-b border-[#162338]/15 pb-8">
        <div className="h-1 w-14 bg-[#B88A1E]" aria-hidden="true" />
        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#162338] sm:text-4xl">
          {profile.fullName}
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#475569]">
          {profile.headline.resolve(locale)}
        </p>

        {/* Unboxed Contact Metadata Line */}
        {contactItems.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-[#526075]">
            {contactItems.map((item, idx) => (
              <span key={item.key} className="inline-flex items-center gap-2.5">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-[#CBD5E1]">
                    ·
                  </span>
                )}
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="font-medium text-[#162338] underline-offset-4 transition-colors hover:text-[#9A7114] hover:underline"
                  >
                    {item.label}
                  </a>
                ) : (
                  <span>{item.label}</span>
                )}
              </span>
            ))}
          </div>
        )}

        {activeFocusNames.length > 0 && (
          <p className="mt-4 text-xs font-semibold text-[#9A7114]">
            {dictionary.sheet.focusPrefix}: {activeFocusNames.join(' · ')}
          </p>
        )}
      </header>

      {/* Executive Summary */}
      {(isCurate || selection.isSectionVisible('summary')) && (
        <section className="mt-9">
          <SectionHeading
            sectionKey="summary"
            title={dictionary.sections.summary}
            includedCount={selection.isSectionVisible('summary') ? 1 : 0}
            totalCount={1}
            isVisible={selection.isSectionVisible('summary')}
            mode={mode}
            visibleLabel={dictionary.sheet.sectionVisible}
            hiddenLabel={dictionary.sheet.sectionHidden}
            onToggleSection={onToggleSection}
          />
          <div
            className={`mt-4 space-y-3.5 max-w-[72ch] text-[15px] leading-[1.7] text-[#334155] transition-opacity duration-150 ${
              !selection.isSectionVisible('summary') ? 'opacity-40' : 'opacity-100'
            }`}
          >
            {profile.summaryParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph.resolve(locale)}</p>
            ))}
          </div>
        </section>
      )}

      {/* Empty State Recovery */}
      {isEmptyPreview ? (
        <div className="my-12 rounded-lg border border-[#E2E5EB] bg-[#FAF9F6] p-8 text-center">
          <h3 className="font-display text-xl font-semibold text-[#162338]">
            {dictionary.sheet.emptyTitle}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#526075]">
            {dictionary.sheet.emptyDescription}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-lg bg-[#162338] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#223554]"
          >
            {dictionary.sheet.resetFilters}
          </button>
        </div>
      ) : (
        <>
          {/* Professional Experience */}
          {(isCurate || activeDataset.experiences.length > 0) && (
            <section className="mt-11">
              <SectionHeading
                id="experience"
                sectionKey="experience"
                title={dictionary.sections.experience}
                includedCount={projection.sectionCounts.experience.included}
                totalCount={projection.sectionCounts.experience.total}
                isVisible={selection.isSectionVisible('experience')}
                mode={mode}
                visibleLabel={dictionary.sheet.sectionVisible}
                hiddenLabel={dictionary.sheet.sectionHidden}
                onToggleSection={onToggleSection}
              />

              <div
                className={`mt-6 divide-y divide-[#EFECE6] ${
                  !selection.isSectionVisible('experience') ? 'opacity-40' : ''
                }`}
              >
                {activeDataset.experiences.map((exp) => {
                  const included = selection.isEntryIncluded(exp.id, exp.workAreaIds);
                  const overridden = selection.hasManualOverride(exp.id);
                  return (
                    <div
                      key={exp.id}
                      className={`py-6 first:pt-0 last:pb-0 transition-opacity duration-150 ${
                        isCurate && !included ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isCurate && (
                          <input
                            type="checkbox"
                            checked={included}
                            onChange={() => onToggleEntry(exp.id, exp.workAreaIds)}
                            aria-label={exp.role.resolve(locale)}
                            className="no-print mt-1.5 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#162338]"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                            <h3 className="text-lg font-semibold text-[#162338]">
                              {exp.role.resolve(locale)}
                            </h3>
                            <span className="font-mono text-xs tabular-nums text-[#526075]">
                              {exp.period.format(locale)}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-[#526075]">
                            <span className="font-medium text-[#1E293B]">
                              {exp.organization.resolve(locale)}
                            </span>
                            <span aria-hidden="true"> · </span>
                            <span>{exp.location.resolve(locale)}</span>
                            {overridden && isCurate && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="font-medium text-[#9A7114]">
                                  {dictionary.sheet.manualOverrideTag}
                                </span>
                              </>
                            )}
                          </p>

                          <p className="mt-3 max-w-[70ch] text-[15px] leading-relaxed text-[#334155]">
                            {exp.description.resolve(locale)}
                          </p>

                          {exp.highlights.length > 0 && (
                            <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-[#334155]">
                              {exp.highlights.map((hl, idx) => (
                                <li key={idx} className="flex gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#B88A1E]"
                                  />
                                  <span>{hl.resolve(locale)}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          <p className="mt-3 text-xs text-[#64748B]">
                            {resolveAreaNames(exp.workAreaIds)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Education */}
          {(isCurate || activeDataset.education.length > 0) && (
            <section className="mt-11">
              <SectionHeading
                id="education"
                sectionKey="education"
                title={dictionary.sections.education}
                includedCount={projection.sectionCounts.education.included}
                totalCount={projection.sectionCounts.education.total}
                isVisible={selection.isSectionVisible('education')}
                mode={mode}
                visibleLabel={dictionary.sheet.sectionVisible}
                hiddenLabel={dictionary.sheet.sectionHidden}
                onToggleSection={onToggleSection}
              />

              <div
                className={`mt-6 divide-y divide-[#EFECE6] ${
                  !selection.isSectionVisible('education') ? 'opacity-40' : ''
                }`}
              >
                {activeDataset.education.map((edu) => {
                  const included = selection.isEntryIncluded(edu.id, edu.workAreaIds);
                  return (
                    <div
                      key={edu.id}
                      className={`py-5 first:pt-0 last:pb-0 transition-opacity duration-150 ${
                        isCurate && !included ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isCurate && (
                          <input
                            type="checkbox"
                            checked={included}
                            onChange={() => onToggleEntry(edu.id, edu.workAreaIds)}
                            aria-label={edu.degree.resolve(locale)}
                            className="no-print mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#162338]"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                            <h3 className="text-base font-semibold text-[#162338]">
                              {edu.degree.resolve(locale)}
                            </h3>
                            <span className="font-mono text-xs tabular-nums text-[#526075]">
                              {edu.period.format(locale)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-[#526075]">
                            {edu.institution.resolve(locale)}
                          </p>
                          {edu.thesis && (
                            <p className="mt-2 max-w-[70ch] text-sm italic text-[#334155]">
                              {edu.thesis.resolve(locale)}
                            </p>
                          )}
                          <p className="mt-2 text-xs text-[#64748B]">
                            {resolveAreaNames(edu.workAreaIds)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Technical Skills */}
          {(isCurate || activeDataset.skillGroups.length > 0) && (
            <section className="mt-11">
              <SectionHeading
                id="credentials"
                sectionKey="skills"
                title={dictionary.sections.skills}
                includedCount={projection.sectionCounts.skills.included}
                totalCount={projection.sectionCounts.skills.total}
                isVisible={selection.isSectionVisible('skills')}
                mode={mode}
                visibleLabel={dictionary.sheet.sectionVisible}
                hiddenLabel={dictionary.sheet.sectionHidden}
                onToggleSection={onToggleSection}
              />

              <div
                className={`mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 ${
                  !selection.isSectionVisible('skills') ? 'opacity-40' : ''
                }`}
              >
                {activeDataset.skillGroups.map((group) => {
                  const included = selection.isEntryIncluded(group.id, group.workAreaIds);
                  return (
                    <div
                      key={group.id}
                      className={`transition-opacity duration-150 ${
                        isCurate && !included ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {isCurate && (
                          <input
                            type="checkbox"
                            checked={included}
                            onChange={() => onToggleEntry(group.id, group.workAreaIds)}
                            aria-label={group.name.resolve(locale)}
                            className="no-print mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#162338]"
                          />
                        )}
                        <div>
                          <h3 className="text-sm font-semibold text-[#162338]">
                            {group.name.resolve(locale)}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                            {group.items.join(' · ')}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Certifications */}
          {(isCurate || activeDataset.certifications.length > 0) && (
            <section className="mt-11">
              <SectionHeading
                sectionKey="certifications"
                title={dictionary.sections.certifications}
                includedCount={projection.sectionCounts.certifications.included}
                totalCount={projection.sectionCounts.certifications.total}
                isVisible={selection.isSectionVisible('certifications')}
                mode={mode}
                visibleLabel={dictionary.sheet.sectionVisible}
                hiddenLabel={dictionary.sheet.sectionHidden}
                onToggleSection={onToggleSection}
              />

              <div
                className={`mt-5 divide-y divide-[#EFECE6] ${
                  !selection.isSectionVisible('certifications') ? 'opacity-40' : ''
                }`}
              >
                {activeDataset.certifications.map((cert) => {
                  const included = selection.isEntryIncluded(cert.id, cert.workAreaIds);
                  return (
                    <div
                      key={cert.id}
                      className={`py-3.5 first:pt-0 last:pb-0 transition-opacity duration-150 ${
                        isCurate && !included ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isCurate && (
                          <input
                            type="checkbox"
                            checked={included}
                            onChange={() => onToggleEntry(cert.id, cert.workAreaIds)}
                            aria-label={cert.title.resolve(locale)}
                            className="no-print mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#162338]"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                            <h3 className="text-sm font-semibold text-[#162338]">
                              {cert.title.resolve(locale)}
                            </h3>
                            <span className="font-mono text-xs tabular-nums text-[#526075]">
                              {cert.issuedDate}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#526075]">
                            <span>{cert.issuer}</span>
                            {cert.credentialId && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="font-mono">
                                  {dictionary.sheet.credentialPrefix}: {cert.credentialId}
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Selected Projects */}
          {(isCurate || activeDataset.projects.length > 0) && (
            <section className="mt-11">
              <SectionHeading
                sectionKey="projects"
                title={dictionary.sections.projects}
                includedCount={projection.sectionCounts.projects.included}
                totalCount={projection.sectionCounts.projects.total}
                isVisible={selection.isSectionVisible('projects')}
                mode={mode}
                visibleLabel={dictionary.sheet.sectionVisible}
                hiddenLabel={dictionary.sheet.sectionHidden}
                onToggleSection={onToggleSection}
              />

              <div
                className={`mt-5 divide-y divide-[#EFECE6] ${
                  !selection.isSectionVisible('projects') ? 'opacity-40' : ''
                }`}
              >
                {activeDataset.projects.map((proj) => {
                  const included = selection.isEntryIncluded(proj.id, proj.workAreaIds);
                  return (
                    <div
                      key={proj.id}
                      className={`py-4 first:pt-0 last:pb-0 transition-opacity duration-150 ${
                        isCurate && !included ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isCurate && (
                          <input
                            type="checkbox"
                            checked={included}
                            onChange={() => onToggleEntry(proj.id, proj.workAreaIds)}
                            aria-label={proj.title.resolve(locale)}
                            className="no-print mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#162338]"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-semibold text-[#162338]">
                            {proj.title.resolve(locale)}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-[#526075]">
                            {proj.role.resolve(locale)}
                          </p>
                          <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-[#334155]">
                            {proj.description.resolve(locale)}
                          </p>
                          {proj.technologies.length > 0 && (
                            <p className="mt-2 font-mono text-xs text-[#64748B]">
                              {proj.technologies.join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Publications & Research */}
          {(isCurate || activeDataset.publications.length > 0) && (
            <section className="mt-11">
              <SectionHeading
                id="publications"
                sectionKey="publications"
                title={dictionary.sections.publications}
                includedCount={projection.sectionCounts.publications.included}
                totalCount={projection.sectionCounts.publications.total}
                isVisible={selection.isSectionVisible('publications')}
                mode={mode}
                visibleLabel={dictionary.sheet.sectionVisible}
                hiddenLabel={dictionary.sheet.sectionHidden}
                onToggleSection={onToggleSection}
              />

              <div
                className={`mt-5 divide-y divide-[#EFECE6] ${
                  !selection.isSectionVisible('publications') ? 'opacity-40' : ''
                }`}
              >
                {activeDataset.publications.map((pub) => {
                  const included = selection.isEntryIncluded(pub.id, pub.workAreaIds);
                  return (
                    <div
                      key={pub.id}
                      className={`py-4 first:pt-0 last:pb-0 transition-opacity duration-150 ${
                        isCurate && !included ? 'opacity-45' : 'opacity-100'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {isCurate && (
                          <input
                            type="checkbox"
                            checked={included}
                            onChange={() => onToggleEntry(pub.id, pub.workAreaIds)}
                            aria-label={pub.title.resolve(locale)}
                            className="no-print mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#162338]"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                            <h3 className="text-base font-semibold text-[#162338]">
                              {pub.title.resolve(locale)}
                            </h3>
                            <span className="font-mono text-xs tabular-nums text-[#526075]">
                              {pub.year}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-[#526075]">
                            <span>{pub.authors}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{pub.kind.resolve(locale)}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{pub.venue.resolve(locale)}</span>
                          </p>
                          {pub.url && (
                            <a
                              href={pub.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7114] underline-offset-4 hover:underline"
                            >
                              <span>{dictionary.sheet.readExternal}</span>
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Languages & Test Scores */}
          {(isCurate ||
            activeDataset.languages.length > 0 ||
            activeDataset.testScores.length > 0) && (
            <section className="mt-11 grid grid-cols-1 gap-10 md:grid-cols-2">
              {(isCurate || activeDataset.languages.length > 0) && (
                <div>
                  <SectionHeading
                    sectionKey="languages"
                    title={dictionary.sections.languages}
                    includedCount={projection.sectionCounts.languages.included}
                    totalCount={projection.sectionCounts.languages.total}
                    isVisible={selection.isSectionVisible('languages')}
                    mode={mode}
                    visibleLabel={dictionary.sheet.sectionVisible}
                    hiddenLabel={dictionary.sheet.sectionHidden}
                    onToggleSection={onToggleSection}
                  />
                  <div
                    className={`mt-4 space-y-2.5 ${
                      !selection.isSectionVisible('languages') ? 'opacity-40' : ''
                    }`}
                  >
                    {activeDataset.languages.map((lang) => {
                      const included = selection.isEntryIncluded(lang.id, lang.workAreaIds);
                      return (
                        <div
                          key={lang.id}
                          className={`flex items-center justify-between gap-3 text-sm ${
                            isCurate && !included ? 'opacity-45' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {isCurate && (
                              <input
                                type="checkbox"
                                checked={included}
                                onChange={() => onToggleEntry(lang.id, lang.workAreaIds)}
                                aria-label={lang.name.resolve(locale)}
                                className="no-print h-4 w-4 rounded border-[#CBD5E1] accent-[#162338]"
                              />
                            )}
                            <span className="font-semibold text-[#162338]">
                              {lang.name.resolve(locale)}
                            </span>
                          </div>
                          <span className="text-[#526075]">{lang.level.resolve(locale)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {(isCurate || activeDataset.testScores.length > 0) && (
                <div>
                  <SectionHeading
                    sectionKey="testScores"
                    title={dictionary.sections.testScores}
                    includedCount={projection.sectionCounts.testScores.included}
                    totalCount={projection.sectionCounts.testScores.total}
                    isVisible={selection.isSectionVisible('testScores')}
                    mode={mode}
                    visibleLabel={dictionary.sheet.sectionVisible}
                    hiddenLabel={dictionary.sheet.sectionHidden}
                    onToggleSection={onToggleSection}
                  />
                  <div
                    className={`mt-4 space-y-3 ${
                      !selection.isSectionVisible('testScores') ? 'opacity-40' : ''
                    }`}
                  >
                    {activeDataset.testScores.map((score) => {
                      const included = selection.isEntryIncluded(score.id, score.workAreaIds);
                      return (
                        <div
                          key={score.id}
                          className={`flex items-start gap-2.5 text-sm ${
                            isCurate && !included ? 'opacity-45' : ''
                          }`}
                        >
                          {isCurate && (
                            <input
                              type="checkbox"
                              checked={included}
                              onChange={() => onToggleEntry(score.id, score.workAreaIds)}
                              aria-label={score.title.resolve(locale)}
                              className="no-print mt-1 h-4 w-4 shrink-0 rounded border-[#CBD5E1] accent-[#162338]"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-[#162338]">
                              {score.title.resolve(locale)}
                            </p>
                            <p className="text-xs text-[#526075]">
                              <span>{score.score.resolve(locale)}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{score.issuer.resolve(locale)}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="font-mono tabular-nums">{score.date}</span>
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Quiet Editorial Document Footer */}
      <footer className="mt-14 border-t border-[#E2E5EB] pt-5 text-xs text-[#64748B]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            {profile.fullName} · {dictionary.sheet.footerNote}
          </span>
          <span className="font-mono tabular-nums">{fullCurriculum.updatedAt}</span>
        </div>
      </footer>
    </article>
  );
}

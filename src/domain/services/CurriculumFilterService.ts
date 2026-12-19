import { Curriculum } from '../entities/Curriculum';
import type { SelectionSpec } from '../value-objects/SelectionSpec';

export interface SectionCounts {
  readonly included: number;
  readonly total: number;
}

export interface AreaCoverage {
  readonly areaId: string;
  readonly entryCount: number;
}

export interface CuratedCurriculumProjection {
  readonly filtered: Curriculum;
  readonly totalIncludedEntries: number;
  readonly totalAvailableEntries: number;
  readonly sectionCounts: {
    readonly experience: SectionCounts;
    readonly education: SectionCounts;
    readonly skills: SectionCounts;
    readonly certifications: SectionCounts;
    readonly projects: SectionCounts;
    readonly publications: SectionCounts;
    readonly languages: SectionCounts;
    readonly testScores: SectionCounts;
  };
  readonly areaCoverage: readonly AreaCoverage[];
}

export class CurriculumFilterService {
  public static project(curriculum: Curriculum, spec: SelectionSpec): CuratedCurriculumProjection {
    const experiences = spec.isSectionVisible('experience')
      ? curriculum.experiences.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const education = spec.isSectionVisible('education')
      ? curriculum.education.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const skillGroups = spec.isSectionVisible('skills')
      ? curriculum.skillGroups.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const certifications = spec.isSectionVisible('certifications')
      ? curriculum.certifications.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const projects = spec.isSectionVisible('projects')
      ? curriculum.projects.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const publications = spec.isSectionVisible('publications')
      ? curriculum.publications.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const languages = spec.isSectionVisible('languages')
      ? curriculum.languages.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const testScores = spec.isSectionVisible('testScores')
      ? curriculum.testScores.filter((item) => spec.isEntryIncluded(item.id, item.workAreaIds))
      : [];

    const filtered = curriculum.withUpdates({
      experiences,
      education,
      skillGroups,
      certifications,
      projects,
      publications,
      languages,
      testScores,
    });

    const allEntries = [
      ...curriculum.experiences,
      ...curriculum.education,
      ...curriculum.skillGroups,
      ...curriculum.certifications,
      ...curriculum.projects,
      ...curriculum.publications,
      ...curriculum.languages,
      ...curriculum.testScores,
    ];

    const areaCoverage: AreaCoverage[] = curriculum.workAreas.map((area) => ({
      areaId: area.id,
      entryCount: allEntries.filter((entry) => entry.workAreaIds.includes(area.id)).length,
    }));

    return {
      filtered,
      totalIncludedEntries: filtered.totalEntryCount,
      totalAvailableEntries: curriculum.totalEntryCount,
      sectionCounts: {
        experience: { included: experiences.length, total: curriculum.experiences.length },
        education: { included: education.length, total: curriculum.education.length },
        skills: { included: skillGroups.length, total: curriculum.skillGroups.length },
        certifications: {
          included: certifications.length,
          total: curriculum.certifications.length,
        },
        projects: { included: projects.length, total: curriculum.projects.length },
        publications: { included: publications.length, total: curriculum.publications.length },
        languages: { included: languages.length, total: curriculum.languages.length },
        testScores: { included: testScores.length, total: curriculum.testScores.length },
      },
      areaCoverage,
    };
  }
}

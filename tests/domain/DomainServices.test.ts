import { describe, expect, it } from 'vitest';
import { Curriculum } from '../../src/domain/entities/Curriculum';
import { CurriculumFilterService } from '../../src/domain/services/CurriculumFilterService';
import { TranslationMergeService } from '../../src/domain/services/TranslationMergeService';
import { DateRange } from '../../src/domain/value-objects/DateRange';
import { LocalizedText } from '../../src/domain/value-objects/LocalizedText';
import { SelectionSpec } from '../../src/domain/value-objects/SelectionSpec';

function createFixtureCurriculum(): Curriculum {
  return Curriculum.create({
    schemaVersion: '1.0.0',
    updatedAt: '2026-12-19',
    profile: {
      fullName: 'Carlos Eduardo de Lima Joaquim',
      shortBrand: 'Carlos Eduardo',
      headline: LocalizedText.create({ en: 'Data Engineer & Security Specialist' }),
      summaryParagraphs: [LocalizedText.create({ en: 'Experienced officer and engineer.' })],
      contact: {
        email: 'engineer@example.com',
        phone: '+1-555-0100',
        location: LocalizedText.create({ en: 'Brasília, Brazil', 'pt-BR': 'Brasília, Brasil' }),
      },
    },
    workAreas: [
      {
        id: 'data-engineering',
        name: LocalizedText.create({ en: 'Data Engineering', 'pt-BR': 'Engenharia de Dados' }),
        summary: LocalizedText.create({ en: 'Pipelines & Warehouses' }),
      },
      {
        id: 'cybersecurity',
        name: LocalizedText.create({ en: 'Cybersecurity & Networks' }),
        summary: LocalizedText.create({ en: 'Incident Response & Defense' }),
      },
    ],
    experiences: [
      {
        id: 'exp-md',
        role: LocalizedText.create({ en: 'Data Engineer' }),
        organization: LocalizedText.create({ en: 'Ministry of Defense' }),
        location: LocalizedText.create({ en: 'Brasília' }),
        period: DateRange.create('2025-01', null),
        description: LocalizedText.create({ en: 'Leads scalable data pipelines.' }),
        highlights: [LocalizedText.create({ en: 'Built Data Marts.' })],
        workAreaIds: ['data-engineering'],
      },
      {
        id: 'exp-sec',
        role: LocalizedText.create({ en: 'Information Security Analyst' }),
        organization: LocalizedText.create({ en: 'Brazilian Army' }),
        location: LocalizedText.create({ en: 'Brasília' }),
        period: DateRange.create('2011-08', '2016-01'),
        description: LocalizedText.create({ en: 'Network defense and incident response.' }),
        highlights: [],
        workAreaIds: ['cybersecurity'],
      },
    ],
    education: [
      {
        id: 'edu-msc',
        degree: LocalizedText.create({ en: 'M.Sc. Computer Science' }),
        institution: LocalizedText.create({ en: 'University of Brasília' }),
        period: DateRange.create('2020-09', '2022-04'),
        workAreaIds: ['data-engineering'],
      },
    ],
    skillGroups: [
      {
        id: 'sk-de',
        name: LocalizedText.create({ en: 'Data Engineering' }),
        items: ['Python', 'Oracle', 'Pentaho'],
        workAreaIds: ['data-engineering'],
      },
    ],
    certifications: [
      {
        id: 'cert-oci',
        title: LocalizedText.create({ en: 'Oracle Autonomous Database Professional' }),
        issuer: 'Oracle',
        issuedDate: '2025-10',
        workAreaIds: ['data-engineering'],
      },
    ],
    projects: [],
    publications: [],
    languages: [
      {
        id: 'lang-en',
        name: LocalizedText.create({ en: 'English' }),
        level: LocalizedText.create({ en: 'Bilingual' }),
        workAreaIds: ['data-engineering', 'cybersecurity'],
      },
    ],
    testScores: [],
  });
}

describe('CurriculumFilterService', () => {
  it('filters entries cleanly by grand work area and honors manual overrides', () => {
    const cv = createFixtureCurriculum();
    const spec = SelectionSpec.createDefault().toggleArea('data-engineering');

    const projection = CurriculumFilterService.project(cv, spec);
    expect(projection.filtered.experiences.map((e) => e.id)).toEqual(['exp-md']);
    expect(projection.sectionCounts.experience).toEqual({ included: 1, total: 2 });
    expect(projection.areaCoverage).toEqual([
      { areaId: 'data-engineering', entryCount: 5 },
      { areaId: 'cybersecurity', entryCount: 2 },
    ]);

    const withOverride = spec.toggleEntry('exp-sec', ['cybersecurity']);
    const overrideProjection = CurriculumFilterService.project(cv, withOverride);
    expect(overrideProjection.filtered.experiences.map((e) => e.id)).toEqual(['exp-md', 'exp-sec']);
  });

  it('omits an entire section when toggled off in SelectionSpec', () => {
    const cv = createFixtureCurriculum();
    const spec = SelectionSpec.createDefault().toggleSection('certifications');
    const projection = CurriculumFilterService.project(cv, spec);
    expect(projection.filtered.certifications).toHaveLength(0);
    expect(projection.sectionCounts.certifications).toEqual({ included: 0, total: 1 });
  });
});

describe('TranslationMergeService', () => {
  it('collects only untranslated fields for a target locale and merges immutably', () => {
    const cv = createFixtureCurriculum();
    const tasks = TranslationMergeService.collectMissingTasks(cv, 'pt-BR');

    // profile.contact.location and workArea.data-engineering.name already have pt-BR
    expect(tasks.some((t) => t.key === 'profile.contact.location')).toBe(false);
    expect(tasks.some((t) => t.key === 'workArea.data-engineering.name')).toBe(false);
    expect(tasks.some((t) => t.key === 'exp.exp-md.role')).toBe(true);

    const merged = TranslationMergeService.applyTranslations(cv, 'pt-BR', {
      'exp.exp-md.role': 'Engenheiro de Dados',
      'profile.headline': 'Engenheiro de Dados e Especialista em Segurança',
    });

    expect(merged.experiences[0].role.resolve('pt-BR')).toBe('Engenheiro de Dados');
    expect(merged.experiences[0].role.canonical).toBe('Data Engineer');
    expect(cv.experiences[0].role.hasTranslation('pt-BR')).toBe(false);
  });
});

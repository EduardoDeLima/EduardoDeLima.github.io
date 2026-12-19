import { describe, expect, it, vi } from 'vitest';
import type {
  CurriculumRepositoryPort,
  PdfExporterPort,
  PdfExportRequest,
  PreferencesStoragePort,
  TranslationServicePort,
} from '../../src/application/ports/Ports';
import {
  ExportCurriculumPdfUseCase,
  SerializeCurriculumUseCase,
} from '../../src/application/use-cases/ExportUseCases';
import { LoadCurriculumUseCase } from '../../src/application/use-cases/LoadCurriculumUseCase';
import { TranslateCurriculumUseCase } from '../../src/application/use-cases/TranslateCurriculumUseCase';
import { SelectionSpec } from '../../src/domain/value-objects/SelectionSpec';
import { CompositeCurriculumParser } from '../../src/infrastructure/parsers/CompositeCurriculumParser';

const SAMPLE_JSON = JSON.stringify({
  schemaVersion: '1.0.0',
  updatedAt: '2026-12-19',
  profile: {
    fullName: 'Carlos Eduardo de Lima Joaquim',
    shortBrand: 'Carlos Eduardo',
    headline: { en: 'Data Engineer & Security Specialist' },
    summaryParagraphs: [{ en: 'Leads data engineering pipelines.' }],
    contact: {
      email: 'engineer@example.com',
      phone: '+1-555-0100',
      location: { en: 'Brasília, Brazil' },
    },
  },
  workAreas: [
    {
      id: 'data-engineering',
      name: { en: 'Data Engineering' },
      summary: { en: 'Pipelines and Warehouses' },
    },
    {
      id: 'cybersecurity',
      name: { en: 'Cybersecurity' },
      summary: { en: 'Network Defense' },
    },
  ],
  experiences: [
    {
      id: 'exp-1',
      role: { en: 'Data Engineer' },
      organization: { en: 'Ministry of Defense' },
      location: { en: 'Brasília' },
      period: { start: '2025-01', end: null },
      description: { en: 'Builds scalable pipelines.' },
      highlights: [],
      workAreaIds: ['data-engineering'],
    },
    {
      id: 'exp-2',
      role: { en: 'Security Analyst' },
      organization: { en: 'Brazilian Army' },
      location: { en: 'Brasília' },
      period: { start: '2011-08', end: '2016-01' },
      description: { en: 'Managed network defense.' },
      highlights: [],
      workAreaIds: ['cybersecurity'],
    },
  ],
  education: [],
  skillGroups: [],
  certifications: [],
  projects: [],
  publications: [],
  languages: [],
  testScores: [],
});

describe('CompositeCurriculumParser (JSON & YAML)', () => {
  const parser = new CompositeCurriculumParser();

  it('parses JSON and round-trips cleanly through YAML serialization', () => {
    const cv = parser.parse(SAMPLE_JSON, 'json');
    expect(cv.profile.fullName).toBe('Carlos Eduardo de Lima Joaquim');
    expect(cv.experiences).toHaveLength(2);

    const yamlOutput = parser.serialize(cv, 'yaml');
    expect(yamlOutput).toContain('schemaVersion: 1.0.0');

    const reparsed = parser.parse(yamlOutput, 'yaml');
    expect(reparsed.experiences[0].role.canonical).toBe('Data Engineer');
  });

  it('throws clear field-level validation error on invalid schema', () => {
    expect(() => parser.parse('{"profile": {"fullName": ""}}', 'json')).toThrow(
      /Invalid curriculum schema/,
    );
  });

  it('rejects unsafe non-http(s) URL schemes in contact and publication fields', () => {
    const unsafeContact = JSON.parse(SAMPLE_JSON);
    unsafeContact.profile.contact.linkedin = 'javascript:alert(1)';
    expect(() => parser.parse(JSON.stringify(unsafeContact), 'json')).toThrow(
      /URL must use https:\/\/ or http:\/\//,
    );

    const unsafePublication = JSON.parse(SAMPLE_JSON);
    unsafePublication.publications = [
      {
        id: 'p1',
        kind: { en: 'Paper' },
        title: { en: 'Title' },
        authors: 'Author',
        venue: { en: 'Journal' },
        year: 2025,
        url: 'data:text/html,<script>alert(1)</script>',
        workAreaIds: ['data-engineering'],
      },
    ];
    expect(() => parser.parse(JSON.stringify(unsafePublication), 'json')).toThrow(
      /URL must use https:\/\/ or http:\/\//,
    );
  });
});

describe('Application Use Cases with Fake Hexagonal Ports', () => {
  const parser = new CompositeCurriculumParser();

  it('LoadCurriculumUseCase loads and parses public Git repository input', async () => {
    const fetchFromGit = vi.fn().mockResolvedValue({
      content: SAMPLE_JSON,
      format: 'json' as const,
      sourceLabel: 'EduardoDeLima/portfolio@development:public/cv-data.json',
    });

    const repo: CurriculumRepositoryPort = {
      fetchDefault: vi.fn(),
      fetchFromGit,
    };

    const useCase = new LoadCurriculumUseCase(repo, parser);
    const result = await useCase.executeFromGitInput(
      'https://github.com/EduardoDeLima/portfolio/blob/development/public/cv-data.json',
    );

    expect(fetchFromGit).toHaveBeenCalledTimes(1);
    expect(result.curriculum.experiences).toHaveLength(2);
    expect(result.sourceLabel).toContain('development');
  });

  it('TranslateCurriculumUseCase uses cache first and only sends uncached texts to translation port', async () => {
    const cv = parser.parse(SAMPLE_JSON, 'json');
    const cache = new Map<string, string>([
      ['es::Data Engineer', 'Ingeniero de Datos'],
    ]);

    const storage: PreferencesStoragePort = {
      loadPreferences: () => null,
      savePreferences: () => {},
      loadCachedTranslation: (locale, text) => cache.get(`${locale}::${text}`) ?? null,
      saveCachedTranslation: (locale, text, val) => {
        cache.set(`${locale}::${text}`, val);
      },
    };

    const translateBatch = vi.fn().mockImplementation(async (tasks) => {
      const out: Record<string, string> = {};
      for (const task of tasks) {
        out[task.key] = `[ES] ${task.sourceText}`;
      }
      return out;
    });

    const translationService: TranslationServicePort = { translateBatch };
    const useCase = new TranslateCurriculumUseCase(translationService, storage);

    const result = await useCase.execute(cv, 'es');
    expect(result.cacheHitCount).toBe(1);
    expect(result.translatedCount).toBeGreaterThan(0);
    expect(result.curriculum.experiences[0].role.resolve('es')).toBe('Ingeniero de Datos');
    expect(result.curriculum.experiences[1].role.resolve('es')).toBe('[ES] Security Analyst');
  });

  it('ExportCurriculumPdfUseCase sends only filtered entries to PdfExporterPort', () => {
    const cv = parser.parse(SAMPLE_JSON, 'json');
    const captured: PdfExportRequest[] = [];
    const exporter: PdfExporterPort = {
      export: (req) => captured.push(req),
    };

    const exportUseCase = new ExportCurriculumPdfUseCase(exporter);
    const spec = SelectionSpec.createDefault().toggleArea('data-engineering');

    exportUseCase.execute({
      curriculum: cv,
      selection: spec,
      locale: 'en',
      template: 'ats-minimal',
      sectionLabels: { experience: 'Experience' },
    });

    expect(captured).toHaveLength(1);
    expect(captured[0].curriculum.experiences.map((e) => e.id)).toEqual(['exp-1']);
    expect(captured[0].activeAreaNames).toEqual(['Data Engineering']);
  });

  it('SerializeCurriculumUseCase exports canonical YAML and JSON', () => {
    const cv = parser.parse(SAMPLE_JSON, 'json');
    const serializeUseCase = new SerializeCurriculumUseCase(parser);
    expect(serializeUseCase.execute(cv, 'json')).toContain('"Data Engineer"');
    expect(serializeUseCase.execute(cv, 'yaml')).toContain('Data Engineer');
  });
});

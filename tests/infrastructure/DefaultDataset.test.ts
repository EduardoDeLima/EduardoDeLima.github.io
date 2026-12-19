import { describe, expect, it } from 'vitest';
import rawDataset from '../../public/cv-data.json';
import { CompositeCurriculumParser } from '../../src/infrastructure/parsers/CompositeCurriculumParser';
import { CurriculumFilterService } from '../../src/domain/services/CurriculumFilterService';
import { SelectionSpec } from '../../src/domain/value-objects/SelectionSpec';

describe('Canonical public/cv-data.json Dataset', () => {
  it('validates cleanly against the strict domain schema and supports area-specific projections', () => {
    const parser = new CompositeCurriculumParser();
    const curriculum = parser.parse(JSON.stringify(rawDataset), 'json');

    expect(curriculum.profile.fullName).toBe('Carlos Eduardo de Lima Joaquim');
    expect(curriculum.workAreas.length).toBeGreaterThanOrEqual(6);
    expect(curriculum.experiences.length).toBeGreaterThanOrEqual(8);
    expect(curriculum.education.length).toBeGreaterThanOrEqual(5);
    expect(curriculum.publications.length).toBeGreaterThanOrEqual(6);

    const dataEngSpec = SelectionSpec.createDefault().toggleArea('data-engineering');
    const dataEngProjection = CurriculumFilterService.project(curriculum, dataEngSpec);
    expect(dataEngProjection.filtered.experiences.length).toBeGreaterThan(0);
    expect(dataEngProjection.filtered.experiences.length).toBeLessThan(curriculum.experiences.length);

    const secSpec = SelectionSpec.createDefault().toggleArea('cybersecurity-networks');
    const secProjection = CurriculumFilterService.project(curriculum, secSpec);
    expect(secProjection.filtered.experiences.some((e) => e.id === 'exp-cdciber-csirt')).toBe(true);
    expect(secProjection.filtered.experiences.some((e) => e.id === 'exp-md-data-engineer')).toBe(
      false,
    );
  });
});

import { describe, expect, it } from 'vitest';
import rawDataset from '../../public/cv-data.json';
import { CurriculumFilterService } from '../../src/domain/services/CurriculumFilterService';
import { ResumeLengthEstimator } from '../../src/domain/services/ResumeLengthEstimator';
import { SelectionSpec } from '../../src/domain/value-objects/SelectionSpec';
import { CompositeCurriculumParser } from '../../src/infrastructure/parsers/CompositeCurriculumParser';

describe('ResumeLengthEstimator Domain Service', () => {
  const parser = new CompositeCurriculumParser();
  const fullCurriculum = parser.parse(JSON.stringify(rawDataset), 'json');

  it('flags the full uncurated curriculum as exceeding the 1–2 page US resume target', () => {
    const spec = SelectionSpec.createDefault();
    const projection = CurriculumFilterService.project(fullCurriculum, spec);
    const estimate = ResumeLengthEstimator.estimateUsLetter(projection.filtered, 'en', spec);

    expect(estimate.estimatedPages).toBeGreaterThan(2);
    expect(estimate.exceedsUsTarget).toBe(true);
    expect(estimate.recommendedMaxPages).toBe(2);
  });

  it('confirms a focused, trimmed curriculum fits within the 1–2 page US resume target', () => {
    let spec = SelectionSpec.createDefault()
      .toggleArea('cybersecurity-networks')
      .toggleSection('certifications')
      .toggleSection('publications')
      .toggleSection('testScores');

    const projection = CurriculumFilterService.project(fullCurriculum, spec);
    const estimate = ResumeLengthEstimator.estimateUsLetter(projection.filtered, 'en', spec);

    expect(estimate.estimatedPages).toBeLessThanOrEqual(2);
    expect(estimate.exceedsUsTarget).toBe(false);
  });
});

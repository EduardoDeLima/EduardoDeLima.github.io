import type { Curriculum } from '../entities/Curriculum';
import type { LocaleCode } from '../value-objects/LocaleCode';
import type { SelectionSpec } from '../value-objects/SelectionSpec';

export interface ResumeLengthEstimate {
  readonly estimatedPages: number;
  readonly recommendedMaxPages: number;
  readonly exceedsUsTarget: boolean;
}

const US_LETTER_PRINTABLE_HEIGHT_MM = 253; // 279.4mm height - 26.4mm top/bottom margins
const CHARS_PER_LINE = 96;
const BODY_LINE_MM = 3.9;

function estimateWrappedLines(text: string): number {
  return Math.max(1, Math.ceil(text.length / CHARS_PER_LINE));
}

export class ResumeLengthEstimator {
  public static readonly US_RECOMMENDED_MAX_PAGES = 2;

  public static estimateUsLetter(
    filteredCurriculum: Curriculum,
    locale: LocaleCode,
    selection: SelectionSpec,
  ): ResumeLengthEstimate {
    let totalHeightMm = 26; // Centered header + contact bar + rule

    if (
      selection.isSectionVisible('summary') &&
      filteredCurriculum.profile.summaryParagraphs.length > 0
    ) {
      totalHeightMm += 9;
      for (const paragraph of filteredCurriculum.profile.summaryParagraphs) {
        totalHeightMm += estimateWrappedLines(paragraph.resolve(locale)) * BODY_LINE_MM + 1.5;
      }
    }

    if (filteredCurriculum.experiences.length > 0) {
      totalHeightMm += 9;
      for (const exp of filteredCurriculum.experiences) {
        totalHeightMm += 9.5;
        totalHeightMm += estimateWrappedLines(exp.description.resolve(locale)) * BODY_LINE_MM;
        for (const hl of exp.highlights) {
          totalHeightMm += estimateWrappedLines(hl.resolve(locale)) * BODY_LINE_MM;
        }
        totalHeightMm += 2.2;
      }
    }

    if (filteredCurriculum.education.length > 0) {
      totalHeightMm += 9;
      for (const edu of filteredCurriculum.education) {
        totalHeightMm += 8.5;
        if (edu.thesis) {
          totalHeightMm += estimateWrappedLines(edu.thesis.resolve(locale)) * BODY_LINE_MM;
        }
        totalHeightMm += 1.5;
      }
    }

    if (filteredCurriculum.skillGroups.length > 0) {
      totalHeightMm += 9;
      for (const group of filteredCurriculum.skillGroups) {
        const line = `${group.name.resolve(locale)}: ${group.items.join(', ')}`;
        totalHeightMm += estimateWrappedLines(line) * BODY_LINE_MM + 0.8;
      }
    }

    if (filteredCurriculum.projects.length > 0) {
      totalHeightMm += 9;
      for (const proj of filteredCurriculum.projects) {
        totalHeightMm += 5.5;
        totalHeightMm += estimateWrappedLines(proj.description.resolve(locale)) * BODY_LINE_MM;
        if (proj.technologies.length > 0) {
          totalHeightMm += 3.8;
        }
        totalHeightMm += 1.8;
      }
    }

    if (filteredCurriculum.certifications.length > 0) {
      totalHeightMm += 9;
      for (const cert of filteredCurriculum.certifications) {
        const text = `${cert.title.resolve(locale)} — ${cert.issuer} (${cert.issuedDate})`;
        totalHeightMm += estimateWrappedLines(text) * 3.8;
      }
    }

    if (filteredCurriculum.publications.length > 0) {
      totalHeightMm += 9;
      for (const pub of filteredCurriculum.publications) {
        totalHeightMm +=
          (estimateWrappedLines(pub.title.resolve(locale)) + 1) * BODY_LINE_MM + 1.4;
      }
    }

    if (filteredCurriculum.languages.length > 0 || filteredCurriculum.testScores.length > 0) {
      totalHeightMm += 9;
      if (filteredCurriculum.languages.length > 0) {
        totalHeightMm += 4.5;
      }
      totalHeightMm += filteredCurriculum.testScores.length * 4.2;
    }

    const estimatedPages = Math.max(1, Math.ceil(totalHeightMm / US_LETTER_PRINTABLE_HEIGHT_MM));
    return {
      estimatedPages,
      recommendedMaxPages: ResumeLengthEstimator.US_RECOMMENDED_MAX_PAGES,
      exceedsUsTarget: estimatedPages > ResumeLengthEstimator.US_RECOMMENDED_MAX_PAGES,
    };
  }
}

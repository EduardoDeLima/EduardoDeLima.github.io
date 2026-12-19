import type { Curriculum } from '../entities/Curriculum';
import type { LocaleCode } from '../value-objects/LocaleCode';
import type { LocalizedText } from '../value-objects/LocalizedText';

export interface TranslationTask {
  readonly key: string;
  readonly sourceText: string;
}

export class TranslationMergeService {
  public static collectMissingTasks(curriculum: Curriculum, targetLocale: LocaleCode): TranslationTask[] {
    if (targetLocale === 'en') {
      return [];
    }

    const tasks: TranslationTask[] = [];
    const visit = (key: string, field?: LocalizedText): void => {
      if (!field) return;
      if (!field.hasTranslation(targetLocale)) {
        tasks.push({ key, sourceText: field.canonical });
      }
    };

    visit('profile.headline', curriculum.profile.headline);
    visit('profile.contact.location', curriculum.profile.contact.location);
    curriculum.profile.summaryParagraphs.forEach((p, idx) =>
      visit(`profile.summary.${idx}`, p),
    );

    curriculum.workAreas.forEach((area) => {
      visit(`workArea.${area.id}.name`, area.name);
      visit(`workArea.${area.id}.summary`, area.summary);
    });

    curriculum.experiences.forEach((exp) => {
      visit(`exp.${exp.id}.role`, exp.role);
      visit(`exp.${exp.id}.org`, exp.organization);
      visit(`exp.${exp.id}.loc`, exp.location);
      visit(`exp.${exp.id}.desc`, exp.description);
      exp.highlights.forEach((hl, idx) => visit(`exp.${exp.id}.hl.${idx}`, hl));
    });

    curriculum.education.forEach((edu) => {
      visit(`edu.${edu.id}.degree`, edu.degree);
      visit(`edu.${edu.id}.inst`, edu.institution);
      visit(`edu.${edu.id}.thesis`, edu.thesis);
    });

    curriculum.skillGroups.forEach((group) => {
      visit(`skill.${group.id}.name`, group.name);
    });

    curriculum.certifications.forEach((cert) => {
      visit(`cert.${cert.id}.title`, cert.title);
    });

    curriculum.projects.forEach((proj) => {
      visit(`proj.${proj.id}.title`, proj.title);
      visit(`proj.${proj.id}.role`, proj.role);
      visit(`proj.${proj.id}.desc`, proj.description);
    });

    curriculum.publications.forEach((pub) => {
      visit(`pub.${pub.id}.kind`, pub.kind);
      visit(`pub.${pub.id}.title`, pub.title);
      visit(`pub.${pub.id}.venue`, pub.venue);
    });

    curriculum.languages.forEach((lang) => {
      visit(`lang.${lang.id}.name`, lang.name);
      visit(`lang.${lang.id}.level`, lang.level);
    });

    curriculum.testScores.forEach((score) => {
      visit(`score.${score.id}.title`, score.title);
      visit(`score.${score.id}.issuer`, score.issuer);
      visit(`score.${score.id}.score`, score.score);
    });

    return tasks;
  }

  public static applyTranslations(
    curriculum: Curriculum,
    targetLocale: LocaleCode,
    translatedByKey: Readonly<Record<string, string>>,
  ): Curriculum {
    if (targetLocale === 'en' || Object.keys(translatedByKey).length === 0) {
      return curriculum;
    }

    const patch = (key: string, field: LocalizedText): LocalizedText => {
      const candidate = translatedByKey[key];
      return candidate ? field.withTranslation(targetLocale, candidate) : field;
    };

    const patchOptional = (
      key: string,
      field: LocalizedText | undefined,
    ): LocalizedText | undefined => {
      if (!field) return undefined;
      return patch(key, field);
    };

    return curriculum.withUpdates({
      profile: {
        ...curriculum.profile,
        headline: patch('profile.headline', curriculum.profile.headline),
        summaryParagraphs: curriculum.profile.summaryParagraphs.map((p, idx) =>
          patch(`profile.summary.${idx}`, p),
        ),
        contact: {
          ...curriculum.profile.contact,
          location: patch('profile.contact.location', curriculum.profile.contact.location),
        },
      },
      workAreas: curriculum.workAreas.map((area) => ({
        ...area,
        name: patch(`workArea.${area.id}.name`, area.name),
        summary: patch(`workArea.${area.id}.summary`, area.summary),
      })),
      experiences: curriculum.experiences.map((exp) => ({
        ...exp,
        role: patch(`exp.${exp.id}.role`, exp.role),
        organization: patch(`exp.${exp.id}.org`, exp.organization),
        location: patch(`exp.${exp.id}.loc`, exp.location),
        description: patch(`exp.${exp.id}.desc`, exp.description),
        highlights: exp.highlights.map((hl, idx) => patch(`exp.${exp.id}.hl.${idx}`, hl)),
      })),
      education: curriculum.education.map((edu) => ({
        ...edu,
        degree: patch(`edu.${edu.id}.degree`, edu.degree),
        institution: patch(`edu.${edu.id}.inst`, edu.institution),
        thesis: patchOptional(`edu.${edu.id}.thesis`, edu.thesis),
      })),
      skillGroups: curriculum.skillGroups.map((group) => ({
        ...group,
        name: patch(`skill.${group.id}.name`, group.name),
      })),
      certifications: curriculum.certifications.map((cert) => ({
        ...cert,
        title: patch(`cert.${cert.id}.title`, cert.title),
      })),
      projects: curriculum.projects.map((proj) => ({
        ...proj,
        title: patch(`proj.${proj.id}.title`, proj.title),
        role: patch(`proj.${proj.id}.role`, proj.role),
        description: patch(`proj.${proj.id}.desc`, proj.description),
      })),
      publications: curriculum.publications.map((pub) => ({
        ...pub,
        kind: patch(`pub.${pub.id}.kind`, pub.kind),
        title: patch(`pub.${pub.id}.title`, pub.title),
        venue: patch(`pub.${pub.id}.venue`, pub.venue),
      })),
      languages: curriculum.languages.map((lang) => ({
        ...lang,
        name: patch(`lang.${lang.id}.name`, lang.name),
        level: patch(`lang.${lang.id}.level`, lang.level),
      })),
      testScores: curriculum.testScores.map((score) => ({
        ...score,
        title: patch(`score.${score.id}.title`, score.title),
        issuer: patch(`score.${score.id}.issuer`, score.issuer),
        score: patch(`score.${score.id}.score`, score.score),
      })),
    });
  }
}

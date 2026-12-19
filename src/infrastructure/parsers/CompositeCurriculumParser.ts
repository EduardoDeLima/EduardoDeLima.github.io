import { dump as dumpYaml, load as loadYaml } from 'js-yaml';
import { z } from 'zod';
import { Curriculum } from '../../domain/entities/Curriculum';
import { DateRange } from '../../domain/value-objects/DateRange';
import type { DataFormat } from '../../domain/value-objects/GitSourceRef';
import { LocalizedText, type LocalizedTextInput } from '../../domain/value-objects/LocalizedText';
import type { CurriculumParserPort } from '../../application/ports/Ports';

const LocalizedTextSchema = z.union([
  z.string().min(1),
  z.object({
    en: z.string().min(1),
    'pt-BR': z.string().optional(),
    es: z.string().optional(),
    fr: z.string().optional(),
  }),
]);

const DateRangeSchema = z.object({
  start: z.string().min(4),
  end: z.string().nullable().optional(),
});

const WorkAreaSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  summary: LocalizedTextSchema,
});

const ExperienceSchema = z.object({
  id: z.string().min(1),
  role: LocalizedTextSchema,
  organization: LocalizedTextSchema,
  location: LocalizedTextSchema,
  period: DateRangeSchema,
  description: LocalizedTextSchema,
  highlights: z.array(LocalizedTextSchema).default([]),
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const EducationSchema = z.object({
  id: z.string().min(1),
  degree: LocalizedTextSchema,
  institution: LocalizedTextSchema,
  period: DateRangeSchema,
  thesis: LocalizedTextSchema.optional(),
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const SkillGroupSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  items: z.array(z.string().min(1)).min(1),
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const CertificationSchema = z.object({
  id: z.string().min(1),
  title: LocalizedTextSchema,
  issuer: z.string().min(1),
  issuedDate: z.string().min(4),
  credentialId: z.string().optional(),
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const SafeHttpUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === 'https:' || protocol === 'http:';
    } catch {
      return false;
    }
  }, 'URL must use https:// or http://.');

const ProjectSchema = z.object({
  id: z.string().min(1),
  title: LocalizedTextSchema,
  role: LocalizedTextSchema,
  description: LocalizedTextSchema,
  technologies: z.array(z.string().min(1)).default([]),
  url: SafeHttpUrlSchema.optional(),
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const PublicationSchema = z.object({
  id: z.string().min(1),
  kind: LocalizedTextSchema,
  title: LocalizedTextSchema,
  authors: z.string().min(1),
  venue: LocalizedTextSchema,
  year: z.number().int().min(1950).max(2100),
  url: SafeHttpUrlSchema.optional(),
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const LanguageSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  level: LocalizedTextSchema,
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const TestScoreSchema = z.object({
  id: z.string().min(1),
  title: LocalizedTextSchema,
  issuer: LocalizedTextSchema,
  score: LocalizedTextSchema,
  date: z.string().min(4),
  workAreaIds: z.array(z.string().min(1)).min(1),
});

const CurriculumDocumentSchema = z.object({
  schemaVersion: z.string().min(1).default('1.0.0'),
  updatedAt: z.string().min(4),
  profile: z.object({
    fullName: z.string().min(1),
    shortBrand: z.string().min(1),
    headline: LocalizedTextSchema,
    summaryParagraphs: z.array(LocalizedTextSchema).min(1),
    contact: z.object({
      email: z.string().email().optional(),
      phone: z.string().optional(),
      location: LocalizedTextSchema,
      linkedin: SafeHttpUrlSchema.optional(),
      github: SafeHttpUrlSchema.optional(),
      scholar: SafeHttpUrlSchema.optional(),
      lattes: SafeHttpUrlSchema.optional(),
    }),
  }),
  workAreas: z.array(WorkAreaSchema).min(1),
  experiences: z.array(ExperienceSchema).default([]),
  education: z.array(EducationSchema).default([]),
  skillGroups: z.array(SkillGroupSchema).default([]),
  certifications: z.array(CertificationSchema).default([]),
  projects: z.array(ProjectSchema).default([]),
  publications: z.array(PublicationSchema).default([]),
  languages: z.array(LanguageSchema).default([]),
  testScores: z.array(TestScoreSchema).default([]),
});

function toLocalized(input: z.infer<typeof LocalizedTextSchema>): LocalizedText {
  return LocalizedText.create(input as LocalizedTextInput | string);
}

function serializeLocalized(field: LocalizedText): LocalizedTextInput {
  return field.toRecord();
}

export class CompositeCurriculumParser implements CurriculumParserPort {
  public parse(raw: string, format: DataFormat): Curriculum {
    let decoded: unknown;
    try {
      decoded = format === 'yaml' ? loadYaml(raw) : JSON.parse(raw);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Syntax error';
      throw new Error(`Unable to parse ${format.toUpperCase()} curriculum data: ${reason}`);
    }

    const result = CurriculumDocumentSchema.safeParse(decoded);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const path = firstIssue?.path.join('.') || 'root';
      throw new Error(
        `Invalid curriculum schema at "${path}": ${firstIssue?.message ?? 'Validation failed'}.`,
      );
    }

    const doc = result.data;
    return Curriculum.create({
      schemaVersion: doc.schemaVersion,
      updatedAt: doc.updatedAt,
      profile: {
        fullName: doc.profile.fullName,
        shortBrand: doc.profile.shortBrand,
        headline: toLocalized(doc.profile.headline),
        summaryParagraphs: doc.profile.summaryParagraphs.map(toLocalized),
        contact: {
          email: doc.profile.contact.email,
          phone: doc.profile.contact.phone,
          location: toLocalized(doc.profile.contact.location),
          linkedin: doc.profile.contact.linkedin,
          github: doc.profile.contact.github,
          scholar: doc.profile.contact.scholar,
          lattes: doc.profile.contact.lattes,
        },
      },
      workAreas: doc.workAreas.map((area) => ({
        id: area.id,
        name: toLocalized(area.name),
        summary: toLocalized(area.summary),
      })),
      experiences: doc.experiences.map((exp) => ({
        id: exp.id,
        role: toLocalized(exp.role),
        organization: toLocalized(exp.organization),
        location: toLocalized(exp.location),
        period: DateRange.create(exp.period.start, exp.period.end ?? null),
        description: toLocalized(exp.description),
        highlights: exp.highlights.map(toLocalized),
        workAreaIds: exp.workAreaIds,
      })),
      education: doc.education.map((edu) => ({
        id: edu.id,
        degree: toLocalized(edu.degree),
        institution: toLocalized(edu.institution),
        period: DateRange.create(edu.period.start, edu.period.end ?? null),
        thesis: edu.thesis ? toLocalized(edu.thesis) : undefined,
        workAreaIds: edu.workAreaIds,
      })),
      skillGroups: doc.skillGroups.map((group) => ({
        id: group.id,
        name: toLocalized(group.name),
        items: group.items,
        workAreaIds: group.workAreaIds,
      })),
      certifications: doc.certifications.map((cert) => ({
        id: cert.id,
        title: toLocalized(cert.title),
        issuer: cert.issuer,
        issuedDate: cert.issuedDate,
        credentialId: cert.credentialId,
        workAreaIds: cert.workAreaIds,
      })),
      projects: doc.projects.map((proj) => ({
        id: proj.id,
        title: toLocalized(proj.title),
        role: toLocalized(proj.role),
        description: toLocalized(proj.description),
        technologies: proj.technologies,
        url: proj.url,
        workAreaIds: proj.workAreaIds,
      })),
      publications: doc.publications.map((pub) => ({
        id: pub.id,
        kind: toLocalized(pub.kind),
        title: toLocalized(pub.title),
        authors: pub.authors,
        venue: toLocalized(pub.venue),
        year: pub.year,
        url: pub.url,
        workAreaIds: pub.workAreaIds,
      })),
      languages: doc.languages.map((lang) => ({
        id: lang.id,
        name: toLocalized(lang.name),
        level: toLocalized(lang.level),
        workAreaIds: lang.workAreaIds,
      })),
      testScores: doc.testScores.map((score) => ({
        id: score.id,
        title: toLocalized(score.title),
        issuer: toLocalized(score.issuer),
        score: toLocalized(score.score),
        date: score.date,
        workAreaIds: score.workAreaIds,
      })),
    });
  }

  public serialize(curriculum: Curriculum, format: DataFormat): string {
    const plainObject = {
      schemaVersion: curriculum.schemaVersion,
      updatedAt: curriculum.updatedAt,
      profile: {
        fullName: curriculum.profile.fullName,
        shortBrand: curriculum.profile.shortBrand,
        headline: serializeLocalized(curriculum.profile.headline),
        summaryParagraphs: curriculum.profile.summaryParagraphs.map(serializeLocalized),
        contact: {
          ...(curriculum.profile.contact.email ? { email: curriculum.profile.contact.email } : {}),
          ...(curriculum.profile.contact.phone ? { phone: curriculum.profile.contact.phone } : {}),
          location: serializeLocalized(curriculum.profile.contact.location),
          ...(curriculum.profile.contact.linkedin
            ? { linkedin: curriculum.profile.contact.linkedin }
            : {}),
          ...(curriculum.profile.contact.github
            ? { github: curriculum.profile.contact.github }
            : {}),
          ...(curriculum.profile.contact.scholar
            ? { scholar: curriculum.profile.contact.scholar }
            : {}),
          ...(curriculum.profile.contact.lattes
            ? { lattes: curriculum.profile.contact.lattes }
            : {}),
        },
      },
      workAreas: curriculum.workAreas.map((area) => ({
        id: area.id,
        name: serializeLocalized(area.name),
        summary: serializeLocalized(area.summary),
      })),
      experiences: curriculum.experiences.map((exp) => ({
        id: exp.id,
        role: serializeLocalized(exp.role),
        organization: serializeLocalized(exp.organization),
        location: serializeLocalized(exp.location),
        period: { start: exp.period.start, end: exp.period.end },
        description: serializeLocalized(exp.description),
        highlights: exp.highlights.map(serializeLocalized),
        workAreaIds: [...exp.workAreaIds],
      })),
      education: curriculum.education.map((edu) => ({
        id: edu.id,
        degree: serializeLocalized(edu.degree),
        institution: serializeLocalized(edu.institution),
        period: { start: edu.period.start, end: edu.period.end },
        ...(edu.thesis ? { thesis: serializeLocalized(edu.thesis) } : {}),
        workAreaIds: [...edu.workAreaIds],
      })),
      skillGroups: curriculum.skillGroups.map((group) => ({
        id: group.id,
        name: serializeLocalized(group.name),
        items: [...group.items],
        workAreaIds: [...group.workAreaIds],
      })),
      certifications: curriculum.certifications.map((cert) => ({
        id: cert.id,
        title: serializeLocalized(cert.title),
        issuer: cert.issuer,
        issuedDate: cert.issuedDate,
        ...(cert.credentialId ? { credentialId: cert.credentialId } : {}),
        workAreaIds: [...cert.workAreaIds],
      })),
      projects: curriculum.projects.map((proj) => ({
        id: proj.id,
        title: serializeLocalized(proj.title),
        role: serializeLocalized(proj.role),
        description: serializeLocalized(proj.description),
        technologies: [...proj.technologies],
        ...(proj.url ? { url: proj.url } : {}),
        workAreaIds: [...proj.workAreaIds],
      })),
      publications: curriculum.publications.map((pub) => ({
        id: pub.id,
        kind: serializeLocalized(pub.kind),
        title: serializeLocalized(pub.title),
        authors: pub.authors,
        venue: serializeLocalized(pub.venue),
        year: pub.year,
        ...(pub.url ? { url: pub.url } : {}),
        workAreaIds: [...pub.workAreaIds],
      })),
      languages: curriculum.languages.map((lang) => ({
        id: lang.id,
        name: serializeLocalized(lang.name),
        level: serializeLocalized(lang.level),
        workAreaIds: [...lang.workAreaIds],
      })),
      testScores: curriculum.testScores.map((score) => ({
        id: score.id,
        title: serializeLocalized(score.title),
        issuer: serializeLocalized(score.issuer),
        score: serializeLocalized(score.score),
        date: score.date,
        workAreaIds: [...score.workAreaIds],
      })),
    };

    if (format === 'yaml') {
      return dumpYaml(plainObject, { lineWidth: 100, noRefs: true });
    }
    return JSON.stringify(plainObject, null, 2);
  }
}

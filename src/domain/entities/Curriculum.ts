import type { DateRange } from '../value-objects/DateRange';
import type { LocalizedText } from '../value-objects/LocalizedText';

export interface WorkArea {
  readonly id: string;
  readonly name: LocalizedText;
  readonly summary: LocalizedText;
}

export interface ContactLinks {
  readonly email?: string;
  readonly phone?: string;
  readonly location: LocalizedText;
  readonly linkedin?: string;
  readonly github?: string;
  readonly scholar?: string;
  readonly lattes?: string;
}

export interface OwnerProfile {
  readonly fullName: string;
  readonly shortBrand: string;
  readonly headline: LocalizedText;
  readonly summaryParagraphs: readonly LocalizedText[];
  readonly contact: ContactLinks;
}

export interface ExperienceEntry {
  readonly id: string;
  readonly role: LocalizedText;
  readonly organization: LocalizedText;
  readonly location: LocalizedText;
  readonly period: DateRange;
  readonly description: LocalizedText;
  readonly highlights: readonly LocalizedText[];
  readonly workAreaIds: readonly string[];
}

export interface EducationEntry {
  readonly id: string;
  readonly degree: LocalizedText;
  readonly institution: LocalizedText;
  readonly period: DateRange;
  readonly thesis?: LocalizedText;
  readonly workAreaIds: readonly string[];
}

export interface SkillGroup {
  readonly id: string;
  readonly name: LocalizedText;
  readonly items: readonly string[];
  readonly workAreaIds: readonly string[];
}

export interface CertificationEntry {
  readonly id: string;
  readonly title: LocalizedText;
  readonly issuer: string;
  readonly issuedDate: string;
  readonly credentialId?: string;
  readonly workAreaIds: readonly string[];
}

export interface ProjectEntry {
  readonly id: string;
  readonly title: LocalizedText;
  readonly role: LocalizedText;
  readonly description: LocalizedText;
  readonly technologies: readonly string[];
  readonly url?: string;
  readonly workAreaIds: readonly string[];
}

export interface PublicationEntry {
  readonly id: string;
  readonly kind: LocalizedText;
  readonly title: LocalizedText;
  readonly authors: string;
  readonly venue: LocalizedText;
  readonly year: number;
  readonly url?: string;
  readonly workAreaIds: readonly string[];
}

export interface LanguageProficiency {
  readonly id: string;
  readonly name: LocalizedText;
  readonly level: LocalizedText;
  readonly workAreaIds: readonly string[];
}

export interface TestScoreEntry {
  readonly id: string;
  readonly title: LocalizedText;
  readonly issuer: LocalizedText;
  readonly score: LocalizedText;
  readonly date: string;
  readonly workAreaIds: readonly string[];
}

export interface CurriculumProps {
  readonly schemaVersion: string;
  readonly updatedAt: string;
  readonly profile: OwnerProfile;
  readonly workAreas: readonly WorkArea[];
  readonly experiences: readonly ExperienceEntry[];
  readonly education: readonly EducationEntry[];
  readonly skillGroups: readonly SkillGroup[];
  readonly certifications: readonly CertificationEntry[];
  readonly projects: readonly ProjectEntry[];
  readonly publications: readonly PublicationEntry[];
  readonly languages: readonly LanguageProficiency[];
  readonly testScores: readonly TestScoreEntry[];
}

export class Curriculum {
  public readonly schemaVersion: string;
  public readonly updatedAt: string;
  public readonly profile: OwnerProfile;
  public readonly workAreas: readonly WorkArea[];
  public readonly experiences: readonly ExperienceEntry[];
  public readonly education: readonly EducationEntry[];
  public readonly skillGroups: readonly SkillGroup[];
  public readonly certifications: readonly CertificationEntry[];
  public readonly projects: readonly ProjectEntry[];
  public readonly publications: readonly PublicationEntry[];
  public readonly languages: readonly LanguageProficiency[];
  public readonly testScores: readonly TestScoreEntry[];

  private constructor(props: CurriculumProps) {
    this.schemaVersion = props.schemaVersion;
    this.updatedAt = props.updatedAt;
    this.profile = props.profile;
    this.workAreas = Object.freeze([...props.workAreas]);
    this.experiences = Object.freeze([...props.experiences]);
    this.education = Object.freeze([...props.education]);
    this.skillGroups = Object.freeze([...props.skillGroups]);
    this.certifications = Object.freeze([...props.certifications]);
    this.projects = Object.freeze([...props.projects]);
    this.publications = Object.freeze([...props.publications]);
    this.languages = Object.freeze([...props.languages]);
    this.testScores = Object.freeze([...props.testScores]);
  }

  public static create(props: CurriculumProps): Curriculum {
    if (!props.profile.fullName.trim()) {
      throw new Error('Curriculum owner fullName cannot be empty.');
    }
    if (props.workAreas.length === 0) {
      throw new Error('Curriculum must define at least one grand work area.');
    }

    const validAreaIds = new Set(props.workAreas.map((area) => area.id));
    if (validAreaIds.size !== props.workAreas.length) {
      throw new Error('Curriculum work area IDs must be unique.');
    }

    return new Curriculum(props);
  }

  public get totalEntryCount(): number {
    return (
      this.experiences.length +
      this.education.length +
      this.skillGroups.length +
      this.certifications.length +
      this.projects.length +
      this.publications.length +
      this.languages.length +
      this.testScores.length
    );
  }

  public getWorkAreaById(areaId: string): WorkArea | undefined {
    return this.workAreas.find((area) => area.id === areaId);
  }

  public withUpdates(partial: Partial<CurriculumProps>): Curriculum {
    return Curriculum.create({
      schemaVersion: partial.schemaVersion ?? this.schemaVersion,
      updatedAt: partial.updatedAt ?? this.updatedAt,
      profile: partial.profile ?? this.profile,
      workAreas: partial.workAreas ?? this.workAreas,
      experiences: partial.experiences ?? this.experiences,
      education: partial.education ?? this.education,
      skillGroups: partial.skillGroups ?? this.skillGroups,
      certifications: partial.certifications ?? this.certifications,
      projects: partial.projects ?? this.projects,
      publications: partial.publications ?? this.publications,
      languages: partial.languages ?? this.languages,
      testScores: partial.testScores ?? this.testScores,
    });
  }
}

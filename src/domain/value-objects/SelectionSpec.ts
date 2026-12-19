export type SectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'projects'
  | 'publications'
  | 'languages'
  | 'testScores';

export type ContactFieldKey =
  | 'email'
  | 'phone'
  | 'location'
  | 'linkedin'
  | 'github'
  | 'scholar'
  | 'lattes';

export interface SelectionSpecSnapshot {
  readonly activeAreaIds: readonly string[];
  readonly manualIncludes: readonly string[];
  readonly manualExcludes: readonly string[];
  readonly hiddenSections: readonly SectionKey[];
  readonly contactVisibility: Readonly<Record<ContactFieldKey, boolean>>;
}

export const DEFAULT_CONTACT_VISIBILITY: Readonly<Record<ContactFieldKey, boolean>> = Object.freeze({
  email: true,
  phone: false,
  location: true,
  linkedin: true,
  github: true,
  scholar: true,
  lattes: true,
});

export class SelectionSpec {
  private readonly activeAreas: ReadonlySet<string>;
  private readonly includes: ReadonlySet<string>;
  private readonly excludes: ReadonlySet<string>;
  private readonly hidden: ReadonlySet<SectionKey>;
  public readonly contactVisibility: Readonly<Record<ContactFieldKey, boolean>>;

  private constructor(
    activeAreas: Iterable<string>,
    includes: Iterable<string>,
    excludes: Iterable<string>,
    hidden: Iterable<SectionKey>,
    contactVisibility: Record<ContactFieldKey, boolean>,
  ) {
    this.activeAreas = new Set(activeAreas);
    this.includes = new Set(includes);
    this.excludes = new Set(excludes);
    this.hidden = new Set(hidden);
    this.contactVisibility = Object.freeze({ ...contactVisibility });
  }

  public static createDefault(): SelectionSpec {
    return new SelectionSpec([], [], [], [], { ...DEFAULT_CONTACT_VISIBILITY });
  }

  public static fromSnapshot(snapshot: Partial<SelectionSpecSnapshot>): SelectionSpec {
    return new SelectionSpec(
      snapshot.activeAreaIds ?? [],
      snapshot.manualIncludes ?? [],
      snapshot.manualExcludes ?? [],
      snapshot.hiddenSections ?? [],
      {
        ...DEFAULT_CONTACT_VISIBILITY,
        ...(snapshot.contactVisibility ?? {}),
      },
    );
  }

  public get activeAreaIds(): readonly string[] {
    return [...this.activeAreas];
  }

  public get hasAreaFilter(): boolean {
    return this.activeAreas.size > 0;
  }

  public isAreaActive(areaId: string): boolean {
    return this.activeAreas.has(areaId);
  }

  public isSectionVisible(section: SectionKey): boolean {
    return !this.hidden.has(section);
  }

  public matchesActiveAreas(entryAreaIds: readonly string[]): boolean {
    if (this.activeAreas.size === 0) {
      return true;
    }
    return entryAreaIds.some((areaId) => this.activeAreas.has(areaId));
  }

  public isEntryIncluded(entryId: string, entryAreaIds: readonly string[]): boolean {
    if (this.excludes.has(entryId)) {
      return false;
    }
    if (this.includes.has(entryId)) {
      return true;
    }
    return this.matchesActiveAreas(entryAreaIds);
  }

  public hasManualOverride(entryId: string): boolean {
    return this.includes.has(entryId) || this.excludes.has(entryId);
  }

  public get manualOverrideCount(): number {
    return this.includes.size + this.excludes.size;
  }

  public toggleArea(areaId: string): SelectionSpec {
    const next = new Set(this.activeAreas);
    if (next.has(areaId)) {
      next.delete(areaId);
    } else {
      next.add(areaId);
    }
    return new SelectionSpec(next, this.includes, this.excludes, this.hidden, {
      ...this.contactVisibility,
    });
  }

  public selectOnlyArea(areaId: string): SelectionSpec {
    return new SelectionSpec([areaId], [], [], this.hidden, {
      ...this.contactVisibility,
    });
  }

  public clearAreas(): SelectionSpec {
    return new SelectionSpec([], this.includes, this.excludes, this.hidden, {
      ...this.contactVisibility,
    });
  }

  public toggleEntry(entryId: string, entryAreaIds: readonly string[]): SelectionSpec {
    const currentlyIncluded = this.isEntryIncluded(entryId, entryAreaIds);
    const matchesByArea = this.matchesActiveAreas(entryAreaIds);
    const nextIncludes = new Set(this.includes);
    const nextExcludes = new Set(this.excludes);

    if (currentlyIncluded) {
      nextIncludes.delete(entryId);
      if (matchesByArea) {
        nextExcludes.add(entryId);
      }
    } else {
      nextExcludes.delete(entryId);
      if (!matchesByArea) {
        nextIncludes.add(entryId);
      }
    }

    return new SelectionSpec(this.activeAreas, nextIncludes, nextExcludes, this.hidden, {
      ...this.contactVisibility,
    });
  }

  public clearManualOverrides(): SelectionSpec {
    return new SelectionSpec(this.activeAreas, [], [], this.hidden, {
      ...this.contactVisibility,
    });
  }

  public toggleSection(section: SectionKey): SelectionSpec {
    const nextHidden = new Set(this.hidden);
    if (nextHidden.has(section)) {
      nextHidden.delete(section);
    } else {
      nextHidden.add(section);
    }
    return new SelectionSpec(this.activeAreas, this.includes, this.excludes, nextHidden, {
      ...this.contactVisibility,
    });
  }

  public toggleContactField(field: ContactFieldKey): SelectionSpec {
    return new SelectionSpec(this.activeAreas, this.includes, this.excludes, this.hidden, {
      ...this.contactVisibility,
      [field]: !this.contactVisibility[field],
    });
  }

  public toSnapshot(): SelectionSpecSnapshot {
    return {
      activeAreaIds: [...this.activeAreas],
      manualIncludes: [...this.includes],
      manualExcludes: [...this.excludes],
      hiddenSections: [...this.hidden],
      contactVisibility: { ...this.contactVisibility },
    };
  }
}

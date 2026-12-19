import type { LocaleCode } from './LocaleCode';

const MONTH_NAMES: Record<LocaleCode, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  'pt-BR': ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  fr: ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'],
};

const PRESENT_LABEL: Record<LocaleCode, string> = {
  en: 'Present',
  'pt-BR': 'Atual',
  es: 'Actualidad',
  fr: 'Présent',
};

const DATE_PATTERN = /^(\d{4})(?:-(\d{2}))?$/;

function parseDatePart(raw: string): { year: number; month?: number } {
  const match = DATE_PATTERN.exec(raw.trim());
  if (!match) {
    throw new Error(`Invalid date format "${raw}". Expected YYYY or YYYY-MM.`);
  }
  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : undefined;
  if (month !== undefined && (month < 1 || month > 12)) {
    throw new Error(`Invalid month in date "${raw}". Expected 01 through 12.`);
  }
  return { year, month };
}

function formatDatePart(raw: string, locale: LocaleCode): string {
  const { year, month } = parseDatePart(raw);
  if (month === undefined) {
    return String(year);
  }
  return `${MONTH_NAMES[locale][month - 1]} ${year}`;
}

function toSortableNumber(raw: string): number {
  const { year, month } = parseDatePart(raw);
  return year * 100 + (month ?? 0);
}

export class DateRange {
  public readonly start: string;
  public readonly end: string | null;

  private constructor(start: string, end: string | null) {
    this.start = start;
    this.end = end;
  }

  public static create(start: string, end?: string | null): DateRange {
    const normalizedStart = start.trim();
    const normalizedEnd = end ? end.trim() : null;

    const startRank = toSortableNumber(normalizedStart);
    if (normalizedEnd !== null) {
      const endRank = toSortableNumber(normalizedEnd);
      if (endRank < startRank) {
        throw new Error(`DateRange end "${normalizedEnd}" cannot precede start "${normalizedStart}".`);
      }
    }

    return new DateRange(normalizedStart, normalizedEnd);
  }

  public format(locale: LocaleCode): string {
    const startText = formatDatePart(this.start, locale);
    if (this.end === null) {
      return `${startText} – ${PRESENT_LABEL[locale]}`;
    }
    if (this.end === this.start) {
      return startText;
    }
    return `${startText} – ${formatDatePart(this.end, locale)}`;
  }

  public get sortKey(): number {
    return this.end === null ? 999999 : toSortableNumber(this.end);
  }
}

import type { LocaleCode } from './LocaleCode';

export type LocalizedTextInput = Partial<Record<LocaleCode, string>> & {
  en: string;
};

export class LocalizedText {
  private readonly translations: Readonly<Record<string, string>>;

  private constructor(translations: Record<string, string>) {
    this.translations = Object.freeze({ ...translations });
  }

  public static create(input: LocalizedTextInput | string): LocalizedText {
    if (typeof input === 'string') {
      const normalized = input.trim();
      if (!normalized) {
        throw new Error('LocalizedText requires non-empty canonical English text.');
      }
      return new LocalizedText({ en: normalized });
    }

    const english = input.en?.trim();
    if (!english) {
      throw new Error('LocalizedText requires non-empty canonical English text.');
    }

    const cleaned: Record<string, string> = { en: english };
    for (const [locale, value] of Object.entries(input)) {
      if (locale === 'en' || typeof value !== 'string') continue;
      const trimmed = value.trim();
      if (trimmed.length > 0) {
        cleaned[locale] = trimmed;
      }
    }

    return new LocalizedText(cleaned);
  }

  public get canonical(): string {
    return this.translations.en;
  }

  public resolve(locale: LocaleCode): string {
    return this.translations[locale] ?? this.translations.en;
  }

  public hasTranslation(locale: LocaleCode): boolean {
    if (locale === 'en') return true;
    return typeof this.translations[locale] === 'string' && this.translations[locale].length > 0;
  }

  public withTranslation(locale: LocaleCode, text: string): LocalizedText {
    const trimmed = text.trim();
    if (!trimmed) {
      return this;
    }
    if (locale === 'en') {
      return new LocalizedText({ ...this.translations, en: trimmed });
    }
    return new LocalizedText({ ...this.translations, [locale]: trimmed });
  }

  public toRecord(): LocalizedTextInput {
    return { ...this.translations } as LocalizedTextInput;
  }
}

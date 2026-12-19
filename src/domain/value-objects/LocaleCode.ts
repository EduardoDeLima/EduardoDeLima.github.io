export const SUPPORTED_LOCALES = ['en', 'pt-BR', 'es', 'fr'] as const;

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number];

export interface LocaleDescriptor {
  readonly code: LocaleCode;
  readonly shortLabel: string;
  readonly nativeName: string;
  readonly apiLangCode: string;
}

export const LOCALE_DESCRIPTORS: Record<LocaleCode, LocaleDescriptor> = {
  en: {
    code: 'en',
    shortLabel: 'EN',
    nativeName: 'English',
    apiLangCode: 'en',
  },
  'pt-BR': {
    code: 'pt-BR',
    shortLabel: 'PT',
    nativeName: 'Português',
    apiLangCode: 'pt-BR',
  },
  es: {
    code: 'es',
    shortLabel: 'ES',
    nativeName: 'Español',
    apiLangCode: 'es',
  },
  fr: {
    code: 'fr',
    shortLabel: 'FR',
    nativeName: 'Français',
    apiLangCode: 'fr',
  },
};

export function isSupportedLocale(value: string): value is LocaleCode {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

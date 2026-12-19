import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type {
  PersistedStudioPreferences,
  PreferencesStoragePort,
} from '../../application/ports/Ports';

const PREFS_KEY = 'cv_studio_preferences_v1';
const TRANSLATION_CACHE_KEY = 'cv_studio_translation_cache_v1';

export class LocalStoragePreferencesAdapter implements PreferencesStoragePort {
  public loadPreferences(): PersistedStudioPreferences | null {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as PersistedStudioPreferences;
    } catch {
      return null;
    }
  }

  public savePreferences(prefs: PersistedStudioPreferences): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore quota or private-mode errors cleanly
    }
  }

  private readCacheMap(): Record<string, string> {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return {};
      const raw = window.localStorage.getItem(TRANSLATION_CACHE_KEY);
      if (!raw) return {};
      return JSON.parse(raw) as Record<string, string>;
    } catch {
      return {};
    }
  }

  public loadCachedTranslation(targetLocale: LocaleCode, sourceText: string): string | null {
    const cache = this.readCacheMap();
    return cache[`${targetLocale}::${sourceText}`] ?? null;
  }

  public saveCachedTranslation(
    targetLocale: LocaleCode,
    sourceText: string,
    translatedText: string,
  ): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const cache = this.readCacheMap();
      cache[`${targetLocale}::${sourceText}`] = translatedText;
      window.localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(cache));
    } catch {
      // Ignore storage failures cleanly
    }
  }
}

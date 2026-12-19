import type { LocaleCode } from '../../domain/value-objects/LocaleCode';
import type { TranslationTask } from '../../domain/services/TranslationMergeService';
import type {
  TranslationProgress,
  TranslationServicePort,
} from '../../application/ports/Ports';

const MYMEMORY_LANG_MAP: Record<LocaleCode, string> = {
  en: 'en',
  'pt-BR': 'pt-BR',
  es: 'es',
  fr: 'fr',
};

const LINGVA_LANG_MAP: Record<LocaleCode, string> = {
  en: 'en',
  'pt-BR': 'pt',
  es: 'es',
  fr: 'fr',
};

const MAX_CHUNK_LENGTH = 440;

function splitIntoChunks(text: string): string[] {
  if (text.length <= MAX_CHUNK_LENGTH) {
    return [text];
  }

  const sentences = text.match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if ((current + sentence).length > MAX_CHUNK_LENGTH && current.length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }

  if (current.trim().length > 0) {
    chunks.push(current.trim());
  }

  return chunks;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

export class FreePublicTranslationAdapter implements TranslationServicePort {
  private async translateWithMyMemory(chunk: string, targetLocale: LocaleCode): Promise<string> {
    const langPair = `en|${MYMEMORY_LANG_MAP[targetLocale]}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${encodeURIComponent(langPair)}`;

    const response = await fetch(url, { method: 'GET', mode: 'cors' });
    if (!response.ok) {
      throw new Error(`MyMemory HTTP ${response.status}`);
    }

    const payload = (await response.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
      quotaFinished?: boolean;
    };

    if (payload.quotaFinished || payload.responseStatus === 429) {
      throw new Error('MyMemory daily free quota reached');
    }

    const translated = payload.responseData?.translatedText?.trim();
    if (!translated) {
      throw new Error('MyMemory returned an empty translation');
    }

    return decodeHtmlEntities(translated);
  }

  private async translateWithLingva(chunk: string, targetLocale: LocaleCode): Promise<string> {
    const targetCode = LINGVA_LANG_MAP[targetLocale];
    const url = `https://lingva.ml/api/v1/en/${encodeURIComponent(targetCode)}/${encodeURIComponent(chunk)}`;

    const response = await fetch(url, { method: 'GET', mode: 'cors' });
    if (!response.ok) {
      throw new Error(`Lingva HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { translation?: string };
    const translated = payload.translation?.trim();
    if (!translated) {
      throw new Error('Lingva returned an empty translation');
    }
    return translated;
  }

  private async translateText(text: string, targetLocale: LocaleCode): Promise<string> {
    const chunks = splitIntoChunks(text);
    const translatedChunks: string[] = [];

    for (const chunk of chunks) {
      try {
        translatedChunks.push(await this.translateWithMyMemory(chunk, targetLocale));
      } catch {
        translatedChunks.push(await this.translateWithLingva(chunk, targetLocale));
      }
    }

    return translatedChunks.join(' ');
  }

  public async translateBatch(
    tasks: readonly TranslationTask[],
    targetLocale: LocaleCode,
    onProgress?: (progress: TranslationProgress) => void,
  ): Promise<Readonly<Record<string, string>>> {
    const uniqueSourceTexts = Array.from(new Set(tasks.map((task) => task.sourceText)));
    const textToTranslated = new Map<string, string>();
    const results: Record<string, string> = {};

    let completedUnique = 0;
    let failedCount = 0;

    // Polite concurrency of 3 requests to respect free public translation endpoints
    const concurrency = 3;
    let cursor = 0;

    const worker = async (): Promise<void> => {
      while (cursor < uniqueSourceTexts.length) {
        const index = cursor++;
        const sourceText = uniqueSourceTexts[index];
        try {
          const translated = await this.translateText(sourceText, targetLocale);
          textToTranslated.set(sourceText, translated);
        } catch {
          failedCount++;
        } finally {
          completedUnique++;
          const mappedCompleted = tasks.filter(
            (t) => textToTranslated.has(t.sourceText),
          ).length;
          onProgress?.({
            completed: Math.min(tasks.length, Math.max(mappedCompleted, completedUnique)),
            total: tasks.length,
          });
        }
      }
    };

    await Promise.all(
      Array.from({ length: Math.min(concurrency, uniqueSourceTexts.length) }, () => worker()),
    );

    for (const task of tasks) {
      const translated = textToTranslated.get(task.sourceText);
      if (translated) {
        results[task.key] = translated;
      }
    }

    if (Object.keys(results).length === 0 && failedCount > 0) {
      throw new Error(
        'Free translation services (MyMemory / Lingva) are temporarily unavailable or rate-limited. Please retry in a moment or edit translations in the exported JSON/YAML.',
      );
    }

    return results;
  }
}

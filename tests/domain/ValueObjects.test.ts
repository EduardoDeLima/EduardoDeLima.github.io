import { describe, expect, it } from 'vitest';
import { LocalizedText } from '../../src/domain/value-objects/LocalizedText';
import { DateRange } from '../../src/domain/value-objects/DateRange';
import { SelectionSpec } from '../../src/domain/value-objects/SelectionSpec';
import { GitSourceRef } from '../../src/domain/value-objects/GitSourceRef';

describe('LocalizedText Value Object', () => {
  it('stores canonical English text and falls back to English when a target locale is missing', () => {
    const text = LocalizedText.create('Data Engineer');
    expect(text.canonical).toBe('Data Engineer');
    expect(text.resolve('en')).toBe('Data Engineer');
    expect(text.resolve('pt-BR')).toBe('Data Engineer');
    expect(text.hasTranslation('en')).toBe(true);
    expect(text.hasTranslation('pt-BR')).toBe(false);
  });

  it('immutably adds a translation without altering canonical English', () => {
    const original = LocalizedText.create({ en: 'Network Security' });
    const translated = original.withTranslation('pt-BR', 'Segurança de Redes');

    expect(original.hasTranslation('pt-BR')).toBe(false);
    expect(translated.resolve('pt-BR')).toBe('Segurança de Redes');
    expect(translated.canonical).toBe('Network Security');
  });

  it('throws when canonical English text is blank', () => {
    expect(() => LocalizedText.create('   ')).toThrow();
    expect(() => LocalizedText.create({ en: '' })).toThrow();
  });
});

describe('DateRange Value Object', () => {
  it('formats ongoing periods across supported locales', () => {
    const range = DateRange.create('2025-01', null);
    expect(range.format('en')).toBe('Jan 2025 – Present');
    expect(range.format('pt-BR')).toBe('Jan 2025 – Atual');
    expect(range.format('es')).toBe('Ene 2025 – Actualidad');
    expect(range.format('fr')).toBe('Janv 2025 – Présent');
  });

  it('formats year-only ranges and rejects inverted ranges', () => {
    expect(DateRange.create('2007', '2009').format('en')).toBe('2007 – 2009');
    expect(() => DateRange.create('2024-05', '2023-01')).toThrow();
    expect(() => DateRange.create('2024-13')).toThrow();
  });
});

describe('SelectionSpec Value Object', () => {
  it('includes all entries by default and filters by selected grand areas', () => {
    const initial = SelectionSpec.createDefault();
    expect(initial.isEntryIncluded('exp-1', ['data-engineering'])).toBe(true);

    const dataOnly = initial.toggleArea('data-engineering');
    expect(dataOnly.isEntryIncluded('exp-1', ['data-engineering'])).toBe(true);
    expect(dataOnly.isEntryIncluded('exp-2', ['cybersecurity'])).toBe(false);
  });

  it('lets individual include/exclude overrides take precedence over area filters', () => {
    const dataOnly = SelectionSpec.createDefault().toggleArea('data-engineering');

    // Explicitly include a cybersecurity entry inside a Data Engineering CV
    const withManualInclude = dataOnly.toggleEntry('exp-sec', ['cybersecurity']);
    expect(withManualInclude.isEntryIncluded('exp-sec', ['cybersecurity'])).toBe(true);
    expect(withManualInclude.manualOverrideCount).toBe(1);

    // Explicitly exclude a matching Data Engineering entry
    const withManualExclude = withManualInclude.toggleEntry('exp-de', ['data-engineering']);
    expect(withManualExclude.isEntryIncluded('exp-de', ['data-engineering'])).toBe(false);
    expect(withManualExclude.manualOverrideCount).toBe(2);

    // Clearing overrides restores pure area filtering
    const cleared = withManualExclude.clearManualOverrides();
    expect(cleared.isEntryIncluded('exp-sec', ['cybersecurity'])).toBe(false);
    expect(cleared.isEntryIncluded('exp-de', ['data-engineering'])).toBe(true);
  });

  it('keeps mobile phone hidden by default for privacy and allows toggling', () => {
    const spec = SelectionSpec.createDefault();
    expect(spec.contactVisibility.phone).toBe(false);
    expect(spec.toggleContactField('phone').contactVisibility.phone).toBe(true);
  });
});

describe('GitSourceRef Value Object', () => {
  it('converts GitHub blob URLs and shorthand strings to CORS-ready raw.githubusercontent.com URLs', () => {
    const fromBlob = GitSourceRef.fromUrlOrShorthand(
      'https://github.com/EduardoDeLima/portfolio/blob/development/public/cv-data.json',
    );
    expect(fromBlob.rawUrl).toBe(
      'https://raw.githubusercontent.com/EduardoDeLima/portfolio/development/public/cv-data.json',
    );
    expect(fromBlob.format).toBe('json');

    const fromShorthand = GitSourceRef.fromUrlOrShorthand(
      'EduardoDeLima/portfolio@main:cv/curriculum.yaml',
    );
    expect(fromShorthand.rawUrl).toBe(
      'https://raw.githubusercontent.com/EduardoDeLima/portfolio/main/cv/curriculum.yaml',
    );
    expect(fromShorthand.format).toBe('yaml');
  });

  it('rejects insecure HTTP or untrusted hosts', () => {
    expect(() => GitSourceRef.fromUrlOrShorthand('http://raw.githubusercontent.com/a/b/main/c.json')).toThrow();
    expect(() => GitSourceRef.fromUrlOrShorthand('https://evil.example.com/cv.json')).toThrow();
  });
});

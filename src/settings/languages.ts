export type LanguageCode = 'en' | 'uk';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'uk', nativeName: 'Українська' },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const isSupportedLanguage = (value: string | undefined): value is LanguageCode =>
  SUPPORTED_LANGUAGES.some((language) => language.code === value);

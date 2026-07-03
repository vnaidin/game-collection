import type { Resource } from 'i18next';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import commonEn from './locales/en/common.json';
import commonUk from './locales/uk/common.json';
import { GAMES } from './settings/games';
import { DEFAULT_LANGUAGE } from './settings/languages';
import type { LanguageCode } from './settings/languages';

const resources: Resource = {
  en: { common: commonEn },
  uk: { common: commonUk },
};

for (const game of GAMES) {
  for (const [languageCode, translations] of Object.entries(game.translations)) {
    const lng = languageCode as LanguageCode;
    resources[lng] = { ...resources[lng], [game.id]: translations };
  }
}

i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: 'common',
  interpolation: {
    escapeValue: false, // React already safes from xss
  },
});

export default i18n;

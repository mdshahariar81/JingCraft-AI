
// ============================================
// JINGCRAFT AI - INTERNATIONALIZATION CONFIG
// Handles English and Simplified Chinese languages
// ============================================

// 1. IMPORTS
// i18next: Core translation engine
// initReactI18next: Connects i18next with React

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

// 2. TRANSLATION FILES
// Import language-specific translation data

import enCommon from './locales/en/common.json'
import zhCNCommon from './locales/zh-CN/common.json'

// 3. LANGUAGE STORAGE CONFIGURATION
// Defines the localStorage key used to remember language preference

const LANGUAGE_STORAGE_KEY = 'jingcraft-language'

// 4. INITIAL LANGUAGE DETECTION
// Loads the previously selected language from localStorage
// Defaults to English when no valid preference is found

const getInitialLanguage = (): 'en' | 'zh-CN' => {
  // Use English during server-side rendering
  if (typeof window === 'undefined') {
    return 'en'
  }

  // Retrieve the saved language preference
  const savedLanguage = window.localStorage.getItem(
    LANGUAGE_STORAGE_KEY,
  )

  // Return Chinese only when it was previously selected
  return savedLanguage === 'zh-CN' ? 'zh-CN' : 'en'
}

// 5. LANGUAGE RESOURCES
// Connect each language code with its translation JSON file

const resources = {
  en: {
    common: enCommon,
  },

  'zh-CN': {
    common: zhCNCommon,
  },
}

// 6. I18NEXT INITIALIZATION
// Configure translation resources, default language and fallback behavior

i18n
  .use(initReactI18next)
  .init({
    // Available translation resources
    resources,

    // Language selected when the application starts
    lng: getInitialLanguage(),

    // Fallback language when a translation is missing
    fallbackLng: 'en',

    // Languages supported by JingCraft AI
    supportedLngs: ['en', 'zh-CN'],

    // Default translation namespace
    defaultNS: 'common',

    // React already handles text rendering safely
    interpolation: {
      escapeValue: false,
    },

    // React integration settings
    react: {
      useSuspense: false,
    },
  })

// 7. EXPORT
// Makes the configured i18n instance available throughout the application

export default i18n

import React, { createContext, useContext, useState } from 'react';
import { en } from '../locales/en';
import { hi } from '../locales/hi';
import { pa } from '../locales/pa';
import { mr } from '../locales/mr';
import { te } from '../locales/te';

export type Language = 'en' | 'hi' | 'pa' | 'mr' | 'te';
export type TranslationKeys = typeof en;

interface LanguageContextProps {
  language: Language;
  t: TranslationKeys;
  setLanguage: (lang: Language) => void;
}

const translations: Record<Language, TranslationKeys> = {
  en,
  hi,
  pa,
  mr,
  te
};

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('lang') as Language;
    return (saved && ['en', 'hi', 'pa', 'mr', 'te'].includes(saved)) ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('lang', lang);
  };

  const t = translations[language];

  return (
    <LanguageContext.Provider value={{ language, t, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

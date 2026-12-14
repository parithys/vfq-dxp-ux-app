import { createContext, useContext } from 'react';
import { CAF_LABELS, CAF_LANGUAGES, type CafContentDoc, type CafLabelKey, type CafLanguage } from '../../data/cafLanguage';

// What the signing screen reads in the language it is shown in: the business's Terms & Conditions content for the language. Its headings, labels and statements are always the built-in English. Outside a provider it is the built-in English.

export interface CafContent {
  /** The business's document for the primary contact in the language, when provided. */
  primary?: CafContentDoc;
  /** The business's document for the secondary contact in the language, when provided. */
  secondary?: CafContentDoc;
}

export interface CafLanguageValue {
  lang: CafLanguage;
  dir: 'ltr' | 'rtl';
  content: CafContent;
  /** One of the screen's labels: always the built-in English - only the Terms & Conditions content is translated, never the headings, labels or statements. */
  t: (key: CafLabelKey) => string;
}

export const cafLanguageValue = (lang: CafLanguage, content: CafContent = {}): CafLanguageValue => ({
  lang,
  dir: CAF_LANGUAGES.find((l) => l.key === lang)?.dir ?? 'ltr',
  content,
  t: (key) => CAF_LABELS[key],
});

export const CafLanguageContext = createContext<CafLanguageValue>(cafLanguageValue('en'));

export const useCafLanguage = (): CafLanguageValue => useContext(CafLanguageContext);

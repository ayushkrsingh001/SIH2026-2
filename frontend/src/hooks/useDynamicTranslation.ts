import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { translateText } from '../lib/translate';

export const useDynamicTranslation = (text: string | undefined | null) => {
  const { i18n } = useTranslation();
  const [translatedText, setTranslatedText] = useState(text || '');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const translate = async () => {
      if (!text) {
        setTranslatedText('');
        return;
      }

      const currentLang = i18n.language || 'en';
      
      // If the current language is English, and we assume DB data is in English
      if (currentLang.startsWith('en')) {
        setTranslatedText(text);
        return;
      }

      setIsLoading(true);
      const result = await translateText(text, currentLang, 'en');
      
      if (isMounted) {
        setTranslatedText(result);
        setIsLoading(false);
      }
    };

    translate();

    return () => {
      isMounted = false;
    };
  }, [text, i18n.language]);

  return { translatedText, isLoading };
};

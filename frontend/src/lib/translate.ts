/**
 * Utility to translate dynamic text using MyMemory Translation API.
 * Includes sessionStorage caching to avoid hitting the 5000 chars/day limit.
 */

const CACHE_PREFIX = 'mymemory_trans_';

export const translateText = async (
  text: string,
  targetLang: string,
  sourceLang: string = 'en'
): Promise<string> => {
  if (!text) return '';
  
  // Normalize language codes (e.g., 'en-US' -> 'en')
  const sLang = sourceLang.split('-')[0];
  const tLang = targetLang.split('-')[0];

  if (sLang === tLang) return text;

  const cacheKey = `${CACHE_PREFIX}${sLang}_${tLang}_${text}`;
  const cached = sessionStorage.getItem(cacheKey);
  
  if (cached) {
    return cached;
  }

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sLang}|${tLang}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data && data.responseData && data.responseData.translatedText) {
      const translated = data.responseData.translatedText;
      
      // MyMemory sometimes returns an exact match of input if it doesn't know it,
      // or gives an error string inside translatedText. We store it anyway to avoid retrying.
      sessionStorage.setItem(cacheKey, translated);
      return translated;
    }
    
    return text;
  } catch (error) {
    console.error('Translation API error:', error);
    return text; 
  }
};

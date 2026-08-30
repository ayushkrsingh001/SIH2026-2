import React from 'react';
import { useDynamicTranslation } from '../hooks/useDynamicTranslation';

interface DynamicTextProps {
  children: string | undefined | null;
  className?: string;
}

export const DynamicText: React.FC<DynamicTextProps> = ({ children, className = '' }) => {
  const { translatedText, isLoading } = useDynamicTranslation(children);

  if (!children) return null;

  return (
    <span className={`${isLoading ? 'animate-pulse opacity-70' : ''} ${className}`}>
      {translatedText}
    </span>
  );
};

import React from 'react';
import { useTranslation } from 'react-i18next';

interface LanguageSelectorProps {
  onContinue: () => void;
}

export function LanguageSelector({ onContinue }: LanguageSelectorProps) {
  const { t, i18n } = useTranslation();

  const languages = [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
    { code: 'da', name: 'Dansk' },
    { code: 'sv', name: 'Svenska' }
  ];

  const handleLanguageChange = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4 py-8">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12 sm:mb-16">
          <div className="relative mb-6">
            <h1 className="font-display">
              <span className="block text-[2.5rem] leading-none xs:text-[3.5rem] sm:text-[5rem] md:text-[6rem] lg:text-[7rem] font-light tracking-[-0.04em] text-gray-900">
                Echo
              </span>
              <span className="block text-[2.5rem] leading-none xs:text-[3.5rem] sm:text-[5rem] md:text-[6rem] lg:text-[7rem] font-[200] tracking-[-0.04em] text-gray-900 mt-[-0.2em]">
                Analyzer
              </span>
            </h1>
          </div>

          <p className="text-xl sm:text-2xl text-gray-500 font-display font-medium mb-8 animate-fade-in-delayed max-w-2xl mx-auto leading-relaxed">
            {t('slogan')}
          </p>

          <div className="h-px w-16 sm:w-32 bg-gray-200 mx-auto mb-8"></div>

          <h2 className="text-lg xs:text-xl sm:text-2xl md:text-3xl text-gray-600 font-light tracking-tight">
            {t('languageSelect')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              className={`
                p-4 sm:p-6 border-2 transition-all duration-300 rounded-xl
                text-base sm:text-lg tracking-tight
                ${i18n.language === language.code
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 hover:border-gray-900'
                }
              `}
            >
              {language.name}
            </button>
          ))}
        </div>

        <button
          onClick={onContinue}
          className="w-full py-4 sm:py-5 bg-gray-900 text-white text-base sm:text-lg tracking-tight hover:bg-gray-800 transition-colors rounded-xl font-light"
        >
          {t('continue')}
        </button>
      </div>
    </div>
  );
}
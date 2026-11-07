'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Globe, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage, SUPPORTED_LANGUAGES, SupportedLanguage } from '@/context/LanguageContext';

export function LanguageSelector() {
  const { language, setLanguage, currentLanguageInfo } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fecha o dropdown ao clicar fora
  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectLanguage = (langCode: SupportedLanguage) => {
    setLanguage(langCode);
    setIsOpen(false);
  };

  // Código curto de exibição (ex: PT, EN, ES, RU, ZH, FR)
  const shortCode = currentLanguageInfo.code.split('-')[0].toUpperCase();

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {/* Botão Minimalista Apple Glass Capsule */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Selecionar Idioma"
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full ios-glass-pill text-[11px] font-semibold text-phantom-charcoal hover:scale-105 active:scale-95 transition-all cursor-pointer select-none"
      >
        <Globe className="w-3.5 h-3.5 text-phantom-muted dark:text-neutral-300" />
        <span className="tracking-wide uppercase font-bold text-[11px]">{shortCode}</span>
      </button>

      {/* Dropdown com Física de Mola Framer Motion e Vidro Fosco Apple */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -4 }}
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className="absolute right-0 mt-2 w-52 rounded-2xl ios-glass-menu p-1.5 z-50 overflow-hidden focus:outline-none"
          >
            <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-phantom-muted/80 border-b border-black/5 dark:border-white/10 mb-1 flex items-center justify-between">
              <span>{currentLanguageInfo.name === 'Português' ? 'Idioma' : 'Language'}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isSelected = lang.code === language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelectLanguage(lang.code)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition-all select-none cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-900/10 dark:bg-white/15 font-semibold text-phantom-charcoal'
                        : 'hover:bg-neutral-500/10 text-phantom-charcoal/90 hover:text-phantom-charcoal'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm leading-none" role="img" aria-label={lang.name}>
                        {lang.flag}
                      </span>
                      <span className="truncate">{lang.nativeName}</span>
                    </div>

                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-phantom-gold dark:text-phantom-gold shrink-0 ml-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

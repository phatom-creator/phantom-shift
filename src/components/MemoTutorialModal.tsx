'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  HelpCircle,
  Building2,
  Copy,
  Wallet,
  AlertTriangle,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface MemoTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MemoTutorialModal({ isOpen, onClose }: MemoTutorialModalProps) {
  const [mounted, setMounted] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    // Trava de rolagem suave e robusta no body e html estilo iOS
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!mounted || !isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3.5 sm:p-6 bg-black/60 dark:bg-black/75 backdrop-blur-xl animate-fade-in overscroll-none touch-none"
      onClick={onClose}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
        }
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg ios-glass-menu border border-black/8 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[82vh] animate-slide-up overscroll-contain"
      >
        {/* Header no estilo Apple iOS Sheet */}
        <div className="px-5 sm:px-6 py-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-sm shrink-0">
              <Bookmark className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-phantom-black leading-tight tracking-tight">
                {t('memoTutorialTitle')}
              </h3>
              <p className="text-[11px] text-phantom-muted">
                {t('memoTutorialSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full ios-glass-pill flex items-center justify-center text-phantom-charcoal hover:scale-105 active:scale-95 transition-all select-none"
            title={t('close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Passo a Passo em cartões Apple Glassmorphism */}
        <div className="px-5 sm:px-6 py-5 overflow-y-auto overscroll-contain space-y-3.5">
          {/* Passo 1: O que é e para que serve */}
          <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                {t('memoStep1Title')}
              </h4>
            </div>
            <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
              {t('memoStep1Desc')}
            </p>
          </div>

          {/* Passo 2: Onde encontrar na corretora */}
          <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Copy className="w-3.5 h-3.5" />
              </div>
              <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                {t('memoStep2Title')}
              </h4>
            </div>
            <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
              {t('memoStep2Desc')}
            </p>
          </div>

          {/* Passo 3: Carteiras descentralizadas/privadas */}
          <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Wallet className="w-3.5 h-3.5" />
              </div>
              <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                {t('memoStep3Title')}
              </h4>
            </div>
            <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
              {t('memoStep3Desc')}
            </p>
          </div>

          {/* Alerta de Segurança */}
          <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/25 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-extrabold text-xs sm:text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t('memoWarningTitle')}</span>
            </div>
            <p className="text-xs leading-relaxed text-amber-800/90 dark:text-amber-200/90">
              {t('memoWarningDesc')}
            </p>
          </div>
        </div>

        {/* Footer com Ação Principal */}
        <div className="px-5 sm:px-6 py-4 border-t border-black/5 dark:border-white/5 bg-black/[0.015] dark:bg-white/[0.015] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-full ios-glass-button-primary text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-phantom-gold" />
            <span>{t('memoGotIt')}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

interface MemoTagBadgeProps {
  label?: string;
  className?: string;
  showIcon?: boolean;
}

export function MemoTagBadge({ label, className = '', showIcon = true }: MemoTagBadgeProps) {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const displayLabel = label || t('memoBadge') || 'Tag/Memo';

  return (
    <>
      <div className="relative inline-block">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsModalOpen(true);
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`group inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 hover:border-amber-500/50 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-xs select-none ${className}`}
          title={t('memoBadgeTooltip')}
          aria-label={t('memoBadgeTooltip')}
        >
          {showIcon && (
            <HelpCircle className="w-2.5 h-2.5 text-amber-700 dark:text-amber-400 group-hover:rotate-12 transition-transform shrink-0" />
          )}
          <span>{displayLabel}</span>
        </button>

        {/* Hover Tooltip flutuante estilo Apple Glass */}
        {isHovered && (
          <div className="hidden sm:block absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 z-50 pointer-events-none animate-fade-in">
            <div className="px-2.5 py-1 rounded-lg bg-neutral-900/95 dark:bg-neutral-800/95 backdrop-blur-md text-white text-[10px] font-semibold tracking-tight whitespace-nowrap shadow-xl border border-white/10 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>{t('memoBadgeTooltip')}</span>
            </div>
            {/* Seta do tooltip */}
            <div className="w-2 h-2 bg-neutral-900/95 dark:bg-neutral-800/95 rotate-45 mx-auto -mt-1 border-r border-b border-white/10" />
          </div>
        )}
      </div>

      <MemoTutorialModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}

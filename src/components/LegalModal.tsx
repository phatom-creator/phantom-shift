'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ShieldCheck, FileText, Check } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export type LegalModalType = 'terms' | 'privacy' | null;

interface LegalModalProps {
  type: LegalModalType;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  const [mounted, setMounted] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!type) return;

    // Trava rigorosa da rolagem da página de fundo em navegadores desktop e mobile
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
  }, [type, onClose]);

  if (!mounted || !type) return null;

  const isTerms = type === 'terms';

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
        className="w-full max-w-xl ios-glass-menu border border-black/8 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[86vh] sm:max-h-[80vh] animate-slide-up overscroll-contain"
      >
        {/* Header no estilo Apple iOS Sheet */}
        <div className="px-5 sm:px-6 py-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-900 dark:bg-white/10 border border-black/5 dark:border-white/15 text-phantom-gold flex items-center justify-center shadow-sm shrink-0">
              {isTerms ? (
                <FileText className="w-4 h-4 text-phantom-gold" strokeWidth={2.5} />
              ) : (
                <ShieldCheck className="w-4 h-4 text-phantom-gold" strokeWidth={2.5} />
              )}
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-phantom-black leading-tight tracking-tight">
                {isTerms ? t('termsOfUse') : t('privacyPolicyTitle')}
              </h3>
              <p className="text-[11px] text-phantom-muted">
                {t('decentralizedProtocolBadge')}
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

        {/* Modal Body: Cartões de agrupamento suaves estilo Apple iOS sem linhas brancas bruscas */}
        <div className="px-5 sm:px-6 py-5 overflow-y-auto overscroll-contain space-y-3">
          {isTerms ? (
            <>
              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('terms1Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('terms1Text')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('terms2Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('terms2Text')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('terms3Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('terms3Text')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('terms4Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('terms4Text')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('terms5Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('terms5Text')}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('privacy1Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('privacy1Text')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('privacy2Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('privacy2Text')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('privacy3Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('privacy3Text')}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] border border-black/[0.04] dark:border-white/[0.06] space-y-1.5 transition-colors">
                <h4 className="font-extrabold text-xs sm:text-sm text-phantom-black tracking-tight">
                  {t('privacy4Title')}
                </h4>
                <p className="text-xs leading-relaxed text-phantom-muted dark:text-neutral-300">
                  {t('privacy4Text')}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer com cápsula de confirmação estilo Apple */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-phantom-muted hidden sm:inline-block">
            {t('decentralizedSwapBadge')}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto ios-glass-button-primary text-white font-extrabold text-xs sm:text-sm px-6 py-2.5 rounded-full flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
          >
            <Check className="w-4 h-4 text-phantom-gold" strokeWidth={2.5} />
            <span>{t('understood')}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

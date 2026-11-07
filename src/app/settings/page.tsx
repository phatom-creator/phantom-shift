'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  ShieldCheck,
  ArrowLeftRight,
  Activity,
  FileText,
  ShieldAlert,
  Trash2,
  CheckCircle2,
  Palette,
  SunMedium,
  Moon,
  Laptop,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { clearStoredShifts } from '@/lib/storage';
import { showToast } from '@/components/Toast';
import { LegalModal, type LegalModalType } from '@/components/LegalModal';
import { APP_CONFIG } from '@/lib/constants';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [legalModalType, setLegalModalType] = useState<LegalModalType>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      setIsStandalone(standalone);

      const handler = (e: any) => {
        e.preventDefault();
        setInstallPrompt(e);
      };
      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    }
  }, []);

  async function handleInstallPwa() {
    if (installPrompt) {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        showToast('Aplicativo instalado com sucesso!', 'success');
        setInstallPrompt(null);
      }
    } else if (isStandalone) {
      showToast('O aplicativo já está instalado no seu dispositivo!', 'info');
    } else {
      showToast(
        'Para instalar no Safari/iOS: toque em Compartilhar e selecione "Adicionar à Tela de Início".',
        'info'
      );
    }
  }

  function handleClearCache() {
    if (typeof window !== 'undefined') {
      clearStoredShifts();
      showToast('Histórico local e dados de sessão limpos com sucesso.', 'success');
    }
  }

  return (
    <div className="flex flex-col gap-4 py-2 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl font-extrabold text-phantom-black tracking-tight">Ajustes & Sistema</h2>
        <p className="text-xs text-phantom-muted mt-0.5">
          Preferências da plataforma, instalação de app e dados locais
        </p>
      </div>

      {/* PWA Hero Card */}
      <div className="bg-white dark:bg-phantom-surface border border-phantom-border rounded-3xl p-5 shadow-sm relative overflow-hidden">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-neutral-900 dark:bg-white/10 border border-black/5 dark:border-white/15 text-white flex items-center justify-center shadow-sm">
              <ArrowLeftRight className="w-5 h-5 text-phantom-gold" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-extrabold text-sm text-phantom-black">
                {APP_CONFIG.name} Mobile & Desktop
              </div>
              <div className="text-xs text-phantom-muted">Instale como app nativo no seu dispositivo</div>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-phantom-gold/15 text-phantom-gold border border-phantom-gold/30">
            v{APP_CONFIG.version}
          </span>
        </div>

        <p className="text-xs text-phantom-charcoal dark:text-neutral-300 leading-relaxed mb-4">
          Acesso instantâneo com atalho dedicado. Desenvolvido com arquitetura PWA otimizada para
          experiência fluida como aplicativo nativo em iOS e Android.
        </p>

        <button
          type="button"
          onClick={handleInstallPwa}
          className="w-full ios-glass-button-primary text-white font-extrabold text-xs py-3.5 px-4 rounded-full flex items-center justify-center gap-2 active:scale-98 transition-all"
        >
          <Download className="w-4 h-4 text-phantom-gold" />
          <span>{isStandalone ? 'Aplicativo Já Instalado' : 'Instalar Aplicativo PWA'}</span>
        </button>
      </div>

      {/* Theme Selection Card */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm flex flex-col gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-phantom-gold" />
          <h3 className="font-extrabold text-sm text-phantom-black">Aparência & Tema</h3>
        </div>
        <p className="text-xs text-phantom-muted leading-relaxed">
          Alterne entre a estética clara de alto luxo ou o modo escuro profundo estilo Apple Obsidian.
        </p>

        <div className="ios-glass-pill p-1 rounded-full grid grid-cols-3 gap-1 mt-1 relative">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className="relative py-2 px-2 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 transition-colors active:scale-95 select-none"
          >
            {theme === 'light' && (
              <motion.div
                layoutId="settingsThemePill"
                className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-sm"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <span className={`relative z-10 flex items-center justify-center gap-1.5 ${theme === 'light' ? 'text-white' : 'text-phantom-charcoal hover:text-phantom-black'}`}>
              <SunMedium className="w-3.5 h-3.5 text-amber-500" />
              <span>Claro</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className="relative py-2 px-2 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 transition-colors active:scale-95 select-none"
          >
            {theme === 'dark' && (
              <motion.div
                layoutId="settingsThemePill"
                className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-sm"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <span className={`relative z-10 flex items-center justify-center gap-1.5 ${theme === 'dark' ? 'text-white' : 'text-phantom-charcoal hover:text-phantom-black'}`}>
              <Moon className="w-3.5 h-3.5 text-amber-400" />
              <span>Escuro</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTheme('system')}
            className="relative py-2 px-2 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 transition-colors active:scale-95 select-none"
          >
            {theme === 'system' && (
              <motion.div
                layoutId="settingsThemePill"
                className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-sm"
                transition={{ type: 'spring', stiffness: 450, damping: 32 }}
              />
            )}
            <span className={`relative z-10 flex items-center justify-center gap-1.5 ${theme === 'system' ? 'text-white' : 'text-phantom-charcoal hover:text-phantom-black'}`}>
              <Laptop className="w-3.5 h-3.5 text-phantom-muted" />
              <span>Sistema</span>
            </span>
          </button>
        </div>
      </div>

      {/* Privacy & Storage Management */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm flex flex-col gap-3 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-phantom-gold" />
            <h3 className="font-extrabold text-sm text-phantom-black">Privacidade & Armazenamento</h3>
          </div>
        </div>
        <p className="text-xs text-phantom-muted leading-relaxed">
          O {APP_CONFIG.name} não armazena dados em servidores externos nem vincula contas. Todos os registros residem unicamente na memória local do seu navegador.
        </p>
        <button
          type="button"
          onClick={handleClearCache}
          className="ios-glass-button-secondary text-phantom-charcoal font-bold text-xs py-2.5 px-4 rounded-full flex items-center justify-center gap-2 mt-1 hover:text-red-600 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5 text-phantom-muted" />
          <span>Limpar Histórico Local do Navegador</span>
        </button>
      </div>

      {/* Network & Protocol Status */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm flex flex-col gap-3 text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-phantom-gold" />
          <h3 className="font-extrabold text-sm text-phantom-black">Status do Protocolo</h3>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-phantom-muted">Motor de Liquidez:</span>
          <span className="font-bold text-phantom-black">Roteador Descentralizado Multichain</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-phantom-muted">Conexão da Rede:</span>
          <span className="flex items-center gap-1.5 font-bold text-emerald-700">
            <Activity className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            Online & Operacional
          </span>
        </div>
      </div>

      {/* About & Legal Footer with In-App Modals */}
      <div className="text-center py-3 text-[11px] text-phantom-muted flex flex-col gap-1">
        <div className="font-semibold text-phantom-charcoal">
          {APP_CONFIG.name} • Versão {APP_CONFIG.version}
        </div>
        <div>Protocolo Não-Custodial de Câmbio Cripto • Direto para sua Carteira</div>
        <div className="flex items-center justify-center gap-4 mt-2 font-bold text-phantom-gold">
          <button
            type="button"
            onClick={() => setLegalModalType('terms')}
            className="hover:text-phantom-black flex items-center gap-1 transition-colors active:scale-95"
          >
            <FileText className="w-3 h-3" />
            <span>Termos de Uso</span>
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => setLegalModalType('privacy')}
            className="hover:text-phantom-black flex items-center gap-1 transition-colors active:scale-95"
          >
            <ShieldAlert className="w-3 h-3" />
            <span>Privacidade</span>
          </button>
        </div>
      </div>

      {/* Legal Pop-up Modal com bloqueio de rolagem da tela de fundo */}
      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}

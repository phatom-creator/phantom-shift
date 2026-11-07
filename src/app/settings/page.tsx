'use client';

import { useState, useEffect } from 'react';
import { Download, Shield, Sparkles, Check, ArrowLeftRight, Activity, FileText, ShieldAlert } from 'lucide-react';
import { getStoredRefunds, saveStoredRefunds } from '@/lib/storage';
import { showToast } from '@/components/Toast';
import { LegalModal, type LegalModalType } from '@/components/LegalModal';
import { APP_CONFIG } from '@/lib/constants';

export default function SettingsPage() {
  const [refundEvm, setRefundEvm] = useState('');
  const [refundSol, setRefundSol] = useState('');
  const [refundBtc, setRefundBtc] = useState('');
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [legalModalType, setLegalModalType] = useState<LegalModalType>(null);

  useEffect(() => {
    const saved = getStoredRefunds();
    setRefundEvm(saved.evm);
    setRefundSol(saved.sol);
    setRefundBtc(saved.btc);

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

  function handleSaveRefunds() {
    saveStoredRefunds(refundEvm, refundSol, refundBtc);
    showToast('Carteiras de reembolso salvas com sucesso!', 'success');
  }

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

  return (
    <div className="flex flex-col gap-4 py-2 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-xl font-extrabold text-phantom-black tracking-tight">Ajustes & PWA</h2>
        <p className="text-xs text-phantom-muted mt-0.5">
          Gerencie carteiras de segurança e preferências da plataforma
        </p>
      </div>

      {/* PWA Hero Card */}
      <div className="bg-gradient-to-br from-white to-phantom-bg border border-phantom-border rounded-3xl p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-phantom-black text-white flex items-center justify-center shadow-sm">
              <ArrowLeftRight className="w-5 h-5 text-phantom-gold" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-extrabold text-sm text-phantom-black">
                {APP_CONFIG.name} Mobile & Desktop
              </div>
              <div className="text-xs text-phantom-muted">Instale como app nativo no seu dispositivo</div>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-phantom-gold/20 text-phantom-charcoal border border-phantom-gold/40">
            v{APP_CONFIG.version}
          </span>
        </div>

        <p className="text-xs text-phantom-charcoal leading-relaxed mb-4">
          Acesso instantâneo sem necessidade de download em lojas. Funciona com cache otimizado e
          carregamento ultrarrápido em redes móveis.
        </p>

        <button
          type="button"
          onClick={handleInstallPwa}
          className="w-full bg-phantom-black hover:bg-phantom-charcoal text-white font-extrabold text-xs py-3 px-4 rounded-full shadow-sm flex items-center justify-center gap-2 transition-all"
        >
          <Download className="w-4 h-4 text-phantom-gold" />
          <span>{isStandalone ? 'Aplicativo Já Instalado' : 'Instalar Aplicativo PWA'}</span>
        </button>
      </div>

      {/* Default Refund Wallets Management */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm flex flex-col gap-3.5">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-phantom-gold" />
          <h3 className="font-extrabold text-sm text-phantom-black">
            Carteiras de Reembolso Padrão
          </h3>
        </div>
        <p className="text-xs text-phantom-muted leading-relaxed">
          Opcional: Estas carteiras serão preenchidas automaticamente para garantir a devolução segura
          caso uma cotação expire ou ocorra envio incorreto.
        </p>

        {/* EVM */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-bold text-phantom-black">
            Rede EVM (Ethereum, Arbitrum, Polygon, BSC, Base)
          </label>
          <input
            type="text"
            value={refundEvm}
            onChange={(e) => setRefundEvm(e.target.value)}
            placeholder="0x..."
            className="w-full bg-phantom-inset border border-phantom-border rounded-xl px-3 py-2 text-xs font-mono font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold"
          />
        </div>

        {/* Solana */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-bold text-phantom-black">
            Rede Solana (SOL, USDC-SPL)
          </label>
          <input
            type="text"
            value={refundSol}
            onChange={(e) => setRefundSol(e.target.value)}
            placeholder="Endereço base58 Solana..."
            className="w-full bg-phantom-inset border border-phantom-border rounded-xl px-3 py-2 text-xs font-mono font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold"
          />
        </div>

        {/* Bitcoin */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-bold text-phantom-black">
            Rede Bitcoin (BTC Nativo / SegWit / Taproot)
          </label>
          <input
            type="text"
            value={refundBtc}
            onChange={(e) => setRefundBtc(e.target.value)}
            placeholder="bc1q... ou 1..."
            className="w-full bg-phantom-inset border border-phantom-border rounded-xl px-3 py-2 text-xs font-mono font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold"
          />
        </div>

        <button
          type="button"
          onClick={handleSaveRefunds}
          className="w-full bg-phantom-inset hover:bg-phantom-hover border border-phantom-border text-phantom-black font-extrabold text-xs py-2.5 px-4 rounded-full flex items-center justify-center gap-1.5 transition-colors mt-1"
        >
          <Check className="w-3.5 h-3.5 text-phantom-gold" />
          <span>Salvar Carteiras de Segurança</span>
        </button>
      </div>

      {/* Network & Protocol Status */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm flex flex-col gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-phantom-gold" />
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
            className="hover:text-phantom-black flex items-center gap-1 transition-colors"
          >
            <FileText className="w-3 h-3" />
            <span>Termos de Uso</span>
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => setLegalModalType('privacy')}
            className="hover:text-phantom-black flex items-center gap-1 transition-colors"
          >
            <ShieldAlert className="w-3 h-3" />
            <span>Privacidade</span>
          </button>
        </div>
      </div>

      {/* Legal Pop-up Modal */}
      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />
    </div>
  );
}

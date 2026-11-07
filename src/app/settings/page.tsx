'use client';

import { useState, useEffect } from 'react';
import { Download, Shield, Sparkles, Check, ExternalLink, ArrowLeftRight } from 'lucide-react';
import { getStoredRefunds, saveStoredRefunds } from '@/lib/storage';
import { showToast } from '@/components/Toast';
import { APP_CONFIG } from '@/lib/constants';

export default function SettingsPage() {
  const [refundEvm, setRefundEvm] = useState('');
  const [refundSol, setRefundSol] = useState('');
  const [refundBtc, setRefundBtc] = useState('');
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const saved = getStoredRefunds();
    setRefundEvm(saved.evm);
    setRefundSol(saved.sol);
    setRefundBtc(saved.btc);

    // Detect standalone mode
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
              <div className="text-xs text-phantom-muted">Instale como app nativo no celular</div>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-phantom-gold/20 text-phantom-charcoal border border-phantom-gold/40">
            PWA v2.5
          </span>
        </div>

        <p className="text-xs text-phantom-charcoal leading-relaxed mb-4">
          Acesso instantâneo sem necessidade de download em lojas. Funciona offline com cache
          otimizado e carregamento instantâneo.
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
          Estas carteiras serão preenchidas automaticamente para garantir a devolução segura caso uma
          cotação expire ou ocorra envio incorreto.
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

      {/* Transparency & Commission Details */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm flex flex-col gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-phantom-gold" />
          <h3 className="font-extrabold text-sm text-phantom-black">Taxas & Integração</h3>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-phantom-muted">Comissão da Plataforma:</span>
          <span className="font-extrabold text-phantom-gold">
            {APP_CONFIG.publicCommissionPercentage}% (Inclusa nas cotações)
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-phantom-muted">Conta de Afiliado:</span>
          <span className="font-mono font-bold text-phantom-black">
            {APP_CONFIG.publicAffiliateId}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-phantom-muted">Conexão SideShift API:</span>
          <span className="flex items-center gap-1.5 font-bold text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Online & Operacional
          </span>
        </div>
      </div>

      {/* About & Legal Footer */}
      <div className="text-center py-3 text-[11px] text-phantom-muted flex flex-col gap-1">
        <div>
          {APP_CONFIG.name} • {APP_CONFIG.version}
        </div>
        <div>Liquidação e infraestrutura sem custódia por SideShift.ai</div>
        <div className="flex items-center justify-center gap-3 mt-1 font-semibold text-phantom-gold">
          <a
            href="https://sideshift.ai/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline flex items-center gap-0.5"
          >
            <span>Termos de Uso</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
          <span>•</span>
          <a
            href="https://sideshift.ai/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline flex items-center gap-0.5"
          >
            <span>Privacidade</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
        </div>
      </div>
    </div>
  );
}

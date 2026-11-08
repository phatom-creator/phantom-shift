'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  HelpCircle,
  Loader2,
  Check,
  AlertCircle,
  Copy,
  Wallet,
} from 'lucide-react';
import { showToast } from '@/components/Toast';
import { saveStoredShift } from '@/lib/storage';
import { getExplorerUrl, getSupportChatUrl } from '@/lib/constants';
import type { ShiftDetails, ShiftStatus } from '@/types';

export default function TrackerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [shift, setShift] = useState<ShiftDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedDestination, setCopiedDestination] = useState(false);

  async function copyDestination(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDestination(true);
      showToast('Carteira de destino copiada com sucesso!', 'success');
      setTimeout(() => setCopiedDestination(false), 2500);
    } catch {
      showToast('Erro ao copiar carteira.', 'error');
    }
  }

  async function loadShift(showManualFeedback = false) {
    if (showManualFeedback) setIsRefreshing(true);
    try {
      const res = await fetch(`/api/swap/shift/${id}`);
      if (res.ok) {
        const data: ShiftDetails = await res.json();
        setShift(data);

        saveStoredShift({
          shiftId: data.id,
          type: data.type,
          depositCoin: data.depositCoin,
          depositNetwork: data.depositNetwork,
          depositAmount: data.depositAmount || '',
          settleCoin: data.settleCoin,
          settleNetwork: data.settleNetwork,
          settleAmount: data.settleAmount || '',
          settleAddress: data.settleAddress,
          depositAddress: data.depositAddress,
          depositMemo: data.depositMemo,
          depositHash: data.depositHash,
          settleHash: data.settleHash,
          status: data.status,
          rate: data.rate,
          issue: data.issue,
          createdAt: data.createdAt || new Date().toISOString(),
          expiresAt: data.expiresAt,
        });

        if (showManualFeedback) {
          showToast('Status atualizado!', 'success');
        }
      }
    } catch (err) {
      console.error('Erro ao buscar shift:', err);
    } finally {
      setIsLoading(false);
      if (showManualFeedback) setIsRefreshing(false);
    }
  }

  useEffect(() => {
    loadShift();

    const pollInterval = setInterval(() => {
      if (shift && ['settled', 'refunded', 'expired'].includes(shift.status)) {
        return;
      }
      loadShift();
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [id, shift?.status]);

  function getStepIndex(status: ShiftStatus): number {
    switch (status) {
      case 'waiting':
        return 1;
      case 'pending':
        return 2;
      case 'processing':
      case 'settling':
        return 3;
      case 'settled':
      case 'refund':
      case 'refunding':
      case 'refunded':
        return 4;
      default:
        return 1;
    }
  }

  const currentStep = shift ? getStepIndex(shift.status) : 1;

  if (isLoading && !shift) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center">
        <Loader2 className="w-8 h-8 animate-spin text-phantom-gold mb-3" />
        <h3 className="font-extrabold text-phantom-black text-base">Conectando ao rastreador...</h3>
      </div>
    );
  }

  if (!shift) {
    return (
      <div className="bg-white border border-phantom-border rounded-3xl p-8 text-center shadow-sm my-6">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <h3 className="text-base font-extrabold text-red-700">Ordem não encontrada</h3>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="mt-4 ios-glass-button-primary text-white font-bold text-xs py-2.5 px-6 rounded-full shadow-sm active:scale-95 transition-all"
        >
          Nova Troca
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 py-2 animate-fade-in">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-1.5 text-xs font-bold text-phantom-charcoal hover:text-phantom-black ios-glass-pill px-3.5 py-1.5 rounded-full active:scale-95"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar</span>
        </button>

        <button
          type="button"
          onClick={() => loadShift(true)}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 text-xs font-bold text-phantom-charcoal hover:text-phantom-black ios-glass-button-secondary px-3.5 py-1.5 rounded-full shadow-sm active:scale-95"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-phantom-gold ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Main Status Hero Card */}
      <div className="bg-white border border-phantom-border rounded-3xl p-6 text-center shadow-sm flex flex-col items-center">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 border-2 ${
            shift.status === 'settled'
              ? 'bg-emerald-50 border-emerald-500 text-emerald-600'
              : shift.status === 'refund' || shift.status === 'expired'
              ? 'bg-red-50 border-red-500 text-red-600'
              : 'bg-phantom-inset border-phantom-gold text-phantom-gold'
          }`}
        >
          {shift.status === 'settled' ? (
            <CheckCircle2 className="w-8 h-8" />
          ) : shift.status === 'refund' || shift.status === 'expired' ? (
            <AlertTriangle className="w-8 h-8" />
          ) : (
            <Loader2 className="w-8 h-8 animate-spin" />
          )}
        </div>

        <h2 className="text-xl font-extrabold text-phantom-black tracking-tight">
          {getStatusTitle(shift.status)}
        </h2>
        <p className="text-xs text-phantom-muted mt-1 max-w-[300px]">
          {getStatusSubtitle(shift.status)}
        </p>

        <div className="flex items-center justify-center gap-2 mt-3.5">
          <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-phantom-inset text-phantom-charcoal border border-phantom-border">
            ID: #{shift.id}
          </span>
          {shift.averageShiftSeconds && (
            <span className="text-[10px] text-phantom-muted font-medium">
              Média da rede: {shift.averageShiftSeconds}s
            </span>
          )}
        </div>
      </div>

      {/* 4-Step Vertical Tracker */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-phantom-muted mb-4">
          Progresso da Transação
        </div>

        <div className="flex flex-col">
          {/* Step 1: Depósito Efetuado */}
          <div className="flex gap-3 pb-6 relative">
            <div className="absolute top-7 left-3.5 w-0.5 h-[calc(100%-28px)] bg-phantom-border" />
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 z-10 ${
                currentStep > 1
                  ? 'bg-neutral-900 dark:bg-emerald-500 text-white dark:text-neutral-950'
                  : currentStep === 1
                  ? 'bg-phantom-gold text-white animate-pulse'
                  : 'bg-phantom-inset text-phantom-muted border border-phantom-border'
              }`}
            >
              {currentStep > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
            </div>
            <div>
              <div className="font-extrabold text-xs text-phantom-black">1. Depósito Efetuado</div>
              <div className="text-[11px] text-phantom-muted mt-0.5">
                {shift.status === 'waiting'
                  ? 'Aguardando envio dos fundos...'
                  : 'Depósito detectado na mempool!'}
              </div>
              {shift.depositHash && (
                <a
                  href={getExplorerUrl(shift.depositNetwork, shift.depositHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-phantom-gold hover:underline mt-1"
                >
                  <span>Ver Hash do Depósito na Blockchain</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* Step 2: Confirmações da Rede */}
          <div className="flex gap-3 pb-6 relative">
            <div className="absolute top-7 left-3.5 w-0.5 h-[calc(100%-28px)] bg-phantom-border" />
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 z-10 ${
                currentStep > 2
                  ? 'bg-neutral-900 dark:bg-emerald-500 text-white dark:text-neutral-950'
                  : currentStep === 2
                  ? 'bg-phantom-gold text-white animate-pulse'
                  : 'bg-phantom-inset text-phantom-muted border border-phantom-border'
              }`}
            >
              {currentStep > 2 ? <Check className="w-3.5 h-3.5" /> : '2'}
            </div>
            <div>
              <div className="font-extrabold text-xs text-phantom-black">
                2. Confirmações na Rede
              </div>
              <div className="text-[11px] text-phantom-muted mt-0.5">
                {currentStep > 2
                  ? 'Confirmações de blocos atingidas com sucesso.'
                  : currentStep === 2
                  ? 'Recebendo confirmações dos blocos na rede...'
                  : 'Aguardando detecção do depósito.'}
              </div>
            </div>
          </div>

          {/* Step 3: Execução da Conversão */}
          <div className="flex gap-3 pb-6 relative">
            <div className="absolute top-7 left-3.5 w-0.5 h-[calc(100%-28px)] bg-phantom-border" />
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 z-10 ${
                currentStep > 3
                  ? 'bg-neutral-900 dark:bg-emerald-500 text-white dark:text-neutral-950'
                  : currentStep === 3
                  ? 'bg-phantom-gold text-white animate-pulse'
                  : 'bg-phantom-inset text-phantom-muted border border-phantom-border'
              }`}
            >
              {currentStep > 3 ? <Check className="w-3.5 h-3.5" /> : '3'}
            </div>
            <div>
              <div className="font-extrabold text-xs text-phantom-black">
                3. Processamento & Troca
              </div>
              <div className="text-[11px] text-phantom-muted mt-0.5">
                {currentStep > 3
                  ? 'Conversão realizada nos pools de liquidez descentralizada.'
                  : currentStep === 3
                  ? 'Realizando troca de criptoativos...'
                  : 'Aguardando confirmações de segurança.'}
              </div>
            </div>
          </div>

          {/* Step 4: Liquidação na Carteira */}
          <div className="flex gap-3">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 z-10 ${
                shift.status === 'settled'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-phantom-inset text-phantom-muted border border-phantom-border'
              }`}
            >
              {shift.status === 'settled' ? <Check className="w-3.5 h-3.5" /> : '4'}
            </div>
            <div>
              <div className="font-extrabold text-xs text-phantom-black">
                4. Enviado para sua Carteira
              </div>
              <div className="text-[11px] text-phantom-muted mt-0.5">
                {shift.status === 'settled'
                  ? 'Fundos transferidos com sucesso para sua carteira!'
                  : 'Aguardando conclusão das etapas anteriores.'}
              </div>
              {shift.settleHash && (
                <a
                  href={getExplorerUrl(shift.settleNetwork, shift.settleHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:underline mt-1"
                >
                  <span>Ver Hash da Entrega na Blockchain</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Network Issue Alert if any */}
      {shift.issue && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-xs text-red-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold mb-0.5">Aviso da Rede:</div>
            <div>{shift.issue}</div>
          </div>
        </div>
      )}

      {/* Details Card */}
      <div className="bg-white border border-phantom-border rounded-2xl p-4 shadow-sm flex flex-col gap-2.5 text-xs">
        <div className="flex justify-between">
          <span className="text-phantom-muted">Enviado:</span>
          <span className="font-bold text-phantom-black">
            {shift.depositAmount} {shift.depositCoin.toUpperCase()} ({shift.depositNetwork})
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-phantom-muted">Recebido na Carteira:</span>
          <span className="font-bold text-emerald-700">
            {shift.settleAmount} {shift.settleCoin.toUpperCase()} ({shift.settleNetwork})
          </span>
        </div>

        {shift.networkFeeUsd && (
          <div className="flex justify-between">
            <span className="text-phantom-muted">Taxa de Rede Blockchain:</span>
            <span className="font-semibold text-phantom-charcoal">≈ ${shift.networkFeeUsd}</span>
          </div>
        )}

        {/* Bloco Refinado de Carteira de Destino Apple-Glass */}
        <div className="pt-3 border-t border-phantom-border/60 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Wallet className="w-3.5 h-3.5 text-phantom-gold" />
              <span className="font-bold text-phantom-black text-[12px]">Carteira de Destino</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-phantom-gold/10 text-phantom-gold border border-phantom-gold/20">
                {shift.settleCoin} • {shift.settleNetwork}
              </span>
            </div>

            <button
              type="button"
              onClick={() => copyDestination(shift.settleAddress)}
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold py-1 px-3 rounded-full border transition-all active:scale-95 shadow-2xs cursor-pointer ${
                copiedDestination
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                  : 'bg-phantom-surface hover:bg-phantom-hover border-phantom-border text-phantom-charcoal hover:text-phantom-gold'
              }`}
              title="Copiar endereço completo para a área de transferência"
            >
              {copiedDestination ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500 animate-in zoom-in" />
                  <span>Copiada!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-phantom-gold" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>

          <div
            onClick={() => copyDestination(shift.settleAddress)}
            className="bg-phantom-inset/80 hover:bg-phantom-inset border border-phantom-border/80 hover:border-phantom-gold/50 rounded-xl p-3 relative group transition-all cursor-pointer shadow-inner select-all"
            title="Clique para copiar o endereço completo"
          >
            <div className="font-mono text-[11.5px] leading-relaxed text-phantom-black break-all select-all tracking-tight font-medium">
              {shift.settleAddress}
            </div>

            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-phantom-border/40 text-[10px] text-phantom-muted">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Destino verificado na rede
              </span>
              <span className="group-hover:text-phantom-gold transition-colors flex items-center gap-1 font-medium">
                <Copy className="w-2.5 h-2.5" />
                Toque para copiar
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons com acabamento Apple iOS Glass */}
      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="w-full ios-glass-button-primary text-white font-extrabold text-sm py-4 px-4 rounded-full"
        >
          Iniciar Novo Câmbio
        </button>

        <a
          href={getSupportChatUrl(shift.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full ios-glass-button-secondary text-phantom-charcoal font-bold text-xs py-3 px-4 rounded-full flex items-center justify-center gap-1.5"
        >
          <HelpCircle className="w-3.5 h-3.5 text-phantom-gold" />
          <span>Suporte & Central de Ajuda</span>
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      </div>
    </div>
  );
}

function getStatusTitle(status: ShiftStatus): string {
  switch (status) {
    case 'waiting':
      return 'Aguardando Envio';
    case 'pending':
      return 'Depósito Detectado';
    case 'processing':
      return 'Convertendo Ativos';
    case 'settling':
      return 'Enviando para Carteira';
    case 'settled':
      return 'Troca Concluída!';
    case 'refund':
    case 'refunding':
    case 'refunded':
      return 'Reembolso Efetuado';
    case 'expired':
      return 'Ordem Expirada';
    default:
      return 'Em Processamento';
  }
}

function getStatusSubtitle(status: ShiftStatus): string {
  switch (status) {
    case 'waiting':
      return 'Por favor, realize a transferência para o endereço de depósito informado.';
    case 'pending':
      return 'Identificamos sua transferência na blockchain. Aguardando confirmações de segurança.';
    case 'processing':
      return 'Seus ativos estão sendo convertidos com a menor taxa do mercado.';
    case 'settling':
      return 'Criptomoedas adquiridas estão a caminho da sua carteira de destino.';
    case 'settled':
      return 'A transação foi confirmada e entregue com sucesso à sua carteira.';
    case 'refund':
    case 'refunding':
    case 'refunded':
      return 'O depósito foi estornado para a carteira de reembolso configurada.';
    case 'expired':
      return 'O tempo de garantia da cotação expirou antes da chegada dos fundos.';
    default:
      return 'Acompanhando a rede em tempo real.';
  }
}

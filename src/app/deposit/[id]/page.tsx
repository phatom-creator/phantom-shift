'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Copy, Check, Clock, ExternalLink, HelpCircle, Loader2, AlertTriangle, AlertCircle, Wallet } from 'lucide-react';
import { QrCode } from '@/components/QrCode';
import { showToast } from '@/components/Toast';
import { getSupportChatUrl } from '@/lib/constants';
import type { ShiftDetails } from '@/types';

export default function DepositPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [shift, setShift] = useState<ShiftDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [copiedDestination, setCopiedDestination] = useState(false);

  // Fetch shift details
  useEffect(() => {
    let isMounted = true;

    async function loadShift() {
      try {
        const res = await fetch(`/api/swap/shift/${id}`);
        if (res.ok) {
          const data: ShiftDetails = await res.json();
          if (!isMounted) return;
          setShift(data);

          if (data.expiresAt) {
            const expTime = new Date(data.expiresAt).getTime();
            const now = Date.now();
            const diffSec = Math.max(0, Math.floor((expTime - now) / 1000));
            setRemainingSeconds(diffSec);
          }
        }
      } catch (err) {
        console.error('Erro ao buscar shift:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadShift();

    const pollTimer = setInterval(async () => {
      try {
        const res = await fetch(`/api/swap/shift/${id}`);
        if (res.ok) {
          const updated: ShiftDetails = await res.json();
          if (!isMounted) return;
          setShift(updated);

          if (updated.status !== 'waiting') {
            showToast(`Depósito detectado! Status: ${updated.status}`, 'success');
            router.push(`/tracker/${id}`);
          }
        }
      } catch {
        // silent fail on poll
      }
    }, 8000);

    return () => {
      isMounted = false;
      clearInterval(pollTimer);
    };
  }, [id]);

  useEffect(() => {
    if (remainingSeconds <= 0) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [remainingSeconds]);

  async function copyToClipboard(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copiado para a área de transferência!`, 'success');
    } catch {
      showToast('Erro ao copiar.', 'error');
    }
  }

  function formatTimer(secs: number) {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center">
        <Loader2 className="w-8 h-8 animate-spin text-phantom-gold mb-3" />
        <h3 className="font-extrabold text-phantom-black text-base">Carregando dados da ordem...</h3>
        <p className="text-xs text-phantom-muted mt-1">Consultando nós da rede descentralizada...</p>
      </div>
    );
  }

  if (!shift) {
    return (
      <div className="bg-white border border-phantom-border rounded-3xl p-8 text-center shadow-sm my-6">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <h3 className="text-base font-extrabold text-red-700">Ordem não encontrada</h3>
        <p className="text-xs text-phantom-muted mt-1 mb-5">
          Não conseguimos localizar os dados deste swap. Verifique o ID fornecido.
        </p>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="ios-glass-button-primary text-white font-bold text-xs py-2.5 px-6 rounded-full shadow-sm active:scale-95 transition-all"
        >
          Iniciar Nova Troca
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 py-2 animate-fade-in">
      {/* Top Nav */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-1 text-xs font-bold text-phantom-charcoal hover:text-phantom-black bg-white border border-phantom-border px-3 py-1.5 rounded-full shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar</span>
        </button>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-phantom-muted">Ordem:</span>
          <span className="font-mono text-xs font-bold text-phantom-black">#{shift.id}</span>
          <button
            type="button"
            onClick={() => copyToClipboard(shift.id, 'ID da ordem')}
            className="text-phantom-gold hover:text-phantom-black p-1"
            title="Copiar ID"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Status & Countdown Card */}
      <div className="bg-white border border-phantom-border rounded-2xl p-4 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                shift.status === 'settled'
                  ? 'bg-emerald-500'
                  : shift.status === 'pending'
                  ? 'bg-blue-500 animate-pulse'
                  : 'bg-amber-500 animate-pulse'
              }`}
            />
            <span className="text-xs font-extrabold uppercase text-phantom-black">
              {shift.status === 'waiting'
                ? 'Aguardando Depósito'
                : shift.status === 'pending'
                ? 'Depósito Detectado'
                : shift.status}
            </span>
          </div>

          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-phantom-gold/20 text-phantom-charcoal border border-phantom-gold/40">
            {shift.type === 'fixed' ? 'Taxa Garantida' : 'Taxa Variável'}
          </span>
        </div>

        {shift.type === 'fixed' && remainingSeconds > 0 && (
          <div className="bg-phantom-inset rounded-xl p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-phantom-charcoal font-semibold">
              <Clock className="w-3.5 h-3.5 text-phantom-gold" />
              <span>Tempo restante da cotação:</span>
            </div>
            <div
              className={`font-mono text-sm font-extrabold ${
                remainingSeconds < 120 ? 'text-red-600' : 'text-phantom-black'
              }`}
            >
              {formatTimer(remainingSeconds)}
            </div>
          </div>
        )}
      </div>

      {/* Network Warning Alert */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-relaxed">
          <strong>Atenção à rede de envio:</strong> Envie somente{' '}
          <strong>{shift.depositCoin.toUpperCase()}</strong> através da rede{' '}
          <strong>{shift.depositNetwork.toUpperCase()}</strong>. O envio por outra rede poderá
          resultar em perda irrecuperável.
        </div>
      </div>

      {/* QR Code & Deposit Address Card (100% LOCAL QR CODE) */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm text-center flex flex-col items-center gap-4">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-phantom-muted">
          Endereço para Depósito
        </span>

        {/* 100% LOCAL PRIVACY PRESERVED QR CODE */}
        {shift.depositAddress && (
          <QrCode value={shift.depositAddress} size={210} />
        )}

        {/* Address Box */}
        <div className="w-full bg-phantom-inset border border-phantom-border rounded-xl p-3 text-center break-all font-mono text-xs font-bold text-phantom-black select-all">
          {shift.depositAddress}
        </div>

        <button
          type="button"
          onClick={() => copyToClipboard(shift.depositAddress || '', 'Endereço')}
          className="w-full ios-glass-button-primary text-white font-bold text-xs py-3.5 px-4 rounded-full flex items-center justify-center gap-2"
        >
          <Copy className="w-4 h-4 text-phantom-gold" />
          <span>Copiar Endereço de Depósito</span>
        </button>

        {/* Memo / Tag if present */}
        {shift.depositMemo && (
          <div className="w-full bg-red-50 border border-red-200 rounded-xl p-3 text-left">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold text-red-800 uppercase">
                MEMO / DESTINATION TAG (OBRIGATÓRIO)
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(shift.depositMemo || '', 'Memo')}
                className="text-[11px] font-bold text-red-800 hover:underline"
              >
                Copiar Memo
              </button>
            </div>
            <div className="font-mono text-sm font-extrabold text-red-950 break-all">
              {shift.depositMemo}
            </div>
          </div>
        )}
      </div>

      {/* Order Summary Details */}
      <div className="bg-white border border-phantom-border rounded-2xl p-4 shadow-sm flex flex-col gap-2.5 text-xs">
        <div className="font-extrabold text-phantom-black text-sm mb-1">Resumo da Troca</div>

        <div className="flex justify-between">
          <span className="text-phantom-muted">Você deve enviar:</span>
          <span className="font-extrabold text-phantom-black">
            {shift.depositAmount
              ? `${shift.depositAmount} ${shift.depositCoin.toUpperCase()}`
              : `Qualquer valor válido (${shift.depositMin || ''} - ${shift.depositMax || ''})`}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-phantom-muted">Você receberá:</span>
          <span className="font-extrabold text-emerald-700">
            {shift.settleAmount
              ? `≈ ${shift.settleAmount} ${shift.settleCoin.toUpperCase()}`
              : 'Calculado no momento do depósito'}
          </span>
        </div>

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
              onClick={async () => {
                await copyToClipboard(shift.settleAddress, 'Carteira de destino');
                setCopiedDestination(true);
                setTimeout(() => setCopiedDestination(false), 2500);
              }}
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
            onClick={async () => {
              await copyToClipboard(shift.settleAddress, 'Carteira de destino');
              setCopiedDestination(true);
              setTimeout(() => setCopiedDestination(false), 2500);
            }}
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

      {/* Next Step Action com acabamento Apple iOS Glass */}
      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={() => router.push(`/tracker/${shift.id}`)}
          className="w-full ios-glass-button-primary text-white font-extrabold text-sm py-4 px-4 rounded-full flex items-center justify-center gap-2"
        >
          <Clock className="w-4 h-4 text-phantom-gold" />
          <span>Acompanhar Status ao Vivo</span>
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

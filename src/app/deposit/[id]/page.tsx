'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Copy, Check, Clock, ExternalLink, HelpCircle, Loader2, AlertTriangle, AlertCircle } from 'lucide-react';
import { QrCode } from '@/components/QrCode';
import { showToast } from '@/components/Toast';
import { getSupportChatUrl } from '@/lib/constants';
import { useLanguage } from '@/context/LanguageContext';
import type { ShiftDetails } from '@/types';

export default function DepositPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { t } = useLanguage();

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
        <h3 className="font-extrabold text-phantom-black text-base">{t('loadingOrderData')}</h3>
        <p className="text-xs text-phantom-muted mt-1">{t('queryingNodes')}</p>
      </div>
    );
  }

  if (!shift) {
    return (
      <div className="bg-white border border-phantom-border rounded-3xl p-8 text-center shadow-sm my-6">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <h3 className="text-base font-extrabold text-red-700">{t('orderNotFound')}</h3>
        <p className="text-xs text-phantom-muted mt-1 mb-5">
          {t('orderNotFoundDesc')}
        </p>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="ios-glass-button-primary text-white font-bold text-xs py-2.5 px-6 rounded-full shadow-sm active:scale-95 transition-all"
        >
          {t('startNewSwap')}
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
          <span>{t('back')}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-phantom-muted">{t('order')}:</span>
          <span className="font-mono text-xs font-bold text-phantom-black">#{shift.id}</span>
          <button
            type="button"
            onClick={() => copyToClipboard(shift.id, t('order'))}
            className="text-phantom-gold hover:text-phantom-black p-1"
            title={t('copyId')}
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
                ? t('waitingDeposit')
                : shift.status === 'pending'
                ? t('depositDetected')
                : shift.status}
            </span>
          </div>

          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-phantom-gold/20 text-phantom-charcoal border border-phantom-gold/40">
            {shift.type === 'fixed' ? t('guaranteedRate') : t('variableRate')}
          </span>
        </div>

        {shift.type === 'fixed' && remainingSeconds > 0 && (
          <div className="bg-phantom-inset rounded-xl p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-phantom-charcoal font-semibold">
              <Clock className="w-3.5 h-3.5 text-phantom-gold" />
              <span>{t('rateTimeRemaining')}</span>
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
          <strong>{t('networkWarningTitle')}</strong> {t('networkWarningDesc')} (
          <strong>{shift.depositCoin.toUpperCase()}</strong> •{' '}
          <strong>{shift.depositNetwork.toUpperCase()}</strong>)
        </div>
      </div>

      {/* QR Code & Deposit Address Card (100% LOCAL QR CODE) */}
      <div className="bg-white border border-phantom-border rounded-3xl p-5 shadow-sm text-center flex flex-col items-center gap-4">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-phantom-muted">
          {t('depositAddressTitle')}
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
          onClick={() => copyToClipboard(shift.depositAddress || '', t('depositAddressTitle'))}
          className="w-full ios-glass-button-primary text-white font-bold text-xs py-3.5 px-4 rounded-full flex items-center justify-center gap-2"
        >
          <Copy className="w-4 h-4 text-phantom-gold" />
          <span>{t('copyDepositAddress')}</span>
        </button>

        {/* Memo / Tag if present */}
        {shift.depositMemo && (
          <div className="w-full bg-red-50 border border-red-200 rounded-xl p-3 text-left">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold text-red-800 uppercase">
                {t('memoRequiredHeader')}
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(shift.depositMemo || '', 'Memo')}
                className="text-[11px] font-bold text-red-800 hover:underline"
              >
                {t('copyMemo')}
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
        <div className="font-extrabold text-phantom-black text-sm mb-1">{t('swapSummary')}</div>

        <div className="flex justify-between">
          <span className="text-phantom-muted">{t('youMustSend')}</span>
          <span className="font-extrabold text-phantom-black">
            {shift.depositAmount
              ? `${shift.depositAmount} ${shift.depositCoin.toUpperCase()}`
              : `${t('anyValidAmount')} (${shift.depositMin || ''} - ${shift.depositMax || ''})`}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-phantom-muted">{t('youWillReceive')}</span>
          <span className="font-extrabold text-emerald-700">
            {shift.settleAmount
              ? `≈ ${shift.settleAmount} ${shift.settleCoin.toUpperCase()}`
              : t('calculatedAtDeposit')}
          </span>
        </div>

        <div className="pt-2 border-t border-phantom-border/60 flex flex-col gap-1.5">
          <div className="flex justify-between items-center">
            <span className="text-phantom-muted">{t('destinationWallet')}</span>
            <button
              type="button"
              onClick={async () => {
                await copyToClipboard(shift.settleAddress, t('destinationWallet'));
                setCopiedDestination(true);
                setTimeout(() => setCopiedDestination(false), 2500);
              }}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-phantom-gold hover:opacity-80 transition-opacity cursor-pointer"
            >
              {copiedDestination ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">{t('copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t('copyWallet')}</span>
                </>
              )}
            </button>
          </div>
          <div className="bg-phantom-inset border border-phantom-border/70 rounded-xl p-2.5 font-mono text-[11px] text-phantom-black break-all select-all leading-relaxed shadow-inner">
            {shift.settleAddress}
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
          <span>{t('trackLiveStatus')}</span>
        </button>

        <a
          href={getSupportChatUrl(shift.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full ios-glass-button-secondary text-phantom-charcoal font-bold text-xs py-3 px-4 rounded-full flex items-center justify-center gap-1.5"
        >
          <HelpCircle className="w-3.5 h-3.5 text-phantom-gold" />
          <span>{t('supportAndHelp')}</span>
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowDownUp,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Loader2,
  Lock,
  Zap,
  TrendingUp,
  AlertCircle,
  AlertTriangle,
} from 'lucide-react';
import { TokenModal } from '@/components/TokenModal';
import { showToast } from '@/components/Toast';
import { validateCryptoAddress, parseSideShiftError } from '@/lib/validator';
import { getStoredRefunds, saveStoredShift } from '@/lib/storage';
import { getCoinIconUrl } from '@/lib/constants';
import { getRecommendedDepositAmount } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { MemoTagBadge } from '@/components/MemoTutorialModal';
import type { Coin, Pair, QuoteResponse, ShiftDetails } from '@/types';

export default function SwapPage() {
  const router = useRouter();
  const { t } = useLanguage();

  // Mode: Fixed (Taxa Fixa) vs Variable (Taxa Variável)
  const [isFixedRate, setIsFixedRate] = useState(true);

  // Coins list & Modal state
  const [coins, setCoins] = useState<Coin[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSelectingDeposit, setIsSelectingDeposit] = useState(true);

  // Selected Coins & Amounts
  const [depositCoin, setDepositCoin] = useState('btc');
  const [depositNetwork, setDepositNetwork] = useState('bitcoin');
  const [depositAmount, setDepositAmount] = useState('0.0004');
  const isUserEditedAmountRef = useRef(false);
  const isMinSelectedRef = useRef(false);

  const [settleCoin, setSettleCoin] = useState('usdt');
  const [settleNetwork, setSettleNetwork] = useState('tron');
  const [estimatedSettleAmount, setEstimatedSettleAmount] = useState('0');

  // Pair & Quote
  const [pair, setPair] = useState<Pair | null>(null);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Addresses
  const [settleAddress, setSettleAddress] = useState('');
  const [settleMemo, setSettleMemo] = useState('');
  const [refundAddress, setRefundAddress] = useState('');
  const [showRefund, setShowRefund] = useState(false);

  // State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [invertRotation, setInvertRotation] = useState(0);

  // Check if settle coin requires memo
  const requiresMemo =
    coins.find((c) => c.coin.toLowerCase() === settleCoin.toLowerCase())?.hasMemo || false;

  // Address validation
  const validation = settleAddress.trim()
    ? validateCryptoAddress(settleAddress, settleCoin, settleNetwork)
    : { isValid: false };

  // Fetch coins list
  useEffect(() => {
    async function loadCoins() {
      try {
        const res = await fetch('/api/swap/coins');
        if (res.ok) {
          const data: Coin[] = await res.json();
          setCoins(data);
        }
      } catch (err) {
        console.error('Erro ao buscar moedas:', err);
      }
    }
    loadCoins();
  }, []);

  // Preload default refund address from localStorage
  useEffect(() => {
    const saved = getStoredRefunds();
    const dCoin = depositCoin.toLowerCase();
    if (dCoin === 'sol' && saved.sol) setRefundAddress(saved.sol);
    else if (dCoin === 'btc' && saved.btc) setRefundAddress(saved.btc);
    else if (saved.evm) setRefundAddress(saved.evm);
  }, [depositCoin]);

  // Refresh Pair & Calculate Estimate (suporta atualização em segundo plano)
  const refreshRate = useCallback(async (isBackground = false) => {
    setErrorMessage(null);
    if (!isBackground) {
      setIsCalculating(true);
    }

    try {
      const pairUrl = `/api/swap/pair?fromCoin=${depositCoin}&fromNetwork=${depositNetwork}&toCoin=${settleCoin}&toNetwork=${settleNetwork}`;
      const pairRes = await fetch(pairUrl);

      if (pairRes.ok) {
        const pairData: Pair = await pairRes.json();
        setPair(pairData);

        let cleanAmt = depositAmount.replace(',', '.');

        // Se o usuário selecionou expressamente o valor mínimo, atualiza dinamicamente com o novo mínimo exato da rede
        if (isMinSelectedRef.current && pairData.min) {
          cleanAmt = pairData.min;
          setDepositAmount(pairData.min);
        } else if (!isUserEditedAmountRef.current && pairData.min) {
          // Se o usuário ainda não editou nada, aplica o valor sugerido com margem de segurança
          cleanAmt = getRecommendedDepositAmount(pairData.min);
          setDepositAmount(cleanAmt);
        }

        const depAmtNum = parseFloat(cleanAmt);
        const rateNum = parseFloat(pairData.rate);

        if (!isNaN(depAmtNum) && depAmtNum > 0 && !isNaN(rateNum)) {
          // If Fixed Rate mode, request guaranteed quote from server
          if (isFixedRate) {
            try {
              const quoteRes = await fetch('/api/swap/quote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  depositCoin,
                  depositNetwork,
                  settleCoin,
                  settleNetwork,
                  depositAmount: cleanAmt,
                }),
              });

              if (quoteRes.ok) {
                const quoteData: QuoteResponse = await quoteRes.json();
                setQuote(quoteData);
                setEstimatedSettleAmount(quoteData.settleAmount);
                setIsCalculating(false);
                return;
              }
            } catch (qErr) {
              console.warn('Erro ao obter cotação fixa garantida:', qErr);
            }
          }

          // Fallback to pair calculation
          const est = depAmtNum * rateNum;
          setEstimatedSettleAmount(est > 1 ? est.toFixed(4) : est.toFixed(6));
        }
      } else {
        setPair(null);
        setEstimatedSettleAmount('0');
      }
    } catch (err) {
      console.error('Erro ao atualizar taxa:', err);
    } finally {
      setIsCalculating(false);
    }
  }, [depositCoin, depositNetwork, settleCoin, settleNetwork, depositAmount, isFixedRate]);

  // Debounce para digitação do usuário ou troca de moeda
  useEffect(() => {
    const timer = setTimeout(() => {
      refreshRate(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [refreshRate]);

  // Polling recorrente dinâmico a cada 10 segundos para cotações e limites em tempo real
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isSubmitting) {
        refreshRate(true);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [refreshRate, isSubmitting]);

  // Invert coins with fluid rotation
  function handleInvert() {
    isUserEditedAmountRef.current = false;
    isMinSelectedRef.current = false;
    setInvertRotation((prev) => prev + 180);
    setQuote(null);
    const tempC = depositCoin;
    const tempN = depositNetwork;
    setDepositCoin(settleCoin);
    setDepositNetwork(settleNetwork);
    setSettleCoin(tempC);
    setSettleNetwork(tempN);
  }

  // Handle Token Selected from Modal
  function handleTokenSelect(coin: Coin, network: string) {
    setQuote(null);
    if (isSelectingDeposit) {
      isUserEditedAmountRef.current = false;
      isMinSelectedRef.current = false;
      setDepositCoin(coin.coin);
      setDepositNetwork(network);
    } else {
      setSettleCoin(coin.coin);
      setSettleNetwork(network);
    }
  }

  // Paste address from clipboard
  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setSettleAddress(text.trim());
        showToast('Endereço colado com sucesso!', 'success');
      }
    } catch {
      showToast('Permissão de colagem negada pelo navegador.', 'error');
    }
  }

  // Execute Swap Creation
  async function handleSwap() {
    setErrorMessage(null);

    if (!settleAddress.trim()) {
      setErrorMessage('Por favor, insira o endereço de destino da sua carteira.');
      return;
    }

    const val = validateCryptoAddress(settleAddress, settleCoin, settleNetwork);
    if (!val.isValid) {
      setErrorMessage(val.warningMessage || 'Endereço de destino inválido para esta moeda/rede.');
      return;
    }

    const cleanDepositAmount = depositAmount.replace(',', '.').trim();
    const depNum = parseFloat(cleanDepositAmount);
    if (isNaN(depNum) || depNum <= 0) {
      setErrorMessage('Insira uma quantidade de envio válida maior que zero.');
      return;
    }

    if (pair && parseFloat(pair.min) > 0 && depNum < parseFloat(pair.min)) {
      setErrorMessage(`O valor mínimo para troca é de ${pair.min} ${depositCoin.toUpperCase()}.`);
      return;
    }

    if (pair && parseFloat(pair.max) > 0 && depNum > parseFloat(pair.max)) {
      setErrorMessage(`O valor máximo permitido é de ${pair.max} ${depositCoin.toUpperCase()}.`);
      return;
    }

    setIsSubmitting(true);

    try {
      let createdShift: ShiftDetails;

      if (isFixedRate) {
        // Garante SEMPRE uma cotação instantânea e atualizada para o par e montante atuais
        const qRes = await fetch('/api/swap/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            depositCoin,
            depositNetwork,
            settleCoin,
            settleNetwork,
            depositAmount: cleanDepositAmount,
          }),
        });

        if (!qRes.ok) {
          const qErrData = await qRes.json().catch(() => ({}));
          throw new Error(qErrData.error || 'Não foi possível gerar a cotação fixa no momento.');
        }

        const freshQuote: QuoteResponse = await qRes.json();

        const res = await fetch('/api/swap/fixed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quoteId: freshQuote.id,
            settleAddress: settleAddress.trim(),
            refundAddress: refundAddress.trim() || undefined,
            settleMemo: settleMemo.trim() || undefined,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Falha ao registrar a ordem fixa.');
        }

        createdShift = await res.json();
      } else {
        const res = await fetch('/api/swap/variable', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            depositCoin,
            depositNetwork,
            settleCoin,
            settleNetwork,
            depositAmount: cleanDepositAmount,
            settleAddress: settleAddress.trim(),
            refundAddress: refundAddress.trim() || undefined,
            settleMemo: settleMemo.trim() || undefined,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Falha ao registrar a ordem variável.');
        }

        createdShift = await res.json();
      }

      if (createdShift && createdShift.id) {
        saveStoredShift({
          shiftId: createdShift.id,
          type: createdShift.type,
          depositCoin: createdShift.depositCoin,
          depositNetwork: createdShift.depositNetwork,
          depositAmount: createdShift.depositAmount || cleanDepositAmount,
          settleCoin: createdShift.settleCoin,
          settleNetwork: createdShift.settleNetwork,
          settleAmount: createdShift.settleAmount || estimatedSettleAmount,
          settleAddress: createdShift.settleAddress,
          depositAddress: createdShift.depositAddress,
          depositMemo: createdShift.depositMemo,
          status: createdShift.status,
          rate: createdShift.rate,
          createdAt: new Date().toISOString(),
          expiresAt: createdShift.expiresAt,
        });

        showToast('Ordem criada com sucesso!', 'success');
        router.push(`/deposit/${createdShift.id}`);
      }
    } catch (err: any) {
      setErrorMessage(parseSideShiftError(err.message || err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 py-2">
      {/* Rate Mode Toggle: Taxa Fixa vs Taxa Variável com Apple iOS Glass & Framer Motion Sliding Pill */}
      <div className="ios-glass-pill p-1 rounded-full grid grid-cols-2 gap-1 relative">
        <button
          type="button"
          onClick={() => setIsFixedRate(true)}
          className="relative py-2 px-3 rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1.5 active:scale-95 select-none"
        >
          {isFixedRate && (
            <motion.div
              layoutId="rateModePill"
              className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-sm"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            />
          )}
          <span className={`relative z-10 flex items-center justify-center gap-1.5 ${isFixedRate ? 'text-white' : 'text-phantom-charcoal hover:text-phantom-black'}`}>
            <Lock className="w-3.5 h-3.5 text-phantom-gold" />
            <span>{t('fixedRate')}</span>
            <span className="text-[10px] opacity-75 font-medium">{t('fixedRateTime')}</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsFixedRate(false)}
          className="relative py-2 px-3 rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1.5 active:scale-95 select-none"
        >
          {!isFixedRate && (
            <motion.div
              layoutId="rateModePill"
              className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-sm"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            />
          )}
          <span className={`relative z-10 flex items-center justify-center gap-1.5 ${!isFixedRate ? 'text-white' : 'text-phantom-charcoal hover:text-phantom-black'}`}>
            <Zap className="w-3.5 h-3.5 text-phantom-gold" />
            <span>{t('variableRate')}</span>
            <span className="text-[10px] opacity-75 font-medium">{t('variableRateMarket')}</span>
          </span>
        </button>
      </div>

      {/* Cards Container */}
      <div className="relative flex flex-col gap-2">
        {/* Card: Você Envia */}
        <div className="bg-white border border-phantom-border rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-phantom-muted">
              {t('youSend')}
            </span>
            {pair && (
              <div className="text-[11px] text-phantom-muted flex items-center gap-1.5">
                <span>
                  {t('min')}:{' '}
                  <button
                    type="button"
                    onClick={() => {
                      isMinSelectedRef.current = true;
                      isUserEditedAmountRef.current = true;
                      setDepositAmount(pair.min);
                    }}
                    title={t('min')}
                    className="font-bold text-phantom-gold hover:underline cursor-pointer"
                  >
                    {pair.min}
                  </button>
                </span>
                <span>•</span>
                <span>
                  {t('max')}:{' '}
                  <button
                    type="button"
                    onClick={() => {
                      isMinSelectedRef.current = false;
                      isUserEditedAmountRef.current = true;
                      setDepositAmount(pair.max);
                    }}
                    title={t('max')}
                    className="font-bold text-phantom-gold hover:underline cursor-pointer"
                  >
                    {pair.max}
                  </button>
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setIsSelectingDeposit(true);
                setIsModalOpen(true);
              }}
              className="group token-select-pill py-2 pl-2 pr-3.5 flex items-center gap-2.5 active:scale-95 transition-all select-none"
            >
              <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-black/5 dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/15">
                <img
                  src={getCoinIconUrl(depositCoin, depositNetwork)}
                  alt={depositCoin}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).setAttribute('src', '/favicon.png');
                  }}
                />
              </div>
              <div className="text-left flex flex-col justify-center">
                <div className="font-extrabold text-[15px] text-phantom-black leading-tight tracking-tight flex items-center gap-1">
                  <span>{depositCoin.toUpperCase()}</span>
                </div>
                <div className="text-[10px] font-medium text-phantom-muted capitalize leading-none tracking-tight">
                  {depositNetwork}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-phantom-muted group-hover:text-phantom-black transition-colors ml-0.5" strokeWidth={2.5} />
            </button>

            <div className="flex-1 text-right">
              <input
                type="number"
                step="any"
                value={depositAmount}
                onChange={(e) => {
                  setDepositAmount(e.target.value);
                  isUserEditedAmountRef.current = true;
                  isMinSelectedRef.current = false;
                }}
                placeholder="0.0"
                className="w-full text-right text-2xl font-extrabold text-phantom-black bg-transparent outline-none tracking-tight placeholder:text-phantom-muted [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
            </div>
          </div>
        </div>

        {/* Floating Center Invert Button com animação fluida de mola elástica */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <motion.button
            type="button"
            onClick={handleInvert}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.88 }}
            title="Inverter Moedas"
            className="w-11 h-11 rounded-full ios-glass-button-secondary border border-white/90 dark:border-white/15 shadow-elevated flex items-center justify-center text-phantom-black dark:text-white select-none transition-colors"
          >
            <motion.div
              animate={{ rotate: invertRotation }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 24,
                mass: 0.8,
              }}
              className="flex items-center justify-center"
            >
              <ArrowDownUp className="w-4 h-4 text-phantom-gold" strokeWidth={2.5} />
            </motion.div>
          </motion.button>
        </div>

        {/* Card: Você Recebe */}
        <div className="bg-white border border-phantom-border rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-phantom-muted">
              {t('youReceive')}
            </span>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 tracking-tight shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {t('bestRate')}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setIsSelectingDeposit(false);
                setIsModalOpen(true);
              }}
              className="group token-select-pill py-2 pl-2 pr-3.5 flex items-center gap-2.5 active:scale-95 transition-all select-none"
            >
              <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-black/5 dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/15">
                <img
                  src={getCoinIconUrl(settleCoin, settleNetwork)}
                  alt={settleCoin}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLElement).setAttribute('src', '/favicon.png');
                  }}
                />
              </div>
              <div className="text-left flex flex-col justify-center">
                <div className="font-extrabold text-[15px] text-phantom-black leading-tight tracking-tight flex items-center gap-1">
                  <span>{settleCoin.toUpperCase()}</span>
                </div>
                <div className="text-[10px] font-medium text-phantom-muted capitalize leading-none tracking-tight">
                  {settleNetwork}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-phantom-muted group-hover:text-phantom-black transition-colors ml-0.5" strokeWidth={2.5} />
            </button>

            <div className="flex-1 text-right">
              <div className="text-2xl font-extrabold text-phantom-black tracking-tight">
                {isCalculating ? (
                  <span className="text-sm font-semibold text-phantom-muted">{t('calculating')}</span>
                ) : (
                  estimatedSettleAmount || '0.0'
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rate Info Bar */}
      {pair && (
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-phantom-inset border border-phantom-border rounded-xl text-xs font-semibold text-phantom-charcoal">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-phantom-gold" />
            <span>{t('currentRate')}</span>
          </div>
          <div className="font-mono font-bold text-phantom-black flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              1 {depositCoin.toUpperCase()} ≈ {parseFloat(pair.rate).toFixed(6)} {settleCoin.toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* Recipient Address Input */}
      <div className="bg-white border border-phantom-border rounded-2xl p-4 shadow-sm flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-xs font-extrabold text-phantom-black">
              {t('destinationAddress')} ({settleCoin.toUpperCase()})
            </label>
            {settleAddress.trim() && validation.isValid && (
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                <Check className="w-3 h-3" /> {t('valid')}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handlePaste}
            className="text-xs font-bold text-phantom-gold hover:text-phantom-black flex items-center gap-1 transition-colors"
          >
            <Copy className="w-3 h-3" />
            {t('paste')}
          </button>
        </div>

        <input
          type="text"
          value={settleAddress}
          onChange={(e) => setSettleAddress(e.target.value)}
          placeholder={`${t('pasteWalletAddress')} ${settleNetwork}...`}
          className="w-full bg-phantom-inset border border-phantom-border rounded-xl px-3.5 py-2.5 text-xs font-mono font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold transition-colors"
        />

        {settleAddress.trim() && !validation.isValid && validation.warningMessage && (
          <div className="text-[11px] font-semibold text-red-600 flex items-center gap-1 mt-0.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validation.warningMessage}</span>
          </div>
        )}

        {/* Memo / Destination Tag field if required */}
        {requiresMemo && (
          <div className="mt-2 pt-2 border-t border-phantom-border flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300">
              <div className="flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{t('memoRequiredAlert')}</span>
              </div>
              <MemoTagBadge />
            </div>
            <input
              type="text"
              value={settleMemo}
              onChange={(e) => setSettleMemo(e.target.value)}
              placeholder={t('memoPlaceholder')}
              className="w-full bg-phantom-inset border border-phantom-border rounded-xl px-3.5 py-2 text-xs font-mono font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold"
            />
          </div>
        )}
      </div>

      {/* Security: Refund Address (Collapsible) */}
      <div className="bg-white border border-phantom-border rounded-2xl p-3.5 shadow-sm">
        <button
          type="button"
          onClick={() => setShowRefund(!showRefund)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-phantom-gold" />
            <span className="text-xs font-extrabold text-phantom-black">
              {t('refundAddress')}
            </span>
            <span className="text-[10px] text-phantom-muted">({t('recommended')})</span>
          </div>
          {showRefund ? (
            <ChevronUp className="w-4 h-4 text-phantom-muted" />
          ) : (
            <ChevronDown className="w-4 h-4 text-phantom-muted" />
          )}
        </button>

        {showRefund && (
          <div className="mt-2.5 pt-2.5 border-t border-phantom-border flex flex-col gap-1.5 animate-fade-in">
            <p className="text-[11px] text-phantom-muted leading-relaxed">
              {t('refundDesc')}
            </p>
            <input
              type="text"
              value={refundAddress}
              onChange={(e) => setRefundAddress(e.target.value)}
              placeholder={`${t('refundPlaceholder')} (${depositCoin.toUpperCase()})...`}
              className="w-full bg-phantom-inset border border-phantom-border rounded-xl px-3.5 py-2 text-xs font-mono font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold"
            />
          </div>
        )}
      </div>

      {/* Error Message Alert */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Action Button com acabamento Apple iOS Frosted Dark Glass */}
      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={handleSwap}
          disabled={isSubmitting}
          className="w-full ios-glass-button-primary text-white font-extrabold py-4 px-4 rounded-full flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm active:scale-[0.98]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-phantom-gold" />
              <span>{t('generatingOrder')}</span>
            </>
          ) : (
            <>
              <ArrowDownUp className="w-4 h-4 text-phantom-gold" />
              <span>
                {isFixedRate ? t('actionFixedSwap') : t('actionVariableSwap')}
              </span>
            </>
          )}
        </button>

        <p className="text-center text-[10px] text-phantom-muted">
          {t('swapTagline')}
        </p>
      </div>

      {/* Token Selector Modal */}
      <TokenModal
        isOpen={isModalOpen}
        title={isSelectingDeposit ? t('sendFromCoin') : t('receiveToCoin')}
        coins={coins}
        forDeposit={isSelectingDeposit}
        onSelect={handleTokenSelect}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}

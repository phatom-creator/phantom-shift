'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Trash2, Globe, Clock, Loader2, RefreshCw } from 'lucide-react';
import { getStoredShifts, clearStoredShifts } from '@/lib/storage';
import { showToast } from '@/components/Toast';
import { getCoinIconUrl } from '@/lib/constants';
import { useLanguage } from '@/context/LanguageContext';
import type { UserOrderHistoryItem, RecentShift } from '@/types';

export default function HistoryPage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'local' | 'global'>('local');
  const [localOrders, setLocalOrders] = useState<UserOrderHistoryItem[]>([]);
  const [globalShifts, setGlobalShifts] = useState<RecentShift[]>([]);
  const [isLoadingGlobal, setIsLoadingGlobal] = useState(false);
  const [isRefreshingGlobal, setIsRefreshingGlobal] = useState(false);

  useEffect(() => {
    setLocalOrders(getStoredShifts());
  }, []);

  async function loadGlobalFeed(isManual = false) {
    if (isManual) setIsRefreshingGlobal(true);
    else setIsLoadingGlobal(true);

    try {
      // Force non-cached request
      const res = await fetch(`/api/swap/recent?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        setGlobalShifts(data);
        if (isManual) {
          showToast('Feed global atualizado!', 'success');
        }
      }
    } catch (err) {
      console.error('Erro ao buscar feed global:', err);
    } finally {
      setIsLoadingGlobal(false);
      setIsRefreshingGlobal(false);
    }
  }

  function handleTabChange(tab: 'local' | 'global') {
    setActiveTab(tab);
    if (tab === 'global') {
      loadGlobalFeed();
    }
  }

  function handleClear() {
    clearStoredShifts();
    setLocalOrders([]);
    showToast('Histórico local excluído.', 'info');
  }

  return (
    <div className="flex flex-col gap-4 py-2 animate-fade-in">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-phantom-black tracking-tight">{t('activityTitle')}</h2>
          <p className="text-xs text-phantom-muted mt-0.5">
            {t('activitySubtitle')}
          </p>
        </div>

        {activeTab === 'local' && localOrders.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-800"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('clear')}</span>
          </button>
        )}

        {activeTab === 'global' && (
          <button
            type="button"
            onClick={() => loadGlobalFeed(true)}
            disabled={isRefreshingGlobal}
            className="flex items-center gap-1.5 text-xs font-bold text-phantom-charcoal hover:text-phantom-black ios-glass-button-secondary px-3.5 py-1.5 rounded-full shadow-sm active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-phantom-gold ${isRefreshingGlobal ? 'animate-spin' : ''}`} />
            <span>{t('refresh')}</span>
          </button>
        )}
      </div>

      {/* Tab Switcher com Apple iOS Glass & Framer Motion Sliding Pill */}
      <div className="ios-glass-pill p-1 rounded-full grid grid-cols-2 gap-1 relative">
        <button
          type="button"
          onClick={() => handleTabChange('local')}
          className="relative py-2 px-3 rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1.5 active:scale-95 select-none"
        >
          {activeTab === 'local' && (
            <motion.div
              layoutId="historyTabPill"
              className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-sm"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            />
          )}
          <span className={`relative z-10 flex items-center justify-center gap-1.5 ${activeTab === 'local' ? 'text-white' : 'text-phantom-charcoal hover:text-phantom-black'}`}>
            <Clock className="w-3.5 h-3.5 text-phantom-gold" />
            <span>{t('mySwaps')} ({localOrders.length})</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('global')}
          className="relative py-2 px-3 rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1.5 active:scale-95 select-none"
        >
          {activeTab === 'global' && (
            <motion.div
              layoutId="historyTabPill"
              className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-sm"
              transition={{ type: 'spring', stiffness: 450, damping: 32 }}
            />
          )}
          <span className={`relative z-10 flex items-center justify-center gap-1.5 ${activeTab === 'global' ? 'text-white' : 'text-phantom-charcoal hover:text-phantom-black'}`}>
            <Globe className="w-3.5 h-3.5 text-phantom-gold" />
            <span>{t('globalFeed')}</span>
          </span>
        </button>
      </div>

      {/* Content */}
      {activeTab === 'local' ? (
        localOrders.length === 0 ? (
          <div className="bg-white border border-phantom-border rounded-3xl p-8 text-center shadow-sm my-4">
            <Clock className="w-8 h-8 text-phantom-muted mx-auto mb-2" />
            <h3 className="font-extrabold text-sm text-phantom-black">{t('noHistory')}</h3>
            <p className="text-xs text-phantom-muted mt-1 max-w-[280px] mx-auto">
              {t('noHistorySub')}
            </p>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="mt-5 ios-glass-button-primary text-white font-bold text-xs py-2.5 px-6 rounded-full shadow-sm active:scale-95 transition-all"
            >
              {t('makeFirstSwap')}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {localOrders.map((order, idx) => (
              <motion.div
                key={order.shiftId}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-15px' }}
                transition={{ duration: 0.25, ease: 'easeOut', delay: Math.min(idx * 0.03, 0.2) }}
                onClick={() => router.push(`/tracker/${order.shiftId}`)}
                className="bg-white dark:bg-phantom-surface border border-phantom-border rounded-2xl p-4 shadow-sm hover:border-phantom-gold/60 cursor-pointer transition-all active:scale-[0.98]"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-phantom-black">
                      #{order.shiftId}
                    </span>
                    <span className="text-[10px] text-phantom-muted">
                      {new Date(order.createdAt).toLocaleDateString(language, {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                      order.status === 'settled'
                        ? 'bg-emerald-100 text-emerald-800'
                        : order.status === 'refund'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {order.status === 'settled'
                      ? t('completed')
                      : order.status === 'waiting'
                      ? t('waiting')
                      : order.status === 'pending'
                      ? t('inMempool')
                      : order.status}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={getCoinIconUrl(order.depositCoin, order.depositNetwork)}
                      alt={order.depositCoin}
                      className="w-7 h-7 rounded-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).setAttribute('src', '/favicon.png');
                      }}
                    />
                    <div>
                      <div className="font-extrabold text-xs text-phantom-black">
                        {order.depositAmount} {order.depositCoin.toUpperCase()}
                      </div>
                      <div className="text-[10px] text-phantom-muted">{order.depositNetwork}</div>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-phantom-gold" />

                  <div className="flex items-center gap-2 text-right">
                    <div>
                      <div className="font-extrabold text-xs text-emerald-700">
                        {order.settleAmount} {order.settleCoin.toUpperCase()}
                      </div>
                      <div className="text-[10px] text-phantom-muted">{order.settleNetwork}</div>
                    </div>
                    <img
                      src={getCoinIconUrl(order.settleCoin, order.settleNetwork)}
                      alt={order.settleCoin}
                      className="w-7 h-7 rounded-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).setAttribute('src', '/favicon.png');
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )
      ) : isLoadingGlobal ? (
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-8 h-8 animate-spin text-phantom-gold mb-3" />
          <h3 className="font-extrabold text-phantom-black text-sm">{t('loadingRecentSwaps')}</h3>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {globalShifts.map((shift, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-15px' }}
              transition={{ duration: 0.22, ease: 'easeOut', delay: Math.min(idx * 0.02, 0.2) }}
              className="bg-white dark:bg-phantom-surface border border-phantom-border rounded-2xl p-3 shadow-sm flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center -space-x-2">
                  <img
                    src={getCoinIconUrl(shift.depositCoin, shift.depositNetwork)}
                    alt={shift.depositCoin}
                    className="w-7 h-7 rounded-full object-contain border-2 border-white z-10"
                    onError={(e) => {
                      (e.target as HTMLElement).setAttribute('src', '/favicon.png');
                    }}
                  />
                  <img
                    src={getCoinIconUrl(shift.settleCoin, shift.settleNetwork)}
                    alt={shift.settleCoin}
                    className="w-7 h-7 rounded-full object-contain border-2 border-white"
                    onError={(e) => {
                      (e.target as HTMLElement).setAttribute('src', '/favicon.png');
                    }}
                  />
                </div>
                <div>
                  <div className="font-extrabold text-xs text-phantom-black">
                    {shift.depositAmount} {shift.depositCoin.toUpperCase()} → {shift.settleAmount}{' '}
                    {shift.settleCoin.toUpperCase()}
                  </div>
                  <div className="text-[10px] text-phantom-muted">
                    {shift.depositNetwork} → {shift.settleNetwork}
                  </div>
                </div>
              </div>

              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                {t('settled')}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

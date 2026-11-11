'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { getCoinIconUrl } from '@/lib/constants';
import { useLanguage } from '@/context/LanguageContext';
import type { Coin } from '@/types';

interface TokenModalProps {
  isOpen: boolean;
  title?: string;
  coins: Coin[];
  forDeposit?: boolean;
  onSelect: (coin: Coin, network: string) => void;
  onClose: () => void;
}

const QUICK_NETWORKS: Record<string, string> = {
  all: 'Todas as Redes',
  native: 'Nativas (L1)',
  bitcoin: 'Bitcoin',
  ethereum: 'Ethereum',
  solana: 'Solana',
  tron: 'Tron',
  bsc: 'BNB Chain',
  arbitrum: 'Arbitrum',
  polygon: 'Polygon',
};

const KNOWN_L1_NETWORKS = new Set([
  'bitcoin', 'ethereum', 'solana', 'litecoin', 'doge', 'monero', 'ripple',
  'cardano', 'tron', 'bsc', 'avalanche', 'near', 'ton', 'aptos', 'sui',
  'kaspa', 'polkadot', 'bitcoincash', 'dash', 'zcash', 'cosmos', 'stellar',
  'kava', 'tezos', 'fantom', 'algorand', 'ravencoin', 'rootstock', 'starknet',
  'cronos', 'zksyncera', 'base', 'arbitrum', 'polygon', 'optimism',
]);

function isNativeL1Coin(coin: Coin): boolean {
  if (coin.mainnet) return true;
  const cLow = coin.coin.toLowerCase();
  return coin.networks.some((n) => {
    const nLow = n.toLowerCase();
    return nLow === cLow || (KNOWN_L1_NETWORKS.has(cLow) && (nLow === 'mainnet' || nLow === cLow));
  });
}

const POPULAR_TICKERS = [
  'BTC', 'ETH', 'SOL', 'USDT', 'USDC', 'BNB', 'TRX', 'XRP', 'DOGE', 'ADA',
  'AVAX', 'SUI', 'LTC', 'NEAR', 'BCH', 'XMR', 'TON', 'DOT', 'LINK', 'DAI'
];
const POPULAR_INDEX_MAP = new Map(POPULAR_TICKERS.map((ticker, idx) => [ticker, idx]));

export function TokenModal({
  isOpen,
  title,
  coins,
  forDeposit,
  onSelect,
  onClose,
}: TokenModalProps) {
  const { t } = useLanguage();
  const modalTitle = title || t('selectAsset');
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState('all');
  const modalRef = useRef<HTMLDivElement | null>(null);

  const quickNetworks: Record<string, string> = {
    all: t('allNetworks'),
    native: t('native'),
    bitcoin: 'Bitcoin',
    ethereum: 'Ethereum',
    solana: 'Solana',
    tron: 'Tron',
    bsc: 'BNB Chain',
    arbitrum: 'Arbitrum',
    polygon: 'Polygon',
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    // Trava a rolagem da página inferior tanto no body quanto no html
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

  const filteredCoins = useMemo(() => {
    let result = coins;

    // Busca textual inteligente: busca por símbolo, nome ou contractAddress
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((c) => {
        if (c.coin.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)) {
          return true;
        }
        if (c.tokenDetails) {
          return Object.values(c.tokenDetails).some(
            (td) => td?.contractAddress && td.contractAddress.toLowerCase().includes(q)
          );
        }
        return false;
      });
    }

    // Filtro por rede / categoria
    if (selectedNetwork !== 'all') {
      if (selectedNetwork === 'native') {
        result = result.filter(isNativeL1Coin);
      } else {
        result = result.filter((c) =>
          c.networks.some((n) => n.toLowerCase() === selectedNetwork.toLowerCase())
        );
      }
    }

    // Ordenação de alta relevância: Moedas Top do mercado primeiro, seguidas por ordem alfabética
    return [...result].sort((a, b) => {
      const idxA = POPULAR_INDEX_MAP.has(a.coin.toUpperCase())
        ? POPULAR_INDEX_MAP.get(a.coin.toUpperCase())!
        : 999;
      const idxB = POPULAR_INDEX_MAP.has(b.coin.toUpperCase())
        ? POPULAR_INDEX_MAP.get(b.coin.toUpperCase())!
        : 999;

      if (idxA !== idxB) {
        return idxA - idxB;
      }
      return a.coin.localeCompare(b.coin);
    });
  }, [coins, search, selectedNetwork]);

  if (!mounted || !isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-md animate-fade-in overscroll-none touch-none"
      onClick={onClose}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
        }
      }}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg bg-white/95 dark:bg-phantom-surface backdrop-blur-2xl rounded-t-3xl sm:rounded-3xl border border-white/60 dark:border-white/10 shadow-elevated h-[85vh] sm:h-auto sm:max-h-[85vh] flex flex-col overflow-hidden animate-slide-up overscroll-contain"
      >
        {/* Drag handle */}
        <div className="flex-shrink-0 w-10 h-1.5 bg-phantom-border dark:bg-white/20 rounded-full mx-auto mt-3 mb-1" />

        {/* Header */}
        <div className="flex-shrink-0 px-5 py-3.5 flex items-center justify-between border-b border-phantom-border">
          <div>
            <h3 className="text-lg font-extrabold text-phantom-black">{modalTitle}</h3>
            <p className="text-xs text-phantom-muted">{t('assetsAvailable')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-phantom-charcoal hover:bg-phantom-inset transition-colors active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="flex-shrink-0 px-5 pt-3 pb-2">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-phantom-muted absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchAssetPlaceholder')}
              className="w-full bg-phantom-inset border border-phantom-border rounded-xl pl-10 pr-9 py-2.5 text-sm font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 text-phantom-muted hover:text-phantom-black p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Network Filter Chips */}
        <div className="flex-shrink-0 px-5 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
          {Object.entries(quickNetworks).map(([key, label]) => {
            const isSelected = selectedNetwork === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedNetwork(key)}
                className={`flex-shrink-0 text-xs font-bold px-3.5 py-1.5 rounded-full border transition-all active:scale-95 whitespace-nowrap select-none ${
                  isSelected
                    ? 'bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 text-white shadow-sm ring-1 ring-black/5'
                    : 'bg-phantom-inset hover:bg-phantom-hover dark:bg-white/5 dark:hover:bg-white/10 text-phantom-charcoal border-phantom-border'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Token List */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-2 space-y-2">
          {filteredCoins.length === 0 ? (
            <div className="py-12 text-center text-phantom-muted">
              <Search className="w-8 h-8 text-phantom-muted mx-auto mb-2" />
              <p className="text-sm font-semibold">{t('noCoinsFound')}</p>
              <p className="text-xs text-phantom-muted mt-1">{t('tryAnotherSearch')}</p>
            </div>
          ) : (
            filteredCoins.map((coin) => {
              const displayNetworks =
                selectedNetwork !== 'all' && selectedNetwork !== 'native' && coin.networks.includes(selectedNetwork)
                  ? [selectedNetwork]
                  : coin.networks;
              const primaryNet = displayNetworks[0] || coin.mainnet || 'mainnet';

              return (
                <motion.div
                  key={coin.coin}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-10px' }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="bg-white dark:bg-phantom-surface border border-phantom-border rounded-2xl p-3 hover:border-phantom-gold/60 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={getCoinIconUrl(coin.coin, primaryNet)}
                        alt={coin.coin}
                        className="w-9 h-9 rounded-full object-contain p-0.5 bg-phantom-bg border border-phantom-border"
                        onError={(e) => {
                          (e.target as HTMLElement).setAttribute('src', '/favicon.png');
                        }}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-sm text-phantom-black">
                            {coin.coin.toUpperCase()}
                          </span>
                          {coin.hasMemo && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                              {t('memoRequired')}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-phantom-muted max-w-[180px] truncate">
                          {coin.name}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Network selection buttons */}
                  <div className="flex flex-wrap gap-1.5 pl-12">
                    {displayNetworks.map((net) => {
                      const isOffline = forDeposit
                        ? (Array.isArray(coin.depositOffline) ? coin.depositOffline.includes(net) : Boolean(coin.depositOffline))
                        : (Array.isArray(coin.settleOffline) ? coin.settleOffline.includes(net) : Boolean(coin.settleOffline));

                      return (
                        <button
                          key={net}
                          type="button"
                          disabled={isOffline}
                          onClick={() => {
                            if (isOffline) return;
                            onSelect(coin, net);
                            onClose();
                          }}
                          className={`border text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 transition-all ${
                            isOffline
                              ? 'bg-phantom-inset border-phantom-border text-phantom-muted opacity-40 cursor-not-allowed'
                              : 'bg-phantom-inset hover:bg-neutral-900 hover:text-white dark:hover:bg-white/20 dark:hover:text-white border-phantom-border text-phantom-charcoal active:scale-95 cursor-pointer'
                          }`}
                        >
                          <span>{formatNetworkName(net, t('native'))}</span>
                          {isOffline ? (
                            <span className="text-[9px] text-red-500 font-semibold">(Offline)</span>
                          ) : (
                            <ArrowRight className="w-2.5 h-2.5 opacity-70" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

function formatNetworkName(network: string, nativeLabel = 'Nativa'): string {
  switch (network.toLowerCase()) {
    case 'mainnet':
      return nativeLabel;
    case 'lightning':
      return 'Lightning';
    case 'bsc':
      return 'BNB Chain';
    case 'arbitrum':
      return 'Arbitrum One';
    case 'optimism':
      return 'Optimism';
    case 'cchain':
      return 'Avalanche C-Chain';
    case 'tron':
      return 'Tron (TRC20)';
    case 'solana':
      return 'Solana (SPL)';
    case 'polygon':
      return 'Polygon PoS';
    case 'base':
      return 'Base L2';
    default:
      return network.charAt(0).toUpperCase() + network.slice(1);
  }
}

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Search, Loader2, X } from 'lucide-react';
import { CryptoIcon } from '@/components/CryptoIcon';
import { getCoinIconUrl } from '@/lib/constants';
import { useLanguage } from '@/context/LanguageContext';
import type { Coin } from '@/types';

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

export default function CoinsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [coins, setCoins] = useState<Coin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filterOptions = [
    { key: 'all', label: t('allNetworks') },
    { key: 'native', label: t('native') },
    { key: 'bitcoin', label: 'Bitcoin' },
    { key: 'ethereum', label: 'Ethereum' },
    { key: 'solana', label: 'Solana' },
    { key: 'tron', label: 'Tron' },
    { key: 'bsc', label: 'BNB Chain' },
    { key: 'arbitrum', label: 'Arbitrum' },
    { key: 'polygon', label: 'Polygon' },
  ];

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
      } finally {
        setIsLoading(false);
      }
    }
    loadCoins();
  }, []);

  const filteredCoins = useMemo(() => {
    let result = coins;

    // Busca textual: ticker, nome ou contractAddress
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

    // Filtro por categoria / rede
    if (selectedFilter !== 'all') {
      if (selectedFilter === 'native') {
        result = result.filter(isNativeL1Coin);
      } else {
        result = result.filter((c) =>
          c.networks.some((n) => n.toLowerCase() === selectedFilter.toLowerCase())
        );
      }
    }

    // Ordenação: Populares primeiro, seguidas por ordem alfabética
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
  }, [coins, search, selectedFilter]);

  return (
    <div className="flex flex-col gap-4 py-2 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-phantom-black text-phantom-gold flex items-center justify-center shadow-sm">
          <CryptoIcon className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-phantom-black tracking-tight">
            {t('marketTitle')}
          </h2>
          <p className="text-xs text-phantom-muted mt-0.5">
            {t('marketSubtitle')}
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-phantom-muted absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('searchMarketPlaceholder')}
          className="w-full bg-white/90 backdrop-blur-md border border-phantom-border rounded-2xl pl-10 pr-9 py-2.5 text-xs font-semibold text-phantom-black placeholder:text-phantom-muted outline-none focus:border-phantom-gold shadow-sm transition-colors"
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

      {/* Filter Chips estilo Apple iOS Glass */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {filterOptions.map((f) => {
          const isSel = selectedFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setSelectedFilter(f.key)}
              className={`flex-shrink-0 text-xs font-bold px-3.5 py-1.5 rounded-full border transition-all active:scale-95 ${
                isSel
                  ? 'bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 text-white shadow-sm'
                  : 'ios-glass-pill text-phantom-charcoal hover:bg-white'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-8 h-8 animate-spin text-phantom-gold mb-3" />
          <h3 className="font-extrabold text-phantom-black text-sm">
            Sincronizando catálogo de ativos multichain...
          </h3>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center text-[10px] font-extrabold text-phantom-muted uppercase tracking-wider px-1">
            <span>{t('assetListing')}</span>
            <span>{filteredCoins.length} {t('available')}</span>
          </div>

          <div className="flex flex-col gap-2">
            {filteredCoins.map((coin, index) => {
              const primaryNet = coin.networks[0] || 'mainnet';
              return (
                <motion.div
                  key={coin.coin}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-20px' }}
                  transition={{ duration: 0.28, ease: 'easeOut', delay: Math.min(index * 0.02, 0.2) }}
                  className="bg-white/85 dark:bg-phantom-surface backdrop-blur-sm border border-phantom-border/80 rounded-2xl p-3.5 shadow-sm flex items-center justify-between hover:border-phantom-gold/60 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={getCoinIconUrl(coin.coin, primaryNet)}
                      alt={coin.coin}
                      className="w-10 h-10 rounded-full object-contain p-0.5 bg-phantom-bg border border-phantom-border"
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
                            Tag/Memo
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-phantom-muted max-w-[170px] truncate">
                        {coin.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={() => router.push('/')}
                      className="ios-glass-button-primary text-white font-extrabold text-xs px-4 py-1.5 rounded-full shadow-sm active:scale-95 transition-transform"
                    >
                      Trocar
                    </button>
                    <span className="text-[10px] text-phantom-muted">
                      {coin.networks.length} {coin.networks.length > 1 ? 'redes' : 'rede'}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

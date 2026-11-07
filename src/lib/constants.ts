export const APP_CONFIG = {
  name: 'ShiftPWA',
  version: '2.5.0 (Next.js)',
  description: 'Câmbio Cripto Rápido, Descentralizado & Sem Custódia',
  defaultCommissionRate: process.env.COMMISSION_RATE || '0.02', // 2%
  defaultAffiliateId: process.env.SIDESHIFT_AFFILIATE_ID || '3XpIPwRI7',
  apiBaseUrl: process.env.SIDESHIFT_API_BASE_URL || 'https://sideshift.ai/api/v2',
  publicCommissionPercentage: Number(process.env.NEXT_PUBLIC_COMMISSION_PERCENTAGE || '2.0'),
  publicAffiliateId: process.env.NEXT_PUBLIC_AFFILIATE_ID || '3XpIPwRI7',
};

export function getCoinIconUrl(coin: string, network: string): string {
  const c = coin.toLowerCase();
  const n = network.toLowerCase();
  return `https://sideshift.ai/api/v2/coins/icon/${c}-${n}`;
}

export function getSupportChatUrl(shiftId?: string): string {
  return shiftId
    ? `https://sideshift.ai/orders/${shiftId}?openSupport=true`
    : 'https://sideshift.ai/?openSupport=true';
}

export function getExplorerUrl(network: string, hash: string): string {
  const net = network.toLowerCase();
  switch (net) {
    case 'ethereum':
    case 'mainnet':
      if (hash.startsWith('0x')) return `https://etherscan.io/tx/${hash}`;
      return `https://mempool.space/tx/${hash}`;
    case 'arbitrum':
      return `https://arbiscan.io/tx/${hash}`;
    case 'polygon':
      return `https://polygonscan.com/tx/${hash}`;
    case 'optimism':
      return `https://optimistic.etherscan.io/tx/${hash}`;
    case 'base':
      return `https://basescan.org/tx/${hash}`;
    case 'bsc':
      return `https://bscscan.com/tx/${hash}`;
    case 'solana':
      return `https://solscan.io/tx/${hash}`;
    case 'tron':
      return `https://tronscan.org/#/transaction/${hash}`;
    case 'lightning':
      return `https://mempool.space/lightning`;
    default:
      return `https://mempool.space/tx/${hash}`;
  }
}

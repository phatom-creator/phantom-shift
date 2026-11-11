import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getRecommendedDepositAmount(minStr?: string | null): string {
  if (!minStr) return '0.0004';
  const min = parseFloat(minStr.replace(',', '.'));
  if (isNaN(min) || min <= 0) return '0.0004';

  // Ligeiramente acima do mínimo (~6% acima) para garantir liquidez e margem de flutuação
  const target = min * 1.06;

  if (min < 0.001) {
    // Ex: BTC (0.00036526) -> ~0.000387
    return target.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
  } else if (min < 0.1) {
    // Ex: ETH (0.021) -> ~0.0223
    return target.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  } else if (min < 10) {
    // Ex: SOL (0.12) -> ~0.128
    return target.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  } else if (min < 100) {
    // Ex: USDT (15.5) -> ~16.43
    return target.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  } else {
    // Ex: DOGE / TRX (150) -> 160
    return Math.ceil(target).toString();
  }
}

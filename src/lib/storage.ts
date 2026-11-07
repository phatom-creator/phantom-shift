import type { UserOrderHistoryItem } from '@/types';

const KEYS = {
  SHIFTS: 'shiftpwa_user_shifts',
  REFUND_EVM: 'shiftpwa_refund_evm',
  REFUND_SOL: 'shiftpwa_refund_sol',
  REFUND_BTC: 'shiftpwa_refund_btc',
};

export function getStoredShifts(): UserOrderHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEYS.SHIFTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredShift(item: UserOrderHistoryItem): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getStoredShifts();
    const existingIndex = list.findIndex((x) => x.shiftId === item.shiftId);
    if (existingIndex >= 0) {
      list[existingIndex] = { ...list[existingIndex], ...item };
    } else {
      list.unshift(item);
    }
    localStorage.setItem(KEYS.SHIFTS, JSON.stringify(list.slice(0, 100)));
  } catch (err) {
    console.error('Falha ao salvar shift no localStorage:', err);
  }
}

export function clearStoredShifts(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(KEYS.SHIFTS);
  } catch (err) {
    console.error(err);
  }
}

export function getStoredRefunds(): { evm: string; sol: string; btc: string } {
  if (typeof window === 'undefined') return { evm: '', sol: '', btc: '' };
  return {
    evm: localStorage.getItem(KEYS.REFUND_EVM) || '',
    sol: localStorage.getItem(KEYS.REFUND_SOL) || '',
    btc: localStorage.getItem(KEYS.REFUND_BTC) || '',
  };
}

export function saveStoredRefunds(evm: string, sol: string, btc: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KEYS.REFUND_EVM, evm.trim());
    localStorage.setItem(KEYS.REFUND_SOL, sol.trim());
    localStorage.setItem(KEYS.REFUND_BTC, btc.trim());
  } catch (err) {
    console.error(err);
  }
}

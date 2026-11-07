import { APP_CONFIG } from './constants';
import { signSideShiftRequest } from './crypto';
import type {
  Coin,
  Pair,
  QuoteRequest,
  QuoteResponse,
  CreateFixedShiftRequest,
  CreateVariableShiftRequest,
  ShiftDetails,
  RecentShift,
} from '@/types';

// Cache em memória para lista de moedas (10 minutos)
let cachedCoins: Coin[] | null = null;
let coinsCacheExpiry = 0;

function getHeaders(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  body = '',
  userIp?: string
): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (userIp) {
    headers['x-user-ip'] = userIp;
  }

  const secretKey = process.env.SIDESHIFT_SECRET_KEY;
  if (secretKey && secretKey.length >= 64) {
    const signed = signSideShiftRequest({
      method,
      path,
      body,
      secretKeyHex: secretKey,
    });
    Object.assign(headers, signed);
  }

  return headers;
}

export async function fetchCoins(): Promise<Coin[]> {
  const now = Date.now();
  if (cachedCoins && now < coinsCacheExpiry) {
    return cachedCoins;
  }

  const url = `${APP_CONFIG.apiBaseUrl}/coins`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    next: { revalidate: 600 }, // 10 min Next.js cache
  });

  if (!res.ok) {
    throw new Error(`Falha ao obter moedas da SideShift: ${res.status}`);
  }

  const data: Coin[] = await res.json();
  if (Array.isArray(data) && data.length > 0) {
    cachedCoins = data;
    coinsCacheExpiry = now + 600 * 1000;
    return data;
  }

  return cachedCoins || [];
}

export async function fetchPair(
  fromCoin: string,
  fromNet: string,
  toCoin: string,
  toNet: string,
  userIp?: string
): Promise<Pair | null> {
  const fCoin = fromCoin.toLowerCase();
  const fNet = fromNet.toLowerCase();
  const tCoin = toCoin.toLowerCase();
  const tNet = toNet.toLowerCase();

  const path = `/pair/${fCoin}-${fNet}/${tCoin}-${tNet}`;
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  const res = await fetch(url, {
    headers: getHeaders('GET', `/api/v2${path}`, '', userIp),
    cache: 'no-store',
  });

  if (!res.ok) {
    const err = await res.text();
    console.error(`[SideShift Client] Erro em fetchPair (${res.status}): ${err}`);
    return null;
  }

  return res.json();
}

export async function createQuote(
  req: QuoteRequest,
  userIp?: string
): Promise<QuoteResponse> {
  const path = '/quotes';
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  // BLINDAGEM: O servidor força o affiliateId e a taxa de comissão definida no .env!
  const payload = {
    depositCoin: req.depositCoin.toLowerCase(),
    depositNetwork: req.depositNetwork.toLowerCase(),
    settleCoin: req.settleCoin.toLowerCase(),
    settleNetwork: req.settleNetwork.toLowerCase(),
    depositAmount: req.depositAmount,
    settleAmount: req.settleAmount,
    affiliateId: APP_CONFIG.defaultAffiliateId,
    commissionRate: APP_CONFIG.defaultCommissionRate, // 2%
  };

  const bodyStr = JSON.stringify(payload);
  const headers = getHeaders('POST', `/api/v2${path}`, bodyStr, userIp);

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: bodyStr,
  });

  if (!res.ok) {
    const errorBody = await res.text();
    console.error(`[SideShift Client] Erro em createQuote (${res.status}): ${errorBody}`);
    throw new Error(errorBody || `Erro ao gerar cotação (${res.status})`);
  }

  return res.json();
}

export async function createFixedShift(
  req: CreateFixedShiftRequest,
  userIp?: string
): Promise<ShiftDetails> {
  const path = '/shifts/fixed';
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  // BLINDAGEM: Injeta o affiliateId da variável de ambiente no servidor
  const payload = {
    quoteId: req.quoteId,
    settleAddress: req.settleAddress.trim(),
    refundAddress: req.refundAddress?.trim() || undefined,
    settleMemo: req.settleMemo?.trim() || undefined,
    refundMemo: req.refundMemo?.trim() || undefined,
    externalId: req.externalId || undefined,
    affiliateId: APP_CONFIG.defaultAffiliateId,
  };

  const bodyStr = JSON.stringify(payload);
  const headers = getHeaders('POST', `/api/v2${path}`, bodyStr, userIp);

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: bodyStr,
  });

  if (!res.ok) {
    const errorBody = await res.text();
    console.error(`[SideShift Client] Erro em createFixedShift (${res.status}): ${errorBody}`);
    throw new Error(errorBody || `Erro ao criar Fixed Shift (${res.status})`);
  }

  return res.json();
}

export async function createVariableShift(
  req: CreateVariableShiftRequest,
  userIp?: string
): Promise<ShiftDetails> {
  const path = '/shifts/variable';
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  // BLINDAGEM: Injeta affiliateId e commissionRate no servidor
  const payload = {
    depositCoin: req.depositCoin.toLowerCase(),
    depositNetwork: req.depositNetwork.toLowerCase(),
    settleCoin: req.settleCoin.toLowerCase(),
    settleNetwork: req.settleNetwork.toLowerCase(),
    settleAddress: req.settleAddress.trim(),
    refundAddress: req.refundAddress?.trim() || undefined,
    settleMemo: req.settleMemo?.trim() || undefined,
    refundMemo: req.refundMemo?.trim() || undefined,
    externalId: req.externalId || undefined,
    affiliateId: APP_CONFIG.defaultAffiliateId,
    commissionRate: APP_CONFIG.defaultCommissionRate, // 2%
  };

  const bodyStr = JSON.stringify(payload);
  const headers = getHeaders('POST', `/api/v2${path}`, bodyStr, userIp);

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: bodyStr,
  });

  if (!res.ok) {
    const errorBody = await res.text();
    console.error(`[SideShift Client] Erro em createVariableShift (${res.status}): ${errorBody}`);
    throw new Error(errorBody || `Erro ao criar Variable Shift (${res.status})`);
  }

  return res.json();
}

export async function fetchShiftDetails(
  shiftId: string,
  userIp?: string
): Promise<ShiftDetails | null> {
  const path = `/shifts/${shiftId}`;
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  const res = await fetch(url, {
    headers: getHeaders('GET', `/api/v2${path}`, '', userIp),
    cache: 'no-store',
  });

  if (!res.ok) {
    console.error(`[SideShift Client] Erro em fetchShiftDetails (${res.status})`);
    return null;
  }

  return res.json();
}

export async function fetchRecentShifts(): Promise<RecentShift[]> {
  const path = '/recent-shifts';
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  const res = await fetch(url, {
    next: { revalidate: 15 },
  });

  if (!res.ok) {
    return [];
  }

  return res.json();
}

export async function checkPermissions(userIp?: string): Promise<{ createShift: boolean }> {
  const path = '/permissions';
  const url = `${APP_CONFIG.apiBaseUrl}${path}`;

  try {
    const res = await fetch(url, {
      headers: getHeaders('GET', `/api/v2${path}`, '', userIp),
      cache: 'no-store',
    });

    if (!res.ok) return { createShift: true };
    return res.json();
  } catch {
    return { createShift: true };
  }
}

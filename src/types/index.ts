export interface Coin {
  coin: string;
  name: string;
  networks: string[];
  hasMemo: boolean;
  mainnet?: string;
  fixedOnly?: boolean | string[];
  variableOnly?: boolean | string[];
  networksWithMemo?: string[];
  depositVariableOnly?: boolean | string[];
  settleVariableOnly?: boolean | string[];
  depositOffline?: boolean | string[];
  settleOffline?: boolean | string[];
  tokenDetails?: Record<string, { contractAddress?: string; decimals?: number }>;
}

export interface Pair {
  min: string;
  max: string;
  rate: string;
  depositCoin: string;
  settleCoin: string;
  depositNetwork: string;
  settleNetwork: string;
}

export interface QuoteRequest {
  depositCoin: string;
  depositNetwork: string;
  settleCoin: string;
  settleNetwork: string;
  depositAmount?: string;
  settleAmount?: string;
}

export interface QuoteResponse {
  id: string;
  createdAt: string;
  expiresAt: string;
  depositCoin: string;
  settleCoin: string;
  depositNetwork: string;
  settleNetwork: string;
  depositAmount: string;
  settleAmount: string;
  rate: string;
  affiliateId?: string;
}

export interface CreateFixedShiftRequest {
  quoteId: string;
  settleAddress: string;
  refundAddress?: string;
  settleMemo?: string;
  refundMemo?: string;
  externalId?: string;
}

export interface CreateVariableShiftRequest {
  depositCoin: string;
  depositNetwork: string;
  settleCoin: string;
  settleNetwork: string;
  settleAddress: string;
  refundAddress?: string;
  settleMemo?: string;
  refundMemo?: string;
  externalId?: string;
}

export type ShiftStatus =
  | 'waiting'
  | 'pending'
  | 'processing'
  | 'settling'
  | 'settled'
  | 'refund'
  | 'refunding'
  | 'refunded'
  | 'expired'
  | 'review'
  | 'multiple';

export interface ShiftDetails {
  id: string;
  createdAt: string;
  expiresAt: string;
  depositCoin: string;
  settleCoin: string;
  depositNetwork: string;
  settleNetwork: string;
  depositAddress?: string;
  depositMemo?: string;
  settleAddress: string;
  settleMemo?: string;
  refundAddress?: string;
  depositMin?: string;
  depositMax?: string;
  type: 'fixed' | 'variable';
  quoteId?: string;
  depositAmount?: string;
  settleAmount?: string;
  status: ShiftStatus;
  averageShiftSeconds?: string;
  rate?: string;
  depositHash?: string;
  settleHash?: string;
  issue?: string;
  settleCoinNetworkFee?: string;
  networkFeeUsd?: string;
}

export interface RecentShift {
  createdAt: string;
  depositCoin: string;
  depositNetwork: string;
  depositAmount: string;
  settleCoin: string;
  settleNetwork: string;
  settleAmount: string;
}

export interface UserOrderHistoryItem {
  shiftId: string;
  type: 'fixed' | 'variable';
  depositCoin: string;
  depositNetwork: string;
  depositAmount: string;
  settleCoin: string;
  settleNetwork: string;
  settleAmount: string;
  settleAddress: string;
  depositAddress?: string;
  depositMemo?: string;
  depositHash?: string;
  settleHash?: string;
  status: ShiftStatus;
  rate?: string;
  issue?: string;
  createdAt: string;
  expiresAt?: string;
}

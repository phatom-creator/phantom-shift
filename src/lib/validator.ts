export interface ValidationResult {
  isValid: boolean;
  warningMessage?: string;
}

const REGEX = {
  evm: /^0x[a-fA-F0-9]{40}$/,
  btcSegwit: /^bc1[ac-hj-np-z02-9]{11,71}$/i,
  btcLegacy: /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/,
  solana: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
  tron: /^T[1-9A-HJ-NP-Za-km-z]{33}$/,
  monero: /^[48][0-9ABab][1-9A-HJ-NP-Za-km-z]{93}$/,
  ton: /^(EQ|UQ)[a-zA-Z0-9_-]{46}$/,
  doge: /^D[5-9A-HJ-NP-U][1-9A-HJ-NP-Za-km-z]{32}$/,
  ltc: /^(L|M)[a-km-zA-HJ-NP-Z1-9]{26,33}$|^ltc1[ac-hj-np-z02-9]{11,71}$/i,
  ripple: /^r[0-9a-zA-Z]{24,34}$/,
  lightning: /^(lnbc|lnurl)[0-9a-z]+$/i,
};

export function validateCryptoAddress(
  address: string | undefined | null,
  coin: string,
  network: string
): ValidationResult {
  if (!address || !address.trim()) {
    return { isValid: false, warningMessage: 'Endereço não informado.' };
  }

  const trimmed = address.trim();
  const net = network.toLowerCase();
  const c = coin.toLowerCase();

  // 1. Redes EVM (Ethereum, Arbitrum, Polygon, Optimism, Base, BSC, Avalanche C-Chain, etc.)
  if (['ethereum', 'arbitrum', 'polygon', 'optimism', 'base', 'bsc', 'cchain', 'fantom', 'avalanche'].includes(net)) {
    if (!REGEX.evm.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: `Endereço inválido para a rede ${network.toUpperCase()}. Deve iniciar com '0x' e ter 42 caracteres hexadecimais.`,
      };
    }
    return { isValid: true };
  }

  // 2. Solana
  if (net === 'solana' || c === 'sol') {
    if (!REGEX.solana.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: 'Endereço Solana inválido. Deve ser um endereço Base58 com 32 a 44 caracteres.',
      };
    }
    return { isValid: true };
  }

  // 3. Bitcoin
  if (c === 'btc') {
    if (net === 'lightning') {
      if (!REGEX.lightning.test(trimmed) && trimmed.length < 20) {
        return {
          isValid: false,
          warningMessage: 'Invoice ou endereço Lightning inválido.',
        };
      }
      return { isValid: true };
    }

    const isSegwit = REGEX.btcSegwit.test(trimmed);
    const isLegacy = REGEX.btcLegacy.test(trimmed);
    if (!isSegwit && !isLegacy) {
      return {
        isValid: false,
        warningMessage: 'Endereço Bitcoin inválido. Deve ser SegWit (bc1...), Legacy (1...) ou P2SH (3...).',
      };
    }
    return { isValid: true };
  }

  // 4. Tron
  if (net === 'tron' || c === 'trx') {
    if (!REGEX.tron.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: "Endereço Tron inválido. Deve começar com 'T' e conter 34 caracteres.",
      };
    }
    return { isValid: true };
  }

  // 5. Monero
  if (c === 'xmr') {
    if (!REGEX.monero.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: 'Endereço Monero inválido. Deve começar com 4 ou 8 e conter 95 caracteres alfanuméricos.',
      };
    }
    return { isValid: true };
  }

  // 6. Toncoin
  if (c === 'ton') {
    if (!REGEX.ton.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: "Endereço TON inválido. Deve começar com 'EQ' ou 'UQ' e conter 48 caracteres.",
      };
    }
    return { isValid: true };
  }

  // 7. Ripple (XRP)
  if (c === 'xrp' || net === 'ripple') {
    if (!REGEX.ripple.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: "Endereço Ripple (XRP) inválido. Deve começar com 'r'.",
      };
    }
    return { isValid: true };
  }

  // 8. Litecoin
  if (c === 'ltc') {
    if (!REGEX.ltc.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: 'Endereço Litecoin inválido.',
      };
    }
    return { isValid: true };
  }

  // 9. Dogecoin
  if (c === 'doge') {
    if (!REGEX.doge.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: "Endereço Dogecoin inválido. Deve começar com 'D'.",
      };
    }
    return { isValid: true };
  }

  // Verificação genérica para outras redes
  if (trimmed.length < 10) {
    return {
      isValid: false,
      warningMessage: 'O endereço digitado é muito curto para ser válido.',
    };
  }

  return { isValid: true };
}

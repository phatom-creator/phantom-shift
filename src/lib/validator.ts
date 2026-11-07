export interface ValidationResult {
  isValid: boolean;
  warningMessage?: string;
}

const REGEX = {
  evm: /^0x[a-fA-F0-9]{40}$/,
  solana: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
  tron: /^T[1-9A-HJ-NP-Za-km-z]{33}$/,
  monero: /^[48][0-9ABab][1-9A-HJ-NP-Za-km-z]{93}$/,
  ton: /^(EQ|UQ)[a-zA-Z0-9_-]{46}$/,
  doge: /^D[5-9A-HJ-NP-U][1-9A-HJ-NP-Za-km-z]{32}$/,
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
        warningMessage: `Endereço inválido para a rede ${network.toUpperCase()}. Deve iniciar com '0x' e ter exatamente 42 caracteres hexadecimais (inseridos: ${trimmed.length}).`,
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
  if (c === 'btc' || net === 'bitcoin' || net === 'mainnet') {
    if (net === 'lightning') {
      if (!REGEX.lightning.test(trimmed) && trimmed.length < 20) {
        return {
          isValid: false,
          warningMessage: 'Invoice ou endereço Lightning inválido.',
        };
      }
      return { isValid: true };
    }

    const lower = trimmed.toLowerCase();

    // Taproot (P2TR - BIP 341/350)
    if (lower.startsWith('bc1p')) {
      if (trimmed.length !== 62) {
        return {
          isValid: false,
          warningMessage: `Endereço Bitcoin Taproot incompleto. Endereços iniciados em 'bc1p' possuem exatamente 62 caracteres (foram inseridos ${trimmed.length}). Verifique se copiou a chave completa sem cortes.`,
        };
      }
      const bech32mRegex = /^bc1p[02-9ac-hj-np-z]{58}$/i;
      if (!bech32mRegex.test(trimmed)) {
        return {
          isValid: false,
          warningMessage: 'Endereço Bitcoin Taproot contém caracteres inválidos para o padrão Bech32m.',
        };
      }
      return { isValid: true };
    }

    // Native SegWit (P2WPKH: 42 chars / P2WSH: 62 chars)
    if (lower.startsWith('bc1q')) {
      if (trimmed.length !== 42 && trimmed.length !== 62) {
        return {
          isValid: false,
          warningMessage: `Endereço Bitcoin SegWit incompleto. Endereços iniciados em 'bc1q' possuem 42 ou 62 caracteres (foram inseridos ${trimmed.length}). Verifique se copiou a chave completa.`,
        };
      }
      const bech32Regex = /^bc1q([02-9ac-hj-np-z]{38}|[02-9ac-hj-np-z]{58})$/i;
      if (!bech32Regex.test(trimmed)) {
        return {
          isValid: false,
          warningMessage: 'Endereço Bitcoin SegWit contém caracteres inválidos.',
        };
      }
      return { isValid: true };
    }

    // Legacy (P2PKH: 1...) ou Nested SegWit (P2SH: 3...)
    if (trimmed.startsWith('1') || trimmed.startsWith('3')) {
      const base58Regex = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
      if (!base58Regex.test(trimmed)) {
        return {
          isValid: false,
          warningMessage: 'Endereço Bitcoin Legacy (1...) ou P2SH (3...) inválido. Deve ter entre 26 e 35 caracteres Base58.',
        };
      }
      return { isValid: true };
    }

    return {
      isValid: false,
      warningMessage: 'Endereço Bitcoin inválido. Deve iniciar com bc1p (Taproot), bc1q (SegWit), 1 (Legacy) ou 3 (P2SH).',
    };
  }

  // 4. Tron
  if (net === 'tron' || c === 'trx') {
    if (!REGEX.tron.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: `Endereço Tron inválido. Deve começar com 'T' e conter 34 caracteres (inseridos: ${trimmed.length}).`,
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

  // 8. Dogecoin
  if (c === 'doge') {
    if (!REGEX.doge.test(trimmed)) {
      return {
        isValid: false,
        warningMessage: "Endereço Dogecoin inválido. Deve iniciar com 'D' e conter 34 caracteres.",
      };
    }
    return { isValid: true };
  }

  // Fallback geral para outras moedas/redes
  if (trimmed.length < 10) {
    return {
      isValid: false,
      warningMessage: 'Endereço muito curto. Verifique se copiou a carteira completa.',
    };
  }

  return { isValid: true };
}

/**
 * Tradutor e sanitizador de erros da SideShift para o usuário final em pt-BR
 */
export function parseSideShiftError(raw: any): string {
  if (!raw) return 'Ocorreu um erro inesperado ao processar a solicitação.';

  let text = typeof raw === 'string' ? raw : JSON.stringify(raw);

  // Tenta extrair a mensagem interna do JSON
  try {
    const parsed = typeof raw === 'object' ? raw : JSON.parse(raw);
    const msg = parsed?.error?.message || parsed?.message || parsed?.error;
    if (typeof msg === 'string') text = msg;
  } catch {
    // Mantém text como string original
  }

  const lower = text.toLowerCase();

  if (lower.includes('invalid receiving address') || lower.includes('invalid settle address') || lower.includes('invalid address')) {
    return 'O endereço de destino informado é inválido ou está incompleto para esta blockchain. Verifique se você copiou todos os caracteres da sua carteira na íntegra.';
  }

  if (lower.includes('amount too low') || lower.includes('minimum deposit')) {
    // Extrai o valor mínimo se presente
    const match = text.match(/([0-9]+\.?[0-9]*)/);
    const minVal = match ? match[1] : '';
    return `O valor inserido está abaixo do limite mínimo exigido pela blockchain no momento${minVal ? ` (mínimo aproximado: ${minVal})` : ''}. Por favor, aumente a quantia para prosseguir.`;
  }

  if (lower.includes('amount too high') || lower.includes('maximum deposit')) {
    return 'O valor informado ultrapassa o limite máximo de liquidez disponível para este par neste momento. Tente um valor menor.';
  }

  if (lower.includes('quote_unavailable') || lower.includes('quote unavailable')) {
    return 'Cotação temporariamente indisponível para este par. Tente novamente em alguns segundos ou com outro valor.';
  }

  if (lower.includes('pair is disabled') || lower.includes('disabled')) {
    return 'Este par de moedas está em manutenção temporária na rede de liquidez. Por favor, escolha outra moeda ou tente mais tarde.';
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Muitas tentativas em pouco tempo. Por favor, aguarde alguns segundos antes de tentar novamente.';
  }

  // Remove tags e código de erro técnico antes de exibir
  return text.replace(/\{.*"message":"([^"]+)".*\}/, '$1');
}

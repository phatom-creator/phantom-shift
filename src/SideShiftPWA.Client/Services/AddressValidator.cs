using System.Text.RegularExpressions;

namespace SideShiftPWA.Client.Services;

public static class AddressValidator
{
    private static readonly Regex EvmRegex = new(@"^0x[a-fA-F0-9]{40}$", RegexOptions.Compiled);
    private static readonly Regex BtcLegacyOrP2shRegex = new(@"^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$", RegexOptions.Compiled);
    private static readonly Regex BtcSegwitRegex = new(@"^bc1[ac-hj-np-z02-9]{11,71}$", RegexOptions.Compiled);
    private static readonly Regex SolRegex = new(@"^[1-9A-HJ-NP-Za-km-z]{32,44}$", RegexOptions.Compiled);
    private static readonly Regex TronRegex = new(@"^T[1-9A-HJ-NP-Za-km-z]{33}$", RegexOptions.Compiled);
    private static readonly Regex XmrRegex = new(@"^[48][0-9ABab][1-9A-HJ-NP-Za-km-z]{93}$", RegexOptions.Compiled);
    private static readonly Regex TonRegex = new(@"^(EQ|UQ)[a-zA-Z0-9_-]{46}$", RegexOptions.Compiled);

    public record ValidationResult(bool IsValid, string? WarningMessage);

    public static ValidationResult Validate(string? address, string coin, string network)
    {
        if (string.IsNullOrWhiteSpace(address))
        {
            return new ValidationResult(false, "Endereço não informado.");
        }

        var trimmed = address.Trim();
        var net = network.ToLowerInvariant();
        var c = coin.ToLowerInvariant();

        // 1. Redes EVM
        if (net is "ethereum" or "arbitrum" or "polygon" or "optimism" or "base" or "bsc" or "cchain" or "fantom")
        {
            if (!EvmRegex.IsMatch(trimmed))
            {
                return new ValidationResult(false, $"Endereço inválido para a rede {network.ToUpperInvariant()}. Deve começar com '0x' e ter 42 caracteres hexadecimais.");
            }
            return new ValidationResult(true, null);
        }

        // 2. Solana
        if (net is "solana" || c == "sol")
        {
            if (!SolRegex.IsMatch(trimmed))
            {
                return new ValidationResult(false, "Endereço Solana inválido. Deve ser um endereço Base58 com 32 a 44 caracteres.");
            }
            return new ValidationResult(true, null);
        }

        // 3. Bitcoin
        if (net is "mainnet" && c == "btc")
        {
            var isSegwit = BtcSegwitRegex.IsMatch(trimmed);
            var isLegacy = BtcLegacyOrP2shRegex.IsMatch(trimmed);
            if (!isSegwit && !isLegacy)
            {
                return new ValidationResult(false, "Endereço Bitcoin inválido. Deve ser SegWit (bc1...), Legacy (1...) ou P2SH (3...).");
            }
            return new ValidationResult(true, null);
        }

        // 4. Tron
        if (net is "tron" || c == "trx")
        {
            if (!TronRegex.IsMatch(trimmed))
            {
                return new ValidationResult(false, "Endereço Tron inválido. Deve começar com 'T' e conter 34 caracteres.");
            }
            return new ValidationResult(true, null);
        }

        // 5. Monero
        if (c == "xmr")
        {
            if (!XmrRegex.IsMatch(trimmed) && trimmed.Length < 95)
            {
                return new ValidationResult(false, "Endereço Monero inválido. Deve começar com 4 ou 8 e conter 95 caracteres.");
            }
            return new ValidationResult(true, null);
        }

        // 6. Toncoin
        if (c == "ton")
        {
            if (!TonRegex.IsMatch(trimmed) && trimmed.Length < 48)
            {
                return new ValidationResult(false, "Endereço TON inválido. Verifique o formato do endereço.");
            }
            return new ValidationResult(true, null);
        }

        // Verificação genérica para outras redes
        if (trimmed.Length < 10)
        {
            return new ValidationResult(false, "O endereço digitado é muito curto para ser válido.");
        }

        return new ValidationResult(true, null);
    }
}

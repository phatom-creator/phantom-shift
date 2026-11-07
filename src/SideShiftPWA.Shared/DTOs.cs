using System.Text.Json.Serialization;

namespace SideShiftPWA.Shared;

public class CoinDto
{
    [JsonPropertyName("coin")]
    public string Coin { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("networks")]
    public List<string> Networks { get; set; } = [];

    [JsonPropertyName("hasMemo")]
    public bool HasMemo { get; set; }

    [JsonPropertyName("networksWithMemo")]
    public List<string>? NetworksWithMemo { get; set; }

    [JsonPropertyName("depositVariableOnly")]
    public object? DepositVariableOnly { get; set; }

    [JsonPropertyName("settleVariableOnly")]
    public object? SettleVariableOnly { get; set; }

    [JsonPropertyName("depositOffline")]
    public object? DepositOffline { get; set; }

    [JsonPropertyName("settleOffline")]
    public object? SettleOffline { get; set; }

    [JsonPropertyName("tokenDetails")]
    public Dictionary<string, TokenDetailDto>? TokenDetails { get; set; }

    public bool IsNetworkSupported(string network) =>
        Networks.Any(n => string.Equals(n, network, StringComparison.OrdinalIgnoreCase));

    public bool IsVariableOnlyForDeposit(string network)
    {
        if (DepositVariableOnly is bool b) return b;
        if (DepositVariableOnly is System.Text.Json.JsonElement elem && elem.ValueKind == System.Text.Json.JsonValueKind.Array)
        {
            return elem.EnumerateArray().Any(x => string.Equals(x.GetString(), network, StringComparison.OrdinalIgnoreCase));
        }
        return false;
    }
}

public class TokenDetailDto
{
    [JsonPropertyName("contractAddress")]
    public string? ContractAddress { get; set; }

    [JsonPropertyName("decimals")]
    public int? Decimals { get; set; }
}

public class PairDto
{
    [JsonPropertyName("min")]
    public string Min { get; set; } = "0";

    [JsonPropertyName("max")]
    public string Max { get; set; } = "0";

    [JsonPropertyName("rate")]
    public string Rate { get; set; } = "0";

    [JsonPropertyName("depositCoin")]
    public string DepositCoin { get; set; } = string.Empty;

    [JsonPropertyName("settleCoin")]
    public string SettleCoin { get; set; } = string.Empty;

    [JsonPropertyName("depositNetwork")]
    public string DepositNetwork { get; set; } = string.Empty;

    [JsonPropertyName("settleNetwork")]
    public string SettleNetwork { get; set; } = string.Empty;
}

public class QuoteRequestDto
{
    [JsonPropertyName("depositCoin")]
    public string DepositCoin { get; set; } = string.Empty;

    [JsonPropertyName("depositNetwork")]
    public string DepositNetwork { get; set; } = string.Empty;

    [JsonPropertyName("settleCoin")]
    public string SettleCoin { get; set; } = string.Empty;

    [JsonPropertyName("settleNetwork")]
    public string SettleNetwork { get; set; } = string.Empty;

    [JsonPropertyName("depositAmount")]
    public string? DepositAmount { get; set; }

    [JsonPropertyName("settleAmount")]
    public string? SettleAmount { get; set; }

    [JsonPropertyName("affiliateId")]
    public string AffiliateId { get; set; } = string.Empty;

    [JsonPropertyName("commissionRate")]
    public string CommissionRate { get; set; } = AppConstants.CommissionRate; // 2%
}

public class QuoteResponseDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("createdAt")]
    public string CreatedAt { get; set; } = string.Empty;

    [JsonPropertyName("depositCoin")]
    public string DepositCoin { get; set; } = string.Empty;

    [JsonPropertyName("settleCoin")]
    public string SettleCoin { get; set; } = string.Empty;

    [JsonPropertyName("depositNetwork")]
    public string DepositNetwork { get; set; } = string.Empty;

    [JsonPropertyName("settleNetwork")]
    public string SettleNetwork { get; set; } = string.Empty;

    [JsonPropertyName("expiresAt")]
    public string ExpiresAt { get; set; } = string.Empty;

    [JsonPropertyName("depositAmount")]
    public string DepositAmount { get; set; } = string.Empty;

    [JsonPropertyName("settleAmount")]
    public string SettleAmount { get; set; } = string.Empty;

    [JsonPropertyName("rate")]
    public string Rate { get; set; } = string.Empty;

    [JsonPropertyName("affiliateId")]
    public string? AffiliateId { get; set; }
}

public class CreateFixedShiftDto
{
    [JsonPropertyName("quoteId")]
    public string QuoteId { get; set; } = string.Empty;

    [JsonPropertyName("settleAddress")]
    public string SettleAddress { get; set; } = string.Empty;

    [JsonPropertyName("refundAddress")]
    public string? RefundAddress { get; set; }

    [JsonPropertyName("settleMemo")]
    public string? SettleMemo { get; set; }

    [JsonPropertyName("refundMemo")]
    public string? RefundMemo { get; set; }

    [JsonPropertyName("affiliateId")]
    public string AffiliateId { get; set; } = string.Empty;

    [JsonPropertyName("externalId")]
    public string? ExternalId { get; set; }
}

public class CreateVariableShiftDto
{
    [JsonPropertyName("depositCoin")]
    public string DepositCoin { get; set; } = string.Empty;

    [JsonPropertyName("depositNetwork")]
    public string DepositNetwork { get; set; } = string.Empty;

    [JsonPropertyName("settleCoin")]
    public string SettleCoin { get; set; } = string.Empty;

    [JsonPropertyName("settleNetwork")]
    public string SettleNetwork { get; set; } = string.Empty;

    [JsonPropertyName("settleAddress")]
    public string SettleAddress { get; set; } = string.Empty;

    [JsonPropertyName("refundAddress")]
    public string? RefundAddress { get; set; }

    [JsonPropertyName("settleMemo")]
    public string? SettleMemo { get; set; }

    [JsonPropertyName("refundMemo")]
    public string? RefundMemo { get; set; }

    [JsonPropertyName("affiliateId")]
    public string AffiliateId { get; set; } = string.Empty;

    [JsonPropertyName("commissionRate")]
    public string CommissionRate { get; set; } = AppConstants.CommissionRate; // 2%

    [JsonPropertyName("externalId")]
    public string? ExternalId { get; set; }
}

public class ShiftDetailsDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("createdAt")]
    public string CreatedAt { get; set; } = string.Empty;

    [JsonPropertyName("depositCoin")]
    public string DepositCoin { get; set; } = string.Empty;

    [JsonPropertyName("settleCoin")]
    public string SettleCoin { get; set; } = string.Empty;

    [JsonPropertyName("depositNetwork")]
    public string DepositNetwork { get; set; } = string.Empty;

    [JsonPropertyName("settleNetwork")]
    public string SettleNetwork { get; set; } = string.Empty;

    [JsonPropertyName("depositAddress")]
    public string? DepositAddress { get; set; }

    [JsonPropertyName("depositMemo")]
    public string? DepositMemo { get; set; }

    [JsonPropertyName("settleAddress")]
    public string SettleAddress { get; set; } = string.Empty;

    [JsonPropertyName("settleMemo")]
    public string? SettleMemo { get; set; }

    [JsonPropertyName("refundAddress")]
    public string? RefundAddress { get; set; }

    [JsonPropertyName("depositMin")]
    public string? DepositMin { get; set; }

    [JsonPropertyName("depositMax")]
    public string? DepositMax { get; set; }

    [JsonPropertyName("type")]
    public string Type { get; set; } = "fixed"; // fixed or variable

    [JsonPropertyName("quoteId")]
    public string? QuoteId { get; set; }

    [JsonPropertyName("depositAmount")]
    public string? DepositAmount { get; set; }

    [JsonPropertyName("settleAmount")]
    public string? SettleAmount { get; set; }

    [JsonPropertyName("expiresAt")]
    public string ExpiresAt { get; set; } = string.Empty;

    [JsonPropertyName("status")]
    public string Status { get; set; } = "waiting";

    [JsonPropertyName("averageShiftSeconds")]
    public string? AverageShiftSeconds { get; set; }

    [JsonPropertyName("rate")]
    public string? Rate { get; set; }

    [JsonPropertyName("depositHash")]
    public string? DepositHash { get; set; }

    [JsonPropertyName("settleHash")]
    public string? SettleHash { get; set; }

    [JsonPropertyName("issue")]
    public string? Issue { get; set; }

    [JsonPropertyName("settleCoinNetworkFee")]
    public string? SettleCoinNetworkFee { get; set; }

    [JsonPropertyName("networkFeeUsd")]
    public string? NetworkFeeUsd { get; set; }
}

public class PermissionsDto
{
    [JsonPropertyName("createShift")]
    public bool CreateShift { get; set; }
}

public class RecentShiftDto
{
    [JsonPropertyName("createdAt")]
    public string CreatedAt { get; set; } = string.Empty;

    [JsonPropertyName("depositCoin")]
    public string DepositCoin { get; set; } = string.Empty;

    [JsonPropertyName("depositNetwork")]
    public string DepositNetwork { get; set; } = string.Empty;

    [JsonPropertyName("depositAmount")]
    public string DepositAmount { get; set; } = string.Empty;

    [JsonPropertyName("settleCoin")]
    public string SettleCoin { get; set; } = string.Empty;

    [JsonPropertyName("settleNetwork")]
    public string SettleNetwork { get; set; } = string.Empty;

    [JsonPropertyName("settleAmount")]
    public string SettleAmount { get; set; } = string.Empty;
}

public class UserOrderHistoryItem
{
    public string ShiftId { get; set; } = string.Empty;
    public string Type { get; set; } = "fixed";
    public string DepositCoin { get; set; } = string.Empty;
    public string DepositNetwork { get; set; } = string.Empty;
    public string DepositAmount { get; set; } = string.Empty;
    public string SettleCoin { get; set; } = string.Empty;
    public string SettleNetwork { get; set; } = string.Empty;
    public string SettleAmount { get; set; } = string.Empty;
    public string SettleAddress { get; set; } = string.Empty;
    public string? DepositAddress { get; set; }
    public string? DepositMemo { get; set; }
    public string? DepositHash { get; set; }
    public string? SettleHash { get; set; }
    public string Status { get; set; } = "waiting";
    public string? Rate { get; set; }
    public string? Issue { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ExpiresAt { get; set; }
}


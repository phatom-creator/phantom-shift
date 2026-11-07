using System.Net.Http.Json;
using System.Text.Json;
using SideShiftPWA.Shared;

namespace SideShiftPWA.Client.Services;

public class SideShiftService : ISideShiftService
{
    private readonly HttpClient _http;
    private List<CoinDto>? _cachedCoins;
    private DateTime _coinsCacheExpiry = DateTime.MinValue;
    private readonly JsonSerializerOptions _jsonOptions;

    public SideShiftService(HttpClient http)
    {
        _http = http;
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        };
    }

    public async Task<List<CoinDto>> GetCoinsAsync(CancellationToken cancellationToken = default)
    {
        if (_cachedCoins != null && DateTime.UtcNow < _coinsCacheExpiry)
        {
            return _cachedCoins;
        }

        try
        {
            var url = $"{AppConstants.SideShiftApiBaseUrl}/coins";
            var response = await _http.GetFromJsonAsync<List<CoinDto>>(url, _jsonOptions, cancellationToken);
            if (response != null && response.Count > 0)
            {
                _cachedCoins = response;
                _coinsCacheExpiry = DateTime.UtcNow.AddMinutes(10);
                return _cachedCoins;
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Erro ao buscar moedas: {ex.Message}");
        }

        return _cachedCoins ?? GetFallbackCoins();
    }

    public async Task<PairDto?> GetPairAsync(string depositCoin, string depositNetwork, string settleCoin, string settleNetwork, CancellationToken cancellationToken = default)
    {
        try
        {
            var dCoin = depositCoin.ToLowerInvariant();
            var dNet = depositNetwork.ToLowerInvariant();
            var sCoin = settleCoin.ToLowerInvariant();
            var sNet = settleNetwork.ToLowerInvariant();

            var url = $"{AppConstants.SideShiftApiBaseUrl}/pair/{dCoin}-{dNet}/{sCoin}-{sNet}";
            return await _http.GetFromJsonAsync<PairDto>(url, _jsonOptions, cancellationToken);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Erro ao buscar par: {ex.Message}");
            return null;
        }
    }

    public async Task<QuoteResponseDto?> GetQuoteAsync(QuoteRequestDto request, CancellationToken cancellationToken = default)
    {
        try
        {
            // Garante que a comissão de 2% esteja estritamente definida
            request.CommissionRate = AppConstants.CommissionRate;
            if (string.IsNullOrWhiteSpace(request.AffiliateId))
            {
                request.AffiliateId = "YQMi62XMb";
            }

            request.DepositCoin = request.DepositCoin.ToLowerInvariant();
            request.DepositNetwork = request.DepositNetwork.ToLowerInvariant();
            request.SettleCoin = request.SettleCoin.ToLowerInvariant();
            request.SettleNetwork = request.SettleNetwork.ToLowerInvariant();

            var url = $"{AppConstants.SideShiftApiBaseUrl}/quotes";
            var response = await _http.PostAsJsonAsync(url, request, _jsonOptions, cancellationToken);

            if (response.IsSuccessStatusCode)
            {
                return await response.Content.ReadFromJsonAsync<QuoteResponseDto>(_jsonOptions, cancellationToken);
            }

            var errBody = await response.Content.ReadAsStringAsync(cancellationToken);
            Console.WriteLine($"[SideShiftService] Erro ao solicitar cotação ({response.StatusCode}): {errBody}");
            return null;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Exceção ao solicitar cotação: {ex.Message}");
            return null;
        }
    }

    public async Task<ShiftDetailsDto?> CreateFixedShiftAsync(CreateFixedShiftDto request, CancellationToken cancellationToken = default)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(request.AffiliateId))
            {
                request.AffiliateId = "YQMi62XMb";
            }

            var url = $"{AppConstants.SideShiftApiBaseUrl}/shifts/fixed";
            var response = await _http.PostAsJsonAsync(url, request, _jsonOptions, cancellationToken);

            if (response.IsSuccessStatusCode)
            {
                return await response.Content.ReadFromJsonAsync<ShiftDetailsDto>(_jsonOptions, cancellationToken);
            }

            var errBody = await response.Content.ReadAsStringAsync(cancellationToken);
            Console.WriteLine($"[SideShiftService] Erro ao criar Fixed Shift ({response.StatusCode}): {errBody}");
            return null;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Exceção ao criar Fixed Shift: {ex.Message}");
            return null;
        }
    }

    public async Task<ShiftDetailsDto?> CreateVariableShiftAsync(CreateVariableShiftDto request, CancellationToken cancellationToken = default)
    {
        try
        {
            request.CommissionRate = AppConstants.CommissionRate; // 2%
            if (string.IsNullOrWhiteSpace(request.AffiliateId))
            {
                request.AffiliateId = "YQMi62XMb";
            }

            request.DepositCoin = request.DepositCoin.ToLowerInvariant();
            request.DepositNetwork = request.DepositNetwork.ToLowerInvariant();
            request.SettleCoin = request.SettleCoin.ToLowerInvariant();
            request.SettleNetwork = request.SettleNetwork.ToLowerInvariant();

            var url = $"{AppConstants.SideShiftApiBaseUrl}/shifts/variable";
            var response = await _http.PostAsJsonAsync(url, request, _jsonOptions, cancellationToken);

            if (response.IsSuccessStatusCode)
            {
                return await response.Content.ReadFromJsonAsync<ShiftDetailsDto>(_jsonOptions, cancellationToken);
            }

            var errBody = await response.Content.ReadAsStringAsync(cancellationToken);
            Console.WriteLine($"[SideShiftService] Erro ao criar Variable Shift ({response.StatusCode}): {errBody}");
            return null;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Exceção ao criar Variable Shift: {ex.Message}");
            return null;
        }
    }

    public async Task<ShiftDetailsDto?> GetShiftDetailsAsync(string shiftId, CancellationToken cancellationToken = default)
    {
        try
        {
            var url = $"{AppConstants.SideShiftApiBaseUrl}/shifts/{shiftId}";
            return await _http.GetFromJsonAsync<ShiftDetailsDto>(url, _jsonOptions, cancellationToken);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Erro ao buscar detalhes do shift {shiftId}: {ex.Message}");
            return null;
        }
    }

    public async Task<PermissionsDto?> GetPermissionsAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            var url = $"{AppConstants.SideShiftApiBaseUrl}/permissions";
            return await _http.GetFromJsonAsync<PermissionsDto>(url, _jsonOptions, cancellationToken);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Erro ao verificar permissões: {ex.Message}");
            return new PermissionsDto { CreateShift = true }; // Fallback otimista
        }
    }

    public async Task<List<RecentShiftDto>> GetRecentShiftsAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            var url = $"{AppConstants.SideShiftApiBaseUrl}/recent-shifts";
            var result = await _http.GetFromJsonAsync<List<RecentShiftDto>>(url, _jsonOptions, cancellationToken);
            return result ?? new List<RecentShiftDto>();
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[SideShiftService] Erro ao buscar shifts recentes: {ex.Message}");
            return new List<RecentShiftDto>();
        }
    }

    private static List<CoinDto> GetFallbackCoins()
    {
        return new List<CoinDto>
        {
            new() { Coin = "btc", Name = "Bitcoin", Networks = new List<string> { "mainnet", "lightning" } },
            new() { Coin = "eth", Name = "Ethereum", Networks = new List<string> { "mainnet", "arbitrum", "optimism", "base" } },
            new() { Coin = "sol", Name = "Solana", Networks = new List<string> { "mainnet" } },
            new() { Coin = "usdt", Name = "Tether USD", Networks = new List<string> { "tron", "ethereum", "solana", "bsc", "polygon", "arbitrum" } },
            new() { Coin = "usdc", Name = "USD Coin", Networks = new List<string> { "solana", "ethereum", "base", "polygon", "arbitrum" } },
            new() { Coin = "xmr", Name = "Monero", Networks = new List<string> { "mainnet" } },
            new() { Coin = "bnb", Name = "BNB", Networks = new List<string> { "bsc" } },
            new() { Coin = "matic", Name = "Polygon", Networks = new List<string> { "polygon" } },
            new() { Coin = "avax", Name = "Avalanche", Networks = new List<string> { "cchain" } },
            new() { Coin = "ton", Name = "Toncoin", Networks = new List<string> { "mainnet" }, HasMemo = true }
        };
    }
}


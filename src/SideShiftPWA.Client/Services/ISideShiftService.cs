using SideShiftPWA.Shared;

namespace SideShiftPWA.Client.Services;

public interface ISideShiftService
{
    Task<List<CoinDto>> GetCoinsAsync(CancellationToken cancellationToken = default);
    Task<PairDto?> GetPairAsync(string depositCoin, string depositNetwork, string settleCoin, string settleNetwork, CancellationToken cancellationToken = default);
    Task<QuoteResponseDto?> GetQuoteAsync(QuoteRequestDto request, CancellationToken cancellationToken = default);
    Task<ShiftDetailsDto?> CreateFixedShiftAsync(CreateFixedShiftDto request, CancellationToken cancellationToken = default);
    Task<ShiftDetailsDto?> CreateVariableShiftAsync(CreateVariableShiftDto request, CancellationToken cancellationToken = default);
    Task<ShiftDetailsDto?> GetShiftDetailsAsync(string shiftId, CancellationToken cancellationToken = default);
    Task<PermissionsDto?> GetPermissionsAsync(CancellationToken cancellationToken = default);
    Task<List<RecentShiftDto>> GetRecentShiftsAsync(CancellationToken cancellationToken = default);
}


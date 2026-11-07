namespace SideShiftPWA.Shared;

public static class AppConstants
{
    public const string AppName = "ShiftPWA";
    public const string Version = "2.4.0 (PWA)";
    
    // SideShift API
    public const string SideShiftApiBaseUrl = "https://sideshift.ai/api/v2";
    
    // Taxa de Comissao configurada para 2% (0.02) conforme solicitado
    public const string CommissionRate = "0.02"; // 2%
    public const double CommissionRatePercentage = 2.0;

    // Paleta de Cores Phantom Clean Luxury
    public const string ColorBackground = "#FAF7F2";
    public const string ColorBorder = "#E9E1D3";
    public const string ColorAccent = "#C2A878";
    public const string ColorTextSecondary = "#2A2A2A";
    public const string ColorTextPrimary = "#0F0F0F";
    public const string ColorCardSurface = "#FFFFFF";

    public static string GetCoinIconUrl(string coin, string network)
    {
        var coinLower = coin.ToLowerInvariant();
        var networkLower = network.ToLowerInvariant();
        return $"{SideShiftApiBaseUrl}/coins/icon/{coinLower}-{networkLower}";
    }

    public static string GetSupportChatUrl(string? shiftId = null)
    {
        return string.IsNullOrEmpty(shiftId)
            ? "https://sideshift.ai/?openSupport=true"
            : $"https://sideshift.ai/orders/{shiftId}?openSupport=true";
    }
}


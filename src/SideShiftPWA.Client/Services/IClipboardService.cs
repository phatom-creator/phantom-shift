namespace SideShiftPWA.Client.Services;

public interface IClipboardService
{
    ValueTask<bool> CopyToClipboardAsync(string text);
    ValueTask<string> ReadClipboardAsync();
}


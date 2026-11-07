using Microsoft.JSInterop;

namespace SideShiftPWA.Client.Services;

public class ClipboardService : IClipboardService
{
    private readonly IJSRuntime _js;

    public ClipboardService(IJSRuntime js)
    {
        _js = js;
    }

    public async ValueTask<bool> CopyToClipboardAsync(string text)
    {
        try
        {
            await _js.InvokeVoidAsync("navigator.clipboard.writeText", text);
            return true;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[ClipboardService] Falha ao copiar: {ex.Message}");
            return false;
        }
    }

    public async ValueTask<string> ReadClipboardAsync()
    {
        try
        {
            return await _js.InvokeAsync<string>("navigator.clipboard.readText");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[ClipboardService] Falha ao ler clipboard: {ex.Message}");
            return string.Empty;
        }
    }
}


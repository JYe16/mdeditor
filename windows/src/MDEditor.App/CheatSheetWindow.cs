using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.UI.Windowing;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.Web.WebView2.Core;
using Windows.System;
using Windows.UI;

namespace MDEditor;

/// <summary>
/// The Markdown cheat sheet: Resources/preview/cheatsheet.html, the same page the macOS app shows, in a window of
/// its own (Help ▸ Markdown Cheat Sheet, F1). The page needs nothing from the editor, so this window is just a
/// WebView2 with the host side of the page's small bridge: it tells the page the language and platform, opens the
/// reference links in the default browser, and closes on Esc in an empty search box.
/// Code only, no XAML. <see cref="App.ShowCheatSheet"/> keeps a single instance.
/// </summary>
internal sealed partial class CheatSheetWindow : Window
{
    private readonly WebView2 _web = new();
    private readonly Grid _root = new();
    private readonly nint _hwnd;
    private readonly string _pagePath = Path.Combine(AppContext.BaseDirectory, "preview", "cheatsheet.html");
    private Uri? _pageUri;
    private bool _closed;

    /// <summary>True once the page has finished loading (the smoke test waits for it).</summary>
    internal bool IsReady { get; private set; }

    /// <param name="near">The window the sheet was opened from: it appears centered on that window's screen.</param>
    public CheatSheetWindow(Window? near)
    {
        _hwnd = WinRT.Interop.WindowNative.GetWindowHandle(this);
        Title = L.T("Markdown Cheat Sheet");
        // Themed backdrop for the moment before the page paints, and behind the message if the page cannot load.
        _root.Background = (Brush)Application.Current.Resources["SolidBackgroundFillColorBaseBrush"];
        _root.Children.Add(_web);
        Content = _root;
        _root.ActualThemeChanged += (_, _) => ApplyTheme();
        Closed += (_, _) => _closed = true;
        ConfigureWindow(near);
        _ = InitializeAsync();
    }

    private void ConfigureWindow(Window? near)
    {
        string icon = Path.Combine(AppContext.BaseDirectory, "Assets", "MDEditor.ico");
        if (File.Exists(icon)) AppWindow.SetIcon(icon);

        uint dpi = GetDpiForWindow(_hwnd);
        double scale = (dpi == 0 ? 96 : dpi) / 96.0;
        if (AppWindow.Presenter is OverlappedPresenter presenter)
        {
            presenter.PreferredMinimumWidth = (int)(460 * scale);
            presenter.PreferredMinimumHeight = (int)(360 * scale);
        }

        var area = DisplayArea.GetFromWindowId((near ?? this).AppWindow.Id, DisplayAreaFallback.Nearest).WorkArea;
        int width = Math.Min((int)(820 * scale), area.Width);
        int height = Math.Min((int)(840 * scale), area.Height);
        AppWindow.MoveAndResize(new Windows.Graphics.RectInt32(
            area.X + (area.Width - width) / 2, area.Y + (area.Height - height) / 2, width, height));
    }

    private void ApplyTheme()
    {
        bool dark = _root.ActualTheme == ElementTheme.Dark;
        _web.DefaultBackgroundColor = dark ? Color.FromArgb(255, 0x20, 0x20, 0x20) : Color.FromArgb(255, 255, 255, 255);
        if (_web.CoreWebView2 is { } core)
            core.Profile.PreferredColorScheme = dark ? CoreWebView2PreferredColorScheme.Dark : CoreWebView2PreferredColorScheme.Light;
    }

    private async Task InitializeAsync()
    {
        if (!File.Exists(_pagePath))
        {
            ShowProblem(L.T("Preview resources are missing."));
            return;
        }
        try
        {
            if (string.IsNullOrEmpty(CoreWebView2Environment.GetAvailableBrowserVersionString()))
            {
                ShowProblem(L.T("The preview component (WebView2) is missing."));
                return;
            }
        }
        catch (Exception e) when (e is COMException or FileNotFoundException)
        {
            ShowProblem(L.T("The preview component (WebView2) is missing."));
            return;
        }

        ApplyTheme();
        await _web.EnsureCoreWebView2Async();
        if (_closed) return;
        var core = _web.CoreWebView2;
        var settings = core.Settings;
        settings.AreDevToolsEnabled = false;
        settings.AreDefaultContextMenusEnabled = false;
        settings.IsStatusBarEnabled = false;
        settings.IsZoomControlEnabled = false;
        settings.IsPinchZoomEnabled = false;
        settings.IsSwipeNavigationEnabled = false;
        settings.IsGeneralAutofillEnabled = false;
        settings.IsPasswordAutosaveEnabled = false;
        settings.AreBrowserAcceleratorKeysEnabled = false; // Ctrl+F and Esc are the page's own
        settings.AreDefaultScriptDialogsEnabled = false;
        settings.AreHostObjectsAllowed = false;

        core.NavigationStarting += OnNavigationStarting;
        core.NavigationCompleted += (_, e) =>
        {
            IsReady = e.IsSuccess;
            if (e.IsSuccess && !_closed) _web.Focus(FocusState.Programmatic);
        };
        core.NewWindowRequested += (_, e) => e.Handled = true;
        core.PermissionRequested += (_, e) => e.State = CoreWebView2PermissionState.Deny;
        core.WebMessageReceived += OnWebMessage;
        core.ProcessFailed += (_, _) =>
        {
            IsReady = false;
            if (!_closed && _pageUri is not null) _web.CoreWebView2?.Navigate(_pageUri.AbsoluteUri);
        };

        // The page picks its language and which shortcuts to list from these two values.
        await core.AddScriptToExecuteOnDocumentCreatedAsync($"window.MDE_LANG = '{L.Language}'; window.MDE_PLATFORM = 'win';");
        if (_closed) return;
        ApplyTheme();
        _pageUri = new Uri(_pagePath);
        core.Navigate(_pageUri.AbsoluteUri);
    }

    /// <summary>Replaces the page with a plain message: the sheet is not essential, so nothing else is disturbed.</summary>
    private void ShowProblem(string text)
    {
        _root.Children.Clear();
        _root.Children.Add(new TextBlock
        {
            Text = text,
            Margin = new Thickness(24),
            TextWrapping = TextWrapping.Wrap,
            VerticalAlignment = VerticalAlignment.Top,
        });
    }

    private void OnNavigationStarting(CoreWebView2 sender, CoreWebView2NavigationStartingEventArgs e)
    {
        // Only the sheet itself. Links in the page are handled by the page, which asks us to open them.
        bool allowed = _pageUri is not null && Uri.TryCreate(e.Uri, UriKind.Absolute, out var uri) && uri == _pageUri;
        if (!allowed) e.Cancel = true;
    }

    private void OnWebMessage(CoreWebView2 sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        string? name = null;
        string? body = null;
        try
        {
            using var document = JsonDocument.Parse(e.WebMessageAsJson);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object || !root.TryGetProperty("name", out var nameElement)) return;
            name = nameElement.GetString();
            if (root.TryGetProperty("body", out var bodyElement) && bodyElement.ValueKind == JsonValueKind.String)
                body = bodyElement.GetString();
        }
        catch (JsonException)
        {
            return;
        }

        switch (name)
        {
            case "link" when body is not null && Uri.TryCreate(body, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https":
                // Reference links in the page footer. Web addresses only, never files or other schemes.
                _ = Launcher.LaunchUriAsync(uri);
                break;
            case "close":
                Close();
                break;
        }
    }

    /// <summary>Runs a script in the page and returns its JSON result (used by the smoke test).</summary>
    internal async Task<string> EvaluateAsync(string script) =>
        _web.CoreWebView2 is { } core ? await core.ExecuteScriptAsync(script) : "null";

    /// <summary>Brings the window to the front, restoring it if minimized, with the cursor in the search box.</summary>
    internal void Reveal()
    {
        if (AppWindow.Presenter is OverlappedPresenter { State: OverlappedPresenterState.Minimized } presenter) presenter.Restore();
        Activate();
        SetForegroundWindow(_hwnd);
        _web.Focus(FocusState.Programmatic);
        _ = EvaluateAsync("window.cheatSheetFocus && cheatSheetFocus(true)");
    }

    [DllImport("user32.dll")]
    private static extern bool SetForegroundWindow(nint hwnd);

    [DllImport("user32.dll")]
    private static extern uint GetDpiForWindow(nint hwnd);
}

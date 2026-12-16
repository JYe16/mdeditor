using MDEditor.Core;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Shapes;
using Windows.Foundation;
using Windows.UI;

namespace MDEditor;

/// <summary>
/// Spell checking. The control's own checker underlines everything, code and URLs included, and offers no way to
/// leave parts alone, so it stays off: the words are judged by the system spell checker (<see cref="SpellService"/>)
/// after <see cref="SpellScope"/> has set aside everything that is not prose, and the red wavy lines are drawn on a
/// canvas laid over the editor. Mirrors the Mac side (SpellScope.swift, SplitEditorView.swift).
/// </summary>
internal sealed partial class MarkdownEditor
{
    private const int MaxSquiggles = 150;

    /// <summary>The canvas the underlines are drawn on. The window puts it over <see cref="Box"/>.</summary>
    public Canvas SpellLayer { get; } = new() { IsHitTestVisible = false };

    private readonly SolidColorBrush _squiggleBrush = new(Color.FromArgb(255, 0xD1, 0x34, 0x38));
    private readonly DispatcherTimer _spellTimer = new() { Interval = TimeSpan.FromMilliseconds(350) };
    private readonly List<Polyline> _squiggles = new();
    private readonly List<MenuFlyoutItemBase> _spellingItems = new();
    private List<TextSpan> _misspelled = new();
    private CancellationTokenSource? _spellCancel;
    private bool _spellOn;
    private bool _spellRenderQueued;
    private Point? _contextPoint;

    private void InitSpelling()
    {
        _spellTimer.Tick += (_, _) => { _spellTimer.Stop(); _ = RunSpellCheckAsync(); };
        Box.SizeChanged += (_, _) => QueueSquiggles();
        Box.GotFocus += (_, _) => QueueSquiggles();
        Box.LostFocus += (_, _) => QueueSquiggles();
        Box.ContextRequested += (_, e) => _contextPoint = e.TryGetPosition(Box, out Point p) ? p : null;
        SpellLayer.SizeChanged += (_, e) =>
            SpellLayer.Clip = new RectangleGeometry { Rect = new Rect(0, 0, e.NewSize.Width, e.NewSize.Height) };
    }

    /// <summary>Underline misspelled English words. Off leaves the editor exactly as it was.</summary>
    public bool SpellCheck
    {
        get => _spellOn;
        set
        {
            if (_spellOn == value) return;
            _spellOn = value;
            if (value)
            {
                RunSpellCheckSoon();
                return;
            }
            _spellCancel?.Cancel();
            _spellTimer.Stop();
            _misspelled = new List<TextSpan>();
            QueueSquiggles();
        }
    }

    /// <summary>The words currently underlined, for the smoke test.</summary>
    public IReadOnlyList<string> MisspelledWords => _misspelled.Select(m => _text.Substring(m.Start, m.Length)).ToList();

    /// <summary>True while a check is scheduled or running.</summary>
    public bool SpellCheckBusy => _spellTimer.IsEnabled || _spellRunning;

    private bool _spellRunning;

    private void RunSpellCheckSoon()
    {
        _spellTimer.Stop();
        _spellTimer.Start();
    }

    /// <summary>The text changed: keep the underlines in step until the next check says otherwise.</summary>
    private void SpellTextChanged(int offset, int removed, int inserted)
    {
        if (!_spellOn) return;
        _misspelled = SpellEngine.Adjust(_misspelled, offset, removed, inserted);
        RunSpellCheckSoon();
        QueueSquiggles();
    }

    private void SpellDocumentReplaced()
    {
        if (!_spellOn) return;
        _misspelled = new List<TextSpan>();
        RunSpellCheckSoon();
        QueueSquiggles();
    }

    private async Task RunSpellCheckAsync()
    {
        if (!_spellOn) return;
        if (_composing) { RunSpellCheckSoon(); return; }

        _spellCancel?.Cancel();
        var cancel = _spellCancel = new CancellationTokenSource();
        string snapshot = _text;
        _spellRunning = true;
        try
        {
            var found = await SpellService.Shared.FindAsync(snapshot, cancel.Token);
            // An edit in the meantime has already started the next check.
            if (cancel.IsCancellationRequested || !_spellOn || !ReferenceEquals(snapshot, _text)) return;
            _misspelled = found;
            RenderSquiggles();
        }
        catch (OperationCanceledException)
        {
            // Superseded by a newer check.
        }
        finally
        {
            if (ReferenceEquals(_spellCancel, cancel)) _spellRunning = false;
        }
    }

    // ---- Drawing -----------------------------------------------------------------------------

    private void QueueSquiggles()
    {
        if (_spellRenderQueued) return;
        _spellRenderQueued = true;
        Box.DispatcherQueue.TryEnqueue(Microsoft.UI.Dispatching.DispatcherQueuePriority.Low, RenderSquiggles);
    }

    private void SetSquiggleColor(bool dark) =>
        _squiggleBrush.Color = dark ? Color.FromArgb(255, 0xFF, 0x6B, 0x6B) : Color.FromArgb(255, 0xD1, 0x34, 0x38);

    /// <summary>Draws a wavy line under each visible misspelled word.</summary>
    private void RenderSquiggles()
    {
        _spellRenderQueued = false;
        int used = 0;
        if (_spellOn && _misspelled.Count > 0 && Scroller is { ViewportHeight: > 0 } scroller && Box.ActualWidth > 0)
        {
            int top = OffsetAtViewportY(0);
            int bottom = OffsetAtViewportY(scroller.ViewportHeight);
            // The control's rectangles start at the text, inside the padding; the canvas starts at the control.
            double dx = scroller.HorizontalOffset - Box.Padding.Left, dy = scroller.VerticalOffset - Box.Padding.Top;
            double lineHeight = BaseFontSizeDip * _zoom * LineHeightRatio;
            var (caretStart, caretLength) = Selection;
            // The word being typed is not judged until the caret leaves it, as in a word processor.
            bool typing = Box.FocusState != FocusState.Unfocused && caretLength == 0;

            for (int index = FirstMarkEndingAfter(top); index < _misspelled.Count && used < MaxSquiggles; index++)
            {
                var mark = _misspelled[index];
                if (mark.Start > bottom) break;
                if (typing && caretStart >= mark.Start && caretStart <= mark.End) continue;
                Doc.GetRange(mark.Start, mark.End).GetRect(PointOptions.ClientCoordinates, out Rect rect, out _);
                if (rect.Width < 1 || rect.Height > lineHeight * 2) continue;   // a word broken over two rows
                Squiggle(used++, rect.X - dx, rect.Bottom - dy, rect.Width);
            }
        }
        for (int k = used; k < _squiggles.Count; k++) _squiggles[k].Visibility = Visibility.Collapsed;
    }

    private int FirstMarkEndingAfter(int offset)
    {
        int lo = 0, hi = _misspelled.Count;
        while (lo < hi)
        {
            int mid = (lo + hi) / 2;
            if (_misspelled[mid].End <= offset) lo = mid + 1; else hi = mid;
        }
        return lo;
    }

    private void Squiggle(int slot, double x, double bottom, double width)
    {
        while (_squiggles.Count <= slot)
        {
            var line = new Polyline { Stroke = _squiggleBrush, StrokeThickness = 1.2, StrokeLineJoin = PenLineJoin.Round };
            SpellLayer.Children.Add(line);
            _squiggles.Add(line);
        }

        double wave = Math.Clamp(2.4 * _zoom, 2, 4);     // half a period
        double height = Math.Clamp(1.6 * _zoom, 1.4, 3);
        int steps = Math.Max(2, (int)Math.Round(width / wave));
        var points = new PointCollection();
        for (int i = 0; i <= steps; i++) points.Add(new Point(i * width / steps, (i & 1) == 0 ? 0 : height));

        var shape = _squiggles[slot];
        shape.Points = points;
        Canvas.SetLeft(shape, x);
        Canvas.SetTop(shape, bottom - height - SquiggleLift * _zoom);
        shape.Visibility = Visibility.Visible;
    }

    /// <summary>How far above the bottom of the line box the wave sits (DIP at 100%).</summary>
    private const double SquiggleLift = 0;

    // ---- Right-click menu --------------------------------------------------------------------

    /// <summary>The misspelled word under the pointer (or the caret, for the menu key), if any.</summary>
    private TextSpan? MarkAtContext()
    {
        int at;
        if (_contextPoint is { } p && Scroller is { } scroller)
        {
            var range = Doc.GetRangeFromPoint(
                new Point(p.X + scroller.HorizontalOffset - Box.Padding.Left, p.Y + scroller.VerticalOffset - Box.Padding.Top), PointOptions.ClientCoordinates);
            at = range.StartPosition;
        }
        else
        {
            at = Selection.Start;
        }
        foreach (var mark in _misspelled)
            if (at >= mark.Start && at <= mark.End) return mark;
        return null;
    }

    /// <summary>
    /// Puts the spelling items (suggestions, Ignore, Learn) at the top of the editor's context menu when the pointer is
    /// on a misspelled word, and takes them out again otherwise. Call from the flyout's Opening event.
    /// </summary>
    public void PrepareContextMenu(MenuFlyout flyout)
    {
        foreach (var item in _spellingItems) flyout.Items.Remove(item);
        _spellingItems.Clear();
        if (!_spellOn || MarkAtContext() is not { } mark) return;

        string word = _text.Substring(mark.Start, mark.Length);
        string[] suggestions = [];
        try
        {
            var asked = SpellService.Shared.SuggestAsync(SpellWords.Normalize(word));
            if (asked.Wait(500)) suggestions = asked.Result;
        }
        catch (AggregateException)
        {
            // No suggestions is a fine menu.
        }

        var items = new List<MenuFlyoutItemBase>();
        foreach (string suggestion in suggestions.Take(5))
        {
            var item = new MenuFlyoutItem { Text = suggestion, FontWeight = FontWeights.Bold };
            item.Click += (_, _) => ReplaceRange(mark.Start, mark.Length, suggestion);
            items.Add(item);
        }
        if (suggestions.Length == 0) items.Add(new MenuFlyoutItem { Text = L.T("No Guesses Found"), IsEnabled = false });
        items.Add(new MenuFlyoutSeparator());

        var ignore = new MenuFlyoutItem { Text = L.T("Ignore Spelling") };
        ignore.Click += (_, _) => _ = ChangeDictionaryAsync(SpellService.Shared.IgnoreAsync(SpellWords.Normalize(word)));
        var learn = new MenuFlyoutItem { Text = L.T("Learn Spelling") };
        learn.Click += (_, _) => _ = ChangeDictionaryAsync(SpellService.Shared.LearnAsync(SpellWords.Normalize(word)));
        items.Add(ignore);
        items.Add(learn);
        items.Add(new MenuFlyoutSeparator());

        for (int i = 0; i < items.Count; i++) flyout.Items.Insert(i, items[i]);
        _spellingItems.AddRange(items);
    }

    private async Task ChangeDictionaryAsync(Task change)
    {
        await change;
        await RunSpellCheckAsync();
    }

    // ---- Smoke test --------------------------------------------------------------------------

    /// <summary>Rectangle of the first underline that is on screen, in the overlay's coordinates; null if none.</summary>
    public Rect? FirstSquiggleForTest()
    {
        foreach (var line in _squiggles)
            if (line.Visibility == Visibility.Visible)
                return new Rect(Canvas.GetLeft(line), Canvas.GetTop(line), line.ActualWidth, line.ActualHeight);
        return null;
    }

    public Rect RangeRectForTest(int start, int length)
    {
        Doc.GetRange(start, start + length).GetRect(PointOptions.ClientCoordinates, out Rect rect, out _);
        return new Rect(rect.X - (Scroller?.HorizontalOffset ?? 0) + Box.Padding.Left, rect.Y - (Scroller?.VerticalOffset ?? 0) + Box.Padding.Top, rect.Width, rect.Height);
    }

    public int VisibleSquigglesForTest() => _squiggles.Count(s => s.Visibility == Visibility.Visible);

    public void RenderSquigglesForTest() => RenderSquiggles();
}
